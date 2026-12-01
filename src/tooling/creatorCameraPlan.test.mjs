import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseSceneDocument } from '../director/document.js';
import { createCreatorCameraPlan } from './creatorCameraPlan.js';

function project() {
  const position = {
    lat: 20,
    alt: 20000000,
    pitch: -90,
    altitudeReference: 'ellipsoid',
  };
  return {
    version: 6,
    scenes: [
      {
        id: 'pass',
        shots: [
          {
            id: 'move',
            durationSec: 0.5,
            holdSec: 0.1,
            move: { from: { ...position, lon: 170 }, easing: 'linear' },
            camera: { ...position, lon: -170 },
          },
          {
            id: 'hold',
            durationSec: 0.2,
            holdSec: 0,
            camera: { ...position, lon: -170 },
          },
        ],
      },
    ],
  };
}

test('samples the authored motion, dateline and holds at frame time', () => {
  const input = project();
  const previous = structuredClone(input);
  const plan = createCreatorCameraPlan(input);
  assert.equal(plan.frameCount, 24);
  assert.equal(plan.durationSec, 0.8);
  assert.equal(plan.cameraAtFrame(0).lon, 170);
  assert.equal(plan.cameraAtFrame(6).lon, 178);
  assert.equal(plan.cameraAtFrame(9).lon, -178);
  assert.equal(plan.cameraAtFrame(17).lon, -170);
  assert.equal(plan.cameraAtFrame(23).lon, -170);
  assert.throws(() => plan.cameraAtFrame(24), /outside/);
  assert.throws(() => plan.cameraAtFrame(0.5), /outside/);
  assert.deepEqual(input, previous);
});

test('preserves legacy numeric camera poses without inventing missing positions', () => {
  const oldProject = {
    scenes: [
      {
        shots: [{ camera: { lat: '51', lon: '-2', alt: '900', pitch: '-30' } }],
      },
    ],
  };
  assert.deepEqual(
    createCreatorCameraPlan(oldProject, { fps: 24 }).cameraAtFrame(0),
    { lat: 51, lon: -2, alt: 900, heading: 0, pitch: -30, roll: 0 },
  );
  delete oldProject.scenes[0].shots[0].camera.alt;
  assert.throws(
    () => createCreatorCameraPlan(oldProject),
    /saved camera position/,
  );
});

test('enforces format, selected scene, render duration and camera limits', () => {
  const input = project();
  input.scenes.push({ id: 'empty', shots: [] });
  assert.throws(() => createCreatorCameraPlan(input), /pass, empty/);
  assert.throws(
    () => createCreatorCameraPlan(input, { sceneId: 'empty' }),
    /no camera shots/,
  );
  assert.throws(
    () => createCreatorCameraPlan(input, { sceneId: 'pass', fps: 25 }),
    /Frame rate/,
  );
  input.scenes[0].shots[0].holdSec = 121;
  assert.throws(
    () => createCreatorCameraPlan(input, { sceneId: 'pass' }),
    /120 seconds/,
  );
  input.scenes[0].shots[0].holdSec = 0;
  input.scenes[0].shots[0].move.from.alt = -1;
  assert.throws(
    () => createCreatorCameraPlan(input, { sceneId: 'pass' }),
    /above the ellipsoid/,
  );
  assert.throws(
    () => createCreatorCameraPlan({ version: 999, scenes: [] }),
    /unsupported scene project/,
  );
});

test('Creator templates are valid editable projects with finite camera samples', () => {
  const templates = [
    ['earth-reveal', 420, 11],
    ['asia-flyover', 615, 138],
  ];
  for (const [name, frameCount, endingLongitude] of templates) {
    const file = new URL(
      `../../dev/creator-render/templates/${name}.json`,
      import.meta.url,
    );
    const saved = parseSceneDocument(readFileSync(file, 'utf8'));
    const plan = createCreatorCameraPlan(saved);
    assert.equal(plan.frameCount, frameCount);
    const current = plan.cameraAtFrame(frameCount - 1);
    assert.equal(current.lon, endingLongitude);
    for (let frame = 0; frame < frameCount; frame += 1) {
      const { lat, lon, alt } = plan.cameraAtFrame(frame);
      assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && alt > 0);
    }
  }
});
