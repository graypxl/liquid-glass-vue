<script setup lang="ts">
import { h, ref, watch } from 'vue';
import type { GlassNavItem } from '../../uni_modules/liquid-glass-vue/web/types';

const activeIndex = ref(0);
const segment = ref(0);
const dark = ref(false);
watch(dark, value => { document.documentElement.dataset.theme = value ? 'dark' : 'light'; });
const checked = ref(true);
const volume = ref(40);
const query = ref('');
const sort = ref('Date');
const sheet = ref(false);

const icon = (name: string, size = 22) => h('span', {
  class: 'lg-symbol',
  'aria-hidden': 'true',
  style: {
    '--lg-symbol-size': size + 'px',
    maskImage: 'url(/static/' + name + '.svg)',
    WebkitMaskImage: 'url(/static/' + name + '.svg)',
  },
});
const items: GlassNavItem[] = [
  { label: 'Home', icon: icon('compass-fill') },
  { label: 'Saved', icon: icon('bookmark-simple-fill') },
  { label: 'Favorites', icon: icon('heart-fill') },
  { label: 'Search', icon: icon('magnifying-glass-bold') },
];
const search = icon('magnifying-glass-bold', 17);
</script>

<template>
  <view class="uni-sample-page" :data-theme="dark ? 'dark' : 'light'">
    <view class="content">
      <view class="top-row">
        <text class="title">Liquid Glass for uni-app</text>
        <glass-button size="sm" @click="dark = !dark">{{ dark ? 'Light mode' : 'Dark mode' }}</glass-button>
      </view>
      <text class="intro">Press and drag the glass selection across the tabs.</text>
      <navigator class="showcase-link" url="/pages/showcase/index">Open Glass Playground</navigator>
      <view class="stage">
        <glass-nav v-model:active-index="activeIndex" :items="items" aria-label="Sections" />
      </view>
      <text class="selection" aria-live="polite">{{ items[activeIndex].label }}</text>

      <glass-card class="controls" padding="24px" radius="28px">
        <glass-input v-model:value="query" type="search" placeholder="Search" :icon="search" aria-label="Search" />
        <view class="control-row">
          <text>Wi-Fi</text>
          <glass-switch v-model:checked="checked" aria-label="Wi-Fi" />
        </view>
        <glass-slider v-model:value="volume" aria-label="Volume" />
        <view class="control-row action-row">
          <glass-segmented v-model:value="segment" :options="['Day', 'Week', 'Month']" size="sm" aria-label="Range" />
          <glass-menu
            aria-label="Sort by"
            :items="['Date', 'Name', 'Size'].map(label => ({ label, checked: label === sort, onSelect: () => sort = label }))"
          >{{ sort }}</glass-menu>
        </view>
        <glass-button variant="filled" @click="sheet = true">Details</glass-button>
      </glass-card>
    </view>
    <glass-sheet :open="sheet" aria-label="Details" @close="sheet = false">
      <view class="sheet-content">
        <text>Liquid Glass for uni-app</text>
        <glass-button @click="sheet = false">Done</glass-button>
      </view>
    </glass-sheet>
  </view>
</template>

<style>
.uni-sample-page {
  box-sizing: border-box;
  min-height: 100dvh;
  padding: clamp(24px, 8vw, 90px) 20px;
  background: #fff;
  color: #1d1d1f;
}
.uni-sample-page[data-theme='dark'] {
  background: #000;
  color: #f5f5f7;
}
.content { display: block; max-width: 720px; margin: auto; }
.title { display: block; font-size: 28px; font-weight: 700; }
.intro { display: block; margin-block: 12px 24px; }
.showcase-link { display: inline-block; margin-bottom: 18px; color: inherit; text-decoration: underline; }
.top-row, .control-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.stage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 170px;
  border-radius: 20px;
  background: #e8e8ed;
}
[data-theme='dark'] .stage { background: #1c1c1e; }
.selection { display: block; margin: 12px 0 20px; font-size: 14px; }
.controls { display: grid; gap: 18px; color: inherit; }
.action-row { flex-wrap: wrap; justify-content: flex-start; }
/* Keep the anchored menu over the following button inside the glass card. */
.controls > .action-row { z-index: 2; }
.sheet-content { display: grid; justify-items: center; gap: 16px; padding: 16px; }
</style>
