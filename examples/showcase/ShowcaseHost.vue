<script setup lang="ts">
import GlassShowcase from './GlassShowcase.vue';
import './glass-showcase.css';

defineProps<{ embedded?: boolean }>();
const previewMode = defineModel<'light' | 'dark'>('previewMode');
</script>

<template>
  <component :is="embedded ? 'div' : 'main'" class="phone-playground">
    <div class="device" aria-label="Interactive glass app">
      <span class="device__button device__button--action" aria-hidden="true" />
      <span class="device__button device__button--up" aria-hidden="true" />
      <span class="device__button device__button--down" aria-hidden="true" />
      <span class="device__button device__button--power" aria-hidden="true" />
      <div class="device__screen" data-testid="phone-screen">
        <div class="status" aria-hidden="true"><span class="status__island" /></div>
        <slot>
          <GlassShowcase v-model:preview-mode="previewMode" :start-on-home="embedded" />
        </slot>
      </div>
    </div>
  </component>
</template>
