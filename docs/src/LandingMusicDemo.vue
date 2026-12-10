<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, watchPostEffect } from 'vue';
import { GlassButton, GlassCard, GlassSlider, useRefraction } from '../../packages/vue/src';
import { tr } from './landing-locale';
import { musicIcon } from './landing-music-icons';
import './landing-music.css';

const props = defineProps<{ active: boolean }>();
const asset = (file: string) => import.meta.env.BASE_URL + 'demo-music/' + file;
const artist = 'Liquid Glass';
const album = 'Glacial Studies';
const QuietIcon = () => musicIcon('quiet', 18);
const LoudIcon = () => musicIcon('loud', 18);
const tracks = [
  { id: 'crystal-current', title: 'Crystal Current', duration: 24 },
  { id: 'blue-hour', title: 'Blue Hour', duration: 26 },
  { id: 'quiet-tide', title: 'Quiet Tide', duration: 28 },
] as const;

type Repeat = 'off' | 'all' | 'one';
const media = ref<HTMLAudioElement | null>(null);
const index = ref(0);
const elapsed = ref(0);
const duration = ref<number>(tracks[0].duration);
const volume = ref(72);
const requested = ref(false);
const playing = ref(false);
const shuffle = ref(false);
const repeat = ref<Repeat>('all');
const favorites = ref(new Set<string>());
const queueOpen = ref(false);
const playbackError = ref('');
const track = computed(() => tracks[index.value]);
const favorite = computed(() => favorites.value.has(track.value.id));
const repeatLabel = computed(() => ({
  all: tr('Repeat all', '列表循环'),
  one: tr('Repeat one', '单曲循环'),
  off: tr('Repeat off', '关闭循环'),
})[repeat.value]);

let generation = 0;
let loadedTrack: string | undefined;
let pendingSeek: number | undefined;
let audioContext: AudioContext | undefined;
let audioGain: GainNode | undefined;
const played = new Set<number>();
const history: number[] = [];

function timeLabel(value: number) {
  const seconds = Math.max(0, Math.floor(value));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function loadTrack(element: HTMLAudioElement) {
  if (loadedTrack === track.value.id) return;
  loadedTrack = track.value.id;
  element.src = asset(loadedTrack + '.mp3');
}

function applyVolume(element: HTMLAudioElement) {
  const level = volume.value / 100;
  if (audioGain) audioGain.gain.value = level;
  else {
    try { element.volume = level; } catch { /* A locked element uses the gain node. */ }
  }
}

function enableAudio(element: HTMLAudioElement) {
  applyVolume(element);
  // iOS can leave media.volume at 1. A gain node applies the same setting.
  if (!audioContext && Math.abs(element.volume - volume.value / 100) > 0.01 && typeof AudioContext === 'function') {
    try {
      const context = new AudioContext();
      try {
        const gain = context.createGain();
        context.createMediaElementSource(element).connect(gain);
        gain.connect(context.destination);
        audioContext = context;
        audioGain = gain;
        applyVolume(element);
      } catch {
        void context.close().catch(() => {});
      }
    } catch {
      // The element can still play with the browser-managed volume.
    }
  }
  void audioContext?.resume().catch(() => {});
}

function pause() {
  generation++;
  requested.value = false;
  playing.value = false;
  media.value?.pause();
}

function start() {
  const element = media.value;
  if (!element || !props.active) return;
  playbackError.value = '';
  loadTrack(element);
  enableAudio(element);
  if (element.ended) seek(0);
  const token = ++generation;
  requested.value = true;
  void element.play().catch(() => {
    if (token !== generation) return;
    pause();
    playbackError.value = tr('Unable to play this track. Try again.', '无法播放此曲目，请重试。');
  });
}

function playPause() {
  if (requested.value) pause();
  else start();
}

function syncTime() {
  const element = media.value;
  if (!element) return;
  if (Number.isFinite(element.duration) && element.duration > 0) duration.value = element.duration;
  if (pendingSeek !== undefined && element.readyState >= 1) {
    element.currentTime = Math.min(pendingSeek, duration.value);
    pendingSeek = undefined;
  }
  if (pendingSeek === undefined) elapsed.value = Math.min(element.currentTime, duration.value);
}

function seek(value: number) {
  const element = media.value;
  if (!element || !props.active) return;
  const next = Math.min(duration.value, Math.max(0, value));
  elapsed.value = next;
  pendingSeek = next;
  loadTrack(element);
  if (element.readyState >= 1) syncTime();
}

function seekKey(event: KeyboardEvent) {
  const offsets: Record<string, number> = {
    ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5,
    PageUp: 30, PageDown: -30, Home: -duration.value, End: duration.value,
  };
  if (!Object.hasOwn(offsets, event.key)) return;
  event.preventDefault();
  seek(elapsed.value + offsets[event.key]);
}

function setVolume(value: number) {
  volume.value = value;
  if (media.value) applyVolume(media.value);
}

function changeTrack(next: number, autoplay = requested.value) {
  if (next === index.value) return;
  pause();
  index.value = next;
  elapsed.value = 0;
  pendingSeek = undefined;
  duration.value = track.value.duration;
  playbackError.value = '';
  if (media.value) loadTrack(media.value);
  if (autoplay) start();
}

function nextTrack(automatic = false) {
  let next: number;
  if (shuffle.value) {
    played.add(index.value);
    const available = tracks.map((_, i) => i).filter(i => !played.has(i));
    if (!available.length && automatic && repeat.value === 'off') return pause();
    if (!available.length) {
      played.clear();
      available.push(...tracks.map((_, i) => i).filter(i => i !== index.value));
    }
    next = available[Math.floor(Math.random() * available.length)];
  } else {
    next = index.value + 1;
    if (next === tracks.length && automatic && repeat.value === 'off') return pause();
    next %= tracks.length;
  }
  history.push(index.value);
  changeTrack(next, automatic || requested.value);
}

function previousTrack() {
  if (elapsed.value > 3) return seek(0);
  const previous = history.pop() ?? (index.value + tracks.length - 1) % tracks.length;
  if (previous === index.value) return seek(0);
  played.delete(index.value);
  changeTrack(previous);
}

function chooseTrack(next: number) {
  if (next === index.value) return playPause();
  history.push(index.value);
  played.add(index.value);
  changeTrack(next, true);
}

function switchShuffle() {
  shuffle.value = !shuffle.value;
  played.clear();
  history.length = 0;
}

function cycleRepeat() {
  repeat.value = repeat.value === 'all' ? 'one' : repeat.value === 'one' ? 'off' : 'all';
}

function toggleFavorite() {
  const id = track.value.id;
  if (favorites.value.has(id)) favorites.value.delete(id);
  else favorites.value.add(id);
}

function onPlaying() {
  if (!props.active || !requested.value) return pause();
  playing.value = true;
}

function onPause() {
  const element = media.value;
  if (!element?.paused) return;
  playing.value = false;
  if (!element.ended) requested.value = false;
}

function onError() {
  if (!requested.value) return;
  pause();
  playbackError.value = tr('Unable to load this track.', '无法加载此曲目。');
}

onBeforeUnmount(() => {
  pause();
  void audioContext?.close().catch(() => {});
});

const backdrop = ref<HTMLImageElement | null>(null);
const lens = ref<HTMLElement | null>(null);
const lensSpace = ref<HTMLElement | null>(null);
const deck = ref<HTMLElement | null>(null);
const deckHeight = ref(0);
const lensRestX = 0.78;
const lensX = ref(lensRestX);
const lensY = ref<number>();
const lensStyle = computed(() => ({
  '--music-lens-x': lensX.value,
  '--music-lens-target-y': lensY.value === undefined ? undefined : `calc(var(--music-lens-travel-y) * ${lensY.value})`,
}));
const dragging = ref(false);
let grip: { id: number; x: number; y: number; fromX: number; fromY: number; rangeX: number; rangeY: number } | undefined;

watch(() => props.active, active => {
  if (active) return;
  grip = undefined;
  dragging.value = false;
  pause();
}, { flush: 'sync' });

useRefraction(lens, () => ({
  kind: 'lens', zoom: 1.11, bezel: 49, thickness: 49, strength: 1.36, dispersion: 1, stretch: 0.14,
}), { enabled: () => props.active, mirror: backdrop });

watchPostEffect(cleanup => {
  const target = deck.value;
  if (!props.active || !target) return;
  const update = () => { if (target.offsetHeight > 0) deckHeight.value = target.offsetHeight; };
  update();
  const observer = new ResizeObserver(update);
  observer.observe(target);
  cleanup(() => observer.disconnect());
});

function lensRange() {
  if (!lens.value || !lensSpace.value) return;
  const box = lens.value.getBoundingClientRect();
  const space = lensSpace.value.getBoundingClientRect();
  const rangeY = Math.max(1, space.height - box.height);
  return {
    rangeX: Math.max(1, space.width - box.width),
    rangeY,
    fromY: (box.top - space.top) / rangeY,
  };
}

function lensDown(event: PointerEvent) {
  if (!props.active || !event.isPrimary || event.button !== 0 || grip) return;
  const range = lensRange();
  if (!range) return;
  grip = { id: event.pointerId, x: event.clientX, y: event.clientY, fromX: lensX.value, ...range };
  dragging.value = true;
  (event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId);
}

function lensMove(event: PointerEvent) {
  if (event.pointerId !== grip?.id) return;
  lensX.value = Math.min(1, Math.max(0, grip.fromX + (event.clientX - grip.x) / grip.rangeX));
  lensY.value = Math.min(1, Math.max(0, grip.fromY + (event.clientY - grip.y) / grip.rangeY));
}

function lensUp(event: PointerEvent) {
  if (event.pointerId !== grip?.id) return;
  grip = undefined;
  dragging.value = false;
}

function lensKey(event: KeyboardEvent) {
  const direction: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  };
  if (Object.hasOwn(direction, event.key)) {
    event.preventDefault();
    const [x, y] = direction[event.key];
    if (x) lensX.value = Math.min(1, Math.max(0, lensX.value + 0.08 * x));
    if (y) {
      const fromY = lensY.value ?? lensRange()?.fromY ?? 0;
      lensY.value = Math.min(1, Math.max(0, fromY + 0.08 * y));
    }
  } else if (event.key === 'Home' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    lensX.value = lensRestX;
    lensY.value = undefined;
  }
}
</script>

<template>
  <div
    class="music-scene"
    data-testid="landing-music-scene"
    :inert="!active"
    :style="deckHeight ? { '--music-deck-height': deckHeight + 'px' } : undefined"
  >
    <img ref="backdrop" class="music-scene__photo" :src="asset('ice.webp')" alt="" width="2048" height="1152">
    <div ref="lensSpace" class="music-scene__lens-space">
      <div
        ref="lens"
        class="music-scene__lens-position music-scene__lens lg-glass"
        data-testid="landing-music-lens-optic"
        aria-hidden="true"
        :style="lensStyle"
      />
      <button
        type="button"
        class="music-scene__lens-position music-scene__lens-grip"
        data-testid="landing-music-lens"
        :aria-label="tr('Move glass lens', '移动玻璃镜片')"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
        :data-dragging="dragging || undefined"
        :style="lensStyle"
        @pointerdown="lensDown"
        @pointermove="lensMove"
        @pointerup="lensUp"
        @pointercancel="lensUp"
        @lostpointercapture="lensUp"
        @keydown="lensKey"
      />
    </div>

    <div ref="deck" class="music-scene__deck">
      <GlassCard
        class="music-player"
        data-theme="dark"
        data-testid="landing-music-player"
        :data-state="playing ? 'playing' : 'paused'"
        :data-track="track.id"
        role="region"
        :aria-label="tr('Music player', '音乐播放器')"
        radius="30px"
        padding="14px 14px 12px"
        :intensity="8"
      >
        <audio
          ref="media"
          preload="metadata"
          :loop="repeat === 'one'"
          @loadedmetadata="syncTime"
          @durationchange="syncTime"
          @timeupdate="syncTime"
          @playing="onPlaying"
          @pause="onPause"
          @ended="nextTrack(true)"
          @error="onError"
        />
        <div class="music-player__now">
          <span class="music-player__cover" :data-art="track.id" aria-hidden="true" />
          <div class="music-player__meta">
            <p class="music-player__album">
              <span v-if="playing" class="music-player__eq" aria-hidden="true"><i /><i /><i /></span>
              <span>{{ album }}</span>
            </p>
            <p class="music-player__title">{{ track.title }}</p>
            <p class="music-player__artist">{{ artist }}</p>
          </div>
          <GlassButton
            class="music-player__plain music-player__favorite"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon(favorite ? 'favoriteFull' : 'favorite', 23)"
            :aria-label="tr('Favorite', '收藏')"
            :aria-pressed="favorite"
            @click="toggleFavorite"
          />
        </div>

        <div class="music-player__scrub" @keydown.capture="seekKey">
          <GlassSlider
            class="music-player__slider"
            :value="elapsed"
            :max="duration"
            :aria-label="tr('Seek', '播放进度')"
            :aria-valuetext="tr(timeLabel(elapsed) + ' of ' + timeLabel(duration), timeLabel(elapsed) + ' / ' + timeLabel(duration))"
            @update:value="seek"
          />
          <div class="music-player__times" aria-hidden="true">
            <span>{{ timeLabel(elapsed) }}</span>
            <span>−{{ timeLabel(duration - elapsed) }}</span>
          </div>
        </div>

        <div class="music-player__controls">
          <GlassButton
            class="music-player__plain music-player__toggle"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon('shuffle')"
            :aria-label="tr('Shuffle', '随机播放')"
            :aria-pressed="shuffle"
            @click="switchShuffle"
          />
          <GlassButton
            class="music-player__plain"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon('previous', 25)"
            :aria-label="tr('Previous track', '上一首')"
            @click="previousTrack"
          />
          <GlassButton
            class="music-player__play"
            size="lg"
            variant="filled"
            tint="#fff"
            :icon="musicIcon(requested ? 'pause' : 'play', 26)"
            :aria-label="requested ? tr('Pause', '暂停') : tr('Play', '播放')"
            @click="playPause"
          />
          <GlassButton
            class="music-player__plain"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon('next', 25)"
            :aria-label="tr('Next track', '下一首')"
            @click="nextTrack()"
          />
          <GlassButton
            class="music-player__plain music-player__toggle"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon(repeat === 'one' ? 'repeatOne' : 'repeat')"
            :aria-label="repeatLabel"
            :aria-pressed="repeat !== 'off'"
            @click="cycleRepeat"
          />
        </div>

        <div class="music-player__foot">
          <QuietIcon class="music-player__speaker" />
          <GlassSlider
            class="music-player__slider music-player__volume"
            :value="volume"
            :step="1"
            :aria-label="tr('Volume', '音量')"
            :aria-valuetext="volume + '%'"
            @update:value="setVolume"
          />
          <LoudIcon class="music-player__speaker" />
          <GlassButton
            class="music-player__plain music-player__toggle"
            variant="clear"
            :shimmer="false"
            :icon="musicIcon('queue', 19)"
            :aria-label="tr('Up next', '播放队列')"
            :aria-expanded="queueOpen"
            aria-controls="landing-music-queue"
            @click="queueOpen = !queueOpen"
          />
        </div>

        <div v-show="queueOpen" id="landing-music-queue" class="music-player__queue">
          <p class="music-player__queue-heading">{{ tr('Up next', '播放队列') }}</p>
          <ol>
            <li v-for="(item, i) in tracks" :key="item.id">
              <button
                type="button"
                class="music-player__track"
                :aria-current="i === index ? 'true' : undefined"
                @click="chooseTrack(i)"
              >
                <span class="music-player__thumb" :data-art="item.id" aria-hidden="true" />
                <span class="music-player__track-meta"><strong>{{ item.title }}</strong><span>{{ artist }}</span></span>
                <span v-if="i === index && playing" class="music-player__eq" aria-hidden="true"><i /><i /><i /></span>
                <span class="music-player__track-time">{{ timeLabel(item.duration) }}</span>
              </button>
            </li>
          </ol>
        </div>
        <p v-if="playbackError" class="music-player__error" role="status">{{ playbackError }}</p>
      </GlassCard>
    </div>
  </div>
</template>
