import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import test from 'node:test';
import {
  issueOfflineLicense,
  MAX_OFFLINE_GRACE_SECONDS,
  verifyOfflineLicense,
} from './offlineLicense.js';

const keyId = 'test-key';
const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const other = generateKeyPairSync('ed25519');
const issueOptions = { keyId, privateKey };
const claims = {
  licenseId: 'license_1',
  subjectId: 'tenant_1',
  issuedAt: 100,
  expiresAt: 200,
  features: ['studio.video-export'],
};
const trustedKeys = new Map([[keyId, publicKey]]);
const verifyOptions = { trustedKeys, now: 150 };

test('a valid license grants only its signed registered features', () => {
  const license = issueOfflineLicense(claims, issueOptions);
  const result = verifyOfflineLicense(license, verifyOptions);
  assert.deepEqual(result, { ok: true, claims, inGracePeriod: false });
  assert.ok(Object.isFrozen(result.claims));
  assert.ok(Object.isFrozen(result.claims.features));
  assert.equal(
    verifyOfflineLicense(license, { ...verifyOptions, now: 100 }).ok,
    true,
  );
  assert.deepEqual(
    verifyOfflineLicense(license, { ...verifyOptions, now: 99 }),
    {
      ok: false,
      reason: 'not-yet-valid',
    },
  );
  assert.deepEqual(
    verifyOfflineLicense(license, { ...verifyOptions, now: 200 }),
    {
      ok: false,
      reason: 'expired',
    },
  );
});

test('installation binding and grace stop at their signed boundaries', () => {
  const license = issueOfflineLicense(
    { ...claims, installationId: 'installation_1', offlineUntil: 250 },
    issueOptions,
  );
  const options = { ...verifyOptions, installationId: 'installation_1' };
  assert.deepEqual(verifyOfflineLicense(license, verifyOptions), {
    ok: false,
    reason: 'installation-mismatch',
  });
  assert.deepEqual(
    verifyOfflineLicense(license, { ...options, installationId: 'different' }),
    {
      ok: false,
      reason: 'installation-mismatch',
    },
  );
  assert.equal(
    verifyOfflineLicense(license, { ...options, now: 199 }).inGracePeriod,
    false,
  );
  assert.equal(
    verifyOfflineLicense(license, { ...options, now: 200 }).inGracePeriod,
    true,
  );
  assert.equal(
    verifyOfflineLicense(license, { ...options, now: 249 }).ok,
    true,
  );
  assert.deepEqual(verifyOfflineLicense(license, { ...options, now: 250 }), {
    ok: false,
    reason: 'expired',
  });
});

test('the verifier rejects tampering, wrong formats, noncanonical encoding and large inputs', () => {
  const license = issueOfflineLicense(claims, issueOptions);
  const [format, id, payload, signature] = license.split('.');
  const altered = Buffer.from(
    JSON.stringify({ ...claims, features: ['business.connectors'] }),
  ).toString('base64url');
  const invalid = { ok: false, reason: 'invalid-license' };
  for (const token of [
    `${format}.${id}.${altered}.${signature}`,
    `${format}.other.${payload}.${signature}`,
    `${format}.${id}.${payload}.${signature}=`,
    `${format}.${id}.${payload}.${signature}.junk`,
    `other-format.${id}.${payload}.${signature}`,
    'x'.repeat(8193),
  ]) {
    assert.deepEqual(verifyOfflineLicense(token, verifyOptions), invalid);
  }
  assert.deepEqual(
    verifyOfflineLicense(license, {
      ...verifyOptions,
      trustedKeys: new Map([[keyId, other.publicKey]]),
    }),
    invalid,
  );

  const rotated = issueOfflineLicense(claims, {
    keyId: 'next',
    privateKey: other.privateKey,
  });
  const rotationOptions = {
    ...verifyOptions,
    trustedKeys: new Map([...trustedKeys, ['next', other.publicKey]]),
  };
  assert.equal(verifyOfflineLicense(license, rotationOptions).ok, true);
  assert.equal(verifyOfflineLicense(rotated, rotationOptions).ok, true);
});

test('both sides reject unknown claims, malformed grants and excessive grace', () => {
  for (const badClaims of [
    { ...claims, price: 499 },
    { ...claims, installationId: null },
    { ...claims, issuedAt: 200 },
    { ...claims, offlineUntil: 199 },
    { ...claims, offlineUntil: 201 + MAX_OFFLINE_GRACE_SECONDS },
    { ...claims, features: [] },
    { ...claims, features: ['director', 'studio.timeline'] },
    { ...claims, features: ['studio.timeline', 'studio.timeline'] },
  ]) {
    assert.throws(
      () => issueOfflineLicense(badClaims, issueOptions),
      /invalid offline license/i,
    );
    const encoded = Buffer.from(JSON.stringify(badClaims)).toString(
      'base64url',
    );
    const input = `gev-license-v1.${keyId}.${encoded}`;
    const signature = sign(null, Buffer.from(input), privateKey).toString(
      'base64url',
    );
    assert.deepEqual(
      verifyOfflineLicense(`${input}.${signature}`, verifyOptions),
      {
        ok: false,
        reason: 'invalid-license',
      },
    );
  }
});
