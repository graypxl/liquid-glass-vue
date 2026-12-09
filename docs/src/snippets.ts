type SnippetOptions = {
  vue?: string;
  icons?: string;
  state?: string;
};

function sfc(components: string, template: string, options: SnippetOptions = {}) {
  const imports = [
    options.vue && "import { " + options.vue + " } from 'vue';",
    options.icons && "import { " + options.icons + " } from '@phosphor-icons/vue';",
    "import { " + components + " } from '@graypxl/liquid-glass-vue';",
    "import '@graypxl/liquid-glass-vue/styles.css';",
  ].filter(Boolean);
  const state = options.state ? '\n\n' + options.state : '';
  const nodes = template.split('\n').map(line => '  ' + line).join('\n');
  return '<script setup lang="ts">\n' + imports.join('\n') + state + '\n</script>\n\n<template>\n' + nodes + '\n</template>';
}

const tabs: SnippetOptions = {
  vue: 'h, ref',
  icons: 'PhCompass, PhBookmarkSimple, PhHeart, PhMagnifyingGlass',
  state: `const activeIndex = ref(0);
const items = [
  { label: 'Home', icon: h(PhCompass, { weight: 'fill', 'aria-hidden': true }) },
  { label: 'Saved', icon: h(PhBookmarkSimple, { weight: 'fill', 'aria-hidden': true }) },
  { label: 'Favorites', icon: h(PhHeart, { weight: 'fill', 'aria-hidden': true }) },
  { label: 'Search', icon: h(PhMagnifyingGlass, { weight: 'bold', 'aria-hidden': true }) },
];`,
};

export const quickStart = sfc('GlassSwitch', `<GlassSwitch v-model:checked="enabled" aria-label="Notifications" />`, {
  vue: 'ref',
  state: 'const enabled = ref(true);',
});

export const snippets = {
  button: [
    sfc('GlassButton', `<GlassButton>Glass</GlassButton>
<GlassButton variant="clear">Clear</GlassButton>
<GlassButton variant="tinted">Tinted</GlassButton>
<GlassButton variant="filled">Filled</GlassButton>
<GlassButton variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>`),
    sfc('GlassButton', `<GlassButton variant="tinted" tint="#c2255c">Burgundy label</GlassButton>
<GlassButton variant="filled" tint="#af52de">Purple fill</GlassButton>`),
    sfc('GlassButton', `<GlassButton destructive>Delete</GlassButton>
<GlassButton variant="filled" destructive>Delete</GlassButton>`),
    sfc('GlassButton', `<GlassButton>
  <template #icon><PhPlus weight="bold" aria-hidden="true" /></template>
  New note
</GlassButton>

<GlassButton aria-label="Add">
  <template #icon><PhPlus weight="bold" aria-hidden="true" /></template>
</GlassButton>`, { icons: 'PhPlus' }),
    sfc('GlassButton', `<GlassButton size="sm">Small</GlassButton>
<GlassButton size="md">Medium</GlassButton>
<GlassButton size="lg">Large</GlassButton>`),
    sfc('GlassButton', `<GlassButton variant="filled" :disabled="saving" @click="save">
  {{ saving ? 'Saving…' : 'Save' }}
</GlassButton>`, {
      vue: 'ref',
      state: `const saving = ref(false);

async function save() {
  saving.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 1200));
  } finally {
    saving.value = false;
  }
}`,
    }),
  ],
  switch: [
    sfc('GlassSwitch', `<GlassSwitch v-model:checked="enabled" aria-label="Wi-Fi" />`, {
      vue: 'ref',
      state: 'const enabled = ref(true);',
    }),
    sfc('GlassSwitch', `<GlassSwitch default-checked aria-label="Bluetooth" @change="onChange" />`, {
      state: `function onChange(checked: boolean) {
  console.info('Bluetooth enabled:', checked);
}`,
    }),
    sfc('GlassSwitch', `<GlassSwitch v-model:checked="focus" tint="#ff9f0a" aria-label="Focus" />`, {
      vue: 'ref',
      state: 'const focus = ref(true);',
    }),
    sfc('GlassSwitch', `<label style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
  <span>Live Activities</span>
  <GlassSwitch v-model:checked="live" />
</label>`, {
      vue: 'ref',
      state: 'const live = ref(true);',
    }),
    sfc('GlassSwitch', `<GlassSwitch checked disabled aria-label="Managed by your organisation" />`),
  ],
  slider: [
    sfc('GlassSlider', `<GlassSlider v-model:value="volume" aria-label="Volume" />`, {
      vue: 'ref',
      state: 'const volume = ref(40);',
    }),
    sfc('GlassSlider', `<GlassSlider v-model:value="brightness" :show-thumb="false" label="Display" aria-label="Display brightness">
  <template #icon><PhSun weight="fill" aria-hidden="true" /></template>
</GlassSlider>`, {
      vue: 'ref',
      icons: 'PhSun',
      state: 'const brightness = ref(64);',
    }),
    sfc('GlassSlider', `<!-- Snaps to 5 °C steps between 10 and 30. -->
<GlassSlider v-model:value="temperature" :min="10" :max="30" :step="5" tint="#ff9f0a" aria-label="Temperature" />`, {
      vue: 'ref',
      state: 'const temperature = ref(20);',
    }),
  ],
  segmented: [
    sfc('GlassSegmented', `<GlassSegmented v-model:value="mode" :options="['Chat', 'Work', 'Study']" aria-label="Mode" />`, {
      vue: 'ref',
      state: 'const mode = ref(0);',
    }),
    sfc('GlassSegmented', `<GlassSegmented v-model:value="theme" :options="options" aria-label="Appearance" />`, {
      vue: 'h, ref',
      icons: 'PhSun, PhMoon',
      state: `const theme = ref(0);
const options = [
  { label: 'Light', icon: h(PhSun, { weight: 'fill', 'aria-hidden': true }) },
  { label: 'Dark', icon: h(PhMoon, { weight: 'fill', 'aria-hidden': true }) },
];`,
    }),
    sfc('GlassSegmented', `<GlassSegmented v-model:value="range" size="sm" :options="['Day', 'Week', 'Month']" aria-label="Range" />`, {
      vue: 'ref',
      state: 'const range = ref(0);',
    }),
  ],
  'tab-bar': [
    sfc('GlassNav', `<GlassNav v-model:active-index="activeIndex" :items="items" aria-label="Sections" />`, tabs),
    sfc('GlassNav', `<!-- Each tab retains its accessible name. -->
<GlassNav v-model:active-index="activeIndex" :items="items" :show-labels="false" aria-label="Sections" />`, tabs),
    sfc('GlassNav, GlassButton', `<div style="display: flex; align-items: center; gap: 12px">
  <GlassNav v-model:active-index="activeIndex" :items="items.slice(0, 3)" aria-label="Sections" />
  <GlassButton size="lg" aria-label="Search">
    <template #icon><PhMagnifyingGlass weight="bold" aria-hidden="true" /></template>
  </GlassButton>
</div>`, tabs),
  ],
  menu: [
    sfc('GlassMenu, type GlassMenuItem', `<GlassMenu :items="actions" aria-label="More">
  <template #icon><PhDotsThree weight="bold" aria-hidden="true" /></template>
</GlassMenu>`, {
      vue: 'h',
      icons: 'PhDotsThree, PhExport, PhCopy, PhStar, PhX',
      state: `const actions: GlassMenuItem[] = [
  { label: 'Share', icon: h(PhExport), onSelect: () => console.info('Share') },
  { label: 'Duplicate', icon: h(PhCopy), onSelect: () => console.info('Duplicate') },
  { label: 'Favourite', icon: h(PhStar), onSelect: () => console.info('Favourite') },
  { label: 'Delete', icon: h(PhX), destructive: true, onSelect: () => console.info('Delete') },
];`,
    }),
    sfc('GlassMenu', `<GlassMenu :items="items" aria-label="Sort by">
  <template #icon><PhList weight="bold" aria-hidden="true" /></template>
</GlassMenu>`, {
      vue: 'computed, ref',
      icons: 'PhList',
      state: `const current = ref('Date');
const items = computed(() => ['Date', 'Name', 'Size'].map(label => ({
  label,
  checked: label === current.value,
  onSelect: () => { current.value = label; },
})));`,
    }),
    sfc('GlassMenu', `<GlassMenu :items="items" align="start" size="sm" :width="260" aria-label="More">
  <template #icon><PhDotsThree weight="bold" aria-hidden="true" /></template>
</GlassMenu>`, {
      icons: 'PhDotsThree',
      state: `const items = ['Share', 'Duplicate', 'Favourite'].map(label => ({ label }));`,
    }),
  ],
  input: [
    sfc('GlassInput', `<GlassInput v-model:value="query" type="search" placeholder="Search" aria-label="Search">
  <template #trailing><PhMicrophone weight="fill" aria-hidden="true" /></template>
</GlassInput>`, {
      vue: 'ref',
      icons: 'PhMicrophone',
      state: "const query = ref('');",
    }),
    sfc('GlassInput', `<GlassInput v-model:value="name" label="Name" placeholder="Your name" />`, {
      vue: 'ref',
      state: "const name = ref('');",
    }),
    sfc('GlassInput', `<GlassInput v-model:value="email" type="email" placeholder="Email" tint="#30d158" aria-label="Email" @clear="email = ''">
  <template #icon><PhHeart weight="bold" aria-hidden="true" /></template>
</GlassInput>`, {
      vue: 'ref',
      icons: 'PhHeart',
      state: "const email = ref('hello@example.com');",
    }),
  ],
  card: [
    sfc('GlassCard', `<GlassCard>Frosted panel</GlassCard>
<GlassCard variant="clear">See-through panel</GlassCard>`),
    sfc('GlassCard, GlassSlider', `<GlassCard padding="20px" radius="32px" tint="rgb(255 55 95 / 0.18)">
  <strong>Now playing</strong>
  <GlassSlider v-model:value="progress" aria-label="Position" />
</GlassCard>`, {
      vue: 'ref',
      state: 'const progress = ref(40);',
    }),
  ],
  sheet: [
    sfc('GlassSheet, GlassButton', `<GlassButton variant="filled" @click="open = true">Details</GlassButton>
<GlassSheet v-model:open="open" aria-label="Details">
  <p>Anything goes here.</p>
  <GlassButton @click="open = false">Done</GlassButton>
</GlassSheet>`, {
      vue: 'ref',
      state: 'const open = ref(false);',
    }),
    sfc('GlassSheet, GlassButton', `<GlassButton variant="filled" @click="open = true">Comments</GlassButton>
<GlassSheet v-model:open="open" :detents="['medium', 'large']" aria-label="Comments">
  <p>Drag up for full height, down to close.</p>
  <GlassButton @click="open = false">Done</GlassButton>
</GlassSheet>`, {
      vue: 'ref',
      state: 'const open = ref(false);',
    }),
    sfc('GlassSheet, GlassButton', `<div ref="frame" style="position: relative; height: 600px; overflow: hidden">
  <GlassButton variant="filled" @click="open = true">Inside this box</GlassButton>
  <GlassSheet v-model:open="open" :container="frame" aria-label="Inside this box">
    <p>Swipe down or tap outside to close.</p>
    <GlassButton @click="open = false">Done</GlassButton>
  </GlassSheet>
</div>`, {
      vue: 'ref',
      state: `const frame = ref<HTMLDivElement | null>(null);
const open = ref(false);`,
    }),
  ],
};
