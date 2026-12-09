import { cp, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const isProjectFile = path => basename(path) !== '.DS_Store';

await cp(
  new URL('../../../uni_modules/atom-glass-nav/', import.meta.url),
  new URL('../src/uni_modules/atom-glass-nav/', import.meta.url),
  { recursive: true, filter: isProjectFile },
);

await cp(new URL('../../showcase/', import.meta.url), new URL('../src/showcase/', import.meta.url), {
  recursive: true,
  filter: path => isProjectFile(path) && basename(path) !== 'components.ts',
});
await writeFile(new URL('../src/showcase/components.ts', import.meta.url), "export * from '../showcase-components';\n");
