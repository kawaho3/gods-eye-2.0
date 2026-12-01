# Commercial feature matrix

Baseline audited on 2026-11-30 at `ba8dbd4e6388f6a21d5b847110568b28c9162860`. The matrix classifies the capabilities on that revision. The implementation record at the end tracks work after the baseline.

## Evidence and status

- **Tested** means the conversation’s scoped run passed for the stated behavior. Provider, browser and distribution acceptance criteria still need their own tests.
- **Verify** means the capability exists and has outstanding acceptance checks.
- **Partial** means a reusable part exists and named product requirements remain.
- **Missing** means no corresponding user workflow was found on the audited checkout. A draft PR or developer harness may offer a starting point.
- **Broken** means the stated configuration or path failed its observed check.
- **Restricted** means a release needs additional license, legal, privacy or deployment clearance. Capability and restrictions can coexist.

The focused Node runs passed **437** Director, scene persistence, world-clock, earthquake and analyst tests and **229** imports, map sources, flights, satellites, weather, CCTV, imagery, key setup and annotation tests, with zero skips. Those are unit and fixture results. Onboarding verified the Vite build, formatting and package boundaries. Its whole unit run had 15,959 passes, four skips and three failures that passed individually afterward. All 15 allocation checks passed separately. Its tracking browser run had 100 passes and 11 failures, including blocked fonts/terrain and failures in trail alignment, timing and display-floor checks. Live provider behavior, Docker smoke, payment sandbox, installers and release acceptance have no passing result in this baseline.

## Repository and contributor activity

The Vite entry composes the application and standalone providers; renderer access is behind Cesium, stub and contract ports. `src/app` owns application composition and layer lifecycle, `src/render` renderer ports, `src/director` portable playback and scene documents, `src/scenes` their application adapter, `src/ui` Vue/Pinia UI, `src/tools` shared queries and actions, `src/voice` voice/chat integration, and `server/providers` plus `server/mcp` same-origin local services. Scene documents and preferences live in browser storage. Recorded tracks, imports, scene media and entity records have separate memory and storage lifetimes; provider caches are specific to each service. [Application](APPLICATION.md) · [Renderer contract](RENDERER-CONTRACT.md) · [Package boundaries](CODE-BOUNDARIES.md) · [Testing and CI](../.github/workflows/ci.yml)

The public fork exposes 15 open consolidated issues, no assigned users on those issue listings, three open PRs and zero results in the fork’s merged PR filter. All 15 issue bodies were read. The checkout also contains inherited upstream merges such as the recent-imagery dateline merge `e51853de3`. Native Git listed 62 remote branches. Several are inherited or topic branches, so names alone cannot establish active work. The GitHub REST host returned a proxy denial; issue and PR pages and native Git provided read-only evidence. [Issues](https://github.com/kawaho3/gods-eye-2.0/issues) · [Open PRs](https://github.com/kawaho3/gods-eye-2.0/pulls?q=is%3Apr+is%3Aopen) · [Merged PRs](https://github.com/kawaho3/gods-eye-2.0/pulls?q=is%3Apr+is%3Amerged) · [Branches](https://github.com/kawaho3/gods-eye-2.0/branches)

| Active work | Overlap to coordinate |
| --- | --- |
| Draft #16 on `codex/issue-1-keyless-globe-startup` | Keyless fallback reasons, map-source UI and roadmap consolidation. [PR #16](https://github.com/kawaho3/gods-eye-2.0/pull/16) |
| #17 on `codex/issue-6-browser-saved-views` | Three saved globe views, layer-state serialization, locale resources and browser gate. Director scene projects have a separate document and storage owner. [PR #17](https://github.com/kawaho3/gods-eye-2.0/pull/17) |
| Draft #18 on `codex/roadmap-implementation` | Import verification, keyless fallback, saved views, explicit static shares and earthquake monitoring. Check the branch before engineering changes in these areas. [PR #18](https://github.com/kawaho3/gods-eye-2.0/pull/18) |

## Existing platform beyond the 56 drafts

| Capability | Status | Implementation and commercial relevance |
| --- | --- | --- |
| 3D globe, map selection, attribution, terrain, photoreal 3D and search | Verify / restricted | Cesium behind `src/render/cesium`, map catalog and `server/providers/places`. Esri/OSM, terrain, Google, ion and other provider rights differ. Live keyless map assets failed to reach this cloud instance during onboarding. |
| Scene playback, timeline, camera pose and anchor authoring, easing, seeks, holds, visual settings | Tested | Pure Director sampler and clock, scene adapter, authored camera controls. Keep the existing typed shot pipeline for Studio. Curved trajectories, orbital and look-at authoring and an editing timeline with multiple track types remain. |
| Scene authoring, local autosave, JSON migration, validation, sharing and reusable shot packs | Tested / partial | Version 7 project, localStorage, scene import preview, selected-scene exports, registered packs, interactive actions and Stories. Imported bundle bytes are session-only. Separate project library, export jobs, undo/redo and paid template lifecycle remain. |
| Scene overlays and presentation | Partial / restricted | Bounded GeoJSON, image and supported media packs, annotations, scene-linked actions and presentation cards. Arbitrary overlays, editable text/labels, charts, audio mixing, narration, subtitles and generalized transition tracks remain. Verify each asset’s rights independently. |
| In-product rendered video and full-resolution screenshot export | Missing | Canvas thumbnails and internal screenshot/FFmpeg QA tooling provide reusable techniques. Existing evidence clips are developer harnesses. Need attribution compositing, governed sources, deterministic render capture, progress/cancel, codecs, installation checks and sizing across 720p–4K and common FPS/aspects. |
| Civil aircraft, vessel AIS, authorized local ADS-B and radio reception | Verify / restricted | `src/layers/flights`, `vessels`, `localAdsb`, `radio`, respective sources and provider documentation. Raw terms, coverage, caching/export rights, hardware and optional credentials differ. |
| Military aircraft/installation layers, public cameras, ALPR inventories, GNSS and restricted airspace | Verify / restricted | Separate operational layers exist. Leave commercial access disabled until rights and privacy review permits the intended use. |
| Earthquakes, fires, perimeters, weather radar/satellite/lightning/cyclones, wind, air quality, news, wildlife | Verify / restricted | Existing observers, coverage notes and source tests. Some feeds are regional or credentialed. Presence in the globe provides an input to analytics and license-governed monitoring. |
| Satellites, orbital views, mission/launch timelines and space-station models | Verify / restricted | Satellite, launches and scene components. Catalog freshness, live-mode transitions, telemetry and model licenses need distinct checks. |
| Ground transport, bikeshare, directions, traffic simulation and infrastructure | Verify / restricted | Rail, GTFS/transit, GBFS, directions and traffic providers, road traffic simulation, map places, cable/datacenter/dam/sea-mark/shipwreck datasets. Modelled traffic and observed feeds have distinct semantics. |
| Basemap split, dated imagery, box search and case study comparison | Partial / restricted | Recent Imagery, Data Library, S2 GhostMaps, comparison UI and Bhote Koshi assets. Replace or clear provider restrictions before export; validated spectral change analysis remains. |
| Display and interaction shell | Verify | Vue/Pinia adaptive rails, mobile UI, keyboard controls, HUD, visual modes, cockpit views, search, Draw tools, local imports, status notices and i18n. Additional product workspaces, projects, alert settings, billing screens, themes and accessible editor controls remain. |
| Analyst, voice/chat, whiteboard and MCP | Partial / verify | Deterministic analyst queries, query result cards, shared tools, BYOK OpenAI/Gemini voice/chat, local MCP. Local model adapters in benchmarks do not establish an application workflow. Keep scoped tools and source provenance. |
| Local deployment and security controls | Verify / restricted | Node/Vite, Pinokio integration, Docker and local host/origin checks, limits, sanitization and per-provider credential handling. Vite dev or preview lacks production tenant isolation and account authorization. |
| Provider/data licensing | Restricted | Source MIT terms, bundled assets, terms of service, attribution, export and redistributability are separate. Govern release by operation. [LICENSE](../LICENSE) · [Data sources](../DATA_SOURCES.md) · [Notices](../THIRD_PARTY_NOTICES.md) · [Security](../SECURITY.md) |

## 56 roadmap items

The draft IDs remain stable even where published issue numbers differ. The commercial role column names the relevant shared capability or edition. [Roadmap drafts and detailed acceptance tests](ROADMAP.md)

| Draft | Issue | Status | Dependencies, commercial role and verification evidence |
| --- | --- | --- | --- |
| 01 Keyless Esri/OSM startup | [#1](https://github.com/kawaho3/gods-eye-2.0/issues/1) | Verify / broken in current cloud egress | Free globe. Map-source fixtures pass. Live Esri, OSM and terrain need reachable provider hosts. PR #16 covers persistent fallback feedback. |
| 02 Keyless flights | [#2](https://github.com/kawaho3/gods-eye-2.0/issues/2) | Verify / restricted | Free layer. Flights controller and stale fixtures pass. Browser synthetic ingestion passed. Anonymous OpenSky and adsb.lol reachability and usage rights vary. |
| 03 Keyless satellites | #2 | Verify | Free catalog. Source/stale fixtures pass. Live orbital elements and age labels need clean-install test. |
| 04 Keyless weather | #2 | Verify | Free layers. Source and clock tests pass. Coverage, legends, timestamps and recovery vary by overlay. |
| 05 Keyless earthquakes | #2 | Verify | Free layer and possible monitoring input. Earthquake records tests pass. Live USGS and provider-error states need smoke. |
| 06 Public cameras | #2 | Verify / restricted | Free baseline camera browser. Source/playback fixtures pass. Registry-specific licensing, availability and redistribution differ. |
| 07 Local KML | [#3](https://github.com/kawaho3/gods-eye-2.0/issues/3) | Tested | Free local import. Parses and validates KML/KMZ, strips unsafe resources, uses import UI. Fixture batch passed. PR #18 adds verification. |
| 08 Local GeoJSON | #3 | Tested | Free local import. Bounded features, session-only files and remove control. Fixture batch passed. PR #18 adds verification. |
| 09 BYOK providers | [#4](https://github.com/kawaho3/gods-eye-2.0/issues/4) | Partial | Shared provider settings and launch configuration. Key setup fixtures pass. Provider-by-provider completeness, redaction and safe hosted handling require review. |
| 10 Private connector registry | [#5](https://github.com/kawaho3/gods-eye-2.0/issues/5) | Missing | Business. Reuse source lifecycle seams; needs registry, validation, schema mapping, permission model and vault. |
| 11 Private inbound webhooks | #5 | Missing | Business. Needs registry, inbound signatures, replay protection, deduplication and bounded ingest. |
| 12 Private CSV | #5 | Missing | Business. FIRMS parser is specific to its feed. Needs mappings, preview, invalid-row handling and time-aware private layer. |
| 13 Authenticated REST | #5 | Missing | Business. Reuse bounded provider fetch patterns; needs credential scopes, DNS/IP and redirect policy, cancellation and mapping. |
| 14 MQTT | #5 | Missing | Business. Needs broker TLS/authentication, mapping, reconnect and duplicate handling. |
| 15 Private WebSocket | #5 | Missing | Business. AISStream adapter is provider-specific. Needs authorization, framing bounds and reconnect. |
| 16 Authorized RTSP | #5 | Missing | Business. Existing public camera HLS playback provides UI only. Needs an authorized relay, secure credential custody and egress checks. |
| 17 Enterprise ArcGIS | #5 | Missing | Business. Public registered imagery sources are separate. Needs private auth and capabilities/attribution integration. |
| 18 Enterprise WMS | #5 | Missing | Business. Registered public layers may be a reference. Needs private credentials, capability parsing and safe request admission. |
| 19 Three saved globe views | [#6](https://github.com/kawaho3/gods-eye-2.0/issues/6) | Missing | Free globe presets in active PR #17. Existing Director scene save covers a different workflow. |
| 20 SQLite mission workspaces | #6 | Missing | Business. Needs versioned workspace schema, migrations, bounded media, quotas and restart/recovery tests. |
| 21 Encrypted credential vault | #4 | Missing | Shared. Existing local env/provider files are not an encrypted provider vault. Needs separate unlock material, rotation and redaction. |
| 22 Workspace cloud sync | #6 | Missing | Business. Needs accounts, encryption scopes, version conflicts and opt-in replication. |
| 23 Manual inspection | [#7](https://github.com/kawaho3/gods-eye-2.0/issues/7) | Tested | Free map navigation and selection. Browser tracking selected, switched and restored synthetic aircraft. Draw tool fixture checks pass. |
| 24 Polygon geofences | #7 | Partial | Professional alerts. Draw and analyst polygon scopes are reusable. Persistent region editing and geographic rule evaluation remain. Check PR #18 overlap. |
| 25 Aircraft watchlists | #7 | Missing / restricted | No list workflow. Any authorized business telemetry scope needs rights, purpose limitation and access controls. |
| 26 Vessel watchlists | #7 | Missing / restricted | No list workflow. Any authorized business telemetry scope needs rights, purpose limitation and access controls. |
| 27 Squawk alerts | [#8](https://github.com/kawaho3/gods-eye-2.0/issues/8) | Partial / restricted | Visible transponder emergency highlights and analyst metadata exist. Source restrictions and standalone rule/history/delivery remain. |
| 28 GNSS interference alerts | #8 | Partial | Aggregate GNSS display exists. Professional threshold, duration, freshness and deduplication workflow remain. |
| 29 Wildfire alerts | #8 | Partial | FIRMS and perimeters provide observations. Monitoring needs region/time/confidence evaluation and licensed caching. |
| 30 Earthquake alerts | #8 | Partial | Event layer and records fixtures exist. Scheduled oversight, revision handling and notification are outside baseline. PR #18 contains monitoring work. |
| 31 Desktop alerts | [#9](https://github.com/kawaho3/gods-eye-2.0/issues/9) | Missing | Professional. Needs permission, mute controls and actual desktop delivery checks. |
| 32 Telegram alerts | #9 | Missing | Professional. Needs accepted destinations, secret storage, test delivery and status handling. |
| 33 Discord alerts | #9 | Missing | Professional. Existing GitHub workflow posts PR status independently. Needs app-level secret custody and alert delivery. |
| 34 Signed outbound webhooks | #9 | Missing | Business. Needs signed event deliveries, bounded retries, rate limits and destination validation. |
| 35 Live view and source scrubbing | [#10](https://github.com/kawaho3/gods-eye-2.0/issues/10) | Tested / partial | Free world clock tested. Individual weather/other source coverage is bounded. User-owned recording and synchronized archive playback remain. |
| 36 Bounded telemetry recording | #10 | Missing | Professional. Existing memory trail buffers and provider caches serve local runtime. Needs SQLite recorder, policy gate, retention quota and opt-in. |
| 37 Synchronized recorded replay | #10 | Missing | Professional. Reuse world clock and Director timing; needs historical sources, seek index, gaps and return-to-live behavior. |
| 38 Recorded timelapse video | #10 | Missing | Professional/Creator. Needs replay source, permitted data, deterministic capture, video export and attribution. |
| 39 BYOK voice | [#11](https://github.com/kawaho3/gods-eye-2.0/issues/11) | Verify | Free control. OpenAI/Gemini integration, browser permission and provider-specific tests. Real provider keys and microphones need smoke. |
| 40 Local MCP | #11 | Verify | Free local tools, stdio and local HTTP panel paths. Registry fixtures exist; independent client connectivity and Docker limitation documented. |
| 41 Ollama | #11 | Missing | Professional local analyst. `scripts/qa-voice-bench.mjs` has a local-chat benchmark adapter. Needs application model selection, loopback scope, cancellation and end-to-end fit. |
| 42 Whisper | #11 | Missing | Professional. Needs local transcription, audio locality, model/license validation and cancellation. |
| 43 Piper | #11 | Missing | Professional. Needs supported engine and voice-model licenses, local audio and cancellation. |
| 44 Cloud analyst LLMs | #11 | Partial | OpenAI/Gemini chat and voice invoke scoped tools. Professional workflow needs explicit redaction and data-egress controls, model/error handling and cited analysis reports. |
| 45 Cross-layer correlation | [#12](https://github.com/kawaho3/gods-eye-2.0/issues/12) | Partial | Analyst can query/filter/rank spatial selections. Fixture batch passed. Time-window correlation and inference provenance need recording and explicit citation design. |
| 46 Markdown situation briefs | #12 | Missing | Intelligence. Reuse deterministic analyst outputs; needs report schema and preview/export with timestamps, citations and uncertainty. |
| 47 PDF situation briefs | #12 | Missing | Intelligence. Needs shared report model, pagination and offline fixture, fonts, chart and imagery permission review. |
| 48 Static share option | [#13](https://github.com/kawaho3/gods-eye-2.0/issues/13) | Partial | Free URL codec and route fixtures pass. Explicit place-only option and fresh-browser handoff covered by active PR #18. |
| 49 Wallboards | #13 | Missing | Business. Existing cockpit and fullscreen views are building blocks. Needs read-only rotating incidents, dwell/pause and no-data state. |
| 50 Multi-monitor cockpit | #13 | Missing | Business. Needs paired displays, feedback prevention, lifecycle and focus tests. |
| 51 Team rooms | #13 | Missing | Business. Draw provides local pins. Needs account, permissions, conflict rules and reconnect. |
| 52 Git and Docker self-hosting | [#14](https://github.com/kawaho3/gods-eye-2.0/issues/14) | Verify | Standalone install and Vite build passed. Docker/health/upgrade remains to validate, with hosted security gates separate. |
| 53 Desktop installers | #14 | Missing | Pinokio launcher starts a browser. Native Windows/Linux/macOS installation, data persistence and signing need platform verification. |
| 54 Verified auto-updates | #14 | Missing | Desktop release. Needs signed artifacts, verification keys, rollback and interrupted update recovery. |
| 55 Tray background monitor | #14 | Missing | Desktop release. Needs event scheduler and clean pause/startup/shutdown lifecycles. |
| 56 Offline area packs | [#15](https://github.com/kawaho3/gods-eye-2.0/issues/15) | Partial / restricted | Director bundles selected local assets and default assets ship with the app. Licensed offline basemaps and regional packs need resumable download, storage quotas and offline verification. |

## Product brief coverage and gaps

| Brief module | Baseline | Product prerequisites and acceptance |
| --- | --- | --- |
| 1. Cinematic Studio | Partial | Extend existing shot playback and scene model first. Need visual multitrack authoring, waypoints/orbits/easing, routes, arrows, region fills, labels, distance, charts, transitions, media/audio/narration/subtitles, undo and template reuse. Verify frame-accurate preview and local GPU/CPU rendering, PNG/screenshots, MP4/WebM and optional GIF with legal credits across target dimensions and FPS. |
| 2. AI map video | Missing | Studio project schema and validated declarative outputs. Resolve place and route provenance; generate editable storyboard, camera, transitions, tracks, narration and subtitles through local model or BYOK. Test invalid outputs and offline errors. |
| 3. Environmental and business alerts | Partial | Issues #7–#9 cover foundational regions and alerts; ensure integration agreement before touching earthquake monitoring. Add severity, cooldown, scheduling, delivery histories, email/digests and explicitly sourced hazard indicators. |
| 4. Earth Time Machine | Partial | Issue #10. Needs licensed historical sources and authorized fleet capture, bounded SQLite and quotas, synchronized seek/speed, event comparisons and CSV, GeoJSON, report and video exports. |
| 5. Satellite and change detection | Partial | Current AOI imagery search and split controls. Needs dated STAC/COG spectral intake, cloud masking and reproducible vegetation, water, flood, deforestation and land-use change assessment. Validate area, resolution, capture dates, comparability and uncertainty against reference rasters. |
| 6. AI Earth Analyst | Partial | Issues #11–#12. Build on deterministic spatial query engine and scoped MCP tools. Offline model/speech, time-period comparisons, inference provenance, source-aware tables/charts/PDF and editable animation remain. |
| 7. Enterprise command center | Partial | Issues #5, #6 and #13. Reuse globe controls and annotations. Needs authorized GPS/IoT telemetry, dashboards/widgets and warehouse/fleet/equipment operations, accounts/invitations/RBAC/tenant logging, collaboration, branding and retention. |
| 8. Private connectors | Missing | Issue #5. JSON/GeoJSON/KML user files and provider-specific integrations exist. Extend registry with CSV/JSON/webhooks/REST/MQTT/WebSocket, authorized RTSP, ArcGIS/WMS/WMTS/STAC/GeoTIFF, PostGIS and SQLite; enforce credentials, mapping, bounds and egress permissions before deployment. |
| 9. Real-estate visualization | Partial | Existing navigation, place search, KML/GeoJSON plot import, features and authored camera tours. Needs comparisons, measurements, licensed amenities/3D, branding, interactive share, videos/PDF and clear displayed survey limitations. |
| 10. Education | Partial | Globe, country exploration, space, weather, earthquake layers and Stories supply building blocks. Needs editable lessons, quiz/progress, classroom editing, shareable projects, administration and student privacy. |
| 11. Offline and desktop | Partial | Issues #14–#15. Existing local app and Docker; desktop installs, verified updates, tray, authorized offline regions, backup/restore, offline speech/AI/report/rendering and installer test automation remain. |
| 12. Template marketplace | Missing | Built-in stories and shareable packages provide content primitives. Needs template catalog and validation, previews, accounts, publishing/moderation, versioning and purchases/downloads, ratings, review and creator ledger. |
| 13. Embed and SDK | Partial | Package exports, local MCP and share links exist. Public SDK and embed origin/auth policy, documented REST API, API keys, quotas, metering, webhooks and example apps remain. |
| 14. Reports | Missing | Issues #12 and #10. Needs deterministic dated report schema, charts/citation/provenance, local PDF/Markdown/CSV and map output, branding, sharing and scheduled runs. |
| 15. White-label and managed self-hosting | Partial | Local Docker and server configuration exist. Need independent branding, logos/colors/domains, tenant or instance isolation, supported production deployment, backup/config migration, administration and health operations. |

## Commercial and release prerequisites

| Area | Baseline | Dependency and release gate |
| --- | --- | --- |
| Accounts | Missing | Registration, login/logout, email verification/reset/deletion, sessions, optional MFA, organizations and role checks. Keep application secrets on server and make every query tenant-scoped. |
| Plans | Missing | Configurable Free/Creator/Professional/Business/Enterprise offers, annual/monthly durations, activation, trials, discounts, one-time, educational and contracted entitlements. Free functionality remains available under upstream terms. |
| Billing | Missing | Provider-independent checkout, signed idempotent webhooks, subscription/payment reconciliation, cancellation/refunds, history/invoices and recovery. Use provider sandbox until production authorization. |
| Licensing | Missing | Signed claims, server and offline verification, synchronization, expiry/grace, device activation policy and product registry. Enforce authorization at hosted service boundaries. |
| Commercial provider profile | Restricted | Build allowance per provider, asset and operation for display, retention, redistribution and exports. Keep unknown rights disabled in commercial builds. Document optics of browser-delivered tokens and recheck terms before distribution. |
| Independent branding | Restricted | Existing product name and other brand assets require review under source notices and trademark law. Adopt a cleared brand and preserve required attribution. |
| Hosted security | Partial | Existing local auth boundary and defensive provider protections do not provide account permission, secrets vault, tenant separation, lifecycle audit logs, backup/migrations, CI scanning, recovery, error monitoring, deletion or abuse controls. Test authorization and tenant boundaries before hosting. |
| Release verification | Missing | Browser, integration, performance, rendering and security gates exist as starting points. Add offline/recovery, migration, export, billing, authorization, install/signature and deploy checks as each workflow lands. |

## Implementation record

This baseline is the reference for avoiding duplicates. Record each subsequent feature with its touched path, working user workflow, acceptance commands and any remaining release blockers. Keep owner and issue assignments aligned with the current tracker.

The Creator foundation passed the community production build, formatting, package boundaries, both renderer boundaries and all 13 translation catalogs. `npm test` finished with 15,994 regular passes, five skips and all 15 allocation checks passing. Chromium passed the Creator export and Director authoring scenarios. Live terrain requests still return a cloud proxy denial, so live tracking is outside this verification.

| Capability | Implementation and verification | Remaining release work |
| --- | --- | --- |
| Director project library | **Tested.** Authoring can create, rename, open and delete browser-local projects while preserving the original save. Director and mounted UI checks passed 117 tests. `node scripts/qa-director-project-library.mjs` passed the Chromium flow including reload and deletion confirmation. | Persistent bundle assets, backup, cross-device sync and SQLite mission workspaces remain separate work. [Workflow](DIRECTOR-SHARING.md#keep-separate-projects) |
| Director undo and redo | **Tested.** The editor restores saved scene and shot edits from a bounded history. The 125-test Director and UI run covers selection, project isolation, redo invalidation and failed writes. Chromium verified Undo and Redo through the Authoring controls. | Persistent edit history across app sessions and track-specific history can follow a multitrack editor. [Workflow](DIRECTOR-SHARING.md#undo-and-redo-authoring-changes) |
| Local Creator camera export | **Tested.** Saved scenes produce frame-timed MP4, WebM, PNG sequences and single PNGs. Chrome/ffprobe verify the rendered MP4, moving PNGs and encoder timing. The render uses the approved bundled Natural Earth II source and includes its attribution in every frame. | Integrate export jobs into Director, then add separately cleared visual tracks, media/audio, templates, preview and editing. Validate GPU performance and presets on the supported desktop operating systems. [Workflow](CREATOR-EXPORT.md) |
| Editable camera templates | **Tested.** Earth reveal and India to Japan flyover use the existing Director document. Both documents passed validation and frame sampling, and each rendered a still in Chromium. | Add visual, audio, and subtitle tracks when the scene schema and renderer support them. [Templates](CREATOR-EXPORT.md) |
| Commercial provider policy | **Tested.** A versioned registry records independent display, caching, redistribution and export decisions. Vite refuses a commercial startup or build with the current standalone composition. | Produce an audited build graph and asset allowlist, verify current terms and enable only the restricted route set. [Provider audit and release gates](COMMERCIAL-PROVIDERS.md) |
| Premium feature grants | **Tested.** Node's Ed25519 issuer/verifier rejects altered claims and enforces an explicit feature set, expiry, grace period and optional installation ID. | Add account-backed issuance, authenticated hosted enforcement, device activation, secret rotation operations and sandbox payment reconciliation. [License model](COMMERCIAL-LICENSING.md) |

### Continue from this branch

1. Extend the Creator CLI into a Director-owned export job with cancellation and durable job status. Capture only renderer routes cleared by the provider policy. Add visual tracks as declarative scene fields and migrate older scenes without changing camera timing.
2. Inventory the standalone build graph, every public asset and each browser/server provider route. Build an independent, cleared commercial composition, run emitted-asset and outbound-route tests, and obtain branding clearance before a paid release.
3. Add isolated desktop packaging with signed updates and a reproducible FFmpeg distribution decision. Add sandbox billing, identity and hosted entitlements behind authenticated boundaries before any paid service is opened.
4. Start bounded recording and environmental monitoring from the consolidated roadmap after checking PR #18 for overlap. Use the remaining phases and acceptance gates in the [platform plan](COMMERCIAL-PLATFORM.md).

### Additional issue drafts

These scopes extend the consolidated tracker. File them as each milestone starts, checking current PRs and issues first.

| Milestone | Proposed issue | Acceptance and dependency |
| --- | --- | --- |
| Foundation | Enforce a release profile for audiences and export permissions | Record provenance for every permitted source and asset. Default unknown permissions to disabled. Assert that restricted data is neither selected nor bundled in the commercial artifact, and that attribution travels with permitted output. |
| Foundation | Establish application accounts and hosted service authorization | Provide verified sessions, account recovery and deletion, organization roles and request-level tenant checks. CI exercises cross-tenant denials, audit event retention and restore. |
| Creator | Author and save multiple cinematic projects | Extend the Director schema and owner. Project changes survive restart, import/export round trips and recovery after a failed write. Add keyframe editing, track-specific undo/redo and a validated interchange format. |
| Creator | Render a Director project into finished media | Capture a deterministic frame sequence at requested dimensions and FPS. Encode locally, report progress and cancellation, retain attribution and check duration and media properties with fixtures. Keep issue #10 for recorded-history capture and replay exports. |
| Creator | Sell subscriptions and activate offline licenses | Success, repeated webhook, renewal, cancellation, refund and failure recovery exercised in sandbox. Hosted services enforce verified claims. Desktop verifier handles offline validity and expiry. |
| Intelligence | Measure change from licensed registered imagery | Retrieve reproducible AOI acquisitions and compare cloud-masked, aligned sources. Verify NDVI/water/area results against reference fixtures, and carry capture and processing metadata through reports. |
| AI | Generate an editable Director project from a natural-language brief | Use a schema-validated plan with locatable places, timings, citations, text and editability. Verify malformed output rejection. Build on the local/cloud model workflow in issue #11. |
| Business | Publish documented, authenticated embeds and SDK | Include example app, permitted origins, masked and revocable API keys, tenant-aware quotas, expiry and documented deployment scope. Coordinate share-link and collaborative room work in issue #13. |
| Expansion | Deliver real estate and classroom projects on the existing Studio | Add branded property templates, grade-appropriate lesson templates, accessibility checks and saved interactive output. Preserve boundary caveats and protect student data. |
| Expansion | Publish, moderate and purchase validated templates | Prevent executable imports, preserve license and version notices, and reconcile purchases, downloads and the creator ledger. Depends on billing and safe project media packaging. |
| Release | Validate isolated production deployments and signed artifacts | Verify reverse-proxy topology, health/backup/restore, branding, recovery, retention, dependency/license assessments and cross-platform distribution. Use issue #14 for desktop-specific deliverables. |
