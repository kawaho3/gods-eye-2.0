# Premium feature grants and offline licenses

`src/commercial/entitlements.js` defines stable identifiers for proposed premium capabilities and default grants for Free, Creator, Professional, Business and Enterprise. Plan grants contain no pricing. An issuer can select a subset or use the plan defaults after resolving a purchase, agreement or other authorized entitlement. Existing MIT features, including the basic globe and Director Mode, continue to run without a license.

`server/commercial/offlineLicense.js` issues and verifies Ed25519-signed licenses using Node's built-in crypto. The signed claims carry opaque license and subject IDs, a feature list, issuance and expiry timestamps in Unix seconds, and an optional installation ID. The issuer may sign up to seven days of offline grace after expiry. With no signed grace, verification ends at the expiry timestamp.

The issuer supplies an Ed25519 private `KeyObject` and a key ID. A verifier supplies a locally trusted `Map` of key IDs to Ed25519 public `KeyObject`s. For key rotation, distribute the new public key before issuing licenses with it and keep the previous verification key until the licenses it signed have ended. Keep private signing keys in the issuing service. License contents are readable, so use opaque IDs and keep credentials and personal information out of the claims.

```js
const license = issueOfflineLicense(
  {
    licenseId,
    subjectId,
    issuedAt,
    expiresAt,
    installationId,
    features: featuresForPlan('creator'),
  },
  { keyId, privateKey },
);

const result = verifyOfflineLicense(license, {
  trustedKeys,
  installationId: localInstallationId,
});
const canExport =
  result.ok && result.claims.features.includes('studio.video-export');
```

The installation ID is an optional binding to an installer-generated ID. Offline verification relies on that local value and the local clock. Renewals, revocations, hosted authorization and device activation require a future authenticated service. Hosted requests should use their authenticated account and organization membership with server-stored entitlements. The library currently has no application gate, signing endpoint, or billing integration.

Run the focused checks from the checkout with `node --test src/commercial/entitlements.test.mjs server/commercial/offlineLicense.test.mjs`.
