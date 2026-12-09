<script lang="ts">
import '../../styles/base.css';
import './glass-button.css';
import { Comment, Fragment, defineComponent, h, isVNode, mergeProps, ref, type PropType, type StyleValue, type VNodeChild } from 'vue';
import { haptic } from '../../engine/haptics';
import { usePress, useRefraction } from '../../vue/lifecycle';
import type { GlassButtonSize, GlassButtonVariant } from './types';

function hasLabel(content: VNodeChild): boolean {
  if (Array.isArray(content)) return content.some(hasLabel);
  if (isVNode(content)) {
    if (content.type === Comment) return false;
    if (content.type === Fragment) return Array.isArray(content.children) && content.children.some(hasLabel);
  }
  return content != null && content !== false;
}

export default defineComponent({
  name: 'GlassButton',
  inheritAttrs: false,
  props: {
    intensity: { type: Number, default: 5 },
    tint: String,
    shimmer: { type: Boolean, default: true },
    thickness: { type: Number, default: 1 },
    size: { type: String as PropType<GlassButtonSize>, default: 'md' },
    variant: { type: String as PropType<GlassButtonVariant>, default: 'glass' },
    destructive: Boolean,
    icon: null as unknown as PropType<VNodeChild>,
    children: null as unknown as PropType<VNodeChild>,
    className: String,
    disabled: Boolean,
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
    href: String,
    target: String,
    rel: String,
    onPointerDown: Function as PropType<(event: PointerEvent) => void>,
  },
  setup(props, { attrs, expose, slots }) {
    const element = ref<HTMLButtonElement | HTMLAnchorElement | null>(null);
    expose({ element });

    usePress(element, () => ({ disabled: props.disabled }));
    useRefraction(element, () => {
      const height = props.size === 'sm' ? 36 : props.size === 'lg' ? 52 : 44;
      return {
        kind: 'surface',
        strength: Math.max(1, Math.min(10, props.intensity)) / 5,
        bezel: Math.min(height * 0.36, 22) * Math.max(0.5, props.thickness),
      };
    });

    return () => {
      const { class: classAttr, style, ...rest } = attrs;
      const label = slots.default?.() ?? props.children;
      const icon = slots.icon?.() ?? props.icon;
      const iconOnly = icon != null && !hasLabel(label);
      const red = props.destructive || props.variant === 'destructive';
      const kind = props.variant === 'ghost'
        ? 'clear'
        : props.variant === 'default' || props.variant === 'destructive'
          ? 'glass'
          : props.variant;
      const link = props.href != null;
      const native = link
        ? {
          href: props.href,
          target: props.target,
          rel: props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined),
          draggable: false,
        }
        : { type: props.type };

      return h(link ? 'a' : 'button', mergeProps({
        ...native,
        ref: element,
        disabled: props.disabled,
        class: ['lg-glass lg-button', 'lg-button--' + props.size, 'lg-button--' + kind, props.className, classAttr],
        'data-liquid-glass': '',
        'data-icon-only': iconOnly ? '' : undefined,
        'data-shimmer': props.shimmer ? '' : undefined,
        'data-destructive': red ? '' : undefined,
        style: [props.tint ? { '--lg-tint': props.tint } : undefined, style as StyleValue],
        onPointerdown(event: PointerEvent) {
          if (!props.disabled) haptic();
          props.onPointerDown?.(event);
        },
      }, rest), [
        icon != null ? h('span', { class: 'lg-button__icon' }, [icon]) : null,
        !iconOnly && label != null ? h('span', { class: 'lg-button__label' }, [label]) : null,
      ]);
    };
  },
});
</script>
