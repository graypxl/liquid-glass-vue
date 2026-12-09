import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const built = resolve(process.cwd(), process.env.UNI_OUTPUT_DIR || 'dist/build/mp-weixin');
const app = JSON.parse(await readFile(join(built, 'app.json'), 'utf8'));
const entry = 'pages/index/index';
assert.equal(app.pages[0], entry, 'The mini program must boot to the phone case');
assert.equal(app.darkmode, true, 'Expected the mini program to opt in to host dark mode');
const theme = JSON.parse(await readFile(join(built, app.themeLocation), 'utf8'));
assert.equal(theme.light.navigationTextStyle, 'black');
assert.equal(theme.dark.navigationTextStyle, 'white');

const visited = new Set();
const templates = [];
async function checkPage(file) {
  if (visited.has(file)) return;
  visited.add(file);

  const [template, metadata, styles] = await Promise.all([
    readFile(file + '.wxml', 'utf8'),
    readFile(file + '.json', 'utf8'),
    readFile(file + '.wxss', 'utf8'),
    access(file + '.js'),
  ]);
  assert.ok(template.trim(), 'Missing view elements in ' + file);
  assert.ok(styles.trim(), 'Missing layout styles in ' + file);
  assert.doesNotMatch(template, /<(web-view|iframe)(?=[\s/>])/i, 'Expected a native view in ' + file);
  templates.push(template);

  if (file === join(built, entry)) {
    for (const section of ['phone-header', 'phone-home', 'phone-feed', 'phone-dock']) {
      assert.ok(template.includes(section), 'Missing phone section: ' + section);
    }
  }

  const nativeComponents = JSON.parse(metadata).usingComponents ?? {};
  await Promise.all(Object.values(nativeComponents).map(component => {
    const target = component.startsWith('/') ? join(built, component) : resolve(dirname(file), component);
    return checkPage(target);
  }));
}

await checkPage(join(built, entry));
assert.ok(visited.size >= 5, 'Expected the page and four interactive native controls');
assert.ok(templates.some(template => /<input(?=[\s/>])/.test(template)), 'Missing native search input');

const assetSource = fileURLToPath(new URL('../src/static/showcase/', import.meta.url));
const assetOutput = join(built, 'static/showcase');
async function listAssets(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries
    .filter(file => file.isFile() && !file.name.startsWith('.'))
    .map(file => relative(directory, join(file.parentPath, file.name)))
    .sort();
}

const [assets, packagedAssets] = await Promise.all([listAssets(assetSource), listAssets(assetOutput)]);
assert.ok(assets.length > 0, 'Missing shared phone assets');
assert.deepEqual(packagedAssets, assets, 'Missing or stale packaged assets');
const imageFormats = { '.png': 'png', '.jpg': 'jpeg' };
await Promise.all(assets.map(async asset => {
  const format = imageFormats[extname(asset)];
  assert.ok(format, 'Unexpected local image format: ' + asset);
  const [expected, actual] = await Promise.all([
    readFile(join(assetSource, asset)),
    readFile(join(assetOutput, asset)),
  ]);
  assert.ok(actual.equals(expected), 'Modified or stale asset: ' + asset);
  const { format: decoded, width, height } = await sharp(actual).metadata();
  assert.ok(decoded === format && width > 0 && height > 0, 'Invalid image: ' + asset);
}));

const config = JSON.parse(await readFile(join(built, 'project.config.json'), 'utf8'));
assert.ok(config.packOptions?.include?.some(rule => rule.type === 'folder' && rule.value === 'static/showcase'),
  'Preview must explicitly pack the dynamic image paths');

const imageModules = [...visited, join(built, 'generated/phone-fixtures'), join(built, 'common/assets')];
await Promise.all(imageModules.map(async module => {
  const code = await readFile(module + '.js', 'utf8');
  assert.doesNotMatch(code, /\.(svg|webp)(?=["'`])/, 'Legacy image reference in ' + module);
  for (const [, path] of code.matchAll(/["']\/static\/showcase\/([^"']+\.(?:png|jpg))["']/g)) {
    assert.ok(assets.includes(path), 'Missing referenced asset: ' + path);
  }
}));

console.log(`Verified native entry, ${visited.size - 1} component templates, and ${assets.length} local PNG/JPEG assets.`);
