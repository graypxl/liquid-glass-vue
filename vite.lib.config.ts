import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const project = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'liquid-glass-package-notices',
      async closeBundle() {
        await Promise.all(['LICENSE', 'THIRD_PARTY_NOTICES.md'].map(name =>
          copyFile(project(name), project(`packages/vue/dist/${name}`)),
        ));
      },
    },
  ],
  build: {
    outDir: project('packages/vue/dist'),
    emptyOutDir: true,
    lib: { entry: project('packages/vue/src/index.ts'), formats: ['es'], fileName: 'index', cssFileName: 'styles' },
    rollupOptions: { external: ['vue'] },
  },
});
