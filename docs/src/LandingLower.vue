<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watchPostEffect } from 'vue';
import { GlassButton, GlassSwitch, SPRINGS, createSpring, usePress, useRefraction } from '../../packages/vue/src';
import CodeBlock from './CodeBlock.vue';
import DemoVideo from './DemoVideo.vue';
import LandingPlayground from './LandingPlayground.vue';
import LandingInstallCommand from './LandingInstallCommand.vue';
import { icon } from './icons';
import { mountLensOptics } from './landing-lens-optics';
import { setupPrompt, quickSettings } from './landing-install';
import { landingLinks } from './landing-links';
import { isChinese, tr } from './landing-locale';

const props = defineProps<{ part: 'video' | 'playground' | 'install'; mode: 'light' | 'dark' }>();
const docs = `${import.meta.env.BASE_URL}docs/`;
const stage = ref<HTMLElement | null>(null);
const lens = ref<HTMLElement | null>(null);
const poster = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const override = ref<'light' | 'dark'>();
const stageMode = computed(() => override.value ?? props.mode);
const dark = ref<boolean>();
let themeTimer: ReturnType<typeof setTimeout> | undefined;

function setStageTheme(checked: boolean) {
  dark.value = checked;
  clearTimeout(themeTimer);
  themeTimer = setTimeout(() => {
    override.value = checked ? 'dark' : 'light';
    dark.value = undefined;
  }, 240);
}

const Sun = () => icon('sun-fill', 15);
const Moon = () => icon('moon-fill', 15);
usePress(lens, () => ({ grow: 0.12, lean: 0, stretch: 0.14 }));
useRefraction(lens, () => ({ kind: 'lens', zoom: 1.035, thickness: 64, bezel: 40, dispersion: 0.7 }), {
  mirror: poster,
  mirrorActive: () => stage.value?.dataset.optics !== 'ready',
});

watchPostEffect(cleanup => {
  const area = stage.value;
  const element = lens.value;
  if (!area || !element || !canvas.value) return;
  let grab: { id: number; dx: number; dy: number } | null = null;
  let px = 0;
  let py = 0;
  const paint = () => { element.style.transform = `translate(${px}px, ${py}px)`; };
  const x = createSpring(0, SPRINGS.drag, value => { px = value; paint(); });
  const y = createSpring(0, SPRINGS.drag, value => { py = value; paint(); });
  element.style.top = '0';
  element.style.left = '0';

  const settle = (nextX: number, nextY: number) => {
    x.tune(SPRINGS.release);
    y.tune(SPRINGS.release);
    x.set(Math.min(Math.max(0, area.clientWidth - element.offsetWidth), Math.max(0, nextX)));
    y.set(Math.min(Math.max(0, area.clientHeight - element.offsetHeight), Math.max(0, nextY)));
  };

  const center = () => {
    x.set((area.clientWidth - element.offsetWidth) / 2, true);
    y.set(20 + (parseFloat(getComputedStyle(area).getPropertyValue('--lens-drop')) || 0), true);
  };
  const down = (event: PointerEvent) => {
    if (grab || !event.isPrimary || event.button !== 0) return;
    const box = area.getBoundingClientRect();
    grab = { id: event.pointerId, dx: event.clientX - box.left - px, dy: event.clientY - box.top - py };
    element.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const box = area.getBoundingClientRect();
    const halfWidth = element.offsetWidth / 2;
    const halfHeight = element.offsetHeight / 2;
    x.tune(SPRINGS.drag);
    y.tune(SPRINGS.drag);
    x.set(Math.min(box.width - halfWidth, Math.max(-halfWidth, event.clientX - box.left - grab.dx)));
    y.set(Math.min(box.height - halfHeight, Math.max(-halfHeight, event.clientY - box.top - grab.dy)));
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== grab?.id) return;
    grab = null;
    settle(x.target, y.target);
  };
  const keydown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 64 : 24;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const offset = moves[event.key as keyof typeof moves];
    if (!offset) return;
    event.preventDefault();
    settle(x.target + offset[0], y.target + offset[1]);
  };
  center();
  const resize = new ResizeObserver(center);
  resize.observe(area);
  resize.observe(element);
  element.addEventListener('pointerdown', down);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', up);
  element.addEventListener('pointercancel', up);
  element.addEventListener('lostpointercapture', up);
  element.addEventListener('keydown', keydown);
  const stopOptics = mountLensOptics(area, element, canvas.value);
  cleanup(() => {
    stopOptics?.();
    x.stop();
    y.stop();
    resize.disconnect();
    element.removeEventListener('pointerdown', down);
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerup', up);
    element.removeEventListener('pointercancel', up);
    element.removeEventListener('lostpointercapture', up);
    element.removeEventListener('keydown', keydown);
  });
});

const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(setupPrompt);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copied.value = false; }, 1600);
  } catch {
    // The prompt remains selectable when clipboard permission is denied.
  }
}

onBeforeUnmount(() => {
  clearTimeout(copyTimer);
  clearTimeout(themeTimer);
});
</script>

<template>
  <section v-if="part === 'video'" id="demo" class="showreel" aria-labelledby="showreel-title">
    <header class="section-head">
      <h2 id="showreel-title">{{ tr('Demo Video', '演示视频') }}</h2>
    </header>
    <DemoVideo :label="isChinese ? 'Liquid Glass 交互录屏，演示按钮、滑块、开关、标签栏、菜单和底部弹层' : undefined" />
  </section>

  <section v-else-if="part === 'playground'" id="refraction" class="lens-section" aria-labelledby="lens-section-title">
    <header class="section-head">
      <h2 id="lens-section-title">{{ tr('Playground', '交互演示') }}</h2>
    </header>
    <div ref="stage" class="lens-demo preview-scope" :data-theme="stageMode">
      <div class="preview-theme-toggle">
        <Sun />
        <GlassSwitch :checked="dark ?? (stageMode === 'dark')" :aria-label="tr('Refraction dark mode', '折射演示深色模式')" @change="setStageTheme" />
        <Moon />
      </div>
      <div ref="poster" class="lens-demo__poster" aria-hidden="true">
        <span class="lens-demo__title">Liquid Glass</span>
        <canvas ref="canvas" class="lens-demo__optics" />
      </div>
      <div
        ref="lens" class="lg-glass lens-demo__lens" role="img" tabindex="0"
        :aria-label="tr('Draggable Liquid Glass blob', '可拖动的液态玻璃镜片')" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      />
      <LandingPlayground :mode="stageMode" />
    </div>
  </section>

  <section v-else id="install" class="install" aria-labelledby="install-section-title">
    <header class="section-head">
      <h2 id="install-section-title">{{ tr('Get Started', '快速开始') }}</h2>
    </header>
    <LandingInstallCommand />
    <CodeBlock class="install__snippet" :data-snippet-theme="mode" :code="quickSettings" :label="tr('example component', '组件示例')" />
    <div class="install__links">
      <a class="install__docs" :href="docs">{{ tr('Documentation →', '使用文档 →') }}</a>
      <GlassButton :href="landingLinks.npm" target="_blank" rel="noreferrer">npm</GlassButton>
      <GlassButton :href="landingLinks.github" target="_blank" rel="noreferrer">GitHub</GlassButton>
    </div>

    <div class="agent">
      <header class="section-head"><h2>{{ tr('Prompt your AI agent.', '让 AI 助手接入组件') }}</h2></header>
      <div class="agent__card">
        <div class="agent__bar">
          <span class="agent__label">Claude Code · Codex · Cursor · Copilot</span>
          <GlassButton
            size="sm" :variant="copied ? 'tinted' : 'filled'"
            :icon="icon(copied ? 'check-bold' : 'copy-bold', 16)"
            @click="copyPrompt"
          >{{ copied ? tr('Copied', '已复制') : tr('Copy prompt', '复制提示词') }}</GlassButton>
        </div>
        <pre class="agent__prompt"><code>{{ setupPrompt }}</code></pre>
      </div>
    </div>
  </section>
</template>

<style scoped>
.install__snippet {
  --tok-keyword: #ad3da4;
  --tok-string: #c41a16;
  --tok-comment: #707f8c;
  --tok-tag: #0b4f79;
  --tok-attr: #815f03;
  --tok-number: #1c00cf;
  --tok-call: #3e6d74;
}

.install__snippet[data-snippet-theme='dark'] {
  --tok-keyword: #fc5fa3;
  --tok-string: #fc6a5d;
  --tok-comment: #7f8c98;
  --tok-tag: #5dd8ff;
  --tok-attr: #d9c97c;
  --tok-number: #d0bf69;
  --tok-call: #67b7a4;
}

.install__snippet :deep(.tok-keyword) { color: var(--tok-keyword); font-weight: 600; }
.install__snippet :deep(.tok-string) { color: var(--tok-string); }
.install__snippet :deep(.tok-comment) { color: var(--tok-comment); font-style: italic; }
.install__snippet :deep(.tok-tag) { color: var(--tok-tag); }
.install__snippet :deep(.tok-attr) { color: var(--tok-attr); }
.install__snippet :deep(.tok-number) { color: var(--tok-number); }
.install__snippet :deep(.tok-call) { color: var(--tok-call); }
</style>
