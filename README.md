<h1 align="center">@graypxl/liquid-glass-vue</h1>

<div align="center">

<strong>面向 Vue 3 和 uni-app 的液态玻璃组件。</strong>

简体中文 · [English](README.en.md)

[![npm](https://img.shields.io/npm/v/@graypxl/liquid-glass-vue?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue)
[![npm 下载量](https://img.shields.io/npm/dt/@graypxl/liquid-glass-vue?style=for-the-badge&color=0a84ff)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue)
[![JavaScript 体积](https://img.shields.io/badge/JS_Gzip-25.7_kB-30d158?style=for-the-badge)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue?activeTab=code)
[![运行时依赖](https://img.shields.io/badge/Runtime_Dependencies-0-30d158?style=for-the-badge)](https://www.npmjs.com/package/@graypxl/liquid-glass-vue?activeTab=dependencies)

![Vue 3.5.2+](https://img.shields.io/badge/Vue-3.5.2%2B-42b883?style=for-the-badge&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-types-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
[![License MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](./LICENSE)

[![在线演示](https://img.shields.io/badge/Live_Demo-Open-0a84ff?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/)
[![演示视频](https://img.shields.io/badge/Demo_Video-Watch-ff375f?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/docs/#demo)
[![组件文档](https://img.shields.io/badge/Docs-Read-1d1d1f?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/docs/)
[![手机演示](https://img.shields.io/badge/Playground-Try-7655a8?style=for-the-badge)](https://graypxl.github.io/liquid-glass-vue/playground/)
[![GitHub 源码](https://img.shields.io/badge/GitHub-Source-181717?style=for-the-badge&logo=github)](https://github.com/graypxl/liquid-glass-vue)

<a href="https://graypxl.github.io/liquid-glass-vue/docs/#demo"><img src=".github/component-gallery.jpg" width="100%" alt="九款液态玻璃组件在彩色壁纸上的展示" /></a>

**[▶ 观看演示视频](https://graypxl.github.io/liquid-glass-vue/docs/#demo)**

</div>

---

浏览器渲染层透过弧形玻璃边缘对背景取样。在图片和滚动内容上能看到折射变化。按压和拖动使用弹簧动效，标签栏的镜片会跟随手指，松开后滑向目标标签。

## 安装

### Vue 3 · npm

在 Vue 3.5.2 或更新版本的项目中安装，应用入口只需导入一次样式。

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
  <GlassSwitch v-model:checked="wifi" aria-label="启用 Wi-Fi" />
</template>
```

### uni-app Vue 3 · uni_modules

在本仓库根目录构建插件候选版。

```sh
npm ci
npm run build:uni-app
```

把 `dist/uni_modules/liquid-glass-vue` 整个目录复制到 CLI 项目的 `src/uni_modules`，或 HBuilderX 项目根目录下的 `uni_modules`。开启 easycom 自动扫描后可直接使用 `glass-*` 标签，H5 会自动加载组件样式。 [easycom 配置](https://uniapp.dcloud.net.cn/collocation/pages.html#easycom)

```vue
<script setup lang="ts">
import { ref } from 'vue';

const activeIndex = ref(0);
const tabs = ['首页', '收藏', '搜索'].map(label => ({ label }));
</script>

<template>
  <glass-nav v-model:active-index="activeIndex" :items="tabs" aria-label="页面导航" />
</template>
```

uni-app 候选版请从构建产物手动安装。原生图标路径、菜单选择事件和弹层用法见 [uni-app 插件说明](packages/uni-app/readme.md)。

## 组件

| 组件 | Vue 导出 | uni-app 标签 | 用途 |
| --- | --- | --- | --- |
| [按钮](#glass-button) | `GlassButton` | `glass-button` | 支持文字和图标的按钮，按压时带弹簧反馈。 |
| [开关](#glass-switch) | `GlassSwitch` | `glass-switch` | 点击或拖动滑块切换设置。 |
| [滑块](#glass-slider) | `GlassSlider` | `glass-slider` | 使用轨道滑块或填充块调节数值。 |
| [分段选择](#glass-segmented) | `GlassSegmented` | `glass-segmented` | 在一组选项之间移动选中镜片。 |
| [标签栏](#glass-nav) | `GlassNav` | `glass-nav` | 点击或拖动镜片，松手后切换到目标标签。 |
| [菜单](#glass-menu) | `GlassMenu` | `glass-menu` | 从玻璃按钮展开菜单。 |
| [搜索与输入框](#glass-input) | `GlassInput` | `glass-input` | 支持文字输入、搜索、可选图标和清空操作。 |
| [卡片](#glass-card) | `GlassCard` | `glass-card` | 用磨砂或透明玻璃面分组承载内容。 |
| [底部弹层](#glass-sheet) | `GlassSheet` | `glass-sheet` | 支持多个停靠高度，可下拖关闭。 |

以下示例使用浏览器版 API。把对应组件从 `@graypxl/liquid-glass-vue` 导入，样式按上方说明加载一次。示例用到 `ref` 时，在 `<script setup>` 中从 Vue 导入。

<a name="glass-button"></a>

### 按钮 · `GlassButton`

支持文字和图标的按钮，按压时带弹簧反馈。

```vue
<GlassButton variant="clear">次要操作</GlassButton>
<GlassButton variant="filled" tint="#006edb">应用</GlassButton>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `variant` | 支持 glass、clear、tinted、tinted-filled 和 filled。 |
| `size` | 可选 sm、md、lg。 |
| `disabled` | 禁用按钮。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#button)

<a name="glass-switch"></a>

### 开关 · `GlassSwitch`

点击或拖动滑块切换设置。

```vue
<GlassSwitch v-model:checked="wifi" aria-label="无线网络" />
```

| 属性或绑定 | 用途 |
| --- | --- |
| `v-model:checked` | 布尔状态，见安装示例。 |
| `disabled` | 禁用时保持当前状态。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#switch)

<a name="glass-slider"></a>

### 滑块 · `GlassSlider`

使用轨道滑块或填充块调节数值。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { GlassSlider } from '@graypxl/liquid-glass-vue';

const volume = ref(40);
const display = ref(70);
</script>

<template>
  <GlassSlider v-model:value="volume" :step="5" aria-label="音量" />
  <GlassSlider v-model:value="display" :show-thumb="false" label="亮度" aria-label="亮度" />
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `v-model:value` | 绑定当前数值。 |
| `min / max / step` | 设定范围和步长。浏览器默认连续调节。 |
| `show-thumb` | 设为 false 使用块状样式。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#slider)

<a name="glass-segmented"></a>

### 分段选择 · `GlassSegmented`

在一组选项之间移动选中镜片。

```vue
<script setup lang="ts">
const period = ref(0);
</script>

<template>
  <GlassSegmented v-model:value="period" :options="['日', '周', '月']" aria-label="时间范围" />
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `options` | 传入标签或选项对象。 |
| `v-model:value` | 从 0 开始的选中索引。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#segmented)

<a name="glass-nav"></a>

### 标签栏 · `GlassNav`

点击或拖动镜片，松手后切换到目标标签。

```vue
<script setup lang="ts">
const activeIndex = ref(0);
const tabs = [{ label: '首页' }, { label: '收藏' }, { label: '搜索' }];
</script>

<template>
  <GlassNav v-model:active-index="activeIndex" :items="tabs" show-labels aria-label="页面" />
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `items` | 标签项包含 label，可附加图标。 |
| `v-model:active-index` | 从 0 开始的选中标签索引。 |
| `show-labels` | 显示各个标签的文字。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#tab-bar)

<a name="glass-menu"></a>

### 菜单 · `GlassMenu`

从玻璃按钮展开菜单。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { GlassMenu } from '@graypxl/liquid-glass-vue';

const sort = ref('最近');
const items = computed(() => ['最近', '已收藏'].map(label => ({
  label,
  checked: sort.value === label,
  onSelect: () => { sort.value = label; },
})));
</script>

<template>
  <GlassMenu :items="items" aria-label="排序方式">
    <template #icon><span aria-hidden="true">⋯</span></template>
  </GlassMenu>
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `items` | 浏览器版菜单项支持 checked、disabled、destructive 和 onSelect。 |
| `align / width` | 设置展开方向和菜单宽度。 |
| `aria-label` | 为菜单触发器提供可读名称。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#menu)

<a name="glass-input"></a>

### 搜索与输入框 · `GlassInput`

支持文字输入、搜索、可选图标和清空操作。

```vue
<script setup lang="ts">
const query = ref('');
</script>

<template>
  <GlassInput v-model:value="query" type="search" placeholder="已收藏的项目" aria-label="搜索" />
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `v-model:value` | 绑定当前文本。 |
| `type` | 设为 search 可显示默认放大镜。 |
| `label / placeholder` | 设置可见标签和空值提示。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#input)

<a name="glass-card"></a>

### 卡片 · `GlassCard`

用磨砂或透明玻璃面分组承载内容。

```vue
<GlassCard variant="clear" padding="20px" radius="24px">
  <h3>已收藏的项目</h3>
</GlassCard>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `variant` | 选择普通或透明材质。 |
| `padding / radius` | 用 CSS 长度设置内边距和圆角。 |
| `tint` | 为玻璃材质着色。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#card)

<a name="glass-sheet"></a>

### 底部弹层 · `GlassSheet`

支持多个停靠高度，可下拖关闭。

```vue
<script setup lang="ts">
const open = ref(false);
</script>

<template>
  <GlassButton @click="open = true">详情</GlassButton>
  <GlassSheet v-model:open="open" :detents="['medium', 'large']" aria-label="详情">
    <p>已收藏的项目</p>
  </GlassSheet>
</template>
```

| 属性或绑定 | 用途 |
| --- | --- |
| `v-model:open` | 绑定弹层显隐。 |
| `detents` | 传入 medium 和 large 可提供两档停靠高度。 |
| `container` | 可让 Web 弹层留在指定的定位容器内。 |

[交互示例与完整 API](https://graypxl.github.io/liquid-glass-vue/docs/#sheet)

## 运行成本

已发布的 Vue 1.0.0 ES 模块实测 gzip 后约 **25.7 kB JavaScript 和 5.4 kB CSS**。Vue 由应用作为 peer dependency 提供。

- Web 渲染层缓存位移贴图，弹簧动画共用帧循环并在稳定后停止。
- 页面滚动和玻璃离开视口时，Web 渲染会暂停折射。也可调用 `setGlassQuality('low')` 降低静止玻璃的渲染开销。

## 浅色与深色

Web 和 H5 的默认配色跟随系统。可在祖先元素上设置 `data-theme="light"` 或 `data-theme="dark"`，再通过 `--lg-accent`、`--lg-fill` 等变量调整颜色。原生小程序候选版通过组件的 `dark` 属性切换配色。

## 自定义玻璃面

Vue 包也导出了可用于自定义玻璃面的浏览器组合式函数。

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

## 浏览器与平台支持

| 环境 | 渲染与验证范围 |
| --- | --- |
| Vue 3 Web 与 uni-app H5 的 Chromium | 在支持该能力的浏览器中提供实时背景折射、镜片、边缘高光和弹簧动效。 |
| Safari / Firefox | 按浏览器和组件提供兼容效果。较早的 Safari 可能使用简化镜片。 |
| 微信小程序 `mp-weixin` | 九个原生组件已在微信开发者工具验收，iOS 和 Android 真机待验证。 |
| 支付宝小程序 `mp-alipay` | 九个组件已在支付宝 AppX 模拟器运行，iOS 和 Android 真机待验证。 |
| Vue 2、uni-app App、uni-app x | 本期验证范围之外。 |

浏览器提供相关系统偏好时，Web 组件会响应减弱动态效果及降低透明度设置。 [浏览器支持说明](https://graypxl.github.io/liquid-glass-vue/docs/#browser-support)

## 本地开发

启动本地文档站后，打开 Vite 服务的 `/gallery/` 查看九组件展台。

```sh
npm ci
npm run dev
```

构建两种分发包，并运行 Chromium、WebKit 和 uni-app H5 回归测试。

```sh
npm --prefix examples/uni-app ci
npx playwright install chromium webkit
npm run check
npm run build
npm run test:e2e
```

运行 `npm --prefix examples/uni-app run dev:h5` 并打开 `/#/pages/components/index`，即可查看 H5 展台。以下命令构建同一个小程序展台并检查产物。

```sh
npm --prefix examples/uni-app run build:mp-weixin
npm run test:package
npm --prefix examples/uni-app run build:mp-alipay
npm run test:package -- examples/uni-app/dist/build/mp-alipay
```

分别将 `examples/uni-app/dist/build/mp-weixin` 和 `examples/uni-app/dist/build/mp-alipay` 导入对应的开发者工具。首页、收藏和搜索三个场景见独立的 [微信小程序手机演示](examples/uni-app-weixin)。

分发与验收步骤见 [RELEASING.md](RELEASING.md)。问题可提交至 [GitHub](https://github.com/graypxl/liquid-glass-vue/issues)。

## 许可证

[MIT](LICENSE) · [第三方许可声明](THIRD_PARTY_NOTICES.md)

## 参考开源项目

- [The Atom Liquid Glass](https://github.com/zakisheriff/Liquid-Glass/tree/3d6fd4ee4f76fa12904e3e0650204f0547aceed3)
- [glassy-liquid](https://github.com/9und30/glassy-liquid/tree/2361eb1)
