import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const landingDir = resolve(rootDir, 'landing');
mkdirSync(landingDir, { recursive: true });

const server = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const { createKaalonLandingProject } = await server.ssrLoadModule('/src/core/kaalonLandingProject.ts');
  const { compileProjectToFiles } = await server.ssrLoadModule('/src/core/htmlCodec.ts');

  const project = createKaalonLandingProject();
  const files = compileProjectToFiles(project);

  const html = files['index.html']
    .replace(
      '<title>',
      '<link rel="icon" type="image/svg+xml" href="../kaalon-logo.svg" />\n    <title>'
    )
    .replace('<script src="app.js" defer></script>', '<script type="module" src="./app.js"></script>');

  writeFileSync(resolve(landingDir, 'index.html'), html, 'utf8');
  writeFileSync(resolve(landingDir, 'styles.css'), files['styles.css'], 'utf8');
  writeFileSync(resolve(landingDir, 'app.js'), files['app.js'], 'utf8');
  console.log('Generated landing/index.html, landing/styles.css, and landing/app.js via Kaalon engine.');
} finally {
  await server.close();
}
