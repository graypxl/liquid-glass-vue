<script lang="ts">
import '../../styles/base.css';
import './glass-input.css';
import { computed, defineComponent, h, mergeProps, nextTick, ref, type PropType, type StyleValue, type VNodeChild } from 'vue';
import { usePress, useRefraction } from '../../vue/lifecycle';
import { clearSymbol, searchSymbol } from './input-symbols';
import type { GlassInputChangeEvent } from './types';

function glyph(source: string) {
  const mask = 'url("' + source + '")';
  return h('span', {
    'aria-hidden': 'true',
    class: 'lg-symbol',
    style: { '--lg-symbol-size': '20px', WebkitMaskImage: mask, maskImage: mask },
  });
}

export default defineComponent({
  name: 'GlassInput',
  inheritAttrs: false,
  props: {
    intensity: { type: Number, default: 5 },
    tint: String,
    label: String,
    icon: null as unknown as PropType<VNodeChild>,
    trailing: null as unknown as PropType<VNodeChild>,
    className: String,
    value: String,
    modelValue: String,
    placeholder: String,
    type: { type: String, default: 'text' },
    disabled: Boolean,
    onClear: Function as PropType<() => void>,
  },
  emits: {
    change: (_event: GlassInputChangeEvent) => true,
    'update:value': (_value: string) => true,
    'update:modelValue': (_value: string) => true,
    focus: (_event: FocusEvent) => true,
    blur: (_event: FocusEvent) => true,
  },
  setup(props, { attrs, emit, expose, slots }) {
    const field = ref<HTMLDivElement | null>(null);
    const element = ref<HTMLInputElement | null>(null);
    const focused = ref(false);
    const inner = ref('');
    const controlled = computed(() => props.value ?? props.modelValue);
    const current = computed(() => controlled.value ?? inner.value);

    expose({ element, focus: () => element.value?.focus() });
    useRefraction(field, () => ({
      kind: 'surface',
      strength: Math.max(1, Math.min(10, props.intensity)) / 5,
    }));
    usePress(field, () => ({ grow: 0.03, lean: 3, stretch: 0.03, disabled: props.disabled }));

    function change(event: Event) {
      const target = event.target as HTMLInputElement;
      const value = target.value;
      if (controlled.value === undefined) inner.value = value;
      emit('change', event as GlassInputChangeEvent);
      emit('update:value', value);
      emit('update:modelValue', value);

      // A controlled input stays bound to its prop if the owner rejects a change.
      if (controlled.value !== undefined) {
        void nextTick(() => {
          if (target === element.value && target.value !== current.value) target.value = current.value;
        });
      }
    }

    function clear() {
      const input = element.value;
      if (!input) return;
      if (props.onClear) props.onClear();
      else {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      input.focus();
    }

    return () => {
      const { class: classAttr, style, ...inputAttrs } = attrs;
      const icon = slots.icon?.() ?? props.icon ?? (props.type === 'search' ? glyph(searchSymbol) : null);
      const trailing = slots.trailing?.() ?? props.trailing;

      return h('label', {
        class: ['lg-input', props.className, classAttr],
        'data-liquid-glass': '',
        style: [props.tint ? { '--lg-input-tint': props.tint } : undefined, style as StyleValue],
      }, [
        props.label ? h('span', { class: 'lg-input__label' }, props.label) : null,
        h('div', {
          ref: field,
          class: 'lg-glass lg-input__field',
          'data-focused': focused.value ? '' : undefined,
        }, [
          icon ? h('span', { class: 'lg-input__icon' }, [icon]) : null,
          h('input', mergeProps({
            ref: element,
            class: 'lg-input__control',
            type: props.type,
            value: current.value,
            disabled: props.disabled,
            placeholder: props.placeholder,
            onInput: change,
            onFocus(event: FocusEvent) {
              focused.value = true;
              emit('focus', event);
            },
            onBlur(event: FocusEvent) {
              focused.value = false;
              emit('blur', event);
            },
          }, inputAttrs)),
          current.value && !props.disabled
            ? h('button', {
              type: 'button',
              class: 'lg-input__clear',
              'aria-label': 'Clear',
              onPointerdown: (event: PointerEvent) => event.preventDefault(),
              onClick: clear,
            }, [glyph(clearSymbol)])
            : trailing ? h('span', { class: 'lg-input__icon lg-input__trailing' }, [trailing]) : null,
        ]),
      ]);
    };
  },
});
</script>
