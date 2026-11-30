export const PREMIUM_FEATURES = Object.freeze([
  'studio.timeline',
  'studio.video-export',
  'studio.templates',
  'studio.local-projects',
  'studio.ai-video',
  'intelligence.alerts',
  'intelligence.history',
  'intelligence.imagery-analysis',
  'intelligence.ai-analyst',
  'intelligence.reports',
  'business.connectors',
  'business.dashboards',
  'business.collaboration',
  'business.organizations',
  'business.white-label',
  'enterprise.administration',
]);

const knownFeatures = new Set(PREMIUM_FEATURES);
const creator = PREMIUM_FEATURES.filter((id) => id.startsWith('studio.'));
const professional = [
  ...creator,
  ...PREMIUM_FEATURES.filter((id) => id.startsWith('intelligence.')),
];
const business = [
  ...professional,
  ...PREMIUM_FEATURES.filter((id) => id.startsWith('business.')),
];
const planFeatures = {
  free: Object.freeze([]),
  creator: Object.freeze(creator),
  professional: Object.freeze(professional),
  business: Object.freeze(business),
  enterprise: PREMIUM_FEATURES,
};

export function isPremiumFeature(feature) {
  return knownFeatures.has(feature);
}

/** Default feature grants by plan. An issuer can instead grant a custom list. */
export function featuresForPlan(plan) {
  return typeof plan === 'string' && Object.hasOwn(planFeatures, plan)
    ? planFeatures[plan]
    : undefined;
}
