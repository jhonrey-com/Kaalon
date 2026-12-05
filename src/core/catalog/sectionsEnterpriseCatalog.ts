import { createNodeId } from '../id';
import type { CanvasNode, SectionCategory, SectionDefinition } from '../types';

const SAFE_ENT_SEC_IMG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%230b0c10'/%3E%3Crect x='24' y='24' width='752' height='402' rx='12' fill='%2314161d' stroke='%23252834'/%3E%3Crect x='56' y='64' width='220' height='20' rx='4' fill='%232563eb'/%3E%3Crect x='56' y='108' width='688' height='260' rx='8' fill='%230d0e12' stroke='%2321232b'/%3E%3C/svg%3E";

const el = (
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    children?: CanvasNode[];
  } = {}
): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text: opts.text,
  attrs: opts.attrs ?? {},
  styles: { desktop: opts.styles ?? {} },
  children: opts.children ?? [],
});

type EntSecArchetype =
  | 'hero'
  | 'nav'
  | 'grid'
  | 'table'
  | 'form'
  | 'dash'
  | 'auth'
  | 'price'
  | 'media'
  | 'docs'
  | 'shop'
  | 'foot';

interface EntSectionMeta {
  id: string;
  label: string;
  category: SectionCategory;
  summary: string;
  archetype: EntSecArchetype;
  cta?: string;
}

const ENT_SECTION_CATALOG: EntSectionMeta[] = [
  // Navigation (2)
  { id: 'ent-nav-enterprise-bar', label: 'Enterprise Multi-Product Header', category: 'Navigation', summary: 'Logo mark, product switcher links, search, and account CTA.', archetype: 'nav', cta: 'Console' },
  { id: 'ent-nav-crm-topbar', label: 'CRM Operations Top Navigation', category: 'Navigation', summary: 'Deals, Contacts, Tickets, Reports, and quick create button.', archetype: 'nav', cta: 'New Deal' },

  // Hero (2)
  { id: 'ent-hero-platform-ops', label: 'Infrastructure Platform Hero', category: 'Hero', summary: 'Direct engineering hero with console preview and CLI install action.', archetype: 'hero', cta: 'Open Studio' },
  { id: 'ent-hero-compliance', label: 'Security & Audit Readiness Hero', category: 'Hero', summary: 'Zero-PII defaults, CSP headers, and WCAG checks overview.', archetype: 'hero', cta: 'Run Audit' },

  // 3D & Motion (2)
  { id: 'ent-3d-layers-stage', label: 'Layered UI Perspective Showcase', category: '3D & Motion', summary: 'Stepped depth cards presenting workspace views cleanly.', archetype: 'media' },
  { id: 'ent-3d-reduced-motion', label: 'Accessible Motion Showcase', category: '3D & Motion', summary: 'Respects prefers-reduced-motion with crisp static fallbacks.', archetype: 'grid' },

  // API & Database (2)
  { id: 'ent-api-d1-analytics', label: 'Cloudflare D1 Query Workspace', category: 'API & Database', summary: 'Edge SQL query table with pagination and retry fallbacks.', archetype: 'table' },
  { id: 'ent-api-webhook-dlq', label: 'Webhook Delivery & Dead-Letter Log', category: 'API & Database', summary: 'Inspect failed dispatches and trigger safe idempotent replay.', archetype: 'table' },

  // SaaS & Dashboard (2)
  { id: 'ent-saas-exec-kpi', label: 'Executive Revenue & Churn KPI Row', category: 'SaaS & Dashboard', summary: 'MRR, Net Retention, Active Seats, and Open SLA metrics.', archetype: 'dash' },
  { id: 'ent-saas-sla-queue', label: 'Support Ticket SLA Monitor', category: 'SaaS & Dashboard', summary: 'Live queue table tracking P1/P2/P3 response deadlines.', archetype: 'table' },

  // Auth & Account (2)
  { id: 'ent-auth-saml-sso', label: 'Enterprise SAML / OIDC Sign-In', category: 'Auth & Account', summary: 'Corporate domain SSO login card paired with passwordless fallback.', archetype: 'auth' },
  { id: 'ent-auth-rbac-matrix', label: 'Role Permission Matrix Table', category: 'Auth & Account', summary: 'Owner, Admin, Editor, and Viewer capability overview.', archetype: 'table' },

  // Payments & Members (2)
  { id: 'ent-pay-b2b-vat-form', label: 'B2B Invoice & VAT Checkout Details', category: 'Payments & Members', summary: 'Billing contact, EU VAT ID validation, and PO reference form.', archetype: 'form' },
  { id: 'ent-pay-enterprise-sla', label: 'Custom SLA & Dedicated Support Tier', category: 'Payments & Members', summary: 'Structured enterprise contract highlights without buzzwords.', archetype: 'price' },

  // Commerce & Shop (2)
  { id: 'ent-shp-spec-sheet', label: 'Hardware Specification Comparison', category: 'Commerce & Shop', summary: 'Technical SKU comparison table for physical devices.', archetype: 'table' },
  { id: 'ent-shp-stock-matrix', label: 'Regional Warehouse Stock Table', category: 'Commerce & Shop', summary: 'Inventory availability across NA, EU, and APAC warehouses.', archetype: 'table' },

  // Social & Community (2)
  { id: 'ent-soc-events-cal', label: 'Upcoming Workshops & Schedule', category: 'Social & Community', summary: 'Timezone-converted session cards with .ics calendar export.', archetype: 'grid' },
  { id: 'ent-soc-comment-thread', label: 'Plain-Text Discussion Section', category: 'Social & Community', summary: 'Safe DOM comment composer and moderated reply stream.', archetype: 'form' },

  // Platforms & Apps (2)
  { id: 'ent-plt-booking-portal', label: 'Consultation Scheduler Layout', category: 'Platforms & Apps', summary: 'Date picker, period filter, timezone readout, and .ics download.', archetype: 'grid' },
  { id: 'ent-plt-status-board', label: 'Public Infrastructure Status Page', category: 'Platforms & Apps', summary: 'Service status rows, latency readout, and incident history.', archetype: 'dash' },

  // AI & LLM (2)
  { id: 'ent-ai-eval-matrix', label: 'Model Benchmark Comparison Table', category: 'AI & LLM', summary: 'Latency, JSON validity, and token budget comparison.', archetype: 'table' },
  { id: 'ent-ai-safety-gates', label: 'Client Guardrails & Redaction Grid', category: 'AI & LLM', summary: 'Input length limits, PII masking, and consent verification.', archetype: 'grid' },

  // Builder Kit (2)
  { id: 'ent-kit-token-palette', label: 'Design Token Reference Grid', category: 'Builder Kit', summary: 'Displays live CSS variables for surfaces, ink, and borders.', archetype: 'grid' },
  { id: 'ent-kit-audit-clean', label: 'Accessible Baseline Section', category: 'Builder Kit', summary: 'WCAG-compliant contrast, landmarks, and labeled controls.', archetype: 'grid' },

  // Docs & Knowledge (2)
  { id: 'ent-doc-toc-article', label: 'Two-Column Docs + Live TOC', category: 'Docs & Knowledge', summary: 'Structured technical guide with anchored section links.', archetype: 'docs' },
  { id: 'ent-doc-api-errors', label: 'HTTP Status & Error Code Table', category: 'Docs & Knowledge', summary: '400, 401, 429, and 503 recovery reference table.', archetype: 'table' },

  // Portfolio & Agency (2)
  { id: 'ent-prt-case-grid', label: 'Client Systems Architecture Grid', category: 'Portfolio & Agency', summary: 'Three client project cards with concrete deliverables.', archetype: 'shop' },
  { id: 'ent-prt-intake-form', label: 'Enterprise Engagement Intake Form', category: 'Portfolio & Agency', summary: 'Company size, target launch date, and technical summary.', archetype: 'form' },

  // Admin & CMS (2)
  { id: 'ent-adm-collection-list', label: 'CMS Collection Entries Manager', category: 'Admin & CMS', summary: 'Structured table of CMS items with publish status tags.', archetype: 'table' },
  { id: 'ent-adm-redirects-table', label: 'Edge HTTP Redirect Manager Table', category: 'Admin & CMS', summary: 'Manage source path, target path, and HTTP status code.', archetype: 'table' },

  // Backend & DevOps (2)
  { id: 'ent-ops-vps-deploy', label: 'VPS Self-Hosting Architecture', category: 'Backend & DevOps', summary: 'Node/Express studio server behind Nginx TLS reverse proxy.', archetype: 'docs' },
  { id: 'ent-ops-csp-audit', label: 'HTTP Security Headers Matrix', category: 'Backend & DevOps', summary: 'HSTS, X-Frame-Options: DENY, nosniff, and strict CSP.', archetype: 'table' },

  // Math & Data (2)
  { id: 'ent-mth-uptime-sla', label: 'Downtime to SLA Percentage Table', category: 'Math & Data', summary: 'Reference mapping monthly downtime minutes to 99.9%–99.99%.', archetype: 'table' },
  { id: 'ent-mth-tax-brackets', label: 'Regional VAT / GST Rate Matrix', category: 'Math & Data', summary: 'Tax rate summary by billing country code.', archetype: 'table' },

  // Media & Embeds (2)
  { id: 'ent-med-diagram-gallery', label: 'System Architecture Visual Grid', category: 'Media & Embeds', summary: 'Three responsive diagram tiles with SVG error fallbacks.', archetype: 'media' },
  { id: 'ent-med-video-walkthrough', label: 'Product Walkthrough Split Media', category: 'Media & Embeds', summary: '16:9 deferred poster paired with chapter timestamps.', archetype: 'media' },

  // Content (2)
  { id: 'ent-cnt-before-after', label: 'Workflow Comparison Columns', category: 'Content', summary: 'Legacy manual setup versus Kaalon structured export.', archetype: 'grid' },
  { id: 'ent-cnt-security-faq', label: 'Compliance & Encryption Q&A', category: 'Content', summary: 'Clear factual answers on AES-256-GCM and local storage.', archetype: 'docs' },

  // Proof & Data (2)
  { id: 'ent-prf-bench-table', label: 'Build Speed & Bundle Benchmark', category: 'Proof & Data', summary: 'Measured production HTML, CSS, and gzip bundle metrics.', archetype: 'table' },
  { id: 'ent-prf-security-checks', label: 'Pre-Publish Audit Checklist', category: 'Proof & Data', summary: 'Verifies alt tags, headings, links, and CSP rules.', archetype: 'table' },

  // Forms & CTA (2)
  { id: 'ent-frm-sales-contact', label: 'Enterprise Sales Intake Section', category: 'Forms & CTA', summary: 'Validated work email, team size, and deployment notes.', archetype: 'form' },
  { id: 'ent-frm-security-req', label: 'Security Questionnaire Request', category: 'Forms & CTA', summary: 'Request architecture overview and compliance docs.', archetype: 'form' },

  // Footer (2)
  { id: 'ent-ft-multi-col', label: 'Enterprise Four-Column Footer', category: 'Footer', summary: 'Product, Documentation, Legal, and Status navigation columns.', archetype: 'foot' },
  { id: 'ent-ft-b2b-compliance', label: 'Compliance & SOC Notes Footer', category: 'Footer', summary: 'Security contact, GDPR export link, and terms directory.', archetype: 'foot' },
];

function buildEntSectionNode(meta: EntSectionMeta): CanvasNode {
  const wrap = (tag: 'section' | 'header' | 'footer', children: CanvasNode[], pad = '56px 24px') =>
    el(tag, meta.label, {
      attrs: { 'data-kaalon-ent-section': meta.id },
      styles: { padding: pad, 'max-width': '1140px', margin: '0 auto', width: '100%' },
      children,
    });

  const headBlock = () =>
    el('div', 'Section Header', {
      styles: { display: 'flex', 'flex-direction': 'column', gap: '8px', 'margin-bottom': '24px' },
      children: [
        el('h2', 'Heading', { text: meta.label, styles: { margin: '0', 'font-size': '28px', 'letter-spacing': '-0.02em', color: '#f3f4f6' } }),
        el('p', 'Summary', { text: meta.summary, styles: { margin: '0', 'font-size': '15px', color: '#9ca3af', 'max-width': '660px', 'line-height': '1.6' } }),
      ],
    });

  const card = (title: string, desc: string) =>
    el('div', title, {
      styles: { padding: '20px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '8px' },
      children: [
        el('h3', 'Card Title', { text: title, styles: { margin: '0', 'font-size': '16px', color: '#f3f4f6' } }),
        el('p', 'Card Body', { text: desc, styles: { margin: '0', 'font-size': '13.5px', color: '#9ca3af', 'line-height': '1.5' } }),
      ],
    });

  switch (meta.archetype) {
    case 'nav':
      return wrap(
        'header',
        [
          el('div', 'Header Row', {
            styles: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '16px', 'flex-wrap': 'wrap', padding: '14px 18px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
            children: [
              el('strong', 'Brand Title', { text: meta.label, styles: { 'font-size': '15px', color: '#f3f4f6' } }),
              el('nav', 'Primary Links', {
                styles: { display: 'flex', gap: '18px', 'flex-wrap': 'wrap' },
                children: ['Overview', 'Collections', 'Pricing', 'Docs'].map((l) =>
                  el('a', l, { text: l, attrs: { href: `#${l.toLowerCase()}` }, styles: { color: '#9ca3af', 'text-decoration': 'none', 'font-size': '13.5px' } })
                ),
              }),
              el('a', 'CTA', {
                text: meta.cta || 'Continue',
                attrs: { href: '#action' },
                styles: { padding: '8px 14px', background: '#2563eb', color: '#ffffff', 'border-radius': '6px', 'text-decoration': 'none', 'font-size': '13px', 'font-weight': '600' },
              }),
            ],
          }),
        ],
        '16px 24px'
      );

    case 'hero':
      return wrap('section', [
        el('div', 'Hero Body', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', 'align-items': 'center' },
          children: [
            el('div', 'Hero Text', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '14px' },
              children: [
                el('h1', 'Hero Title', { text: meta.label, styles: { margin: '0', 'font-size': '36px', 'line-height': '1.15', 'letter-spacing': '-0.025em', color: '#f3f4f6' } }),
                el('p', 'Hero Copy', { text: meta.summary, styles: { margin: '0', 'font-size': '16px', 'line-height': '1.6', color: '#9ca3af' } }),
                el('div', 'Hero Actions', {
                  styles: { display: 'flex', gap: '10px', 'flex-wrap': 'wrap', 'margin-top': '6px' },
                  children: [
                    el('button', 'Primary CTA', { text: meta.cta || 'Get Started', attrs: { type: 'button' }, styles: { padding: '11px 18px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
                    el('button', 'Secondary CTA', { text: 'Documentation', attrs: { type: 'button' }, styles: { padding: '11px 18px', background: 'transparent', color: '#e5e7eb', border: '1px solid #323642', 'border-radius': '6px', cursor: 'pointer' } }),
                  ],
                }),
              ],
            }),
            el('img', 'Hero Preview Frame', {
              attrs: { src: SAFE_ENT_SEC_IMG, 'data-kaalon-fallback-src': SAFE_ENT_SEC_IMG, alt: `${meta.label} visual` },
              styles: { width: '100%', height: 'auto', 'border-radius': '10px', border: '1px solid #21232b', display: 'block' },
            }),
          ],
        }),
      ]);

    case 'table':
      return wrap('section', [
        headBlock(),
        el('table', `${meta.label} Table`, {
          styles: { width: '100%', 'border-collapse': 'collapse', background: '#0d0e12', border: '1px solid #21232b', 'font-size': '13.5px', color: '#e5e7eb' },
          children: [
            el('thead', 'Table Head', {
              children: [
                el('tr', 'Head Row', {
                  children: ['Record', 'Scope', 'State', 'Updated'].map((c) =>
                    el('th', c, { text: c, styles: { padding: '12px 14px', 'text-align': 'left', 'border-bottom': '1px solid #21232b', color: '#9ca3af' } })
                  ),
                }),
              ],
            }),
            el('tbody', 'Table Body', {
              children: [1, 2, 3].map((i) =>
                el('tr', `Row ${i}`, {
                  children: [
                    el('td', 'Name', { text: `${meta.label} #${i}`, styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22' } }),
                    el('td', 'Scope', { text: 'Production', styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22' } }),
                    el('td', 'State', { text: 'Verified', styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22', color: '#34d399' } }),
                    el('td', 'Updated', { text: '2026-12-03', styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22', color: '#9ca3af' } }),
                  ],
                })
              ),
            }),
          ],
        }),
      ]);

    case 'dash':
      return wrap('section', [
        headBlock(),
        el('div', 'Metrics Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' },
          children: [
            card('Availability', '99.97% measured uptime across active nodes.'),
            card('Median Latency', '26 ms round-trip response across primary endpoints.'),
            card('Audit Score', '100 / 100 WCAG & SEO baseline verified.'),
            card('Export Target', 'Static bundle, Workers, or VPS ready.'),
          ],
        }),
      ]);

    case 'form':
      return wrap('section', [
        headBlock(),
        el('form', `${meta.label} Form`, {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', padding: '22px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px' },
          children: [
            el('input', 'Name Input', { attrs: { type: 'text', placeholder: 'Full name', 'aria-label': 'Full name' }, styles: { padding: '10px 12px', background: '#08080a', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6' } }),
            el('input', 'Email Input', { attrs: { type: 'email', placeholder: 'work@company.com', 'aria-label': 'Work email' }, styles: { padding: '10px 12px', background: '#08080a', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6' } }),
            el('button', 'Submit Form', { text: meta.cta || 'Submit', attrs: { type: 'submit' }, styles: { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
          ],
        }),
      ]);

    case 'auth':
      return wrap('section', [
        el('div', 'Auth Frame', {
          styles: { 'max-width': '440px', margin: '0 auto', padding: '28px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '12px' },
          children: [
            el('h2', 'Auth Title', { text: meta.label, styles: { margin: '0', 'font-size': '22px', color: '#f3f4f6' } }),
            el('p', 'Auth Note', { text: meta.summary, styles: { margin: '0', 'font-size': '13.5px', color: '#9ca3af', 'line-height': '1.5' } }),
            el('input', 'Email', { attrs: { type: 'email', placeholder: 'you@company.com', 'aria-label': 'Email address' }, styles: { padding: '10px 12px', background: '#08080a', border: '1px solid #252834', 'border-radius': '6px', color: '#f3f4f6' } }),
            el('button', 'Continue Auth', { text: 'Continue', attrs: { type: 'button' }, styles: { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
          ],
        }),
      ]);

    case 'price':
      return wrap('section', [
        headBlock(),
        el('div', 'Pricing Columns', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' },
          children: [
            card('Starter — $19/mo', 'Up to 10 pages, SSL headers, and static .zip export.'),
            card('Team — $49/mo', 'Shared nav sync, design tokens, CMS JSON, and audits.'),
            card('Enterprise — Custom', 'SAML SSO, self-hosted VPS, and dedicated SLA support.'),
          ],
        }),
      ]);

    case 'media':
    case 'shop':
      return wrap('section', [
        headBlock(),
        el('div', 'Visual Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' },
          children: [1, 2, 3].map((i) =>
            el('div', `Tile ${i}`, {
              styles: { background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', padding: '12px', display: 'flex', 'flex-direction': 'column', gap: '10px' },
              children: [
                el('img', `Media ${i}`, { attrs: { src: SAFE_ENT_SEC_IMG, 'data-kaalon-fallback-src': SAFE_ENT_SEC_IMG, alt: `${meta.label} #${i}`, loading: 'lazy' }, styles: { width: '100%', height: 'auto', 'border-radius': '6px', display: 'block' } }),
                el('strong', 'Item Title', { text: `${meta.label} #${i}`, styles: { 'font-size': '14.5px', color: '#f3f4f6' } }),
              ],
            })
          ),
        }),
      ]);

    case 'foot':
      return wrap(
        'footer',
        [
          el('div', 'Footer Bar', {
            styles: { display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', 'flex-wrap': 'wrap', gap: '16px', 'border-top': '1px solid #181a22', 'padding-top': '20px' },
            children: [
              el('span', 'Copyright', { text: `${meta.label} — Built with Kaalon`, styles: { 'font-size': '13px', color: '#9ca3af' } }),
              el('div', 'Footer Links', {
                styles: { display: 'flex', gap: '16px' },
                children: ['Security', 'Privacy', 'Terms'].map((l) =>
                  el('a', l, { text: l, attrs: { href: `#${l.toLowerCase()}` }, styles: { color: '#9ca3af', 'font-size': '13px', 'text-decoration': 'none' } })
                ),
              }),
            ],
          }),
        ],
        '32px 24px'
      );

    case 'docs':
    case 'grid':
    default:
      return wrap('section', [
        headBlock(),
        el('div', 'Three-Column Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
          children: [
            card('Structure', meta.summary),
            card('Runtime Safety', 'Built-in try/catch handlers and offline image fallbacks.'),
            card('Portable Export', 'Clean HTML, CSS custom properties, and static JSON.'),
          ],
        }),
      ]);
  }
}

export const ENTERPRISE_SECTION_DEFINITIONS: SectionDefinition[] = ENT_SECTION_CATALOG.map((meta) => ({
  id: meta.id,
  label: meta.label,
  category: meta.category,
  summary: meta.summary,
  createNode: () => buildEntSectionNode(meta),
}));
