<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { GlassButton } from '../../src';
import { icon } from './icons';
import { installCommand } from './install-command';

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(installCommand);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => { copied.value = false; }, 1600);
  } catch { /* The displayed command can still be selected. */ }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="install__command">
    <code>{{ installCommand }}</code>
    <GlassButton size="sm" :icon="icon(copied ? 'check-bold' : 'copy-bold', 16)"
      :aria-label="copied ? 'Copied' : 'Copy install command'" @click="copy" />
  </div>
</template>
