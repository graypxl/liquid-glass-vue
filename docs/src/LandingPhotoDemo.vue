<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { GlassButton, GlassCard, GlassSegmented, GlassSheet, GlassSlider } from '../../packages/vue/src';
import { icon } from './icons';
import { tr } from './landing-locale';

const props = defineProps<{ active: boolean }>();
const editor = ref<HTMLElement>();
const settingsOpen = ref(false);
const showOriginal = ref(false);
const selectedTool = ref(0);
const photo = import.meta.env.BASE_URL + 'demo-photo/coastal-road.webp';
const tools = [
  { label: tr('Exposure', '曝光'), min: -1.5, max: 1.5, step: .05, precision: 2, unit: ' EV' },
  { label: tr('Contrast', '对比度'), min: -50, max: 50, step: 1, precision: 0, unit: '' },
  { label: tr('Warmth', '色温'), min: -50, max: 50, step: 1, precision: 0, unit: '' },
] as const;
const toolLabels = tools.map(tool => tool.label);

const edits = ref([.35, 0, 0]);
const selected = computed(() => tools[selectedTool.value]);
const amount = computed({
  get: () => edits.value[selectedTool.value],
  set: (value: number) => {
    edits.value[selectedTool.value] = value;
    showOriginal.value = false;
  },
});
const filtered = computed(() => {
  if (showOriginal.value) return 'none';
  const [exposure, contrast] = edits.value;
  return `brightness(${(2 ** exposure).toFixed(4)}) contrast(${1 + contrast / 100})`;
});
const warmth = computed(() => showOriginal.value ? 0 : edits.value[2]);
const originalLabel = tr('Show original', '查看原图');
const settingsLabel = tr('Photo settings', '照片设置');
const title = tr('Coastal Road', '海岸公路');

function formatAmount(value: number, index: number) {
  const { precision, unit } = tools[index];
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return sign + Math.abs(value).toFixed(precision) + unit;
}

function reset() {
  edits.value = [0, 0, 0];
  showOriginal.value = false;
  settingsOpen.value = false;
}

watch(() => props.active, (active) => {
  if (!active) settingsOpen.value = false;
});
</script>

<template>
  <section
    ref="editor"
    class="photo-demo preview-scope"
    data-testid="landing-photo-demo"
    data-theme="dark"
    :aria-label="tr('Photo editor', '照片编辑器')"
  >
    <img
      class="photo-demo__image"
      :src="photo"
      :style="{ filter: filtered }"
      :alt="tr('A winding coastal road above blue Atlantic surf', '蜿蜒的海岸公路下方是蓝色的海浪')"
      width="1024"
      height="1536"
      loading="lazy"
      decoding="async"
      draggable="false"
    >
    <div
      v-if="warmth"
      class="photo-demo__warmth"
      aria-hidden="true"
      :style="{ backgroundColor: warmth > 0 ? '#e58d53' : '#72a8ed', opacity: Math.abs(warmth) * .004 }"
    ></div>
    <div class="photo-demo__shade" aria-hidden="true"></div>
    <header class="photo-demo__header">
      <h2>{{ title }}</h2>
      <GlassButton
        class="photo-demo__settings-trigger"
        size="md"
        :icon="icon('dots-three-bold', 20)"
        :aria-label="settingsLabel"
        @click="settingsOpen = true"
      />
    </header>

    <div class="photo-demo__bottom">
      <GlassButton
        class="photo-demo__compare"
        :aria-label="originalLabel"
        :aria-pressed="showOriginal"
        :variant="showOriginal ? 'filled' : 'glass'"
        :tint="showOriginal ? '#eaf5f1' : undefined"
        @click="showOriginal = !showOriginal"
      >
        {{ tr('Original', '原图') }}
      </GlassButton>

      <GlassCard class="photo-demo__tray" variant="clear" radius="26px" padding="14px 15px 10px">
        <div class="photo-demo__readout">
          <span>{{ selected.label }}</span>
          <output>{{ formatAmount(amount, selectedTool) }}</output>
        </div>
        <GlassSlider
          v-model:value="amount"
          :min="selected.min"
          :max="selected.max"
          :step="selected.step"
          :aria-label="selected.label"
          :aria-valuetext="formatAmount(amount, selectedTool)"
          tint="#d2eadf"
        />
        <GlassSegmented
          v-model:value="selectedTool"
          class="photo-demo__tools"
          :options="toolLabels"
          :aria-label="tr('Photo adjustments', '照片调节项')"
          size="sm"
        />
      </GlassCard>
    </div>

    <GlassSheet
      v-if="editor"
      v-model:open="settingsOpen"
      :container="editor"
      :aria-label="settingsLabel"
      class="photo-demo__settings"
    >
      <h3>{{ settingsLabel }}</h3>
      <dl class="photo-demo__values">
        <div v-for="(tool, index) in tools" :key="tool.label">
          <dt>{{ tool.label }}</dt>
          <dd>{{ formatAmount(edits[index], index) }}</dd>
        </div>
      </dl>
      <div class="photo-demo__actions">
        <GlassButton @click="reset">{{ tr('Reset adjustments', '重置调节') }}</GlassButton>
        <GlassButton variant="filled" tint="#d2eadf" @click="settingsOpen = false">{{ tr('Done', '完成') }}</GlassButton>
      </div>
    </GlassSheet>
  </section>
</template>

<style scoped>
.photo-demo {
  --photo-inline: clamp(12px, 4.74%, 18px);
  position: relative;
  isolation: isolate;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  overflow: hidden;
  color: #f5f7f6;
  background: #1b393c;
  text-align: left;
}

.photo-demo__image,
.photo-demo__warmth,
.photo-demo__shade {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.photo-demo__image {
  display: block;
  object-fit: cover;
  object-position: 48% 52%;
}

.photo-demo__warmth { mix-blend-mode: color; }

.photo-demo__shade {
  background: linear-gradient(180deg, rgb(8 17 22 / 45%) 0, transparent 28%, transparent 67%, rgb(7 20 26 / 46%) 100%);
}

.photo-demo__header {
  position: absolute;
  inset: 65px var(--photo-inline) auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.photo-demo__header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: -0.045em;
  text-shadow: 0 1px 12px rgb(0 0 0 / 45%);
}

.photo-demo__settings-trigger { flex: none; }

.photo-demo__bottom {
  position: absolute;
  inset: auto var(--photo-inline) 24px;
  display: grid;
  justify-items: end;
  gap: 10px;
}

.photo-demo__compare.lg-button {
  color: #f5f7f6;
  font-size: 13px;
}

.photo-demo__compare[aria-pressed="true"].lg-button,
.photo-demo__actions .lg-button:last-child { color: #213735; }

.photo-demo__tray.lg-card {
  --lg-glass-fill: rgb(11 27 30 / 36%);
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: #f5f7f6;
}

.photo-demo__readout {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px;
  padding-inline: 3px;
  color: #f5f7f6;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
}

.photo-demo__readout output,
.photo-demo__values dd {
  color: #d1e7dd;
  font-variant-numeric: tabular-nums;
}

.photo-demo__tools { width: 100%; }

.photo-demo__settings h3 {
  margin: 1px 0 11px;
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -.035em;
}

.photo-demo__values {
  margin: 0 0 16px;
  font-size: 14px;
}

.photo-demo__values > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-block: 10px;
  border-bottom: 1px solid rgb(255 255 255 / 13%);
}

.photo-demo__values dd { margin: 0; }

.photo-demo__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
