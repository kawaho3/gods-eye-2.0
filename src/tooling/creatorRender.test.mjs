import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

const exec = promisify(execFile);
const cli = fileURLToPath(
  new URL('../../scripts/creator-render.mjs', import.meta.url),
);

test(
  'renders a moving globe to PNG and an FFmpeg video',
  {
    skip:
      process.env.GEV_CREATOR_RENDER_SMOKE !== '1' &&
      'run the dedicated Chromium and FFmpeg gate',
    timeout: 180000,
  },
  async () => {
    const directory = await mkdtemp(
      path.join(tmpdir(), 'creator-render-test-'),
    );
    try {
      const project = path.join(directory, 'scene.json');
      const pose = {
        lat: 25,
        alt: 18000000,
        pitch: -90,
        altitudeReference: 'ellipsoid',
      };
      await writeFile(
        project,
        JSON.stringify({
          version: 6,
          scenes: [
            {
              id: 'pass',
              shots: [
                {
                  id: 'shot',
                  durationSec: 0.2,
                  holdSec: 0,
                  move: { easing: 'linear', from: { ...pose, lon: -45 } },
                  camera: { ...pose, lon: 45 },
                },
              ],
            },
          ],
        }),
      );
      const common = [
        cli,
        '--project',
        project,
        '--size',
        '320x180',
        '--fps',
        '24',
        '--software',
        ...(process.env.GEV_CREATOR_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
      ];
      const sequence = path.join(directory, 'frames');
      await exec(
        process.execPath,
        [...common, '--output', sequence, '--frames'],
        { timeout: 55000 },
      );
      assert.deepEqual(
        (await readdir(sequence)).sort(),
        Array.from({ length: 5 }, (_, i) => `frame-00000${i}.png`),
      );
      const first = await readFile(path.join(sequence, 'frame-000000.png'));
      const last = await readFile(path.join(sequence, 'frame-000004.png'));
      const expectedSize = { width: 320, height: 180 };
      const { width, height } = await sharp(first).metadata();
      assert.deepEqual({ width, height }, expectedSize);
      const stats = await sharp(first).stats();
      assert.ok(
        stats.channels[2].stdev > 15,
        'globe appears against the background',
      );
      assert.notDeepEqual(first, last, 'camera motion changes pixels');

      const video = path.join(directory, 'pass.mp4');
      await exec(process.execPath, [...common, '--output', video], {
        timeout: 55000,
      });
      const { stdout } = await exec('ffprobe', [
        '-v',
        'error',
        '-count_frames',
        '-show_entries',
        'stream=codec_name,width,height,avg_frame_rate,nb_read_frames',
        '-of',
        'json',
        video,
      ]);
      assert.deepEqual(JSON.parse(stdout).streams, [
        {
          codec_name: 'h264',
          ...expectedSize,
          avg_frame_rate: '24/1',
          nb_read_frames: '5',
        },
      ]);
      await assert.rejects(
        exec(process.execPath, [...common, '--output', video]),
        /output already exists/i,
      );

      const still = path.join(directory, 'still.png');
      await exec(
        process.execPath,
        [...common, '--size', '3840x2160', '--output', still, '--frame', '1'],
        { timeout: 55000 },
      );
      const metadata = await sharp(still).metadata();
      assert.equal(metadata.width, 3840);
      assert.equal(metadata.height, 2160);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  },
);
