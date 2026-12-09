import { installCommand, uniInstallCommand, uniModulePath } from './install-command';
import { tr } from './landing-locale';

export const quickSettings = `<script setup lang="ts">
import { ref } from 'vue';
import { GlassButton, GlassCard, GlassSlider, GlassSwitch } from '@graypxl/liquid-glass-vue';
import '@graypxl/liquid-glass-vue/styles.css';

const wifi = ref(true);
const volume = ref(60);

function save() {
  console.log({ wifi: wifi.value, volume: volume.value });
}
</script>

<template>
  <main style="min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #5b8cff, #c86dd7)">
    <GlassCard padding="20px" radius="28px" style="display: grid; gap: 18px; width: min(320px, 95vw)">
      <label style="display: flex; align-items: center; justify-content: space-between">
        Wi-Fi
        <GlassSwitch v-model:checked="wifi" aria-label="Wi-Fi" />
      </label>
      <GlassSlider v-model:value="volume" aria-label="Volume" />
      <GlassButton variant="filled" @click="save">Save</GlassButton>
    </GlassCard>
  </main>
</template>`;

export const setupPrompt = tr(`Add Liquid Glass components to this Vue 3 or classic uni-app Vue 3 project.

1. For Vue 3, run ${installCommand}. Import '@graypxl/liquid-glass-vue/styles.css' at the app entry and import components from '@graypxl/liquid-glass-vue'.
2. For uni-app Vue 3, run ${uniInstallCommand} in the Liquid Glass source repository. Copy ${uniModulePath} into the app's uni_modules directory and use easycom tags such as <glass-button> and <glass-nav>. Build the same uni-app project for Web (H5), WeChat Mini Program, or Alipay Mini Program. Web styles load automatically. Check the plugin guide for platform-specific props and events.
3. Use GlassNav with v-model:active-index, GlassSwitch with v-model:checked, GlassSegmented and GlassSlider with v-model:value, and GlassSheet with v-model:open. Use GlassButton for actions, GlassInput for text, GlassMenu for menus, and GlassCard for content.
4. On Web and H5, place glass over images, gradients or scrolling content to show refraction. Follow the system theme or set data-theme="light" or data-theme="dark" on the app root.

See the project README and the /docs/ page for component examples.`, `请在这个 Vue 3 或经典 uni-app Vue 3 项目中接入 Liquid Glass 组件。

1. Vue 3 项目运行 ${installCommand}。在应用入口导入 '@graypxl/liquid-glass-vue/styles.css'，并从 '@graypxl/liquid-glass-vue' 按需导入组件。
2. uni-app Vue 3 项目先在 Liquid Glass 源码仓库中运行 ${uniInstallCommand}，再把 ${uniModulePath} 复制到应用的 uni_modules 目录。用 easycom 标签接入组件，例如 <glass-button> 和 <glass-nav>。同一个 uni-app 项目可构建为 Web（H5）、微信小程序或支付宝小程序。Web 构建会自动加载组件样式，各平台的属性和事件见插件说明。
3. GlassNav 用 v-model:active-index，GlassSwitch 用 v-model:checked，GlassSegmented 和 GlassSlider 用 v-model:value，GlassSheet 用 v-model:open。按钮、输入框、菜单和卡片分别使用 GlassButton、GlassInput、GlassMenu 和 GlassCard。
4. 在 Web 和 H5 上，把玻璃组件放在图片、渐变或滚动内容上方，便于看到折射效果。主题可跟随系统，也可在根节点设置 data-theme="light" 或 data-theme="dark"。

组件示例见项目 README 和 /docs/ 页面。`);
