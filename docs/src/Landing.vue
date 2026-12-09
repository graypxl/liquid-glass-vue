<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import LandingHero from './LandingHero.vue';
import LandingLower from './LandingLower.vue';
import LandingNav from './LandingNav.vue';
import LandingTiles from './LandingTiles.vue';
import { landingLinks } from './landing-links';
import { tr } from './landing-locale';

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
        <nav class="footer__links" :aria-label="tr('Footer', '页脚')">
          <a href="#components">{{ tr('Components', '组件') }}</a>
          <a href="#refraction">{{ tr('Playground', '交互演示') }}</a>
          <a href="#install">{{ tr('Install', '安装') }}</a>
          <a :href="`${base}docs/`">{{ tr('Documentation', '文档') }}</a>
          <a :href="`${base}llms.txt`">llms.txt</a>
          <a :href="landingLinks.npm" target="_blank" rel="noreferrer">npm</a>
          <a :href="landingLinks.github" target="_blank" rel="noreferrer">GitHub</a>
        </nav>
        <p class="footer__legal">{{ tr('MIT License · © 2026 · Not affiliated with Apple Inc.', 'MIT 许可证 · © 2026 · 与 Apple Inc. 无关联') }}</p>
      </div>
    </footer>
  </div>
</template>
