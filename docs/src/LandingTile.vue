<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { GlassButton, GlassSwitch } from '../../src';
import { icon } from './icons';
import { useLandingPreviewMorph } from './useLandingPreviewMorph';

const props = defineProps<{ title: string; code: string; mode: 'light' | 'dark'; stage: string; stageStyle?: Record<string, string> }>();
const override = ref<'light' | 'dark'>();
const theme = computed(() => override.value ?? props.mode);
const area = ref<HTMLElement | null>(null);
const change = useLandingPreviewMorph(area);
const copied = ref(false);
const copyFailed = ref(false);
const sun = icon('sun-fill', 15);
const moon = icon('moon-fill', 15);
const check = icon('check-bold', 15);
const copyIcon = icon('copy-bold', 15);
let timer: ReturnType<typeof setTimeout> | undefined;
let copyRevision = 0;

async function copy() {
  const revision = ++copyRevision;
  clearTimeout(timer);
  let success = false;
  try {
    await navigator.clipboard.writeText(props.code);
    success = true;
  } catch { /* The copy button reports blocked clipboard access. */ }
  if (revision !== copyRevision) return;
  copied.value = success;
  copyFailed.value = !success;
  timer = setTimeout(() => { copied.value = false; copyFailed.value = false; }, 1600);
}

onBeforeUnmount(() => {
  copyRevision++;
  clearTimeout(timer);
});
</script>

<template>
  <article class="tile preview-scope" :data-theme="theme" :data-tile="title">
    <header class="tile__copy">
      <h2 class="tile__title">{{ title }}</h2>
      <div v-if="$slots.options" class="tile__options"><slot name="options" :change="change" /></div>
    </header>
    <div class="tile__stage">
      <div ref="area" class="stage preview-scope" :class="stage" :data-theme="theme" :style="stageStyle">
        <GlassButton class="copy-code" size="sm" :icon="copied ? check : copyIcon"
          :aria-label="copied ? 'Copied' : `Copy ${title} code`"
          title="Copies the Vue 3 code for this preview" @click="copy"
        >{{ copied ? 'Copied' : copyFailed ? 'Copy unavailable' : 'Copy code' }}</GlassButton>
        <div class="preview-theme-toggle">
          <component :is="sun" />
          <GlassSwitch :aria-label="`${title} dark mode`" :checked="theme === 'dark'"
            @change="next => override = next ? 'dark' : 'light'" />
          <component :is="moon" />
        </div>
        <slot :theme="theme" />
      </div>
    </div>
  </article>
</template>
