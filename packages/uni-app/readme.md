# Liquid Glass for uni-app

Nine Vue 3 components for a liquid glass interface. H5 uses the browser refraction renderer. The WeChat and Alipay mini program builds use native templates, translucent surfaces and touch motion.

[Component demos and Web API](https://graypxl.github.io/liquid-glass-vue/docs/) · [Source and verification](https://github.com/graypxl/liquid-glass-vue)

## Install

From a candidate build, copy the `liquid-glass-vue` folder into `uni_modules` in your uni-app Vue 3 project. Enable easycom auto scan. When a market release is available, use **使用 HBuilderX 导入插件** on its DCloud page.

```vue
<script setup lang="ts">
import { ref } from 'vue';

const selected = ref(0);
const checked = ref(false);
const tabs = [{ label: 'Home' }, { label: 'Archive' }, { label: 'Search' }];
</script>

<template>
  <glass-nav v-model:active-index="selected" :items="tabs" show-labels aria-label="Pages" />
  <glass-switch v-model:checked="checked" aria-label="Wi-Fi" />
</template>
```

| Component tag | Typical binding |
| --- | --- |
| `glass-button` | `@click` |
| `glass-card` | Default slot |
| `glass-input` | `v-model:value` |
| `glass-menu` | `:items` |
| `glass-nav` | `v-model:active-index` |
| `glass-segmented` | `v-model:value` |
| `glass-sheet` | `v-model:open` |
| `glass-slider` | `v-model:value` |
| `glass-switch` | `v-model:checked` |

## WeChat and Alipay mini programs

- Use local image paths such as `/static/home.png` for native icons. Tab Bar accepts `icon` and `activeIcon` on items, or its scoped `#icon` slot. Menu item icons use `item.icon`. Its `#icon` and `#check` slots customize the trigger and checkmark. On H5, follow the Vue icon types in the component documentation.
- Pass serializable Menu items such as `{ key: 'recent', label: 'Recent', checked: true }`. Handle `@select` with `{ index, key, item }`. Listen to `@open-change` for the menu's visibility state.
- Button `href` can point to a uni-app page. For external destinations, handle the click in the host. Input value binding uses strings, and the native clear and confirm actions are available.
- Keep Menu and Sheet outside ancestors with transforms or backdrop filters for predictable viewport positioning. Sheet uses `v-model:open` and `@close`. Swipe its handle for the `medium` or `large` detent, or to dismiss. On WeChat, use `page-meta` to lock page scrolling while an overlay is open, as shown in the example. The Web Sheet's DOM `container` prop applies to H5.
- Pass `dark` to set the native palette. Browser components use `data-theme` on an ancestor.
- Native glass uses the platform's CSS materials and touch events. Browser SVG refraction is provided by the H5 renderer.

## Verification

The first candidate covers classic uni-app Vue 3. The mini program builds are intended for simulator validation, with physical iOS and Android devices still pending. App, Vue 2 and uni-app x are outside the candidate's declared support.

The [example project](https://github.com/graypxl/liquid-glass-vue/tree/main/examples/uni-app) includes an all-component gallery. Use `npm run dev:h5` for a browser preview. Run `npm run build:mp-weixin` or `npm run build:mp-alipay` and import the corresponding folder under `dist/build` in the platform's developer tools.
