<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useNativeSelector } from '../../platform/mini-program/selector';

defineOptions({ options: { virtualHost: true } });

type Detent = 'medium' | 'large';
type TouchPoint = { identifier: number; clientY?: number; pageY?: number };
type TouchInput = { changedTouches?: ArrayLike<TouchPoint>; touches?: ArrayLike<TouchPoint> };

const props = withDefaults(defineProps<{
  open: boolean;
  intensity?: number;
  tint?: string;
  detents?: readonly Detent[];
  ariaLabel?: string;
  children?: string;
  dark?: boolean;
}>(), { intensity: 5, ariaLabel: 'Sheet' });

const emit = defineEmits<{
  close: [];
  'update:open': [open: boolean];
}>();

const { measurementClass, measure: measureContent } = useNativeSelector('lg-mp-sheet-content');
const handleHeight = 28;
const edge = 14;
const transitionDuration = 280;
const viewport = ref({ height: 600, topGap: edge, safeBottom: 0 });
const rendered = ref(false);
const shown = ref(false);
const contentHeight = ref(240);
const activeDetent = ref<Detent>();
const dragHeight = ref<number>();
const detents = computed(() => (['medium', 'large'] as const).filter(detent => props.detents?.includes(detent)));
const maxHeight = computed(() => Math.max(0, viewport.value.height - viewport.value.topGap));
const chrome = computed(() => handleHeight + viewport.value.safeBottom);
const fitHeight = computed(() => clamp(chrome.value + contentHeight.value, Math.min(chrome.value, maxHeight.value), maxHeight.value));
const surfaceHeight = computed(() => dragHeight.value ?? heightAt(activeDetent.value));
const bodyHeight = computed(() => Math.max(0, surfaceHeight.value - chrome.value));
const style = computed(() => ({
  height: `${surfaceHeight.value}px`,
  paddingBottom: `${viewport.value.safeBottom}px`,
  backgroundImage: props.tint ? `linear-gradient(${props.tint}, ${props.tint})` : undefined,
  '--lg-mp-sheet-blur': `${14 + clamp(Number.isFinite(props.intensity) ? props.intensity : 5, 1, 10)}px`,
}));

interface Gesture {
  id: number;
  start: number;
  height: number;
  last: number;
  at: number;
  speed: number;
}

let gesture: Gesture | undefined;
let animation: ReturnType<typeof setTimeout> | undefined;
let revision = 0;
let measureRevision = 0;
let dismissing = false;
let disposed = false;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function heightAt(detent?: Detent) {
  if (detent === 'large') return maxHeight.value;
  if (detent === 'medium') return clamp(Math.round(viewport.value.height / 2), Math.min(chrome.value, maxHeight.value), maxHeight.value);
  return fitHeight.value;
}

function refresh() {
  const info = typeof uni.getWindowInfo === 'function' ? uni.getWindowInfo() : uni.getSystemInfoSync();
  const height = Math.max(1, info.windowHeight);
  // The safe area uses screen coordinates, while the sheet is fixed to the page window.
  let safeTop = info.safeArea?.top ?? info.safeAreaInsets?.top ?? info.statusBarHeight ?? 0;
  let windowTop = 'screenTop' in info ? info.screenTop ?? 0 : 0;
  // #ifdef MP-ALIPAY
  // Transparent navigation can keep the reported bar offset even when the page fills the screen.
  if (Number.isFinite(info.screenHeight)) windowTop = clamp(windowTop, 0, Math.max(0, info.screenHeight - height));
  // The system capsule sits below the safe area's status-bar edge.
  const capsule = uni.getMenuButtonBoundingClientRect?.();
  if (capsule && capsule.left > 0 && capsule.right > capsule.left && capsule.right <= info.screenWidth
    && capsule.top >= 0 && capsule.bottom > capsule.top && capsule.bottom <= info.screenHeight) {
    safeTop = Math.max(safeTop, capsule.bottom);
  }
  // #endif
  const topGap = clamp(Math.max(edge, safeTop - windowTop + 8), 0, Math.max(0, height - handleHeight));
  viewport.value = {
    height,
    topGap,
    safeBottom: clamp(info.safeAreaInsets?.bottom ?? 0, 0, Math.max(0, height - handleHeight - topGap)),
  };
  refreshContent();
}

function refreshContent() {
  const version = ++measureRevision;
  if (disposed || !rendered.value || detents.value.length) return;
  void nextTick(() => {
    if (disposed || version !== measureRevision || !rendered.value) return;
    measureContent(rect => {
      if (disposed || version !== measureRevision || !rendered.value || !rect) return;
      if (rect.height !== undefined && rect.height > 0) contentHeight.value = Math.ceil(rect.height);
    });
  });
}

function beginOpen() {
  const version = ++revision;
  clearTimeout(animation);
  resetGesture();
  if (!rendered.value) activeDetent.value = detents.value[0];
  rendered.value = true;
  refresh();
  void nextTick(() => {
    if (disposed || version !== revision || !props.open) return;
    animation = setTimeout(() => {
      if (version === revision && props.open && !disposed) shown.value = true;
    }, 24);
  });
}

function beginClose() {
  const version = ++revision;
  clearTimeout(animation);
  gesture = undefined;
  shown.value = false;
  if (!rendered.value) return;
  animation = setTimeout(() => {
    if (version === revision && !props.open) {
      rendered.value = false;
      dragHeight.value = undefined;
    }
  }, transitionDuration);
}

function requestClose() {
  if (!props.open || !shown.value || dismissing) return;
  dismissing = true;
  emit('update:open', false);
  emit('close');
  void nextTick(() => {
    dismissing = false;
    if (!disposed && props.open) resetGesture();
  });
}

function touchY(point?: TouchPoint) {
  const y = point?.clientY ?? point?.pageY;
  return y !== undefined && Number.isFinite(y) ? y : undefined;
}

function touchStart(event: TouchInput) {
  if (!shown.value || !props.open || gesture) return;
  const finger = event.changedTouches?.[0] ?? event.touches?.[0];
  const y = touchY(finger);
  if (!finger || y === undefined) return;
  gesture = { id: finger.identifier, start: y, height: surfaceHeight.value, last: y, at: Date.now(), speed: 0 };
}

function activeTouch(event: TouchInput, allowCurrent = false) {
  if (!gesture) return;
  const id = gesture.id;
  return Array.from(event.changedTouches ?? []).find(point => point.identifier === id)
    ?? (allowCurrent ? Array.from(event.touches ?? []).find(point => point.identifier === id) : undefined);
}

function trackGesture(y: number, now: number) {
  if (!gesture) return;
  const offset = y - gesture.start;
  if (dragHeight.value === undefined && Math.abs(offset) <= 4) return;
  const duration = now - gesture.at;
  if (duration > 0 && y !== gesture.last) gesture.speed = clamp((y - gesture.last) / duration, -2, 2);
  if (y !== gesture.last) {
    gesture.last = y;
    gesture.at = now;
  }
  dragHeight.value = clamp(gesture.height - offset, 0, maxHeight.value);
}

function touchMove(event: TouchInput) {
  const y = touchY(activeTouch(event, true));
  if (y !== undefined) trackGesture(y, Date.now());
}

function touchEnd(event: TouchInput) {
  if (!gesture) return;
  const point = activeTouch(event);
  if (!point) {
    if (!Array.from(event.touches ?? []).some(finger => finger.identifier === gesture?.id)) resetGesture();
    return;
  }
  const y = touchY(point) ?? gesture.last;
  const now = Date.now();
  trackGesture(y, now);
  const offset = y - gesture.start;
  const speed = now - gesture.at < 90 ? gesture.speed : 0;
  const current = dragHeight.value;
  gesture = undefined;
  if (current === undefined) return;

  const lower = heightAt(detents.value[0]);
  const projected = current - speed * 100;
  if (offset > 12 && projected < lower - Math.min(96, lower * .3)) {
    requestClose();
    return;
  }
  dragHeight.value = undefined;
  if (detents.value.length === 2) {
    activeDetent.value = projected >= (heightAt('medium') + heightAt('large')) / 2 ? 'large' : 'medium';
  }
}

function resetGesture() {
  gesture = undefined;
  dragHeight.value = undefined;
}

watch(() => props.open, next => { if (next) beginOpen(); else beginClose(); });
watch(detents, next => {
  if (!activeDetent.value || !next.includes(activeDetent.value)) activeDetent.value = next[0];
  refreshContent();
});
watch(() => props.children, refreshContent, { flush: 'post' });

function resize() {
  resetGesture();
  if (rendered.value) refresh();
}

onMounted(() => {
  if (props.open) beginOpen();
  uni.onWindowResize?.(resize);
});
onBeforeUnmount(() => {
  disposed = true;
  clearTimeout(animation);
  uni.offWindowResize?.(resize);
});

defineExpose({ close: requestClose, refresh });
</script>

<template>
  <view v-if="rendered" class="lg-mp-sheet-layer" :class="{ 'lg-mp-sheet-layer--visible': shown, 'lg-mp-sheet-layer--dark': dark }" :aria-hidden="!shown">
    <view class="lg-mp-sheet__scrim" aria-hidden="true" @tap.stop="requestClose" @touchmove.stop.prevent />
    <view class="lg-mp-sheet" :class="{ 'lg-mp-sheet--dragging': shown && dragHeight !== undefined }" :style="style"
      aria-role="dialog" aria-modal="true" :aria-label="ariaLabel">
      <view class="lg-mp-sheet__handle" aria-hidden="true" @touchstart.stop="touchStart" @touchmove.stop.prevent="touchMove"
        @touchend.stop="touchEnd" @touchcancel.stop="resetGesture">
        <view class="lg-mp-sheet__grabber" />
      </view>
      <scroll-view class="lg-mp-sheet__scroll" :style="{ height: bodyHeight + 'px' }" scroll-y :show-scrollbar="false">
        <view class="lg-mp-sheet__content" :class="measurementClass"><slot><text v-if="children">{{ children }}</text></slot></view>
      </scroll-view>
    </view>
  </view>
</template>

<style scoped>
.lg-mp-sheet-layer { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 1050; overflow: hidden; color: #1d1d1f; }
.lg-mp-sheet-layer--dark { color: #f5f5f7; }
.lg-mp-sheet__scrim { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: rgba(0, 0, 0, .34); opacity: 0; transition: opacity 240ms ease; }
.lg-mp-sheet-layer--visible .lg-mp-sheet__scrim { opacity: 1; }
.lg-mp-sheet {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  max-width: 680px;
  margin: 0 auto;
  border-radius: 28px 28px 0 0;
  overflow: hidden;
  background-color: rgba(255, 255, 255, .92);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .65), 0 -10px 36px rgba(0, 0, 0, .19);
  -webkit-backdrop-filter: blur(var(--lg-mp-sheet-blur)) saturate(1.5);
  backdrop-filter: blur(var(--lg-mp-sheet-blur)) saturate(1.5);
  transform: translateY(100%);
  transition: transform 280ms cubic-bezier(.22, 1, .36, 1), height 280ms cubic-bezier(.22, 1, .36, 1);
}
.lg-mp-sheet-layer--dark .lg-mp-sheet { background-color: rgba(31, 31, 34, .94); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .2), 0 -10px 36px rgba(0, 0, 0, .34); }
.lg-mp-sheet-layer--visible .lg-mp-sheet { transform: translateY(0); }
.lg-mp-sheet--dragging { transition: none; }
.lg-mp-sheet__handle { display: flex; height: 28px; align-items: center; justify-content: center; }
.lg-mp-sheet__grabber { width: 36px; height: 4px; border-radius: 999px; background: rgba(120, 120, 128, .5); }
.lg-mp-sheet__scroll { display: block; width: 100%; }
.lg-mp-sheet__content { box-sizing: border-box; padding: 4px 20px 20px; }
</style>
