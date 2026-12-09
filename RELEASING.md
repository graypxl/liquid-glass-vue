# Releasing Liquid Glass

Track versions separately for the Vue npm package and the DCloud component plugin. Use SemVer with user-facing changes recorded per package. An incompatible change to a public prop, event, type or entry point requires a major release, a compatible feature a minor release, and a compatible fix a patch release. Use package-specific Git tags and release notes to identify the exact source commit.

## Vue npm package

1. Update the version in `packages/vue/package.json` and prepare the Vue release notes. Use the existing package name.
2. Run `npm ci`, `npm run check` and `npm run test:e2e`.
3. Run `npm pack --workspace @graypxl/liquid-glass-vue`. Install that tarball in a clean Vue project and verify the nine named exports, type declarations, stylesheet entry and browser behavior.
4. Publish the checked artifact to npm. Configure npm Trusted Publishing before enabling an automated publisher. Verify the version with a clean registry install and record the corresponding GitHub release.

## DCloud component plugin

1. Update `packages/uni-app/package.json` and `packages/uni-app/changelog.md`. Keep the established plugin ID and use the version matrix for the intended HBuilderX release.
2. Run `npm run build:uni-app`. Inspect the generated `dist/uni_modules/liquid-glass-vue` folder, including metadata, component source, assets, license and notices.
3. Install the candidate in a clean uni-app Vue 3 host. Run the nine-component gallery on H5 and in both mini program simulators. Test gestures, overlays, input and safe areas on iOS and Android before declaring support on those devices.
4. Once the publisher has accepted the marketplace's author agreement, open the clean example project in HBuilderX. Right-click `uni_modules/liquid-glass-vue` and select **发布到插件市场**. Review the platform declaration, attach the example, and submit under the intended publisher account.
5. Import the approved plugin into a new host through the listing's HBuilderX import action. Smoke-test the declared targets. Record the listing and source commit in the GitHub release, and add the verified market link to the website.

[DCloud publishing guide](https://uniapp.dcloud.net.cn/plugin/uni_modules.html#发布到插件市场) · [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
