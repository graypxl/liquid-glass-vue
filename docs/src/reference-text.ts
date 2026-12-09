import { guides, quickStart } from './guide';
import { installCommand, npmPackageUrl, sourceUrl, uniInstallCommand, uniModulePath } from './install-command';

const cell = (text: string) => text.replace(/\|/g, '\\|');

function printGuide(guide: (typeof guides)[number]) {
  const props = [
    '| Prop | Type | Default | Description |',
    '| --- | --- | --- | --- |',
    ...guide.props.map(prop => '| ' + [prop.name, prop.type, prop.default ?? '', prop.description].map(cell).join(' | ') + ' |'),
  ].join('\n');
  return [
    '## ' + guide.title + ' · ' + guide.name,
    guide.summary,
    ...guide.examples.map(example => '### ' + example.title + '\n\n```vue\n' + example.code + '\n```'),
    props,
    ...(guide.passthrough ? ['Accepts ' + guide.passthrough + '.'] : []),
    ...(guide.notes ?? []),
  ].join('\n\n');
}

export const referenceText = {
  '/docs.md': [
    '# Liquid Glass for Vue 3',
    'MIT-licensed liquid glass controls for Vue 3 and classic uni-app Vue 3.',
    '## Install',
    '### Vue 3',
    '```sh\n' + installCommand + '\n```',
    'Requires Vue 3.5.2 or later. Import `@graypxl/liquid-glass-vue/styles.css` once at your app entry. [Vue package on npm](' + npmPackageUrl + ').',
    '### uni-app Vue 3',
    'Run `' + uniInstallCommand + '` in the [source repository](' + sourceUrl + '). Copy `' + uniModulePath + '` into the app’s `uni_modules` directory and use the `glass-*` tags with easycom.',
    'Use the same plugin to build your uni-app project for Web (H5), WeChat Mini Program, or Alipay Mini Program. The Web target loads the browser renderer and styles automatically.',
    '## Quick start',
    '```vue\n' + quickStart + '\n```',
    ...guides.map(printGuide),
  ].join('\n\n') + '\n',
  '/llms.txt': [
    '# Liquid Glass for Vue 3',
    '> MIT-licensed liquid glass components for Vue 3 and classic uni-app Vue 3.',
    '## Documentation',
    '- [Interactive documentation](./docs/)',
    '- [Full component API and examples in Markdown](./docs.md)',
    '',
    'Components: ' + guides.map(guide => guide.name).join(', ') + '.',
    'The uni-app plugin provides easycom tags for Web (H5), WeChat Mini Program, and Alipay Mini Program.',
  ].join('\n') + '\n',
} as const;
