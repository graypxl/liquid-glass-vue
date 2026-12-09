<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented, GlassSheet, GlassSlider, GlassSwitch,
  type GlassNavItem,
} from '../../packages/vue/src';
import LandingSheetFrame from './LandingSheetFrame.vue';
import { icon } from './icons';
import { isChinese, tr } from './landing-locale';
import { useLandingPreviewMorph } from './useLandingPreviewMorph';

defineProps<{ mode: 'light' | 'dark' }>();

const tabs: GlassNavItem[] = [
  { label: tr('Explore', '探索'), icon: icon('compass-fill') },
  { label: tr('Saved', '收藏'), icon: icon('bookmark-simple-fill') },
  { label: tr('Favorites', '喜欢'), icon: icon('heart-fill') },
  { label: tr('Trips', '行程'), icon: icon('suitcase-rolling-fill') },
  { label: tr('Profile', '我的'), icon: icon('user-circle-fill') },
];
const searchTab = { label: tr('Search', '搜索'), icon: icon('magnifying-glass-bold') };
const tabCounts = ['2', '3', '4', '5'];
const segments = [tr('Recent', '最近'), tr('Shared', '共享'), tr('Starred', '星标')];

const wallpapers = [
  { name: tr('Aurora', '极光'), rank: 1, age: 3, color: 'linear-gradient(135deg, #5e5ce6, #64d2ff)' },
  { name: tr('Basalt', '玄武岩'), rank: 2, age: 1, color: 'linear-gradient(135deg, #3a3a3c, #8e8e93)' },
  { name: tr('Coral', '珊瑚'), rank: 0, age: 6, color: 'linear-gradient(135deg, #ff6482, #ffb340)' },
];
type Wallpaper = typeof wallpapers[number];
const sorts = {
  Recommended: (a: Wallpaper, b: Wallpaper) => a.rank - b.rank,
  'Newest first': (a: Wallpaper, b: Wallpaper) => a.age - b.age,
  'Name A–Z': (a: Wallpaper, b: Wallpaper) => a.name.localeCompare(b.name, isChinese ? 'zh-CN' : undefined),
};
const sortLabels: Record<keyof typeof sorts, string> = {
  Recommended: tr('Recommended', '推荐顺序'),
  'Newest first': tr('Newest first', '最新优先'),
  'Name A–Z': tr('Name A–Z', '按名称'),
};
const sort = ref<keyof typeof sorts>('Recommended');
const menu = computed(() => (Object.keys(sorts) as (keyof typeof sorts)[]).map(key => ({
  label: sortLabels[key], checked: sort.value === key, onSelect: () => { sort.value = key; },
})));
const menuIcon = computed(() => h('span', { class: 'playground__menu-label' }, [
  icon('dots-three-bold', 20), h('span', sortLabels[sort.value]),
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
      <GlassInput v-model:value="query" type="search" :placeholder="tr('Search', '搜索')" :aria-label="tr('Playground search', '演示搜索')" />
      <GlassSegmented v-model:value="segment" :options="segments" :aria-label="tr('Playground segments', '演示分段选择')" />
    </div>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>{{ tr('Buttons', '按钮') }}</h3>
      <div class="playground__rows">
        <div class="playground__buttons">
          <GlassButton>{{ tr('Glass', '玻璃') }}</GlassButton>
          <GlassButton variant="filled">{{ tr('Filled', '实底') }}</GlassButton>
          <GlassButton variant="tinted" tint="#ff375f">{{ tr('Tinted', '带色') }}</GlassButton>
          <GlassButton variant="tinted-filled" tint="#af52de">{{ tr('Tinted filled', '带色实底') }}</GlassButton>
        </div>
        <div class="playground__buttons">
          <GlassButton destructive>{{ tr('Destructive', '危险操作') }}</GlassButton>
          <GlassButton variant="filled" tint="#30d158" :icon="icon('play-fill', 16)">{{ tr('Play', '播放') }}</GlassButton>
          <GlassButton variant="tinted" :icon="icon('plus-bold', 16)">{{ tr('Add', '添加') }}</GlassButton>
          <GlassButton
            :icon="icon(liked ? 'heart-fill' : 'heart-bold', 18)" :aria-label="tr('Like playground', '喜欢这个演示')"
            :aria-pressed="liked" :tint="liked ? '#ff375f' : undefined" @click="liked = !liked"
          />
          <GlassButton :icon="icon('export-bold', 18)" :aria-label="tr('Share playground', '分享演示')" />
        </div>
      </div>
      <GlassButton class="playground__wide" variant="filled">{{ tr('Continue', '继续') }}</GlassButton>
    </GlassCard>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>{{ tr('Controls', '控件') }}</h3>
      <div class="mixer">
        <GlassSlider
          v-model:value="display" :show-thumb="false" :icon="icon('sun-fill', 18)"
          :label="tr('Display', '亮度')" :aria-label="tr('Playground display', '演示亮度')"
        />
        <GlassSlider
          v-model:value="sound" :show-thumb="false" :icon="icon('speaker-high-fill', 18)"
          :label="tr('Sound', '声音')" :aria-label="tr('Playground sound', '演示声音')"
        />
      </div>
      <div class="playground__inline">
        <GlassSlider v-model:value="volume" :aria-label="tr('Playground volume', '演示音量')" />
        <GlassSwitch v-model:checked="notify" :aria-label="tr('Playground notifications', '演示通知开关')" />
      </div>
    </GlassCard>

    <GlassCard class="playground__panel" padding="16px 18px" radius="24px">
      <h3>{{ tr('Tab Bar', '标签栏') }}</h3>
      <div
        ref="dock" class="playground__dock"
        :data-labels="showLabels ? '' : undefined"
        :data-tab-count="dockItems.length"
        :style="{ '--playground-tab-count': dockItems.length }"
      >
        <GlassNav
          v-model:active-index="activeTab" :items="dockItems" :show-labels="showLabels"
          :aria-label="tr('Playground navigation', '演示导航')"
        />
        <GlassButton v-if="separateSearch" class="playground__dock-search" :icon="icon('magnifying-glass-bold', 22)" :aria-label="tr('Search', '搜索')" />
      </div>
      <div>
        <div class="setting">
          <span class="setting__label">{{ tr('Tabs', '标签数量') }}</span>
          <GlassSegmented
            size="sm" :options="tabCounts" :value="countIndex" :aria-label="tr('Number of tabs', '标签数量')"
            @change="index => changeDock(() => countIndex = index)"
          />
        </div>
        <div class="setting">
          <span class="setting__label">{{ tr('Tabs + Button', '独立搜索按钮') }}</span>
          <GlassSwitch :checked="separateSearch" :aria-label="tr('Tabs + Button', '独立搜索按钮')" @change="on => changeDock(() => separateSearch = on)" />
        </div>
        <div class="setting">
          <span class="setting__label">{{ tr('Show Labels', '显示标签文字') }}</span>
          <GlassSwitch :checked="showLabels" :aria-label="tr('Show tab labels', '显示标签文字')" @change="on => changeDock(() => showLabels = on)" />
        </div>
      </div>
    </GlassCard>

    <GlassCard class="playground__panel playground__panel--menu" padding="16px 18px" radius="24px">
      <h3>{{ tr('Menu & Sheet', '菜单与底部弹层') }}</h3>
      <div class="playground__menu-row">
        <div class="playground__menu-actions">
          <GlassMenu
            class="playground__menu" align="start" :icon="menuIcon" :aria-label="tr('Playground menu', '演示排序菜单')"
            :width="200" :check="icon('check-bold', 16)" :items="menu"
          />
          <GlassButton
            class="playground__sheet-trigger" variant="filled" :aria-label="tr('Open playground sheet', '打开演示弹层')"
            @click="sheet = true"
          >{{ tr('Open Sheet', '打开弹层') }}</GlassButton>
        </div>
        <ul class="playground__list" :aria-label="tr('Wallpapers', '壁纸')">
          <li v-for="wallpaper in orderedWallpapers" :key="wallpaper.name">
            <span class="playground__swatch" :style="{ background: wallpaper.color }" />
            <span>{{ wallpaper.name }}</span>
            <small>{{ wallpaper.age === 1 ? tr('Yesterday', '昨天') : tr(`${wallpaper.age} days ago`, `${wallpaper.age} 天前`) }}</small>
          </li>
        </ul>
      </div>
    </GlassCard>

    <GlassSheet v-model:open="sheet" :detents="['medium', 'large']" class="preview-scope" :data-theme="mode" :aria-label="tr('Playground sheet', '演示弹层')">
      <LandingSheetFrame>
        <div class="playground__sheet">
          <h2>{{ tr('Made of glass.', '液态玻璃') }}</h2>
          <p>{{ tr('Drag the handle to expand, scroll the content, or tap Done.', '拖动顶部把手展开弹层，滑动浏览内容，点按「完成」关闭。') }}</p>
          <GlassCard padding="24px" radius="24px">
            <p>{{ tr('Cards, controls, and a sheet — all using the same liquid glass material.', '卡片、控件和弹层都使用同一种液态玻璃材质。') }}</p>
          </GlassCard>
          <GlassSlider v-model:value="volume" :label="tr('Volume', '音量')" :aria-label="tr('Sheet playground volume', '弹层内音量')" />
          <div class="setting">
            <span class="setting__label">{{ tr('Notifications', '通知') }}</span>
            <GlassSwitch v-model:checked="notify" :aria-label="tr('Sheet playground notifications', '弹层内通知开关')" />
          </div>
        </div>
        <template #footer>
          <GlassButton size="lg" variant="filled" style="width: 100%" @click="sheet = false">{{ tr('Done', '完成') }}</GlassButton>
        </template>
      </LandingSheetFrame>
    </GlassSheet>
  </div>
</template>
