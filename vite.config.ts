import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
const appVersion = String(pkg.version || '0.3.0');

export default defineConfig(() => ({
  base: './',
  define: {
    __KAALON_VERSION__: JSON.stringify(appVersion),
    __KAALON_EDITION__: JSON.stringify('web'),
  },
  clearScreen: false,
  server: {
    port: 1421,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        landing: resolve(rootDir, 'landing/index.html'),
        course: resolve(rootDir, 'course/index.html'),
        help: resolve(rootDir, 'help/index.html'),
      },
    },
  },
}));
