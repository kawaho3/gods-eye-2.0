import { uid } from './project.js';

export const SCENE_PROJECT_KEY = 'godsEyeView.sceneProject.v2';
export const ORIGINAL_PROJECT = 'original';
const PROJECT_NAME_LIMIT = 80;

const LIBRARY_KEY = 'godsEyeView.sceneProjectLibrary.v1';
const CHECKPOINT_KEY = 'godsEyeView.sceneProject.checkpoint.v1';
const LIBRARY_LIMIT = 4 * 1024 * 1024;
const PROJECT_LIMIT = 24;
const PROJECT_ID = /^project-[a-z0-9-]+$/;

function validName(value) {
  return (
    typeof value === 'string' &&
    value.length <= PROJECT_NAME_LIMIT &&
    value.trim() === value &&
    value.length > 0 &&
    !/[\x00-\x1f\x7f]/.test(value)
  );
}

function decode(raw) {
  const empty = {
    version: 1,
    active: ORIGINAL_PROJECT,
    originalName: null,
    projects: [],
  };
  if (raw === null) return empty;
  if (raw.length > LIBRARY_LIMIT)
    throw new Error('Project library exceeds its storage limit');
  const library = JSON.parse(raw);
  if (
    library?.version !== 1 ||
    (library.originalName !== null && !validName(library.originalName)) ||
    !Array.isArray(library.projects) ||
    library.projects.length > PROJECT_LIMIT
  ) {
    throw new Error('Invalid project library');
  }
  const ids = new Set([ORIGINAL_PROJECT]);
  for (const entry of library.projects) {
    if (
      typeof entry?.id !== 'string' ||
      !PROJECT_ID.test(entry.id) ||
      ids.has(entry.id) ||
      !validName(entry.name) ||
      typeof entry.document !== 'string' ||
      (entry.checkpoint !== undefined && typeof entry.checkpoint !== 'string')
    ) {
      throw new Error('Invalid project library entry');
    }
    ids.add(entry.id);
  }
  if (!ids.has(library.active)) throw new Error('Unknown active project');
  return library;
}

/** Keep saved scene documents in their existing format inside a versioned index. */
export function createSceneProjectLibrary(storage) {
  let raw = null;
  let library = decode(null);
  let unreadable = false;
  try {
    raw = storage().getItem(LIBRARY_KEY);
    library = decode(raw);
  } catch {
    unreadable = true;
  }

  function commit(next) {
    const store = storage();
    if (unreadable || store.getItem(LIBRARY_KEY) !== raw) {
      throw new Error('Project library changed or could not be read');
    }
    const payload = JSON.stringify(next);
    if (payload.length > LIBRARY_LIMIT)
      throw new Error('Project library is full');
    store.setItem(LIBRARY_KEY, payload);
    raw = payload;
    library = next;
  }

  const entryFor = (id) => library.projects.find((entry) => entry.id === id);
  function updateActive(patch) {
    commit({
      ...library,
      projects: library.projects.map((entry) =>
        entry.id === library.active ? { ...entry, ...patch } : entry,
      ),
    });
  }
  function documentFor(id) {
    if (id === ORIGINAL_PROJECT) return storage().getItem(SCENE_PROJECT_KEY);
    const entry = entryFor(id);
    if (!entry) throw new Error('Unknown project');
    return entry.document;
  }

  return {
    state() {
      return {
        available: !unreadable,
        active: library.active,
        nameLimit: PROJECT_NAME_LIMIT,
        canCreate: library.projects.length < PROJECT_LIMIT,
        projects: [
          { id: ORIGINAL_PROJECT, name: library.originalName },
          ...library.projects.map(({ id, name }) => ({ id, name })),
        ],
      };
    },
    documentFor,
    save(document) {
      const id = library.active;
      if (id === ORIGINAL_PROJECT) {
        storage().setItem(SCENE_PROJECT_KEY, document);
        return;
      }
      updateActive({ document });
    },
    checkpoint(document) {
      if (library.active === ORIGINAL_PROJECT) {
        storage().setItem(CHECKPOINT_KEY, document);
        return;
      }
      updateActive({ checkpoint: document });
    },
    create(name, document) {
      if (!validName(name) || library.projects.length >= PROJECT_LIMIT) {
        throw new Error('Invalid project name or project limit reached');
      }
      const id = uid('project');
      if (!PROJECT_ID.test(id) || entryFor(id))
        throw new Error('Could not assign project ID');
      commit({
        ...library,
        active: id,
        projects: [...library.projects, { id, name, document }],
      });
    },
    rename(name) {
      if (!validName(name)) throw new Error('Invalid project name');
      if (library.active === ORIGINAL_PROJECT) {
        commit({ ...library, originalName: name });
        return;
      }
      updateActive({ name });
    },
    open(id) {
      if (id !== ORIGINAL_PROJECT && !entryFor(id))
        throw new Error('Unknown project');
      commit({ ...library, active: id });
    },
    removeActive() {
      if (library.active === ORIGINAL_PROJECT)
        throw new Error('Cannot remove original project');
      commit({
        ...library,
        active: ORIGINAL_PROJECT,
        projects: library.projects.filter(
          (entry) => entry.id !== library.active,
        ),
      });
    },
  };
}
