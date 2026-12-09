<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

type Wallpaper = 'rose' | 'violet' | 'mint' | 'amber';
type ThemeGlyph = 'moon' | 'sun';

const props = defineProps<{
  target?: 'web';
  wallpapers?: Partial<Record<Wallpaper, string>>;
  glyphs?: Partial<Record<ThemeGlyph, string>>;
}>();

const demos = [
  { id: 'button', title: 'Button & Card', wallpaper: 'mint' },
  { id: 'input', title: 'Input', wallpaper: 'amber' },
  { id: 'nav', title: 'Tab Bar', wallpaper: 'violet' },
  { id: 'segments', title: 'Segmented Control', wallpaper: 'mint' },
  { id: 'controls', title: 'Switch & Slider', wallpaper: 'rose' },
  { id: 'overlays', title: 'Menu & Sheet', wallpaper: 'amber' },
] as const;

function wallpaperUrl(wallpaper: Wallpaper) {
  return props.wallpapers?.[wallpaper] ?? `/static/glass-gallery/${wallpaper}.jpg`;
}

const dark = ref(false);
const themeGlyph = computed(() => {
  const glyph = dark.value ? 'sun' : 'moon';
  return props.glyphs?.[glyph] ?? `/static/glass-gallery/theme-${glyph}.png`;
});

type NativeWindow = {
  windowWidth: number;
  windowHeight: number;
  statusBarHeight?: number;
  safeAreaInsets?: { left?: number; right?: number };
};
type NativeCapsule = { top: number; height: number; left: number; right: number };
declare const uni: {
  getWindowInfo?: () => NativeWindow;
  getSystemInfoSync?: () => NativeWindow;
  getMenuButtonBoundingClientRect?: () => NativeCapsule;
  onWindowResize?: (handler: () => void) => void;
  offWindowResize?: (handler: () => void) => void;
  setNavigationBarColor?: (options: { frontColor: '#ffffff' | '#000000'; backgroundColor: string }) => void;
};

// #ifdef MP-ALIPAY
declare const my: {
  getLeftButtonsBoundingClientRect?: () => {
    backButtonInteractive?: { right: number };
    backButtonIcon?: { right: number };
    homeButtonIcon?: { right: number };
  };
};
// #endif

function measureNativeHeader() {
  const window = uni.getWindowInfo?.() ?? uni.getSystemInfoSync?.();
  const width = window?.windowWidth ?? 320;
  const status = window?.statusBarHeight ?? 20;
  const menu = uni.getMenuButtonBoundingClientRect?.();
  const capsule = menu && Number.isFinite(menu.top) && menu.top >= 0
    && Number.isFinite(menu.height) && menu.height > 0 && menu.top + menu.height <= (window?.windowHeight ?? Infinity)
    && menu.left > width / 2 && menu.right > menu.left && menu.right <= width ? menu : undefined;
  const height = Math.max(44, capsule?.height ?? 0);
  const top = capsule ? Math.max(0, capsule.top - (height - capsule.height) / 2) : status + 4;
  const left = Math.max(16, (window?.safeAreaInsets?.left ?? 0) + 8);
  const right = Math.max(16, (window?.safeAreaInsets?.right ?? 0) + 8);
  const end = capsule ? capsule.left - 10 : width - Math.max(right, 104);
  let start = left;

  // #ifdef MP-ALIPAY
  const buttons = my.getLeftButtonsBoundingClientRect?.();
  const backRight = buttons?.backButtonInteractive?.right ?? buttons?.backButtonIcon?.right ?? 0;
  const nativeRight = Math.max(backRight, buttons?.homeButtonIcon?.right ?? 0);
  const buttonEnd = nativeRight > 0 && nativeRight < width / 2 ? nativeRight : left - 16 + 48;
  start = Math.max(left, buttonEnd + 8);
  // #endif

  return {
    top, height, left, right,
    startInset: start - left,
    endInset: Math.max(0, width - end - right),
    narrow: end - start < 222,
  };
}

const nativeHeader = ref<ReturnType<typeof measureNativeHeader>>();
const headerStyle = computed(() => {
  const header = nativeHeader.value;
  return header && {
    '--gallery-header-top': header.top + 'px',
    '--gallery-header-height': header.height + 'px',
    '--gallery-safe-left': header.left + 'px',
    '--gallery-safe-right': header.right + 'px',
    '--gallery-header-start-inset': header.startInset + 'px',
    '--gallery-header-end-inset': header.endInset + 'px',
  };
});

// #ifdef MP-WEIXIN || MP-ALIPAY
if (props.target !== 'web' && typeof uni !== 'undefined') {
  const measure = () => { nativeHeader.value = measureNativeHeader(); };
  const syncChrome = () => uni.setNavigationBarColor?.({
    frontColor: dark.value ? '#ffffff' : '#000000',
    backgroundColor: dark.value ? '#1c1c20' : '#f5f5f7',
  });
  measure();
  onMounted(() => {
    measure();
    syncChrome();
    uni.onWindowResize?.(measure);
  });
  onBeforeUnmount(() => uni.offWindowResize?.(measure));
  watch(dark, syncChrome);
}
// #endif

const pressed = ref(0);
const query = ref('');
const confirmed = ref('');
const nav = ref(0);
const navChanges = ref(0);
const segment = ref(0);
const enabled = ref(false);
const volume = ref(35);
const balance = ref(45);
const selection = ref('');
const menuOpen = ref(false);
const sheet = ref(false);
const sheetCloses = ref(0);

const tabs = [{ label: 'Home' }, { label: 'Archive' }, { label: 'Search' }];
const choices = ['Day', 'Week', 'Month'];
const menu = [
  {
    label: 'Recent',
    checked: true,
    // #ifdef H5
    onSelect: () => { selection.value = 'Recent'; },
    // #endif
  },
  {
    label: 'Saved',
    // #ifdef H5
    onSelect: () => { selection.value = 'Saved'; },
    // #endif
  },
  { label: 'Unavailable', disabled: true },
];
</script>

<template>
  <!-- #ifdef MP-WEIXIN -->
  <page-meta :page-style="sheet || menuOpen ? 'overflow: hidden' : ''" />
  <!-- #endif -->
  <view class="component-demo" :class="{ 'component-demo--dark': dark, 'component-demo--native': nativeHeader }"
    :style="headerStyle" :data-theme="dark ? 'dark' : 'light'">
    <view class="component-demo__heading" :class="{ 'component-demo__heading--narrow': nativeHeader?.narrow }">
      <text class="component-demo__title" role="heading" aria-level="1">Liquid Glass</text>
      <view class="component-demo__theme">
        <glass-button id="theme-trigger" size="sm" :dark="dark" icon-only aria-label="Toggle theme"
          :aria-pressed="dark" @click="dark = !dark">
          <template #icon>
            <img v-if="props.target === 'web'" :src="themeGlyph" alt="" class="component-demo__theme-icon">
            <image v-else :src="themeGlyph" mode="aspectFit" aria-hidden="true" class="component-demo__theme-icon" />
          </template>
        </glass-button>
      </view>
    </view>

    <view class="component-demo__grid">
      <view v-for="demo in demos" :key="demo.id" class="component-demo__section">
        <text class="component-demo__name" role="heading" aria-level="2">{{ demo.title }}</text>
        <view class="component-demo__stage" :class="['component-demo__stage--' + demo.wallpaper, 'component-demo__stage--' + demo.id]">
          <img v-if="props.target === 'web'" :src="wallpaperUrl(demo.wallpaper)" alt="" class="component-demo__wallpaper">
          <image v-else :src="wallpaperUrl(demo.wallpaper)" mode="aspectFill" aria-hidden="true" class="component-demo__wallpaper" />

          <view class="component-demo__surface">
            <glass-card v-if="demo.id === 'button'" id="basic-card" :dark="dark">
              <view class="component-demo__panel">
                <view class="component-demo__row">
                  <glass-button id="primary-button" :dark="dark" size="sm" variant="filled" @click="pressed++">Press</glass-button>
                  <glass-button id="disabled-button" :dark="dark" size="sm" disabled @click="pressed++">Disabled</glass-button>
                </view>
                <text id="button-state" class="component-demo__value">Presses {{ pressed }}</text>
              </view>
            </glass-card>

            <glass-card v-else :dark="dark" variant="clear" padding="20px" radius="24px">
              <view v-if="demo.id === 'input'" class="component-demo__panel">
                <glass-input id="search-input" v-model:value="query" :dark="dark" type="search" aria-label="Search"
                  placeholder="Search" @confirm="confirmed = query" />
                <text id="input-state" class="component-demo__value">Query {{ query || 'empty' }}</text>
                <text v-if="confirmed" id="confirm-state" class="component-demo__value">Confirmed {{ confirmed }}</text>
              </view>

              <view v-else-if="demo.id === 'nav'" class="component-demo__panel">
                <glass-nav id="nav-control" v-model:active-index="nav" :items="tabs" :dark="dark" show-labels
                  aria-label="Pages" @change="navChanges++" />
                <text id="nav-state" class="component-demo__value">{{ tabs[nav].label }} · {{ navChanges }} changes</text>
              </view>

              <view v-else-if="demo.id === 'segments'" class="component-demo__panel">
                <glass-segmented id="segment-control" v-model:value="segment" :options="choices" :dark="dark" aria-label="Period" />
                <text id="segment-state" class="component-demo__value">{{ choices[segment] }}</text>
              </view>

              <view v-else-if="demo.id === 'controls'" class="component-demo__panel component-demo__controls">
                <view class="component-demo__row">
                  <glass-switch id="switch-control" v-model:checked="enabled" :dark="dark" aria-label="Enable audio" />
                  <text id="switch-state" class="component-demo__value">{{ enabled ? 'On' : 'Off' }}</text>
                </view>
                <glass-slider id="slider-control" v-model:value="volume" :dark="dark" :min="0" :max="100" :step="5" aria-label="Volume" />
                <text id="slider-state" class="component-demo__value">Volume {{ volume }}</text>
                <glass-slider id="block-control" v-model:value="balance" :dark="dark" :show-thumb="false" label="Display" aria-label="Display" />
              </view>

              <view v-else class="component-demo__panel">
                <view class="component-demo__row">
                  <glass-menu id="menu-control" :items="menu" :dark="dark" aria-label="Sort" @open-change="menuOpen = $event" @select="selection = $event.item.label">
                    <template #icon><text aria-hidden="true">⋯</text></template>
                  </glass-menu>
                  <glass-button id="sheet-trigger" variant="filled" :dark="dark" @click="sheet = true">Open sheet</glass-button>
                </view>
                <text id="menu-state" class="component-demo__value">Selected {{ selection || 'none' }}</text>
                <text id="sheet-state" class="component-demo__value">{{ sheet ? 'Open' : 'Closed' }} · {{ sheetCloses }} dismissals</text>
              </view>
            </glass-card>
          </view>
        </view>
      </view>
    </view>

    <glass-sheet id="sheet-control" v-model:open="sheet" :dark="dark" :data-theme="dark ? 'dark' : 'light'"
      :detents="['medium', 'large']" aria-label="Glass sheet" @close="sheetCloses++">
      <view class="component-demo__panel component-demo__sheet">
        <text class="component-demo__title">Details</text>
        <text v-for="line in 12" :key="line" class="component-demo__line">Item {{ line }}</text>
      </view>
    </glass-sheet>
  </view>
</template>

<style scoped>
.component-demo {
  --gallery-ink: #202128;
  --gallery-caption: #333448;
  --gallery-paper: #f5f5f7;
  --gallery-image-opacity: 1;
  box-sizing: border-box;
  min-height: 100vh;
  padding: 36px 28px 44px;
  color: var(--gallery-ink);
  background: var(--gallery-paper);
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
}
.component-demo--dark {
  --gallery-ink: #f5f5f7;
  --gallery-caption: #f3eff7;
  --gallery-paper: #1c1c20;
  --gallery-image-opacity: 0.62;
}
.component-demo__heading,
.component-demo__grid {
  width: 100%;
  max-width: 1088px;
  margin: 0 auto;
}
.component-demo__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;
}
.component-demo__title {
  display: block;
  font-size: 42px;
  font-weight: 700;
  line-height: 1.06;
  letter-spacing: -0.045em;
}
.component-demo__name {
  display: block;
  margin: 0 0 9px 2px;
  font-size: 17px;
  font-weight: 650;
  line-height: 1.3;
  letter-spacing: -0.02em;
}
.component-demo__value {
  display: block;
  color: var(--gallery-caption);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.component-demo__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 22px;
}
.component-demo__section { min-width: 0; }
.component-demo__stage {
  position: relative;
  box-sizing: border-box;
  display: flex;
  min-height: 190px;
  align-items: center;
  justify-content: center;
  padding: 22px;
  border-radius: 27px;
  background-color: var(--gallery-wallpaper-fallback);
}
.component-demo__stage--mint { --gallery-wallpaper-fallback: #baded6; }
.component-demo__stage--amber { --gallery-wallpaper-fallback: #edc7ac; }
.component-demo__stage--violet { --gallery-wallpaper-fallback: #cabbed; }
.component-demo__stage--rose { --gallery-wallpaper-fallback: #edb8c5; }
.component-demo--dark .component-demo__stage { background-color: #292338; }
.component-demo__stage--controls,
.component-demo__stage--overlays { min-height: 233px; }
.component-demo__wallpaper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
  opacity: var(--gallery-image-opacity);
  pointer-events: none;
}
.component-demo__surface { position: relative; width: 100%; max-width: 364px; min-width: 0; }
.component-demo__stage--button .component-demo__surface,
.component-demo__stage--overlays .component-demo__surface { width: auto; max-width: 100%; }
.component-demo__stage--nav .component-demo__surface,
.component-demo__stage--segments .component-demo__surface { max-width: 306px; }
.component-demo__panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.component-demo__stage--nav .component-demo__panel,
.component-demo__stage--segments .component-demo__panel { align-items: center; }
.component-demo__controls { gap: 6px; }
.component-demo__row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.component-demo__sheet { padding: 18px 24px 32px; }
.component-demo__sheet .component-demo__title { font-size: 26px; }
.component-demo__line { display: block; width: 100%; padding: 10px 0; border-bottom: 1px solid #7f879040; }

@media (max-width: 680px) {
  .component-demo { padding: 28px 16px 40px; }
  .component-demo__heading { margin-bottom: 25px; }
  .component-demo__title { font-size: 34px; }
  .component-demo__grid { grid-template-columns: minmax(0, 1fr); gap: 21px; }
  .component-demo__stage { min-height: 180px; padding: 18px; border-radius: 24px; }
  .component-demo__stage--controls { min-height: 227px; }
}

.component-demo--native { padding: var(--gallery-header-top) var(--gallery-safe-right) 40px var(--gallery-safe-left); }
.component-demo--native .component-demo__heading {
  box-sizing: border-box;
  max-width: none;
  min-height: var(--gallery-header-height);
  padding-left: var(--gallery-header-start-inset);
  padding-right: var(--gallery-header-end-inset);
  margin-bottom: 20px;
  gap: 8px;
}
.component-demo--native .component-demo__heading .component-demo__title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 24px;
}
.component-demo--native .component-demo__heading--narrow .component-demo__title { font-size: 19px; }
.component-demo__theme { flex: none; }
.component-demo__theme-icon { display: block; width: 17px; height: 17px; }
</style>
