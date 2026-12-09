<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented,
  GlassSheet, GlassSlider, GlassSwitch, useRefraction, type GlassNavItem,
} from '../../src';
import { icon } from './icons';
import LandingTile from './LandingTile.vue';
import LandingSheetFrame from './LandingSheetFrame.vue';
import { tileCode, menuOptions, rangeLabels, tabOptions, switchLabels } from './landing-tile-code';

withDefaults(defineProps<{ mode?: 'light' | 'dark' }>(), { mode: 'light' });

const tints = ['Green', 'Blue', 'Orange', 'Pink'];
const tintValues = [undefined, '#0a84ff', '#ff9f0a', '#ff375f'];
const rows = ref([true, false, true]);
const switchTint = ref(0);

const availableTabs: GlassNavItem[] = tabOptions.map(({ label, asset }) => ({ label, icon: icon(asset, 22) }));
const searchTab = availableTabs.at(-1)!;
const tabCounts = ['2', '3', '4', '5', '6'];
const tabCount = ref(4);
const tabLayout = ref(0);
const tabLabels = ref(0);
const activeTab = ref(0);
const split = computed(() => tabLayout.value === 1);
const items = computed(() => split.value
  ? availableTabs.slice(0, tabCount.value)
  : [...availableTabs.slice(0, tabCount.value - 1), searchTab]);
const selectedTab = computed(() => Math.min(activeTab.value, items.value.length - 1));
const dockWidth = computed(() => tabCount.value * (tabLabels.value === 0 ? 86 : 70) + (split.value ? 72 : 0));
const navShell = ref<HTMLElement | null>(null);
useRefraction(navShell, () => ({ kind: 'surface' }));

const segmentCount = ref(4);
const segmentSize = ref(0);
const selectedRange = ref(1);
const ranges = computed(() => rangeLabels.slice(0, segmentCount.value));
const range = computed(() => Math.min(selectedRange.value, segmentCount.value - 1));

const display = ref(64);
const sound = ref(38);
const balance = ref(52);
const sliderTint = ref(1);
const balanceTint = computed(() => tintValues[sliderTint.value] ?? '#30d158');
const backdropStyle = computed(() => ({
  '--slider-shade': String((1 - display.value / 100) * 0.6),
  '--slider-color': String(sound.value / 100 * 0.25),
  '--slider-pan': `${(balance.value - 50) * 0.2}%`,
}));

const sizes = ['sm', 'md', 'lg'] as const;
const buttonSize = ref(1);
const liked = ref(false);
const buttonIcons = computed(() => {
  const size = 18 + 2 * buttonSize.value;
  return {
    add: icon('plus-bold', size), like: icon(liked.value ? 'heart-fill' : 'heart-bold', size), share: icon('export-bold', size),
  };
});

const query = ref('');
const notes = [
  { title: 'Trip to Big Sur', text: 'Bixby Bridge at 5, dinner in Carmel', day: 'Sat' },
  { title: 'Groceries', text: 'Oat milk, limes, coffee beans', day: 'Fri' },
  { title: 'Design review', text: 'Soften the menu blur, check dark mode', day: 'Thu' },
  { title: 'Ideas', text: 'Glass widgets for the home screen', day: 'Mon' },
];
const menuCount = ref(3);
const menuSide = ref(1);
const pickedMenu = ref(-1);
const menuItems = computed(() => menuOptions.slice(0, menuCount.value).map(({ label, asset }, i) => ({
  label, icon: icon(asset, 18), checked: i === pickedMenu.value, onSelect: () => { pickedMenu.value = i; },
})));

const sheet = ref(false);
const notify = ref(true);
const rate = ref(60);
const artwork = 'radial-gradient(120% 90% at 15% 10%, #ffd86f 0%, transparent 55%), radial-gradient(90% 90% at 90% 90%, #b91d73 0%, transparent 60%), linear-gradient(135deg, #f953c6, #b91d73)';

const sun = icon('sun-fill', 18);
const speaker = icon('speaker-high-fill', 18);
const microphone = icon('microphone-fill', 18);
const more = icon('dots-three-bold', 20);
const check = icon('check-bold', 16);
const pin = icon('map-pin-fill', 13);
const star = icon('star-fill', 13);

const switchSnippet = computed(() => tileCode.switch(tintValues[switchTint.value]));
const tabSnippet = computed(() => tileCode.tabs(tabCount.value, split.value, tabLabels.value === 0));
const segmentSnippet = computed(() => tileCode.segmented(segmentCount.value, segmentSize.value === 0 ? 'md' : 'sm', range.value));
const sliderSnippet = computed(() => tileCode.slider(balanceTint.value));
const buttonSnippet = computed(() => tileCode.buttons(sizes[buttonSize.value]));
const menuSnippet = computed(() => tileCode.menu(menuCount.value, menuSide.value === 0 ? 'start' : 'end'));
</script>

<template>
  <section id="components" class="tiles" aria-labelledby="components-heading">
    <header class="section-head tiles__head"><h2 id="components-heading">Components</h2></header>

    <LandingTile title="Switch" stage="stage--sunset" :mode="mode" :code="switchSnippet">
      <template #options>
        <div class="choice"><span>Tint</span><GlassSegmented v-model:value="switchTint" size="sm" :options="tints" aria-label="Tint" /></div>
      </template>
      <GlassCard class="stage__list" padding="6px 18px" radius="26px">
        <div v-for="(label, index) in switchLabels" :key="label" class="setting">
          <span class="setting__label">{{ label }}</span>
          <GlassSwitch v-model:checked="rows[index]" :tint="tintValues[switchTint]" :aria-label="label" />
        </div>
      </GlassCard>
    </LandingTile>

    <LandingTile title="Tab Bar" stage="stage--gradient" :mode="mode"
      :stage-style="{ '--gradient-hue': `${(selectedTab * 64) % 360}deg` }"
      :code="tabSnippet"
    >
      <template #options="{ change }">
        <div class="choice"><span>Tabs</span><GlassSegmented :value="tabCount - 2" size="sm" :options="tabCounts" aria-label="Tabs" @change="index => change(() => tabCount = index + 2)" /></div>
        <div class="choice"><span>Layout</span><GlassSegmented :value="tabLayout" size="sm" :options="['Bar', 'Tabs + Button']" aria-label="Layout" @change="index => change(() => tabLayout = index)" /></div>
        <div class="choice"><span>Labels</span><GlassSegmented :value="tabLabels" size="sm" :options="['Icons + Labels', 'Icons Only']" aria-label="Labels" @change="index => change(() => tabLabels = index)" /></div>
      </template>
      <div class="stage__gradient" aria-hidden="true" />
      <div class="device__bottom" :class="{ 'device__bottom--split': split }" :style="{ maxWidth: `min(${dockWidth}px, calc(100% - 28px))` }">
        <div ref="navShell" class="lg-glass lg-glass--host device__tabs app-tabs">
          <GlassNav :items="items" :active-index="selectedTab" :show-labels="tabLabels === 0" aria-label="App navigation" @change="index => activeTab = index" />
        </div>
        <GlassButton v-if="split" class="device__action" aria-label="Search" :icon="searchTab.icon" />
      </div>
    </LandingTile>

    <LandingTile title="Segmented" stage="stage--type" :mode="mode" :code="segmentSnippet">
      <template #options="{ change }">
        <div class="choice"><span>Segments</span><GlassSegmented :value="segmentCount - 2" size="sm" :options="tabCounts.slice(0, 4)" aria-label="Segments" @change="index => change(() => segmentCount = index + 2)" /></div>
        <div class="choice"><span>Size</span><GlassSegmented :value="segmentSize" size="sm" :options="['Regular', 'Small']" aria-label="Size" @change="index => change(() => segmentSize = index)" /></div>
      </template>
      <div class="stage__column">
        <GlassSegmented :value="range" :options="ranges" :size="segmentSize === 0 ? 'md' : 'sm'" aria-label="Range"
          :style="{ width: `${segmentCount * (segmentSize === 0 ? 72 : 64) + 8}px` }" @change="index => selectedRange = index" />
      </div>
    </LandingTile>

    <LandingTile title="Slider" stage="stage--aurora" :mode="mode" :code="sliderSnippet">
      <template #options>
        <div class="choice"><span>Tint</span><GlassSegmented v-model:value="sliderTint" size="sm" :options="tints" aria-label="Tint" /></div>
      </template>
      <div class="stage__slider-backdrop" :style="backdropStyle" aria-hidden="true">
        <div class="stage__slider-art" /><div class="stage__slider-color" /><div class="stage__slider-shade" />
      </div>
      <GlassCard class="stage__mixer" padding="20px" radius="28px">
        <GlassSlider v-model:value="display" :show-thumb="false" :icon="sun" label="Display" aria-label="Display" />
        <GlassSlider v-model:value="sound" :show-thumb="false" :icon="speaker" label="Sound" aria-label="Sound" />
        <GlassSlider v-model:value="balance" :tint="balanceTint" aria-label="Balance" />
      </GlassCard>
    </LandingTile>

    <LandingTile title="Buttons" stage="stage--stripes" :mode="mode" :code="buttonSnippet">
      <template #options="{ change }">
        <div class="choice"><span>Size</span><GlassSegmented :value="buttonSize" size="sm" :options="['Small', 'Medium', 'Large']" aria-label="Size" @change="index => change(() => buttonSize = index)" /></div>
      </template>
      <div class="stage__buttons">
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.add" aria-label="Add" />
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.like" aria-label="Like" :aria-pressed="liked" :tint="liked ? '#ff375f' : undefined" @click="liked = !liked" />
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.share" aria-label="Share" />
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]">Glass</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="filled">Filled</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="tinted">Tinted</GlassButton>
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="clear">Clear</GlassButton>
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" destructive>Destructive</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="filled" destructive>Destructive filled</GlassButton>
        </div>
      </div>
    </LandingTile>

    <LandingTile title="Search" stage="stage--ocean" :mode="mode" :code="tileCode.search">
      <div class="stage__search">
        <GlassInput v-model:value="query" type="search" placeholder="Search" :trailing="microphone" aria-label="Search preview" />
      </div>
    </LandingTile>

    <LandingTile title="Menu" stage="stage--menu" :mode="mode" :code="menuSnippet">
      <template #options="{ change }">
        <div class="choice"><span>Items</span><GlassSegmented :value="menuCount - 2" size="sm" :options="tabCounts.slice(0, 4)" aria-label="Items" @change="index => change(() => menuCount = index + 2)" /></div>
        <div class="choice"><span>Button</span><GlassSegmented :value="menuSide" size="sm" :options="['Left', 'Right']" aria-label="Button" @change="index => change(() => menuSide = index)" /></div>
      </template>
      <div>
        <div class="stage__toolbar" :data-side="menuSide === 0 ? 'start' : 'end'">
          <h3>Notes</h3>
          <GlassMenu :icon="more" aria-label="Note options" :align="menuSide === 0 ? 'start' : 'end'" :check="check" :items="menuItems" />
        </div>
        <ul class="stage__notes" :data-view="pickedMenu === 0 ? 'gallery' : 'list'">
          <li v-for="(note, index) in notes" :key="note.title">
            <span v-if="pickedMenu === 1" class="stage__select" :data-on="index === 0 ? '' : undefined" aria-hidden="true" />
            <span class="stage__note"><strong>{{ note.title }}</strong><span>{{ note.text }}</span></span>
            <span class="stage__day">
              <component :is="pin" v-if="index === 0 && pickedMenu === 2" />
              <component :is="star" v-if="index === 0 && pickedMenu === 3" />
              {{ note.day }}
            </span>
          </li>
        </ul>
      </div>
    </LandingTile>

    <LandingTile v-slot="{ theme }" title="Sheet" stage="stage--candy" :mode="mode" :code="tileCode.sheet"
      :stage-style="{ backgroundPosition: `center ${rate}%`, backgroundSize: 'auto 160%' }"
    >
      <GlassButton size="lg" variant="filled" @click="sheet = true">Open Sheet</GlassButton>
      <GlassSheet v-model:open="sheet" class="home-site-sheet preview-scope" :data-theme="theme" :detents="['medium', 'large']" aria-label="Now playing">
        <LandingSheetFrame>
          <div class="sheet-demo">
            <div class="cover sheet-demo__art" :style="{ background: artwork }" aria-hidden="true" />
            <h3>Bloom</h3>
            <p>Iris Vale</p>
            <GlassSlider v-model:value="rate" aria-label="Position" />
            <div class="setting"><span class="setting__label">Notify me</span><GlassSwitch v-model:checked="notify" aria-label="Notify me" /></div>
          </div>
          <template #footer><GlassButton size="lg" style="width: 100%" @click="sheet = false">Done</GlassButton></template>
        </LandingSheetFrame>
      </GlassSheet>
    </LandingTile>
  </section>
</template>

<style scoped>
.device__bottom {
  --gap: 10px;
  --bar: 68px;
  --full: 100%;
  position: absolute;
  bottom: 22px;
  z-index: 2;
  height: var(--bar);
  container-type: inline-size;
}
.device__bottom--split { --full: calc(100% - var(--bar) - var(--gap)); }
.device__tabs.lg-glass {
  position: absolute;
  left: 0;
  bottom: 0;
  width: var(--full);
  height: var(--bar);
  border-radius: 999px;
}
.device__tabs::after,
.device__tabs :deep(.lg-track__glass) { display: none; }
.device__tabs :deep(.lg-nav) { --lg-item-w: 0px; width: 100%; }
.device__action.lg-button { --lg-h: var(--bar); position: absolute; right: 0; bottom: 0; }
.device__action :deep(.lg-button__icon) { width: 26px; height: 26px; }
@media (max-width: 480px) {
  .device__bottom { --bar: 50px; }
}
.sheet-demo { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.sheet-demo__art { width: 200px; aspect-ratio: 1; border-radius: 22px; }
.sheet-demo h3 { margin: 4px 0 0; font: 650 28px/1.15 var(--lg-font); }
.sheet-demo p { margin: -10px 0 4px; color: var(--lg-fg-muted); }
.sheet-demo .setting { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: space-between; }
</style>
