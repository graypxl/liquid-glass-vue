import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType, type StyleValue } from 'vue';
import { attachLensTrack } from '../../engine/lens-track';
import { useRefraction } from '../../vue/lifecycle';

export const LensTrack = defineComponent({
  name: 'LensTrack',
  inheritAttrs: false,
  props: {
    labels: { type: Array as PropType<readonly string[]>, required: true },
    index: { type: Number, required: true },
    variant: { type: String as PropType<'tabbar' | 'segmented'>, required: true },
    intensity: { type: Number, default: 5 },
  },
  emits: { select: (index: number) => Number.isInteger(index) },
  setup(props, { attrs, emit, slots }) {
    const bar = ref<HTMLElement | null>(null);
    const glass = ref<HTMLElement | null>(null);
    const lens = ref<HTMLElement | null>(null);
    const select = ref<HTMLElement | null>(null);
    const index = computed(() => {
      const requested = Number.isFinite(props.index) ? Math.trunc(props.index) : 0;
      return Math.min(Math.max(0, requested), Math.max(0, props.labels.length - 1));
    });
    const populated = () => props.labels.length > 0;
    const isTabBar = props.variant === 'tabbar';
    const zoom = isTabBar ? 1.04 : 1.1;
    let track: ReturnType<typeof attachLensTrack> | undefined;

    useRefraction(glass, () => {
      const intensity = Number.isFinite(props.intensity) ? props.intensity : 5;
      return { kind: 'surface', strength: Math.max(1, Math.min(10, intensity)) / 5 };
    }, { enabled: populated });
    useRefraction(lens, () => ({
      kind: 'lens',
      strength: 1,
      stretch: 1,
      bezel: isTabBar ? 24 : 16,
      zoom,
      dispersion: 1,
      copy: 'refract',
      copyOnly: true,
    }), {
      enabled: populated,
      mirror: bar,
      mirrorActive: () => bar.value?.hasAttribute('data-lifted') ?? false,
    });

    function connect() {
      track?.destroy();
      track = undefined;
      if (!bar.value || !glass.value || !lens.value || !select.value || !populated()) return;

      track = attachLensTrack({ bar: bar.value, glass: glass.value, lens: lens.value, select: select.value }, {
        count: props.labels.length,
        get index() { return index.value; },
        onSelect: next => emit('select', next),
        overhang: isTabBar ? 14 : 12,
        spread: isTabBar ? 0.3 : 0.16,
        contentZoom: zoom,
        copied: true,
        swell: isTabBar ? 8 : 14,
        pull: false,
      });
    }

    onMounted(connect);
    onBeforeUnmount(() => track?.destroy());
    watch(() => props.labels.length, connect, { flush: 'post' });
    watch(index, next => track?.setIndex(next), { flush: 'post' });

    return () => {
      const { class: outerClass, style, ...outerAttrs } = attrs;
      return h('div', {
        ...outerAttrs,
        ref: bar,
        role: 'tablist',
        'data-liquid-glass': '',
        class: ['lg-track', `lg-track--${props.variant}`, outerClass],
        style: [style as StyleValue, { '--lg-count': Math.max(1, props.labels.length), '--lg-index': index.value }],
      }, [
        h('span', { ref: glass, class: 'lg-glass lg-track__glass', 'aria-hidden': 'true' }),
        h('span', { ref: select, class: 'lg-track__select', 'aria-hidden': 'true' }),
        ...props.labels.map((label, i) => h('button', {
          key: i,
          type: 'button',
          role: 'tab',
          'data-lg-item': i,
          'aria-selected': i === index.value,
          'aria-label': label,
          tabindex: i === index.value ? 0 : -1,
          class: 'lg-track__item',
        }, slots.item?.({ index: i }))),
        h('span', { ref: lens, class: 'lg-glass lg-track__lens', 'data-lg-mirror-bare': '', 'aria-hidden': 'true' }),
      ]);
    };
  },
});
