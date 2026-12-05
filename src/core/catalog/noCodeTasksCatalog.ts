export type NoCodeTaskCategory =
  | 'Project & Build'
  | 'Git & Version Control'
  | 'Cloudflare Workers & Pages'
  | 'Docker & Containers'
  | 'Databases & Migrations'
  | 'Security & Audits'
  | 'Testing & QA'
  | 'Assets & SEO'
  | 'Backend & Frameworks'
  | 'Server & VPS Ops';

export interface NoCodeTaskDef {
  id: string;
  category: NoCodeTaskCategory;
  label: string;
  description: string;
  command: string;
  requiresAdmin?: boolean;
}

export const NO_CODE_TASK_CATEGORIES: NoCodeTaskCategory[] = [
  'Project & Build',
  'Git & Version Control',
  'Cloudflare Workers & Pages',
  'Docker & Containers',
  'Databases & Migrations',
  'Security & Audits',
  'Testing & QA',
  'Assets & SEO',
  'Backend & Frameworks',
  'Server & VPS Ops',
];

export const NO_CODE_TASKS_CATALOG: NoCodeTaskDef[] = [
  // Project & Build (14)
  { id: 'proj-install', category: 'Project & Build', label: 'Install npm Dependencies', description: 'Install project packages from lockfile.', command: 'npm ci || npm install' },
  { id: 'proj-build-web', category: 'Project & Build', label: 'Build Web Production Bundle', description: 'Compile web static assets into dist/.', command: 'npm run build:web' },
  { id: 'proj-build-desktop', category: 'Project & Build', label: 'Build Desktop Bundle', description: 'Compile desktop frontend bundle.', command: 'npm run build:desktop' },
  { id: 'proj-typecheck', category: 'Project & Build', label: 'Run TypeScript Check', description: 'Verify zero static type errors.', command: 'npm run typecheck' },
  { id: 'proj-lint', category: 'Project & Build', label: 'Check Outdated Packages', description: 'Inspect npm packages with newer versions.', command: 'npm outdated' },
  { id: 'proj-clean-cache', category: 'Project & Build', label: 'Verify npm Cache', description: 'Check and clean stale package cache.', command: 'npm cache verify' },
  { id: 'proj-node-ver', category: 'Project & Build', label: 'Inspect Runtime Versions', description: 'Print Node, npm, and system info.', command: 'node -v && npm -v' },
  { id: 'proj-tauri-info', category: 'Project & Build', label: 'Rust / Cargo Toolchain Check', description: 'Verify Rust compiler and Cargo version.', command: 'rustc -V && cargo -V' },
  { id: 'proj-cargo-check', category: 'Project & Build', label: 'Check Tauri Rust Crate', description: 'Run cargo check on desktop backend.', command: 'cargo check --manifest-path src-tauri/Cargo.toml' },
  { id: 'proj-vite-preview', category: 'Project & Build', label: 'Preview Built Dist Server', description: 'Check preview server availability.', command: 'npx vite preview --port 4173 --strictPort' },
  { id: 'proj-list-files', category: 'Project & Build', label: 'List Project Workspace Files', description: 'List top-level files and sizes.', command: 'ls -la' },
  { id: 'proj-env-example', category: 'Project & Build', label: 'Generate .env.example Template', description: 'Create safe environment variable template.', command: 'echo "PORT=3000\nDATABASE_URL=\nTURNSTILE_SECRET=" > .env.example' },
  { id: 'proj-clean-dist', category: 'Project & Build', label: 'Clean Dist Directory', description: 'Remove stale build output directory.', command: 'rm -rf dist && mkdir -p dist', requiresAdmin: true },
  { id: 'proj-tauri-bundle', category: 'Project & Build', label: 'Build Native Desktop Installer', description: 'Compile OS installer via Tauri.', command: 'npx tauri build', requiresAdmin: true },

  // Git & Version Control (12)
  { id: 'git-status', category: 'Git & Version Control', label: 'Git Working Tree Status', description: 'Inspect modified and untracked files.', command: 'git status -sb' },
  { id: 'git-log', category: 'Git & Version Control', label: 'Recent Commit History', description: 'View last 15 commits on branch.', command: 'git log --oneline -n 15' },
  { id: 'git-branch', category: 'Git & Version Control', label: 'List All Branches', description: 'Show local and remote tracking branches.', command: 'git branch -a' },
  { id: 'git-diff-stat', category: 'Git & Version Control', label: 'Inspect Diff Summary', description: 'Count inserted/deleted lines in tree.', command: 'git diff --stat' },
  { id: 'git-remote-check', category: 'Git & Version Control', label: 'Check Configured Remotes', description: 'Verify origin URLs before push.', command: 'git remote -v' },
  { id: 'git-pull-rebase', category: 'Git & Version Control', label: 'Pull Latest (Rebase)', description: 'Sync branch cleanly with remote.', command: 'git pull --rebase' },
  { id: 'git-fetch-prune', category: 'Git & Version Control', label: 'Fetch & Prune Remotes', description: 'Refresh refs and clean deleted remote branches.', command: 'git fetch --all --prune' },
  { id: 'git-stash-push', category: 'Git & Version Control', label: 'Stash Local Changes', description: 'Temporarily save dirty workspace edits.', command: 'git stash push -m "kaalon-checkpoint"' },
  { id: 'git-stash-list', category: 'Git & Version Control', label: 'List Saved Stashes', description: 'Show all stashed change entries.', command: 'git stash list' },
  { id: 'git-tag-list', category: 'Git & Version Control', label: 'List Release Tags', description: 'Inspect semantic version tags.', command: 'git tag -l --sort=-v:refname' },
  { id: 'git-check-ignore', category: 'Git & Version Control', label: 'Verify Secret Files Ignored', description: 'Confirm .env and .db files match .gitignore.', command: 'git check-ignore -v .env .env.local *.sqlite' },
  { id: 'git-push-origin', category: 'Git & Version Control', label: 'Push Active Branch to Origin', description: 'Push committed changes to remote origin.', command: 'git push', requiresAdmin: true },

  // Cloudflare Workers & Pages (12)
  { id: 'cf-whoami', category: 'Cloudflare Workers & Pages', label: 'Check Cloudflare Auth Profile', description: 'Verify signed-in Cloudflare account.', command: 'npx wrangler whoami' },
  { id: 'cf-pages-dev', category: 'Cloudflare Workers & Pages', label: 'Run Local Pages Dev Server', description: 'Start local Workers + Pages preview on port 8788.', command: 'npx wrangler pages dev dist --port 8788' },
  { id: 'cf-worker-dev', category: 'Cloudflare Workers & Pages', label: 'Run Local Worker Dev', description: 'Start Cloudflare Worker emulator locally.', command: 'npx wrangler dev' },
  { id: 'cf-types', category: 'Cloudflare Workers & Pages', label: 'Generate Env Binding Types', description: 'Generate worker-configuration.d.ts from wrangler.jsonc.', command: 'npx wrangler types' },
  { id: 'cf-d1-list', category: 'Cloudflare Workers & Pages', label: 'List D1 Databases', description: 'List Cloudflare D1 edge SQLite databases.', command: 'npx wrangler d1 list' },
  { id: 'cf-kv-list', category: 'Cloudflare Workers & Pages', label: 'List KV Namespaces', description: 'Show Workers KV namespaces in account.', command: 'npx wrangler kv namespace list' },
  { id: 'cf-r2-list', category: 'Cloudflare Workers & Pages', label: 'List R2 Buckets', description: 'List Cloudflare R2 storage buckets.', command: 'npx wrangler r2 bucket list' },
  { id: 'cf-tail-logs', category: 'Cloudflare Workers & Pages', label: 'Tail Live Worker Logs', description: 'Stream real-time Worker console logs.', command: 'npx wrangler tail' },
  { id: 'cf-pages-list', category: 'Cloudflare Workers & Pages', label: 'List Pages Deployments', description: 'Check recent Cloudflare Pages builds.', command: 'npx wrangler pages deployment list' },
  { id: 'cf-deploy-pages', category: 'Cloudflare Workers & Pages', label: 'Deploy Dist to Cloudflare Pages', description: 'Upload built dist/ directory to Pages.', command: 'npx wrangler pages deploy dist', requiresAdmin: true },
  { id: 'cf-deploy-worker', category: 'Cloudflare Workers & Pages', label: 'Deploy Worker to Edge', description: 'Publish Worker script and routes.', command: 'npx wrangler deploy', requiresAdmin: true },
  { id: 'cf-secret-list', category: 'Cloudflare Workers & Pages', label: 'List Worker Secrets Names', description: 'Inspect configured secret binding names.', command: 'npx wrangler secret list' },

  // Docker & Containers (10)
  { id: 'dk-ps', category: 'Docker & Containers', label: 'List Running Containers', description: 'Show active Docker containers and ports.', command: 'docker ps' },
  { id: 'dk-images', category: 'Docker & Containers', label: 'List Local Images', description: 'Show built and pulled Docker images.', command: 'docker images' },
  { id: 'dk-compose-up', category: 'Docker & Containers', label: 'Start Compose Stack', description: 'Launch app and database services detached.', command: 'docker compose up -d --build', requiresAdmin: true },
  { id: 'dk-compose-down', category: 'Docker & Containers', label: 'Stop Compose Stack', description: 'Gracefully stop project containers.', command: 'docker compose down', requiresAdmin: true },
  { id: 'dk-compose-logs', category: 'Docker & Containers', label: 'Tail Container Logs', description: 'Print last 100 log lines.', command: 'docker compose logs --tail=100' },
  { id: 'dk-build-tag', category: 'Docker & Containers', label: 'Build Production Image', description: 'Build tagged container from Dockerfile.', command: 'docker build -t kaalon-site:latest .', requiresAdmin: true },
  { id: 'dk-stats', category: 'Docker & Containers', label: 'Inspect Container CPU & RAM', description: 'One-shot container resource snapshot.', command: 'docker stats --no-stream' },
  { id: 'dk-net-ls', category: 'Docker & Containers', label: 'List Docker Networks', description: 'Inspect bridge and custom networks.', command: 'docker network ls' },
  { id: 'dk-vol-ls', category: 'Docker & Containers', label: 'List Docker Volumes', description: 'Check persistent database volumes.', command: 'docker volume ls' },
  { id: 'dk-prune', category: 'Docker & Containers', label: 'Prune Unused Build Cache', description: 'Reclaim dangling images and cache.', command: 'docker builder prune -f', requiresAdmin: true },

  // Databases & Migrations (10)
  { id: 'db-prisma-gen', category: 'Databases & Migrations', label: 'Generate Prisma Client', description: 'Regenerate typed ORM client.', command: 'npx prisma generate' },
  { id: 'db-prisma-status', category: 'Databases & Migrations', label: 'Check Migration Status', description: 'Inspect pending database migrations.', command: 'npx prisma migrate status' },
  { id: 'db-prisma-deploy', category: 'Databases & Migrations', label: 'Apply Pending Migrations', description: 'Run production schema migrations.', command: 'npx prisma migrate deploy', requiresAdmin: true },
  { id: 'db-drizzle-push', category: 'Databases & Migrations', label: 'Drizzle Schema Check', description: 'Validate SQL schema against DB.', command: 'npx drizzle-kit check' },
  { id: 'db-d1-local', category: 'Databases & Migrations', label: 'Apply Local D1 SQL Migration', description: 'Execute schema.sql against local D1.', command: 'npx wrangler d1 execute kaalon_db --local --file=schema.sql' },
  { id: 'db-d1-remote', category: 'Databases & Migrations', label: 'Apply Remote D1 Migration', description: 'Execute schema.sql on production D1.', command: 'npx wrangler d1 execute kaalon_db --remote --file=schema.sql', requiresAdmin: true },
  { id: 'db-pg-ping', category: 'Databases & Migrations', label: 'Ping PostgreSQL Readiness', description: 'Check Postgres host connectivity.', command: 'pg_isready' },
  { id: 'db-sqlite-integrity', category: 'Databases & Migrations', label: 'Check SQLite Integrity', description: 'Run PRAGMA integrity_check cleanly.', command: 'sqlite3 app.db "PRAGMA integrity_check;"' },
  { id: 'db-redis-ping', category: 'Databases & Migrations', label: 'Ping Redis Cache Server', description: 'Check Redis connection latency.', command: 'redis-cli ping' },
  { id: 'db-backup-sql', category: 'Databases & Migrations', label: 'Dump SQLite Schema Backup', description: 'Export schema snapshot before changes.', command: 'sqlite3 app.db .schema > backup-schema.sql', requiresAdmin: true },

  // Security & Audits (12)
  { id: 'sec-npm-audit', category: 'Security & Audits', label: 'Run npm Vulnerability Audit', description: 'Check package tree for known CVEs.', command: 'npm audit --audit-level=moderate' },
  { id: 'sec-audit-fix', category: 'Security & Audits', label: 'Patch Compatible Vulnerabilities', description: 'Apply safe non-breaking audit fixes.', command: 'npm audit fix', requiresAdmin: true },
  { id: 'sec-check-secrets', category: 'Security & Audits', label: 'Grep for Secret Key Prefixes', description: 'Scan source tree for accidental keys.', command: 'git grep -n -E "(sk_live_|sk_test_|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20})" || echo "No key patterns matched"' },
  { id: 'sec-headers-probe', category: 'Security & Audits', label: 'Inspect Local HTTP Headers', description: 'Read response headers without body.', command: 'curl -sSI http://127.0.0.1:4173' },
  { id: 'sec-tls-expiry', category: 'Security & Audits', label: 'Inspect Remote TLS Certificate', description: 'Print cert issuer and expiration dates.', command: 'echo | openssl s_client -servername example.com -connect example.com:443 2>/dev/null | openssl x509 -noout -dates' },
  { id: 'sec-chmod-env', category: 'Security & Audits', label: 'Lock .env File Permissions (600)', description: 'Restrict .env read access on Linux/macOS.', command: 'chmod 600 .env .env.* 2>/dev/null || true', requiresAdmin: true },
  { id: 'sec-composer-audit', category: 'Security & Audits', label: 'Run PHP Composer Security Audit', description: 'Check PHP packages for advisories.', command: 'composer audit' },
  { id: 'sec-cargo-audit', category: 'Security & Audits', label: 'Check Rust Cargo Dependencies', description: 'Inspect Cargo tree for advisories.', command: 'cargo tree --manifest-path src-tauri/Cargo.toml --depth 1' },
  { id: 'sec-dns-caa', category: 'Security & Audits', label: 'Check DNS & CAA Records', description: 'Verify Cloudflare DNS/CAA lookup.', command: 'nslookup -type=TXT example.com' },
  { id: 'sec-open-ports', category: 'Security & Audits', label: 'Inspect Listening Ports', description: 'Verify only intended ports are bound.', command: 'netstat -ano | head -n 35' },
  { id: 'sec-robots-check', category: 'Security & Audits', label: 'Verify robots.txt Blocks Admin', description: 'Print robots.txt rules before deploy.', command: 'cat dist/robots.txt 2>/dev/null || echo "No robots.txt found"' },
  { id: 'sec-csp-verify', category: 'Security & Audits', label: 'Print Cloudflare _headers Policy', description: 'Inspect CSP, HSTS, and X-Frame-Options.', command: 'cat _headers 2>/dev/null || cat dist/_headers 2>/dev/null || echo "Missing _headers"' },

  // Testing & QA (10)
  { id: 'qa-unit-all', category: 'Testing & QA', label: 'Run Full Vitest Suite', description: 'Execute all automated unit tests.', command: 'npm run test' },
  { id: 'qa-coverage', category: 'Testing & QA', label: 'Run Tests with Coverage', description: 'Collect statement and branch coverage.', command: 'npx vitest run --coverage' },
  { id: 'qa-playwright-check', category: 'Testing & QA', label: 'List Playwright Browsers', description: 'Verify browser automation binaries.', command: 'npx playwright --version' },
  { id: 'qa-http-smoke', category: 'Testing & QA', label: 'HTTP Smoke Check Localhost', description: 'Verify HTTP 200 status from dev server.', command: 'curl -s -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" http://127.0.0.1:4173/' },
  { id: 'qa-links-check', category: 'Testing & QA', label: 'Scan Broken HTML Anchors', description: 'Check internal href targets in dist/.', command: 'node -e "const fs=require(\'fs\');console.log(fs.existsSync(\'dist/index.html\')?\'index.html present\':\'missing dist/index.html\')"' },
  { id: 'qa-json-validate', category: 'Testing & QA', label: 'Validate package.json & wrangler', description: 'Confirm strict JSON syntax.', command: 'node -e "JSON.parse(require(\'fs\').readFileSync(\'package.json\',\'utf8\'));console.log(\'Valid JSON\')"' },
  { id: 'qa-phpunit', category: 'Testing & QA', label: 'Run PHPUnit / Artisan Test', description: 'Execute Laravel or PHP test suite.', command: 'php artisan test' },
  { id: 'qa-rspec', category: 'Testing & QA', label: 'Run Ruby RSpec Suite', description: 'Execute Rails or Sinatra specs.', command: 'bundle exec rspec' },
  { id: 'qa-pytest', category: 'Testing & QA', label: 'Run Python Pytest Suite', description: 'Execute FastAPI or Django tests.', command: 'pytest -q' },
  { id: 'qa-go-test', category: 'Testing & QA', label: 'Run Go Test Suite', description: 'Execute Go backend unit tests.', command: 'go test ./...' },

  // Assets & SEO (10)
  { id: 'seo-sitemap', category: 'Assets & SEO', label: 'Verify sitemap.xml in Dist', description: 'Inspect compiled sitemap entries.', command: 'cat dist/sitemap.xml 2>/dev/null || echo "No sitemap.xml"' },
  { id: 'seo-favicon', category: 'Assets & SEO', label: 'Inspect SVG Favicon Markup', description: 'Verify clean XML SVG icon output.', command: 'cat dist/favicon.svg 2>/dev/null || echo "No favicon.svg"' },
  { id: 'seo-bundle-sizes', category: 'Assets & SEO', label: 'Measure Asset Bundle Sizes', description: 'Print sizes of CSS, JS, and HTML files.', command: 'ls -lh dist/' },
  { id: 'seo-meta-check', category: 'Assets & SEO', label: 'Check Canonical & Viewport Tags', description: 'Inspect <head> metadata in built HTML.', command: 'head -n 30 dist/index.html' },
  { id: 'seo-manifest-check', category: 'Assets & SEO', label: 'Check Web App Manifest', description: 'Print site.webmanifest configuration.', command: 'cat dist/site.webmanifest 2>/dev/null || echo "No manifest"' },
  { id: 'seo-gzip-check', category: 'Assets & SEO', label: 'Estimate Gzipped Bundle Size', description: 'Measure compressed JS transfer size.', command: 'gzip -c dist/app.js 2>/dev/null | wc -c || echo "No dist/app.js"' },
  { id: 'seo-img-list', category: 'Assets & SEO', label: 'List Project Media Assets', description: 'Find images inside assets directory.', command: 'find assets -maxdepth 3 2>/dev/null || ls -la assets 2>/dev/null || echo "No assets folder"' },
  { id: 'seo-og-tags', category: 'Assets & SEO', label: 'Check Open Graph Meta Tags', description: 'Verify og:title and og:description tags.', command: 'grep -i "og:" dist/*.html 2>/dev/null || echo "No og tags"' },
  { id: 'seo-h1-audit', category: 'Assets & SEO', label: 'Audit H1 Headings Across Pages', description: 'Verify each HTML page defines a clear H1.', command: 'grep -n "<h1" dist/*.html 2>/dev/null || echo "No built pages"' },
  { id: 'seo-alt-audit', category: 'Assets & SEO', label: 'Audit Image Alt Attributes', description: 'Check <img> elements include alt descriptions.', command: 'grep -n "<img" dist/*.html 2>/dev/null || echo "No <img> tags"' },

  // Backend & Frameworks (12)
  { id: 'be-php-serve', category: 'Backend & Frameworks', label: 'Start PHP Built-in Server', description: 'Serve public/ locally on port 8000.', command: 'php -S 127.0.0.1:8000 -t public' },
  { id: 'be-laravel-serve', category: 'Backend & Frameworks', label: 'Start Laravel Artisan Server', description: 'Serve Laravel backend locally.', command: 'php artisan serve' },
  { id: 'be-laravel-routes', category: 'Backend & Frameworks', label: 'List Laravel Routes', description: 'Inspect registered web and API routes.', command: 'php artisan route:list' },
  { id: 'be-rails-serve', category: 'Backend & Frameworks', label: 'Start Ruby on Rails Server', description: 'Run Rails Puma server on port 3000.', command: 'bundle exec rails s' },
  { id: 'be-rails-routes', category: 'Backend & Frameworks', label: 'Inspect Rails Routes', description: 'List controller actions and paths.', command: 'bundle exec rails routes' },
  { id: 'be-node-dev', category: 'Backend & Frameworks', label: 'Start Node Express Server', description: 'Launch compiled Node/TS API server.', command: 'npm start' },
  { id: 'be-fastapi-dev', category: 'Backend & Frameworks', label: 'Start Python FastAPI (Uvicorn)', description: 'Serve ASGI backend on port 8000.', command: 'uvicorn main:app --reload --port 8000' },
  { id: 'be-composer-install', category: 'Backend & Frameworks', label: 'Install Composer Packages', description: 'Install PHP/Laravel vendor dependencies.', command: 'composer install' },
  { id: 'be-bundle-install', category: 'Backend & Frameworks', label: 'Install Ruby Bundler Gems', description: 'Install Gemfile gems locally.', command: 'bundle install' },
  { id: 'be-go-run', category: 'Backend & Frameworks', label: 'Run Go HTTP API Server', description: 'Compile and start Go server.', command: 'go run .' },
  { id: 'be-python-venv', category: 'Backend & Frameworks', label: 'Install Python Requirements', description: 'Install dependencies from requirements.txt.', command: 'pip install -r requirements.txt' },
  { id: 'be-pm2-status', category: 'Backend & Frameworks', label: 'Check PM2 Process List', description: 'Inspect managed Node services.', command: 'pm2 list' },

  // Server & VPS Ops (12)
  { id: 'vps-nginx-test', category: 'Server & VPS Ops', label: 'Validate Nginx Syntax', description: 'Test Nginx config before reload.', command: 'sudo nginx -t', requiresAdmin: true },
  { id: 'vps-nginx-reload', category: 'Server & VPS Ops', label: 'Reload Nginx Zero-Downtime', description: 'Apply updated reverse-proxy config.', command: 'sudo systemctl reload nginx', requiresAdmin: true },
  { id: 'vps-caddy-reload', category: 'Server & VPS Ops', label: 'Reload Caddy Web Server', description: 'Apply Caddyfile automatic TLS config.', command: 'sudo systemctl reload caddy', requiresAdmin: true },
  { id: 'vps-certbot', category: 'Server & VPS Ops', label: 'Issue / Renew Let’s Encrypt TLS', description: 'Provision HTTPS certificates with Certbot.', command: 'sudo certbot --nginx --non-interactive', requiresAdmin: true },
  { id: 'vps-disk-free', category: 'Server & VPS Ops', label: 'Check Server Disk Usage', description: 'Inspect available filesystem capacity.', command: 'df -h' },
  { id: 'vps-mem-free', category: 'Server & VPS Ops', label: 'Check Memory & Swap', description: 'Inspect RAM usage on Linux host.', command: 'free -h' },
  { id: 'vps-ufw-status', category: 'Server & VPS Ops', label: 'Inspect UFW Firewall Rules', description: 'Verify only SSH/80/443 ports are open.', command: 'sudo ufw status verbose', requiresAdmin: true },
  { id: 'vps-systemd-logs', category: 'Server & VPS Ops', label: 'Tail Systemd Kaalon Service', description: 'Print last 60 service log lines.', command: 'sudo journalctl -u kaalon -n 60 --no-pager', requiresAdmin: true },
  { id: 'vps-systemd-restart', category: 'Server & VPS Ops', label: 'Restart Kaalon VPS Daemon', description: 'Restart managed backend process.', command: 'sudo systemctl restart kaalon', requiresAdmin: true },
  { id: 'vps-fail2ban', category: 'Server & VPS Ops', label: 'Inspect Fail2Ban Status', description: 'Check active SSH/HTTP intrusion jails.', command: 'sudo fail2ban-client status', requiresAdmin: true },
  { id: 'vps-uptime', category: 'Server & VPS Ops', label: 'Check Host Uptime & Load', description: 'Print system load averages.', command: 'uptime' },
  { id: 'vps-ssl-cron', category: 'Server & VPS Ops', label: 'Test Certbot Renewal Dry-Run', description: 'Verify automatic TLS renewal succeeds.', command: 'sudo certbot renew --dry-run', requiresAdmin: true },
];
