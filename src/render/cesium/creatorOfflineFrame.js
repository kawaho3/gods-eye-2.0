/** Browser entry served only by the local Creator export command. */
window.CESIUM_BASE_URL = '/cesium/';

window.startCreatorRenderer = async () => {
  const C = window.Cesium;
  // The renderer uses the CesiumJS library and no Cesium ion service.
  C.CreditDisplay.cesiumCredit = new C.Credit('Rendered with CesiumJS', true);
  const widget = new C.CesiumWidget(document.getElementById('globe'), {
    baseLayer: false,
    skyBox: false,
    skyAtmosphere: false,
    scene3DOnly: true,
    useDefaultRenderLoop: false,
  });
  const { scene } = widget;
  scene.rethrowRenderErrors = true;
  scene.globe.enableLighting = false;
  scene.globe.showGroundAtmosphere = false;
  // The globe is a smooth ellipsoid and its fixed atlas stops at level 2.
  // A higher resolution output need not queue fine terrain detail.
  scene.globe.maximumScreenSpaceError = 6;
  scene.globe.preloadAncestors = false;
  scene.backgroundColor = C.Color.fromCssColorString('#030711');
  scene.fog.enabled = false;
  widget.resize();

  const imagery = await C.TileMapServiceImageryProvider.fromUrl(
    '/cesium/Assets/Textures/NaturalEarthII',
    { maximumLevel: 2 },
  );
  let tileError;
  let pendingTiles = 0;
  scene.globe.tileLoadProgressEvent.addEventListener((count) => {
    pendingTiles = count;
  });
  imagery.errorEvent.addEventListener((error) => {
    tileError = error.message;
    error.retry = false;
  });
  scene.imageryLayers.addImageryProvider(imagery);

  window.renderCreatorFrame = async ({
    lon,
    lat,
    alt,
    heading,
    pitch,
    roll,
  }) => {
    scene.camera.setView({
      destination: C.Cartesian3.fromDegrees(lon, lat, alt),
      orientation: {
        heading: C.Math.toRadians(heading),
        pitch: C.Math.toRadians(pitch),
        roll: C.Math.toRadians(roll),
      },
    });
    let settledFrames = 0;
    const deadline = performance.now() + 30000;
    while (settledFrames < 2) {
      if (performance.now() >= deadline)
        throw new Error(
          `Timed out loading local globe tiles (${pendingTiles} pending)`,
        );
      widget.render();
      if (tileError) throw new Error(tileError);
      settledFrames = scene.globe.tilesLoaded ? settledFrames + 1 : 0;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  };
};
