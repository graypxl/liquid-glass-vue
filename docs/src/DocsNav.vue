<script setup lang="ts">
import { h } from 'vue';
import { GlassButton } from '../../src';
import { brand, icon } from './icons';
import { landingLinks } from './landing-links';

defineProps<{ theme: 'light' | 'dark' }>();
defineEmits<{ 'update:theme': [theme: 'light' | 'dark'] }>();
const themeIcons = h('span', { class: 'nav__theme-icons' }, [icon('sun-fill', 18), icon('moon-fill', 17)]);
const home = import.meta.env.BASE_URL;
</script>

<template>
  <nav class="docs__nav" aria-label="Documentation">
    <GlassButton size="sm" class="docs__back" :icon="icon('arrow-left-bold', 15)" :href="home">Live demo</GlassButton>
    <GlassButton v-if="landingLinks.github" size="sm" :icon="brand('github', 16)" :href="landingLinks.github" target="_blank">GitHub</GlassButton>
    <GlassButton v-if="landingLinks.npm" size="sm" :icon="brand('npm', 15)" :href="landingLinks.npm" target="_blank">npm</GlassButton>
    <GlassButton
      size="sm" class="nav__theme docs__theme" :data-mode="theme" :icon="themeIcons"
      :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
      @click="$emit('update:theme', theme === 'dark' ? 'light' : 'dark')"
    />
  </nav>
</template>
