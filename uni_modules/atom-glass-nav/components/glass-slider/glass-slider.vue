<script lang="ts">
import '../../styles/base.css';
import './glass-slider.css';
import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  isVNode,
  mergeProps,
  nextTick,
  onMounted,
  ref,
  watchPostEffect,
  type PropType,
  type StyleValue,
  type VNodeChild,
} from 'vue';
import { canRefractBackdrop } from '../../engine/refraction';
import { clamp } from '../../engine/spring';
import { useRefraction } from '../../vue/lifecycle';
import { attachSliderBlock, attachSliderDrag, attachSliderThumb } from './interaction';

export default defineComponent({
  name: 'GlassSlider',
  inheritAttrs: false,
  props: {
    value: { type: Number, default: 0 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: [Number, String], default: 'any' },
    intensity: { type: Number, default: 5 },
    tint: String,
    shimmer: Boolean,
    thickness: Number,
    showThumb: { type: Boolean, default: true },
    icon: { type: null as unknown as PropType<VNodeChild> },
    label: String,
    className: String,
    disabled: Boolean,
  },
  emits: {
    change: (value: number) => Number.isFinite(value),
    'update:value': (value: number) => Number.isFinite(value),
  },
  setup(props, { attrs, emit, expose, slots }) {
    const root = ref<HTMLDivElement | null>(null);
    const input = ref<HTMLInputElement | null>(null);
    const thumb = ref<HTMLSpanElement | null>(null);
    const face = ref<HTMLSpanElement | null>(null);
    const block = ref<HTMLDivElement | null>(null);
    const past = { value: 0 };
    const mirrored = ref(false);
    const progress = computed(() => props.max > props.min
      ? clamp((props.value - props.min) / (props.max - props.min), 0, 1)
      : 0);
    const strength = computed(() => Math.max(1, Math.min(10, props.intensity)) / 5);

    onMounted(() => { mirrored.value = !canRefractBackdrop(); });
    expose({
      input,
      focus: (options?: FocusOptions) => input.value?.focus(options),
      blur: () => input.value?.blur(),
    });

    // Resize the glass from the same track geometry as the native source.
    useRefraction(thumb, () => ({
      kind: 'lens',
      zoom: 1.95,
      bezel: 7,
      thickness: 16,
      strength: strength.value,
      dispersion: 0.6,
      inset: 11,
    }), {
      enabled: () => props.showThumb,
      mirror: root,
      mirrorActive: () => parseFloat(root.value?.style.getPropertyValue('--lg-lift') || '0') > 0.01,
    });
    useRefraction(block, () => ({ kind: 'surface', strength: strength.value }), {
      enabled: () => !props.showThumb,
    });

    watchPostEffect(onCleanup => {
      const { min, max, step, showThumb, disabled } = props;
      if (!root.value || !input.value || disabled) return;
      onCleanup(attachSliderDrag(root.value, input.value, { min, max, step, showThumb }, past));
    });
    watchPostEffect(onCleanup => {
      if (!root.value || !input.value || props.disabled) return;
      if (props.showThumb && thumb.value && face.value) {
        onCleanup(attachSliderThumb(root.value, input.value, thumb.value, face.value, past));
      } else if (!props.showThumb && block.value) {
        onCleanup(attachSliderBlock(root.value, input.value, block.value, past));
      }
    });

    function inputChanged(event: Event) {
      const target = event.currentTarget as HTMLInputElement;
      const value = target.valueAsNumber;
      if (!Number.isFinite(value)) return;
      emit('update:value', value);
      emit('change', value);
      // A controlled consumer can reject the value. Restore the native range
      // and track if Vue did not receive the proposed value back as a prop.
      void nextTick(() => {
        if (input.value !== target || target.valueAsNumber === props.value) return;
        target.value = String(props.value);
        root.value?.style.setProperty('--lg-progress', String(progress.value));
      });
    }

    function renderBlockContent(lit: boolean) {
      const icon = slots.icon?.() ?? (isVNode(props.icon) ? cloneVNode(props.icon) : props.icon);
      return h('span', {
        class: ['lg-slider__block-content', lit && 'lg-slider__block-content--lit'],
        'aria-hidden': lit ? undefined : 'true',
      }, [
        icon ? h('span', { class: 'lg-slider__icon' }, Array.isArray(icon) ? icon : [icon]) : null,
        props.label ? h('span', { class: 'lg-slider__label' }, props.label) : null,
        h('span', { class: 'lg-slider__value' }, Math.round(Number(props.value))),
      ]);
    }

    return () => {
      const { class: outerClass, style, ...inputAttrs } = attrs;
      const range = h('input', mergeProps({
        type: 'range',
        'aria-label': props.label,
      }, inputAttrs, {
        ref: input,
        min: props.min,
        max: props.max,
        step: props.step,
        value: props.value,
        disabled: props.disabled,
        class: 'lg-slider__input',
        onInput: inputChanged,
        onKeydown: () => root.value?.setAttribute('data-keyboard', ''),
        onPointerdown: () => root.value?.removeAttribute('data-keyboard'),
      }));
      const surface = props.showThumb
        ? [
            h('span', { class: 'lg-slider__rail', 'aria-hidden': 'true' }, [
              h('span', { class: 'lg-slider__fill' }),
            ]),
            h('span', { class: 'lg-slider__thumb-slot', 'aria-hidden': 'true' }, [
              h('span', { ref: thumb, class: 'lg-glass lg-slider__thumb', 'data-lg-mirror-bare': '' }, [
                h('span', { ref: face, class: 'lg-slider__face' }),
              ]),
            ]),
          ]
        : [
            h('div', { ref: block, class: 'lg-glass lg-slider__block' }, [
              renderBlockContent(false),
              h('span', { class: 'lg-slider__block-fill', 'aria-hidden': 'true' }, [renderBlockContent(true)]),
            ]),
          ];

      return h('div', {
        ref: root,
        class: ['lg-slider', !props.showThumb && 'lg-slider--block', props.className, outerClass],
        'data-liquid-glass': '',
        'data-mirror': props.showThumb && mirrored.value ? '' : undefined,
        style: [
          { '--lg-progress': progress.value, ...(props.tint ? { '--lg-slider-fill': props.tint } : {}) },
          style as StyleValue,
        ],
      }, [...surface, range]);
    };
  },
});
</script>
