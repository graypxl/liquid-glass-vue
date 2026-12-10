<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import ShowcaseHost from '../../examples/showcase/ShowcaseHost.vue';
import LandingMusicDemo from './LandingMusicDemo.vue';
import LandingPhotoDemo from './LandingPhotoDemo.vue';
import { icon } from './icons';
import { tr } from './landing-locale';

const props = defineProps<{ mode: 'light' | 'dark' }>();

const previews = {
  home: { name: tr('Home', '首页'), icon: 'house-fill' },
  music: { name: tr('Music player', '音乐播放器'), icon: 'music-note-fill' },
  photo: { name: tr('Photo editor', '照片编辑器'), icon: 'sparkle-fill' },
};
type Demo = keyof typeof previews;

const demos: Demo[] = ['home', 'music', 'photo'];
const order = ref<[Demo, Demo, Demo]>(['music', 'home', 'photo']);
const activeDemo = computed(() => order.value[1]);
const stage = ref<HTMLElement>();
const previewOverride = ref<'light' | 'dark'>();
const previewMode = computed({
  get: () => previewOverride.value ?? props.mode,
  set: mode => { previewOverride.value = mode; },
});

const positions = ['left', 'center', 'right'] as const;
const sideControls = computed(() => ([
  { demo: order.value[0], side: 'left' },
  { demo: order.value[2], side: 'right' },
] as const));

async function selectDemo(side: 'left' | 'right', event: MouseEvent) {
  const [left, center, right] = order.value;
  order.value = side === 'left' ? [right, left, center] : [center, right, left];
  if (event.detail === 0) {
    await nextTick();
    stage.value?.querySelector<HTMLElement>('[data-position="center"]')?.focus({ preventScroll: true });
  }
}
</script>

<template>
  <div ref="stage" class="hero__stage" data-testid="landing-preview">
    <div class="hero__phones">
      <button
        v-for="{ demo, side } in sideControls"
        :key="side"
        type="button"
        class="hero__preview-control"
        :class="'hero__preview-control--' + side"
        :aria-label="tr('Show ' + previews[demo].name, '切换到' + previews[demo].name)"
        :title="previews[demo].name"
        @click="selectDemo(side, $event)"
      >
        <span class="hero__preview-icon" aria-hidden="true">
          <component :is="icon(previews[demo].icon, 20)" />
        </span>
      </button>
      <div
        v-for="demo in demos"
        :key="demo"
        class="hero__phone"
        role="group"
        tabindex="-1"
        :aria-label="previews[demo].name"
        :aria-hidden="activeDemo === demo ? undefined : true"
        :inert="activeDemo !== demo"
        :data-demo="demo"
        :data-position="positions[order.indexOf(demo)]"
        :data-theme="previewMode"
      >
        <ShowcaseHost v-if="demo === 'home'" v-model:preview-mode="previewMode" embedded />
        <ShowcaseHost v-else embedded>
          <LandingMusicDemo v-if="demo === 'music'" :active="activeDemo === demo" />
          <LandingPhotoDemo v-else :active="activeDemo === demo" />
        </ShowcaseHost>
      </div>
    </div>
  </div>
</template>
