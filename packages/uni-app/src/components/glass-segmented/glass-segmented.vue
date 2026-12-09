<script setup lang="ts">
import { computed } from 'vue';
import NativeLensTrack from '../../platform/mini-program/NativeLensTrack.vue';

defineOptions({ options: { virtualHost: true } });

interface SegmentedOption {
  label: string;
  icon?: string;
  activeIcon?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<{
  options: readonly (string | SegmentedOption)[];
  value?: number;
  size?: 'sm' | 'md';
  intensity?: number;
  dark?: boolean;
  disabled?: boolean;
  tint?: string;
  className?: string;
  ariaLabel?: string;
}>(), { value: 0, size: 'md', ariaLabel: 'Options' });

const emit = defineEmits<{
  'update:value': [index: number];
  change: [index: number];
}>();

const items = computed(() => props.options.map(option => typeof option === 'string' ? { label: option } : option));

function select(index: number) {
  emit('update:value', index);
  emit('change', index);
}
</script>

<template>
  <NativeLensTrack
    variant="segmented"
    :items="items"
    :index="value"
    :size="size"
    :dark="dark"
    :disabled="disabled"
    :tint="tint"
    :aria-label="ariaLabel"
    :class-name="className"
    :has-icon-slot="Boolean($slots.icon)"
    @select="select"
  >
    <template #icon="{ item, index, active }">
      <slot name="icon" :item="item" :index="index" :active="active">
        <image
          v-if="(active && item.activeIcon) || item.icon"
          :src="(active && item.activeIcon) || item.icon"
          class="mp-segmented__image"
          mode="aspectFit"
          aria-hidden="true"
        />
      </slot>
    </template>
  </NativeLensTrack>
</template>

<style scoped>
.mp-segmented__image { display: block; width: 100%; height: 100%; }
</style>
