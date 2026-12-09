<script setup lang="ts">
import { onReady, onResize } from '@dcloudio/uni-app';
import { computed, nextTick, ref, watch } from 'vue';
import MpGlassButton from '../../components/MpGlassButton.vue';
import MpGlassDock from '../../components/MpGlassDock.vue';
import MpGlassInput from '../../components/MpGlassInput.vue';
import MpThemeSwitch from '../../components/MpThemeSwitch.vue';
import {
  albumCover, archived, browse, homeRows, palettes, profileThumb, recent, searchIndex, widgets,
  type Palette,
} from '../../generated/phone-fixtures';
import PhoneThumb from './PhoneThumb.vue';

const titles = ['Home', 'Archive', 'Search'];
const icons = {
  close: 'x-bold',
  back: 'arrow-left-bold',
  bookmark: 'bookmark-simple-fill',
  check: 'check-bold',
};

function measureLayout() {
  const windowInfo = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync();
  const menu = uni.getMenuButtonBoundingClientRect?.();
  const capsule = menu && Number.isFinite(menu.top) && Number.isFinite(menu.height)
    && menu.top >= 0 && menu.height > 0 && menu.height <= windowInfo.windowHeight
    && menu.left > 0 && menu.left < windowInfo.windowWidth && menu.width > 0 && menu.right <= windowInfo.windowWidth
    ? menu : null;
  const headerHeight = Math.max(44, capsule?.height ?? 0);
  const headerTop = capsule
    ? Math.max(0, capsule.top - (headerHeight - capsule.height) / 2)
    : (windowInfo.statusBarHeight ?? 20) + 4;

  return {
    headerTop,
    headerHeight,
    headerRight: capsule ? Math.max(14, windowInfo.windowWidth - capsule.left + 10) : 104,
    feedTop: headerTop + headerHeight + 14,
    dockBottom: Math.max(26, (windowInfo.safeAreaInsets?.bottom ?? 0) + 8),
  };
}

const layout = ref(measureLayout());
onResize(() => { layout.value = measureLayout(); });

function prefersDarkMode() {
  const info = typeof uni.getAppBaseInfo === 'function' ? uni.getAppBaseInfo() : uni.getSystemInfoSync();
  const hostTheme = 'hostTheme' in info ? info.hostTheme : undefined;
  return (hostTheme ?? info.theme) === 'dark';
}

const dark = ref(prefersDarkMode());
let themeOverridden = false;

function changeTheme(value: boolean) {
  themeOverridden = true;
  dark.value = value;
}

function syncNavigationColors() {
  uni.setNavigationBarColor({
    frontColor: dark.value ? '#ffffff' : '#000000',
    backgroundColor: dark.value ? '#000000' : '#ffffff',
  });
}

onReady(() => {
  layout.value = measureLayout();
  if (!themeOverridden) dark.value = prefersDarkMode();
  syncNavigationColors();
});
watch(dark, syncNavigationColors);
const tab = ref(0);
const searching = ref(true);
const searchFocus = ref(false);
const query = ref('');
const selected = ref<Palette | null>(null);
const saved = ref(new Set(['Ocean', 'Indigo']));
const readRows = ref(new Set<string>());
const restored = ref(new Set<string>());
const scrollKey = ref(0);

const scrollAnchor = computed(() => 'phone-feed-start-' + scrollKey.value);
const activeTab = computed(() => searching.value ? 2 : tab.value);
const showHome = computed(() => !selected.value && activeTab.value === 0);
const term = computed(() => query.value.trim().toLowerCase());
const searchPalettes = computed(() => palettes.filter(palette => palette.name.toLowerCase().includes(query.value.toLowerCase())));
const displayedPalettes = computed(() => searching.value
  ? (term.value ? searchPalettes.value : [])
  : palettes.filter(palette => saved.value.has(palette.name)));
const hits = computed(() => searchIndex.filter(entry => `${entry.title} ${entry.meta}`.toLowerCase().includes(term.value)));
const archiveGroups = computed(() => {
  const groups = new Map<string, typeof archived>();
  for (const entry of archived) {
    if (restored.value.has(entry.title)) continue;
    const group = groups.get(entry.group);
    if (group) group.push(entry);
    else groups.set(entry.group, [entry]);
  }
  return Array.from(groups, ([title, records]) => ({ title, records }));
});

function icon(name: keyof typeof icons, light = dark.value) {
  return '/static/showcase/icons/' + icons[name] + (light ? '-light.png' : '.png');
}

function resetPageState() {
  restored.value.clear();
  readRows.value.clear();
}

function changeTab(index: number) {
  if (index === 2) {
    if (!searching.value) resetPageState();
    searching.value = true;
    selected.value = null;
    scrollKey.value++;
    void nextTick(() => { searchFocus.value = true; });
    return;
  }

  if (activeTab.value !== index) resetPageState();
  tab.value = index;
  selected.value = null;
  searching.value = false;
  searchFocus.value = false;
  query.value = '';
  scrollKey.value++;
}

function closeSearch() {
  searchFocus.value = false;
  searching.value = false;
  query.value = '';
  scrollKey.value++;
}

function confirmSearch(value: string) {
  query.value = value;
  searchFocus.value = false;
}

function openPalette(palette: Palette) {
  if (!searching.value) resetPageState();
  searchFocus.value = false;
  selected.value = palette;
  scrollKey.value++;
}

function closePalette() {
  selected.value = null;
  scrollKey.value++;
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
  <view class="showcase-phone" :class="{ 'showcase-phone--dark': dark }">
    <view class="phone-header" :style="{
      top: layout.headerTop + 'px', height: layout.headerHeight + 'px', right: layout.headerRight + 'px',
    }">
      <text v-if="activeTab === 0" class="phone-brand" aria-role="heading">{{ titles[activeTab] }}</text>
      <text v-else class="phone-title" aria-role="heading">{{ titles[activeTab] }}</text>
      <view class="phone-theme">
        <MpThemeSwitch :checked="dark" @change="changeTheme" />
      </view>
      <view class="phone-profile">
        <PhoneThumb :thumb="profileThumb" :size="26" />
      </view>
    </view>

    <view v-if="showHome" class="phone-home" :style="{ top: layout.feedTop + 'px' }">
      <view class="home-widgets">
        <view class="home-column">
          <image class="widget-picture" :src="widgets.focus.src" :aria-label="widgets.focus.alt" mode="widthFix" />
          <view class="widget-rings" aria-role="img" aria-label="8,240 steps today, 82% of goal">
            <image class="ring-art" src="/static/showcase/rings.png" mode="aspectFit" />
            <text class="ring-label">8,240 STEPS</text>
          </view>
        </view>
        <view class="home-column">
          <image class="widget-picture" :src="widgets.calories.src" :aria-label="widgets.calories.alt" mode="widthFix" />
          <view class="widget-album" aria-role="img" aria-label="Los Angeles album, 18 photos">
            <image class="album-cover" :src="albumCover" mode="aspectFill" />
            <view class="album-scrim" />
            <view class="album-text">
              <text class="album-title">Los Angeles</text>
              <text class="album-subtitle">18 photos</text>
            </view>
          </view>
        </view>
        <view class="home-column">
          <image class="widget-picture" :src="widgets.nextUp.src" :aria-label="widgets.nextUp.alt" mode="widthFix" />
          <image class="widget-picture" :src="widgets.recording.src" :aria-label="widgets.recording.alt" mode="widthFix" />
        </view>
      </view>

      <view class="home-activity">
        <view
          v-for="row in homeRows"
          :key="row.title"
          class="activity-row"
          aria-role="button"
          :aria-label="row.title + ', ' + row.text"
          hover-class="activity-row--pressed"
          @tap="readRows.add(row.title)"
        >
          <PhoneThumb :thumb="row.thumb" />
          <view class="row-text">
            <text class="row-title">{{ row.title }}</text>
            <text class="row-detail" :class="{ 'row-detail--unread': row.unread && !readRows.has(row.title) }">{{ row.text }}</text>
          </view>
          <view class="row-time">
            <view v-if="row.unread && !readRows.has(row.title)" class="unread-dot" aria-label="Unread" />
            <text>{{ row.time }}</text>
          </view>
        </view>
      </view>
    </view>

    <scroll-view
      v-else
      class="phone-feed"
      :style="{ top: layout.feedTop + 'px' }"
      scroll-y
      :scroll-into-view="scrollAnchor"
      :show-scrollbar="false"
    >
      <view :id="scrollAnchor" class="feed-content" :style="{ paddingBottom: layout.dockBottom + 90 + 'px' }">
        <template v-if="selected">
          <MpGlassButton size="sm" :dark="dark" :icon="icon('back')" :icon-size="16" @press="closePalette">Back</MpGlassButton>
          <view class="palette-preview" :style="{ backgroundColor: selected.color }" :aria-label="selected.name + ' palette'" />
          <view class="palette-actions">
            <MpGlassButton :dark="dark" :icon="icon('bookmark')" :icon-size="18" @press="toggleSaved(selected.name)">
              {{ saved.has(selected.name) ? 'Saved' : 'Save' }}
            </MpGlassButton>
            <MpGlassButton variant="filled" :dark="dark" :icon="icon('check', true)" :icon-size="18" @press="showInArchive(selected)">
              Show in Archive
            </MpGlassButton>
          </view>
        </template>

        <template v-else>
          <view v-if="searching" class="search-bar">
            <MpGlassInput
              v-model="query"
              :focus="searchFocus"
              :dark="dark"
              placeholder="Search everything"
              aria-label="Search everything"
              @update:focus="searchFocus = $event"
              @confirm="confirmSearch"
            />
            <MpGlassButton size="sm" :dark="dark" :icon="icon('close')" :icon-size="16" icon-only aria-label="Close search" @press="closeSearch" />
          </view>
          <template v-if="searching && !term">
            <view class="feed-heading feed-heading--first" aria-role="heading"><text>Recent</text></view>
            <view class="recent-chips">
              <MpGlassButton v-for="word in recent" :key="word" size="sm" :dark="dark" @press="query = word">{{ word }}</MpGlassButton>
            </view>
            <view class="feed-heading" aria-role="heading"><text>Browse</text></view>
            <view class="browse-grid">
              <view
                v-for="(tile, index) in browse"
                :key="tile.label"
                class="browse-tile"
                :class="{ 'browse-tile--wide': index === 2 }"
                :style="{ background: tile.background }"
                aria-role="button"
                :aria-label="tile.label"
                hover-class="browse-tile--pressed"
                @tap="query = tile.query"
              >
                <PhoneThumb :thumb="tile.thumb" :size="38" />
                <text class="browse-label">{{ tile.label }}</text>
              </view>
            </view>
          </template>

          <view v-if="!searching" class="feed-heading feed-heading--first" aria-role="heading">
            <text>Saved palettes</text><text class="heading-count">{{ displayedPalettes.length }}</text>
          </view>
          <view v-else-if="displayedPalettes.length" class="feed-heading feed-heading--first" aria-role="heading"><text>Palettes</text></view>
          <view v-if="displayedPalettes.length" class="palette-grid">
            <view v-for="palette in displayedPalettes" :key="palette.name" class="palette-card">
              <view
                class="palette-tile"
                :style="{ backgroundColor: palette.color }"
                aria-role="button"
                :aria-label="'Open ' + palette.name + ' palette'"
                hover-class="palette-tile--pressed"
                @tap="openPalette(palette)"
              />
              <view class="palette-marker">
                <MpGlassButton
                  variant="palette"
                  :dark="dark"
                  :icon="icon(saved.has(palette.name) ? 'check' : 'bookmark', true)"
                  :icon-size="17"
                  :aria-label="(saved.has(palette.name) ? 'Unsave ' : 'Save ') + palette.name + ' palette'"
                  icon-only
                  @press="toggleSaved(palette.name)"
                />
              </view>
            </view>
          </view>

          <template v-if="!searching">
            <view v-if="!displayedPalettes.length" class="empty-message"><text>Save a palette and it shows up here.</text></view>
            <view v-for="group in archiveGroups" :key="group.title">
              <view class="feed-heading" aria-role="heading"><text>{{ group.title }}</text></view>
              <view v-for="record in group.records" :key="record.title" class="record-row">
                <PhoneThumb :thumb="record.thumb" />
                <view class="row-text">
                  <text class="row-title">{{ record.title }}</text>
                  <text class="row-detail">{{ record.meta }}</text>
                </view>
                <MpGlassButton size="sm" :dark="dark" :aria-label="'Restore ' + record.title" @press="restored.add(record.title)">Restore</MpGlassButton>
              </view>
            </view>
            <view v-if="!archiveGroups.length" class="empty-message"><text>Everything's been restored.</text></view>
          </template>
          <template v-else-if="term">
            <template v-if="hits.length">
              <view class="feed-heading" :class="{ 'feed-heading--first': !displayedPalettes.length }" aria-role="heading"><text>Everything else</text></view>
              <view v-for="record in hits" :key="record.title" class="record-row">
                <PhoneThumb :thumb="record.thumb" />
                <view class="row-text">
                  <text class="row-title">{{ record.title }}</text>
                  <text class="row-detail">{{ record.meta }}</text>
                </view>
              </view>
            </template>
            <view v-if="!displayedPalettes.length && !hits.length" class="empty-message"><text>No results for “{{ query.trim() }}”</text></view>
          </template>
        </template>
      </view>
    </scroll-view>

    <view class="phone-dock" :style="{ bottom: layout.dockBottom + 'px' }">
      <MpGlassDock :active-index="activeTab" :dark="dark" @change="changeTab" />
    </view>
  </view>
</template>

<style src="./phone.css"></style>
