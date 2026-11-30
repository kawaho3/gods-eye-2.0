import { PROVIDER_LICENSES } from './providerLicenses.js';

/** Resolve one commercial operation. Unknown providers and operations are denied. */
export function commercialProviderDecision(providerId, operation) {
  if (
    typeof providerId !== 'string' ||
    !Object.hasOwn(PROVIDER_LICENSES, providerId)
  ) {
    return { allowed: false, reason: 'provider-unreviewed', provider: null };
  }
  const provider = PROVIDER_LICENSES[providerId];
  if (
    typeof operation !== 'string' ||
    !Object.hasOwn(provider.rights, operation)
  ) {
    return { allowed: false, reason: 'operation-unreviewed', provider };
  }
  const reason = provider.rights[operation];
  return { allowed: reason === 'allowed', reason, provider };
}
