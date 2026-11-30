import { spawn } from 'node:child_process';
import { link, lstat, mkdtemp, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const FRAME_PATTERN = /^frame-\d{6}\.png$/;
const CODEC_ARGS = {
  '.mp4': [
    '-c:v',
    'libx264',
    '-crf',
    '18',
    '-preset',
    'medium',
    '-movflags',
    '+faststart',
  ],
  '.webm': [
    '-c:v',
    'libvpx-vp9',
    '-b:v',
    '0',
    '-crf',
    '31',
    '-cpu-used',
    '3',
    '-row-mt',
    '1',
  ],
};

async function countFrames(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const frames = entries
    .filter(({ name }) => FRAME_PATTERN.test(name))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!frames.length)
    throw new Error('No PNG frames found in the frame directory.');
  for (const [index, frame] of frames.entries()) {
    const expected = `frame-${String(index).padStart(6, '0')}.png`;
    if (frame.name !== expected || !frame.isFile()) {
      throw new Error(`Expected a regular PNG file named ${expected}.`);
    }
  }
  return frames.length;
}

function runFfmpeg(args, cwd, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, {
      cwd,
      signal,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let error;
    let killTimer;
    let diagnostics = '';
    let progress = '';

    const escalateAbort = () => {
      killTimer = setTimeout(() => child.kill('SIGKILL'), 3000);
      killTimer.unref();
    };
    signal?.addEventListener('abort', escalateAbort, { once: true });
    child.once('error', (failure) => {
      error = failure;
    });
    child.stderr.setEncoding('utf8').on('data', (chunk) => {
      diagnostics = (diagnostics + chunk).slice(-8192);
    });
    child.stdout.setEncoding('utf8').on('data', (chunk) => {
      progress = (progress + chunk).slice(-4096);
    });
    child.once('close', (code, terminationSignal) => {
      clearTimeout(killTimer);
      signal?.removeEventListener('abort', escalateAbort);
      if (signal?.aborted) {
        return reject(signal.reason);
      }
      if (error?.code === 'ENOENT') {
        return reject(
          new Error('FFmpeg is required on PATH to encode video.', {
            cause: error,
          }),
        );
      }
      if (error) return reject(error);
      if (code !== 0) {
        return reject(
          new Error(
            `FFmpeg exited with ${terminationSignal ?? code}. ${diagnostics.trim()}`,
          ),
        );
      }
      const frames = [...progress.matchAll(/^frame=(\d+)\s*$/gm)];
      return resolve(Number(frames.at(-1)?.[1]));
    });
  });
}

/** Encode an owned, contiguous PNG sequence to a new local MP4 or WebM. */
export async function encodeCreatorVideo({
  frameDirectory,
  outputPath,
  fps,
  signal,
}) {
  signal?.throwIfAborted();
  const directory = path.resolve(frameDirectory);
  const destination = path.resolve(outputPath);
  const extension = path.extname(destination).toLowerCase();
  const codec = CODEC_ARGS[extension];
  if (!codec) throw new Error('Video output must end in .mp4 or .webm.');
  if (![24, 30, 60].includes(fps))
    throw new Error('Video frame rate must be 24, 30, or 60 FPS.');

  const destinationExists = await lstat(destination).then(
    () => true,
    (error) => {
      if (error.code === 'ENOENT') return false;
      throw error;
    },
  );
  if (destinationExists)
    throw new Error(`Video output already exists: ${destination}`);

  const frameCount = await countFrames(directory);
  signal?.throwIfAborted();
  const staging = await mkdtemp(
    path.join(path.dirname(destination), '.gev-video-'),
  );
  try {
    signal?.throwIfAborted();
    const encoded = path.join(staging, `video${extension}`);
    const framesWritten = await runFfmpeg(
      [
        '-hide_banner',
        '-nostdin',
        '-loglevel',
        'error',
        '-xerror',
        '-n',
        '-nostats',
        '-progress',
        'pipe:1',
        '-f',
        'image2',
        '-framerate',
        String(fps),
        '-start_number',
        '0',
        '-i',
        'frame-%06d.png',
        '-frames:v',
        String(frameCount),
        '-an',
        '-pix_fmt',
        'yuv420p',
        ...codec,
        encoded,
      ],
      directory,
      signal,
    );
    if (framesWritten !== frameCount) {
      throw new Error(
        `FFmpeg wrote ${framesWritten || 0} of ${frameCount} frames.`,
      );
    }
    signal?.throwIfAborted();
    // The hard link publishes a complete file and refuses collisions atomically.
    await link(encoded, destination).catch((error) => {
      if (error.code === 'EEXIST') {
        throw new Error(`Video output already exists: ${destination}`, {
          cause: error,
        });
      }
      throw error;
    });
    return { outputPath: destination, frameCount };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
