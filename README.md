<h1 align="center">@graypxl/liquid-glass-vue</h1>

<div align="center">

<strong>Refracting liquid glass components for Vue 3 and uni-app.</strong>

English · [简体中文](README.zh-CN.md)

[![npm](https://img.shields.io/npm/v/@graypxl/liquid-glass-vue?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue)
[![JavaScript bundle size](https://img.shields.io/badge/JS_Gzip-25.7_kB-30d158?style=for-the-badge)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue?activeTab=code)
[![Runtime dependencies](https://img.shields.io/badge/Runtime_Dependencies-0-30d158?style=for-the-badge)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue?activeTab=dependencies)

![Vue 3.5.2+](https://img.shields.io/badge/Vue-3.5.2%2B-42b883?style=for-the-badge&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-types-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
[![License MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](./LICENSE)

[![Live demo](https://img.shields.io/badge/Live_Demo-Open-0a84ff?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/)
[![Demo video](https://img.shields.io/badge/Demo_Video-Watch-ff375f?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/docs/#demo)
[![Documentation](https://img.shields.io/badge/Docs-Read-1d1d1f?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/docs/)
[![Phone playground](https://img.shields.io/badge/Playground-Try-7655a8?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/playground/)
[![GitHub source](https://img.shields.io/badge/GitHub-Source-181717?style=for-the-badge&logo=github)](https://github.com/graypxl/liquid-glass-vue)

<a href="https://graypxl.github.io/liquid-glass-vue/docs/#demo"><img src=".github/component-gallery.jpg" width="100%" alt="Liquid Glass component gallery with nine components shown over colorful wallpapers" /></a>

**[▶ Watch the demo video](https://graypxl.github.io/liquid-glass-vue/docs/#demo)**

</div>

---

The browser renderer samples the backdrop through a curved glass edge. Layer a control over artwork or scrolling content to see the refraction. Presses and drags use springs, including a Tab Bar lens that follows your finger and settles on release.

## Install

### Vue 3 · npm

Install in a project using Vue 3.5.2 or newer. Import the package stylesheet once at your app entry.

```sh
npm install @graypxl/liquid-glass-vue
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { GlassSwitch } from '@graypxl/liquid-glass-vue';
import '@graypxl/liquid-glass-vue/styles.css';

const wifi = ref(true);
</script>

<template>
  <GlassSwitch v-model:checked="wifi" aria-label="Enable Wi-Fi" />
</template>
```

### uni-app Vue 3 · uni_modules

Install the plugin once in your uni-app Vue 3 project and build for Web (H5), WeChat Mini Program, or Alipay Mini Program. Build the candidate from this repository’s root directory.

```sh
npm ci
npm run build:uni-app
```

Copy `dist/uni_modules/liquid-glass-vue` to `src/uni_modules` in a CLI project or `uni_modules` at the root of an HBuilderX project. With easycom auto-scan enabled, use the `glass-*` tags directly. H5 loads the component styles automatically. [easycom configuration](https://uniapp.dcloud.net.cn/collocation/pages.html#easycom)

```vue
<script setup lang="ts">
import { ref } from 'vue';

const activeIndex = ref(0);
const tabs = ['Home', 'Archive', 'Search'].map(label => ({ label }));
</script>

<template>
  <glass-nav v-model:active-index="activeIndex" :items="tabs" aria-label="Page navigation" />
</template>
```

Install the uni-app candidate manually from the build. For native icon paths, Menu selection events and overlay behavior, see the [uni-app plugin guide](packages/uni-app/readme.md).

## Components

| Component | Vue export | uni-app tag | What it does |
| --- | --- | --- | --- |
| [Button](#glass-button) | `GlassButton` | `glass-button` | Text or icon actions with spring press feedback. |
| [Toggle Switch](#glass-switch) | `GlassSwitch` | `glass-switch` | Tap or drag the thumb to toggle a setting. |
| [Slider](#glass-slider) | `GlassSlider` | `glass-slider` | Adjust a value using a tracked thumb or a filled block. |
| [Segmented Control](#glass-segmented) | `GlassSegmented` | `glass-segmented` | Move the selection lens across a compact row of options. |
| [Tab Bar](#glass-nav) | `GlassNav` | `glass-nav` | Tap or drag the lens, then release to commit a tab. |
| [Menu](#glass-menu) | `GlassMenu` | `glass-menu` | Open a menu anchored to its glass trigger. |
| [Search and Text Field](#glass-input) | `GlassInput` | `glass-input` | Enter text or search, with optional icons and a clear action. |
| [Card](#glass-card) | `GlassCard` | `glass-card` | Group content inside a frosted or clear glass surface. |
| [Sheet](#glass-sheet) | `GlassSheet` | `glass-sheet` | A bottom sheet with adjustable height stops and drag-to-dismiss. |

The examples below show the browser API. Import each named component from `@graypxl/liquid-glass-vue` and load the stylesheet once as shown above. In `<script setup>`, import `ref` from Vue when a snippet uses it.

<a name="glass-button"></a>

### Button · `GlassButton`

Text or icon actions with spring press feedback.

```vue
<GlassButton variant="clear">Secondary</GlassButton>
<GlassButton variant="filled" tint="#006edb">Apply</GlassButton>
```

| Prop or binding | Use |
| --- | --- |
| `variant` | Glass, clear, tinted, tinted-filled, or filled. |
| `size` | Choose sm, md, or lg. |
| `disabled` | Disables the action. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#button)

<a name="glass-switch"></a>

### Toggle Switch · `GlassSwitch`

Tap or drag the thumb to toggle a setting.

```vue
<GlassSwitch v-model:checked="wifi" aria-label="Wi-Fi" />
```

| Prop or binding | Use |
| --- | --- |
| `v-model:checked` | Boolean state, as in the install example. |
| `disabled` | Keeps the state fixed until re-enabled. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#switch)

<a name="glass-slider"></a>

### Slider · `GlassSlider`

Adjust a value using a tracked thumb or a filled block.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { GlassSlider } from '@graypxl/liquid-glass-vue';

const volume = ref(40);
const display = ref(70);
</script>

<template>
  <GlassSlider v-model:value="volume" :step="5" aria-label="Volume" />
  <GlassSlider v-model:value="display" :show-thumb="false" label="Display" aria-label="Display" />
</template>
```

| Prop or binding | Use |
| --- | --- |
| `v-model:value` | Current numeric value. |
| `min / max / step` | Set bounds and increments. The browser default step is any. |
| `show-thumb` | Set false to use the block style. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#slider)

<a name="glass-segmented"></a>

### Segmented Control · `GlassSegmented`

Move the selection lens across a compact row of options.

```vue
<script setup lang="ts">
const period = ref(0);
</script>

<template>
  <GlassSegmented v-model:value="period" :options="['Day', 'Week', 'Month']" aria-label="Time range" />
</template>
```

| Prop or binding | Use |
| --- | --- |
| `options` | Supply labels or option records. |
| `v-model:value` | Zero-based selected option index. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#segmented)

<a name="glass-nav"></a>

### Tab Bar · `GlassNav`

Tap or drag the lens, then release to commit a tab.

```vue
<script setup lang="ts">
const activeIndex = ref(0);
const tabs = [{ label: 'Home' }, { label: 'Archive' }, { label: 'Search' }];
</script>

<template>
  <GlassNav v-model:active-index="activeIndex" :items="tabs" show-labels aria-label="Pages" />
</template>
```

| Prop or binding | Use |
| --- | --- |
| `items` | Tab records with a label and optional icon. |
| `v-model:active-index` | Zero-based selected tab index. |
| `show-labels` | Show each tab label. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#tab-bar)

<a name="glass-menu"></a>

### Menu · `GlassMenu`

Open a menu anchored to its glass trigger.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { GlassMenu } from '@graypxl/liquid-glass-vue';

const sort = ref('Recent');
const items = computed(() => ['Recent', 'Saved'].map(label => ({
  label,
  checked: sort.value === label,
  onSelect: () => { sort.value = label; },
})));
</script>

<template>
  <GlassMenu :items="items" aria-label="Sort by">
    <template #icon><span aria-hidden="true">⋯</span></template>
  </GlassMenu>
</template>
```

| Prop or binding | Use |
| --- | --- |
| `items` | Browser items support checked, disabled, destructive, and onSelect. |
| `align / width` | Choose the anchoring edge and panel width. |
| `aria-label` | Names the menu trigger. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#menu)

<a name="glass-input"></a>

### Search and Text Field · `GlassInput`

Enter text or search, with optional icons and a clear action.

```vue
<script setup lang="ts">
const query = ref('');
</script>

<template>
  <GlassInput v-model:value="query" type="search" placeholder="Saved items" aria-label="Search" />
</template>
```

| Prop or binding | Use |
| --- | --- |
| `v-model:value` | Current text. |
| `type` | Use search to show a magnifier by default. |
| `label / placeholder` | Visible label and empty-state hint. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#input)

<a name="glass-card"></a>

### Card · `GlassCard`

Group content inside a frosted or clear glass surface.

```vue
<GlassCard variant="clear" padding="20px" radius="24px">
  <h3>Saved items</h3>
</GlassCard>
```

| Prop or binding | Use |
| --- | --- |
| `variant` | Regular or clear material. |
| `padding / radius` | Set inner spacing and corner radius with CSS lengths. |
| `tint` | Apply a color to the glass surface. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#card)

<a name="glass-sheet"></a>

### Sheet · `GlassSheet`

A bottom sheet with adjustable height stops and drag-to-dismiss.

```vue
<script setup lang="ts">
const open = ref(false);
</script>

<template>
  <GlassButton @click="open = true">Details</GlassButton>
  <GlassSheet v-model:open="open" :detents="['medium', 'large']" aria-label="Details">
    <p>Saved items</p>
  </GlassSheet>
</template>
```

| Prop or binding | Use |
| --- | --- |
| `v-model:open` | Controls visibility. |
| `detents` | Use medium and large to offer two resting heights. |
| `container` | Keeps the Web sheet inside a positioned element. |

[Interactive examples and full API](https://graypxl.github.io/liquid-glass-vue/docs/#sheet)

## Lightweight

The published Vue 1.0.0 ES module measures approximately **25.7 kB of JavaScript and 5.4 kB of CSS gzipped**. Vue is a peer dependency.

- The Web renderer caches displacement maps. Spring animations share a frame loop and stop when settled.
- Web refraction pauses during scrolling and for offscreen surfaces. On the Web, `setGlassQuality('low')` can lower resting-surface cost.

## Light and dark

On Web and H5, the default palette follows the system. Set `data-theme="light"` or `data-theme="dark"` on an ancestor to choose a palette. Customize it with CSS variables such as `--lg-accent` and `--lg-fill`. In the native mini-program candidate, pass the component’s `dark` prop.

## Build your own glass

The Vue package also exposes the browser composables for custom glass surfaces.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { usePress, useRefraction } from '@graypxl/liquid-glass-vue';
import '@graypxl/liquid-glass-vue/styles.css';

const lens = ref<HTMLElement | null>(null);
useRefraction(lens, () => ({ kind: 'lens', zoom: 1.2, dispersion: 0.6 }));
usePress(lens);
</script>

<template>
  <div ref="lens" class="lg-glass" style="width: 160px; height: 88px; border-radius: 44px" />
</template>
```

## Browser and platform support

| Environment | Rendering and verification |
| --- | --- |
| Chromium on Vue 3 Web and uni-app H5 | Live backdrop refraction on supported browsers, as well as lenses, rims and spring motion. |
| Safari / Firefox | Compatibility effects vary by browser and component. Older Safari versions may use a simpler lens. |
| WeChat Mini Program `mp-weixin` | Nine native components, verified in WeChat DevTools. Physical iOS and Android devices are pending. |
| Alipay Mini Program `mp-alipay` | All nine components run in the Alipay AppX simulator. Physical iOS and Android devices are pending. |
| Vue 2, uni-app App, uni-app x | Outside the current verification scope. |

Web components follow reduced-motion and reduced-transparency preferences where the browser provides them. [Browser support guide](https://graypxl.github.io/liquid-glass-vue/docs/#browser-support)

## Develop

Start the docs and open `/gallery/` in the local Vite server for the nine-component gallery.

```sh
npm ci
npm run dev
```

Build the packages and run Chromium, WebKit, and uni-app H5 regression tests.

```sh
npm --prefix examples/uni-app ci
npx playwright install chromium webkit
npm run check
npm run build
npm run test:e2e
```

For the H5 gallery, run `npm --prefix examples/uni-app run dev:h5` and open `/#/pages/components/index`. These commands build the same uni-app gallery for all three targets and verify the two mini program outputs.

```sh
npm --prefix examples/uni-app run build:h5
npm --prefix examples/uni-app run build:mp-weixin
npm run test:package
npm --prefix examples/uni-app run build:mp-alipay
npm run test:package -- examples/uni-app/dist/build/mp-alipay
```

Import `examples/uni-app/dist/build/mp-weixin` and `examples/uni-app/dist/build/mp-alipay` into the corresponding developer tools. The separate [WeChat phone demo](examples/uni-app-weixin) shows Home, Archive, and Search.

See [RELEASING.md](RELEASING.md) for distribution and acceptance checks. Report bugs on [GitHub](https://github.com/graypxl/liquid-glass-vue/issues).

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

## Open source references

- [The Atom Liquid Glass](https://github.com/zakisheriff/Liquid-Glass/tree/3d6fd4ee4f76fa12904e3e0650204f0547aceed3)
- [glassy-liquid](https://github.com/9und30/glassy-liquid/tree/2361eb1)
