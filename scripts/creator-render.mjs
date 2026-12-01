#!/usr/bin/env node
import { constants } from 'node:fs';
import {
  link,
  lstat,
  mkdir,
  mkdtemp,
  open,
  readFile,
  readdir,
  rm,
  rmdir,
  unlink,
  writeFile,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import puppeteer from 'puppeteer';
import { commercialProviderDecision } from '../src/commercial/providerPolicy.js';
import {
  parseSceneDocument,
  SCENE_DOCUMENT_LIMITS,
} from '../src/director/document.js';
import { createCreatorCameraPlan } from '../src/tooling/creatorCameraPlan.js';
import { encodeCreatorVideo } from './creator-video-encoder.mjs';

const require = createRequire(import.meta.url);
const pageRoot = fileURLToPath(
  new URL('../dev/creator-render/', import.meta.url),
);
const frameRenderer = fileURLToPath(
  new URL('../src/render/cesium/creatorOfflineFrame.js', import.meta.url),
);
const cesiumRoot = path.join(
  path.dirname(require.resolve('cesium/package.json')),
  'Build',
  'Cesium',
);
const mime = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.xml': 'application/xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};

function localAsset(requestPath) {
  if (requestPath === '/') return path.join(pageRoot, 'index.html');
  if (requestPath === '/render.js') return frameRenderer;
  if (requestPath === '/render.css') return path.join(pageRoot, 'render.css');
  const match =
    /^\/cesium\/(Cesium\.js|(?:Assets|Widgets|Workers|ThirdParty)\/[a-z0-9_./-]+)$/i.exec(
      requestPath,
    );
  if (
    !match ||
    match[1].split('/').some((part) => !part || part === '.' || part === '..')
  )
    return null;
  return path.join(cesiumRoot, match[1]);
}

async function startRendererServer() {
  const server = createServer(async (request, response) => {
    const filename =
      request.method === 'GET' &&
      request.headers.host === `127.0.0.1:${server.address().port}` &&
      localAsset(request.url);
    try {
      if (!filename) throw new Error('Invalid local asset route');
      const body = await readFile(filename);
      response
        .writeHead(200, {
          'Content-Type':
            mime[path.extname(filename)] ?? 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'",
        })
        .end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
}

async function readProject(filename) {
  const handle = await open(
    filename,
    constants.O_RDONLY | constants.O_NONBLOCK,
  );
  try {
    const { size, mode } = await handle.stat();
    if (
      (mode & constants.S_IFMT) !== constants.S_IFREG ||
      size > SCENE_DOCUMENT_LIMITS.bytes
    )
      throw new Error('Use a regular Director JSON file of up to 5 MiB');
    const buffer = Buffer.alloc(size + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await handle.read(
        buffer,
        offset,
        buffer.length - offset,
        offset,
      );
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if (offset !== size)
      throw new Error('Director JSON file changed during reading');
    return parseSceneDocument(buffer.subarray(0, offset).toString('utf8'));
  } finally {
    await handle.close();
  }
}

async function publishFrameDirectory(staging, destination, signal) {
  const frames = await readdir(staging);
  const linked = [];
  await mkdir(destination);
  try {
    for (const frame of frames) {
      signal.throwIfAborted();
      const output = path.join(destination, frame);
      await link(path.join(staging, frame), output);
      linked.push(output);
    }
  } catch (error) {
    // A person may have placed unrelated files in the directory since mkdir.
    // Roll back only the names this invocation successfully published.
    await Promise.allSettled(linked.map((filename) => unlink(filename)));
    await rmdir(destination).catch(() => {});
    throw error;
  }
}

const usage = `Render the camera track of a saved Director scene on the bundled Natural Earth globe.

Usage: node scripts/creator-render.mjs --project scene.json --output video.mp4 [options]
  --scene ID          Scene ID, required for multi-scene projects
  --size WIDTHxHEIGHT Even dimensions up to 4096x4096 (default: 1920x1080)
  --fps 24|30|60      Frames per second (default: 30)
  --frames           Write an image sequence to a new output directory
  --frame INDEX      Write one frame to a new .png file (first frame: 0)
  --software         Use SwiftShader software rendering
  --no-sandbox       For isolated containers where the Chromium sandbox cannot start
  --help             Show this usage

Video supports .mp4 and .webm with FFmpeg on PATH. Set PUPPETEER_EXECUTABLE_PATH
to use installed Chromium. The render includes camera motion and Natural Earth
attribution. It uses authored holds and ignores live layers, media and effects.`;

async function main() {
  const { values } = parseArgs({
    options: {
      project: { type: 'string' },
      output: { type: 'string' },
      scene: { type: 'string' },
      size: { type: 'string', default: '1920x1080' },
      fps: { type: 'string', default: '30' },
      frames: { type: 'boolean' },
      frame: { type: 'string' },
      software: { type: 'boolean' },
      'no-sandbox': { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (!values.project || !values.output)
    throw new Error('--project and --output are required (see --help)');
  const outputPath = path.resolve(values.output);
  const extension = path.extname(outputPath).toLowerCase();
  const singleFrame = values.frame !== undefined;
  if (values.frames && singleFrame)
    throw new Error('Choose either --frames or --frame');
  if (singleFrame && extension !== '.png')
    throw new Error('--frame output must end in .png');
  if (!singleFrame && !values.frames && !['.mp4', '.webm'].includes(extension))
    throw new Error('Video output must end in .mp4 or .webm');
  const size = /^(\d{2,4})x(\d{2,4})$/.exec(values.size);
  const [width, height] = size?.slice(1).map(Number) ?? [];
  if (
    !size ||
    [width, height].some(
      (dimension) => dimension < 128 || dimension > 4096 || dimension % 2,
    )
  )
    throw new Error('Use even output dimensions from 128 to 4096 pixels');
  if (!['24', '30', '60'].includes(values.fps))
    throw new Error('Use --fps 24, 30 or 60');
  const fps = Number(values.fps);
  if (!commercialProviderDecision('natural-earth-ii-cesium', 'export').allowed)
    throw new Error(
      'Natural Earth imagery is not approved for export in the provider registry',
    );
  const plan = createCreatorCameraPlan(await readProject(values.project), {
    sceneId: values.scene,
    fps,
  });
  if (singleFrame && !/^\d+$/.test(values.frame))
    throw new Error('--frame must be a nonnegative integer');
  const startFrame = singleFrame ? Number(values.frame) : 0;
  const frameCount = singleFrame ? 1 : plan.frameCount;
  plan.cameraAtFrame(startFrame);
  const exists = await lstat(outputPath).then(
    () => true,
    (error) => {
      if (error.code === 'ENOENT') return false;
      throw error;
    },
  );
  if (exists) throw new Error(`Output already exists: ${outputPath}`);

  const abort = new AbortController();
  const onInterrupt = () => abort.abort(new Error('Render cancelled'));
  process.once('SIGINT', onInterrupt);
  process.once('SIGTERM', onInterrupt);
  let browser;
  let server;
  let frameDirectory;
  const browserFailures = new Set();
  const reportBrowserFailure = (message) => {
    if (browserFailures.size < 8) browserFailures.add(message);
  };
  try {
    const parent =
      singleFrame || values.frames ? path.dirname(outputPath) : tmpdir();
    frameDirectory = await mkdtemp(path.join(parent, '.director-frames-'));
    server = await startRendererServer();
    browser = await puppeteer.launch({
      defaultViewport: { width, height, deviceScaleFactor: 1 },
      protocolTimeout: 45000,
      handleSIGINT: false,
      handleSIGTERM: false,
      handleSIGHUP: false,
      args: [
        ...(values.software
          ? [
              '--use-gl=angle',
              '--use-angle=swiftshader',
              '--enable-unsafe-swiftshader',
            ]
          : []),
        ...(values['no-sandbox'] ? ['--no-sandbox'] : []),
      ],
    });
    abort.signal.throwIfAborted();
    const closeBrowserOnAbort = () => {
      void browser.close().catch(() => {});
    };
    abort.signal.addEventListener('abort', closeBrowserOnAbort, { once: true });
    const page = await browser.newPage();
    const origin = `http://127.0.0.1:${server.address().port}`;
    page.on('pageerror', (error) => {
      reportBrowserFailure(error.message);
    });
    page.on('response', (response) => {
      const { pathname } = new URL(response.url());
      if (response.status() >= 400 && pathname !== '/favicon.ico')
        reportBrowserFailure(`${response.status()} for ${pathname}`);
    });
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        !message.location().url?.endsWith('/favicon.ico')
      )
        reportBrowserFailure(message.text());
    });
    await page.goto(origin, { waitUntil: 'load' });
    await page.evaluate(() => window.startCreatorRenderer());
    let bytes = 0;
    for (let offset = 0; offset < frameCount; offset += 1) {
      abort.signal.throwIfAborted();
      await page.evaluate(
        (camera) => window.renderCreatorFrame(camera),
        plan.cameraAtFrame(startFrame + offset),
      );
      const png = await page.screenshot({ type: 'png' });
      bytes += png.byteLength;
      if (bytes > 8 * 1024 ** 3)
        throw new Error('PNG frames exceeded the 8 GiB output limit');
      const filename = path.join(
        frameDirectory,
        `frame-${String(offset).padStart(6, '0')}.png`,
      );
      await writeFile(filename, png, { flag: 'wx' });
    }
    await browser.close();
    abort.signal.removeEventListener('abort', closeBrowserOnAbort);
    browser = undefined;
    abort.signal.throwIfAborted();
    if (singleFrame)
      await link(path.join(frameDirectory, 'frame-000000.png'), outputPath);
    else if (values.frames)
      await publishFrameDirectory(frameDirectory, outputPath, abort.signal);
    else
      await encodeCreatorVideo({
        frameDirectory,
        outputPath,
        fps,
        signal: abort.signal,
      });
    console.log(
      `Rendered ${frameCount} frame${frameCount === 1 ? '' : 's'} at ${width}×${height} to ${outputPath}`,
    );
  } catch (error) {
    abort.signal.throwIfAborted();
    if (browserFailures.size)
      throw new Error(
        `${error.message}. Browser: ${[...browserFailures].join(' | ')}`,
        {
          cause: error,
        },
      );
    throw error;
  } finally {
    await browser?.close().catch(() => {});
    if (server)
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    process.removeListener('SIGINT', onInterrupt);
    process.removeListener('SIGTERM', onInterrupt);
    if (frameDirectory)
      await rm(frameDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`Director render: ${error.message}`);
  process.exitCode = 1;
});
