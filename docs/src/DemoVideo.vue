<script setup lang="ts">
import { useId } from 'vue';
import { tr } from './landing-locale';

const videoPath = import.meta.env.BASE_URL + 'video/';
const descriptionId = useId();
const label = tr('Liquid Glass app demo video', 'Liquid Glass 应用演示视频');
const description = tr(
  'The recording switches between Home, Archive, and Search, shows refraction over the music player, and compares an exposure edit with the original photo. It has an original instrumental score.',
  '视频切换首页、归档和搜索，展示音乐播放器的玻璃折射，并对比调整曝光前后的照片。视频包含原创器乐配乐。',
);
</script>

<template>
  <video
    class="demo-video"
    :poster="videoPath + 'demo-poster.jpg'"
    width="1440"
    height="976"
    playsinline
    controls
    preload="none"
    :aria-label="label"
    :aria-describedby="descriptionId"
  >
    <source :src="videoPath + 'demo.webm'" type='video/webm; codecs="vp9, opus"' />
    <source :src="videoPath + 'demo.mp4'" type="video/mp4" />
    <a :href="videoPath + 'demo.mp4'">{{ tr('Download the demo video', '下载演示视频') }}</a>
  </video>
  <p :id="descriptionId" hidden>{{ description }}</p>
</template>
