import assert from 'node:assert/strict';
import test from 'node:test';
import { checkStandaloneDeploymentProfile } from './commercial-profile.js';

test('standalone selects the community build by default', () => {
  assert.doesNotThrow(() =>
    checkStandaloneDeploymentProfile(undefined, 'production'),
  );
  assert.doesNotThrow(() =>
    checkStandaloneDeploymentProfile('', 'development'),
  );
  assert.doesNotThrow(() =>
    checkStandaloneDeploymentProfile('community', 'development'),
  );
  assert.throws(
    () => checkStandaloneDeploymentProfile('commerical', 'production'),
    /must be community or commercial/,
  );
});

test('commercial selection refuses the current restricted standalone composition', () => {
  for (const selection of [
    ['commercial', 'production'],
    [undefined, 'commercial'],
    ['community', 'commercial'],
  ]) {
    assert.throws(
      () => checkStandaloneDeploymentProfile(...selection),
      (error) => {
        assert.match(error.message, /Commercial deployment requires/);
        assert.match(error.message, /telegeography-cables \(redistribute\)/);
        assert.match(error.message, /bhote-koshi-event \(redistribute\)/);
        assert.match(error.message, /opensky-network \(display\)/);
        return true;
      },
    );
  }
});
