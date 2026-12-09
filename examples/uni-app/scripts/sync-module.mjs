import { cp, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildUniApp, pluginId } from '../../../scripts/build-uni-app.mjs';

const isProjectFile = path => basename(path) !== '.DS_Store';

await buildUniApp(fileURLToPath(new URL(`../src/uni_modules/${pluginId}/`, import.meta.url)));

await cp(new URL('../../showcase/', import.meta.url), new URL('../src/showcase/', import.meta.url), {
  recursive: true,
  filter: path => isProjectFile(path) && basename(path) !== 'components.ts',
});
await writeFile(new URL('../src/showcase/components.ts', import.meta.url), "export * from '../showcase-components';\n");

await cp(new URL('../../component-gallery/art/', import.meta.url), new URL('../src/static/glass-gallery/', import.meta.url), {
  recursive: true,
  filter: isProjectFile,
});
