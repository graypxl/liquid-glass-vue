# Liquid Glass for Vue 3

面向 Vue 3 和 uni-app H5 的液态玻璃组件库，包含九个组件、使用文档和交互演示。

[在线看演示](https://graypxl.github.io/liquid-glass-vue/) · [组件文档](https://graypxl.github.io/liquid-glass-vue/docs/)

## 本地预览

```bash
npm ci
npm run dev -- --host 127.0.0.1
```

打开 Vite 提供的地址并访问 `/docs/`。文档的 31 个实时示例和复制按钮、预览主题开关、顶部导航都使用 Vue 3。`/docs.md` 从同一份数据生成。

打开首页 `/` 可以体验手机、组件示例和可拖动的玻璃折射演示。完整手机演示也可在 `/playground/` 单独打开，默认显示 Search，并支持切换 Home 和 Archive、使用近期搜索、浏览分类和收藏调色板。

## 普通 Vue 3

独立 npm 包支持 Vue 3.5.2 及以上的 Vue 3 版本。源码开发时可在工程根目录运行 `npm pack` 构建安装包，再在宿主项目用 `npm install <安装包路径>` 安装。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { GlassNav, GlassSwitch, type GlassNavItem } from 'liquid-glass-vue-port';
import 'liquid-glass-vue-port/styles.css';

const active = ref(0);
const checked = ref(true);
const items: GlassNavItem[] = [{ label: 'Home' }, { label: 'Saved' }, { label: 'Search' }];
</script>

<template>
  <GlassNav v-model:active-index="active" :items="items" aria-label="Sections" />
  <GlassSwitch v-model:checked="checked" aria-label="Wi-Fi" />
</template>
```

| 组件 | Vue 状态绑定 |
| --- | --- |
| `GlassButton` | 默认插槽或 `children`，原生按钮及链接属性 |
| `GlassCard` | 默认插槽或 `children`，支持原版材质与尺寸选项 |
| `GlassInput` | `v-model:value` 或 `v-model`，`@change` 收到原生输入事件 |
| `GlassMenu` | `items` 传入动作与可选的选中状态 |
| `GlassNav` | `v-model:active-index`，`@change` 收到索引 |
| `GlassSegmented` | `v-model:value`，`@change` 收到索引 |
| `GlassSheet` | `v-model:open` 或 `:open` 配合 `@close` |
| `GlassSlider` | `v-model:value`，`@change` 收到数值 |
| `GlassSwitch` | `v-model:checked` 或 `default-checked`，`@change` 收到布尔值 |

主题使用祖先节点的 `data-theme="light"` / `data-theme="dark"`。图标属性接受 Vue VNode，可用 `h()` 创建。文档的图标代码示例使用可选的 `@phosphor-icons/vue`，预览使用随附的 SVG。

## uni-app Vue 3 H5

将 `uni_modules/atom-glass-nav` 复制到宿主工程的 `uni_modules`。开启 easycom 自动扫描后使用 `<glass-button>`、`<glass-nav>` 等标签。模块目录沿用第一期的名称，现已包含九个组件及其样式。

```bash
cd examples/uni-app
npm ci
npm run dev:h5
npm run build:h5
```

样例首页通过 easycom 加载所有组件。点击 **Open Glass Playground** 或访问 `/#/pages/showcase/index` 打开手机演示。H5 示例在启动和构建前同步共享演示源码，并从本地 `uni_modules` 加载组件。

H5 构建产物位于 `examples/uni-app/dist/build/h5`。

## 微信小程序手机演示

`examples/uni-app-weixin` 使用原生小程序模板渲染 Home、Archive 和 Search。三端复用案例素材、调色板和活动数据。小程序端的玻璃使用 WXSS 的半透明、描边和背景模糊，网页端的 SVG 位移折射由网页渲染器提供。

微信端的自定义头部根据系统胶囊的坐标放置标题、圆形主题按钮和头像。正文从头部下方开始，切换主题时会更新页面并请求系统更新导航前景色。

编译时将演示用的 SVG 图标和 WebP 插图转为 PNG，头像保留为 JPEG。全部图片从小程序包内的 `/static/showcase/` 读取。

```bash
cd examples/uni-app-weixin
npm ci
npm run build:mp-weixin
```

在微信开发者工具导入 `dist/build/mp-weixin`，使用本地测试号编译。工程自带的 `touristappid` 是导入占位符。`npm run test:mp-weixin` 会重建产物，并核对页面、组件模板和素材。九组件通用包的微信兼容性仍由静态探针单独检查。

## 架构

| 层 | 位置 | 职责 |
| --- | --- | --- |
| 渲染与手势 | `uni_modules/atom-glass-nav/engine` | 位移图、SVG 滤镜、内容镜像、弹簧和底栏/分段共用的手势状态 |
| Vue 生命周期 | `uni_modules/atom-glass-nav/vue` | DOM 挂载、反应式更新和卸载清理 |
| 组件 | `uni_modules/atom-glass-nav/components` | 原版样式、控件语义、属性与事件绑定 |
| 分发 | `src/index.ts` 和 `uni_modules/atom-glass-nav` | Vue 3 库与 uni-app easycom 共用同一套源码 |
| 文档 | `docs/src` | API 数据、示例代码、实时预览与文档页 |
| 共享演示 | `examples/showcase` | 手机演示的组件、数据和源素材 |
| 平台示例 | `examples/uni-app`、`examples/uni-app-weixin` | H5 和微信入口，从共享演示生成各端需要的组件或素材 |

## 验证

```bash
npm run check
npm run build
npm --prefix examples/uni-app ci
PLAYWRIGHT_SKIP_BROWSER_GC=1 npx playwright install chromium webkit
npm run test:e2e
```

默认端到端套件在 Chromium 和 WebKit 验证组件、文档与 uni-app H5，包括鼠标、触屏、键盘、焦点、取消、叠层和滤镜回收。可使用 `GLASS_TEST_FIREFOX=1` 启用本机 Firefox 项目。

`npm run test:showcase` 在独立 Vue 3 和 uni-app H5 各运行同一组手机场景。设置 `GLASS_CAPTURE_SHOWCASE=1` 保存演示截图。将 `GLASS_UNI_TEST_URL` 指向静态 H5 服务可测试生产构建。九个组件各自的交互、键盘、触屏和属性覆盖由完整 `npm run test:e2e` 验证。

[微信编译探针](tests/platforms/README.md) 逐个验证九个组件的构建结果与 WXML 产出。

`npm run preview` 可查看文档静态产物。`tests/visual/compare.mjs` 在相同 Chromium 视口逐项比较两套文档的亮暗示例。用 `GLASS_REFERENCE_URL` 指向固定的上游版本，用 `GLASS_PORT_URL` 指向本地 Vue 文档。构建工具、上游页面和浏览器版本会影响抗锯齿与折射渲染的小幅像素差异。

## 参考开源项目

- [The Atom Liquid Glass](https://github.com/zakisheriff/Liquid-Glass/tree/3d6fd4ee4f76fa12904e3e0650204f0547aceed3)。Vue 移植的交互、折射、首页和演示布局来源。
- [glassy-liquid](https://github.com/9und30/glassy-liquid/tree/2361eb1)。渲染层、交互和框架绑定的组织参考。
