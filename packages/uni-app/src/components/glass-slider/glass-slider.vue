<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { clamp, createOwnedTouch, rubberband, useTrackBounds, type NativeTouchEvent, type TouchSample } from '../../platform/mini-program/touch-track';

defineOptions({ options: { virtualHost: true } });

const props = withDefaults(defineProps<{
  value?: number;
  min?: number;
  max?: number;
  step?: number | string;
  intensity?: number;
  tint?: string;
  label?: string;
  icon?: string;
  showThumb?: boolean;
  disabled?: boolean;
  dark?: boolean;
  className?: string;
  ariaLabel?: string;
  shimmer?: boolean;
  thickness?: number;
}>(), { value: 0, min: 0, max: 100, step: 'any', showThumb: true });
const emit = defineEmits<{
  'update:value': [value: number];
  change: [value: number];
}>();

const thumbInset = 19;
const touch = createOwnedTouch();
const { bounds, measure, measurementClass } = useTrackBounds('mp-glass-slider');
const min = computed(() => Number.isFinite(props.min) ? props.min : 0);
const max = computed(() => Number.isFinite(props.max) ? Math.max(min.value, props.max) : min.value);
const span = computed(() => max.value - min.value);
const committed = computed(() => Number.isFinite(props.value) ? clamp(props.value, min.value, max.value) : min.value);
const visual = ref<number>();
const overflow = ref(0);
const held = ref(false);
const visible = computed(() => visual.value ?? committed.value);
const progress = computed(() => span.value > 0 ? (visible.value - min.value) / span.value : 0);
const fillStyle = computed(() => ({ width: `${progress.value * 100}%`, backgroundColor: props.tint }));
const thumbPositionStyle = computed(() => ({
  left: `${progress.value * 100}%`,
  transform: `translateX(${overflow.value - thumbInset}px) scale(${held.value ? 1.16 : 1})`,
}));

let startValue = 0;
let travel = 0;
let lastEmitted = 0;
let moved = false;

function measureTravel() {
  const width = bounds.value?.width ?? 0;
  return width ? Math.max(1, width - (props.showThumb ? 2 * thumbInset : 0)) : 0;
}

function begin(event: NativeTouchEvent) {
  if (props.disabled || span.value <= 0 || !touch.start(event)) return;
  measure();
  startValue = committed.value;
  lastEmitted = startValue;
  held.value = true;
}

function update(point: TouchSample) {
  if (props.disabled) return;
  if (!moved && (Math.abs(point.dx) < 1 || Math.abs(point.dx) < Math.abs(point.dy))) return;
  if (!moved) travel = measureTravel();
  if (!travel || span.value <= 0) return;
  moved = true;
  const raw = startValue + point.dx / travel * span.value;
  const limited = clamp(raw, min.value, max.value);
  overflow.value = rubberband((raw - limited) * travel / span.value, 10);
  const inc = Number(props.step);
  const next = Number.isFinite(inc) && inc > 0
    ? clamp(Number((min.value + Math.round((limited - min.value) / inc) * inc).toFixed(10)), min.value, max.value)
    : limited;
  visual.value = next;
  if (next === lastEmitted) return;
  lastEmitted = next;
  emit('update:value', next);
  emit('change', next);
}

function move(event: NativeTouchEvent) {
  const point = touch.move(event);
  if (point) update(point);
}

function clear() {
  visual.value = undefined;
  overflow.value = 0;
  held.value = false;
  moved = false;
}

function end(event: NativeTouchEvent) {
  const result = touch.end(event);
  if (!result) return;
  if (result.sample) update(result.sample);
  clear();
}

function cancel(event?: NativeTouchEvent) {
  if (touch.cancel(event)) clear();
}

watch([() => props.disabled, min, max, () => props.step, () => props.showThumb], () => {
  cancel();
  measure();
}, { flush: 'post' });
</script>

<template>
  <view
    class="mp-glass-slider"
    :class="[className, measurementClass, {
      'mp-glass-slider--block': !showThumb,
      'mp-glass-slider--dark': dark,
      'mp-glass-slider--disabled': disabled,
      'mp-glass-slider--held': held,
    }]"
    aria-role="slider"
    :aria-label="ariaLabel || label || 'Value'"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-valuenow="visible"
    :aria-disabled="disabled"
    @touchstart="begin"
    @touchmove.stop.prevent="move"
    @touchend="end"
    @touchcancel="cancel"
  >
    <view v-if="showThumb" class="mp-glass-slider__track" aria-hidden="true">
      <view class="mp-glass-slider__rail">
        <view class="mp-glass-slider__fill" :style="fillStyle" />
      </view>
      <view class="mp-glass-slider__thumb" :style="thumbPositionStyle" />
    </view>
    <view v-else class="mp-glass-slider__block" aria-hidden="true">
      <view class="mp-glass-slider__block-fill" :style="fillStyle" />
      <view class="mp-glass-slider__readout">
        <slot name="icon">
          <image v-if="icon" class="mp-glass-slider__icon" :src="icon" mode="aspectFit" />
        </slot>
        <text v-if="label" class="mp-glass-slider__label">{{ label }}</text>
        <text class="mp-glass-slider__value">{{ Math.round(visible) }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.mp-glass-slider {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 44px;
  color: #1c1c1e;
  touch-action: none;
}

.mp-glass-slider--dark { color: #f5f5f7; }
.mp-glass-slider--disabled { opacity: 0.45; }
.mp-glass-slider--block { height: 52px; }

.mp-glass-slider__track {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
  margin: 0 19px;
}

.mp-glass-slider__rail {
  position: absolute;
  top: 19px;
  right: 0;
  left: 0;
  height: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(120, 120, 132, 0.24);
}

.mp-glass-slider--dark .mp-glass-slider__rail { background: rgba(160, 160, 168, 0.35); }
.mp-glass-slider__fill { height: 100%; border-radius: inherit; background: #007aff; }
.mp-glass-slider--dark .mp-glass-slider__fill { background: #0a84ff; }

.mp-glass-slider__thumb {
  position: absolute;
  top: 10px;
  width: 38px;
  height: 24px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: inset 0 1px 1px #fff, inset 0 0 0 0.5px rgba(255, 255, 255, 0.9), 0 1px 4px rgba(0, 0, 0, 0.16);
  transition: transform 300ms cubic-bezier(0.23, 1.25, 0.4, 1), left 250ms ease-out, background-color 160ms ease;
}

.mp-glass-slider--held .mp-glass-slider__thumb {
  background: rgba(255, 255, 255, 0.52);
  -webkit-backdrop-filter: blur(3px) saturate(1.35);
  backdrop-filter: blur(3px) saturate(1.35);
  transition: background-color 160ms ease;
}

.mp-glass-slider__block {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.38);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.52), 0 4px 12px rgba(0, 0, 0, 0.12);
  -webkit-backdrop-filter: blur(8px) saturate(1.45);
  backdrop-filter: blur(8px) saturate(1.45);
}

.mp-glass-slider--dark .mp-glass-slider__block { background: rgba(74, 74, 78, 0.75); }

.mp-glass-slider__block-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background: rgba(255, 255, 255, 0.8);
}

.mp-glass-slider--dark .mp-glass-slider__block-fill { background: rgba(190, 190, 196, 0.32); }

.mp-glass-slider__readout {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 500;
}

.mp-glass-slider__icon { display: block; flex: none; width: 18px; height: 18px; }
.mp-glass-slider__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mp-glass-slider__value { flex: none; margin-left: auto; font-variant-numeric: tabular-nums; }

@media (prefers-reduced-motion: reduce) {
  .mp-glass-slider__thumb { transition: none; }
}
</style>
