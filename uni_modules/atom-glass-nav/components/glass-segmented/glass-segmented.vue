<script lang="ts">
import '../../styles/base.css';
import '../../styles/lens-track.css';
import { computed, defineComponent, h, type PropType } from 'vue';
import { LensTrack } from '../internal/lens-track';
import type { GlassSegmentedOption, GlassSegmentedProps } from './types';

export default defineComponent({
  name: 'GlassSegmented',
  inheritAttrs: false,
  props: {
    options: { type: Array as PropType<GlassSegmentedProps['options']>, required: true },
    value: { type: Number, required: true },
    size: { type: String as PropType<GlassSegmentedProps['size']>, default: 'md' },
    intensity: { type: Number, default: 5 },
    className: String,
    ariaLabel: String,
  },
  emits: {
    change: (value: number) => Number.isInteger(value),
    'update:value': (value: number) => Number.isInteger(value),
  },
  setup(props, { attrs, emit }) {
    const items = computed<GlassSegmentedOption[]>(() =>
      props.options.map(option => typeof option === 'string' ? { label: option } : option),
    );
    const labels = computed(() => items.value.map(item => item.label));

    return () => h(LensTrack, {
      ...attrs,
      'aria-label': props.ariaLabel,
      variant: 'segmented',
      index: props.value,
      intensity: props.intensity,
      labels: labels.value,
      class: [props.size === 'sm' && 'lg-track--sm', props.className, attrs.class],
      onSelect(value: number) {
        emit('update:value', value);
        emit('change', value);
      },
    }, {
      item: ({ index }: { index: number }) => {
        const item = items.value[index];
        return [
          item.icon == null ? null : h('span', { class: 'lg-nav__icon' }, [item.icon]),
          h('span', { class: 'lg-nav__label' }, item.label),
        ];
      },
    });
  },
});
</script>
