import { compileCrmInfraBundle } from './crmInfra';
import { compileNodesHtml, compileProjectScript, compileStylesheet, sanitizeRelativePath } from './htmlCodec';
import type { BackendKind, CanvasNode, KaalonProject } from './types';

export type BackendExportTarget =
  | 'php'
  | 'laravel'
  | 'ruby-rails'
  | 'ruby-sinatra'
  | 'python-fastapi'
  | 'node-express'
  | 'go-http';

export interface BackendTargetSpec {
  id: BackendExportTarget;
  kind: BackendKind;
  name: string;
  runtime: string;
  summary: string;
  devCommand: string;
}

export const BACKEND_TARGETS: BackendTargetSpec[] = [
  {
    id: 'php',
    kind: 'php',
    name: 'PHP 8',
    runtime: 'PHP 8.2+ Built-in / FPM',
    summary: 'Server-rendered PHP templates with shared includes/header.php & footer.php and JSON/form handlers.',
    devCommand: 'php -S 127.0.0.1:8000 -t public',
  },
  {
    id: 'laravel',
    kind: 'laravel',
    name: 'Laravel Blade',
    runtime: 'PHP 8.2+ & Composer',
    summary: 'Laravel Blade layout, routes/web.php, SiteController, CSRF-protected API endpoints, and Blade partials.',
    devCommand: 'php artisan serve --host=127.0.0.1 --port=8000',
  },
  {
    id: 'ruby-rails',
    kind: 'ruby',
    name: 'Ruby on Rails',
    runtime: 'Ruby 3.2+ & Rails 7',
    summary: 'ERB layout with shared _header/_footer partials, PagesController, API JSON controller, and routes.rb.',
    devCommand: 'bundle exec rails server -p 3000',
  },
  {
    id: 'ruby-sinatra',
    kind: 'ruby',
    name: 'Ruby Sinatra',
    runtime: 'Ruby 3.2+ & Puma',
    summary: 'Lightweight Sinatra app.rb server with ERB views and /api/handler JSON route.',
    devCommand: 'bundle exec ruby app.rb -p 4567',
  },
  {
    id: 'python-fastapi',
    kind: 'python',
    name: 'Python FastAPI',
    runtime: 'Python 3.11+ & Uvicorn',
    summary: 'Async FastAPI application serving compiled pages, static assets, and /api/submit JSON handlers.',
    devCommand: 'uvicorn main:app --host 127.0.0.1 --port 8000 --reload',
  },
  {
    id: 'node-express',
    kind: 'node-ts',
    name: 'Node Express',
    runtime: 'Node.js 20+ ESM',
    summary: 'Clean Express 4 server serving pages, static assets, health probe, and API POST handlers.',
    devCommand: 'node server.mjs',
  },
  {
    id: 'go-http',
    kind: 'go',
    name: 'Go net/http',
    runtime: 'Go 1.22+ Standard Library',
    summary: 'Zero-dependency Go web server embedding static routes and JSON API endpoints.',
    devCommand: 'go run .',
  },
];

function pageSlug(filename: string): string {
  const clean = (sanitizeRelativePath(filename) ?? 'index.html')
    .replace(/\.html?$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || 'index';
}

function escapePhp(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function splitSharedParts(
  children: CanvasNode[],
  project: KaalonProject
): { headerHtml: string; footerHtml: string; bodyChildren: CanvasNode[] } {
  const regions = project.sharedRegions ?? {};
  let headerHtml = '';
  let footerHtml = '';

  const filtered = children.filter((node) => {
    const role = node.attrs['data-kaalon-shared-role'];
    const isSharedHeader = role === 'header' || (regions.header?.sourceNodeId === node.id);
    const isSharedFooter = role === 'footer' || (regions.footer?.sourceNodeId === node.id);
    if (isSharedHeader) {
      if (!headerHtml) headerHtml = compileNodesHtml([node], 2);
      return false;
    }
    if (isSharedFooter) {
      if (!footerHtml) footerHtml = compileNodesHtml([node], 2);
      return false;
    }
    return true;
  });

  if (!headerHtml && regions.header) {
    const hp = project.pages.find((p) => p.id === regions.header?.sourcePageId);
    const hn = hp?.root.children.find((c) => c.id === regions.header?.sourceNodeId);
    if (hn) headerHtml = compileNodesHtml([hn], 2);
  }
  if (!footerHtml && regions.footer) {
    const fp = project.pages.find((p) => p.id === regions.footer?.sourcePageId);
    const fn = fp?.root.children.find((c) => c.id === regions.footer?.sourceNodeId);
    if (fn) footerHtml = compileNodesHtml([fn], 2);
  }

  return { headerHtml, footerHtml, bodyChildren: filtered };
}

function baseStaticAssets(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  out['styles.css'] = compileStylesheet(project);
  out['app.js'] = compileProjectScript(project);
  if (project.files['favicon.svg']) {
    out['favicon.svg'] = project.files['favicon.svg'];
  }
  return out;
}

function buildPhpBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['public/assets/styles.css'] = assets['styles.css'];
  out['public/assets/app.js'] = assets['app.js'];
  if (assets['favicon.svg']) out['public/favicon.svg'] = assets['favicon.svg'];

  const firstSplit = splitSharedParts(project.pages[0]?.root.children ?? [], project);
  out['includes/header.php'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?= htmlspecialchars($pageTitle ?? '${escapePhp(project.manifest.name)}', ENT_QUOTES, 'UTF-8') ?></title>
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body>
${firstSplit.headerHtml || '    <!-- Shared Header Placeholder -->'}
`;
  out['includes/footer.php'] = `${firstSplit.footerHtml || '    <!-- Shared Footer Placeholder -->'}
    <script src="/assets/app.js" defer></script>
  </body>
</html>
`;

  for (const page of project.pages) {
    const slug = pageSlug(page.filename);
    const { bodyChildren } = splitSharedParts(page.root.children, project);
    const bodyHtml = compileNodesHtml(bodyChildren, 4);
    out[`public/${slug}.php`] = `<?php
$pageTitle = '${escapePhp(page.title || page.name)}';
require __DIR__ . '/../includes/header.php';
?>
${bodyHtml}
<?php require __DIR__ . '/../includes/footer.php'; ?>
`;
  }

  out['public/api/handler.php'] = `<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}
$raw = file_get_contents('php://input') ?: '';
$payload = json_decode($raw, true);
if (!is_array($payload)) {
  $payload = $_POST;
}
echo json_encode(['ok' => true, 'received' => array_keys($payload)], JSON_UNESCAPED_SLASHES);
`;

  out['composer.json'] = JSON.stringify(
    {
      name: `kaalon/${pageSlug(project.manifest.name)}`,
      description: 'PHP 8 site compiled by Kaalon',
      require: { php: '>=8.2' },
    },
    null,
    2
  ) + '\n';
  out['README-PHP.md'] = `# ${project.manifest.name} (PHP 8)\n\nRun locally:\n\`\`\`bash\nphp -S 127.0.0.1:8000 -t public\n\`\`\`\n`;
  return out;
}

function buildLaravelBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['public/assets/styles.css'] = assets['styles.css'];
  out['public/assets/app.js'] = assets['app.js'];

  const firstSplit = splitSharedParts(project.pages[0]?.root.children ?? [], project);
  out['resources/views/partials/header.blade.php'] =
    firstSplit.headerHtml || '{{-- Shared header region --}}';
  out['resources/views/partials/footer.blade.php'] =
    firstSplit.footerHtml || '{{-- Shared footer region --}}';

  out['resources/views/layouts/app.blade.php'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <title>@yield('title', '${escapePhp(project.manifest.name)}')</title>
    <link rel="stylesheet" href="{{ asset('assets/styles.css') }}" />
  </head>
  <body>
    @include('partials.header')
    @yield('content')
    @include('partials.footer')
    <script src="{{ asset('assets/app.js') }}" defer></script>
  </body>
</html>
`;

  const routeLines: string[] = [
    '<?php',
    '',
    'use Illuminate\\Support\\Facades\\Route;',
    'use App\\Http\\Controllers\\SiteController;',
    'use App\\Http\\Controllers\\ApiController;',
    '',
  ];
  const controllerMethods: string[] = [
    '<?php',
    '',
    'namespace App\\Http\\Controllers;',
    '',
    'use Illuminate\\View\\View;',
    '',
    'class SiteController extends Controller',
    '{',
  ];

  for (const page of project.pages) {
    const slug = pageSlug(page.filename);
    const fnName = slug.replace(/-/g, '_');
    const urlPath = slug === 'index' ? '/' : `/${slug}`;
    const { bodyChildren } = splitSharedParts(page.root.children, project);
    const bodyHtml = compileNodesHtml(bodyChildren, 2);

    out[`resources/views/pages/${slug}.blade.php`] = `@extends('layouts.app')

@section('title', '${escapePhp(page.title || page.name)}')

@section('content')
${bodyHtml}
@endsection
`;
    routeLines.push(`Route::get('${urlPath}', [SiteController::class, '${fnName}']);`);
    controllerMethods.push(
      `    public function ${fnName}(): View\n    {\n        return view('pages.${slug}');\n    }\n`
    );
  }

  routeLines.push("Route::post('/api/action', [ApiController::class, 'handle']);");
  controllerMethods.push('}');

  out['routes/web.php'] = routeLines.join('\n') + '\n';
  out['app/Http/Controllers/SiteController.php'] = controllerMethods.join('\n') + '\n';
  out['app/Http/Controllers/ApiController.php'] = `<?php

namespace App\\Http\\Controllers;

use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;

class ApiController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'keys' => array_keys($request->all()),
        ]);
    }
}
`;
  out['composer.json'] = JSON.stringify(
    {
      name: `kaalon/${pageSlug(project.manifest.name)}-laravel`,
      require: { php: '>=8.2', 'laravel/framework': '^11.0' },
    },
    null,
    2
  ) + '\n';
  out['.env.example'] = 'APP_NAME=' + JSON.stringify(project.manifest.name) + '\nAPP_ENV=production\nAPP_KEY=\n';
  return out;
}

function buildRubyRailsBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['public/assets/styles.css'] = assets['styles.css'];
  out['public/assets/app.js'] = assets['app.js'];

  const firstSplit = splitSharedParts(project.pages[0]?.root.children ?? [], project);
  out['app/views/shared/_header.html.erb'] =
    firstSplit.headerHtml || '<!-- Shared Rails header -->';
  out['app/views/shared/_footer.html.erb'] =
    firstSplit.footerHtml || '<!-- Shared Rails footer -->';
  out['app/views/layouts/application.html.erb'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="<%= form_authenticity_token %>" />
    <title><%= content_for?(:title) ? yield(:title) : "${project.manifest.name.replace(/"/g, '\\"')}" %></title>
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body>
    <%= render "shared/header" %>
    <%= yield %>
    <%= render "shared/footer" %>
    <script src="/assets/app.js" defer></script>
  </body>
</html>
`;

  const routes: string[] = ['Rails.application.routes.draw do'];
  const actions: string[] = ['class PagesController < ApplicationController'];

  for (const page of project.pages) {
    const slug = pageSlug(page.filename);
    const action = slug.replace(/-/g, '_');
    const { bodyChildren } = splitSharedParts(page.root.children, project);
    const bodyHtml = compileNodesHtml(bodyChildren, 2);
    out[`app/views/pages/${action}.html.erb`] = `<% content_for :title, "${(page.title || page.name).replace(/"/g, '\\"')}" %>\n${bodyHtml}\n`;
    routes.push(slug === 'index' ? `  root "pages#${action}"` : `  get "/${slug}", to: "pages#${action}"`);
    actions.push(`  def ${action}\n  end`);
  }

  routes.push('  post "/api/records", to: "api#records"', 'end');
  actions.push('end');

  out['config/routes.rb'] = routes.join('\n') + '\n';
  out['app/controllers/pages_controller.rb'] = actions.join('\n') + '\n';
  out['app/controllers/api_controller.rb'] = `class ApiController < ApplicationController
  def records
    render json: { ok: true, status: "received", timestamp: Time.now.utc.iso8601 }
  end
end
`;
  out['Gemfile'] = `source "https://rubygems.org"

gem "rails", "~> 7.2"
gem "puma", "~> 6.4"
`;
  return out;
}

function buildRubySinatraBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['public/assets/styles.css'] = assets['styles.css'];
  out['public/assets/app.js'] = assets['app.js'];

  const appLines = [
    'require "sinatra"',
    'require "json"',
    '',
    'set :public_folder, File.expand_path("public", __dir__)',
    '',
  ];
  for (const page of project.pages) {
    const slug = pageSlug(page.filename);
    const route = slug === 'index' ? '/' : `/${slug}`;
    out[`views/${slug}.erb`] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${page.title || page.name}</title>
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body>
${compileNodesHtml(page.root.children, 4)}
    <script src="/assets/app.js" defer></script>
  </body>
</html>
`;
    appLines.push(`get "${route}" do\n  erb :${slug.replace(/-/g, '_')}\nend\n`);
  }
  appLines.push(
    'post "/api/handler" do\n  content_type :json\n  { ok: true, received_at: Time.now.utc.iso8601 }.to_json\nend\n'
  );
  out['app.rb'] = appLines.join('\n');
  out['Gemfile'] = `source "https://rubygems.org"\ngem "sinatra"\ngem "puma"\n`;
  return out;
}

function buildFastApiBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['static/styles.css'] = assets['styles.css'];
  out['static/app.js'] = assets['app.js'];

  const lines = [
    'from pathlib import Path',
    'from fastapi import FastAPI, Request',
    'from fastapi.responses import HTMLResponse, JSONResponse',
    'from fastapi.staticfiles import StaticFiles',
    '',
    'app = FastAPI()',
    'app.mount("/static", StaticFiles(directory="static"), name="static")',
    'TEMPLATES = Path(__file__).parent / "templates"',
    '',
  ];
  for (const page of project.pages) {
    const slug = pageSlug(page.filename);
    const route = slug === 'index' ? '/' : `/${slug}`;
    out[`templates/${slug}.html`] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${page.title || page.name}</title>
    <link rel="stylesheet" href="/static/styles.css" />
  </head>
  <body>
${compileNodesHtml(page.root.children, 4)}
    <script src="/static/app.js" defer></script>
  </body>
</html>
`;
    lines.push(
      `@app.get("${route}", response_class=HTMLResponse)\nasync def page_${slug.replace(/-/g, '_')}():\n    return (TEMPLATES / "${slug}.html").read_text(encoding="utf-8")\n`
    );
  }
  lines.push(
    '@app.post("/api/submit")\nasync def api_submit(request: Request):\n    data = await request.json()\n    return JSONResponse({"ok": True, "keys": list(data.keys()) if isinstance(data, dict) else []})\n'
  );
  out['main.py'] = lines.join('\n');
  out['requirements.txt'] = 'fastapi>=0.115.0\nuvicorn[standard]>=0.30.0\n';
  return out;
}

function buildNodeExpressBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['public/styles.css'] = assets['styles.css'];
  out['public/app.js'] = assets['app.js'];

  for (const page of project.pages) {
    const clean = sanitizeRelativePath(page.filename) ?? 'index.html';
    out[`public/${clean}`] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${page.title || page.name}</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
${compileNodesHtml(page.root.children, 4)}
    <script src="/app.js" defer></script>
  </body>
</html>
`;
  }
  out['server.mjs'] = `import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/submit', (req, res) => res.json({ ok: true, keys: Object.keys(req.body || {}) }));
const port = Number(process.env.PORT || 3000);
app.listen(port, '127.0.0.1', () => console.log('Express server listening on ' + port));
`;
  out['package.json'] = JSON.stringify(
    { name: pageSlug(project.manifest.name), type: 'module', dependencies: { express: '^4.21.1' } },
    null,
    2
  ) + '\n';
  return out;
}

function buildGoHttpBundle(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const assets = baseStaticAssets(project);
  out['static/styles.css'] = assets['styles.css'];
  out['static/app.js'] = assets['app.js'];

  for (const page of project.pages) {
    const clean = sanitizeRelativePath(page.filename) ?? 'index.html';
    out[`static/${clean}`] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${page.title || page.name}</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
${compileNodesHtml(page.root.children, 4)}
    <script src="/app.js" defer></script>
  </body>
</html>
`;
  }
  out['go.mod'] = `module kaalon/${pageSlug(project.manifest.name)}\n\ngo 1.22\n`;
  out['main.go'] = `package main

import (
\t"embed"
\t"io/fs"
\t"log"
\t"net/http"
)

//go:embed static
var staticFS embed.FS

func main() {
\tsub, err := fs.Sub(staticFS, "static")
\tif err != nil {
\t\tlog.Fatal(err)
\t}
\tmux := http.NewServeMux()
\tmux.Handle("/", http.FileServer(http.FS(sub)))
\tmux.HandleFunc("/api/health", func(w http.ResponseWriter, r *http.Request) {
\t\tw.Header().Set("Content-Type", "application/json")
\t\tw.Write([]byte(\`{"status":"ok"}\`))
\t})
\tlog.Println("Listening on http://127.0.0.1:8080")
\tlog.Fatal(http.ListenAndServe("127.0.0.1:8080", mux))
}
`;
  return out;
}

export function compileBackendBundle(
  project: KaalonProject,
  target: BackendExportTarget
): Record<string, string> {
  let files: Record<string, string>;
  switch (target) {
    case 'php':
      files = buildPhpBundle(project);
      break;
    case 'laravel':
      files = buildLaravelBundle(project);
      break;
    case 'ruby-rails':
      files = buildRubyRailsBundle(project);
      break;
    case 'ruby-sinatra':
      files = buildRubySinatraBundle(project);
      break;
    case 'python-fastapi':
      files = buildFastApiBundle(project);
      break;
    case 'node-express':
      files = buildNodeExpressBundle(project);
      break;
    case 'go-http':
      files = buildGoHttpBundle(project);
      break;
  }
  if (project.crmInfra?.enabled) {
    return {
      ...files,
      ...compileCrmInfraBundle(project.crmInfra, project.manifest.name),
    };
  }
  return files;
}
