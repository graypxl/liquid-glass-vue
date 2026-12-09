<script lang="ts">
import '../../styles/base.css';
import '../../styles/lens-track.css';
import { computed, defineComponent, h, type PropType } from 'vue';
import { LensTrack } from '../internal/lens-track';
import type { GlassNavItem } from '../../types';

export default defineComponent({
  name: 'GlassNav',
  inheritAttrs: false,
  props: {
    items: { type: Array as PropType<readonly GlassNavItem[]>, required: true },
    activeIndex: { type: Number, default: 0 },
    intensity: { type: Number, default: 5 },
    showLabels: { type: Boolean, default: true },
    className: String,
    ariaLabel: { type: String, default: 'Tabs' },
  },
  emits: {
    change: (index: number) => Number.isInteger(index),
    'update:activeIndex': (index: number) => Number.isInteger(index),
  },
  setup(props, { attrs, emit }) {
    const hasIcons = computed(() => props.items.some(item => item.icon != null));
    const iconsOnly = computed(() => hasIcons.value && !props.showLabels);
    const labels = computed(() => props.items.map(item => item.label));

    return () => h(LensTrack, {
      ...attrs,
      'aria-label': props.ariaLabel,
      variant: 'tabbar',
      index: props.activeIndex,
      intensity: props.intensity,
      labels: labels.value,
      class: [
        'lg-nav',
        !hasIcons.value && 'lg-track--labels-only',
        iconsOnly.value && 'lg-track--icons-only',
        props.className,
        attrs.class,
      ],
      onSelect(next: number) {
        emit('update:activeIndex', next);
        emit('change', next);
      },
    }, {
      item: ({ index }: { index: number }) => {
        const item = props.items[index];
        const icon = item.icon == null ? null : h('span', { class: 'lg-nav__icon' }, [item.icon]);
        const artwork = icon && item.activeIcon != null
          ? h('span', { class: 'lg-nav__icons' }, [
              h('span', { class: 'lg-nav__icon lg-nav__icon--idle' }, [item.icon]),
              h('span', { class: 'lg-nav__icon lg-nav__icon--active' }, [item.activeIcon]),
            ])
          : icon;

        return [
          artwork,
          iconsOnly.value ? null : h('span', { class: 'lg-nav__label' }, item.label),
        ];
      },
    });
  },
});
</script>
