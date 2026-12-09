import { guides, quickStart } from './guide';
import { installCommand, npmPackageUrl } from './install-command';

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
    'MIT-licensed liquid glass controls for Vue 3 and uni-app Vue 3 H5.',
    '## Install',
    '```sh\n' + installCommand + '\n```',
    'Package: [@graypxl/liquid-glass-vue on npm](' + npmPackageUrl + ').',
    'For uni-app H5, copy `uni_modules/atom-glass-nav` into the app and use easycom tags.',
    '## Quick start',
    '```vue\n' + quickStart + '\n```',
    ...guides.map(printGuide),
  ].join('\n\n') + '\n',
  '/llms.txt': [
    '# Liquid Glass for Vue 3',
    '> MIT-licensed liquid glass components for Vue 3 and uni-app Vue 3 H5.',
    '## Documentation',
    '- [Interactive documentation](/docs/)',
    '- [Full component API and examples in Markdown](/docs.md)',
    '',
    'Components: ' + guides.map(guide => guide.name).join(', ') + '.',
    'Default exports for the uni-app H5 demo are discovered from the uni_modules directory by easycom.',
  ].join('\n') + '\n',
} as const;
