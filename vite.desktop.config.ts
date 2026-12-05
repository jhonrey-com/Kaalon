import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
const appVersion = String(pkg.version || '0.1.0');

export default defineConfig(() => ({
  base: './',
  define: {
    __KAALON_VERSION__: JSON.stringify(appVersion),
    __KAALON_EDITION__: JSON.stringify('desktop'),
  },
  clearScreen: false,
  server: {
    port: 1421,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  plugins: [
    {
      name: 'kaalon-desktop-index-alias',
      closeBundle() {
        const outDir = resolve(rootDir, 'dist-desktop');
        const srcHtml = resolve(outDir, 'desktop.html');
        const dstHtml = resolve(outDir, 'index.html');
        if (existsSync(srcHtml)) {
          copyFileSync(srcHtml, dstHtml);
        }
      },
    },
  ],
  build: {
    outDir: 'dist-desktop',
    emptyOutDir: true,
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      input: {
        desktop: resolve(rootDir, 'desktop.html'),
        course: resolve(rootDir, 'course/index.html'),
        help: resolve(rootDir, 'help/index.html'),
      },
    },
  },
}));
