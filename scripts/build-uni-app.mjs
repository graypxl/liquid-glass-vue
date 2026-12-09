import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'packages/uni-app');
const manifest = JSON.parse(await readFile(join(source, 'package.json'), 'utf8'));
const web = join(root, 'packages/web');
const native = join(source, 'src');

export const pluginId = manifest.id;
export const defaultPluginPath = join(root, 'dist/uni_modules', pluginId);

const projectFile = path => basename(path) !== '.DS_Store';

export async function buildUniApp(destination = defaultPluginPath) {
  const components = (await readdir(join(web, 'components'), { withFileTypes: true }))
    .filter(entry => entry.isDirectory() && entry.name.startsWith('glass-'))
    .map(entry => entry.name).sort();

  // Build in a sibling directory so an incomplete build never replaces a working plugin.
  await mkdir(dirname(destination), { recursive: true });
  const staging = await mkdtemp(join(dirname(destination), '.liquid-glass-'));
  try {
    await Promise.all([
      cp(web, join(staging, 'web'), { recursive: true, filter: projectFile }),
      cp(join(root, 'packages/core'), join(staging, 'core'), { recursive: true, filter: projectFile }),
      cp(native, staging, { recursive: true, filter: projectFile }),
      cp(join(source, 'package.json'), join(staging, 'package.json')),
      cp(join(source, 'readme.md'), join(staging, 'readme.md')),
      cp(join(source, 'changelog.md'), join(staging, 'changelog.md')),
      cp(join(root, 'LICENSE'), join(staging, 'license.md')),
      cp(join(root, 'THIRD_PARTY_NOTICES.md'), join(staging, 'THIRD_PARTY_NOTICES.md')),
    ]);

    await Promise.all(components.map(async name => {
      const path = join(staging, 'components', name, `${name}.vue`);
      const nativeComponent = (await readFile(path, 'utf8')).trimEnd();
      // Top-level conditionals select a complete SFC before Vue parses it.
      // Returning the Web component itself keeps its slots, emits and DOM ref behavior.
      const h5 = [
        '<!-- #ifdef H5 -->',
        '<script lang="ts">',
        `export { default } from '../../web/components/${name}/${name}.vue';`,
        '</script>',
        '<!-- #endif -->',
      ].join('\n');
      await writeFile(path, `${h5}\n\n<!-- #ifdef MP-WEIXIN || MP-ALIPAY -->\n${nativeComponent}\n<!-- #endif -->\n`);
    }));

    await rm(destination, { recursive: true, force: true });
    await rename(staging, destination);
    return { destination, components, version: manifest.version };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { destination, components, version } = await buildUniApp();
  console.log(`Built ${components.length} components for ${pluginId}@${version}\n${destination}`);
}
