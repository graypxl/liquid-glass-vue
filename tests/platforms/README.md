# 微信小程序静态兼容性探针

使用经典 uni-app Vue 3 CLI 为九个组件分别构建独立页面，保存编译日志、页面 WXML、页面 JavaScript 和组件产物。每个构建只导入一个目标组件及它依赖的模块。所有构建都在新建的临时项目中执行。

准备一个已安装依赖的 uni-app CLI 项目。探针对 `@dcloudio/uni-app`、`@dcloudio/uni-components`、`@dcloudio/uni-mp-weixin`、`@dcloudio/vite-plugin-uni` 使用精确版本 `3.0.0-5030920261208002`，Vue 为 `3.4.21`，Vite 为 `5.2.8`。

```sh
node tests/platforms/probe-mp-weixin.mjs /path/to/installed/uni-app /path/to/scratch
```

探针将依赖和当前仓库的 `atom-glass-nav` 源码复制到输出目录，再执行 `uni build -p mp-weixin --outDir <component-output>`。控制台汇报每个构建的退出码和文件字节数。用 `report.json` 核对页面的组件注册、标签和属性或事件绑定。组件模板缺失时，探针以非零状态退出。

页面 WXML 生成子组件标签，仅证明父页面编译出了调用。组件仍需生成自己的 WXML，再通过微信开发者工具或真机验证渲染、事件、手势及玻璃效果。探针不运行模拟器。
