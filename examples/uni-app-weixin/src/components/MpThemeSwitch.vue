<script setup lang="ts">
defineOptions({ options: { virtualHost: true } });

const props = defineProps<{ checked: boolean }>();
const emit = defineEmits<{ change: [checked: boolean] }>();

function toggle() {
  emit('change', !props.checked);
}
</script>

<template>
  <button
    class="mp-theme__switch"
    :class="checked ? 'mp-theme__switch--on' : ''"
    aria-role="switch"
    :aria-checked="checked"
    aria-label="Phone mockup dark mode"
    hover-class="mp-theme__switch--pressed"
    :hover-start-time="0"
    :hover-stay-time="80"
    @tap="toggle"
  >
    <view class="mp-theme__surface" aria-hidden="true">
      <image
        class="mp-theme__glyph"
        :src="checked ? '/static/showcase/icons/sun-fill-light.png' : '/static/showcase/icons/moon-fill.png'"
        mode="aspectFit"
      />
    </view>
  </button>
</template>

<style scoped>
.mp-theme__switch {
  box-sizing: border-box;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
}

.mp-theme__surface {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.66);
  -webkit-backdrop-filter: blur(6px) saturate(1.9);
  backdrop-filter: blur(6px) saturate(1.9);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06), 0 2px 8px rgba(0, 0, 0, 0.12);
  transition: transform 180ms cubic-bezier(0.22, 1.3, 0.38, 1), background-color 160ms ease;
}

.mp-theme__switch::after {
  border: 0;
}

.mp-theme__switch--on .mp-theme__surface {
  background: rgba(44, 44, 48, 0.72);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09), 0 2px 8px rgba(0, 0, 0, 0.38);
}

.mp-theme__switch--pressed .mp-theme__surface {
  transform: scale(1.08);
  background: rgba(255, 255, 255, 0.92);
}

.mp-theme__switch--on.mp-theme__switch--pressed .mp-theme__surface {
  background: rgba(90, 90, 96, 0.75);
}

.mp-theme__switch:focus-visible {
  outline: 2px solid #0088ff;
  outline-offset: 2px;
}

.mp-theme__glyph {
  display: block;
  flex: none;
  width: 17px;
  height: 17px;
}
</style>
