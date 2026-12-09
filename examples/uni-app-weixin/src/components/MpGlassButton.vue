<script setup lang="ts">
defineOptions({ options: { virtualHost: true } });

withDefaults(defineProps<{
  size?: 'sm' | 'default';
  variant?: 'default' | 'filled' | 'palette';
  dark?: boolean;
  icon?: string;
  iconSize?: number;
  iconOnly?: boolean;
  ariaLabel?: string;
  disabled?: boolean;
}>(), {
  size: 'default',
  variant: 'default',
});

const emit = defineEmits<{ press: [] }>();
</script>

<template>
  <button
    class="mp-button"
    :class="[
      size === 'sm' ? 'mp-button--small' : '',
      variant === 'filled' ? 'mp-button--filled' : '',
      variant === 'palette' ? 'mp-button--palette' : '',
      dark ? 'mp-button--dark' : '',
      iconOnly ? 'mp-button--icon-only' : '',
      disabled ? 'mp-button--disabled' : '',
    ]"
    :disabled="disabled"
    :aria-label="ariaLabel"
    hover-class="mp-button--pressed"
    :hover-start-time="0"
    :hover-stay-time="80"
    @tap.stop="emit('press')"
  >
    <image
      v-if="icon"
      class="mp-button__icon"
      :src="icon"
      :style="iconSize ? { width: iconSize + 'px', height: iconSize + 'px' } : undefined"
      mode="aspectFit"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>

<style scoped>
.mp-button {
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 44px;
  height: 44px;
  padding: 0 18.5px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.66);
  color: rgba(0, 0, 0, 0.88);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  white-space: nowrap;
  -webkit-backdrop-filter: blur(6px) saturate(1.9);
  backdrop-filter: blur(6px) saturate(1.9);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06), 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
  transition: transform 180ms cubic-bezier(0.22, 1.3, 0.38, 1), background-color 160ms ease;
}

.mp-button::after {
  border: 0;
}

.mp-button--small {
  min-width: 36px;
  height: 36px;
  padding: 0 15px;
  font-size: 14px;
  gap: 6px;
}

.mp-button--dark {
  background: rgba(44, 44, 48, 0.72);
  color: rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09), 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
}

.mp-button--filled {
  background: #0088ff;
  color: #fff;
}

.mp-button--dark.mp-button--filled {
  background: #0091ff;
}

.mp-button--palette {
  min-width: 32px;
  height: 32px;
  padding: 0;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24), 0 1px 3px rgba(0, 0, 0, 0.18);
}

.mp-button--icon-only {
  padding: 0;
}

.mp-button__icon {
  display: block;
  flex: none;
  width: 21px;
  height: 21px;
}

.mp-button--small .mp-button__icon,
.mp-button--palette .mp-button__icon {
  width: 17px;
  height: 17px;
}

.mp-button--pressed {
  transform: scale(1.05);
  background: rgba(255, 255, 255, 0.92);
}

.mp-button--dark.mp-button--pressed {
  background: rgba(90, 90, 96, 0.75);
}

.mp-button--filled.mp-button--pressed {
  background: #2b9cff;
}

.mp-button--palette.mp-button--pressed {
  background: rgba(255, 255, 255, 0.32);
}

.mp-button--disabled {
  opacity: 0.45;
}
</style>
