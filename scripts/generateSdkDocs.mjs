import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = process.cwd();
const SDK_DIR = path.join(ROOT, 'packages', 'kaalon-sdk');
const OUT_FILE = path.join(SDK_DIR, 'docs', 'SDK_REFERENCE.md');
const SCRATCH_DIR = path.join(ROOT, 'node_modules', '.cache', 'kaalon-docs-gen');

async function loadTsModule(relPath) {
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  const base = path.basename(relPath, '.ts').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const outFile = path.join(SCRATCH_DIR, `${base}.mjs`);
  await esbuild.build({
    entryPoints: [path.join(ROOT, relPath)],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'silent',
    define: {
      'import.meta.env': '{}',
    },
  });
  return import(`${pathToFileURL(outFile).href}?t=${Date.now()}`);
}

function summarizeTree(node, depth = 0) {
  if (!node || typeof node !== 'object') return [];
  const indent = '  '.repeat(depth);
  const tag = node.tag || 'div';
  const label = node.label ? ` (${String(node.label).replace(/[\r\n]+/g, ' ')})` : '';
  const line = `${indent}- \`<${tag}>\`${label}`;
  const out = [line];
  if (Array.isArray(node.children) && depth < 3) {
    for (const child of node.children.slice(0, 12)) {
      out.push(...summarizeTree(child, depth + 1));
    }
    if (node.children.length > 12) {
      out.push(`${indent}  - ... (+${node.children.length - 12} more children)`);
    }
  }
  return out;
}

function escapeCell(val) {
  return String(val ?? '')
    .replace(/\|/g, '\\|')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function readDts(name) {
  const p = path.join(SDK_DIR, 'dist', name);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').trim() : '// Run npm run build:sdk first';
}

async function main() {
  const blocksMod = await loadTsModule('src/core/blocks.ts');
  const logicMod = await loadTsModule('src/core/logicCompiler.ts');
  const crmMod = await loadTsModule('src/core/crmInfra.ts');

  const blocks = Array.isArray(blocksMod.BLOCK_DEFINITIONS) ? blocksMod.BLOCK_DEFINITIONS : [];
  const sections = Array.isArray(blocksMod.SECTION_DEFINITIONS) ? blocksMod.SECTION_DEFINITIONS : [];
  const logicSpecsMap = logicMod.LOGIC_BLOCK_SPECS || {};
  const logicSpecs = Object.values(logicSpecsMap);

  const defaultCfg = crmMod.defaultCrmInfraConfig();
  const pgConfig = {
    ...defaultCfg,
    enabled: true,
    database: 'postgresql',
    multiTenantMode: 'strict-rls',
    customObjects: [
      {
        id: 'obj_account',
        name: 'Account',
        tableName: 'crm_accounts',
        fields: [
          { name: 'name', type: 'text', required: true },
          { name: 'industry', type: 'text', required: false },
          { name: 'arr_usd', type: 'numeric', required: false },
          { name: 'owner_email', type: 'text', required: false },
        ],
      },
      {
        id: 'obj_deal',
        name: 'Deal',
        tableName: 'crm_deals',
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'stage', type: 'text', required: true },
          { name: 'value_cents', type: 'integer', required: false },
          { name: 'close_at', type: 'timestamptz', required: false },
        ],
      },
    ],
  };
  const mysqlConfig = {
    ...pgConfig,
    database: 'mysql',
    multiTenantMode: 'strict-rls',
  };

  const pgBundle = crmMod.compileCrmInfraBundle(pgConfig, 'Kaalon Reference CRM');
  const mysqlBundle = crmMod.compileCrmInfraBundle(mysqlConfig, 'Kaalon Reference CRM');

  const lines = [];
  const push = (...items) => {
    for (const item of items) lines.push(item);
  };

  push(
    '# Kaalon SDK & Enterprise CRM Reference Manual',
    '',
    'Complete technical specification for `kaalon-sdk` (`v1.0.0`), the `kaalon` CLI, Kaalon Multi-Tenant Enterprise CRM Infrastructure, and Kaalon Studio Element, Section, and Visual Logic Block catalogs.',
    '',
    'Generated directly from TypeScript source definitions in this repository.',
    '',
    '## Table of Contents',
    '',
    '1. [Package Overview & Installation](#1-package-overview--installation)',
    '2. [Subpath Exports & Module Architecture](#2-subpath-exports--module-architecture)',
    '3. [UI Primitives Reference (`kaalon-sdk/ui`)](#3-ui-primitives-reference-kaalon-sdkui)',
    '4. [Reactive State & DOM Runtime (`kaalon-sdk/runtime`)](#4-reactive-state--dom-runtime-kaalon-sdkruntime)',
    '5. [Multi-Tenant API, Webhooks & SCIM (`kaalon-sdk/api`)](#5-multi-tenant-api-webhooks--scim-kaalon-sdkapi)',
    '6. [Encrypted Archive Codecs (`kaalon-sdk/crypto`)](#6-encrypted-archive-codecs-kaalon-sdkcrypto)',
    '7. [CRM SQL DDL & SLA Evaluator (`kaalon-sdk/crm`)](#7-crm-sql-ddl--sla-evaluator-kaalon-sdkcrm)',
    '8. [Command-Line Interface (`kaalon`)](#8-command-line-interface-kaalon)',
    '9. [Enterprise Multi-Tenant CRM Infrastructure Specification](#9-enterprise-multi-tenant-crm-infrastructure-specification)',
    '10. [PostgreSQL 16 Strict Row-Level Security Schema](#10-postgresql-16-strict-row-level-security-schema)',
    '11. [MySQL 8.4 Composite Keys & Tenant Views Schema](#11-mysql-84-composite-keys--tenant-views-schema)',
    '12. [Generated CRM Server Modules (Tenant Guard, SAML/SCIM, SLA Worker, Mail Router)](#12-generated-crm-server-modules)',
    '13. [Deployment Containers & Environment Configuration](#13-deployment-containers--environment-configuration)',
    `14. [Kaalon Studio Element Catalog (${blocks.length} Elements)](#14-kaalon-studio-element-catalog)`,
    `15. [Kaalon Studio Section Catalog (${sections.length} Sections)](#15-kaalon-studio-section-catalog)`,
    `16. [Kaalon Visual Logic Block Catalog (${logicSpecs.length} Blocks)](#16-kaalon-visual-logic-block-catalog)`,
    '',
    '---',
    '',
    '## 1. Package Overview & Installation',
    '',
    '`kaalon-sdk` provides client UI controls, reactive client persistence, tenant-scoped HTTP helpers, WebCrypto AES-256-GCM codecs for `.kaalon` archives, SQL schema generators, and the `kaalon` CLI binary.',
    '',
    '### Requirements',
    '',
    '- Node.js 20.0.0 or later (global WebCrypto `crypto.subtle` and `fetch` required)',
    '- TypeScript 5.2+ when consuming `.d.ts` declarations directly',
    '- Zero third-party runtime dependencies',
    '',
    '### Installation Methods',
    '',
    '```bash',
    '# From npm registry',
    'npm install kaalon-sdk',
    '',
    '# Direct local workspace install inside the Kaalon repository',
    'npm install ./packages/kaalon-sdk',
    '```',
    '',
    '### TypeScript Configuration Recommendation',
    '',
    '```json',
    '{',
    '  "compilerOptions": {',
    '    "target": "ES2022",',
    '    "module": "NodeNext",',
    '    "moduleResolution": "NodeNext",',
    '    "strict": true',
    '  }',
    '}',
    '```',
    '',
    '---',
    '',
    '## 2. Subpath Exports & Module Architecture',
    '',
    '| Import Path | Target Bundle | Purpose |',
    '| --- | --- | --- |',
    '| `kaalon-sdk` | `./dist/index.js` | Re-exports all modules cleanly |',
    '| `kaalon-sdk/ui` | `./dist/ui.js` | Accessible toasts, dialogs, drawers, tabs, accordions, selects, palette tokens |',
    '| `kaalon-sdk/runtime` | `./dist/runtime.js` | Local reactive store, offline mutation outbox, scoped context menu, intersection reveal |',
    '| `kaalon-sdk/api` | `./dist/api.js` | Tenant header fetch wrapper, HMAC-SHA256 webhook helpers, SCIM 2.0 user payload builder |',
    '| `kaalon-sdk/crypto` | `./dist/crypto.js` | SHA-256 hex digest and `KAALON01` PBKDF2 + AES-256-GCM envelope codecs |',
    '| `kaalon-sdk/crm` | `./dist/crm.js` | SQL identifier sanitizer, PostgreSQL RLS DDL, MySQL tenant view DDL, SLA breach evaluator |',
    '',
    '### Full Entrypoint Type Declarations (`dist/index.d.ts`)',
    '',
    '```ts',
    readDts('index.d.ts'),
    '```',
    '',
    '---',
    '',
    '## 3. UI Primitives Reference (`kaalon-sdk/ui`)',
    '',
    'All widgets render with native DOM APIs (`document.createElement`, `textContent`) rather than HTML string concatenation so untrusted strings never execute scripts.',
    '',
    '### Type Declarations (`dist/ui.d.ts`)',
    '',
    '```ts',
    readDts('ui.d.ts'),
    '```',
    '',
    '### Usage Guide: Notifications (`createToast`)',
    '',
    '- Displays a fixed viewport notification with `role="status"` and `aria-live="polite"`.',
    '- Auto-removes after `durationMs` (clamped to a minimum of `800ms`, default `2800ms`).',
    '- Supports four corner/top placements: `bottom-right`, `bottom-left`, `top-right`, `top-center`.',
    '',
    '```ts',
    "import { createToast } from 'kaalon-sdk/ui';",
    '',
    'createToast({',
    "  message: 'Saved custom object migration',",
    "  variant: 'success',",
    '  durationMs: 3200,',
    "  position: 'bottom-right',",
    '});',
    '```',
    '',
    '### Usage Guide: Modal Confirmation (`createDialog`)',
    '',
    '- Opens a native `<dialog>` element via `.showModal()` with Escape dismissal and backdrop focus handling.',
    '- Accepts either plain text or a pre-built `HTMLElement` as `body`.',
    '',
    '```ts',
    "import { createDialog } from 'kaalon-sdk/ui';",
    '',
    'const modal = createDialog({',
    "  title: 'Rotate SCIM Bearer Token',",
    "  body: 'Existing identity provider sync jobs using the previous secret will fail until updated.',",
    "  confirmLabel: 'Rotate Token',",
    "  cancelLabel: 'Keep Current',",
    '  onConfirm: () => console.log("Confirmed"),',
    '});',
    '```',
    '',
    '### Usage Guide: Slide-Over Drawer (`createDrawer`)',
    '',
    '```ts',
    "import { createDrawer } from 'kaalon-sdk/ui';",
    '',
    'const drawer = createDrawer({',
    "  title: 'Ticket Details',",
    "  side: 'right',",
    '  widthPx: 420,',
    "  content: 'Select any record row to inspect SLA deadlines and tenant metadata.',",
    '});',
    'drawer.open();',
    '```',
    '',
    '### Usage Guide: Accessible Tabs & Accordions (`createTabs`, `createAccordion`)',
    '',
    '```ts',
    "import { createTabs, createAccordion } from 'kaalon-sdk/ui';",
    '',
    'const tabs = createTabs([',
    "  { id: 'overview', label: 'Overview', content: 'Primary metrics summary' },",
    "  { id: 'audit', label: 'Audit Log', content: 'Tenant access records' },",
    "], 'overview');",
    '',
    'const faq = createAccordion([',
    "  { id: 'rls', title: 'How does PostgreSQL isolate rows?', content: 'Via app.current_org_id policy checks.', open: true },",
    "  { id: 'scim', title: 'How are SCIM updates authenticated?', content: 'Timing-safe Bearer secret comparison.' },",
    ']);',
    '```',
    '',
    '### Usage Guide: Custom Select & Palette Tokens (`createCustomSelect`, `applyKaalonPalette`, `createScrollProgress`)',
    '',
    '```ts',
    "import { createCustomSelect, applyKaalonPalette, createScrollProgress } from 'kaalon-sdk/ui';",
    '',
    'applyKaalonPalette(document.documentElement, {',
    "  bg: '#08080a',",
    "  surface: '#14161d',",
    "  ink: '#f3f4f6',",
    "  muted: '#9ca3af',",
    "  accent: '#3b82f6',",
    "  border: '#252834',",
    '});',
    '',
    'const selectEl = createCustomSelect({',
    "  placeholder: 'Choose dialect',",
    "  value: 'postgresql',",
    '  options: [',
    "    { value: 'postgresql', label: 'PostgreSQL 16 (Strict RLS)' },",
    "    { value: 'mysql', label: 'MySQL 8.4 (Tenant Views)' },",
    '  ],',
    '  onChange: (next) => console.log(next),',
    '});',
    '',
    'const progress = createScrollProgress();',
    '// Later on unmount:',
    'progress.destroy();',
    '```',
    '',
    '---',
    '',
    '## 4. Reactive State & DOM Runtime (`kaalon-sdk/runtime`)',
    '',
    '### Type Declarations (`dist/runtime.d.ts`)',
    '',
    '```ts',
    readDts('runtime.d.ts'),
    '```',
    '',
    '### Persistent State Store (`KaalonStateStore`)',
    '',
    '- Automatically hydrates initial state from `localStorage` when a `storageKey` is supplied.',
    '- Safe to instantiate inside Node SSR or test environments where `localStorage` is absent.',
    '',
    '```ts',
    "import { KaalonStateStore } from 'kaalon-sdk/runtime';",
    '',
    'const crmUiStore = new KaalonStateStore(',
    '  { tenantId: "org_default", page: 1, pageSize: 25 },',
    '  "crm.ui.state.v1",',
    ');',
    'const unsub = crmUiStore.subscribe((next) => console.log(next.page));',
    'crmUiStore.set({ page: 2 });',
    'unsub();',
    '```',
    '',
    '### Offline Mutation Outbox (`createOfflineOutbox`)',
    '',
    '- Queues failed write mutations in `localStorage` so slow or flaky connections never drop user edits.',
    '- Accepts a custom `transport` function for testing or signing outbound requests.',
    '',
    '```ts',
    "import { createOfflineOutbox } from 'kaalon-sdk/runtime';",
    '',
    'const outbox = createOfflineOutbox("crm.outbox.v1");',
    'outbox.enqueue("/api/crm/tickets", "POST", { subject: "SAML cert expiring", priority: "P1" });',
    'const result = await outbox.flush();',
    'console.log(result.sent, result.remaining);',
    '```',
    '',
    '### Scoped Context Menus & Scroll Reveal (`applyScopedContextMenu`, `observeScrollReveal`)',
    '',
    '- Right-clicking anywhere inside elements matching `selector` replaces any prior open context menu synchronously with zero stale delay.',
    '- `observeScrollReveal` respects `prefers-reduced-motion: reduce` and adds `.is-revealed` immediately when reduced motion is enabled.',
    '',
    '---',
    '',
    '## 5. Multi-Tenant API, Webhooks & SCIM (`kaalon-sdk/api`)',
    '',
    '### Type Declarations (`dist/api.d.ts`)',
    '',
    '```ts',
    readDts('api.d.ts'),
    '```',
    '',
    '### API Client Usage (`createKaalonApiClient`)',
    '',
    '- Injects `Content-Type: application/json`, optional `Bearer` authorization, and configurable tenant header (`X-Tenant-Id` by default).',
    '- Enforces bounded retries (`0..4`) on HTTP 5xx or network faults and optional client request cooldown (`minIntervalMs`).',
    '',
    '```ts',
    "import { createKaalonApiClient } from 'kaalon-sdk/api';",
    '',
    'const api = createKaalonApiClient({',
    "  baseUrl: 'https://crm.example.com',",
    "  tenantId: '00000000-0000-4000-8000-000000000001',",
    "  tenantHeader: 'X-Tenant-Id',",
    '  maxRetries: 2,',
    '});',
    '',
    'const tickets = await api.list<{ id: string; subject: string }>("/api/crm/tickets", 1, 25);',
    '```',
    '',
    '### Webhook Signing & Verification (`signWebhookPayload`, `verifyWebhookSignature`)',
    '',
    '- Uses WebCrypto HMAC-SHA256 (`crypto.subtle`) and performs constant-time signature string comparison.',
    '',
    '### SCIM 2.0 User Payload Builder (`buildScimUserPayload`)',
    '',
    '- Formats compliant `urn:ietf:params:scim:schemas:core:2.0:User` JSON payloads for `/scim/v2/Users` endpoints.',
    '',
    '---',
    '',
    '## 6. Encrypted Archive Codecs (`kaalon-sdk/crypto`)',
    '',
    '### Type Declarations (`dist/crypto.d.ts`)',
    '',
    '```ts',
    readDts('crypto.d.ts'),
    '```',
    '',
    '### `KAALON01` Envelope Layout',
    '',
    '| Offset | Size | Field | Description |',
    '| --- | --- | --- | --- |',
    '| `0` | 8 bytes | Magic Header | ASCII `KAALON01` |',
    '| `8` | 16 bytes | PBKDF2 Salt | Cryptographically random 128-bit salt |',
    '| `24` | 12 bytes | AES-GCM IV | Cryptographically random 96-bit nonce |',
    '| `36` | Variable | Ciphertext + Tag | AES-256-GCM ciphertext with 128-bit authentication tag |',
    '',
    '- Key derivation: `PBKDF2` (`SHA-256`, `150,000` iterations) generating a non-extractable `AES-GCM` 256-bit `CryptoKey`.',
    '- Minimum passphrase length: 4 characters (recommended 20+ random characters in production).',
    '',
    '---',
    '',
    '## 7. CRM SQL DDL & SLA Evaluator (`kaalon-sdk/crm`)',
    '',
    '### Type Declarations (`dist/crm.d.ts`)',
    '',
    '```ts',
    readDts('crm.d.ts'),
    '```',
    '',
    '### Identifier Sanitization Rules (`sanitizeIdentifier`)',
    '',
    '- Trims whitespace, lowercases characters, replaces non-`[a-z0-9_]` runs with `_`, strips leading/trailing underscores, prefixes numeric-leading identifiers with `t_`, and truncates to 56 characters.',
    '- Prevents SQL injection via table or column identifiers before constructing DDL strings.',
    '',
    '---',
    '',
    '## 8. Command-Line Interface (`kaalon`)',
    '',
    '### Available Subcommands',
    '',
    '1. `kaalon init [dir]`',
    '   - Creates `kaalon.crm.schema.json` with starter `account` and `deal` CRM tables.',
    '   - Creates `kaalon.client.ts` pre-wired with palette tokens, state store, and API client.',
    '2. `kaalon crm:migrate <schema.json> [--dialect postgresql|mysql] [--out <dir>]`',
    '   - Validates and sanitizes every object/field identifier in `<schema.json>`.',
    '   - Writes `001_tenant_core.sql` and `002_custom_objects.sql` into `--out` (default `./migrations`).',
    '3. `kaalon verify <archive.kaalon> [--passphrase <secret>]`',
    '   - Computes SHA-256 digest of any `.kaalon` file.',
    '   - Detects `KAALON01` AES-256-GCM encrypted archives and decrypts when `--passphrase` or `$KAALON_PASSPHRASE` is set.',
    '4. `kaalon --version` / `kaalon --help`',
    '',
    '---',
    '',
    '## 9. Enterprise Multi-Tenant CRM Infrastructure Specification',
    '',
    'Static site output alone cannot safely host shared multi-tenant CRM data, SSO assertions, scheduled escalation jobs, or bulk mail delivery. Kaalon enables dedicated CRM backend & migration output in **Site Suite -> CRM Infrastructure** (`crmInfra` config on `KaalonProject`), integrated directly into `compileBackendBundle(...)`.',
    '',
    '### Default CRM Infrastructure Config JSON',
    '',
    '```json',
    JSON.stringify(defaultCfg, null, 2),
    '```',
    '',
    '---',
    '',
    '## 10. PostgreSQL 16 Strict Row-Level Security Schema',
    '',
    '### `db/migrations/001_tenant_core.sql` (PostgreSQL)',
    '',
    '```sql',
    (pgBundle['db/migrations/001_tenant_core.sql'] || '').trim(),
    '```',
    '',
    '### `db/migrations/002_custom_objects.sql` (PostgreSQL Sample Objects: `Account`, `Deal`)',
    '',
    '```sql',
    (pgBundle['db/migrations/002_custom_objects.sql'] || '').trim(),
    '```',
    '',
    '### `db/migrations/003_enterprise_crm_commerce.sql` (PostgreSQL Roles, Territories, Forecasts, Commerce & Billing)',
    '',
    '```sql',
    (pgBundle['db/migrations/003_enterprise_crm_commerce.sql'] || '').trim(),
    '```',
    '',
    '---',
    '',
    '## 11. MySQL 8.4 Composite Keys & Tenant Views Schema',
    '',
    '### `db/migrations/001_tenant_core.sql` (MySQL)',
    '',
    '```sql',
    (mysqlBundle['db/migrations/001_tenant_core.sql'] || '').trim(),
    '```',
    '',
    '### `db/migrations/002_custom_objects.sql` (MySQL Sample Objects: `Account`, `Deal`)',
    '',
    '```sql',
    (mysqlBundle['db/migrations/002_custom_objects.sql'] || '').trim(),
    '```',
    '',
    '### `db/migrations/003_enterprise_crm_commerce.sql` (MySQL Roles, Territories, Forecasts, Commerce & Billing)',
    '',
    '```sql',
    (mysqlBundle['db/migrations/003_enterprise_crm_commerce.sql'] || '').trim(),
    '```',
    '',
    '---',
    '',
    '## 12. Generated CRM Server Modules',
    '',
  );

  const serverFiles = [
    ['server/crm/tenantMiddleware.ts', 'ts', 'Tenant Resolution & Transaction Session Variable Binding'],
    ['server/crm/samlScimRouter.ts', 'ts', 'SAML 2.0 Metadata/ACS & SCIM 2.0 Provisioning Endpoints'],
    ['server/crm/slaWorker.ts', 'ts', 'P1/P2/P3 SLA Escalation Queue Worker'],
    ['server/crm/mailRouter.ts', 'ts', 'Bulk Transactional Mail Router & Rate Limiter'],
    ['server/crm/workflowEngine.ts', 'ts', 'Declarative Formula Evaluator & Server Workflow Engine'],
    ['server/crm/commerceRouter.ts', 'ts', 'PCI-Safe Server Commerce & SaaS Billing Helpers'],
    ['server/crm/apiRoutes.ts', 'ts', 'Parameterized Multi-Tenant CRUD Endpoints'],
  ];

  for (const [fileKey, lang, heading] of serverFiles) {
    push(
      `### ${heading} (\`${fileKey}\`)`,
      '',
      `\`\`\`${lang}`,
      (pgBundle[fileKey] || '').trim(),
      '```',
      '',
    );
  }

  push(
    '---',
    '',
    '## 13. Deployment Containers & Environment Configuration',
    '',
    '### `server/crm/docker-compose.crm.yml`',
    '',
    '```yaml',
    (pgBundle['server/crm/docker-compose.crm.yml'] || '').trim(),
    '```',
    '',
    '### `server/crm/.env.crm.example`',
    '',
    '```dotenv',
    (pgBundle['server/crm/.env.crm.example'] || '').trim(),
    '```',
    '',
    '---',
    '',
    `## 14. Kaalon Studio Element Catalog`,
    '',
    `Total Elements Registered: **${blocks.length}**`,
    '',
    '| Element ID | Label | Category | Default Tag |',
    '| --- | --- | --- | --- |',
  );

  for (const b of blocks) {
    const sample = typeof b.create === 'function' ? b.create() : null;
    push(`| \`${escapeCell(b.id)}\` | ${escapeCell(b.label)} | ${escapeCell(b.category)} | \`${escapeCell(sample?.tag || 'div')}\` |`);
  }

  push('', '### Element Specifications & DOM Structures', '');
  for (const b of blocks) {
    const sample = typeof b.create === 'function' ? b.create() : null;
    push(
      `#### \`${b.id}\` — ${b.label}`,
      '',
      `- **Category:** \`${b.category}\``,
      `- **Icon Token:** \`${b.icon || 'default'}\``,
      `- **Root Tag:** \`<${sample?.tag || 'div'}>\``,
    );
    if (sample?.attrs && Object.keys(sample.attrs).length > 0) {
      push(`- **Attributes:** \`${JSON.stringify(sample.attrs)}\``);
    }
    if (sample?.binding && Object.keys(sample.binding).length > 0) {
      push(`- **Data Binding:** \`${JSON.stringify(sample.binding)}\``);
    }
    if (sample) {
      push('- **DOM Hierarchy:**', ...summarizeTree(sample, 0).map((s) => `  ${s}`));
    }
    push('');
  }

  push(
    '---',
    '',
    `## 15. Kaalon Studio Section Catalog`,
    '',
    `Total Sections Registered: **${sections.length}**`,
    '',
    '| Section ID | Label | Category | Description |',
    '| --- | --- | --- | --- |',
  );

  for (const s of sections) {
    push(`| \`${escapeCell(s.id)}\` | ${escapeCell(s.label)} | ${escapeCell(s.category)} | ${escapeCell(s.description)} |`);
  }

  push('', '### Section Specifications & Composed Child Elements', '');
  for (const s of sections) {
    const sample = typeof s.create === 'function' ? s.create() : null;
    push(
      `#### \`${s.id}\` — ${s.label}`,
      '',
      `- **Category:** \`${s.category}\``,
      `- **Summary:** ${escapeCell(s.description)}`,
    );
    if (sample) {
      push('- **Section Structure:**', ...summarizeTree(sample, 0).map((l) => `  ${l}`));
    }
    push('');
  }

  push(
    '---',
    '',
    `## 16. Kaalon Visual Logic Block Catalog`,
    '',
    `Total Visual Logic Blocks Registered: **${logicSpecs.length}**`,
    '',
    '### Summary Index',
    '',
    '| Block Kind | Category | Label | Fields |',
    '| --- | --- | --- | --- |',
  );

  for (const spec of logicSpecs) {
    const fieldCount = Array.isArray(spec.fields) ? spec.fields.length : 0;
    push(`| \`${escapeCell(spec.kind)}\` | \`${escapeCell(spec.category)}\` | ${escapeCell(spec.label)} | ${fieldCount} |`);
  }

  push('', '### Complete Per-Block Specifications', '');
  for (const spec of logicSpecs) {
    push(
      `#### \`${spec.kind}\` — ${spec.label}`,
      '',
      `- **Category:** \`${spec.category}\``,
      `- **Color:** \`${spec.color || 'auto'}\``,
      `- **Description:** ${escapeCell(spec.description)}`,
      `- **Shape:** \`${spec.shape || 'command'}\``,
      `- **Default Params:** \`${JSON.stringify(spec.defaultParams || {})}\``,
    );
    if (Array.isArray(spec.fields) && spec.fields.length > 0) {
      push('- **Input Fields:**');
      for (const f of spec.fields) {
        const optsNote = Array.isArray(f.options) && f.options.length > 0 ? `, options: [${f.options.join(', ')}]` : '';
        push(`  - \`${f.key}\` (${f.label || f.key}, shape: \`${f.shape || 'rect'}\`${optsNote}${f.placeholder ? `, placeholder: \`${escapeCell(f.placeholder)}\`` : ''})`);
      }
    } else {
      push('- **Input Fields:** None');
    }
    push('');
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const finalText = lines.join('\n') + '\n';
  fs.writeFileSync(OUT_FILE, finalText, 'utf8');
  console.log(`Generated ${OUT_FILE}: ${lines.length} lines (${blocks.length} elements, ${sections.length} sections, ${logicSpecs.length} logic blocks).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
