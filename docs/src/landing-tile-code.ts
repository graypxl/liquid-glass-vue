export const switchLabels = ['Wi-Fi', 'Use Mobile Data', 'Live Activities'];
export const rangeLabels = ['Day', 'Week', 'Month', 'Year', 'All'];

export const tabOptions = [
  { label: 'Explore', asset: 'compass-fill', symbol: 'PhCompass', weight: 'fill' },
  { label: 'Saved', asset: 'bookmark-simple-fill', symbol: 'PhBookmarkSimple', weight: 'fill' },
  { label: 'Favorites', asset: 'heart-fill', symbol: 'PhHeart', weight: 'fill' },
  { label: 'Trips', asset: 'suitcase-rolling-fill', symbol: 'PhSuitcaseRolling', weight: 'fill' },
  { label: 'Places', asset: 'map-trifold-fill', symbol: 'PhMapTrifold', weight: 'fill' },
  { label: 'Profile', asset: 'user-circle-fill', symbol: 'PhUserCircle', weight: 'fill' },
  { label: 'Search', asset: 'magnifying-glass-bold', symbol: 'PhMagnifyingGlass', weight: 'bold' },
];

export const menuOptions = [
  { label: 'View as Gallery', asset: 'squares-four-fill', symbol: 'PhSquaresFour', weight: 'fill' },
  { label: 'Select Notes', asset: 'check-bold', symbol: 'PhCheck', weight: 'bold' },
  { label: 'Pin Note', asset: 'map-pin-fill', symbol: 'PhMapPin', weight: 'fill' },
  { label: 'Favourite', asset: 'star-fill', symbol: 'PhStar', weight: 'fill' },
  { label: 'Share', asset: 'export-bold', symbol: 'PhExport', weight: 'bold' },
];

function example(components: string, template: string, state: string, vue = 'ref', icons: string[] = []) {
  const imports = [
    `import { ${vue} } from 'vue';`,
    ...(icons.length ? [`import { ${[...new Set(icons)].join(', ')} } from '@phosphor-icons/vue';`] : []),
    `import { ${components} } from '@graypxl/liquid-glass-vue';`,
    "import '@graypxl/liquid-glass-vue/styles.css';",
  ];
  return ['<script setup lang="ts">', ...imports, '', state, '</script>', '', '<template>',
    ...template.split('\n').map(line => `  ${line}`), '</template>'].join('\n');
}

function iconRows(items: typeof tabOptions) {
  return items.map(({ label, symbol, weight }) =>
    `  { label: ${JSON.stringify(label)}, icon: h(${symbol}, { weight: '${weight}' }) },`).join('\n');
}

export const tileCode = {
  switch(tint?: string) {
    const withTint = tint ? ` tint="${tint}"` : '';
    return example('GlassCard, GlassSwitch', `<GlassCard padding="6px 18px" radius="26px">
  <label v-for="(label, index) in labels" :key="label" style="display: flex; align-items: center; justify-content: space-between; min-height: 52px">
    <span>{{ label }}</span>
    <GlassSwitch v-model:checked="rows[index]"${withTint} />
  </label>
</GlassCard>`, `const labels = ${JSON.stringify(switchLabels)};
const rows = ref([true, false, true]);`);
  },

  tabs(count: number, split: boolean, showLabels: boolean) {
    const selected = split ? tabOptions.slice(0, count) : [...tabOptions.slice(0, count - 1), tabOptions.at(-1)!];
    const nav = `<GlassNav v-model:active-index="activeTab" :items="items"${showLabels ? '' : ' :show-labels="false"'} aria-label="Navigation" />`;
    const template = split ? `<div style="display: flex; gap: 10px">
  ${nav}
  <GlassButton :icon="h(PhMagnifyingGlass, { weight: 'bold' })" aria-label="Search" />
</div>` : nav;
    return example(split ? 'GlassNav, GlassButton' : 'GlassNav', template, `const activeTab = ref(0);
const items = [
${iconRows(selected)}
];`, 'h, ref', [...selected.map(item => item.symbol), ...(split ? ['PhMagnifyingGlass'] : [])]);
  },

  segmented(count: number, size: 'sm' | 'md', active: number) {
    return example('GlassSegmented', `<GlassSegmented v-model:value="range" :options="options" size="${size}" aria-label="Range" />`,
      `const options = ${JSON.stringify(rangeLabels.slice(0, count))};\nconst range = ref(${active});`);
  },

  slider(tint: string) {
    return example('GlassCard, GlassSlider', `<GlassCard padding="20px" radius="28px">
  <div style="display: flex; gap: 16px; margin-bottom: 16px">
    <GlassSlider v-model:value="display" :show-thumb="false" :icon="h(PhSun)" label="Display" aria-label="Display" />
    <GlassSlider v-model:value="sound" :show-thumb="false" :icon="h(PhSpeakerHigh)" label="Sound" aria-label="Sound" />
  </div>
  <GlassSlider v-model:value="balance" tint="${tint}" aria-label="Balance" />
</GlassCard>`, 'const display = ref(64);\nconst sound = ref(38);\nconst balance = ref(52);', 'h, ref', ['PhSun', 'PhSpeakerHigh']);
  },

  buttons(size: 'sm' | 'md' | 'lg') {
    return example('GlassButton', `<div style="display: flex; flex-wrap: wrap; gap: 10px">
  <GlassButton size="${size}" :icon="h(PhPlus, { weight: 'bold' })" aria-label="Add" />
  <GlassButton size="${size}" :icon="h(PhHeart, { weight: liked ? 'fill' : 'bold' })" aria-label="Like" :aria-pressed="liked" :tint="liked ? '#ff375f' : undefined" @click="liked = !liked" />
  <GlassButton size="${size}" :icon="h(PhExport, { weight: 'bold' })" aria-label="Share" />
  <GlassButton size="${size}">Glass</GlassButton>
  <GlassButton size="${size}" variant="filled">Filled</GlassButton>
  <GlassButton size="${size}" variant="tinted">Tinted</GlassButton>
  <GlassButton size="${size}" variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>
  <GlassButton size="${size}" variant="clear">Clear</GlassButton>
  <GlassButton size="${size}" destructive>Destructive</GlassButton>
  <GlassButton size="${size}" variant="filled" destructive>Destructive filled</GlassButton>
</div>`, 'const liked = ref(false);', 'h, ref', ['PhPlus', 'PhHeart', 'PhExport']);
  },

  search: example('GlassInput', `<GlassInput v-model:value="query" type="search" placeholder="Search" :trailing="h(PhMicrophone, { weight: 'fill' })" aria-label="Search" />`,
    "const query = ref('');", 'h, ref', ['PhMicrophone']),

  menu(count: number, align: 'start' | 'end') {
    const selected = menuOptions.slice(0, count);
    return example('GlassMenu', `<GlassMenu :icon="h(PhDotsThree, { weight: 'bold' })" :check="h(PhCheck, { weight: 'bold' })" :items="items" align="${align}" aria-label="Note options" />`,
      `const picked = ref(-1);
const actions = [
${iconRows(selected)}
];
const items = computed(() => actions.map((action, index) => ({
  ...action,
  checked: picked.value === index,
  onSelect: () => { picked.value = index; },
})));`, 'computed, h, ref', ['PhDotsThree', 'PhCheck', ...selected.map(item => item.symbol)]);
  },

  sheet: example('GlassButton, GlassSheet, GlassSlider, GlassSwitch', `<GlassButton size="lg" variant="filled" @click="open = true">Open Sheet</GlassButton>
<GlassSheet v-model:open="open" :detents="['medium', 'large']" aria-label="Now playing">
  <h2>Bloom</h2>
  <p>Iris Vale</p>
  <GlassSlider v-model:value="rate" aria-label="Position" />
  <label>
    <span>Notify me</span>
    <GlassSwitch v-model:checked="notify" />
  </label>
  <GlassButton size="lg" @click="open = false">Done</GlassButton>
</GlassSheet>`, 'const open = ref(false);\nconst rate = ref(60);\nconst notify = ref(true);'),
};
