const unrestricted = {
  display: 'allowed',
  cache: 'allowed',
  redistribute: 'allowed',
  export: 'allowed',
};
const restricted = {
  display: 'prohibited',
  cache: 'prohibited',
  redistribute: 'prohibited',
  export: 'prohibited',
};
const reviewRequired = {
  display: 'review-required',
  cache: 'review-required',
  redistribute: 'review-required',
  export: 'review-required',
};

// These are release defaults for the current project, not a substitute for a
// provider contract. In particular a credential does not widen these rights.
const records = {
  'natural-earth': {
    name: 'Natural Earth bundled vectors',
    license: 'Public domain',
    rights: unrestricted,
    attribution: 'Made with Natural Earth (courtesy)',
    credentials: 'None',
    limits: 'Bundled vector datasets only.',
    sources: ['https://www.naturalearthdata.com/about/terms-of-use/'],
  },
  'natural-earth-ii-cesium': {
    name: 'Natural Earth II raster bundled with Cesium',
    license: 'Public domain',
    rights: unrestricted,
    attribution: 'Made with Natural Earth (courtesy)',
    credentials: 'None',
    limits:
      'Applies to the local Assets/Textures/NaturalEarthII tree in Cesium 1.138.0 and @cesium/engine 22.3.0. Recheck when upgrading these dependencies.',
    sources: [
      'https://github.com/nvkelso/natural-earth-vector/blob/ca96624a56bd078437bca8184e78163e5039ad19/LICENSE.md',
      'https://github.com/CesiumGS/cesium/blob/f98d73eae939217815eb03167c275722417d23bb/LICENSE.md#public-domain-data-from-natural-earth',
      'https://github.com/CesiumGS/cesium/blob/f98d73eae939217815eb03167c275722417d23bb/packages/engine/Source/Assets/Textures/NaturalEarthII/tilemapresource.xml',
    ],
  },
  'project-fleet-models': {
    name: 'Project-authored fleet and Tiangong models',
    license: 'MIT',
    rights: unrestricted,
    attribution:
      'Keep the repository MIT copyright and license notice with distributions.',
    credentials: 'None',
    limits: 'Excludes the NASA ISS model and externally sourced textures.',
    sources: ['public/models/README.md', 'LICENSE'],
  },
  'telegeography-cables': {
    name: 'TeleGeography Submarine Cable Map',
    license: 'CC BY-NC-SA 3.0',
    rights: restricted,
    attribution: '© TeleGeography — submarinecablemap.com',
    credentials: 'Separate commercial agreement required',
    limits:
      'Exclude the bundled GeoJSON and its asset references from commercial artifacts.',
    sources: [
      'src/data/local_data/telegeography_submarine_cables/README.md',
      'https://www.submarinecablemap.com/faq',
    ],
  },
  'bhote-koshi-event': {
    name: 'Bhote Koshi event imagery and derived centerline',
    license:
      'CC BY-NC 4.0 for the bundled imagery and centerline; linked media have owner-specific terms',
    rights: restricted,
    attribution:
      'Vantor Open Data Program; GeoPera reconstruction; linked-media owners',
    credentials:
      'Separate commercial permission from the relevant rights holders',
    limits:
      'Exclude the event pack, compiled coordinate data, and scene/tool entrypoints.',
    sources: [
      'public/events/bhote-koshi-2026/README.md',
      'https://vantor.com/company/open-data-program',
      'https://github.com/geo-pera/bhotekoshi-2026-reconstruction',
    ],
  },
  'opensky-network': {
    name: 'OpenSky Network',
    license: 'OpenSky terms; baseline non-commercial research/education use',
    rights: restricted,
    attribution: 'OpenSky Network and Schäfer et al., IPSN 2014',
    credentials: 'Appropriate written agreement for commercial operational use',
    limits:
      'Anonymous usage is rate-limited. An API credential alone grants no commercial use.',
    sources: [
      'DATA_SOURCES.md',
      'https://opensky-network.org/about/terms-of-use',
    ],
  },
  'esri-world-imagery': {
    name: 'Esri World Imagery tile service',
    license: 'Esri service and contributor terms',
    rights: reviewRequired,
    attribution:
      'Esri, Maxar, Earthstar Geographics, and the GIS User Community; use current tile credits',
    credentials: 'Review application authorization and provider account terms',
    limits:
      'Default community basemap; approve only the contracted service and exact operations.',
    sources: [
      'DATA_SOURCES.md',
      'https://www.esri.com/en-us/legal/terms/full-master-agreement',
    ],
  },
  'openstreetmap-data': {
    name: 'OpenStreetMap database and derivatives',
    license: 'ODbL 1.0',
    rights: reviewRequired,
    attribution:
      '© OpenStreetMap contributors with a link to the copyright page',
    credentials: 'None for the underlying database',
    limits:
      'Review adapted-database obligations, attribution and the chosen delivery service separately.',
    sources: [
      'https://www.openstreetmap.org/copyright',
      'https://opendatacommons.org/licenses/odbl/1-0/',
    ],
  },
  'osm-standard-tiles': {
    name: 'OpenStreetMap Foundation standard raster tile service',
    license: 'OSMF tile usage policy; underlying data ODbL 1.0',
    rights: { ...reviewRequired, redistribute: 'prohibited' },
    attribution: '© OpenStreetMap contributors',
    credentials: 'None for the public service',
    limits:
      'Public service has no SLA and forbids offline bulk downloads; review tile policy and use a suitable host for production.',
    sources: ['https://operations.osmfoundation.org/policies/tiles/'],
  },
  'google-maps-platform': {
    name: 'Google Maps Platform (Map Tiles, Places, Geocoding, Street View)',
    license: 'Google Maps Platform terms and service-specific terms',
    rights: {
      ...reviewRequired,
      cache: 'prohibited',
      redistribute: 'prohibited',
    },
    attribution:
      'Use the Google logo and complete content attribution supplied by the API.',
    credentials:
      'Product-appropriate Google Maps key, billing and account eligibility',
    limits:
      'Review allowed display and recording for each API separately. Any caching exception requires a separate decision.',
    sources: [
      'https://cloud.google.com/maps-platform/terms',
      'https://developers.google.com/maps/documentation/tile/policies',
    ],
  },
  'cesium-ion': {
    name: 'Cesium ion managed services and asset catalog',
    license: 'Cesium ion terms and per-asset provider terms',
    rights: reviewRequired,
    attribution: 'Cesium ion and applicable asset-provider credits',
    credentials: 'Cesium ion token and a plan that covers the intended use',
    limits:
      'Check the plan and asset separately; CesiumJS Apache 2.0 does not extend to ion content.',
    sources: [
      'https://cesium.com/legal/terms-of-service/',
      'https://github.com/CesiumGS/cesium/blob/main/LICENSE.md',
    ],
  },
  'reearth-terrain': {
    name: 'Re:Earth / Mapterhorn terrain',
    license:
      'CC BY 4.0 for the identified terrain dataset; endpoint use remains to be reviewed',
    rights: reviewRequired,
    attribution: 'Re:Earth / Mapterhorn and underlying sources as required',
    credentials: 'None for the current public endpoints',
    limits:
      'Review the tile and heights endpoints, quota and permission to persist or export.',
    sources: [
      'DATA_SOURCES.md',
      'src/render/cesium/mapTerrain.js',
      'https://mapterhorn.com/',
    ],
  },
  'public-camera-catalog': {
    name: 'Standalone public camera catalog and imagery',
    license: 'Mixed; varies by catalog, camera, frame and owner',
    rights: reviewRequired,
    attribution: 'Provider, owner, and camera-specific attribution',
    credentials:
      'Per-provider key, certificate or written agreement where required',
    limits:
      'Approve catalog and media operations separately per owner; availability of an image URL establishes no permission.',
    sources: [
      'DATA_SOURCES.md',
      'https://www.nyc.gov/html/dot/html/about/datafeeds.shtml',
    ],
  },
  'nasa-iss-model': {
    name: 'NASA ISS GLB model with partner marks',
    license:
      'NASA media usage guidelines; partner logos and insignia have separate terms',
    rights: reviewRequired,
    attribution: 'ISS model: NASA 3D Resources',
    credentials: 'None',
    limits:
      'Confirm restrictions on the rendered model, textures and marks before release.',
    sources: [
      'public/models/README.md',
      'https://www.nasa.gov/nasa-brand-center/images-and-media/',
    ],
  },
  'sentinel-2': {
    name: 'Copernicus Sentinel-2 mission data (upstream mission products)',
    license:
      'Copernicus Sentinel data legal notice; catalog and endpoint terms separate',
    rights: reviewRequired,
    attribution:
      'Use the applicable Copernicus Sentinel source and modification notice.',
    credentials: 'Catalog or endpoint dependent',
    limits:
      'Review the exact product, its notice, quotas and any third-party imagery, especially derivative mosaics.',
    sources: ['https://dataspace.copernicus.eu/terms-and-conditions'],
  },
  'landsat-usgs': {
    name: 'USGS Landsat mission data',
    license: 'USGS public-domain distribution guidance for Landsat data',
    rights: reviewRequired,
    attribution: 'U.S. Geological Survey and the dataset/product identifier',
    credentials: 'Delivery endpoint dependent',
    limits:
      'Approve a specific archive, product, and endpoint rather than treating arbitrary third-party renderings as public domain.',
    sources: ['https://www.usgs.gov/faqs/are-landsat-data-public-domain'],
  },
  'nasa-gibs': {
    name: 'NASA GIBS / CMR imagery and catalog',
    license: 'NASA and per-layer partner/source terms',
    rights: reviewRequired,
    attribution:
      'NASA Earthdata and mission, product and provider-specific credits',
    credentials: 'Dataset and delivery endpoint dependent',
    limits:
      'Approve per-layer redistribution, snapshot resolution, download quotas, and partner terms.',
    sources: [
      'DATA_SOURCES.md',
      'https://www.earthdata.nasa.gov/data/tools/gibs',
    ],
  },
  'upstream-web-fonts': {
    name: 'Fonts and symbols loaded by the standalone shell',
    license:
      'Family- and distribution-specific; confirm the exact shipped files',
    rights: reviewRequired,
    attribution:
      'Keep each family’s license notice when bundling and respect modification terms.',
    credentials: 'None',
    limits:
      'Audit JetBrains Mono, Inter, Noto Arabic/Hebrew and Material Symbols separately before bundling or packaging.',
    sources: ['index.html', 'https://developers.google.com/fonts/faq'],
  },
  'local-ai-models': {
    name: 'Local AI models obtained from a model registry',
    license:
      'Model weights, voice packs, model outputs and software have separate terms',
    rights: reviewRequired,
    attribution: 'Per-model notice and model identifier/revision',
    credentials: 'Runtime and model-specific',
    limits:
      'Audit exact weight, language and voice revisions before bundling. Ollama, Whisper or Piper license alone is insufficient.',
    sources: [
      'https://ollama.com/library',
      'https://github.com/openai/whisper',
      'https://github.com/OHF-Voice/piper1-gpl',
    ],
  },
  'ffmpeg-distribution': {
    name: 'FFmpeg distribution and encoder configuration',
    license:
      'LGPL/GPL according to build flags and linked libraries; codecs may carry separate patent obligations',
    rights: reviewRequired,
    attribution:
      'Ship applicable software notices, source access and required terms for the exact build.',
    credentials: 'None for user-installed FFmpeg',
    limits:
      'A locally installed binary and shipment of a binary are separate decisions. Review enabled encoders and target markets.',
    sources: [
      'https://ffmpeg.org/legal.html',
      'https://ffmpeg.org/doxygen/trunk/md_LICENSE.html',
    ],
  },
};

export const PROVIDER_LICENSE_REVIEW_DATE = '2026-11-30';

/** Registry entries are immutable so application code cannot widen release rights. */
export const PROVIDER_LICENSES = Object.freeze(
  Object.fromEntries(
    Object.entries(records).map(([id, entry]) => [
      id,
      Object.freeze({
        ...entry,
        reviewedOn: PROVIDER_LICENSE_REVIEW_DATE,
        rights: Object.freeze({ ...entry.rights }),
        sources: Object.freeze([...entry.sources]),
      }),
    ]),
  ),
);
