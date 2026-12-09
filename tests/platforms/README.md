# uni-app 发布包验证

验证生成的 `uni_modules` 候选包，以及九组件示例的微信和支付宝生产编译结果。

```sh
npm ci --prefix examples/uni-app
npm run build:uni-app
npm --prefix examples/uni-app run build:mp-weixin
npm run test:package
npm --prefix examples/uni-app run build:mp-alipay
npm run test:package -- examples/uni-app/dist/build/mp-alipay
```

检查从 easycom 注册的九个组件均有非空的原生模板、样式和 JS，并确认小程序组件没有引入 Web 折射。可以把候选插件复制到仓库外的干净 uni-app Vue 3 工程，再检查其产物。

```sh
node tests/platforms/check-uni-app-build.mjs <mp-weixin产物> <安装的插件目录>
node tests/platforms/check-uni-app-build.mjs <mp-alipay产物> <安装的插件目录> mp-alipay
```

如果需要逐个定位编译问题，可以使用原来的隔离探针。它会在临时工程内逐个独立编译候选插件的组件，保留页面和组件产物及编译日志。

```sh
node tests/platforms/probe-mp-weixin.mjs examples/uni-app <临时输出目录>
```

产物检查覆盖编译、注册和发布文件。手势、视觉、滚动及键盘仍需通过开发者工具和真机验收。原来的三页手机演示可以在 `examples/uni-app-weixin` 单独构建。
