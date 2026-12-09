<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';

const frame = ref<HTMLDivElement>();
const body = ref<HTMLDivElement>();
let cleanup: (() => void) | undefined;

onMounted(() => {
  const element = frame.value;
  const content = body.value;
  const sheet = element?.closest<HTMLElement>('.lg-sheet');
  const layer = sheet?.parentElement;
  if (!element || !content || !sheet || !layer) return;

  const fit = () => {
    const bounds = layer.getBoundingClientRect();
    const top = element.getBoundingClientRect().top;
    const offset = top - sheet.getBoundingClientRect().top;
    const height = Math.max(0, bounds.bottom - top, bounds.height / 2 - offset);
    element.style.height = `${height}px`;
  };

  const scrollBody = (event: PointerEvent) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('button, input, textarea, a, [role="slider"], [role="switch"]')) return;
    if (sheet.hasAttribute('data-raised') && content.scrollTop > 0) event.stopPropagation();
  };

  fit();
  const motion = new MutationObserver(fit);
  motion.observe(sheet, { attributes: true, attributeFilter: ['style'] });
  const resize = new ResizeObserver(fit);
  resize.observe(layer);
  content.addEventListener('pointerdown', scrollBody);
  cleanup = () => {
    motion.disconnect();
    resize.disconnect();
    content.removeEventListener('pointerdown', scrollBody);
  };
});

onBeforeUnmount(() => cleanup?.());
</script>

<template>
  <div ref="frame" class="sheet-frame">
    <div ref="body" class="sheet-frame__body"><slot /></div>
    <div class="sheet-frame__footer"><slot name="footer" /></div>
  </div>
</template>

<style scoped>
:global(.lg-sheet--detents.lg-glass:has(.sheet-frame)) { overflow: hidden; touch-action: pan-y; }
:global(.lg-sheet--detents.lg-glass:not([data-raised]):has(.sheet-frame)),
:global(.lg-sheet--detents:not([data-raised]) .sheet-frame__body) { touch-action: none; }
:global(.lg-sheet__content:has(> .sheet-frame)) { padding-bottom: 0; }
.sheet-frame { display: flex; flex-direction: column; min-height: 0; }
.sheet-frame__body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.sheet-frame__footer { flex: none; padding: 14px 0 max(16px, env(safe-area-inset-bottom)); }
</style>
