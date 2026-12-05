import { createNodeId } from '../id';
import type { CanvasNode, NodeBinding, SectionCategory, SectionDefinition } from '../types';

const node = (
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    binding?: NodeBinding;
    children?: CanvasNode[];
  } = {}
): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text: opts.text,
  attrs: opts.attrs ?? {},
  styles: { desktop: opts.styles ?? {} },
  binding: opts.binding,
  children: opts.children ?? [],
});

const sectionWrap = (
  label: string,
  children: CanvasNode[],
  bg = '#08080a',
  padding = '56px 24px',
  tag: 'section' | 'header' | 'footer' | 'nav' = 'section'
): CanvasNode =>
  node(tag, label, {
    styles: {
      width: '100%',
      padding,
      background: bg,
      color: bg === '#ffffff' ? '#0f172a' : '#f3f4f6',
    },
    children:
      tag === 'section'
        ? [
            node('div', 'Container', {
              styles: {
                'max-width': '1120px',
                margin: '0 auto',
                display: 'flex',
                'flex-direction': 'column',
                gap: '24px',
              },
              children,
            }),
          ]
        : children,
  });

const makeCardsSection = (
  id: string,
  label: string,
  category: SectionCategory,
  summary: string,
  headingText: string,
  subText: string,
  cards: { title: string; body: string; meta?: string; binding?: NodeBinding }[],
  cols = 3,
  bg = '#0b0c10'
): SectionDefinition => ({
  id,
  label,
  category,
  summary,
  createNode: () =>
    sectionWrap(
      label,
      [
        node('div', 'Section Header', {
          styles: { display: 'flex', 'flex-direction': 'column', gap: '8px' },
          children: [
            node('h2', 'Heading', { text: headingText, styles: { margin: '0', 'font-size': '28px', 'letter-spacing': '-0.02em' } }),
            node('p', 'Lead', { text: subText, styles: { margin: '0', 'font-size': '15px', color: '#94a3b8', 'max-width': '62ch' } }),
          ],
        }),
        node('div', 'Cards Grid', {
          styles: { display: 'grid', 'grid-template-columns': `repeat(${cols}, 1fr)`, gap: '16px' },
          children: cards.map((c) =>
            node('div', c.title, {
              styles: {
                padding: '20px',
                background: '#0d0e12',
                border: '1px solid #21232b',
                'border-radius': '8px',
                display: 'flex',
                'flex-direction': 'column',
                gap: '8px',
              },
              children: [
                ...(c.meta
                  ? [node('span', 'Meta', { text: c.meta, styles: { 'font-family': 'monospace', 'font-size': '11px', color: '#60a5fa' } })]
                  : []),
                node('h3', 'Card Title', { text: c.title, styles: { margin: '0', 'font-size': '16px', color: '#f8fafc' } }),
                node('p', 'Card Copy', { text: c.body, styles: { margin: '0', 'font-size': '13px', color: '#94a3b8', 'line-height': '1.5' }, binding: c.binding }),
              ],
            })
          ),
        }),
      ],
      bg
    ),
});

const makeSplitSection = (
  id: string,
  label: string,
  category: SectionCategory,
  summary: string,
  headingText: string,
  bodyText: string,
  ctaLabel: string,
  codeOrRightTitle: string,
  rightLines: string[],
  binding?: NodeBinding
): SectionDefinition => ({
  id,
  label,
  category,
  summary,
  createNode: () =>
    sectionWrap(label, [
      node('div', 'Split Grid', {
        styles: { display: 'grid', 'grid-template-columns': '1.05fr 0.95fr', gap: '32px', 'align-items': 'center' },
        children: [
          node('div', 'Left Column', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '14px' },
            children: [
              node('h2', 'Title', { text: headingText, styles: { margin: '0', 'font-size': '32px', 'letter-spacing': '-0.025em', 'line-height': '1.15' } }),
              node('p', 'Description', { text: bodyText, styles: { margin: '0', 'font-size': '15px', color: '#94a3b8', 'line-height': '1.55' } }),
              node('div', 'Actions', {
                styles: { display: 'flex', gap: '10px', 'margin-top': '4px' },
                children: [
                  node('button', 'Primary Button', {
                    text: ctaLabel,
                    attrs: { type: 'button', 'data-kaalon-btn-variant': 'solid' },
                    styles: { height: '42px', padding: '0 20px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' },
                    binding,
                  }),
                ],
              }),
            ],
          }),
          node('div', 'Right Surface', {
            styles: { padding: '20px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '10px' },
            children: [
              node('strong', 'Panel Heading', { text: codeOrRightTitle, styles: { 'font-size': '13px', color: '#93c5fd', 'font-family': 'monospace' } }),
              node('pre', 'Spec Block', { text: rightLines.join('\n'), styles: { margin: '0', 'font-size': '12px', 'font-family': 'monospace', color: '#cbd5e1', 'white-space': 'pre-wrap' } }),
            ],
          }),
        ],
      }),
    ]),
});

const makeFormSection = (
  id: string,
  label: string,
  category: SectionCategory,
  summary: string,
  headingText: string,
  subText: string,
  fields: { name: string; label: string; type: string; placeholder: string }[],
  submitLabel: string,
  endpoint: string,
  source: NodeBinding['source'] = 'rest'
): SectionDefinition => ({
  id,
  label,
  category,
  summary,
  createNode: () =>
    sectionWrap(label, [
      node('div', 'Form Container', {
        styles: { 'max-width': '540px', margin: '0 auto', width: '100%', padding: '28px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '14px' },
        children: [
          node('h2', 'Title', { text: headingText, styles: { margin: '0', 'font-size': '22px' } }),
          node('p', 'Subtitle', { text: subText, styles: { margin: '0', 'font-size': '13px', color: '#94a3b8' } }),
          node('form', 'Bound Form', {
            attrs: { method: 'post', action: endpoint },
            binding: { source, method: 'POST', endpoint, trigger: 'submit', bindTarget: 'text', fallbackText: 'Submitted to handler' },
            styles: { display: 'flex', 'flex-direction': 'column', gap: '12px' },
            children: [
              ...fields.map((f) =>
                node('div', f.label, {
                  styles: { display: 'flex', 'flex-direction': 'column', gap: '5px' },
                  children: [
                    node('label', 'Label', { text: f.label, styles: { 'font-size': '12px', color: '#cbd5e1' } }),
                    node('input', f.label, {
                      attrs: { type: f.type, name: f.name, placeholder: f.placeholder, required: 'true' },
                      styles: { height: '40px', padding: '0 12px', background: '#14161d', border: '1px solid #323642', 'border-radius': '6px', color: '#f8fafc' },
                    }),
                  ],
                })
              ),
              node('button', submitLabel, {
                text: submitLabel,
                attrs: { type: 'submit', 'data-kaalon-btn-variant': 'solid' },
                styles: { height: '42px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer', 'margin-top': '4px' },
              }),
            ],
          }),
        ],
      }),
    ]),
});

const makeNavSection = (
  id: string,
  label: string,
  summary: string,
  brandText: string,
  links: string[],
  ctaText: string,
  bg = '#08080a'
): SectionDefinition => ({
  id,
  label,
  category: 'Navigation',
  summary,
  createNode: () =>
    sectionWrap(
      label,
      [
        node('div', 'Nav Inner', {
          styles: { 'max-width': '1160px', margin: '0 auto', display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '16px' },
          children: [
            node('strong', 'Brand Title', { text: brandText, styles: { 'font-size': '16px', 'letter-spacing': '-0.02em' } }),
            node('nav', 'Nav Links', {
              styles: { display: 'flex', gap: '20px', 'align-items': 'center' },
              children: links.map((l) =>
                node('a', l, { text: l, attrs: { href: `#${l.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }, styles: { color: '#cbd5e1', 'text-decoration': 'none', 'font-size': '14px' } })
              ),
            }),
            node('a', 'Nav CTA', {
              text: ctaText,
              attrs: { href: '#get-started', 'data-kaalon-btn-variant': 'solid' },
              styles: { padding: '8px 14px', background: '#2563eb', color: '#ffffff', 'border-radius': '6px', 'text-decoration': 'none', 'font-size': '13px', 'font-weight': '600' },
            }),
          ],
        }),
      ],
      bg,
      '14px 24px',
      'header'
    ),
});

export const EXTENDED_SECTION_DEFINITIONS: SectionDefinition[] = [
  // Navigation (6)
  makeNavSection('nav-split-utility', 'Utility Top Navigation', 'Compact documentation navbar with announcement link and console action', 'DocsPortal', ['Guides', 'API Reference', 'SDKs', 'Status'], 'Open Console'),
  makeNavSection('nav-docs-search-bar', 'Docs Header Bar', 'Navigation header tailored for technical guides and changelogs', 'KnowledgeBase', ['Overview', 'Quickstart', 'CLI', 'Releases'], 'Download PDF'),
  makeNavSection('nav-storefront-bar', 'Storefront Header', 'Clean catalog navigation bar with collections and cart link', 'AtelierGoods', ['New Arrivals', 'Catalog', 'Shipping', 'Support'], 'Cart (0)'),
  makeNavSection('nav-saas-console', 'SaaS Console Header', 'Application top navigation with workspace switcher and billing route', 'ControlPlane', ['Overview', 'Deployments', 'Logs', 'Billing'], 'Invite Team'),
  makeNavSection('nav-agency-minimal', 'Minimal Studio Bar', 'Single-row portfolio header with concise project links', 'StudioK', ['Work', 'Services', 'Process', 'Contact'], 'Book Intro'),
  makeNavSection('nav-transparent-overlay', 'Glass Overlay Header', 'Frosted header bar intended for dark media hero banners', 'Northbound', ['Platform', 'Security', 'Customers', 'Docs'], 'Start Trial', 'rgba(8, 8, 10, 0.78)'),

  // Hero (7)
  makeSplitSection('hero-cli-launch', 'Developer CLI Hero', 'Hero', 'Product launch hero pairing install snippet with primary download action', 'Ship static and backend sites from one visual canvas', 'Design responsive layouts in Kaalon and export clean HTML, PHP, Laravel, or Ruby repositories without vendor lock-in.', 'Download Desktop', 'Terminal Setup', ['$ npm create kaalon@latest my-app', '$ kaalon build --target laravel', 'Compiled 14 views and shared partials.']),
  makeSplitSection('hero-api-platform', 'API Infrastructure Hero', 'Hero', 'Developer platform hero showing live JSON endpoint schema', 'Low-latency REST and WebSocket endpoints ready to deploy', 'Bind page components straight to REST, GraphQL, Supabase, or Firebase without writing glue boilerplate.', 'Inspect Endpoints', 'GET /v1/deployments', ['{', '  "region": "ap-southeast-1",', '  "tls": "1.3",', '  "status": "healthy"', '}'], { source: 'rest', method: 'GET', endpoint: '/v1/deployments', trigger: 'click', bindTarget: 'text' }),
  makeSplitSection('hero-commerce-flagship', 'Catalog Flagship Hero', 'Hero', 'Editorial product showcase hero with spec sheet and shop CTA', 'Precision desktop hardware assembled to last', 'Machined aluminum enclosure, modular thermal core, and calibrated key travel.', 'Shop Collection', 'Hardware Specification', ['Chassis: CNC 6061 Aluminum', 'Weight: 1.42 kg', 'Warranty: 3 Years Limited']),
  makeSplitSection('hero-laravel-stack', 'Laravel App Starter Hero', 'Hero', 'Starter hero for Laravel Blade and API projects built in Kaalon', 'Visual Blade views and CSRF-ready routes in minutes', 'Lock a single shared header and footer across every page and export Laravel Blade partials automatically.', 'Scaffold Laravel App', 'routes/web.php', ['Route::get("/", [SiteController::class, "home"]);', 'Route::post("/api/action", [ApiController::class, "handle"]);']),
  makeSplitSection('hero-ruby-rails-stack', 'Ruby on Rails Starter Hero', 'Hero', 'Starter hero tailored for Rails ERB layouts and REST controllers', 'Clean ERB templates mapped from visual page sections', 'Sync shared navigation into app/views/shared/_header.html.erb with controller routing generated automatically.', 'Scaffold Rails App', 'config/routes.rb', ['Rails.application.routes.draw do', '  root "pages#home"', '  post "/api/records", to: "api#records"', 'end']),
  makeCardsSection('hero-three-pillars', 'Hero With Three Tracks', 'Hero', 'Compact hero introduction followed directly by three action tracks', 'Built for designers, developers, and operators', 'Start with a blank page, import an existing site folder, or connect an API backend.', [{ title: 'Visual Page Editor', body: 'Drag sections, lock shared headers, and inspect tablet or mobile viewports live.' }, { title: 'Visual Logic Blocks', body: 'Assemble event stacks that compile to plain JavaScript with undo and diagnostics.' }, { title: 'Full Code Ownership', body: 'Export static HTML ZIPs or full PHP, Laravel, Ruby, FastAPI, Node, and Go bundles.' }], 3, '#08080a'),
  makeCardsSection('hero-release-spotlight', 'Release v1.3.0 Spotlight', 'Hero', 'Focused changelog hero presenting release modules clearly', 'Kaalon v1.3.0: Multi-Backend & Synced Regions', 'Sync headers across pages, connect external APIs on any element, and export PHP, Laravel, or Ruby backends.', [{ title: 'Shared Header & Footer', body: 'Apply to all pages or specific routes with one lock toggle.' }, { title: '65+ API & DB Logic Blocks', body: 'Supabase, Firebase, GraphQL, REST, IndexedDB, and Webhooks.' }, { title: 'Backend Code Exporters', body: 'Generate Laravel Blade, PHP 8, Rails ERB, Sinatra, FastAPI, Express, and Go.' }], 3, '#08080a'),

  // API & Database (10)
  makeCardsSection('api-supabase-starter', 'Supabase Connected Dashboard', 'API & Database', 'Three-card Supabase REST, Auth, and Storage section ready for keys', 'Supabase Backend Integration', 'Bind PostgREST queries, GoTrue sign-in flows, and Storage uploads visually.', [{ title: 'Items Feed Query', body: 'Bind your /rest/v1/items?select=* table directly to this container.', meta: 'SUPABASE REST', binding: { source: 'supabase', method: 'GET', endpoint: 'https://YOUR_PROJECT.supabase.co/rest/v1/items?select=*', trigger: 'load', bindTarget: 'list', fallbackText: 'Configure Supabase Project URL' } }, { title: 'GoTrue Session Check', body: 'Store and validate authenticated tokens before accessing private routes.', meta: 'SUPABASE AUTH' }, { title: 'Public Bucket Assets', body: 'Serve uploaded images or PDFs directly from Supabase Storage.', meta: 'STORAGE' }]),
  makeCardsSection('api-firebase-suite', 'Firebase Connected Grid', 'API & Database', 'Cloud Firestore document reader paired with Realtime DB counters', 'Firebase Cloud Connectivity', 'Read Firestore documents and Realtime Database counters over standard HTTPS.', [{ title: 'Firestore Document', body: 'Reads structured fields from /databases/(default)/documents/posts/welcome.', meta: 'FIRESTORE', binding: { source: 'firebase', method: 'GET', endpoint: 'https://firestore.googleapis.com/v1/projects/PROJECT/databases/(default)/documents/posts/welcome', trigger: 'load', bindTarget: 'text', fallbackText: 'Set Firebase Project ID' } }, { title: 'Realtime DB Metric', body: 'Polls live visitor counters cleanly every 10 seconds.', meta: 'RTDB', binding: { source: 'firebase', method: 'GET', endpoint: 'https://YOUR_DB.firebaseio.com/metrics/visits.json', trigger: 'interval', intervalMs: 10000, bindTarget: 'text' } }, { title: 'Identity Sign-In', body: 'Password authentication via Firebase Identity Toolkit.', meta: 'AUTH' }]),
  makeSplitSection('api-rest-inspector', 'REST API Live Consumer', 'API & Database', 'Split section displaying an interactive endpoint request alongside live output', 'Inspect live JSON payloads directly on the page', 'Bind any GET or POST endpoint in the Inspector without touching boilerplate fetch loops.', 'Fetch Latest Record', 'Endpoint Configuration', ['Method: GET', 'Path: https://jsonplaceholder.typicode.com/todos/1', 'Bind Target: textContent'], { source: 'rest', method: 'GET', endpoint: 'https://jsonplaceholder.typicode.com/todos/1', responsePath: 'title', trigger: 'click', bindTarget: 'text' }),
  makeFormSection('api-webhook-tester', 'Webhook & Event Sender', 'API & Database', 'Interactive form posting custom JSON events to an HTTP webhook receiver', 'Trigger Webhook Receiver', 'Submit a payload straight to your webhook automation endpoint.', [{ name: 'event', label: 'Event Name', type: 'text', placeholder: 'deployment.created' }, { name: 'source', label: 'Origin Environment', type: 'text', placeholder: 'production' }], 'Send Webhook POST', '/api/webhook', 'rest'),
  makeSplitSection('api-graphql-explorer', 'GraphQL Schema Section', 'API & Database', 'GraphQL query card bound to /graphql POST endpoint', 'Typed GraphQL queries bound to UI nodes', 'Post structured queries and variables cleanly into any container.', 'Run GraphQL Query', 'POST /graphql', ['query StudioStatus {', '  services {', '    name', '    healthy', '  }', '}'], { source: 'graphql', method: 'POST', endpoint: '/graphql', bodyTemplate: '{"query":"{ __typename }"}', trigger: 'click', bindTarget: 'text' }),
  makeCardsSection('api-websocket-telemetry', 'WebSocket Live Ticker Row', 'API & Database', 'Real-time WebSocket stream section for chat feeds or market quotes', 'Streaming Telemetry Channels', 'Subscribe elements to wss:// channels with zero external dependencies.', [{ title: 'Primary Stream', body: 'Awaiting message from wss://echo.websocket.events', meta: 'WS CHANNEL 1', binding: { source: 'websocket', endpoint: 'wss://echo.websocket.events', trigger: 'load', bindTarget: 'text' } }, { title: 'Server-Sent Events', body: 'Use EventSource blocks for unidirectional live notifications.', meta: 'SSE' }, { title: 'Offline IndexedDB Cache', body: 'Persist recent payloads cleanly inside browser IndexedDB.', meta: 'INDEXEDDB' }]),
  makeFormSection('api-php-endpoint-form', 'PHP Handler Form Section', 'API & Database', 'Form configured for native PHP 8 POST endpoints (/api/handler.php)', 'Submit Data to PHP 8 Handler', 'Handles FormData or JSON POST bodies out of the box when exported to PHP.', [{ name: 'name', label: 'Full Name', type: 'text', placeholder: 'Jordan Lee' }, { name: 'email', label: 'Email Address', type: 'email', placeholder: 'jordan@company.com' }], 'Send to PHP Handler', '/api/handler.php', 'php'),
  makeFormSection('api-laravel-route-form', 'Laravel Controller Form', 'API & Database', 'CSRF-ready form targeting Laravel /api/action route', 'Laravel Controller Endpoint', 'Pairs with Kaalon exported Laravel routes and Blade CSRF meta tokens.', [{ name: 'title', label: 'Record Title', type: 'text', placeholder: 'Quarterly Report' }, { name: 'owner', label: 'Assigned Owner', type: 'text', placeholder: 'ops-team' }], 'Dispatch Laravel Action', '/api/action', 'laravel'),
  makeFormSection('api-ruby-rails-form', 'Ruby on Rails Form Section', 'API & Database', 'Form pre-bound to Rails /api/records POST route', 'Ruby on Rails Endpoint', 'Works cleanly inside generated Rails ERB views and API controllers.', [{ name: 'record_name', label: 'Resource Name', type: 'text', placeholder: 'eu-west-cluster' }, { name: 'note', label: 'Notes', type: 'text', placeholder: 'Provisioned via Kaalon' }], 'Save to Rails API', '/api/records', 'ruby'),
  makeCardsSection('api-local-db-desktop', 'Desktop Local Database Suite', 'API & Database', 'SQLite, PostgreSQL, and CSV backup controls tailored for Desktop deployments', 'Local Database & SQLite Connectors (Desktop)', 'Configure local SQLite/Postgres bindings visually and run queries locally inside Kaalon Desktop.', [{ title: 'SQLite Embedded Store', body: 'Store structured forms and page metrics locally with zero external setup.', meta: 'DESKTOP SQLITE', binding: { source: 'local-db', method: 'GET', endpoint: '/api/local-sqlite/items', trigger: 'load', bindTarget: 'list', desktopOnly: true } }, { title: 'PostgreSQL Pool', body: 'Inspect pool latency and health via secure server-side endpoints.', meta: 'POSTGRES', binding: { source: 'local-db', method: 'GET', endpoint: '/api/db/health', trigger: 'load', bindTarget: 'text', desktopOnly: true } }, { title: 'CSV Snapshot Export', body: 'Download any active list in memory cleanly as an RFC-4180 CSV spreadsheet.', meta: 'CSV EXPORT' }]),

  // SaaS & Dashboard (8)
  makeCardsSection('saas-kpi-overview', 'Analytics KPI Strip', 'SaaS & Dashboard', 'Four-column telemetry metrics row for web apps and portals', 'Operational Telemetry Overview', 'Live counters and regional throughput summary.', [{ title: 'Active Workspaces', body: '1,420 active projects synchronized', meta: 'WORKSPACES' }, { title: 'Daily Builds', body: '3,840 static & backend builds', meta: 'PIPELINES' }, { title: 'Median Latency', body: '24 ms edge response', meta: 'EDGE' }, { title: 'Open Tickets', body: '4 queued support items', meta: 'SUPPORT' }], 4),
  makeCardsSection('saas-feature-bento', 'Modular Capabilities Bento', 'SaaS & Dashboard', 'Clean architectural feature grid showcasing core platform tools', 'Core Platform Capabilities', 'Every module exports standard code with zero proprietary wrappers.', [{ title: 'Shared Navigation', body: 'Lock headers and footers across every page with one setting.' }, { title: 'Visual Logic Graph', body: 'Snap event triggers, loops, API requests, and DOM updates.' }, { title: 'Multi-Framework Export', body: 'Bundle clean projects for PHP, Laravel, Ruby, Python, Node, and Go.' }]),
  makeCardsSection('saas-pricing-3tier', 'Three-Tier SaaS Pricing', 'SaaS & Dashboard', 'Balanced Starter, Studio, and Organization plan grid', 'Transparent Licensing', 'Run the open-source studio locally or deploy on your own VPS.', [{ title: 'Community (Open Source)', body: '$0 / month. Unlimited static HTML exports and local studio editing.', meta: 'MIT LICENSE' }, { title: 'Pro Cloud Sync', body: '$19 / month. Hosted edge deployments, custom domains, and automated TLS.', meta: 'HOSTED' }, { title: 'Organization', body: '$79 / month. Team permissions, audit logs, and dedicated support.', meta: 'TEAMS' }]),
  makeCardsSection('saas-audit-activity', 'Recent Audit Events', 'SaaS & Dashboard', 'Three-column chronological workspace activity feed', 'Workspace Audit Trail', 'Track configuration edits, key rotations, and deployments.', [{ title: 'Key Policy Updated', body: 'Updated .kaalon archive KDF strength to Enterprise.', meta: 'SECURITY' }, { title: 'Production Publish', body: 'Compiled 6 HTML pages + styles.css + app.js cleanly.', meta: 'DEPLOY' }, { title: 'Shared Header Locked', body: 'Synced Navigation Bar across Home, Pricing, and Docs.', meta: 'LAYOUT' }]),
  makeCardsSection('saas-team-roster', 'Team Roles & Access Grid', 'SaaS & Dashboard', 'Member permissions overview across Engineering, Design, and Ops', 'Workspace Members', 'Assign scoped access across project pages and deployment targets.', [{ title: 'Elena Navarro', body: 'Owner — Architecture & VPS deployments', meta: 'ADMIN' }, { title: 'Marcus Chen', body: 'Editor — Components & responsive styles', meta: 'EDITOR' }, { title: 'Priya Patel', body: 'Developer — Logic stacks & backend routes', meta: 'DEVELOPER' }]),
  makeFormSection('saas-workspace-create', 'Create Workspace Wizard', 'SaaS & Dashboard', 'Onboarding form to provision a project slug and primary domain', 'Initialize New Workspace', 'Configure your project name and deployment domain slug.', [{ name: 'workspace_name', label: 'Workspace Name', type: 'text', placeholder: 'Northstar Portal' }, { name: 'slug', label: 'Custom Subdomain', type: 'text', placeholder: 'northstar' }], 'Create Workspace', '/api/workspaces', 'rest'),
  makeSplitSection('saas-integration-list', 'Connected Services Row', 'SaaS & Dashboard', 'Overview of Postgres, transactional email, payment checkout, and Git integrations', 'Connect the tools already in your stack', 'Configure endpoints and environment keys in .env.example without committing secrets to source control.', 'Open Connectors', '.env.example', ['DATABASE_URL=postgres://localhost/app', 'MAIL_API_KEY=mail_xxxxxxxxx', 'CHECKOUT_SECRET_KEY=chk_live_xxxx']),
  makeCardsSection('saas-quota-usage', 'Resource Quota Monitor', 'SaaS & Dashboard', 'Storage, bandwidth, and function invocation usage cards', 'Monthly Resource Quotas', 'Live telemetry counters bound cleanly to dashboard cards.', [{ title: 'Static Bandwidth', body: '42 GB / 500 GB included monthly', meta: 'CDN' }, { title: 'Database Rows', body: '18,200 / 250,000 rows provisioned', meta: 'STORAGE' }, { title: 'Webhook Deliveries', body: '6,190 delivered in last 24h', meta: 'WEBHOOKS' }]),

  // Commerce & Shop (7)
  makeCardsSection('shop-featured-grid', 'Featured Products Grid', 'Commerce & Shop', 'Three-item storefront showcase with SKU metadata and clear pricing', 'Featured Hardware & Kits', 'Ready-to-ship accessories compiled with clean semantic markup.', [{ title: 'Monolith Desk Mat', body: '$44.00 — Stitched ballistic nylon surface, 900x400mm.', meta: 'SKU-01' }, { title: 'Calibrated Keycap Set', body: '$68.00 — Dye-sub PBT Cherry profile monochrome legends.', meta: 'SKU-02' }, { title: 'Anodized USB Hub', body: '$89.00 — Four USB-C 10Gbps ports with braided host cable.', meta: 'SKU-03' }]),
  makeSplitSection('shop-product-detail', 'Product Detail & Specs', 'Commerce & Shop', 'Two-column PDP layout pairing product overview with spec summary', 'Precision Rotary Encoder Module', 'CNC-machined aluminum dial with optical detents and open firmware configuration.', 'Add to Cart ($129)', 'Specifications', ['Dimensions: 64mm x 64mm x 28mm', 'Connection: USB-C HID', 'Included: Calibration card + braided lead']),
  makeFormSection('shop-promo-newsletter', 'Launch Waitlist & Coupon', 'Commerce & Shop', 'Collect customer email addresses before drop releases', 'Join Next Hardware Batch', 'Receive stock notifications when batch 04 opens.', [{ name: 'email', label: 'Email Address', type: 'email', placeholder: 'buyer@domain.com' }], 'Join Waitlist', '/api/waitlist', 'rest'),
  makeCardsSection('shop-shipping-policy', 'Shipping & Returns Strip', 'Commerce & Shop', 'Clear fulfillment, warranty, and support commitments', 'Fulfillment Standards', 'Straightforward order policies before checkout.', [{ title: 'Tracked Dispatch', body: 'Orders ship within 2 business days with carrier tracking.' }, { title: '14-Day Returns', body: 'Unused hardware eligible for full refund inside 14 days.' }, { title: 'Direct Support', body: 'Email engineering support directly with your order ID.' }]),
  makeCardsSection('shop-bundle-tiers', 'Software License Bundles', 'Commerce & Shop', 'Single-seat, Team, and Site-wide license purchase cards', 'Commercial Licenses', 'One-time purchase with full source repository ownership.', [{ title: 'Solo License', body: '$39 — Personal and single commercial deployment.', meta: 'SOLO' }, { title: 'Studio Pack (5 Seats)', body: '$149 — Shared component libraries and team handoff.', meta: 'TEAM' }, { title: 'Enterprise Source', body: '$499 — Unlimited internal apps and custom SLAs.', meta: 'ORG' }]),
  makeSplitSection('shop-donation-goal', 'Open-Source Sponsor Goal', 'Commerce & Shop', 'Sponsor an open-source project via recurring tiers or one-time contribution', 'Back Open-Source Maintenance', 'Contributions fund security audits, automated CI builds, and cross-platform testing.', 'Sponsor Project', 'Monthly Budget Breakdown', ['CI Runners & Signing Certs: 45%', 'Security & Dependency Audits: 30%', 'Documentation & Courses: 25%']),
  makeFormSection('shop-invoice-lookup', 'Order Invoice Lookup', 'Commerce & Shop', 'Self-serve lookup form for customers retrieving PDF receipts', 'Retrieve Order Receipt', 'Enter your order ID and billing email to download your receipt.', [{ name: 'order_id', label: 'Order Reference', type: 'text', placeholder: 'ORD-2026-4910' }, { name: 'email', label: 'Billing Email', type: 'email', placeholder: 'buyer@domain.com' }], 'Lookup Receipt', '/api/orders/lookup', 'rest'),

  // Auth & Account (6)
  makeFormSection('auth-signup-split', 'Split Registration Form', 'Auth & Account', 'Standard registration form for email, full name, and password', 'Create Your Account', 'Start building and exporting sites with your own keys.', [{ name: 'name', label: 'Full Name', type: 'text', placeholder: 'Alex Rivera' }, { name: 'email', label: 'Work Email', type: 'email', placeholder: 'alex@company.com' }, { name: 'password', label: 'Password', type: 'password', placeholder: 'Minimum 12 characters' }], 'Create Account', '/api/auth/register', 'rest'),
  makeFormSection('auth-password-reset', 'Password Reset Flow', 'Auth & Account', 'Forgot-password recovery request form', 'Reset Your Password', 'Enter your account email and we will send a single-use recovery token.', [{ name: 'email', label: 'Account Email', type: 'email', placeholder: 'alex@company.com' }], 'Send Recovery Link', '/api/auth/reset', 'rest'),
  makeFormSection('auth-otp-verify', '2FA / OTP Verification', 'Auth & Account', 'Six-digit authenticator code verification box', 'Two-Factor Verification', 'Enter the 6-digit code from your authenticator app.', [{ name: 'otp', label: '6-Digit Code', type: 'text', placeholder: '000000' }], 'Verify Session', '/api/auth/verify-otp', 'rest'),
  makeCardsSection('auth-security-posture', 'Account Security Overview', 'Auth & Account', 'Three-column status strip displaying active sessions, MFA, and keys', 'Security & Session Controls', 'Inspect active tokens and rotate credentials cleanly.', [{ title: 'Active Sessions', body: '2 verified sessions across macOS and Windows.', meta: 'SESSIONS' }, { title: 'Passkey / TOTP', body: 'Authenticator 2FA verified and required on export.', meta: 'MFA ACTIVE' }, { title: 'Encrypted Backups', body: 'AES-256-GCM + PBKDF2 `.kaalon` project protection.', meta: 'VAULT' }]),
  makeFormSection('auth-profile-settings', 'Profile & Preferences Form', 'Auth & Account', 'Account profile form updating display name and notification email', 'Account Profile Settings', 'Manage public author metadata and alert delivery.', [{ name: 'display_name', label: 'Display Name', type: 'text', placeholder: 'Alex Rivera' }, { name: 'notify_email', label: 'Alert Email', type: 'email', placeholder: 'alerts@company.com' }], 'Save Preferences', '/api/account/profile', 'rest'),
  makeFormSection('auth-api-token-create', 'Personal Access Token Form', 'Auth & Account', 'Generate scoped API tokens for CI or CLI publishing pipelines', 'Generate Access Token', 'Create a scoped credential for headless publishing.', [{ name: 'token_label', label: 'Token Label', type: 'text', placeholder: 'github-actions-deploy' }], 'Issue Token', '/api/account/tokens', 'rest'),

  // Docs & Knowledge (6)
  makeCardsSection('docs-quickstart-steps', 'Quickstart Three-Step Guide', 'Docs & Knowledge', 'Clear three-column onboarding steps for developers and editors', 'Getting Started in Three Steps', 'Go from blank canvas to live deployment in minutes.', [{ title: '1. Assemble Sections', body: 'Drop navigation, hero, form, and footer sections onto your page.' }, { title: '2. Wire Logic & APIs', body: 'Attach click handlers, REST calls, or Supabase queries visually.' }, { title: '3. Export & Deploy', body: 'Download static HTML or generate PHP, Laravel, Ruby, or Node bundles.' }]),
  makeSplitSection('docs-api-reference-row', 'API Endpoint Reference Row', 'Docs & Knowledge', 'Split documentation row explaining request parameters alongside sample JSON', 'GET /api/projects/:id', 'Returns the normalized project manifest and page metadata for authorized sessions.', 'Copy Example', 'Response 200 OK', ['{', '  "id": "site_01",', '  "pages": 4,', '  "updatedAt": "2026-12-02T12:00:00Z"', '}']),
  makeCardsSection('docs-sdk-matrix', 'Runtime Compatibility Matrix', 'Docs & Knowledge', 'Supported runtime targets across Static Web, PHP, Laravel, Ruby, and Node', 'Supported Deployment Runtimes', 'Choose any export target directly from the Dependencies & Backends studio.', [{ title: 'Static CDN', body: 'Plain HTML5, CSS3, and ES modules for GitHub Pages or Netlify.', meta: 'STATIC' }, { title: 'PHP 8 & Laravel', body: 'Shared Blade partials, controllers, and CSRF-protected forms.', meta: 'PHP / LARAVEL' }, { title: 'Ruby on Rails & Sinatra', body: 'ERB layout partials and JSON routes ready for Puma.', meta: 'RUBY' }]),
  makeCardsSection('docs-faq-accordion-grid', 'FAQ Knowledge Cards', 'Docs & Knowledge', 'Compact Q&A section answering licensing, exports, and hosting', 'Frequently Asked Questions', 'Direct answers on licensing, source code, and data ownership.', [{ title: 'Who owns exported code?', body: 'You own 100% of compiled HTML, CSS, JavaScript, and backend files.' }, { title: 'Can I edit exported PHP or Ruby?', body: 'Yes. Files follow standard idiomatic PHP, Blade, and ERB directory conventions.' }, { title: 'Does Kaalon work offline?', body: 'Kaalon Desktop saves directly to local folders and compiles offline.' }]),
  makeCardsSection('docs-changelog-feed', 'Release Notes Timeline', 'Docs & Knowledge', 'Structured version history cards with semantic release tags', 'Version History', 'Clean changelog entries tracked via Semantic Versioning.', [{ title: 'v1.3.0', body: 'Shared Headers/Footers, Stack-tail logic drag, and PHP/Laravel/Ruby exports.', meta: '2026-12-02' }, { title: 'v1.2.0', body: 'Universal canvas re-drag, Button variants, and Multi-shell Desktop Terminal.', meta: '2026-12-01' }, { title: 'v1.1.0', body: 'Visual Logic Groups, Block Explorer Guide, and Certified Templates.', meta: '2026-11-28' }]),
  makeSplitSection('docs-cli-cheatsheet', 'CLI Command Cheatsheet', 'Docs & Knowledge', 'Split technical guide documenting workspace CLI commands', 'Headless CLI & VPS Server', 'Build, inspect, and publish projects from any CI runner or SSH session.', 'View Repository', 'Common Commands', ['npm run build:web', 'npm run start:vps', 'PORT=8080 node server/index.mjs']),

  // Portfolio & Agency (6)
  makeCardsSection('port-case-studies', 'Case Studies Three-Up', 'Portfolio & Agency', 'Three project cards highlighting scope, stack, and outcomes', 'Selected Client Work', 'Production web systems engineered for speed and maintainability.', [{ title: 'Keystone Logistics Portal', body: 'Custom route planner and dispatch dashboard exported as Laravel + JS.', meta: 'LARAVEL' }, { title: 'Monarch Audio Storefront', body: 'Multi-page catalog with shared header/footer and hosted checkout.', meta: 'COMMERCE' }, { title: 'Atlas Telemetry Docs', body: 'Technical API documentation site deployed to static edge storage.', meta: 'DOCS' }]),
  makeCardsSection('port-services-offerings', 'Agency Services Grid', 'Portfolio & Agency', 'Clear service breakdown across Design Systems, Frontend, and Backend', 'Engineering & Design Services', 'End-to-end delivery from wireframe to production VPS.', [{ title: 'Design Systems', body: 'Accessible tokens, dark/light themes, and reusable layout blocks.' }, { title: 'API Integrations', body: 'REST, GraphQL, Supabase, Firebase, and transactional mail pipelines.' }, { title: 'Backend Delivery', body: 'Clean PHP 8, Laravel, Ruby on Rails, FastAPI, or Node services.' }]),
  makeCardsSection('port-process-phases', 'Delivery Process Row', 'Portfolio & Agency', 'Structured project timeline across Discovery, Build, and Handoff', 'Engagement Workflow', 'Predictable milestones with full repository handoff.', [{ title: 'Phase 1: Architecture', body: 'Map page routes, shared navigation regions, and data models.' }, { title: 'Phase 2: Implementation', body: 'Assemble views, wire interactive logic stacks, and test viewports.' }, { title: 'Phase 3: Deployment', body: 'Configure Caddy/Nginx TLS 1.3 and hand over clean source code.' }]),
  makeSplitSection('port-founder-bio', 'Studio Principal Profile', 'Portfolio & Agency', 'Split biography section pairing studio background with contact action', 'Independent Web Systems Engineering', 'Fifteen years shipping resilient storefront, SaaS, and publishing infrastructure without bloated dependency chains.', 'Schedule Conversation', 'Practice Focus', ['Location: Remote / APAC & EU', 'Stack: TypeScript, Rust, PHP, Ruby', 'License Delivery: Full Repository Handoff']),
  makeCardsSection('port-client-quotes', 'Client Endorsements', 'Portfolio & Agency', 'Compact three-column client feedback quotes', 'Client Feedback', 'Notes from teams running exported stacks in production.', [{ title: 'VP of Engineering, Keystone', body: '"Handed off clean Blade views our PHP team extended on day one."' }, { title: 'Founder, Monarch Audio', body: '"Site edits across 12 pages take minutes with shared header locking."' }, { title: 'Lead Architect, Atlas', body: '"Zero runtime bloat and crisp output under strict CSP headers."' }]),
  makeFormSection('port-project-brief', 'Client Project Inquiry', 'Portfolio & Agency', 'Clean brief submission form capturing scope and contact email', 'Start a Project Conversation', 'Share scope notes and target launch timeline.', [{ name: 'company', label: 'Company / Team', type: 'text', placeholder: 'Acme Hardware' }, { name: 'email', label: 'Contact Email', type: 'email', placeholder: 'founder@acme.io' }, { name: 'scope', label: 'Project Notes', type: 'text', placeholder: 'Marketing site + Laravel customer portal' }], 'Submit Project Brief', '/api/mail', 'rest'),

  // Admin & CMS (6)
  makeCardsSection('admin-collections-grid', 'CMS Collections Overview', 'Admin & CMS', 'Content collection summary across Posts, Pages, Media, and Redirects', 'Content Collections', 'Manage structured site content and scheduled entries.', [{ title: 'Published Pages', body: 'Manage HTML filenames, titles, and shared layout regions.', meta: 'PAGES' }, { title: 'Media Library', body: 'Audit optimized SVGs, product photos, and video embeds.', meta: 'ASSETS' }, { title: 'URL Shortlinks', body: 'Configure clean redirect slugs and campaign parameters.', meta: 'ROUTING' }]),
  makeFormSection('admin-post-editor', 'Quick Entry Publisher', 'Admin & CMS', 'CMS entry form posting title, slug, and summary to backend route', 'Publish Content Entry', 'Create or update a CMS article directly via backend API.', [{ name: 'title', label: 'Entry Title', type: 'text', placeholder: 'Release Announcement' }, { name: 'slug', label: 'URL Slug', type: 'text', placeholder: 'release-v1-3' }, { name: 'summary', label: 'Summary', type: 'text', placeholder: 'Concise changelog summary' }], 'Publish Entry', '/api/cms/entries', 'rest'),
  makeCardsSection('admin-moderation-queue', 'Content Review Queue', 'Admin & CMS', 'Pending submissions and approval controls in a three-card grid', 'Moderation & Approvals', 'Review incoming user comments and form leads.', [{ title: 'Pending Lead #104', body: 'Enterprise inquiry submitted via /api/mail.', meta: 'REVIEW' }, { title: 'Community Post #89', body: 'Changelog question tagged #deployment.', meta: 'QUEUED' }, { title: 'Approved Entry #88', body: 'Published to public community stream.', meta: 'LIVE' }]),
  makeCardsSection('admin-role-permissions', 'RBAC Permission Matrix', 'Admin & CMS', 'Clear permission tiers across Owner, Maintainer, and Reviewer roles', 'Role-Based Access Rules', 'Least-privilege permission defaults for team CMS operations.', [{ title: 'Owner Role', body: 'Billing, encryption key rotation, domain DNS, and full delete.', meta: 'FULL' }, { title: 'Maintainer Role', body: 'Create/edit pages, deploy bundles, manage CMS entries.', meta: 'WRITE' }, { title: 'Reviewer Role', body: 'Inspect drafts, run diagnostics, and export reports.', meta: 'READ' }]),
  makeFormSection('admin-webhook-rule', 'CMS Webhook Rule Builder', 'Admin & CMS', 'Configure automated webhook firing on content publish events', 'Configure Publish Webhook', 'Trigger downstream builds or cache purges automatically.', [{ name: 'event', label: 'Trigger Event', type: 'text', placeholder: 'entry.published' }, { name: 'target_url', label: 'Receiver URL', type: 'url', placeholder: 'https://hooks.example.com/build' }], 'Save Webhook Rule', '/api/cms/webhooks', 'rest'),
  makeCardsSection('admin-media-audit', 'Asset Optimization Strip', 'Admin & CMS', 'Inspect bundle byte sizes, SVG crispness, and CSP safety across assets', 'Bundle & Asset Health', 'Keep production payloads fast and dependency-free.', [{ title: 'Stylesheet Budget', body: 'Single shared styles.css cached across every route.', meta: 'CSS' }, { title: 'JavaScript Bundle', body: 'Compiled app.js emitted only when logic or bindings exist.', meta: 'JS' }, { title: 'CSP Strict Mode', body: 'Optional strict Content-Security-Policy header tag on export.', meta: 'SECURITY' }]),

  // Backend & DevOps (6)
  makeCardsSection('devops-deployment-targets', 'Supported Server Targets', 'Backend & DevOps', 'Caddy, Nginx + Certbot, PHP-FPM, Puma/Rails, and Docker deployment overview', 'Production Server Targets', 'Generate TLS 1.3 reverse proxies and idiomatic backend projects.', [{ title: 'Caddy Automatic TLS', body: 'Zero-config HTTPS reverse proxy pointing cleanly to port 8080.', meta: 'CADDYFILE' }, { title: 'Nginx + Certbot', body: 'TLS 1.3, HTTP/2, HSTS, and dotfiles block rules included.', meta: 'NGINX' }, { title: 'Docker / VPS Node', body: 'Multi-page Node host with /api/mail and .kaalon persistence.', meta: 'VPS' }]),
  makeSplitSection('devops-caddy-nginx-guide', 'TLS 1.3 & Domain Provisioning', 'Backend & DevOps', 'Split architecture guide showing Caddyfile alongside DNS A-record notes', 'Zero-hassle HTTPS for custom domains', 'Generate production Caddyfile and Nginx virtual host blocks directly in the Host & SSL modal.', 'Copy Caddyfile', 'Caddyfile (TLS 1.3)', ['app.example.com {', '  encode zstd gzip', '  reverse_proxy 127.0.0.1:8080', '}']),
  makeCardsSection('devops-health-checks', 'Service Health Grid', 'Backend & DevOps', 'Monitor API Gateway, Primary DB, and TLS Certificate status cards', 'Cluster Health Monitors', 'Connect each card to a live /api/health endpoint in the Inspector.', [{ title: 'Edge Proxy', body: 'HTTP 200 OK - TLS 1.3', meta: 'PROXY', binding: { source: 'rest', method: 'GET', endpoint: '/api/health', responsePath: 'status', trigger: 'load', bindTarget: 'text', fallbackText: 'Configure /api/health' } }, { title: 'Database Pool', body: 'Primary read/write pool active', meta: 'DATABASE' }, { title: 'Mail Relay', body: '/api/mail webhook ready', meta: 'MAIL' }]),
  makeFormSection('devops-incident-banner', 'Status Incident Publisher', 'Backend & DevOps', 'Update public status page maintenance notices via backend endpoint', 'Post Status Update', 'Publish operational status notes to /api/incidents.', [{ name: 'component', label: 'Affected Service', type: 'text', placeholder: 'EU-Central API' }, { name: 'message', label: 'Status Message', type: 'text', placeholder: 'Scheduled database maintenance complete.' }], 'Publish Notice', '/api/incidents', 'rest'),
  makeSplitSection('devops-rails-puma-deploy', 'Ruby on Rails + Puma Config', 'Backend & DevOps', 'Guide card showing Rails deployment steps and Puma thread configuration', 'Production Ruby on Rails Export', 'Export controllers, ERB views, shared header/footer partials, and Gemfile ready for bundle install.', 'Scaffold Rails ZIP', 'Terminal Commands', ['$ bundle install', '$ RAILS_ENV=production bin/rails assets:precompile', '$ bin/rails server -b 0.0.0.0 -p 3000']),
  makeSplitSection('devops-laravel-octane-deploy', 'PHP 8 & Laravel Export Guide', 'Backend & DevOps', 'Overview of generated Blade layouts, web routes, and PHP-FPM setup', 'Clean Laravel & PHP 8 Architecture', 'Automatically splits shared headers and footers into resources/views/partials/ for clean maintenance.', 'Scaffold Laravel ZIP', 'Terminal Commands', ['$ composer install', '$ php artisan key:generate', '$ php artisan serve --host=0.0.0.0 --port=8000']),
];
