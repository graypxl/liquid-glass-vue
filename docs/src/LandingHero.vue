<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { GlassButton } from '../../packages/vue/src';
import PhoneAvatar from '../../examples/showcase/PhoneAvatar.vue';
import ShowcaseHost from '../../examples/showcase/ShowcaseHost.vue';
import { albumCover, homeRows, profileThumb, rings, widgets } from '../../examples/showcase/phone-data';
import LandingInstallCommand from './LandingInstallCommand.vue';
import { brand, icon } from './icons';
import { landingLinks } from './landing-links';
import { setupPrompt } from './landing-install';
import { tr } from './landing-locale';
import { landingStickers } from './landing-stickers';
import './landing-hero.css';

const props = defineProps<{ base: string; mode: 'light' | 'dark' }>();
const docs = computed(() => props.base + 'docs/');

const previewOverride = ref<'light' | 'dark'>();
const previewMode = computed({
  get: () => previewOverride.value ?? props.mode,
  set: mode => { previewOverride.value = mode; },
});

const title = [
  tr('Liquid Glass', '液态玻璃'),
  tr(' for Website', '组件库'),
  tr('with Vue 3', '适用于 Vue 3'),
];

const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(setupPrompt);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copied.value = false; }, 1600);
  } catch {
    // The full prompt remains selectable in Get Started.
  }
}

onBeforeUnmount(() => clearTimeout(copyTimer));

const stickerUrl = (name: string) => props.base + 'stickers/' + name + '.webp';
let preloaded = false;
let lastSticker = -1;

function sprinkle(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!(event.target instanceof Element)) return;
  const letter = event.target.closest<HTMLElement>('[data-ch]');
  if (!letter || letter.hasAttribute('data-pop')) return;
  if (!preloaded) {
    preloaded = true;
    for (const asset of landingStickers) new Image().src = stickerUrl(asset);
  }

  let next = Math.floor(Math.random() * landingStickers.length);
  if (next === lastSticker) next = (next + 1) % landingStickers.length;
  lastSticker = next;

  const sticker = document.createElement('img');
  sticker.className = 'sprinkle__sticker';
  sticker.alt = '';
  sticker.draggable = false;
  sticker.src = stickerUrl(landingStickers[next]);
  sticker.style.setProperty('--tilt', Math.round(Math.random() * 40 - 20) + 'deg');
  letter.setAttribute('data-pop', '');
  letter.appendChild(sticker);
  sticker.addEventListener('animationend', () => {
    sticker.remove();
    letter.removeAttribute('data-pop');
  }, { once: true });
}
</script>

<template>
  <section id="top" class="hero" aria-labelledby="landing-title">
    <div class="hero__copy">
      <h1 id="landing-title" class="hero__title" :aria-label="tr('Liquid Glass for Website with Vue 3', '适用于 Vue 3 的液态玻璃组件库')" @pointerover="sprinkle">
        <span
          v-for="(part, index) in title"
          :id="index === 0 ? 'hero-title' : undefined"
          :key="part"
          :class="{ 'hero__title-text': index === 0, 'hero__title-by': index === 2 }"
          aria-hidden="true"
        >
          <template v-for="(word, position) in part.split(/(\s+)/)" :key="position">
            <template v-if="/^\s+$/.test(word)">{{ word }}</template>
            <span v-else class="sprinkle__word">
              <span v-for="(letter, character) in Array.from(word)" :key="character" data-ch>{{ letter }}</span>
            </span>
          </template>
        </span>
      </h1>
      <div class="hero__install">
        <LandingInstallCommand />
        <GlassButton
          :variant="copied ? 'tinted' : 'glass'"
          :icon="icon(copied ? 'check-bold' : 'copy-bold', 16)"
          @click="copyPrompt"
        >
          {{ copied ? tr('Copied, paste it into your AI agent', '已复制，可粘贴到 AI 助手') : tr('Copy setup prompt for AI agents', '复制 AI 安装提示词') }}
        </GlassButton>
      </div>
      <p class="hero__lede">{{ tr('Apple-Style Liquid Glass Components for Vue 3 and uni-app H5. MIT Licensed.', '适用于 Vue 3 和 uni-app H5 的 Apple 风格液态玻璃组件，采用 MIT 许可证。') }}</p>
      <div class="hero__ctas">
        <GlassButton variant="tinted" tint="#a371f7" :icon="brand('github', 18)" :href="landingLinks.github" target="_blank" rel="noreferrer">GitHub</GlassButton>
        <GlassButton variant="tinted" tint="#e5484d" :icon="brand('npm', 16)" :href="landingLinks.npm" target="_blank" rel="noreferrer">npm</GlassButton>
        <GlassButton variant="tinted" :icon="brand('docs', 18)" :href="docs">{{ tr('Documentation', '组件文档') }}</GlassButton>
        <GlassButton v-if="landingLinks.support" variant="filled" tint="#ff375f" :icon="icon('heart-bold', 18)" :href="landingLinks.support" target="_blank" rel="noreferrer">{{ tr('Support', '支持项目') }}</GlassButton>
      </div>
      <p class="hero__hint">{{ tr('Best Experienced in Chrome or Edge on a Laptop or Android, or Safari on iOS 26 and macOS 26. Older iPhones Get a Simpler Lens.', '建议在笔记本电脑或 Android 设备上使用 Chrome 或 Edge，也可在 iOS 26 和 macOS 26 上使用 Safari。较早的 iPhone 会显示简化的玻璃效果。') }}</p>
    </div>

    <div class="hero__stage" data-testid="landing-preview">
      <div class="hero__phones phone-playground">
        <div
          v-for="side in ['left', 'right']"
          :key="side"
          class="device device--ghost preview-scope"
          :class="'device--ghost-' + side"
          :data-theme="previewMode"
          aria-hidden="true"
          inert
        >
          <div class="device__screen">
            <div class="status"><span class="status__island" /></div>
            <div class="mock-app" :data-theme="previewMode">
              <div class="device__feed">
                <div class="home">
                  <div class="home__grid">
                    <img class="home__widget home__widget--picture" :src="widgets.focus.src" alt="" decoding="async">
                    <div class="home__widget home__widget--rings">
                      <svg viewBox="0 0 100 100">
                        <g v-for="ring in rings" :key="ring.radius">
                          <circle cx="50" cy="50" :r="ring.radius" class="home__ring-track" />
                          <circle cx="50" cy="50" :r="ring.radius" :stroke="ring.color" :stroke-dasharray="ring.dash" />
                        </g>
                      </svg>
                      <span class="home__rings-label">{{ tr('8,240 steps', '8,240 步') }}</span>
                    </div>
                    <img class="home__widget home__widget--picture" :src="widgets.calories.src" alt="" decoding="async">
                    <div class="home__widget home__widget--album">
                      <img :src="albumCover" alt="" decoding="async">
                      <strong class="home__value">{{ tr('Los Angeles', '洛杉矶') }}</strong>
                      <span class="home__label">{{ tr('18 photos', '18 张照片') }}</span>
                    </div>
                    <img class="home__widget home__widget--picture" :src="widgets.nextUp.src" alt="" decoding="async">
                    <img class="home__widget home__widget--picture" :src="widgets.recording.src" alt="" decoding="async">
                  </div>
                  <ul class="home__list">
                    <li v-for="row in homeRows" :key="row.title">
                      <div class="home__row-button">
                        <PhoneAvatar :thumb="row.thumb" class="home__avatar" />
                        <span class="home__text"><strong>{{ row.title }}</strong><span :data-unread="row.unread ? '' : undefined">{{ row.text }}</span></span>
                        <span class="home__time"><span v-if="row.unread" class="home__dot" />{{ row.time }}</span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
              <div class="device__top">
                <span class="device__brand">{{ tr('Home', '首页') }}</span>
                <PhoneAvatar :thumb="profileThumb" class="device__me" />
              </div>
            </div>
          </div>
        </div>
        <ShowcaseHost v-model:preview-mode="previewMode" embedded />
      </div>
    </div>
  </section>
</template>
