<script setup>
import { computed, nextTick, ref } from 'vue';
import { t } from '../../../i18n/index.js';
import UiButton from '../../kit/UiButton.vue';
import UiSelect from '../../kit/UiSelect.js';
import { useSceneStore } from '../../stores/scenes.js';

const props = defineProps({ library: { type: Object, required: true } });
const scenes = useSceneStore();
const mode = ref(null);
const name = ref('');
const nameField = ref(null);
let opener = null;
const options = computed(() =>
  props.library.projects.map(({ id, name }) => ({
    value: id,
    label: name ?? t('Original project'),
  })),
);
const activeName = computed(
  () =>
    options.value.find((option) => option.value === props.library.active)
      ?.label,
);

function begin(action, event) {
  opener = event.currentTarget;
  mode.value = action;
  name.value = action === 'renameProject' ? activeName.value : '';
  nextTick(() => {
    nameField.value?.focus();
    if (action === 'renameProject') nameField.value?.select();
  });
}

async function close() {
  mode.value = null;
  await nextTick();
  if (opener?.disabled)
    document.getElementById('scene-project-select')?.focus();
  else opener?.focus();
  opener = null;
}

async function save() {
  if (props.library.busy || !name.value.trim()) return;
  if (await scenes.act(mode.value, name.value)) await close();
}

async function remove() {
  if (
    window.confirm(
      t('Delete project "{project}" and all its scenes?', {
        project: activeName.value,
      }),
    )
  ) {
    if (await scenes.act('deleteProject')) {
      await nextTick();
      document.getElementById('scene-project-select')?.focus();
    }
  }
}
</script>

<template>
  <section
    class="scene-project-library"
    aria-labelledby="scene-project-heading"
  >
    <p id="scene-project-heading" class="scene-step-heading">{{
      t('PROJECT')
    }}</p>
    <p v-if="!library.available" class="scene-shot-hint" role="status">
      {{
        t(
          'The project library could not be read. Existing project data is preserved.',
        )
      }}
    </p>
    <template v-else>
      <div class="scene-controls">
        <UiSelect
          id="scene-project-select"
          class="gev-field"
          :aria-label="t('Director project')"
          :model-value="library.active"
          :options="options"
          :disabled="library.busy || !!mode"
          @update:model-value="scenes.act('openProject', $event)"
        />
        <UiButton
          class="scene-btn"
          variant="action"
          type="button"
          :disabled="library.busy || !!mode || !library.canCreate"
          @click="begin('createProject', $event)"
          >{{ t('NEW PROJECT') }}</UiButton
        >
        <UiButton
          class="scene-btn"
          variant="action"
          type="button"
          :disabled="library.busy || !!mode"
          @click="begin('renameProject', $event)"
          >{{ t('RENAME') }}</UiButton
        >
        <UiButton
          v-if="library.canDelete"
          class="scene-btn"
          variant="action"
          type="button"
          tone="danger"
          :disabled="library.busy || !!mode"
          @click="remove"
          >{{ t('DELETE PROJECT') }}</UiButton
        >
      </div>
      <form
        v-if="mode"
        class="scene-controls"
        @submit.prevent="save"
        @keydown.esc.stop.prevent="close"
      >
        <input
          ref="nameField"
          v-model="name"
          class="gev-field"
          :aria-label="t('Project name')"
          :placeholder="t('Project name')"
          :maxlength="library.nameLimit"
          :disabled="library.busy"
          required
        />
        <UiButton
          class="scene-btn"
          variant="primary"
          type="submit"
          :disabled="library.busy || !name.trim()"
          >{{ t('SAVE') }}</UiButton
        >
        <UiButton
          class="scene-btn"
          variant="action"
          type="button"
          :disabled="library.busy"
          @click="close"
          >{{ t('CANCEL') }}</UiButton
        >
      </form>
    </template>
  </section>
</template>
