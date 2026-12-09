<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { GlassButton } from '../../src';
import { icon } from './icons';
import { registryInstallCommand } from './landing-links';

const localSetup = `${import.meta.env.BASE_URL}docs/#quick-start`;
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  if (!registryInstallCommand) return;
  try {
    await navigator.clipboard.writeText(registryInstallCommand);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => { copied.value = false; }, 1600);
  } catch { /* The displayed command can still be selected. */ }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="install__command">
    <template v-if="registryInstallCommand">
      <code>{{ registryInstallCommand }}</code>
      <GlassButton size="sm" :icon="icon(copied ? 'check-bold' : 'copy-bold', 16)"
        :aria-label="copied ? 'Copied' : 'Copy install command'" @click="copy" />
    </template>
    <template v-else>
      <span>npm release pending</span>
      <GlassButton size="sm" :icon="icon('arrow-right-bold', 16)" :href="localSetup"
        aria-label="View local development setup" title="View local development setup" />
    </template>
  </div>
</template>
