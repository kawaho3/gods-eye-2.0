import { resolveCameraPose } from '../director/camera.js';
import { validateSceneDocument } from '../director/document.js';
import { sceneSeekState } from '../director/timeline.js';
import { normalizeProject } from '../scenes/project.js';

export const CREATOR_FRAME_RATES = Object.freeze([24, 30, 60]);
const MAX_DURATION_SEC = 120;

/** Sample the Director camera track at the output playhead, without loading shot content. */
export function createCreatorCameraPlan(project, { sceneId, fps = 30 } = {}) {
  validateSceneDocument(project);
  if (!CREATOR_FRAME_RATES.includes(fps))
    throw new RangeError('Frame rate must be 24, 30 or 60 FPS');

  const scenes = project.scenes.filter(
    (scene) => sceneId === undefined || scene.id === sceneId,
  );
  if (scenes.length !== 1) {
    const ids = project.scenes
      .map(({ id }) => id)
      .filter(Boolean)
      .join(', ');
    throw new Error(
      `Select one scene with --scene. Saved scene IDs: ${ids || '(none)'}`,
    );
  }
  const [saved] = scenes;
  if (!saved.shots.length) throw new Error('The scene has no camera shots');

  for (const shot of saved.shots) {
    for (const camera of shot.move
      ? [shot.camera, shot.move.from]
      : [shot.camera]) {
      const pose = resolveCameraPose(saved, camera);
      if (
        !pose ||
        [pose.lat, pose.lon, pose.alt].some((value) => value == null)
      )
        throw new Error(
          `Shot ${shot.id ?? '(untitled)'} needs a saved camera position`,
        );
      if (Number(pose.alt) <= 0)
        throw new Error(
          `Shot ${shot.id ?? '(untitled)'} must stay above the ellipsoid`,
        );
    }
  }

  const [scene] = normalizeProject({
    version: project.version,
    scenes: [saved],
  }).scenes;
  const durationFor = (_scene, shot) => shot.durationSec + shot.holdSec;
  const holdFor = (_scene, shot) => shot.holdSec;
  const durationSec = scene.shots.reduce(
    (sum, shot) => sum + durationFor(scene, shot),
    0,
  );
  if (durationSec > MAX_DURATION_SEC)
    throw new RangeError(
      `Camera exports are limited to ${MAX_DURATION_SEC} seconds per scene`,
    );
  const exact = durationSec * fps;
  const tolerance = Number.EPSILON * (2 * scene.shots.length + 1) * exact;
  const nearest = Math.round(exact);
  const frameCount =
    Math.abs(exact - nearest) < tolerance ? nearest : Math.ceil(exact);

  return {
    durationSec,
    frameCount,
    cameraAtFrame(index) {
      if (!Number.isInteger(index) || index < 0 || index >= frameCount)
        throw new RangeError('Frame index outside the scene');
      return sceneSeekState(
        scene,
        index / fps / durationSec,
        durationFor,
        holdFor,
      ).camera;
    },
  };
}
