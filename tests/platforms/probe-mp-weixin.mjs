import { spawnSync } from 'node:child_process';
import { constants } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const uniVersion = '3.0.0-5030920261208002';
const expectedVersions = {
  '@dcloudio/uni-app': uniVersion,
  '@dcloudio/uni-components': uniVersion,
  '@dcloudio/uni-mp-weixin': uniVersion,
  '@dcloudio/vite-plugin-uni': uniVersion,
  vue: '3.4.21',
  vite: '5.2.8',
};
const componentModule = 'uni_modules/atom-glass-nav';
const cases = [
  {
    name: 'button',
    state: "const value = ref('Tap');",
    element: '<GlassButton :intensity="5" @click="report"><text>{{ value }}</text></GlassButton>',
  },
  {
    name: 'card',
    state: "const value = ref('24px');",
    element: '<GlassCard :padding="value" radius="28px"><text>Card slot</text></GlassCard>',
  },
  {
    name: 'input',
    state: "const value = ref('Input');",
    element: '<GlassInput v-model:value="value" placeholder="Probe input" @change="report" />',
  },
  {
    name: 'menu',
    state: "const value = ref([{ label: 'Probe item' }]);",
    element: '<GlassMenu :items="value" aria-label="Probe menu" />',
  },
  {
    name: 'nav',
    state: "const value = ref(0);\nconst items = ref([{ label: 'One' }, { label: 'Two' }]);",
    element: '<GlassNav :items="items" v-model:activeIndex="value" @change="report" />',
  },
  {
    name: 'segmented',
    state: "const value = ref(0);\nconst options = ref(['One', 'Two']);",
    element: '<GlassSegmented :options="options" v-model:value="value" @change="report" />',
  },
  {
    name: 'sheet',
    state: 'const value = ref(true);',
    element: '<GlassSheet v-model:open="value" aria-label="Probe sheet" @close="report"><text>Sheet slot</text></GlassSheet>',
  },
  {
    name: 'slider',
    state: 'const value = ref(30);',
    element: '<GlassSlider v-model:value="value" :step="10" @change="report" />',
  },
  {
    name: 'switch',
    state: 'const value = ref(false);',
    element: '<GlassSwitch v-model:checked="value" @change="report" />',
  },
];

const [dependencyProject, workDirectory] = process.argv.slice(2);
if (!dependencyProject || !workDirectory || process.argv.length !== 4) {
  throw new Error('Usage: node tests/platforms/probe-mp-weixin.mjs <dependency-project> <work-directory>');
}

const repository = fileURLToPath(new URL('../..', import.meta.url));
const dependencyPath = resolve(dependencyProject);
const workPath = resolve(workDirectory);
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const writeJson = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n');

for (const [name, expected] of Object.entries(expectedVersions)) {
  const { version } = await readJson(join(dependencyPath, 'node_modules', name, 'package.json'));
  if (version !== expected) throw new Error(`${name} ${version} does not match the probe pin ${expected}`);
}

await mkdir(workPath, { recursive: true });
const runDirectory = await mkdtemp(join(workPath, 'glass-mp-weixin-probe.'));
const project = join(runDirectory, 'fixture');
const source = join(project, 'src');
const pageBase = 'pages/index/index';
await mkdir(join(source, dirname(pageBase)), { recursive: true });
console.log(`Probe output: ${runDirectory}`);

// Use an independent dependency tree so Vite cannot change the source project's cache.
await cp(join(dependencyPath, 'node_modules'), join(project, 'node_modules'), {
  recursive: true,
  verbatimSymlinks: true,
  mode: constants.COPYFILE_FICLONE,
});
await cp(join(repository, componentModule), join(source, componentModule), { recursive: true });

const { dependencies, devDependencies } = await readJson(join(dependencyPath, 'package.json'));
await writeJson(join(project, 'package.json'), {
  name: 'glass-mp-weixin-probe',
  private: true,
  type: 'module',
  dependencies,
  devDependencies,
});
await writeFile(join(project, 'vite.config.ts'), `import uniPlugin from '@dcloudio/vite-plugin-uni';
import { defineConfig } from 'vite';
const uni = typeof uniPlugin === 'function' ? uniPlugin : uniPlugin.default;
export default defineConfig({ plugins: [uni()] });
`);
await writeJson(join(source, 'manifest.json'), {
  name: 'Glass component probe',
  vueVersion: '3',
  versionName: '0.0.0',
  versionCode: '1',
  'mp-weixin': { appid: 'touristappid' },
});
await writeJson(join(source, 'pages.json'), { pages: [{ path: pageBase }] });
await writeFile(join(source, 'App.vue'), '<script lang="ts">export default {};</script>\n');
await writeFile(join(source, 'main.ts'), `import { createSSRApp } from 'vue';
import App from './App.vue';
export function createApp() {
  return { app: createSSRApp(App) };
}
`);

function makePage(name, state, element) {
  const symbol = 'Glass' + name[0].toUpperCase() + name.slice(1);
  const importPath = `../../${componentModule}/components/glass-${name}/glass-${name}.vue`;
  return `<script setup lang="ts">
import { ref } from 'vue';
import ${symbol} from '${importPath}';
${state}
const calls = ref(0);
function report() { calls.value += 1; }
</script>

<template>
  <view id="probe-host">
    ${element}
    <text id="probe-calls">{{ calls }}</text>
  </view>
</template>
`;
}

async function readIfEmitted(file) {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function inspect(out, tag) {
  const pageJson = await readIfEmitted(join(out, pageBase + '.json'));
  const pageWxml = await readIfEmitted(join(out, pageBase + '.wxml'));
  const pageJs = await readIfEmitted(join(out, pageBase + '.js'));
  const registrations = pageJson ? (JSON.parse(pageJson).usingComponents ?? {}) : {};
  const component = registrations[tag];
  const openingTag = pageWxml?.match(new RegExp(`<${tag}(?=[\\s/>])[^>]*>`))?.[0] ?? null;
  const componentBase = component?.startsWith('/')
    ? join(out, component)
    : component && resolve(out, dirname(pageBase), component);
  const emittedBytes = {};
  let wxml = null;
  for (const extension of ['js', 'json', 'wxml', 'wxss']) {
    const contents = componentBase && await readIfEmitted(componentBase + '.' + extension);
    emittedBytes[extension] = contents == null ? null : Buffer.byteLength(contents);
    if (extension === 'wxml') wxml = contents ?? null;
  }

  return { registrations, openingTag, pageWxml, pageJs, emittedBytes, wxml };
}

const cli = join(project, 'node_modules/@dcloudio/vite-plugin-uni/bin/uni.js');
const report = [];
for (const { name, state, element } of cases) {
  const tag = 'glass-' + name;
  const page = makePage(name, state, element);
  await writeFile(join(source, pageBase + '.vue'), page);
  await writeFile(join(runDirectory, tag + '.fixture.vue'), page);
  const output = join(runDirectory, 'dist', tag);
  const build = spawnSync(process.execPath, [cli, 'build', '-p', 'mp-weixin', '--outDir', output], {
    cwd: project,
    encoding: 'utf8',
    maxBuffer: 4 * 1024 * 1024,
    timeout: 120_000,
  });
  const log = [build.stdout, build.stderr, build.error?.message].filter(Boolean).join('\n');
  await writeFile(join(runDirectory, tag + '.build.log'), log);
  const result = {
    tag,
    status: build.status,
    signal: build.signal,
    firstError: log.split('\n').find(line => line.includes('is not exported')) ?? build.error?.message ?? null,
    ...await inspect(output, tag),
  };
  report.push(result);
  console.log(`${tag}: exit=${result.status}, host=${Boolean(result.openingTag)}, `
    + Object.entries(result.emittedBytes).map(([ext, size]) => `${ext}=${size ?? 'missing'}`).join(', '));
}

await writeJson(join(runDirectory, 'report.json'), {
  versions: expectedVersions,
  node: process.version,
  results: report,
});

// Static gate only. Successful builds with no component template fail the gate.
if (report.some(result => result.status !== 0 || !result.openingTag || !result.wxml?.trim())) {
  process.exitCode = 1;
}
