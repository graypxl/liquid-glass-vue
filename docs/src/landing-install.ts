import { registryInstallCommand } from './landing-links';

export const quickSettings = `<script setup lang="ts">
import { ref } from 'vue';
import { GlassButton, GlassCard, GlassSlider, GlassSwitch } from 'liquid-glass-vue-port';
import 'liquid-glass-vue-port/styles.css';

const wifi = ref(true);
const volume = ref(60);

function save() {
  console.log({ wifi: wifi.value, volume: volume.value });
}
</script>

<template>
  <main style="min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #5b8cff, #c86dd7)">
    <GlassCard padding="20px" radius="28px" style="display: grid; gap: 18px; width: min(320px, 95vw)">
      <label style="display: flex; align-items: center; justify-content: space-between">
        Wi-Fi
        <GlassSwitch v-model:checked="wifi" aria-label="Wi-Fi" />
      </label>
      <GlassSlider v-model:value="volume" aria-label="Volume" />
      <GlassButton variant="filled" @click="save">Save</GlassButton>
    </GlassCard>
  </main>
</template>`;

export const setupPrompt = `Add Liquid Glass components to this Vue 3 or uni-app H5 project.

1. ${registryInstallCommand ? `For Vue 3, run ${registryInstallCommand}.` : 'The npm release is pending. For Vue 3 development from a source checkout, follow the Quick Start in the project documentation.'}
2. Import 'liquid-glass-vue-port/styles.css' at the app entry and import the components you use from 'liquid-glass-vue-port'.
3. For uni-app H5, copy uni_modules/atom-glass-nav into this project's uni_modules directory and use the easycom component names, such as <glass-button> and <glass-nav>.
4. Use GlassButton for actions, GlassSwitch with v-model:checked for toggles, GlassNav with v-model:active-index for navigation, and GlassSegmented or GlassSlider with v-model:value for options and ranges.
5. Use GlassInput for text and search, GlassMenu for actions, GlassCard for panels, and GlassSheet with v-model:open for sheets.
6. Place glass over images, gradients or scrolling content so refraction has detail to bend. Follow the system theme or set data-theme="light" or data-theme="dark" on the app root.

See the project README and the /docs/ page for component examples.`;
