import { commercialProviderDecision } from '../../src/commercial/providerPolicy.js';

// These uses are reachable in the current standalone application. This is a
// set of known blockers, not a full inventory that can authorize a release.
const standaloneProviderUses = [
  ['telegeography-cables', 'redistribute'],
  ['bhote-koshi-event', 'redistribute'],
  ['nasa-iss-model', 'redistribute'],
  ['esri-world-imagery', 'display'],
  ['osm-standard-tiles', 'display'],
  ['reearth-terrain', 'display'],
  ['opensky-network', 'display'],
  ['public-camera-catalog', 'display'],
  ['upstream-web-fonts', 'display'],
];

/** Refuse commercial use of the current standalone composition at startup. */
export function checkStandaloneDeploymentProfile(profile, mode) {
  if (profile === undefined || profile === '' || profile === 'community') {
    if (mode !== 'commercial') return;
  } else if (profile !== 'commercial') {
    throw new Error('GEV_DEPLOYMENT_PROFILE must be community or commercial.');
  }

  const blockers = standaloneProviderUses
    .filter(
      ([providerId, operation]) =>
        !commercialProviderDecision(providerId, operation).allowed,
    )
    .map(([providerId, operation]) => `${providerId} (${operation})`);

  throw new Error(
    'Commercial deployment requires a separately reviewed build and provider composition. ' +
      `Current standalone blockers: ${blockers.join(', ')}. ` +
      'See docs/COMMERCIAL-PROVIDERS.md.',
  );
}
