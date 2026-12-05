import type { BackendDetection, BackendKind } from './types';

function detectNodeFramework(pkgJsonRaw: string): string | undefined {
  try {
    const pkg = JSON.parse(pkgJsonRaw) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if ('hono' in deps) return 'Hono';
    if ('fastify' in deps) return 'Fastify';
    if ('express' in deps) return 'Express';
    if ('next' in deps) return 'Next.js';
    if ('astro' in deps) return 'Astro';
    if ('koa' in deps) return 'Koa';
  } catch {
    return undefined;
  }
  return undefined;
}

export function detectBackendStack(files: Record<string, string>): BackendDetection {
  const paths = Object.keys(files);
  const entryFiles: string[] = [];

  if ('package.json' in files) {
    const framework = detectNodeFramework(files['package.json']);
    for (const p of paths) {
      if (/^(src\/)?(server|index|app|main)\.(ts|js|mjs|cjs)$/.test(p)) {
        entryFiles.push(p);
      }
    }
    if (framework || entryFiles.length > 0) {
      return { kind: 'node-ts', framework: framework ?? 'Node.js / TypeScript', entryFiles };
    }
  }

  const pythonMarkers = ['requirements.txt', 'pyproject.toml', 'app.py', 'main.py', 'manage.py'];
  const pyMatches = paths.filter((p) => pythonMarkers.includes(p) || p.endsWith('.py'));
  if (pyMatches.length > 0) {
    const req = files['requirements.txt'] ?? files['pyproject.toml'] ?? '';
    let framework: string | undefined;
    if (/fastapi/i.test(req)) framework = 'FastAPI';
    else if (/django/i.test(req)) framework = 'Django';
    else if (/flask/i.test(req)) framework = 'Flask';
    return { kind: 'python', framework, entryFiles: pyMatches.slice(0, 5) };
  }

  const phpMatches = paths.filter((p) => p === 'composer.json' || p === 'artisan' || p.endsWith('.php'));
  if (phpMatches.length > 0) {
    const comp = files['composer.json'] ?? '';
    const isLaravel = paths.includes('artisan') || /laravel\/framework/i.test(comp) || paths.some((p) => p.endsWith('.blade.php'));
    return {
      kind: isLaravel ? 'laravel' : 'php',
      framework: isLaravel ? 'Laravel' : 'PHP',
      entryFiles: phpMatches.slice(0, 5),
    };
  }

  const rubyMatches = paths.filter(
    (p) => p === 'Gemfile' || p === 'config.ru' || p.endsWith('.rb') || p.endsWith('.erb')
  );
  if (rubyMatches.length > 0) {
    const gemfile = files['Gemfile'] ?? '';
    const isRails =
      /gem\s+['"]rails['"]/i.test(gemfile) || paths.some((p) => p.startsWith('config/routes.rb'));
    const isSinatra = /gem\s+['"]sinatra['"]/i.test(gemfile);
    return {
      kind: 'ruby',
      framework: isRails ? 'Ruby on Rails' : isSinatra ? 'Sinatra' : 'Ruby',
      entryFiles: rubyMatches.slice(0, 5),
    };
  }

  if ('go.mod' in files || paths.some((p) => p.endsWith('.go'))) {
    const mod = files['go.mod'] ?? '';
    let framework = 'Go net/http';
    if (/gofiber/i.test(mod)) framework = 'Fiber';
    else if (/gin-gonic/i.test(mod)) framework = 'Gin';
    return {
      kind: 'go',
      framework,
      entryFiles: paths.filter((p) => p.endsWith('.go') || p === 'go.mod').slice(0, 5),
    };
  }

  if ('Cargo.toml' in files || paths.some((p) => p.endsWith('.rs'))) {
    const cargo = files['Cargo.toml'] ?? '';
    let framework = 'Rust';
    if (/axum/i.test(cargo)) framework = 'Axum';
    else if (/actix-web/i.test(cargo)) framework = 'Actix Web';
    return {
      kind: 'rust',
      framework,
      entryFiles: paths.filter((p) => p.endsWith('.rs') || p === 'Cargo.toml').slice(0, 5),
    };
  }

  return { kind: 'static', entryFiles: [] };
}

export function formatBackendLabel(kind: BackendKind, framework?: string): string {
  if (kind === 'static') return 'Static HTML/CSS/JS';
  return framework ? `${framework} (${kind})` : kind;
}
