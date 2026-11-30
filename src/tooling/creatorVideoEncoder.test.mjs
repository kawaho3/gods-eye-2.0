import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { encodeCreatorVideo } from '../../scripts/creator-video-encoder.mjs';

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'gev video % '));
  t.after(() => rm(directory, { force: true, recursive: true }));
  return {
    directory,
    options: {
      frameDirectory: directory,
      outputPath: path.join(directory, 'finished clip.mp4'),
      fps: 30,
    },
  };
}

async function writeFrame(directory, index) {
  const color = ['#182c64', '#ad3641', '#56dcbf'][index];
  const name = `frame-${String(index).padStart(6, '0')}.png`;
  await sharp({
    create: { width: 32, height: 24, channels: 3, background: color },
  })
    .png()
    .toFile(path.join(directory, name));
}

test('encoder rejects unsupported settings, empty inputs, and missing frames', async (t) => {
  const { directory, options } = await fixture(t);
  await assert.rejects(
    encodeCreatorVideo({
      ...options,
      outputPath: path.join(directory, 'clip.gif'),
    }),
    /\.mp4 or \.webm/,
  );
  await assert.rejects(
    encodeCreatorVideo({ ...options, fps: 25 }),
    /frame rate/,
  );
  await assert.rejects(encodeCreatorVideo(options), /No PNG frames/);
  await writeFile(path.join(directory, 'frame-000000.png'), 'fixture');
  await writeFile(path.join(directory, 'frame-000002.png'), 'fixture');
  await assert.rejects(encodeCreatorVideo(options), /frame-000001\.png/);
  assert.deepEqual((await readdir(directory)).sort(), [
    'frame-000000.png',
    'frame-000002.png',
  ]);
});

test('encoder preserves an existing output and honors pre-cancelled exports', async (t) => {
  const { options } = await fixture(t);
  await writeFile(options.outputPath, 'existing');
  await assert.rejects(encodeCreatorVideo(options), /already exists/);
  await assert.rejects(
    encodeCreatorVideo({ ...options, signal: AbortSignal.abort() }),
    { name: 'AbortError' },
  );
  assert.equal(await readFile(options.outputPath, 'utf8'), 'existing');
});

test('encoder explains a missing FFmpeg executable and removes staging', async (t) => {
  const { directory, options } = await fixture(t);
  await writeFile(path.join(directory, 'frame-000000.png'), 'fixture');
  const pathVariable =
    Object.keys(process.env).find((name) => name.toLowerCase() === 'path') ??
    'PATH';
  const originalPath = process.env[pathVariable];
  process.env[pathVariable] = directory;
  try {
    await assert.rejects(
      encodeCreatorVideo(options),
      /FFmpeg is required on PATH/,
    );
  } finally {
    if (originalPath === undefined) delete process.env[pathVariable];
    else process.env[pathVariable] = originalPath;
  }
  assert.deepEqual(await readdir(directory), ['frame-000000.png']);
});

const encoders = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], {
  encoding: 'utf8',
});
const mediaToolsAvailable = spawnSync('ffprobe', ['-version']).status === 0;

for (const { extension, encoder, codec, fps } of [
  { extension: 'mp4', encoder: 'libx264', codec: 'h264', fps: 24 },
  { extension: 'webm', encoder: 'libvpx-vp9', codec: 'vp9', fps: 60 },
]) {
  test(
    `encoder writes a complete ${extension} at the given frame rate`,
    {
      skip:
        (!mediaToolsAvailable || !encoders.stdout?.includes(encoder)) &&
        `FFmpeg with ${encoder} and ffprobe are required`,
    },
    async (t) => {
      const { directory, options } = await fixture(t);
      await Promise.all([0, 1, 2].map((index) => writeFrame(directory, index)));
      const outputPath = path.join(directory, `my clip.${extension}`);
      assert.deepEqual(
        await encodeCreatorVideo({ ...options, outputPath, fps }),
        {
          outputPath,
          frameCount: 3,
        },
      );
      const probe = spawnSync(
        'ffprobe',
        [
          '-v',
          'error',
          '-count_frames',
          '-select_streams',
          'v:0',
          '-show_entries',
          'stream=codec_name,width,height,r_frame_rate,nb_read_frames',
          '-of',
          'json',
          outputPath,
        ],
        { encoding: 'utf8' },
      );
      assert.equal(probe.status, 0, probe.stderr);
      assert.deepEqual(JSON.parse(probe.stdout).streams, [
        {
          codec_name: codec,
          width: 32,
          height: 24,
          r_frame_rate: `${fps}/1`,
          nb_read_frames: '3',
        },
      ]);
      assert.equal((await readdir(directory)).length, 4);
    },
  );
}

test(
  'only one concurrent export publishes to the same file',
  {
    skip:
      !encoders.stdout?.includes('libx264') &&
      'FFmpeg with libx264 is required',
  },
  async (t) => {
    const { directory, options } = await fixture(t);
    await writeFrame(directory, 0);
    const attempts = await Promise.allSettled([
      encodeCreatorVideo(options),
      encodeCreatorVideo(options),
    ]);
    const published = attempts.filter(({ status }) => status === 'fulfilled');
    const failed = attempts.filter(({ status }) => status === 'rejected');
    assert.deepEqual(
      published.map(({ value }) => value),
      [{ outputPath: options.outputPath, frameCount: 1 }],
    );
    assert.equal(failed.length, 1);
    assert.match(failed[0].reason.message, /already exists/);
    assert.deepEqual((await readdir(directory)).sort(), [
      'finished clip.mp4',
      'frame-000000.png',
    ]);
  },
);

test(
  'encoder cleans staging after FFmpeg fails on an invalid frame',
  {
    skip:
      !encoders.stdout?.includes('libx264') &&
      'FFmpeg with libx264 is required',
  },
  async (t) => {
    const { directory, options } = await fixture(t);
    await writeFrame(directory, 0);
    await writeFile(path.join(directory, 'frame-000001.png'), 'invalid');
    await assert.rejects(encodeCreatorVideo(options), /FFmpeg (exited|wrote)/);
    assert.deepEqual((await readdir(directory)).sort(), [
      'frame-000000.png',
      'frame-000001.png',
    ]);
  },
);
