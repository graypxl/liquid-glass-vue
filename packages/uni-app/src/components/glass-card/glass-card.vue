<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'GlassCard', options: { virtualHost: true } });

const props = withDefaults(defineProps<{
  intensity?: number;
  tint?: string;
  shimmer?: boolean;
  thickness?: number;
  padding?: string;
  radius?: string;
  variant?: 'regular' | 'clear';
  children?: string | number;
  className?: string;
  dark?: boolean;
}>(), {
  intensity: 5,
  thickness: 1,
  padding: '24px',
  radius: '28px',
  variant: 'regular',
  dark: undefined,
});

const theme = computed(() => props.dark === undefined ? undefined : props.dark ? 'dark' : 'light');
const material = computed(() => {
  const strength = Math.min(10, Math.max(1, props.intensity));
  const thickness = Math.min(2, Math.max(0.5, props.thickness));
  return {
    padding: props.padding,
    borderRadius: props.radius,
    '--lg-mp-card-blur': (props.variant === 'clear' ? 2 : 18 + strength * 2) + 'px',
    '--lg-mp-card-rim': (0.5 * thickness) + 'px',
    '--lg-mp-card-tint': props.tint,
  };
});
</script>

<template>
  <view
    class="lg-card"
    :class="['lg-card--' + variant, className, {
      'lg-card--tinted': tint,
      'lg-card--dark': theme === 'dark',
      'lg-card--light': theme === 'light',
    }]"
    :style="material"
    :data-theme="theme"
  >
    <view class="lg-card__material" aria-hidden="true" />
    <view class="lg-card__content">
      <slot><text v-if="children != null">{{ children }}</text></slot>
    </view>
  </view>
</template>

<style scoped>
.lg-card {
  --lg-mp-card-ink: var(--lg-fg, rgba(0, 0, 0, 0.88));
  --lg-mp-card-fill: var(--lg-panel-fill, rgba(255, 255, 255, 0.62));
  --lg-mp-card-clear: rgba(255, 255, 255, 0.23);
  --lg-mp-card-edge: var(--lg-edge, rgba(0, 0, 0, 0.08));
  --lg-mp-card-shadow: var(--lg-shadow, 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07));
  position: relative;
  box-sizing: border-box;
  min-width: 0;
  border-radius: 28px;
  padding: 24px;
  color: var(--lg-mp-card-ink);
  font-family: var(--lg-font, inherit);
}
.lg-card__material {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--lg-mp-card-fill);
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--lg-mp-card-blur, 28px)) saturate(1.9);
  backdrop-filter: blur(var(--lg-mp-card-blur, 28px)) saturate(1.9);
  box-shadow: inset 0 0 0 var(--lg-mp-card-rim, 0.5px) var(--lg-mp-card-edge), var(--lg-mp-card-shadow);
}
.lg-card__content { position: relative; }
.lg-card.lg-card--dark {
  --lg-mp-card-ink: rgba(255, 255, 255, 0.96);
  --lg-mp-card-fill: rgba(30, 30, 33, 0.62);
  --lg-mp-card-clear: rgba(44, 44, 48, 0.2);
  --lg-mp-card-edge: rgba(255, 255, 255, 0.13);
  --lg-mp-card-shadow: 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
}
.lg-card.lg-card--light {
  --lg-fg: rgba(0, 0, 0, 0.88);
  --lg-panel-fill: rgba(255, 255, 255, 0.62);
  --lg-edge: rgba(0, 0, 0, 0.08);
  --lg-shadow: 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
}
.lg-card--clear { --lg-mp-card-fill: var(--lg-mp-card-clear); }
.lg-card--tinted .lg-card__material::before {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--lg-mp-card-tint);
  opacity: 0.16;
  pointer-events: none;
  content: '';
}
</style>
