<script setup lang="ts">
import { useId } from 'vue';
import { tr } from './landing-locale';

const videoPath = import.meta.env.BASE_URL + 'video/';
const mediaRevision = '?v=e09e82e';
const descriptionId = useId();
const label = tr('Liquid Glass Playground demo video', 'Liquid Glass Playground 演示视频');
const description = tr(
  'A recording of the original Liquid Glass Playground showing light and dark themes, buttons, sliders, switches, the tab bar, menu, and bottom sheet, with original instrumental music.',
  '原版 Liquid Glass Playground 录屏，展示浅色和深色主题、按钮、滑块、开关、标签栏、菜单和底部弹层，配有原创器乐。',
);
</script>

<template>
  <video
    class="demo-video"
    :poster="videoPath + 'demo-poster.jpg' + mediaRevision"
    width="2440"
    height="1652"
    playsinline
    controls
    preload="none"
    :aria-label="label"
    :aria-describedby="descriptionId"
  >
    <source :src="videoPath + 'demo.webm' + mediaRevision" type='video/webm; codecs="av01.0.12M.08, opus"' />
    <source :src="videoPath + 'demo.mp4' + mediaRevision" type="video/mp4" />
    <a :href="videoPath + 'demo.mp4' + mediaRevision">{{ tr('Download the demo video', '下载演示视频') }}</a>
  </video>
  <p :id="descriptionId" hidden>{{ description }}</p>
</template>
