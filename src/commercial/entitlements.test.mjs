import assert from 'node:assert/strict';
import test from 'node:test';
import {
  featuresForPlan,
  isPremiumFeature,
  PREMIUM_FEATURES,
} from './entitlements.js';

test('default plan grants grow by tier and name unique registered premium features', () => {
  assert.deepEqual(featuresForPlan('free'), []);
  const plans = ['creator', 'professional', 'business', 'enterprise'];
  let previous = featuresForPlan('free');
  for (const plan of plans) {
    const features = featuresForPlan(plan);
    assert.ok(features.length > previous.length);
    assert.ok(previous.every((id) => features.includes(id)));
    assert.ok(features.every(isPremiumFeature));
    assert.ok(Object.isFrozen(features));
    assert.equal(new Set(features).size, features.length);
    previous = features;
  }
  assert.deepEqual(previous, PREMIUM_FEATURES);
});

test('unknown plans and ordinary upstream features grant nothing', () => {
  assert.equal(featuresForPlan('toString'), undefined);
  assert.equal(featuresForPlan(['creator']), undefined);
  assert.equal(isPremiumFeature('basic-globe'), false);
  assert.equal(isPremiumFeature('director'), false);
});
