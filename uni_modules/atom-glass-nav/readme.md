# Liquid Glass for Vue 3 · uni-app H5

复制本目录到 uni-app Vue 3 工程的 `uni_modules`，使用 easycom 自动扫描。组件加载时会按需加载它的全局样式，保留与 Vue Web 版相同的折射和交互。

```vue
<script setup lang="ts">
import { ref } from 'vue';

const index = ref(0);
const checked = ref(true);
const tabs = [{ label: 'Home' }, { label: 'Saved' }, { label: 'Search' }];
</script>

<template>
  <glass-nav v-model:active-index="index" :items="tabs" aria-label="Sections" />
  <glass-switch v-model:checked="checked" aria-label="Wi-Fi" />
</template>
```

九个标签为 `glass-button`、`glass-card`、`glass-input`、`glass-menu`、`glass-nav`、`glass-segmented`、`glass-sheet`、`glass-slider` 和 `glass-switch`。样式变量、API 和各组件用法可在同仓 `/docs/` 查看。

本模块针对浏览器 DOM 和 WebView 中的 H5 编译目标。请用支持的 Chromium 或 WebKit 浏览器预览。
