<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { GlassButton, GlassInput, GlassNav, GlassSwitch, useRefraction, type GlassNavItem } from './components';
import PaletteCard from './PaletteCard.vue';
import PhoneAvatar from './PhoneAvatar.vue';
import PhoneButton from './PhoneButton.vue';
import {
  albumCover, archived, browse, homeRows, icon, iconStyle, palettes, profileThumb, recent,
  rings, searchIndex, widgets, type Palette,
} from './phone-data';

const props = defineProps<{ startOnHome?: boolean }>();
const previewMode = defineModel<'light' | 'dark'>('previewMode');

const items: GlassNavItem[] = [
  { label: 'Home', icon: icon('home') },
  { label: 'Archive', icon: icon('bookmark') },
  { label: 'Search', icon: icon('search') },
];

function initialDarkMode() {
  if (typeof window === 'undefined') return false;
  const documentTheme = window.document.documentElement.dataset.theme;
  if (documentTheme === 'light' || documentTheme === 'dark') return documentTheme === 'dark';

  try {
    const savedTheme = window.localStorage.getItem('lg-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

const feed = ref<HTMLDivElement | null>(null);
const dock = ref<HTMLDivElement | null>(null);
const search = ref<{ element: HTMLInputElement | null } | null>(null);
const tab = ref(0);
const searching = ref(!props.startOnHome);
const query = ref('');
const localDark = ref(initialDarkMode());
const dark = computed({
  get: () => previewMode.value === undefined ? localDark.value : previewMode.value === 'dark',
  set: (checked: boolean) => {
    localDark.value = checked;
    previewMode.value = checked ? 'dark' : 'light';
  },
});
const selected = ref<Palette | null>(null);
const saved = ref(new Set(['Ocean', 'Indigo']));
const readRows = ref(new Set<string>());
const restored = ref(new Set<string>());

useRefraction(dock, () => ({ kind: 'surface' }));

const activeTab = computed(() => searching.value ? 2 : tab.value);
const tabTitle = computed(() => items[activeTab.value].label);
const view = computed(() => selected.value ? 'palette' : tabTitle.value.toLowerCase());
const term = computed(() => query.value.trim().toLowerCase());
const searchPalettes = computed(() => palettes.filter(({ name }) => name.toLowerCase().includes(query.value.toLowerCase())));
const hits = computed(() => searchIndex.filter(({ title, meta }) => `${title} ${meta}`.toLowerCase().includes(term.value)));
const savedPalettes = computed(() => palettes.filter(({ name }) => saved.value.has(name)));
const archiveGroups = computed(() => {
  const groups = new Map<string, typeof archived>();

  for (const entry of archived) {
    if (restored.value.has(entry.title)) continue;
    const group = groups.get(entry.group);
    if (group) group.push(entry);
    else groups.set(entry.group, [entry]);
  }

  return Array.from(groups, ([name, entries]) => ({ name, entries }));
});

function scrollToTop() {
  feed.value?.scrollTo({ top: 0 });
}

function resetPageState() {
  // The source app remounts the home and archive pages when leaving them.
  restored.value.clear();
  readRows.value.clear();
}

function changeTab(index: number) {
  if (index === 2) {
    if (!searching.value) resetPageState();
    searching.value = true;
    selected.value = null;
    scrollToTop();
    void nextTick(() => requestAnimationFrame(() => search.value?.element?.focus({ preventScroll: true })));
    return;
  }

  if (activeTab.value !== index) resetPageState();
  tab.value = index;
  selected.value = null;
  searching.value = false;
  query.value = '';
  scrollToTop();
}

function closeSearch() {
  searching.value = false;
  query.value = '';
}

function openPalette(palette: Palette) {
  if (!searching.value) resetPageState();
  selected.value = palette;
  scrollToTop();
}

function toggleSaved(name: string) {
  if (saved.value.has(name)) saved.value.delete(name);
  else saved.value.add(name);
}

function showInArchive(palette: Palette) {
  saved.value.add(palette.name);
  changeTab(1);
}
</script>

<template>
  <div class="mock-app" data-testid="glass-showcase" :data-view="view" :data-theme="dark ? 'dark' : 'light'">
    <div ref="feed" class="device__feed">
      <template v-if="selected">
        <GlassButton size="sm" :icon="icon('arrowLeft', 16)" @click="selected = null">Back</GlassButton>
        <div class="mock__preview" :style="{ backgroundColor: selected.color }" :aria-label="`${selected.name} palette`" />
        <div class="mock__actions">
          <GlassButton :icon="icon('bookmark', 18)" @click="toggleSaved(selected.name)">{{ saved.has(selected.name) ? 'Saved' : 'Save' }}</GlassButton>
          <GlassButton variant="filled" :icon="icon('check', 18)" @click="showInArchive(selected)">Show in Archive</GlassButton>
        </div>
      </template>

      <div v-else-if="searching" class="page">
        <div class="mock__search">
          <GlassInput ref="search" v-model:value="query" type="search" placeholder="Search everything" aria-label="Search everything" />
          <GlassButton size="sm" :icon="icon('close', 16)" aria-label="Close search" @click="closeSearch" />
        </div>

        <template v-if="!term">
          <h3 class="page__heading">Recent</h3>
          <div class="page__chips">
            <GlassButton v-for="word in recent" :key="word" size="sm" @click="query = word">{{ word }}</GlassButton>
          </div>
          <h3 class="page__heading">Browse</h3>
          <div class="page__browse">
            <PhoneButton v-for="tile in browse" :key="tile.label" type="button" class="page__tile" :style="{ background: tile.background }" @click="query = tile.query">
              <PhoneAvatar :thumb="tile.thumb" class="page__tile-art" />
              <strong>{{ tile.label }}</strong>
            </PhoneButton>
          </div>
        </template>

        <template v-else>
          <template v-if="searchPalettes.length">
            <h3 class="page__heading">Palettes</h3>
            <div class="mock__grid">
              <PaletteCard v-for="palette in searchPalettes" :key="palette.name" :palette="palette" :saved="saved.has(palette.name)" @open="openPalette(palette)" @toggle-saved="toggleSaved(palette.name)" />
            </div>
          </template>
          <template v-if="hits.length">
            <h3 class="page__heading">Everything else</h3>
            <ul class="page__list">
              <li v-for="entry in hits" :key="entry.title" class="page__row">
                <PhoneAvatar :thumb="entry.thumb" class="page__icon" />
                <span class="home__text"><strong>{{ entry.title }}</strong><span>{{ entry.meta }}</span></span>
              </li>
            </ul>
          </template>
          <p v-if="!searchPalettes.length && !hits.length" class="page__empty">No results for “{{ query.trim() }}”</p>
        </template>
      </div>

      <div v-else-if="tab === 1" class="page">
        <h3 class="page__heading">Saved palettes <span>{{ savedPalettes.length }}</span></h3>
        <div v-if="savedPalettes.length" class="mock__grid">
          <PaletteCard v-for="palette in savedPalettes" :key="palette.name" :palette="palette" :saved="true" @open="openPalette(palette)" @toggle-saved="toggleSaved(palette.name)" />
        </div>
        <p v-else class="page__empty">Save a palette and it shows up here.</p>
        <section v-for="group in archiveGroups" :key="group.name">
          <h3 class="page__heading">{{ group.name }}</h3>
          <ul class="page__list">
            <li v-for="entry in group.entries" :key="entry.title" class="page__row">
              <PhoneAvatar :thumb="entry.thumb" class="page__icon" />
              <span class="home__text"><strong>{{ entry.title }}</strong><span>{{ entry.meta }}</span></span>
              <GlassButton size="sm" :aria-label="`Restore ${entry.title}`" @click="restored.add(entry.title)">Restore</GlassButton>
            </li>
          </ul>
        </section>
        <p v-if="!archiveGroups.length" class="page__empty">Everything's been restored.</p>
      </div>

      <div v-else class="home">
        <div class="home__grid">
          <img class="home__widget home__widget--picture" :src="widgets.focus.src" :alt="widgets.focus.alt" decoding="async">
          <div class="home__widget home__widget--rings" role="img" aria-label="8,240 steps today, 82% of goal">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <g v-for="ring in rings" :key="ring.radius">
                <circle cx="50" cy="50" :r="ring.radius" class="home__ring-track" />
                <circle cx="50" cy="50" :r="ring.radius" :stroke="ring.color" :stroke-dasharray="ring.dash" />
              </g>
            </svg>
            <span class="home__rings-label" aria-hidden="true">8,240 steps</span>
          </div>
          <img class="home__widget home__widget--picture" :src="widgets.calories.src" :alt="widgets.calories.alt" decoding="async">
          <div class="home__widget home__widget--album" role="img" aria-label="Los Angeles album, 18 photos">
            <img :src="albumCover" alt="" decoding="async" aria-hidden="true">
            <strong class="home__value">Los Angeles</strong>
            <span class="home__label">18 photos</span>
          </div>
          <img class="home__widget home__widget--picture" :src="widgets.nextUp.src" :alt="widgets.nextUp.alt" decoding="async">
          <img class="home__widget home__widget--picture" :src="widgets.recording.src" :alt="widgets.recording.alt" decoding="async">
        </div>

        <ul class="home__list">
          <li v-for="row in homeRows" :key="row.title">
            <PhoneButton type="button" class="home__row-button" @click="readRows.add(row.title)">
              <PhoneAvatar :thumb="row.thumb" class="home__avatar" />
              <span class="home__text">
                <strong>{{ row.title }}</strong>
                <span :data-unread="row.unread && !readRows.has(row.title) ? '' : undefined">{{ row.text }}</span>
              </span>
              <span class="home__time">
                <span v-if="row.unread && !readRows.has(row.title)" class="home__dot" aria-label="Unread" />
                {{ row.time }}
              </span>
            </PhoneButton>
          </li>
        </ul>
      </div>
    </div>

    <div class="device__top">
      <span v-if="activeTab === 0" class="device__brand">{{ tabTitle }}</span>
      <h2 v-else class="device__title">{{ tabTitle }}</h2>
      <div class="preview-theme-toggle">
        <span class="lg-symbol" aria-hidden="true" :style="iconStyle('sun', 15)" />
        <GlassSwitch v-model:checked="dark" aria-label="Phone mockup dark mode" />
        <span class="lg-symbol" aria-hidden="true" :style="iconStyle('moon', 15)" />
      </div>
      <PhoneAvatar :thumb="profileThumb" class="device__me" />
    </div>

    <div class="device__bottom">
      <div ref="dock" class="lg-glass lg-glass--host device__tabs app-tabs">
        <GlassNav :items="items" :active-index="activeTab" aria-label="App navigation" @change="changeTab" />
      </div>
    </div>
  </div>
</template>
