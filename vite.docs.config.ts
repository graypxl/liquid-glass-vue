import vue from '@vitejs/plugin-vue';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { referenceText } from './docs/src/reference-text';

const resolve = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const siteText = {
  ...referenceText,
  '/LICENSE': readFileSync(resolve('./LICENSE'), 'utf8'),
  '/THIRD_PARTY_NOTICES.md': readFileSync(resolve('./THIRD_PARTY_NOTICES.md'), 'utf8'),
};

const referencePages: Plugin = {
  name: 'liquid-glass-reference-pages',
  configureServer(server) {
    for (const [path, source] of Object.entries(siteText)) {
      server.middlewares.use(path, (_request, response) => {
        response.setHeader('Content-Type', path.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/plain; charset=utf-8');
        response.end(source);
      });
    }
  },
  generateBundle() {
    for (const [path, source] of Object.entries(siteText)) {
      this.emitFile({ type: 'asset', fileName: path.slice(1), source });
    }
  },
};

export default defineConfig({
  root: resolve('./docs'),
  plugins: [vue(), referencePages],
  resolve: { dedupe: ['vue'] },
  server: { fs: { allow: [resolve('./')] } },
  build: {
    outDir: resolve('./dist-docs'),
    emptyOutDir: true,
    rollupOptions: {
      input: [
        resolve('./docs/index.html'), resolve('./docs/zh/index.html'),
        resolve('./docs/docs/index.html'),
        resolve('./docs/playground/index.html'),
        resolve('./docs/gallery/index.html'),
      ],
    },
  },
});
