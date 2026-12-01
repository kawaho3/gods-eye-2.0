# Local Director camera export

Render a saved Director scene to MP4, WebM, a PNG sequence, or a screenshot on your own computer. The renderer uses the existing Director camera track and the bundled Natural Earth II globe. It runs without a provider account, API key, or internet connection after dependencies are installed.

Start with an editable [Earth reveal](../dev/creator-render/templates/earth-reveal.json) or [India to Japan flyover](../dev/creator-render/templates/asia-flyover.json). In Authoring, create an empty project and import the template JSON. The templates define only camera tracks and holds. You can also pass either file directly to the renderer.

## Export a scene

1. In Director Mode, author and save a scene, then export its scene JSON using Share. A full project JSON also works. For a project with multiple scenes, pass `--scene` with the saved scene ID. The command lists available IDs when a choice is needed.
2. Use the repository's supported Node.js version and install dependencies with `npm ci`. Puppeteer uses its installed Chromium-compatible browser by default. Set `PUPPETEER_EXECUTABLE_PATH` to use your system Chrome or Chromium. Video requires FFmpeg on `PATH` with `libx264` for MP4 or `libvpx-vp9` for WebM.
3. Run the renderer from the repository root. Choose an output path that does not exist in a writable directory on a filesystem that supports hard links.

```bash
# 1080p landscape MP4 at 30 fps
node scripts/creator-render.mjs --project scene.json --output map.mp4

# 1440p portrait WebM at 60 fps
node scripts/creator-render.mjs --project scene.json --output portrait.webm --size 1440x2560 --fps 60

# 4K PNG image sequence using software rendering
node scripts/creator-render.mjs --project scene.json --output frames --frames --size 3840x2160 --software

# PNG screenshot at frame 12 (zero-based)
node scripts/creator-render.mjs --project scene.json --output still.png --frame 12
```

Use `--size` for even dimensions from 128 through 4096 pixels per side and `--fps` for 24, 30, or 60. Use `--software` for Chromium's SwiftShader path when headless GPU rendering is unavailable. Keep the Chromium sandbox enabled on a normal machine. `--no-sandbox` is an opt-in for separately isolated test containers where Chromium cannot start otherwise. Run `--help` for the command summary.

## Output and limits

- Each output frame samples Director seek timing and its existing camera easing, including authored holds. The frame at index zero starts at the beginning of the scene. Shot media timing is excluded.
- Renders contain the camera track, low-resolution world imagery, and visible credits. Layers, terrain relief, live data, custom styling, annotations, uploads, media and audio stay in the editor. Natural Earth is suited to regional and planetary framing. A close-up does not reveal street-level detail.
- Camera positions require a positive height above the WGS84 ellipsoid. Scenes are limited to 120 seconds and the PNG work files to 8 GiB. Video uses temporary storage before encoding and removes those work files when the job exits. FFmpeg encoding uses the CPU. Render time depends on the browser and hardware, especially at 4K.
- The command does not serve the editor or its provider endpoints. The temporary server binds to loopback and exposes only the renderer and Cesium assets. Input JSON is parsed as a Director document. The camera is the only project data sent to the browser. Copyright and dependency notices are still required when distributing software. [Provider review](COMMERCIAL-PROVIDERS.md)

## Verification

Run the same render and codec tests as the Creator export GitHub Actions job. Chrome or Chromium, FFmpeg and ffprobe must be installed.

```bash
GEV_CREATOR_RENDER_SMOKE=1 node --test src/tooling/creator*.test.mjs
```

The browser test renders moving globe pixels, checks a 4K still and uses ffprobe to verify video dimensions, frame count and timing. The encoder tests independently exercise both codecs and existing-output protection. Use `GEV_CREATOR_NO_SANDBOX=1` only for the isolated test-container case above.
