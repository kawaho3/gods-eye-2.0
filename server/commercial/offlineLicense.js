import { KeyObject, sign, verify } from 'node:crypto';
import {
  isPremiumFeature,
  PREMIUM_FEATURES,
} from '../../src/commercial/entitlements.js';

const FORMAT = 'gev-license-v1';
const MAX_LICENSE_LENGTH = 8192;
export const MAX_OFFLINE_GRACE_SECONDS = 7 * 24 * 60 * 60;
const ID = /^[a-zA-Z0-9_-]{1,128}$/;
const BASE64URL = /^[a-zA-Z0-9_-]+$/;
const claimFields = new Set([
  'licenseId',
  'subjectId',
  'issuedAt',
  'expiresAt',
  'offlineUntil',
  'installationId',
  'features',
]);

const isId = (value) => typeof value === 'string' && ID.test(value);
const isTimestamp = (value) => Number.isSafeInteger(value) && value >= 0;
const isKey = (key, type) =>
  key instanceof KeyObject &&
  key.type === type &&
  key.asymmetricKeyType === 'ed25519';

function validClaims(value) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((field) => !claimFields.has(field))
  ) {
    return false;
  }
  const {
    licenseId,
    subjectId,
    issuedAt,
    expiresAt,
    offlineUntil,
    installationId,
    features,
  } = value;
  return (
    isId(licenseId) &&
    isId(subjectId) &&
    isTimestamp(issuedAt) &&
    isTimestamp(expiresAt) &&
    expiresAt > issuedAt &&
    (offlineUntil === undefined ||
      (isTimestamp(offlineUntil) &&
        offlineUntil >= expiresAt &&
        offlineUntil - expiresAt <= MAX_OFFLINE_GRACE_SECONDS)) &&
    (installationId === undefined || isId(installationId)) &&
    Array.isArray(features) &&
    features.length > 0 &&
    features.length <= PREMIUM_FEATURES.length &&
    [...features].every(isPremiumFeature) &&
    new Set(features).size === features.length
  );
}

function decodeSegment(segment) {
  if (!BASE64URL.test(segment)) return null;
  const bytes = Buffer.from(segment, 'base64url');
  return bytes.toString('base64url') === segment ? bytes : null;
}

/** Issue a license from explicit grants and a server-held Ed25519 private KeyObject. */
export function issueOfflineLicense(claims, { keyId, privateKey }) {
  if (!isId(keyId) || !isKey(privateKey, 'private')) {
    throw new TypeError('Expected a key ID and an Ed25519 private key');
  }
  // Normalize before signing so a custom toJSON or inherited field cannot
  // make us validate a different document from the one a verifier sees.
  const json = JSON.stringify(claims);
  if (typeof json !== 'string' || !validClaims(JSON.parse(json))) {
    throw new TypeError('Invalid offline license claims');
  }
  const payload = Buffer.from(json).toString('base64url');
  const signed = `${FORMAT}.${keyId}.${payload}`;
  const signature = sign(null, Buffer.from(signed), privateKey);
  return `${signed}.${signature.toString('base64url')}`;
}

/** Verify a license against locally trusted public keys and a local clock. */
export function verifyOfflineLicense(
  token,
  { trustedKeys, installationId, now = Math.floor(Date.now() / 1000) } = {},
) {
  if (!(trustedKeys instanceof Map) || !isTimestamp(now)) {
    throw new TypeError('Expected trusted public keys and a Unix timestamp');
  }
  const invalid = { ok: false, reason: 'invalid-license' };
  if (typeof token !== 'string' || token.length > MAX_LICENSE_LENGTH) {
    return invalid;
  }
  const parts = token.split('.');
  const [format, keyId, payload, encodedSignature] = parts;
  if (parts.length !== 4 || format !== FORMAT || !isId(keyId)) {
    return invalid;
  }
  const publicKey = trustedKeys.get(keyId);
  if (!isKey(publicKey, 'public')) return invalid;

  const bytes = decodeSegment(payload);
  const signature = decodeSegment(encodedSignature);
  if (
    !bytes ||
    signature?.length !== 64 ||
    !verify(
      null,
      Buffer.from(`${format}.${keyId}.${payload}`),
      publicKey,
      signature,
    )
  ) {
    return invalid;
  }

  let claims;
  try {
    claims = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(bytes),
    );
  } catch {
    return invalid;
  }
  if (!validClaims(claims)) return invalid;
  if (now < claims.issuedAt) return { ok: false, reason: 'not-yet-valid' };
  if (now >= (claims.offlineUntil ?? claims.expiresAt)) {
    return { ok: false, reason: 'expired' };
  }
  if (
    claims.installationId !== undefined &&
    claims.installationId !== installationId
  ) {
    return { ok: false, reason: 'installation-mismatch' };
  }

  Object.freeze(claims.features);
  return {
    ok: true,
    claims: Object.freeze(claims),
    inGracePeriod: now >= claims.expiresAt,
  };
}
