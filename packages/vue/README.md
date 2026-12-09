# Liquid Glass for Vue 3

Nine glass components with browser backdrop refraction and spring interactions.

[Live demo](https://graypxl.github.io/liquid-glass-vue/) · [Component docs](https://graypxl.github.io/liquid-glass-vue/docs/) · [Source](https://github.com/graypxl/liquid-glass-vue)

```sh
npm install @graypxl/liquid-glass-vue
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { GlassSwitch } from '@graypxl/liquid-glass-vue';
import '@graypxl/liquid-glass-vue/styles.css';

const enabled = ref(false);
</script>

<template>
  <GlassSwitch v-model:checked="enabled" aria-label="Enable audio" />
</template>
```

Supports Vue 3.5.2 and newer. See the documentation for all nine components, browser fallbacks and the separate uni-app plugin.
