import assert from 'node:assert/strict';
import test from 'node:test';
import { PROVIDER_LICENSES } from './providerLicenses.js';
import { commercialProviderDecision } from './providerPolicy.js';

test('commercial provider operations require explicit approval', () => {
  assert.equal(
    commercialProviderDecision('natural-earth', 'export').allowed,
    true,
  );
  assert.equal(
    commercialProviderDecision('telegeography-cables', 'redistribute').reason,
    'prohibited',
  );
  assert.equal(
    commercialProviderDecision('bhote-koshi-event', 'redistribute').allowed,
    false,
  );
  assert.equal(
    commercialProviderDecision('opensky-network', 'display').allowed,
    false,
  );
  assert.equal(
    commercialProviderDecision('public-camera-catalog', 'display').reason,
    'review-required',
  );
  assert.equal(
    commercialProviderDecision('google-maps-platform', 'cache').allowed,
    false,
  );
  assert.equal(
    commercialProviderDecision('cesium-ion', 'export').allowed,
    false,
  );
});

test('the separately audited Natural Earth II raster permits local video export and redistribution', () => {
  for (const operation of ['display', 'cache', 'export', 'redistribute']) {
    assert.equal(
      commercialProviderDecision('natural-earth-ii-cesium', operation).allowed,
      true,
    );
  }
  assert.equal(
    commercialProviderDecision('natural-earth-ii-unverified', 'export').allowed,
    false,
  );
});

test('unrecognized and prototype keys are denied', () => {
  for (const id of ['__proto__', 'constructor', 'absent', undefined]) {
    assert.deepEqual(commercialProviderDecision(id, 'display'), {
      allowed: false,
      reason: 'provider-unreviewed',
      provider: null,
    });
  }
  for (const operation of ['__proto__', 'valueOf', 'unknown', undefined]) {
    assert.equal(
      commercialProviderDecision('natural-earth', operation).reason,
      'operation-unreviewed',
    );
  }
});

test('all registry entries record provenance, limits, and each separate right', () => {
  const statuses = ['allowed', 'prohibited', 'review-required'];
  for (const [id, entry] of Object.entries(PROVIDER_LICENSES)) {
    for (const field of [
      'name',
      'license',
      'attribution',
      'credentials',
      'limits',
    ]) {
      assert.ok(entry[field]?.trim(), `${id}.${field}`);
    }
    assert.match(entry.reviewedOn, /^\d{4}-\d\d-\d\d$/);
    assert.ok(entry.sources.length);
    for (const operation of ['display', 'cache', 'redistribute', 'export']) {
      assert.ok(
        statuses.includes(entry.rights[operation]),
        `${id}.${operation}`,
      );
    }
    assert.ok(Object.isFrozen(entry));
    assert.ok(Object.isFrozen(entry.rights));
    assert.ok(Object.isFrozen(entry.sources));
  }
});
