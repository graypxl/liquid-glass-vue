<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';

defineOptions({ options: { virtualHost: true } });

const props = withDefaults(defineProps<{
  modelValue: string;
  focus?: boolean;
  dark?: boolean;
  placeholder?: string;
  ariaLabel?: string;
}>(), {
  placeholder: 'Search everything',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'update:focus': [value: boolean];
  blur: [];
  confirm: [value: string];
}>();

const refocusing = ref(false);
const inputFocus = computed(() => props.focus && !refocusing.value);
const placeholderStyle = computed(() =>
  props.dark ? 'color:rgba(235,235,245,0.6)' : 'color:rgba(60,60,67,0.62)',
);
const searchIcon = computed(() => props.dark ? 'magnifying-glass-bold-light.png' : 'magnifying-glass-bold.png');
const clearIcon = computed(() => props.dark ? 'x-circle-fill-light.png' : 'x-circle-fill.png');

function updateValue(event: Event) {
  emit('update:modelValue', (event as CustomEvent<{ value: string }>).detail.value);
}

function updateFocus(focused: boolean) {
  if (refocusing.value) return;
  emit('update:focus', focused);
  if (!focused) emit('blur');
}

async function clear() {
  emit('update:modelValue', '');
  refocusing.value = true;
  await nextTick();
  refocusing.value = false;
  emit('update:focus', true);
}
</script>

<template>
  <view class="mp-input" :class="dark ? 'mp-input--dark' : ''">
    <image
      class="mp-input__search"
      :src="'/static/showcase/icons/' + searchIcon"
      mode="aspectFit"
      aria-hidden="true"
    />
    <input
      class="mp-input__control"
      type="text"
      confirm-type="search"
      :value="modelValue"
      :focus="inputFocus"
      :maxlength="-1"
      :placeholder="placeholder"
      :placeholder-style="placeholderStyle"
      :aria-label="ariaLabel || placeholder"
      @input="updateValue"
      @focus="updateFocus(true)"
      @blur="updateFocus(false)"
      @confirm="emit('confirm', $event.detail.value)"
    />
    <button
      v-if="modelValue"
      class="mp-input__clear"
      aria-label="Clear"
      hover-class="mp-input__clear--pressed"
      :hover-start-time="0"
      :hover-stay-time="80"
      @tap="clear"
    >
      <image class="mp-input__clear-glyph" :src="'/static/showcase/icons/' + clearIcon" mode="aspectFit" aria-hidden="true" />
    </button>
  </view>
</template>

<style scoped>
.mp-input {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 44px;
  gap: 8px;
  padding: 0 12px 0 14px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.66);
  color: rgba(0, 0, 0, 0.88);
  -webkit-backdrop-filter: blur(6px) saturate(1.9);
  backdrop-filter: blur(6px) saturate(1.9);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06), 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
}

.mp-input--dark {
  background: rgba(44, 44, 48, 0.72);
  color: rgba(255, 255, 255, 0.96);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09), 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
}

.mp-input__search {
  display: block;
  flex: none;
  width: 20px;
  height: 20px;
  opacity: 0.52;
}

.mp-input__control {
  flex: 1;
  width: 0;
  min-width: 0;
  min-height: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font-size: 16px;
  letter-spacing: -0.02em;
}

.mp-input__clear {
  box-sizing: border-box;
  display: flex;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0 -4px 0 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  opacity: 0.46;
  animation: mp-input-pop 380ms cubic-bezier(0.3, 1.6, 0.5, 1);
}

.mp-input__clear::after {
  border: 0;
}

.mp-input__clear-glyph {
  display: block;
  width: 20px;
  height: 20px;
}

.mp-input__clear--pressed {
  opacity: 0.55;
}

@keyframes mp-input-pop {
  from { opacity: 0; transform: scale(0.4); }
}
</style>
