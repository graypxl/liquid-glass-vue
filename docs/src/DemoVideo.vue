<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps<{ label?: string }>();

const video = ref<HTMLVideoElement | null>(null);
let observer: IntersectionObserver | undefined;
onMounted(() => {
  const element = video.value;
  if (!element) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (element.preload !== 'auto') element.preload = 'auto';
      if (!still) void element.play().catch(() => {});
    } else {
      element.pause();
    }
  }, { rootMargin: '200px 0px' });
  observer.observe(element);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <video
    ref="video"
    class="demo-video"
    poster="/video/demo-poster.jpg"
    width="2440"
    height="1652"
    muted
    loop
    playsinline
    controls
    preload="none"
    :aria-label="label ?? 'Screen recording of the Liquid Glass playground: buttons, sliders, switches, tab bar, menu and sheet in use'"
  >
    <source src="/video/demo.webm" type='video/webm; codecs="av01.0.12M.08"' />
    <source src="/video/demo.mp4" type="video/mp4" />
  </video>
</template>
