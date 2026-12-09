<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';

defineOptions({ options: { virtualHost: true } });

const props = defineProps<{ activeIndex: number; dark?: boolean }>();
const emit = defineEmits<{ change: [index: number] }>();

const tabs = [
  { label: 'Home', icon: 'house-fill' },
  { label: 'Archive', icon: 'bookmark-simple-fill' },
  { label: 'Search', icon: 'magnifying-glass-bold' },
];

const instance = getCurrentInstance();
const dockWidth = ref(258);
const dragged = ref<number | null>(null);
let gesture: { id: number; index: number; startX: number; moved: boolean } | null = null;
let ignoreTapUntil = 0;

const inset = 4;
const slotWidth = computed(() => (dockWidth.value - 2 * inset) / tabs.length);
const highlightedIndex = computed(() =>
  dragged.value === null ? props.activeIndex : Math.round(dragged.value / slotWidth.value),
);
const pillTransform = computed(() => {
  const x = dragged.value ?? slotWidth.value * props.activeIndex;
  return `translateX(${x}px)`;
});

interface DockPoint {
  identifier: number;
  clientX?: number;
  pageX?: number;
}

interface DockTouch {
  touches: ArrayLike<DockPoint>;
  changedTouches: ArrayLike<DockPoint>;
}

function measure() {
  if (!instance?.proxy) return;
  uni.createSelectorQuery()
    .in(instance.proxy)
    .select('.mp-dock')
    .boundingClientRect(rect => {
      if (rect && !Array.isArray(rect) && rect.width) dockWidth.value = rect.width;
    })
    .exec();
}

onMounted(() => {
  measure();
  uni.onWindowResize(measure);
});
onBeforeUnmount(() => uni.offWindowResize(measure));

function begin(index: number, event: DockTouch) {
  if (gesture) return;
  const point = event.changedTouches[0] ?? event.touches[0];
  const x = point?.clientX ?? point?.pageX;
  if (x === undefined) return;
  ignoreTapUntil = 0;
  gesture = { id: point.identifier, index, startX: x, moved: false };
  if (index === props.activeIndex) dragged.value = index * slotWidth.value;
}

function changedPoint(event: DockTouch) {
  if (!gesture) return;
  const id = gesture.id;
  return Array.from(event.changedTouches).find(point => point.identifier === id);
}

function updateDrag(point: DockPoint) {
  const x = point.clientX ?? point.pageX;
  if (!gesture || x === undefined) return;
  const distance = x - gesture.startX;
  if (!gesture.moved && Math.abs(distance) <= 5) return;

  gesture.moved = true;
  const slot = slotWidth.value;
  const next = gesture.index * slot + distance;
  dragged.value = Math.max(0, Math.min((tabs.length - 1) * slot, next));
}

function move(event: DockTouch) {
  const point = changedPoint(event);
  if (point) updateDrag(point);
}

function end(event: DockTouch) {
  const point = changedPoint(event);
  if (!gesture || !point) return;
  updateDrag(point);
  if (gesture.moved) {
    const next = highlightedIndex.value;
    ignoreTapUntil = Date.now() + 120;
    if (next !== props.activeIndex) emit('change', next);
  }
  dragged.value = null;
  gesture = null;
}

function cancel(event: DockTouch) {
  if (!changedPoint(event)) return;
  ignoreTapUntil = 0;
  dragged.value = null;
  gesture = null;
}

function requestTab(index: number) {
  if (Date.now() >= ignoreTapUntil && index !== props.activeIndex) emit('change', index);
  ignoreTapUntil = 0;
}

function iconSource(icon: string, index: number) {
  const suffix = index === highlightedIndex.value ? '-blue' : props.dark ? '-light' : '';
  return `/static/showcase/icons/${icon}${suffix}.png`;
}
</script>

<template>
  <view
    class="mp-dock"
    :class="dark ? 'mp-dock--dark' : ''"
    aria-role="tablist"
    aria-label="App navigation"
    @touchmove.stop.prevent="move"
    @touchend="end"
    @touchcancel="cancel"
  >
    <view
      class="mp-dock__pill"
      :class="dragged !== null ? 'mp-dock__pill--lifted' : ''"
      :style="{ transform: pillTransform }"
      aria-hidden="true"
    />
    <button
      v-for="(tab, index) in tabs"
      :key="tab.label"
      class="mp-dock__tab"
      :class="index === highlightedIndex ? 'mp-dock__tab--selected' : ''"
      aria-role="tab"
      :aria-selected="index === activeIndex"
      :aria-label="tab.label"
      hover-class="none"
      @touchstart="begin(index, $event)"
      @tap="requestTab(index)"
    >
      <image class="mp-dock__icon" :src="iconSource(tab.icon, index)" mode="aspectFit" aria-hidden="true" />
      <text class="mp-dock__label">{{ tab.label }}</text>
    </button>
  </view>
</template>

<style scoped>
.mp-dock {
  position: relative;
  box-sizing: border-box;
  display: flex;
  width: 100%;
  max-width: 258px;
  height: 68px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.66);
  color: rgba(0, 0, 0, 0.88);
  -webkit-backdrop-filter: blur(6px) saturate(1.9);
  backdrop-filter: blur(6px) saturate(1.9);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06), 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
  touch-action: none;
}

.mp-dock--dark {
  background: rgba(44, 44, 48, 0.72);
  color: rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09), 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
}

.mp-dock__pill {
  position: absolute;
  top: 4px;
  left: 4px;
  width: calc((100% - 8px) / 3);
  height: 60px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.07);
  transition: transform 300ms cubic-bezier(0.23, 1.25, 0.4, 1), background-color 180ms ease, box-shadow 180ms ease;
  pointer-events: none;
}

.mp-dock--dark .mp-dock__pill {
  background: rgba(0, 0, 0, 0.36);
}

.mp-dock__pill--lifted {
  top: 0;
  left: -2px;
  width: calc((100% - 8px) / 3 + 12px);
  height: 68px;
  background: rgba(255, 255, 255, 0.42);
  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.7);
  transition: background-color 180ms ease, box-shadow 180ms ease;
}

.mp-dock--dark .mp-dock__pill--lifted {
  background: rgba(255, 255, 255, 0.13);
  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

.mp-dock__tab {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  height: 60px;
  min-width: 0;
  padding: 0 0 3px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  overflow: visible;
  background: transparent;
  color: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.1;
  touch-action: none;
}

.mp-dock__tab::after {
  border: 0;
}

.mp-dock__tab--selected {
  color: #0066cc;
}

.mp-dock--dark .mp-dock__tab--selected {
  color: #0088ff;
}

.mp-dock__icon {
  display: block;
  width: 26px;
  height: 26px;
}
</style>
