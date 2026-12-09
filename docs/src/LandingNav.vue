<script setup lang="ts">
import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue';
import { GlassButton, useRefraction } from '../../packages/vue/src';
import { brand, icon } from './icons';
import { landingLinks } from './landing-links';
import { isChinese, tr } from './landing-locale';

defineProps<{ mode: 'light' | 'dark' }>();
defineEmits<{ toggleTheme: [] }>();

const locationSuffix = ref(location.search + location.hash);
const alternateLanguagePath = isChinese ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}zh/`;
const alternateLanguageUrl = computed(() => alternateLanguagePath + locationSuffix.value);

const bar = ref<HTMLDivElement | null>(null);
const brandLabel = ref<HTMLSpanElement | null>(null);
const themeIcons = h('span', { class: 'nav__theme-icons' }, [icon('sun-fill', 18), icon('moon-fill', 17)]);

useRefraction(bar, () => ({ kind: 'surface', bezel: 14, thickness: 22, strength: 1.3 }));

onMounted(() => {
  const nav = bar.value;
  const label = brandLabel.value;
  const title = document.getElementById('hero-title');
  if (!nav || !label || !title) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const native = CSS.supports('animation-timeline: scroll()') && !reduced;
  let frame = 0;
  let distance = 1;
  let x = 0;
  let y = 0;
  let scale = 1;

  function measure() {
    root.dataset.morph = 'measure';
    const progress = nav!.style.getPropertyValue('--p') || '0';
    nav!.style.setProperty('--p', '1');
    title!.style.transform = 'none';
    const from = title!.getBoundingClientRect();
    const to = label!.getBoundingClientRect();
    const top = from.top + window.scrollY;
    scale = parseFloat(getComputedStyle(label!).fontSize) / parseFloat(getComputedStyle(title!).fontSize);
    distance = Math.max(260, top + 60);
    x = to.left - from.left;
    y = to.top + to.height / 2 - (top - distance) - from.height * scale / 2;
    nav!.style.setProperty('--brand-w', `${label!.scrollWidth}px`);
    root.style.setProperty('--fly-distance', `${distance}px`);
    root.style.setProperty('--fly-x', `${x}px`);
    root.style.setProperty('--fly-y', `${y}px`);
    root.style.setProperty('--fly-k', String(scale));
    nav!.style.setProperty('--p', progress);
    title!.style.transform = '';
    void nav!.offsetWidth;
    root.dataset.morph = native ? 'native' : 'script';
  }

  function paint() {
    frame = 0;
    const t = Math.min(1, Math.max(0, window.scrollY / distance));
    const eased = reduced ? Number(t >= 1) : t * t * (3 - 2 * t);
    const docked = eased >= 0.995;
    nav!.dataset.brand = docked ? 'shown' : '';
    title!.toggleAttribute('data-docked', docked);
    nav!.style.setProperty('--p', eased > 0.5 ? '1' : '0');
    if (native) return;
    title!.style.transform = `translate(${x * eased}px, ${y * eased}px) scale(${1 - (1 - scale) * eased})`;
    title!.style.opacity = docked ? '0' : '';
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function resize() {
    measure();
    paint();
  }

  resize();
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('scrollend', schedule, { signal });
  window.addEventListener('hashchange', () => {
    locationSuffix.value = location.search + location.hash;
    schedule();
  }, { signal });
  window.addEventListener('resize', resize, { signal });
  void document.fonts.ready.then(() => {
    if (!signal.aborted) resize();
  });

  stop = () => {
    events.abort();
    cancelAnimationFrame(frame);
    delete root.dataset.morph;
    title.style.transform = '';
    title.style.opacity = '';
    title.removeAttribute('data-docked');
    delete nav.dataset.brand;
  };
});

let stop: (() => void) | undefined;
onBeforeUnmount(() => stop?.());
</script>

<template>
  <header class="nav-wrap">
    <div ref="bar" class="lg-glass lg-glass--host nav">
      <a class="nav__brand" href="#top" :aria-label="tr('Liquid Glass home', 'Liquid Glass 首页')">
        <span ref="brandLabel">Liquid Glass</span>
      </a>
      <nav class="nav__links" :aria-label="tr('Sections', '页面导航')">
        <a href="#components">{{ tr('Components', '组件') }}</a>
        <a href="#refraction">{{ tr('Playground', '交互演示') }}</a>
      </nav>
      <div class="nav__actions">
        <GlassButton
          size="sm" class="nav__theme" :data-mode="mode" :icon="themeIcons"
          :aria-label="mode === 'dark' ? tr('Switch to light mode', '切换为浅色模式') : tr('Switch to dark mode', '切换为深色模式')"
          @click="$emit('toggleTheme')"
        />
        <GlassButton
          size="sm" class="nav__github" aria-label="GitHub" :icon="brand('github', 18)"
          :href="landingLinks.github" target="_blank"
        />
        <GlassButton
          size="sm" class="nav__locale" :href="alternateLanguageUrl" :hreflang="isChinese ? 'en' : 'zh-CN'"
          :lang="isChinese ? 'en' : 'zh-CN'" rel="alternate"
          :aria-label="tr('Switch to Simplified Chinese', '切换至英语')"
        >{{ tr('中文', 'English') }}</GlassButton>
        <GlassButton size="sm" variant="filled" href="#install">{{ tr('Install', '安装') }}</GlassButton>
        <GlassButton
          v-if="landingLinks.support" size="sm" variant="filled" tint="#ff375f" class="nav__donate"
          :href="landingLinks.support" target="_blank" rel="noreferrer"
        >{{ tr('Support', '支持') }}</GlassButton>
      </div>
    </div>
  </header>
</template>
