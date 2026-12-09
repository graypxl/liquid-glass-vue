<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented,
  GlassSheet, GlassSlider, GlassSwitch, useRefraction, type GlassNavItem,
} from '../../packages/vue/src';
import { icon } from './icons';
import LandingTile from './LandingTile.vue';
import LandingSheetFrame from './LandingSheetFrame.vue';
import { tr } from './landing-locale';
import { tileCode, menuOptions, rangeLabels, tabOptions, switchLabels } from './landing-tile-code';

withDefaults(defineProps<{ mode?: 'light' | 'dark' }>(), { mode: 'light' });

const tints = computed(() => [tr('Green', '绿色'), tr('Blue', '蓝色'), tr('Orange', '橙色'), tr('Pink', '粉色')]);
const tintValues = [undefined, '#0a84ff', '#ff9f0a', '#ff375f'];
const rows = ref([true, false, true]);
const switchTint = ref(0);

const switchLabelsZh: Record<string, string> = { 'Wi-Fi': 'Wi-Fi', 'Use Mobile Data': '使用蜂窝数据', 'Live Activities': '实时活动' };
const tabLabelsZh: Record<string, string> = {
  Explore: '探索', Saved: '已保存', Favorites: '收藏', Trips: '行程', Places: '地点', Profile: '个人资料', Search: '搜索',
};
const tabIcons = tabOptions.map(({ asset }) => icon(asset, 22));
const availableTabs = computed<GlassNavItem[]>(() => tabOptions.map(({ label }, index) => ({
  label: tr(label, tabLabelsZh[label] ?? label), icon: tabIcons[index],
})));
const searchTab = computed(() => availableTabs.value.at(-1)!);
const tabCounts = ['2', '3', '4', '5', '6'];
const tabCount = ref(4);
const tabLayout = ref(0);
const tabLabels = ref(0);
const activeTab = ref(0);
const split = computed(() => tabLayout.value === 1);
const items = computed(() => split.value
  ? availableTabs.value.slice(0, tabCount.value)
  : [...availableTabs.value.slice(0, tabCount.value - 1), searchTab.value]);
const selectedTab = computed(() => Math.min(activeTab.value, items.value.length - 1));
const dockWidth = computed(() => tabCount.value * (tabLabels.value === 0 ? 86 : 70) + (split.value ? 72 : 0));
const navShell = ref<HTMLElement | null>(null);
useRefraction(navShell, () => ({ kind: 'surface' }));

const segmentCount = ref(4);
const segmentSize = ref(0);
const selectedRange = ref(1);
const rangeLabelsZh: Record<string, string> = { Day: '日', Week: '周', Month: '月', Year: '年', All: '全部' };
const ranges = computed(() => rangeLabels.slice(0, segmentCount.value).map(label => tr(label, rangeLabelsZh[label] ?? label)));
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
  { title: 'Trip to Big Sur', titleZh: '大苏尔之旅', text: 'Bixby Bridge at 5, dinner in Carmel', textZh: '五点到比克斯比大桥，晚餐在卡梅尔', day: 'Sat', dayZh: '周六' },
  { title: 'Groceries', titleZh: '购物清单', text: 'Oat milk, limes, coffee beans', textZh: '燕麦奶、青柠、咖啡豆', day: 'Fri', dayZh: '周五' },
  { title: 'Design review', titleZh: '设计评审', text: 'Soften the menu blur, check dark mode', textZh: '减弱菜单模糊效果，检查深色模式', day: 'Thu', dayZh: '周四' },
  { title: 'Ideas', titleZh: '灵感', text: 'Glass widgets for the home screen', textZh: '主屏幕上的玻璃小组件', day: 'Mon', dayZh: '周一' },
];
const menuCount = ref(3);
const menuSide = ref(1);
const pickedMenu = ref(-1);
const menuLabelsZh: Record<string, string> = {
  'View as Gallery': '画廊视图', 'Select Notes': '选择备忘录', 'Pin Note': '置顶', Favourite: '收藏', Share: '分享',
};
const menuItems = computed(() => menuOptions.slice(0, menuCount.value).map(({ label, asset }, i) => ({
  label: tr(label, menuLabelsZh[label] ?? label), icon: icon(asset, 18),
  checked: i === pickedMenu.value, onSelect: () => { pickedMenu.value = i; },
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
    <header class="section-head tiles__head"><h2 id="components-heading">{{ tr('Components', '组件') }}</h2></header>

    <LandingTile title="Switch" title-zh="开关" stage="stage--sunset" :mode="mode" :code="switchSnippet">
      <template #options>
        <div class="choice"><span>{{ tr('Tint', '颜色') }}</span><GlassSegmented v-model:value="switchTint" size="sm" :options="tints" :aria-label="tr('Tint', '颜色')" /></div>
      </template>
      <GlassCard class="stage__list" padding="6px 18px" radius="26px">
        <div v-for="(label, index) in switchLabels" :key="label" class="setting">
          <span class="setting__label">{{ tr(label, switchLabelsZh[label] ?? label) }}</span>
          <GlassSwitch v-model:checked="rows[index]" :tint="tintValues[switchTint]" :aria-label="tr(label, switchLabelsZh[label] ?? label)" />
        </div>
      </GlassCard>
    </LandingTile>

    <LandingTile title="Tab Bar" title-zh="标签栏" stage="stage--gradient" :mode="mode"
      :stage-style="{ '--gradient-hue': `${(selectedTab * 64) % 360}deg` }"
      :code="tabSnippet"
    >
      <template #options="{ change }">
        <div class="choice"><span>{{ tr('Tabs', '标签数量') }}</span><GlassSegmented :value="tabCount - 2" size="sm" :options="tabCounts" :aria-label="tr('Tabs', '标签数量')" @change="index => change(() => tabCount = index + 2)" /></div>
        <div class="choice"><span>{{ tr('Layout', '布局') }}</span><GlassSegmented :value="tabLayout" size="sm" :options="[tr('Bar', '标签栏'), tr('Tabs + Button', '标签 + 按钮')]" :aria-label="tr('Layout', '布局')" @change="index => change(() => tabLayout = index)" /></div>
        <div class="choice"><span>{{ tr('Labels', '文字标签') }}</span><GlassSegmented :value="tabLabels" size="sm" :options="[tr('Icons + Labels', '图标和文字'), tr('Icons Only', '仅图标')]" :aria-label="tr('Labels', '文字标签')" @change="index => change(() => tabLabels = index)" /></div>
      </template>
      <div class="stage__gradient" aria-hidden="true" />
      <div class="device__bottom" :class="{ 'device__bottom--split': split }" :style="{ maxWidth: `min(${dockWidth}px, calc(100% - 28px))` }">
        <div ref="navShell" class="lg-glass lg-glass--host device__tabs app-tabs">
          <GlassNav :items="items" :active-index="selectedTab" :show-labels="tabLabels === 0" :aria-label="tr('App navigation', '应用导航')" @change="index => activeTab = index" />
        </div>
        <GlassButton v-if="split" class="device__action" :aria-label="tr('Search', '搜索')" :icon="searchTab.icon" />
      </div>
    </LandingTile>

    <LandingTile title="Segmented" title-zh="分段控件" stage="stage--type" :mode="mode" :code="segmentSnippet">
      <template #options="{ change }">
        <div class="choice"><span>{{ tr('Segments', '分段数量') }}</span><GlassSegmented :value="segmentCount - 2" size="sm" :options="tabCounts.slice(0, 4)" :aria-label="tr('Segments', '分段数量')" @change="index => change(() => segmentCount = index + 2)" /></div>
        <div class="choice"><span>{{ tr('Size', '尺寸') }}</span><GlassSegmented :value="segmentSize" size="sm" :options="[tr('Regular', '常规'), tr('Small', '小号')]" :aria-label="tr('Size', '尺寸')" @change="index => change(() => segmentSize = index)" /></div>
      </template>
      <div class="stage__column">
        <GlassSegmented :value="range" :options="ranges" :size="segmentSize === 0 ? 'md' : 'sm'" :aria-label="tr('Range', '时间范围')"
          :style="{ width: `${segmentCount * (segmentSize === 0 ? 72 : 64) + 8}px` }" @change="index => selectedRange = index" />
      </div>
    </LandingTile>

    <LandingTile title="Slider" title-zh="滑块" stage="stage--aurora" :mode="mode" :code="sliderSnippet">
      <template #options>
        <div class="choice"><span>{{ tr('Tint', '颜色') }}</span><GlassSegmented v-model:value="sliderTint" size="sm" :options="tints" :aria-label="tr('Tint', '颜色')" /></div>
      </template>
      <div class="stage__slider-backdrop" :style="backdropStyle" aria-hidden="true">
        <div class="stage__slider-art" /><div class="stage__slider-color" /><div class="stage__slider-shade" />
      </div>
      <GlassCard class="stage__mixer" padding="20px" radius="28px">
        <GlassSlider v-model:value="display" :show-thumb="false" :icon="sun" :label="tr('Display', '屏幕亮度')" :aria-label="tr('Display', '屏幕亮度')" />
        <GlassSlider v-model:value="sound" :show-thumb="false" :icon="speaker" :label="tr('Sound', '音量')" :aria-label="tr('Sound', '音量')" />
        <GlassSlider v-model:value="balance" :tint="balanceTint" :aria-label="tr('Balance', '平衡')" />
      </GlassCard>
    </LandingTile>

    <LandingTile title="Buttons" title-zh="按钮" stage="stage--stripes" :mode="mode" :code="buttonSnippet">
      <template #options="{ change }">
        <div class="choice"><span>{{ tr('Size', '尺寸') }}</span><GlassSegmented :value="buttonSize" size="sm" :options="[tr('Small', '小号'), tr('Medium', '中号'), tr('Large', '大号')]" :aria-label="tr('Size', '尺寸')" @change="index => change(() => buttonSize = index)" /></div>
      </template>
      <div class="stage__buttons">
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.add" :aria-label="tr('Add', '添加')" />
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.like" :aria-label="tr('Like', '点赞')" :aria-pressed="liked" :tint="liked ? '#ff375f' : undefined" @click="liked = !liked" />
          <GlassButton :size="sizes[buttonSize]" :icon="buttonIcons.share" :aria-label="tr('Share', '分享')" />
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]">{{ tr('Glass', '玻璃') }}</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="filled">{{ tr('Filled', '实心') }}</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="tinted">{{ tr('Tinted', '着色') }}</GlassButton>
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" variant="tinted-filled" tint="#af52de">{{ tr('Tinted filled', '着色填充') }}</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="clear">{{ tr('Clear', '透明') }}</GlassButton>
        </div>
        <div class="stage__row">
          <GlassButton :size="sizes[buttonSize]" destructive>{{ tr('Destructive', '危险操作') }}</GlassButton>
          <GlassButton :size="sizes[buttonSize]" variant="filled" destructive>{{ tr('Destructive filled', '危险操作（填充）') }}</GlassButton>
        </div>
      </div>
    </LandingTile>

    <LandingTile title="Search" title-zh="搜索" stage="stage--ocean" :mode="mode" :code="tileCode.search">
      <div class="stage__search">
        <GlassInput v-model:value="query" type="search" :placeholder="tr('Search', '搜索')" :trailing="microphone" :aria-label="tr('Search preview', '搜索演示')" />
      </div>
    </LandingTile>

    <LandingTile title="Menu" title-zh="菜单" stage="stage--menu" :mode="mode" :code="menuSnippet">
      <template #options="{ change }">
        <div class="choice"><span>{{ tr('Items', '选项数量') }}</span><GlassSegmented :value="menuCount - 2" size="sm" :options="tabCounts.slice(0, 4)" :aria-label="tr('Items', '选项数量')" @change="index => change(() => menuCount = index + 2)" /></div>
        <div class="choice"><span>{{ tr('Button', '按钮位置') }}</span><GlassSegmented :value="menuSide" size="sm" :options="[tr('Left', '左侧'), tr('Right', '右侧')]" :aria-label="tr('Button', '按钮位置')" @change="index => change(() => menuSide = index)" /></div>
      </template>
      <div>
        <div class="stage__toolbar" :data-side="menuSide === 0 ? 'start' : 'end'">
          <h3>{{ tr('Notes', '备忘录') }}</h3>
          <GlassMenu :icon="more" :aria-label="tr('Note options', '备忘录选项')" :align="menuSide === 0 ? 'start' : 'end'" :check="check" :items="menuItems" />
        </div>
        <ul class="stage__notes" :data-view="pickedMenu === 0 ? 'gallery' : 'list'">
          <li v-for="(note, index) in notes" :key="note.title">
            <span v-if="pickedMenu === 1" class="stage__select" :data-on="index === 0 ? '' : undefined" aria-hidden="true" />
            <span class="stage__note"><strong>{{ tr(note.title, note.titleZh) }}</strong><span>{{ tr(note.text, note.textZh) }}</span></span>
            <span class="stage__day">
              <component :is="pin" v-if="index === 0 && pickedMenu === 2" />
              <component :is="star" v-if="index === 0 && pickedMenu === 3" />
              {{ tr(note.day, note.dayZh) }}
            </span>
          </li>
        </ul>
      </div>
    </LandingTile>

    <LandingTile v-slot="{ theme }" title="Sheet" title-zh="底部面板" stage="stage--candy" :mode="mode" :code="tileCode.sheet"
      :stage-style="{ backgroundPosition: `center ${rate}%`, backgroundSize: 'auto 160%' }"
    >
      <GlassButton size="lg" variant="filled" @click="sheet = true">{{ tr('Open Sheet', '打开底部面板') }}</GlassButton>
      <GlassSheet v-model:open="sheet" class="home-site-sheet preview-scope" :data-theme="theme" :detents="['medium', 'large']" :aria-label="tr('Now playing', '正在播放')">
        <LandingSheetFrame>
          <div class="sheet-demo">
            <div class="cover sheet-demo__art" :style="{ background: artwork }" aria-hidden="true" />
            <h3>{{ tr('Bloom', '绽放') }}</h3>
            <p>Iris Vale</p>
            <GlassSlider v-model:value="rate" :aria-label="tr('Position', '播放进度')" />
            <div class="setting"><span class="setting__label">{{ tr('Notify me', '通知我') }}</span><GlassSwitch v-model:checked="notify" :aria-label="tr('Notify me', '通知我')" /></div>
          </div>
          <template #footer><GlassButton size="lg" style="width: 100%" @click="sheet = false">{{ tr('Done', '完成') }}</GlassButton></template>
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
