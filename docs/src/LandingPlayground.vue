<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented, GlassSheet, GlassSlider, GlassSwitch,
  type GlassNavItem,
} from '../../src';
import LandingSheetFrame from './LandingSheetFrame.vue';
import { icon } from './icons';
import { useLandingPreviewMorph } from './useLandingPreviewMorph';

defineProps<{ mode: 'light' | 'dark' }>();

const tabs: GlassNavItem[] = [
  { label: 'Explore', icon: icon('compass-fill') },
  { label: 'Saved', icon: icon('bookmark-simple-fill') },
  { label: 'Favorites', icon: icon('heart-fill') },
  { label: 'Trips', icon: icon('suitcase-rolling-fill') },
  { label: 'Profile', icon: icon('user-circle-fill') },
];
const searchTab = { label: 'Search', icon: icon('magnifying-glass-bold') };
const tabCounts = ['2', '3', '4', '5'];

const wallpapers = [
  { name: 'Aurora', rank: 1, age: 3, color: 'linear-gradient(135deg, #5e5ce6, #64d2ff)' },
  { name: 'Basalt', rank: 2, age: 1, color: 'linear-gradient(135deg, #3a3a3c, #8e8e93)' },
  { name: 'Coral', rank: 0, age: 6, color: 'linear-gradient(135deg, #ff6482, #ffb340)' },
];
type Wallpaper = typeof wallpapers[number];
const sorts = {
  Recommended: (a: Wallpaper, b: Wallpaper) => a.rank - b.rank,
  'Newest first': (a: Wallpaper, b: Wallpaper) => a.age - b.age,
  'Name A–Z': (a: Wallpaper, b: Wallpaper) => a.name.localeCompare(b.name),
};
const sort = ref<keyof typeof sorts>('Recommended');
const menu = computed(() => (Object.keys(sorts) as (keyof typeof sorts)[]).map(label => ({
  label, checked: sort.value === label, onSelect: () => { sort.value = label; },
})));
const menuIcon = computed(() => h('span', { class: 'playground__menu-label' }, [
  icon('dots-three-bold', 20), h('span', sort.value),
]));
const orderedWallpapers = computed(() => [...wallpapers].sort(sorts[sort.value]));

const segment = ref(0);
const activeTab = ref(0);
const countIndex = ref(3);
const separateSearch = ref(true);
const showLabels = ref(true);
const dock = ref<HTMLElement | null>(null);
const dockItems = computed(() => {
  const count = Number(tabCounts[countIndex.value]);
  return separateSearch.value ? tabs.slice(0, count) : [...tabs.slice(0, count - 1), searchTab];
});
const query = ref('');
const volume = ref(64);
const display = ref(64);
const sound = ref(38);
const notify = ref(true);
const liked = ref(false);
const sheet = ref(false);

onMounted(() => {
  if (matchMedia('(max-width: 640px)').matches) {
    countIndex.value = 2;
    separateSearch.value = false;
  }
});

const morphDock = useLandingPreviewMorph(dock);
function changeDock(change: () => void) {
  morphDock(() => {
    change();
    activeTab.value = Math.min(activeTab.value, dockItems.value.length - 1);
  });
}
</script>

<template>
  <div class="playground">
    <div class="playground__search">
      <GlassInput v-model:value="query" type="search" placeholder="Search" aria-label="Playground search" />
      <GlassSegmented v-model:value="segment" :options="['Recent', 'Shared', 'Starred']" aria-label="Playground segments" />
    </div>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>Buttons</h3>
      <div class="playground__rows">
        <div class="playground__buttons">
          <GlassButton>Glass</GlassButton>
          <GlassButton variant="filled">Filled</GlassButton>
          <GlassButton variant="tinted" tint="#ff375f">Tinted</GlassButton>
          <GlassButton variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>
        </div>
        <div class="playground__buttons">
          <GlassButton destructive>Destructive</GlassButton>
          <GlassButton variant="filled" tint="#30d158" :icon="icon('play-fill', 16)">Play</GlassButton>
          <GlassButton variant="tinted" :icon="icon('plus-bold', 16)">Add</GlassButton>
          <GlassButton
            :icon="icon(liked ? 'heart-fill' : 'heart-bold', 18)" aria-label="Like playground"
            :aria-pressed="liked" :tint="liked ? '#ff375f' : undefined" @click="liked = !liked"
          />
          <GlassButton :icon="icon('export-bold', 18)" aria-label="Share playground" />
        </div>
      </div>
      <GlassButton class="playground__wide" variant="filled">Continue</GlassButton>
    </GlassCard>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>Controls</h3>
      <div class="mixer">
        <GlassSlider
          v-model:value="display" :show-thumb="false" :icon="icon('sun-fill', 18)"
          label="Display" aria-label="Playground display"
        />
        <GlassSlider
          v-model:value="sound" :show-thumb="false" :icon="icon('speaker-high-fill', 18)"
          label="Sound" aria-label="Playground sound"
        />
      </div>
      <div class="playground__inline">
        <GlassSlider v-model:value="volume" aria-label="Playground volume" />
        <GlassSwitch v-model:checked="notify" aria-label="Playground notifications" />
      </div>
    </GlassCard>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>Tab Bar</h3>
      <div
        ref="dock" class="playground__dock"
        :data-labels="showLabels ? '' : undefined"
        :style="{ '--playground-tab-count': dockItems.length }"
      >
        <GlassNav
          v-model:active-index="activeTab" :items="dockItems" :show-labels="showLabels"
          aria-label="Playground navigation"
        />
        <GlassButton v-if="separateSearch" class="playground__dock-search" :icon="icon('magnifying-glass-bold', 22)" aria-label="Search" />
      </div>
      <div>
        <div class="setting">
          <span class="setting__label">Tabs</span>
          <GlassSegmented size="sm" :options="tabCounts" :value="countIndex" aria-label="Number of tabs" @change="index => changeDock(() => countIndex = index)" />
        </div>
        <div class="setting">
          <span class="setting__label">Tabs + Button</span>
          <GlassSwitch :checked="separateSearch" aria-label="Tabs + Button" @change="on => changeDock(() => separateSearch = on)" />
        </div>
        <div class="setting">
          <span class="setting__label">Show Labels</span>
          <GlassSwitch :checked="showLabels" aria-label="Show tab labels" @change="on => changeDock(() => showLabels = on)" />
        </div>
      </div>
    </GlassCard>

    <GlassCard class="playground__panel playground__panel--menu" padding="16px 18px" radius="24px">
      <h3>Menu &amp; Sheet</h3>
      <div class="playground__menu-row">
        <div class="playground__menu-actions">
          <GlassMenu class="playground__menu" align="start" :icon="menuIcon" aria-label="Playground menu" :width="200" :check="icon('check-bold', 16)" :items="menu" />
          <GlassButton class="playground__sheet-trigger" variant="filled" aria-label="Open playground sheet" @click="sheet = true">Open Sheet</GlassButton>
        </div>
        <ul class="playground__list" aria-label="Wallpapers">
          <li v-for="wallpaper in orderedWallpapers" :key="wallpaper.name">
            <span class="playground__swatch" :style="{ background: wallpaper.color }" />
            <span>{{ wallpaper.name }}</span>
            <small>{{ wallpaper.age === 1 ? 'Yesterday' : `${wallpaper.age} days ago` }}</small>
          </li>
        </ul>
      </div>
    </GlassCard>

    <GlassSheet v-model:open="sheet" :detents="['medium', 'large']" class="preview-scope" :data-theme="mode" aria-label="Playground sheet">
      <LandingSheetFrame>
        <div class="playground__sheet">
          <h2>Made of glass.</h2>
          <p>Drag the handle to expand, scroll the content, or tap Done.</p>
          <GlassCard padding="24px" radius="24px"><p>Cards, controls, and a sheet — all using the same liquid glass material.</p></GlassCard>
          <GlassSlider v-model:value="volume" label="Volume" aria-label="Sheet playground volume" />
          <div class="setting">
            <span class="setting__label">Notifications</span>
            <GlassSwitch v-model:checked="notify" aria-label="Sheet playground notifications" />
          </div>
        </div>
        <template #footer>
          <GlassButton size="lg" variant="filled" style="width: 100%" @click="sheet = false">Done</GlassButton>
        </template>
      </LandingSheetFrame>
    </GlassSheet>
  </div>
</template>
