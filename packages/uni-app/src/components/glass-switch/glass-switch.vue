<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { createOwnedTouch, rubberband, type NativeTouchEvent, type TouchSample } from '../../platform/mini-program/touch-track';

defineOptions({ options: { virtualHost: true } });

const props = defineProps({
  checked: { type: Boolean, default: undefined },
  defaultChecked: Boolean,
  disabled: Boolean,
  tint: String,
  intensity: Number,
  dark: Boolean,
  className: String,
  ariaLabel: { type: String, default: 'Switch' },
});
const emit = defineEmits<{
  'update:checked': [checked: boolean];
  change: [checked: boolean];
}>();

const thumbTravel = 22;
const local = ref(props.defaultChecked);
const checked = computed(() => props.checked ?? local.value);
const raised = ref(false);
const dragging = ref(false);
const preview = ref<number>();
const visualOn = ref<boolean>();
const touch = createOwnedTouch();
const thumbStyle = computed(() => ({
  transform: `translateX(${(preview.value ?? Number(checked.value)) * thumbTravel}px) scale(${raised.value ? 1.2 : 1})`,
}));
const fillStyle = computed(() => ({
  opacity: Number(visualOn.value ?? checked.value),
  backgroundColor: props.tint || (props.dark ? '#30d158' : '#34c759'),
}));

let from = 0;
let pressedAt = 0;
let suppressedUntil = 0;
let dropTimer: ReturnType<typeof setTimeout> | undefined;

function setChecked(next: boolean) {
  if (props.disabled || next === checked.value) return;
  if (props.checked === undefined) local.value = next;
  emit('update:checked', next);
  emit('change', next);
}

function target(ratio: number) {
  return from ? ratio > 0.3 : ratio > 0.7;
}

function drop(delay = 0) {
  clearTimeout(dropTimer);
  if (delay > 0) dropTimer = setTimeout(() => { raised.value = false; }, delay);
  else raised.value = false;
}

function begin(event: NativeTouchEvent) {
  if (props.disabled || !touch.start(event)) return;
  clearTimeout(dropTimer);
  from = Number(checked.value);
  pressedAt = Date.now();
  suppressedUntil = 0;
  raised.value = true;
}

function update(point: TouchSample) {
  if (props.disabled) return;
  if (!dragging.value && (Math.abs(point.dx) < 3 || Math.abs(point.dx) < Math.abs(point.dy))) return;
  dragging.value = true;
  const raw = from + point.dx / thumbTravel;
  preview.value = raw < 0 ? rubberband(raw * thumbTravel, 8) / thumbTravel
    : raw > 1 ? 1 + rubberband((raw - 1) * thumbTravel, 8) / thumbTravel : raw;
  visualOn.value = target(raw);
}

function move(event: NativeTouchEvent) {
  const point = touch.move(event);
  if (point) update(point);
}

function clear() {
  dragging.value = false;
  preview.value = undefined;
  visualOn.value = undefined;
  suppressedUntil = Date.now() + 300;
}

function end(event: NativeTouchEvent) {
  const result = touch.end(event);
  if (!result) return;
  const point = result.sample;
  if (point) update(point);
  const dragged = dragging.value;
  const vertical = point && Math.abs(point.dy) > 10 && Math.abs(point.dy) > Math.abs(point.dx);
  if (point && (dragged || !vertical)) setChecked(dragged ? !!visualOn.value : !checked.value);
  clear();
  drop(point && !dragged && !vertical ? Math.max(0, 200 - (Date.now() - pressedAt)) : 0);
}

function cancel(event?: NativeTouchEvent) {
  if (touch.cancel(event)) {
    clear();
    drop();
  }
}

function tap() {
  if (props.disabled || touch.active || Date.now() < suppressedUntil) return;
  raised.value = true;
  setChecked(!checked.value);
  drop(200);
}

watch(() => props.disabled, disabled => {
  if (disabled) {
    cancel();
    drop();
  }
});
onBeforeUnmount(() => clearTimeout(dropTimer));
</script>

<template>
  <button
    class="mp-glass-switch"
    :class="[className, {
      'mp-glass-switch--dark': dark,
      'mp-glass-switch--disabled': disabled,
      'mp-glass-switch--dragging': dragging,
      'mp-glass-switch--raised': raised,
    }]"
    :disabled="disabled"
    aria-role="switch"
    :aria-checked="checked"
    :aria-label="ariaLabel"
    hover-class="none"
    @touchstart="begin"
    @touchmove.stop.prevent="move"
    @touchend="end"
    @touchcancel="cancel"
    @tap="tap"
  >
    <view class="mp-glass-switch__track" aria-hidden="true">
      <view class="mp-glass-switch__fill" :style="fillStyle" />
      <view class="mp-glass-switch__thumb" :style="thumbStyle" />
    </view>
  </button>
</template>

<style scoped>
.mp-glass-switch {
  box-sizing: border-box;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  overflow: visible;
  line-height: 1;
  touch-action: none;
}

.mp-glass-switch::after { border: 0; }
.mp-glass-switch--disabled { opacity: 0.45; background: transparent; }

.mp-glass-switch__track {
  position: relative;
  width: 64px;
  height: 28px;
  border-radius: 999px;
  background: rgba(118, 118, 128, 0.2);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.035);
}

.mp-glass-switch--dark .mp-glass-switch__track { background: rgba(118, 118, 128, 0.42); }

.mp-glass-switch__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  transition: opacity 220ms ease-out;
}

.mp-glass-switch__thumb {
  position: absolute;
  left: 2px;
  top: 2px;
  width: 38px;
  height: 24px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: inset 0 1px 1px #fff, inset 0 0 0 0.5px rgba(255, 255, 255, 0.9), 0 1px 3px rgba(0, 0, 0, 0.16);
  transition: transform 320ms cubic-bezier(0.24, 1.24, 0.42, 1), background-color 160ms ease;
}

.mp-glass-switch--raised .mp-glass-switch__thumb {
  background: rgba(255, 255, 255, 0.52);
  -webkit-backdrop-filter: blur(3px) saturate(1.35);
  backdrop-filter: blur(3px) saturate(1.35);
}

.mp-glass-switch--dragging .mp-glass-switch__thumb { transition: background-color 160ms ease; }

@media (prefers-reduced-motion: reduce) {
  .mp-glass-switch__fill, .mp-glass-switch__thumb { transition: none; }
}
</style>
