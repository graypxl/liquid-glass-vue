<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useNativeSelector } from '../../platform/mini-program/selector';

defineOptions({ options: { virtualHost: true } });

interface MenuItem {
  key?: string | number;
  label: string;
  icon?: string;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<{
  items: readonly MenuItem[];
  ariaLabel?: string;
  align?: 'start' | 'end';
  size?: 'sm' | 'md' | 'lg';
  width?: number;
  icon?: string;
  check?: string;
  className?: string;
  dark?: boolean;
}>(), { ariaLabel: 'Menu', align: 'end', size: 'md', width: 230 });

const emit = defineEmits<{
  select: [selection: { index: number; key?: string | number; item: MenuItem }];
  'open-change': [open: boolean];
}>();

const itemHeight = 44;
const panelPadding = 6;
const edge = 8;
const gap = 6;
const transitionDuration = 200;
const { measurementClass, measure: measureTrigger } = useNativeSelector('lg-mp-menu-trigger');
const rendered = ref(false);
const expanded = ref(false);
const panel = ref({ left: 0, top: 0, width: 230, height: 0, origin: 'top right' });
const style = computed(() => ({
  left: `${panel.value.left}px`,
  top: `${panel.value.top}px`,
  width: `${panel.value.width}px`,
  transformOrigin: panel.value.origin,
}));
const canScroll = computed(() => props.items.length * itemHeight > panel.value.height);

let requested = false;
let revision = 0;
let animation: ReturnType<typeof setTimeout> | undefined;
let disposed = false;

function clearAnimation() {
  clearTimeout(animation);
  animation = undefined;
}

function measure(version = revision) {
  if (disposed || !requested) return;
  const { windowWidth, windowHeight, safeAreaInsets } = typeof uni.getWindowInfo === 'function'
    ? uni.getWindowInfo()
    : uni.getSystemInfoSync();
  const availableWidth = Math.max(1, windowWidth - edge * 2);
  const topEdge = edge;
  const bottomEdge = Math.max(topEdge, windowHeight - (safeAreaInsets?.bottom ?? 0) - edge);
  const requestedWidth = Number.isFinite(props.width) && props.width > 0 ? props.width : 230;
  const width = Math.min(availableWidth, requestedWidth);
  const desired = props.items.length * itemHeight + panelPadding * 2;

  measureTrigger(rect => {
    if (disposed || version !== revision || !requested) return;
    if (!rect?.width || rect.top === undefined || rect.left === undefined) {
      hide();
      return;
    }

    const below = Math.max(0, bottomEdge - (rect.bottom ?? rect.top + (rect.height ?? 0)) - gap);
    const above = Math.max(0, rect.top - gap - topEdge);
    const aboveAnchor = below < desired && above > below;
    const maxHeight = bottomEdge - topEdge;
    const total = Math.min(desired, maxHeight, Math.max(itemHeight + panelPadding * 2, aboveAnchor ? above : below));
    const start = props.align === 'start';
    const idealLeft = start ? rect.left : (rect.right ?? rect.left + rect.width) - width;
    const idealTop = aboveAnchor ? rect.top - gap - total : (rect.bottom ?? rect.top + (rect.height ?? 0)) + gap;
    panel.value = {
      left: Math.min(Math.max(edge, idealLeft), edge + availableWidth - width),
      top: Math.min(Math.max(topEdge, idealTop), bottomEdge - total),
      width,
      height: Math.max(0, total - panelPadding * 2),
      origin: `${aboveAnchor ? 'bottom' : 'top'} ${start ? 'left' : 'right'}`,
    };

    if (rendered.value && expanded.value) return;
    rendered.value = true;
    void nextTick(() => {
      if (disposed || version !== revision || !requested) return;
      clearAnimation();
      animation = setTimeout(() => {
        if (disposed || version !== revision || !requested) return;
        expanded.value = true;
        emit('open-change', true);
      }, 24);
    });
  });
}

function show() {
  if (disposed || requested || !props.items.length) return;
  requested = true;
  clearAnimation();
  measure(++revision);
}

function hide() {
  if (!requested) return;
  requested = false;
  const version = ++revision;
  clearAnimation();
  const wasExpanded = expanded.value;
  expanded.value = false;
  if (wasExpanded) emit('open-change', false);
  if (!rendered.value) return;
  animation = setTimeout(() => {
    if (version === revision && !requested) rendered.value = false;
  }, transitionDuration);
}

function toggle() {
  if (requested) hide();
  else show();
}

function select(index: number) {
  const item = props.items[index];
  if (!expanded.value || !item || item.disabled) return;
  hide();
  emit('select', { index, key: item.key, item });
}

function remeasure() {
  if (requested) measure(++revision);
}

watch(() => [props.items.length, props.align, props.width], () => {
  if (!props.items.length) hide();
  else remeasure();
}, { flush: 'post' });

onMounted(() => uni.onWindowResize?.(remeasure));
onBeforeUnmount(() => {
  disposed = true;
  clearAnimation();
  uni.offWindowResize?.(remeasure);
  if (expanded.value) emit('open-change', false);
});

defineExpose({ open: show, close: hide, refresh: remeasure });
</script>

<template>
  <view class="lg-mp-menu" :class="[className, { 'lg-mp-menu--dark': dark }]">
    <button class="lg-mp-menu__trigger" :class="[measurementClass, 'lg-mp-menu__trigger--' + size, { 'lg-mp-menu__trigger--disabled': !items.length }]" :disabled="!items.length"
      aria-role="button" :aria-label="ariaLabel" aria-haspopup="menu" :aria-expanded="expanded" hover-class="lg-mp-menu__pressed" @tap.stop="toggle">
      <slot name="icon">
        <image v-if="icon" class="lg-mp-menu__icon" :src="icon" mode="aspectFit" aria-hidden="true" />
        <text v-else class="lg-mp-menu__dots" aria-hidden="true">⋯</text>
      </slot>
    </button>
    <view v-if="rendered" class="lg-mp-menu__layer" :aria-hidden="!expanded">
      <view class="lg-mp-menu__scrim" aria-hidden="true" @tap.stop="hide" @touchmove.stop.prevent />
      <view class="lg-mp-menu__panel" :class="{ 'lg-mp-menu__panel--open': expanded }" :style="style" aria-role="menu" :aria-label="ariaLabel">
        <scroll-view class="lg-mp-menu__scroll" :style="{ height: panel.height + 'px' }" :scroll-y="canScroll" :show-scrollbar="false">
          <button v-for="(item, index) in items" :key="item.key ?? index" class="lg-mp-menu__item" :disabled="item.disabled"
            :class="{ 'lg-mp-menu__item--delete': item.destructive, 'lg-mp-menu__item--disabled': item.disabled }" :aria-role="item.checked === undefined ? 'menuitem' : 'menuitemradio'"
            :aria-checked="item.checked" :aria-label="item.label" hover-class="lg-mp-menu__pressed" @tap.stop="select(index)">
            <image v-if="item.icon" class="lg-mp-menu__icon" :src="item.icon" mode="aspectFit" aria-hidden="true" />
            <text class="lg-mp-menu__label">{{ item.label }}</text>
            <view v-if="item.checked" class="lg-mp-menu__check" aria-hidden="true">
              <slot name="check"><image v-if="check" class="lg-mp-menu__icon" :src="check" mode="aspectFit" /><text v-else>✓</text></slot>
            </view>
          </button>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.lg-mp-menu { display: inline-flex; vertical-align: middle; color: #1d1d1f; }
.lg-mp-menu--dark { color: #f5f5f7; }
.lg-mp-menu__trigger, .lg-mp-menu__item { margin: 0; border: 0; color: inherit; }
.lg-mp-menu__trigger::after, .lg-mp-menu__item::after { border: none; }
.lg-mp-menu__trigger {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, .72);
  box-shadow: inset 0 0 0 1px rgba(51, 65, 85, .08), 0 6px 18px rgba(0, 0, 0, .14);
  -webkit-backdrop-filter: blur(10px) saturate(1.35);
  backdrop-filter: blur(10px) saturate(1.35);
}
.lg-mp-menu__trigger--sm { width: 36px; height: 36px; }
.lg-mp-menu__trigger--lg { width: 52px; height: 52px; }
.lg-mp-menu--dark .lg-mp-menu__trigger { background: rgba(44, 44, 48, .83); }
.lg-mp-menu__trigger.lg-mp-menu__trigger--disabled { opacity: .5; color: inherit; }
.lg-mp-menu__dots { font-size: 24px; line-height: 1; }
.lg-mp-menu__layer { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 1100; }
.lg-mp-menu__scrim { position: absolute; top: 0; right: 0; bottom: 0; left: 0; }
.lg-mp-menu__panel {
  position: absolute;
  box-sizing: border-box;
  padding: 6px 0;
  border-radius: 24px;
  background: rgba(255, 255, 255, .88);
  box-shadow: inset 0 0 0 1px rgba(115, 125, 145, .15), 0 12px 30px rgba(0, 0, 0, .2);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  backdrop-filter: blur(16px) saturate(1.35);
  opacity: 0;
  transform: scale(.94);
  transition: transform 200ms cubic-bezier(.22, 1, .36, 1), opacity 150ms ease;
}
.lg-mp-menu__panel--open { opacity: 1; transform: scale(1); }
.lg-mp-menu--dark .lg-mp-menu__panel { background: rgba(40, 40, 44, .92); }
.lg-mp-menu__scroll { border-radius: inherit; }
.lg-mp-menu__item {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  height: 44px;
  padding: 0 14px;
  align-items: center;
  gap: 10px;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  font-size: 14px;
  line-height: 1.3;
}
.lg-mp-menu__item.lg-mp-menu__item--disabled { opacity: .4; color: inherit; background: transparent; }
.lg-mp-menu__item--delete { color: #c22923; }
.lg-mp-menu--dark .lg-mp-menu__item--delete { color: #ff6964; }
.lg-mp-menu__label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lg-mp-menu__icon { flex: none; width: 18px; height: 18px; }
.lg-mp-menu__check { display: flex; flex: none; align-items: center; color: #0066cc; }
.lg-mp-menu--dark .lg-mp-menu__check { color: #68afff; }
.lg-mp-menu__pressed { background: rgba(128, 128, 128, .15); }
</style>
