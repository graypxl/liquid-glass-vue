<script setup lang="ts">
import type { Thumb } from './phone-data';

defineProps<{ thumb: Thumb }>();
</script>

<template>
  <span :data-photo="thumb.photo ? '' : undefined" :data-round="thumb.round ? '' : undefined" aria-hidden="true">
    <img :src="thumb.src" alt="" decoding="async">
  </span>
</template>
