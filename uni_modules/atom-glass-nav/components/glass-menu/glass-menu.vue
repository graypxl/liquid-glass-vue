<script lang="ts">
import '../../styles/base.css';
import './glass-menu.css';
import { defineComponent, h, ref, watch, watchPostEffect, type PropType, type VNodeChild } from 'vue';
import { haptic } from '../../engine/haptics';
import { usePress } from '../../vue/lifecycle';
import GlassButton from '../glass-button/glass-button.vue';
import { attachMenuMotion } from './menu-motion';
import type { GlassMenuItem } from './types';

function tick() {
  return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    h('path', {
      d: 'M3.5 8.5l3 3 6-7',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }));
}

export default defineComponent({
  name: 'GlassMenu',
  inheritAttrs: false,
  props: {
    icon: { type: null as unknown as PropType<VNodeChild> },
    items: { type: Array as PropType<readonly GlassMenuItem[]>, required: true },
    ariaLabel: { type: String, default: 'Menu' },
    align: { type: String as PropType<'start' | 'end'>, default: 'end' },
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    width: { type: Number, default: 230 },
    check: { type: null as unknown as PropType<VNodeChild> },
    className: String,
  },
  setup(props, { attrs, slots }) {
    const open = ref(false);
    const rendered = ref(false);
    const anchor = ref<HTMLSpanElement | null>(null);
    const surface = ref<HTMLDivElement | null>(null);
    const panel = ref<HTMLDivElement | null>(null);
    const content = ref<HTMLDivElement | null>(null);
    let animation: ReturnType<typeof attachMenuMotion> | undefined;

    function triggerElement() {
      return anchor.value?.querySelector<HTMLButtonElement>(':scope > button');
    }

    usePress(surface, () => ({ grow: 0.035, lean: 6, stretch: 0.1 }));

    function setOpen(next: boolean) {
      open.value = next;
      if (next) rendered.value = true;
      animation?.setOpen(next);
    }

    function select(item: GlassMenuItem, fromKeyboard: boolean) {
      if (!open.value || item.disabled) return;
      haptic();
      item.onSelect?.();
      setOpen(false);
      if (fromKeyboard) triggerElement()?.focus({ preventScroll: true });
    }

    watch([surface, panel, content], ([surfaceElement, panelElement, contentElement], _, cleanup) => {
      const trigger = triggerElement();
      if (!surfaceElement || !panelElement || !contentElement || !trigger) return;
      const motion = attachMenuMotion(trigger, surfaceElement, panelElement, contentElement, {
        getWidth: () => Number.isFinite(props.width) ? props.width : 230,
        isEndAligned: () => props.align === 'end',
        onClosed() {
          if (!open.value) rendered.value = false;
        },
      });
      animation = motion;
      motion.setOpen(open.value);
      if (open.value) contentElement.querySelector<HTMLElement>('[role^="menuitem"]:not([disabled])')?.focus({ preventScroll: true });

      let held: number | null = null;
      let hot: HTMLElement | null = null;

      function itemAt(x: number, y: number) {
        const item = document.elementFromPoint(x, y)?.closest<HTMLElement>('.lg-menu__item:not(:disabled)') ?? null;
        return item && contentElement?.contains(item) ? item : null;
      }

      function light(next: HTMLElement | null) {
        if (next === hot) return;
        hot?.removeAttribute('data-active');
        hot = next;
        if (hot) {
          hot.setAttribute('data-active', '');
          haptic();
        }
      }

      function down(event: PointerEvent) {
        if (!open.value || !event.isPrimary || event.button !== 0) return;
        held = event.pointerId;
        light(itemAt(event.clientX, event.clientY));
      }

      function move(event: PointerEvent) {
        if (event.pointerId === held) light(itemAt(event.clientX, event.clientY));
      }

      function clear() {
        held = null;
        light(null);
      }

      function up(event: PointerEvent) {
        if (event.pointerId !== held) return;
        const target = hot;
        clear();
        const item = target ? props.items[Number(target.dataset.index)] : undefined;
        if (item && !item.disabled && open.value) {
          event.preventDefault();
          select(item, false);
        }
      }

      function cancel(event: PointerEvent) {
        if (event.pointerId === held) clear();
      }

      function hold(event: TouchEvent) {
        if (held !== null && event.cancelable) event.preventDefault();
      }

      surfaceElement.addEventListener('pointerdown', down);
      surfaceElement.addEventListener('touchmove', hold, { passive: false });
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
      window.addEventListener('blur', clear);
      cleanup(() => {
        clear();
        motion.destroy();
        animation = undefined;
        surfaceElement.removeEventListener('pointerdown', down);
        surfaceElement.removeEventListener('touchmove', hold);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        window.removeEventListener('blur', clear);
      });
    }, { flush: 'post' });

    watch(() => [props.width, props.align], () => animation?.refresh(), { flush: 'post' });

    watchPostEffect(cleanup => {
      if (!open.value) return;
      function outside(event: PointerEvent) {
        if (!anchor.value?.contains(event.target as Node)) setOpen(false);
      }
      function key(event: KeyboardEvent) {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        setOpen(false);
        triggerElement()?.focus({ preventScroll: true });
        event.preventDefault();
      }
      document.addEventListener('pointerdown', outside, true);
      window.addEventListener('keydown', key);
      cleanup(() => {
        document.removeEventListener('pointerdown', outside, true);
        window.removeEventListener('keydown', key);
      });
    });

    return () => h('span', {
      ...attrs,
      ref: anchor,
      class: ['lg-menu-anchor', props.className, attrs.class],
      'data-align': props.align,
    }, [
      h(GlassButton, {
        size: props.size,
        icon: slots.icon?.() ?? props.icon,
        'aria-label': props.ariaLabel,
        'aria-haspopup': 'menu',
        'aria-expanded': open.value,
        onClick: () => setOpen(!open.value),
      }),
      rendered.value ? h('div', { ref: surface, class: 'lg-menu-surface' }, [
        h('div', { ref: panel, class: 'lg-glass lg-menu', 'data-liquid-glass': '', 'aria-hidden': 'true' }),
        h('div', { ref: content, class: 'lg-menu__content', role: 'menu', 'aria-label': props.ariaLabel }, props.items.map((item, index) =>
          h('button', {
            key: index,
            type: 'button',
            role: item.checked === undefined ? 'menuitem' : 'menuitemradio',
            'aria-checked': item.checked,
            class: 'lg-menu__item',
            'data-destructive': item.destructive ? '' : undefined,
            'data-index': index,
            disabled: item.disabled,
            onClick: (event: MouseEvent) => {
              // Pointer picks were already handled on release.
              if (event.detail === 0) select(item, true);
            },
          }, [
            item.icon != null ? h('span', { class: 'lg-menu__icon' }, [item.icon]) : null,
            h('span', { class: 'lg-menu__label' }, [item.label]),
            item.checked ? h('span', { class: 'lg-menu__check' }, [slots.check?.() ?? props.check ?? tick()]) : null,
          ]),
        )),
      ]) : null,
    ]);
  },
});
</script>
