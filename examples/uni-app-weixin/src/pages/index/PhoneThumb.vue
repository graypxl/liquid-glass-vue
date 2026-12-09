<script setup lang="ts">
import type { Thumb } from '../../generated/phone-fixtures';

withDefaults(defineProps<{ thumb: Thumb; size?: number }>(), { size: 44 });
</script>

<template>
  <view
    class="phone-thumb"
    :class="{ 'phone-thumb--round': thumb.photo || thumb.round }"
    :style="{ width: size + 'px', height: size + 'px' }"
    aria-hidden="true"
  >
    <image class="phone-thumb__image" :src="thumb.src" :mode="thumb.photo ? 'aspectFill' : 'aspectFit'" />
  </view>
</template>

<style>
.phone-thumb {
  flex: none;
  overflow: hidden;
}

.phone-thumb--round { border-radius: 50%; }
.phone-thumb__image { display: block; width: 100%; height: 100%; }
</style>
