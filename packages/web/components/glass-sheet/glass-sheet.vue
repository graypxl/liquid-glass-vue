<script lang="ts">
import '../../styles/base.css';
import './glass-sheet.css';
import {
  defineComponent,
  h,
  onMounted,
  ref,
  Teleport,
  watch,
  type PropType,
  type StyleValue,
  type VNodeChild,
} from 'vue';
import { useRefraction } from '../../vue/lifecycle';
import { attachSheetMotion } from './sheet-motion';
import type { GlassSheetDetent } from './types';

export default defineComponent({
  name: 'GlassSheet',
  inheritAttrs: false,
  props: {
    open: { type: Boolean, required: true },
    intensity: { type: Number, default: 5 },
    tint: String,
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    detents: Array as PropType<readonly GlassSheetDetent[]>,
    ariaLabel: String,
    children: { type: null as unknown as PropType<VNodeChild> },
  },
  emits: {
    close: () => true,
    'update:open': (next: boolean) => typeof next === 'boolean',
  },
  setup(props, { attrs, slots, emit }) {
    const mounted = ref(false);
    const sheet = ref<HTMLDivElement | null>(null);
    const scrim = ref<HTMLDivElement | null>(null);
    const layer = ref<HTMLDivElement | null>(null);
    let animation: ReturnType<typeof attachSheetMotion> | undefined;

    onMounted(() => { mounted.value = props.open; });
    watch(() => props.open, (next) => {
      if (next) {
        mounted.value = true;
        animation?.reopen();
      } else {
        animation?.close();
      }
    }, { flush: 'sync' });

    useRefraction(sheet, () => ({
      kind: 'surface',
      strength: Math.max(1, Math.min(10, Number.isFinite(props.intensity) ? props.intensity : 5)) / 5,
      bezel: 20,
      thickness: 28,
    }));

    function dismiss() {
      if (!props.open) return;
      emit('update:open', false);
      emit('close');
    }

    watch(
      [sheet, scrim, layer, () => props.container, () => props.detents?.join(',')],
      ([sheetElement, scrimElement, layerElement, container], _, cleanup) => {
        if (!sheetElement || !scrimElement || !layerElement) return;
        const motion = attachSheetMotion(sheetElement, scrimElement, layerElement, {
          detents: props.detents ?? [],
          contained: container != null,
          onDismiss: dismiss,
          onHidden() { mounted.value = false; },
        });
        animation = motion;
        if (!props.open) motion.close();
        cleanup(() => {
          motion.destroy();
          animation = undefined;
        });
      },
      { flush: 'post' },
    );

    return () => {
      if (!mounted.value || typeof document === 'undefined') return null;
      return h(Teleport, { to: props.container ?? document.body }, [
        h('div', {
          ref: layer,
          class: 'lg-sheet-layer',
          'data-liquid-glass': '',
          style: props.container ? { position: 'absolute' } : undefined,
        }, [
          h('div', {
            ref: scrim,
            class: 'lg-sheet__scrim',
            'aria-hidden': 'true',
            onClick: dismiss,
          }),
          h('div', {
            ...attrs,
            ref: sheet,
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': props.ariaLabel,
            tabindex: -1,
            class: ['lg-glass lg-glass--host lg-sheet', props.detents?.length && 'lg-sheet--detents', attrs.class],
            style: [attrs.style as StyleValue, props.tint ? { '--lg-host-tint': props.tint } : undefined],
          }, [
            h('div', { class: 'lg-sheet__grabber-zone', 'aria-hidden': 'true' }, [
              h('span', { class: 'lg-sheet__grabber' }),
            ]),
            h('div', { class: 'lg-sheet__content' }, [slots.default?.() ?? props.children]),
          ]),
        ]),
      ]);
    };
  },
});
</script>
