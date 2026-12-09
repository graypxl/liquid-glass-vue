<script lang="ts">
import '../../styles/base.css';
import './glass-switch.css';
import { computed, defineComponent, h, mergeProps, nextTick, ref, watch, type StyleValue } from 'vue';
import { useRefraction } from '../../vue/lifecycle';
import { attachSwitch } from './interaction';

export default defineComponent({
  name: 'GlassSwitch',
  inheritAttrs: false,
  props: {
    checked: { type: Boolean, default: undefined },
    defaultChecked: { type: Boolean, default: false },
    disabled: Boolean,
    tint: String,
    intensity: { type: Number, default: 5 },
    className: String,
  },
  emits: {
    change: (value: boolean) => typeof value === 'boolean',
    'update:checked': (value: boolean) => typeof value === 'boolean',
  },
  setup(props, { attrs, emit, expose }) {
    const button = ref<HTMLButtonElement | null>(null);
    const thumb = ref<HTMLSpanElement | null>(null);
    const fill = ref<HTMLSpanElement | null>(null);
    const local = ref(props.defaultChecked);
    const checked = computed(() => props.checked ?? local.value);
    let interaction: ReturnType<typeof attachSwitch> | undefined;

    expose({
      button,
      focus: (options?: FocusOptions) => button.value?.focus(options),
      blur: () => button.value?.blur(),
    });

    // The live copy lets the lens bend the track beyond its own edge.
    useRefraction(thumb, () => ({
      kind: 'lens',
      zoom: 0.72,
      zoomX: 1,
      dispersion: 0,
      stretch: 1,
      copy: 'refract',
      strength: Math.max(1, Math.min(10, props.intensity)) / 5,
    }), {
      mirror: button,
      mirrorActive: () => parseFloat(button.value?.style.getPropertyValue('--lg-lift') || '0') > 0.01,
    });

    watch([button, thumb, fill], ([el, knob, track], _, onCleanup) => {
      if (!el || !knob || !track) return;
      const controller = attachSwitch(el, knob, track, {
        checked: () => checked.value,
        disabled: () => props.disabled,
        change(value) {
          if (props.checked === undefined) local.value = value;
          emit('update:checked', value);
          emit('change', value);
          void nextTick(() => {
            if (interaction === controller && checked.value !== value) controller.sync(checked.value);
          });
        },
      });
      interaction = controller;
      onCleanup(() => {
        interaction = undefined;
        controller.destroy();
      });
    }, { flush: 'post' });
    watch(checked, value => interaction?.sync(value), { flush: 'post' });
    watch(() => props.disabled, disabled => {
      if (disabled) interaction?.cancel();
    }, { flush: 'post' });

    return () => {
      const { class: outerClass, style, ...buttonAttrs } = attrs;
      return h('button', mergeProps({
        type: 'button',
        role: 'switch',
        'aria-checked': checked.value,
      }, buttonAttrs, {
        ref: button,
        disabled: props.disabled,
        class: ['lg-switch', props.className, outerClass],
        'data-liquid-glass': '',
        style: [props.tint ? { '--lg-switch-on': props.tint } : {}, style as StyleValue],
        onKeydown: () => button.value?.setAttribute('data-keyboard', ''),
      }), [
        h('span', { class: 'lg-switch__track', 'aria-hidden': 'true' }),
        h('span', { ref: fill, class: 'lg-switch__fill', 'aria-hidden': 'true' }),
        h('span', { ref: thumb, class: 'lg-glass lg-switch__thumb', 'aria-hidden': 'true' }, [
          h('span', { class: 'lg-switch__face' }),
        ]),
      ]);
    };
  },
});
</script>
