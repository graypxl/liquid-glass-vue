<script setup lang="ts">
import { computed, useSlots } from 'vue';

defineOptions({ name: 'GlassButton', options: { virtualHost: true } });

type Size = 'sm' | 'md' | 'lg';
type Variant = 'glass' | 'default' | 'clear' | 'ghost' | 'tinted' | 'tinted-filled' | 'filled' | 'destructive';
type NativeEvent = { type?: string; detail?: unknown };

const props = withDefaults(defineProps<{
  size?: Size;
  variant?: Variant;
  disabled?: boolean;
  destructive?: boolean;
  shimmer?: boolean;
  dark?: boolean;
  intensity?: number;
  thickness?: number;
  tint?: string;
  icon?: string;
  iconOnly?: boolean;
  ariaLabel?: string;
  children?: string | number;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  href?: string;
  target?: string;
  rel?: string;
}>(), {
  size: 'md',
  variant: 'glass',
  shimmer: true,
  intensity: 5,
  thickness: 1,
  dark: undefined,
  iconOnly: undefined,
  type: 'button',
});

const emit = defineEmits<{
  click: [event: NativeEvent];
  tap: [event: NativeEvent];
  pointerdown: [event: NativeEvent];
}>();
const slots = useSlots();
const iconOnly = computed(() => props.iconOnly ?? (
  Boolean(props.icon || slots.icon) && !slots.default && props.children == null
));
const theme = computed(() => props.dark === undefined ? undefined : props.dark ? 'dark' : 'light');
const kind = computed(() => {
  if (props.variant === 'ghost') return 'clear';
  if (props.variant === 'default' || props.variant === 'destructive') return 'glass';
  return props.variant;
});
const dangerous = computed(() => props.destructive || props.variant === 'destructive');
const formType = computed(() => !props.href && props.type !== 'button' ? props.type : undefined);
const material = computed(() => {
  const strength = Math.min(10, Math.max(1, props.intensity));
  const thickness = Math.min(2, Math.max(0.5, props.thickness));
  const tint = props.tint?.trim();
  const tintStyle = !tint ? {} : kind.value === 'filled'
    ? { backgroundColor: tint }
    : { '--lg-mp-button-tint': tint };
  return {
    '--lg-mp-button-blur': (kind.value === 'clear' ? 1.5 : strength + 1) + 'px',
    '--lg-mp-button-rim': (0.5 * thickness) + 'px',
    ...tintStyle,
  };
});

function tap(event: NativeEvent) {
  if (props.disabled) return;
  emit('click', event);
  emit('tap', event);
  // Only application page routes have a native navigation equivalent.
  const href = props.href;
  if (href && /^\/(?!\/)[^\s]+$/.test(href)) uni.navigateTo({ url: href });
}

function press(event: NativeEvent) {
  if (!props.disabled) emit('pointerdown', event);
}
</script>

<template>
  <button
    class="lg-button"
    :class="['lg-button--' + size, 'lg-button--' + kind, className, {
      'lg-button--destructive': dangerous,
      'lg-button--disabled': disabled,
      'lg-button--icon-only': iconOnly,
      'lg-button--dark': theme === 'dark',
      'lg-button--light': theme === 'light',
    }]"
    :style="material"
    :data-theme="theme"
    :form-type="formType"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
    :hover-class="disabled ? 'none' : 'lg-button--pressed'"
    :hover-start-time="0"
    :hover-stay-time="80"
    @tap.stop="tap"
    @touchstart="press"
  >
    <view v-if="shimmer" class="lg-button__shimmer" aria-hidden="true" />
    <view v-if="$slots.icon || icon" class="lg-button__icon">
      <slot name="icon"><image v-if="icon" :src="icon" class="lg-button__image" mode="aspectFit" aria-hidden="true" /></slot>
    </view>
    <view v-if="!iconOnly" class="lg-button__label">
      <slot><text v-if="children != null">{{ children }}</text></slot>
    </view>
  </button>
</template>

<style scoped>
.lg-button {
  --lg-mp-button-size: 44px;
  --lg-mp-button-ink: var(--lg-fg, rgba(0, 0, 0, 0.88));
  --lg-mp-button-fill: var(--lg-fill, rgba(255, 255, 255, 0.66));
  --lg-mp-button-clear: rgba(255, 255, 255, 0.2);
  --lg-mp-button-edge: var(--lg-edge, rgba(0, 0, 0, 0.08));
  --lg-mp-button-shadow: var(--lg-shadow, 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07));
  --lg-mp-button-accent: var(--lg-accent, #0088ff);
  --lg-mp-button-tonal: var(--lg-mp-button-accent);
  --lg-mp-button-red: var(--lg-red, #ff383c);
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: var(--lg-mp-button-size);
  height: var(--lg-mp-button-size);
  margin: 0;
  padding: 0 calc(var(--lg-mp-button-size) * 0.42);
  overflow: hidden;
  border: 0;
  border-radius: 999px;
  background: var(--lg-mp-button-fill);
  color: var(--lg-mp-button-tint, var(--lg-mp-button-ink));
  -webkit-backdrop-filter: blur(var(--lg-mp-button-blur, 6px)) saturate(1.9);
  backdrop-filter: blur(var(--lg-mp-button-blur, 6px)) saturate(1.9);
  box-shadow: inset 0 0 0 var(--lg-mp-button-rim, 0.5px) var(--lg-mp-button-edge), var(--lg-mp-button-shadow);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
  transition: transform 180ms cubic-bezier(0.22, 1.3, 0.38, 1), background-color 160ms ease;
}
.lg-button::after { border: 0; }
.lg-button.lg-button--dark {
  --lg-mp-button-ink: rgba(255, 255, 255, 0.96);
  --lg-mp-button-fill: rgba(44, 44, 48, 0.5);
  --lg-mp-button-clear: rgba(44, 44, 48, 0.2);
  --lg-mp-button-edge: rgba(255, 255, 255, 0.13);
  --lg-mp-button-shadow: 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
  --lg-mp-button-accent: #0091ff;
  --lg-mp-button-red: #ff4245;
}
.lg-button.lg-button--light {
  --lg-fg: rgba(0, 0, 0, 0.88);
  --lg-fill: rgba(255, 255, 255, 0.66);
  --lg-edge: rgba(0, 0, 0, 0.08);
  --lg-shadow: 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
  --lg-accent: #0088ff;
  --lg-red: #ff383c;
}

.lg-button--sm { --lg-mp-button-size: 36px; gap: 6px; font-size: 14px; }
.lg-button--lg { --lg-mp-button-size: 52px; font-size: 17px; font-weight: 600; }
.lg-button--icon-only { width: var(--lg-mp-button-size); padding: 0; }
.lg-button--clear { background: var(--lg-mp-button-clear); }
.lg-button--destructive { --lg-mp-button-tonal: var(--lg-mp-button-red); color: var(--lg-mp-button-tint, var(--lg-mp-button-red)); }
.lg-button--tinted, .lg-button--tinted-filled { color: var(--lg-mp-button-tint, var(--lg-mp-button-tonal)); }
.lg-button--tinted-filled::before {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--lg-mp-button-tint, var(--lg-mp-button-tonal));
  opacity: 0.26;
  pointer-events: none;
  content: '';
}
.lg-button--filled { background-color: #006edb; color: #fff; }
.lg-button--filled.lg-button--dark { background-color: #0673d0; }
.lg-button--filled.lg-button--destructive { background-color: #d62732; }
.lg-button--filled.lg-button--destructive.lg-button--dark { background-color: #cb3542; }

.lg-button__icon, .lg-button__label {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.lg-button__icon {
  flex: none;
  width: calc(var(--lg-mp-button-size) * 0.48);
  height: calc(var(--lg-mp-button-size) * 0.48);
}
.lg-button__image { display: block; width: 100%; height: 100%; }
.lg-button__shimmer {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.48), transparent);
  opacity: 0;
  transition: opacity 260ms ease;
}
.lg-button--pressed { transform: scale(1.06); }
.lg-button--pressed .lg-button__shimmer { opacity: 1; transition-duration: 60ms; }
.lg-button--disabled { opacity: 0.45; transform: none; }
</style>
