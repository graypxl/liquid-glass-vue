<script lang="ts">
import '../../styles/base.css';
import './glass-card.css';
import { defineComponent, h, ref, type PropType, type StyleValue, type VNodeChild } from 'vue';
import { useRefraction } from '../../vue/lifecycle';

export default defineComponent({
  name: 'GlassCard',
  inheritAttrs: false,
  props: {
    intensity: { type: Number, default: 5 },
    tint: String,
    shimmer: Boolean,
    thickness: { type: Number, default: 1 },
    padding: { type: String, default: '24px' },
    radius: { type: String, default: '28px' },
    variant: { type: String as PropType<'regular' | 'clear'>, default: 'regular' },
    children: null as unknown as PropType<VNodeChild>,
    className: String,
  },
  setup(props, { attrs, expose, slots }) {
    const element = ref<HTMLDivElement | null>(null);
    expose({ element });

    useRefraction(element, () => {
      const thickness = Math.max(0.5, props.thickness);
      return {
        kind: 'surface',
        strength: Math.max(1, Math.min(10, props.intensity)) / 5,
        bezel: 16 * thickness,
        thickness: 22 * thickness,
      };
    });

    return () => {
      const { class: classAttr, style, ...rest } = attrs;
      return h('div', {
        ref: element,
        class: ['lg-glass lg-glass--host lg-card', 'lg-card--' + props.variant, props.className, classAttr],
        'data-liquid-glass': '',
        style: [
          { padding: props.padding, borderRadius: props.radius, '--lg-host-tint': props.tint },
          style as StyleValue,
        ],
        ...rest,
      }, [slots.default?.() ?? props.children]);
    };
  },
});
</script>
