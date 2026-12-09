<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import LandingHero from './LandingHero.vue';
import LandingLower from './LandingLower.vue';
import LandingNav from './LandingNav.vue';
import LandingTiles from './LandingTiles.vue';
import { landingLinks } from './landing-links';

const base = import.meta.env.BASE_URL;
const mode = ref<'light' | 'dark'>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

function toggleTheme() {
  mode.value = mode.value === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode.value;
  document.getElementById('theme-color')?.setAttribute('content', mode.value === 'dark' ? '#000000' : '#ffffff');
  try {
    localStorage.setItem('lg-theme', mode.value);
  } catch { /* Keep the theme for this visit when storage is unavailable. */ }
}

onMounted(async () => {
  if (!location.hash) return;
  await nextTick();
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
});
</script>

<template>
  <div class="home-site">
    <LandingNav :mode="mode" @toggle-theme="toggleTheme" />
    <main>
      <LandingHero :base="base" :mode="mode" />
      <LandingLower part="video" :mode="mode" />
      <LandingTiles :mode="mode" />
      <LandingLower part="playground" :mode="mode" />
      <LandingLower part="install" :mode="mode" />
    </main>
    <footer class="footer">
      <div class="footer__inner">
        <p class="footer__brand">Liquid Glass</p>
        <nav class="footer__links" aria-label="Footer">
          <a href="#components">Components</a>
          <a href="#refraction">Playground</a>
          <a href="#install">Install</a>
          <a :href="`${base}docs/`">Documentation</a>
          <a :href="`${base}llms.txt`">llms.txt</a>
          <a v-if="landingLinks.npm" :href="landingLinks.npm" target="_blank" rel="noreferrer">npm</a>
          <a v-if="landingLinks.github" :href="landingLinks.github" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
        <p class="footer__legal">MIT License · Liquid Glass for Vue 3</p>
      </div>
    </footer>
  </div>
</template>
