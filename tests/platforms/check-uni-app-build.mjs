import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pluginId, defaultPluginPath } from '../../scripts/build-uni-app.mjs';

const defaultOutput = new URL('../../examples/uni-app/dist/build/mp-weixin/', import.meta.url);
const output = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(defaultOutput);
const modulePath = process.argv[3] ? resolve(process.argv[3]) : defaultPluginPath;
const platform = process.argv[4] ?? (basename(output) === 'mp-alipay' ? 'mp-alipay' : 'mp-weixin');
assert.ok(['mp-alipay', 'mp-weixin'].includes(platform), `Unsupported test platform ${platform}`);
const alipay = platform === 'mp-alipay';
const [templateExt, styleExt] = alipay ? ['.axml', '.acss'] : ['.wxml', '.wxss'];
const read = path => readFile(path, 'utf8');
const json = async path => JSON.parse(await read(path));
const page = 'pages/components/index';
const names = ['button', 'card', 'input', 'menu', 'nav', 'segmented', 'sheet', 'slider', 'switch'];

const manifest = await json(join(modulePath, 'package.json'));
assert.equal(manifest.id, pluginId);
assert.equal(manifest.dcloudext.type, 'component-vue');
assert.match(await read(join(modulePath, 'license.md')), /MIT License/);
assert.match(await read(join(modulePath, 'changelog.md')), new RegExp(manifest.version.replaceAll('.', '\\.')));
assert.ok(await read(join(modulePath, 'THIRD_PARTY_NOTICES.md')));

const app = await json(join(output, 'app.json'));
assert.ok(app.pages.includes(page));
const config = await json(join(output, page + '.json'));
const pageTemplate = await read(join(output, page + templateExt));
if (alipay) {
  assert.equal((await json(join(output, 'mini.project.json'))).component2, true);
  assert.doesNotMatch(pageTemplate, /<page-meta\b/);
} else {
  assert.equal(config.navigationStyle, 'custom');
  assert.match(pageTemplate.trimStart(), /^<page-meta(?:\s|>)/);
  assert.doesNotMatch(pageTemplate.match(/^\s*<page-meta[^>]*>/)?.[0] ?? '', /wx:(if|for)/);
}
assert.doesNotMatch(pageTemplate, /<(?:web-view|iframe)\b/);

for (const name of names) {
  const tag = `glass-${name}`;
  const entry = `components/${tag}/${tag}`;
  const source = await read(join(modulePath, `${entry}.vue`));
  assert.match(source, /<!-- #ifdef H5 -->/);
  assert.match(source, /<!-- #ifdef MP-WEIXIN \|\| MP-ALIPAY -->/);
  assert.ok(config.usingComponents?.[tag]?.endsWith(`/uni_modules/${pluginId}/${entry}`), tag);
  assert.match(pageTemplate, new RegExp('<' + tag + '(?:\\s|/|>)'));
  const built = join(output, 'uni_modules', pluginId, entry);
  const [template, style, js] = await Promise.all([templateExt, styleExt, '.js'].map(ext => read(built + ext)));
  assert.ok(template.trim().length && style.trim().length && js.trim().length, tag);
  assert.doesNotMatch(template, /<(?:web-view|iframe)\b/);
  assert.doesNotMatch(js, /createElementNS|feDisplacementMap|backdrop-filter:\s*url\(/);
}

const vendor = await read(join(output, 'common/vendor.js'));
assert.doesNotMatch(vendor, /feDisplacementMap|url\(#lg-refraction/);
console.log(`Verified ${platform} ${names.length} registrations, native ${templateExt}/${styleExt}/.js, and packaged notices for ${pluginId}@${manifest.version}.`);
