<script setup lang="ts">
import { computed, ref } from 'vue';
import { GlassSwitch } from '../../packages/vue/src';
import { icon } from './icons';
import { examples } from './examples';

const props = defineProps<{ guide: string; example: string; theme: 'light' | 'dark' }>();
const override = ref<'light' | 'dark'>();
const mode = computed(() => override.value ?? props.theme);
const preview = computed(() => examples[props.guide + ':' + props.example]);
const tall = computed(() => props.guide === 'sheet' || props.guide === 'menu');
const Sun = () => icon('sun-fill', 15);
const Moon = () => icon('moon-fill', 15);
</script>

<template>
  <div v-if="preview" class="docs__preview preview-scope" :data-theme="mode" :data-tall="tall ? '' : undefined" :aria-label="'Live example: ' + example">
    <div class="preview-theme-toggle">
      <Sun />
      <GlassSwitch
        :checked="mode === 'dark'" :aria-label="example + ' dark mode'"
        @change="dark => override = dark ? 'dark' : 'light'"
      />
      <Moon />
    </div>
    <component :is="preview" />
  </div>
</template>
