<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';

defineOptions({ name: 'GlassInput', options: { virtualHost: true } });

type NativeInputEvent = {
  detail?: { value?: string; [key: string]: unknown };
  target?: Record<string, unknown>;
};

const props = withDefaults(defineProps<{
  value?: string;
  modelValue?: string;
  type?: string;
  label?: string;
  placeholder?: string;
  placeholderStyle?: string;
  placeholderClass?: string;
  ariaLabel?: string;
  icon?: string;
  trailing?: string;
  tint?: string;
  className?: string;
  name?: string;
  disabled?: boolean;
  readonly?: boolean;
  focus?: boolean;
  autofocus?: boolean;
  dark?: boolean;
  maxlength?: number;
  confirmType?: 'send' | 'search' | 'next' | 'go' | 'done';
  confirmHold?: boolean;
  cursorSpacing?: number;
  adjustPosition?: boolean;
  holdKeyboard?: boolean;
  intensity?: number;
  onClear?: () => void;
}>(), {
  type: 'text',
  intensity: 5,
  focus: undefined,
  dark: undefined,
  maxlength: -1,
  adjustPosition: true,
});

const emit = defineEmits<{
  'update:value': [value: string];
  'update:modelValue': [value: string];
  'update:focus': [value: boolean];
  change: [event: NativeInputEvent & { target: { value: string }; detail: { value: string } }];
  input: [event: NativeInputEvent];
  confirm: [event: NativeInputEvent];
  focus: [event: NativeInputEvent];
  blur: [event: NativeInputEvent];
  clear: [];
}>();

const theme = computed(() => props.dark === undefined ? undefined : props.dark ? 'dark' : 'light');
const locked = computed(() => props.disabled || props.readonly);
const controlled = computed(() => props.value ?? props.modelValue);
const inner = ref('');
const current = computed(() => controlled.value ?? inner.value);
const displayed = ref(current.value);
const focusRequested = ref(props.focus ?? props.autofocus);
const focused = ref(false);
let inputRevision = 0;

watch(current, value => { displayed.value = value; }, { flush: 'sync' });
watch(() => props.focus, value => { if (value !== undefined) focusRequested.value = value; });
watch(locked, value => { if (value) focusRequested.value = false; });

const textTypes = ['number', 'idcard', 'digit', 'nickname', 'safe-password'];
const nativeType = computed(() => textTypes.includes(props.type) ? props.type : 'text');
const search = computed(() => props.type === 'search');
const keyboardAction = computed(() => props.confirmType ?? (search.value ? 'search' : 'done'));
const fieldStyle = computed(() => {
  const tint = props.tint?.trim();
  return {
    '--lg-mp-input-blur': (Math.min(10, Math.max(1, props.intensity)) + 1) + 'px',
    ...(tint ? { '--lg-mp-input-tint': tint } : {}),
  };
});

function updateValue(event: NativeInputEvent, value: string) {
  if (locked.value) return;
  const revision = ++inputRevision;
  displayed.value = value;
  if (controlled.value === undefined) inner.value = value;
  const change = { ...event, target: { ...event.target, value }, detail: { ...event.detail, value } };
  emit('change', change);
  emit('update:value', value);
  emit('update:modelValue', value);

  // Honor a controlled parent that declines or normalizes the proposed value.
  if (controlled.value !== undefined) {
    void nextTick(() => {
      if (revision === inputRevision) displayed.value = current.value;
    });
  }
}

function input(rawEvent: unknown) {
  const event = rawEvent as NativeInputEvent;
  if (locked.value || typeof event.detail?.value !== 'string') return;
  emit('input', event);
  updateValue(event, event.detail.value);
}

function confirm(rawEvent: unknown) {
  const event = rawEvent as NativeInputEvent;
  if (locked.value) return;
  const value = event.detail?.value;
  if (typeof value === 'string' && value !== displayed.value) updateValue(event, value);
  emit('confirm', event);
}

function updateFocus(next: boolean, rawEvent: unknown) {
  const event = rawEvent as NativeInputEvent;
  focused.value = next;
  focusRequested.value = next;
  emit('update:focus', next);
  if (next) emit('focus', event);
  else emit('blur', event);
}

async function focus() {
  if (locked.value) return;
  if (focusRequested.value && !focused.value) {
    focusRequested.value = false;
    await nextTick();
  }
  focusRequested.value = !locked.value;
}

function blur() {
  focusRequested.value = false;
}
defineExpose({ focus, blur });

function clear() {
  if (locked.value) return;
  if (props.onClear) props.onClear();
  else {
    updateValue({}, '');
    emit('clear');
  }
  void focus();
}
</script>

<template>
  <view
    class="lg-input"
    :class="[className, {
      'lg-input--disabled': disabled,
      'lg-input--dark': theme === 'dark',
      'lg-input--light': theme === 'light',
    }]"
    :data-theme="theme"
  >
    <text v-if="label" class="lg-input__label">{{ label }}</text>
    <view class="lg-input__field" :class="{ 'lg-input__field--focused': focused }" :style="fieldStyle">
      <view v-if="$slots.icon || icon || search" class="lg-input__icon">
        <slot name="icon">
          <image v-if="icon" class="lg-input__image" :src="icon" mode="aspectFit" aria-hidden="true" />
          <view v-else-if="search" class="lg-input__magnifier" aria-hidden="true" />
        </slot>
      </view>
      <input
        class="lg-input__control"
        :value="displayed"
        :type="nativeType"
        :password="type === 'password'"
        :name="name"
        :focus="focusRequested && !locked"
        :disabled="locked"
        :maxlength="maxlength"
        :placeholder="placeholder"
        :placeholder-class="placeholderClass || 'lg-input__placeholder'"
        :placeholder-style="placeholderStyle"
        :aria-label="ariaLabel || label || placeholder"
        :confirm-type="keyboardAction"
        :confirm-hold="confirmHold"
        :cursor-spacing="cursorSpacing"
        :adjust-position="adjustPosition"
        :hold-keyboard="holdKeyboard"
        @input="input"
        @focus="updateFocus(true, $event)"
        @blur="updateFocus(false, $event)"
        @confirm="confirm"
      />
      <button
        v-if="displayed && !locked"
        class="lg-input__clear"
        aria-label="Clear"
        hover-class="lg-input__clear--pressed"
        :hover-start-time="0"
        :hover-stay-time="60"
        @tap.stop="clear"
      >
        <view class="lg-input__clear-icon" aria-hidden="true" />
      </button>
      <view v-else-if="$slots.trailing || trailing" class="lg-input__icon lg-input__trailing">
        <slot name="trailing"><image v-if="trailing" class="lg-input__image" :src="trailing" mode="aspectFit" aria-hidden="true" /></slot>
      </view>
    </view>
  </view>
</template>

<style scoped>
.lg-input {
  --lg-mp-input-ink: var(--lg-fg, rgba(0, 0, 0, 0.88));
  --lg-mp-input-muted: var(--lg-fg-muted, rgba(60, 60, 67, 0.62));
  --lg-mp-input-fill: var(--lg-fill, rgba(255, 255, 255, 0.66));
  --lg-mp-input-edge: var(--lg-edge, rgba(0, 0, 0, 0.08));
  --lg-mp-input-shadow: var(--lg-shadow, 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07));
  --lg-mp-input-clear-mark: #fff;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  min-width: 0;
  color: var(--lg-mp-input-ink);
  font-family: var(--lg-font, inherit);
}
.lg-input.lg-input--dark {
  --lg-mp-input-ink: rgba(255, 255, 255, 0.96);
  --lg-mp-input-muted: rgba(235, 235, 245, 0.65);
  --lg-mp-input-fill: rgba(44, 44, 48, 0.64);
  --lg-mp-input-edge: rgba(255, 255, 255, 0.13);
  --lg-mp-input-shadow: 0 8px 28px rgba(0, 0, 0, 0.38), 0 1px 3px rgba(0, 0, 0, 0.3);
  --lg-mp-input-clear-mark: #212121;
}
.lg-input.lg-input--light {
  --lg-fg: rgba(0, 0, 0, 0.88);
  --lg-fg-muted: rgba(60, 60, 67, 0.62);
  --lg-fill: rgba(255, 255, 255, 0.66);
  --lg-edge: rgba(0, 0, 0, 0.08);
  --lg-shadow: 0 8px 28px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.07);
}
.lg-input--disabled { opacity: 0.45; }
.lg-input__label {
  padding-left: 16px;
  color: var(--lg-mp-input-muted);
  font-size: 13px;
  font-weight: 500;
}
.lg-input__field {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  min-width: 0;
  padding: 0 12px 0 14px;
  border-radius: 22px;
  background: var(--lg-mp-input-fill);
  -webkit-backdrop-filter: blur(var(--lg-mp-input-blur, 6px)) saturate(1.9);
  backdrop-filter: blur(var(--lg-mp-input-blur, 6px)) saturate(1.9);
  box-shadow: inset 0 0 0 0.5px var(--lg-mp-input-edge), var(--lg-mp-input-shadow);
}
.lg-input__field--focused {
  box-shadow: inset 0 0 0 0.5px var(--lg-mp-input-tint, var(--lg-mp-input-edge)), var(--lg-mp-input-shadow);
}
.lg-input__control {
  flex: 1;
  width: 0;
  min-width: 0;
  min-height: 0;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  outline: 0;
  background: none;
  color: inherit;
  font-size: 16px;
  letter-spacing: -0.02em;
}
.lg-input__placeholder { color: var(--lg-mp-input-muted); }
.lg-input__icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: var(--lg-mp-input-muted);
}
.lg-input__image { display: block; width: 100%; height: 100%; }
.lg-input__magnifier {
  position: relative;
  box-sizing: border-box;
  width: 13px;
  height: 13px;
  margin: -3px 3px 0 0;
  border: 2px solid currentColor;
  border-radius: 999px;
}
.lg-input__magnifier::after {
  content: '';
  position: absolute;
  left: 8px;
  top: 8px;
  width: 7px;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transform: rotate(45deg);
  transform-origin: 1px center;
}
.lg-input__clear {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0 -4px 0 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--lg-mp-input-muted);
  animation: lg-input-pop 380ms cubic-bezier(0.3, 1.6, 0.5, 1);
}
.lg-input__clear::after { border: 0; }
.lg-input__clear--pressed { opacity: 0.68; }
.lg-input__clear-icon {
  position: relative;
  width: 17px;
  height: 17px;
  border-radius: 999px;
  background: currentColor;
}
.lg-input__clear-icon::before, .lg-input__clear-icon::after {
  position: absolute;
  top: 8px;
  left: 4px;
  width: 9px;
  height: 1px;
  border-radius: 1px;
  background: var(--lg-mp-input-clear-mark);
  content: '';
}
.lg-input__clear-icon::before { transform: rotate(45deg); }
.lg-input__clear-icon::after { transform: rotate(-45deg); }
@keyframes lg-input-pop {
  from { opacity: 0; transform: scale(0.4); }
}
</style>
