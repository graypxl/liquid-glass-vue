<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { clamp, createOwnedTouch, rubberband, useTrackBounds, type NativeTouchEvent, type TouchSample } from './touch-track';

defineOptions({ options: { virtualHost: true } });

interface TrackItem {
  label: string;
  icon?: string;
  activeIcon?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<{
  items: readonly TrackItem[];
  index: number;
  variant: 'nav' | 'segmented';
  size?: 'sm' | 'md';
  showLabels?: boolean;
  dark?: boolean;
  disabled?: boolean;
  tint?: string;
  ariaLabel?: string;
  className?: string;
  hasIconSlot?: boolean;
}>(), { size: 'md', showLabels: true });

const emit = defineEmits<{ select: [index: number] }>();
const { bounds, measure, measurementClass } = useTrackBounds('mp-lens-track');
const touch = createOwnedTouch();
const preview = ref<number>();
const position = ref<number>();
const dragging = ref(false);
const inset = 4;
const count = computed(() => props.items.length);
const selected = computed(() => Number.isFinite(props.index)
  ? clamp(Math.trunc(props.index), 0, Math.max(0, count.value - 1))
  : 0);
const visual = computed(() => preview.value ?? selected.value);
const hasIcons = computed(() => props.hasIconSlot || props.items.some(item => item.icon || item.activeIcon));
const pillStyle = computed(() => {
  const segments = Math.max(1, count.value);
  const offset = position.value === undefined ? `${visual.value * 100}%` : `${position.value}px`;
  const lift = preview.value !== undefined;
  return {
    width: `calc(${100 / segments}% - ${inset * 2 / segments}px)`,
    transform: `translateX(${offset}) scale(${lift ? 1.09 : 1}, ${lift ? 1.18 : 1})`,
  };
});

let anchor = 0;
let slot = 0;
let suppressedUntil = 0;

function select(index: number) {
  if (!props.disabled && index !== selected.value && props.items[index] && !props.items[index].disabled) {
    emit('select', index);
  }
}

function begin(index: number, event: NativeTouchEvent) {
  if (props.disabled || props.items[index]?.disabled || !touch.start(event)) return;
  suppressedUntil = 0;
  anchor = index;
  measure();
  preview.value = index;
}

function beginOnTrack(event: NativeTouchEvent) {
  const rect = bounds.value;
  if (touch.active || rect?.left === undefined || !count.value) return;
  const finger = event.changedTouches?.[0] ?? event.touches?.[0];
  const x = finger?.clientX ?? finger?.pageX;
  const travel = rect.width - inset * 2;
  if (x === undefined || !Number.isFinite(x) || travel <= 0) return;
  const offset = x - rect.left - inset;
  if (offset >= 0 && offset <= travel) {
    begin(clamp(Math.floor(offset / (travel / count.value)), 0, count.value - 1), event);
  }
}

function nearest(index: number) {
  if (!props.items[index]?.disabled) return index;
  for (let distance = 1; distance < count.value; distance++) {
    const left = props.items[index - distance];
    if (left && !left.disabled) return index - distance;
    const right = props.items[index + distance];
    if (right && !right.disabled) return index + distance;
  }
  return selected.value;
}

function update(point: TouchSample) {
  if (props.disabled) return;
  if (!dragging.value && (Math.abs(point.dx) <= 5 || Math.abs(point.dx) < Math.abs(point.dy))) return;
  if (!dragging.value) slot = Math.max(0, (bounds.value?.width ?? 0) - inset * 2) / Math.max(1, count.value);
  if (!slot) return;
  dragging.value = true;
  const requested = anchor * slot + point.dx;
  const end = (count.value - 1) * slot;
  const reach = Math.min(14, slot * 0.12);
  position.value = requested < 0 ? rubberband(requested, reach)
    : requested > end ? end + rubberband(requested - end, reach) : requested;
  preview.value = nearest(clamp(Math.round(requested / slot), 0, count.value - 1));
}

function move(event: NativeTouchEvent) {
  const point = touch.move(event);
  if (point) update(point);
}

function clear() {
  position.value = undefined;
  preview.value = undefined;
  dragging.value = false;
  suppressedUntil = Date.now() + 300;
}

function end(event: NativeTouchEvent) {
  const result = touch.end(event);
  if (!result) return;
  const point = result.sample;
  if (point) update(point);
  const settledTap = point && Math.abs(point.dx) <= 10 && Math.abs(point.dy) <= 10;
  const destination = preview.value ?? anchor;
  if (point && (dragging.value || settledTap)) select(destination);
  clear();
}

function cancel(event: NativeTouchEvent) {
  if (touch.cancel(event)) clear();
}

function tap(index: number) {
  if (preview.value === undefined && Date.now() >= suppressedUntil) select(index);
}

watch([() => props.disabled, () => props.items, () => props.size], () => {
  if (touch.cancel()) clear();
  measure();
}, { deep: true, flush: 'post' });
</script>

<template>
  <view
    v-if="items.length"
    class="mp-lens-track"
    :class="[className, measurementClass, 'mp-lens-track--' + variant, {
      'mp-lens-track--small': size === 'sm',
      'mp-lens-track--dark': dark,
      'mp-lens-track--disabled': disabled,
      'mp-lens-track--dragging': dragging,
      'mp-lens-track--raised': preview !== undefined,
      'mp-lens-track--text-only': !hasIcons,
    }]"
    :style="tint ? { '--mp-track-accent': tint } : undefined"
    aria-role="tablist"
    :aria-label="ariaLabel"
    @touchstart="beginOnTrack"
    @touchmove.stop.prevent="move"
    @touchend="end"
    @touchcancel="cancel"
  >
    <view class="mp-lens-track__pill" :style="pillStyle" aria-hidden="true" />
    <button
      v-for="(item, itemIndex) in items"
      :key="itemIndex"
      class="mp-lens-track__item"
      :class="{
        'mp-lens-track__item--active': visual === itemIndex,
        'mp-lens-track__item--disabled': disabled || item.disabled,
      }"
      :disabled="disabled || item.disabled"
      aria-role="tab"
      :aria-label="item.label"
      :aria-selected="selected === itemIndex"
      hover-class="none"
      @touchstart="begin(itemIndex, $event)"
      @tap="tap(itemIndex)"
    >
      <view v-if="hasIconSlot || item.icon || item.activeIcon" class="mp-lens-track__icon" aria-hidden="true">
        <slot name="icon" :item="item" :index="itemIndex" :active="visual === itemIndex" />
      </view>
      <text v-if="showLabels || !hasIcons" class="mp-lens-track__label">{{ item.label }}</text>
    </button>
  </view>
</template>

<style scoped>
.mp-lens-track {
  --mp-track-accent: #007aff;
  position: relative;
  box-sizing: border-box;
  display: flex;
  width: 100%;
  min-width: 0;
  padding: 4px;
  border-radius: 999px;
  color: #1c1c1e;
  background: rgba(255, 255, 255, 0.68);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.55), 0 6px 18px rgba(0, 0, 0, 0.1);
  -webkit-backdrop-filter: blur(8px) saturate(1.6);
  backdrop-filter: blur(8px) saturate(1.6);
  touch-action: none;
}

.mp-lens-track--dark {
  --mp-track-accent: #0a84ff;
  color: #f5f5f7;
  background: rgba(44, 44, 48, 0.75);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 6px 18px rgba(0, 0, 0, 0.3);
}

.mp-lens-track__pill {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  border-radius: 999px;
  pointer-events: none;
  background: rgba(118, 118, 128, 0.12);
  transition: transform 300ms cubic-bezier(0.23, 1.25, 0.4, 1), background-color 170ms ease, box-shadow 170ms ease;
}

.mp-lens-track--dark .mp-lens-track__pill {
  background: rgba(255, 255, 255, 0.12);
}

.mp-lens-track--raised .mp-lens-track__pill {
  background: rgba(255, 255, 255, 0.35);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.59), 0 5px 12px rgba(0, 0, 0, 0.11);
}

.mp-lens-track--dark.mp-lens-track--raised .mp-lens-track__pill {
  background: rgba(235, 235, 245, 0.17);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.36), inset 0 0 0 1px rgba(255, 255, 255, 0.22), 0 5px 12px rgba(0, 0, 0, 0.28);
}

.mp-lens-track--dragging .mp-lens-track__pill {
  transition: background-color 170ms ease, box-shadow 170ms ease;
}

.mp-lens-track__item {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  height: 60px;
  margin: 0;
  padding: 0 4px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

.mp-lens-track__item::after { border: 0; }
.mp-lens-track__item--disabled { background: transparent; color: inherit; opacity: 0.43; }
.mp-lens-track--nav .mp-lens-track__item--active { color: var(--mp-track-accent); }
.mp-lens-track__label { min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp-lens-track__icon { display: block; width: 24px; height: 24px; }
.mp-lens-track--nav.mp-lens-track--text-only .mp-lens-track__item { height: 44px; font-size: 14px; }

.mp-lens-track--segmented .mp-lens-track__item {
  flex-direction: row;
  height: 36px;
  gap: 6px;
  font-size: 14px;
}

.mp-lens-track--segmented .mp-lens-track__icon { width: 16px; height: 16px; }
.mp-lens-track--small .mp-lens-track__item { height: 28px; font-size: 12px; }
.mp-lens-track--disabled { opacity: 0.65; }

@media (prefers-reduced-motion: reduce) {
  .mp-lens-track__pill { transition: none; }
}
</style>
