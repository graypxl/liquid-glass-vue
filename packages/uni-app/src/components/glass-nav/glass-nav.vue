<script setup lang="ts">
import NativeLensTrack from '../../platform/mini-program/NativeLensTrack.vue';

defineOptions({ options: { virtualHost: true } });

interface NavItem {
  label: string;
  icon?: string;
  activeIcon?: string;
  disabled?: boolean;
}

withDefaults(defineProps<{
  items: readonly NavItem[];
  activeIndex?: number;
  showLabels?: boolean;
  intensity?: number;
  dark?: boolean;
  disabled?: boolean;
  tint?: string;
  className?: string;
  ariaLabel?: string;
}>(), { activeIndex: 0, showLabels: true, ariaLabel: 'Tabs' });

const emit = defineEmits<{
  'update:activeIndex': [index: number];
  change: [index: number];
}>();

function select(index: number) {
  emit('update:activeIndex', index);
  emit('change', index);
}
</script>

<template>
  <NativeLensTrack
    variant="nav"
    :items="items"
    :index="activeIndex"
    :show-labels="showLabels"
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
          class="mp-nav__image"
          mode="aspectFit"
          aria-hidden="true"
        />
      </slot>
    </template>
  </NativeLensTrack>
</template>

<style scoped>
.mp-nav__image { display: block; width: 100%; height: 100%; }
</style>
