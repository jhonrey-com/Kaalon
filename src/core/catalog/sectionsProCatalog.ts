import { createNodeId } from '../id';
import type { CanvasNode, SectionCategory, SectionDefinition } from '../types';

const SAFE_SEC_IMAGE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%230d0e12'/%3E%3Crect x='24' y='24' width='752' height='402' rx='12' fill='%2314161d' stroke='%23252834'/%3E%3Ccircle cx='280' cy='190' r='32' fill='%232563eb'/%3E%3Cpath d='M180 340L300 220L390 295L495 190L620 340Z' fill='%23323642'/%3E%3C/svg%3E";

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

type SecArchetype =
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

interface ProSectionMeta {
  id: string;
  label: string;
  category: SectionCategory;
  summary: string;
  archetype: SecArchetype;
  cta?: string;
}

const PRO_SECTION_CATALOG: ProSectionMeta[] = [
  // Hero (2)
  { id: 'pro-hero-split-api', label: 'Split Hero with API Status', category: 'Hero', summary: 'Headline, CTAs, and live backend health preview card.', archetype: 'hero', cta: 'Open Console' },
  { id: 'pro-hero-centered-cta', label: 'Centered Launch Hero', category: 'Hero', summary: 'Balanced centered headline, lead copy, and action pair.', archetype: 'hero', cta: 'Start Building' },

  // Navigation (2)
  { id: 'pro-nav-sticky-brand', label: 'Sticky Header with CTA', category: 'Navigation', summary: 'Brand link, nav links, and primary action button.', archetype: 'nav', cta: 'Sign In' },
  { id: 'pro-nav-storefront', label: 'Storefront Nav with Cart Pill', category: 'Navigation', summary: 'Shop header with categories, search, and cart counter.', archetype: 'nav', cta: 'Cart (0)' },

  // API & Database (2)
  { id: 'pro-table-rest-endpoints', label: 'REST Endpoints Catalog Table', category: 'API & Database', summary: 'Clean endpoint list with method tags and live fallback state.', archetype: 'table' },
  { id: 'pro-table-webhook-events', label: 'Signed Webhook Delivery Log', category: 'API & Database', summary: 'Event types, retry schedule, and HMAC verification.', archetype: 'table' },

  // 3D & Motion (2)
  { id: 'pro-media-depth-cards', label: 'Perspective Feature Stage', category: '3D & Motion', summary: '3D scroll depth cards honoring prefers-reduced-motion.', archetype: 'grid' },
  { id: 'pro-media-glass-dock', label: 'Liquid Glass Floating Dock', category: '3D & Motion', summary: 'Optical glass action dock over dark backdrop.', archetype: 'grid' },

  // SaaS & Dashboard (2)
  { id: 'pro-dash-kpi-overview', label: 'SaaS KPI Summary Grid', category: 'SaaS & Dashboard', summary: 'Four live metric cards with stable tabular alignment.', archetype: 'dash' },
  { id: 'pro-dash-usage-billing', label: 'Usage & Quota Overview', category: 'SaaS & Dashboard', summary: 'API requests, storage quota, and billing cycle bar.', archetype: 'dash' },

  // Auth & Account (2)
  { id: 'pro-auth-login-split', label: 'Sign-In with Passkey & Email', category: 'Auth & Account', summary: 'Clean login form paired with device passkey option.', archetype: 'auth', cta: 'Sign In' },
  { id: 'pro-auth-mfa-challenge', label: '6-Digit MFA Verification Box', category: 'Auth & Account', summary: 'One-time code form with resend cooldown.', archetype: 'auth', cta: 'Verify Code' },

  // Payments & Members (2)
  { id: 'pro-price-three-tier', label: 'Three-Tier Membership Pricing', category: 'Payments & Members', summary: 'Starter, Team, and Enterprise plan comparison grid.', archetype: 'price' },
  { id: 'pro-price-annual-toggle', label: 'Monthly / Annual Toggle Pricing', category: 'Payments & Members', summary: 'Interactive billing cadence switcher with savings note.', archetype: 'price' },

  // Commerce & Shop (2)
  { id: 'pro-shop-catalog-grid', label: 'Filterable Product Catalog Grid', category: 'Commerce & Shop', summary: 'Category pills, search bar, and resilient product cards.', archetype: 'shop' },
  { id: 'pro-shop-cart-page', label: 'Full Cart & Order Summary', category: 'Commerce & Shop', summary: 'Line items, promo bar, tax/shipping calculation, checkout CTA.', archetype: 'shop' },

  // Social & Community (2)
  { id: 'pro-soc-forum-threads', label: 'Community Forum Thread List', category: 'Social & Community', summary: 'Categorized discussion threads with reply counts.', archetype: 'table' },
  { id: 'pro-soc-feed-stream', label: 'Member Updates Stream', category: 'Social & Community', summary: 'Post composer above clean plain-text feed items.', archetype: 'grid' },

  // Platforms & Apps (2)
  { id: 'pro-grid-registrar-home', label: 'Domain Search & TLD Matrix', category: 'Platforms & Apps', summary: 'Domain lookup bar and pricing table for .com/.io/.dev/.org.', archetype: 'form' },
  { id: 'pro-docs-wattpad-shelf', label: 'Book Library & Chapter Index', category: 'Platforms & Apps', summary: 'Serialized story cards with reading bookmark status.', archetype: 'docs' },

  // AI & LLM (2)
  { id: 'pro-grid-ai-assistant', label: 'BYOK AI Chat Workspace', category: 'AI & LLM', summary: 'Personal-key chat panel with offline FAQ fallback.', archetype: 'grid' },
  { id: 'pro-docs-ai-rag-hub', label: 'Docs Q&A Search Console', category: 'AI & LLM', summary: 'Query docs endpoint cleanly with matching excerpts.', archetype: 'docs' },

  // Builder Kit (2)
  { id: 'pro-grid-builder-themes', label: 'User Theme Customizer Stage', category: 'Builder Kit', summary: 'Palette switcher and typography scale preview.', archetype: 'grid' },
  { id: 'pro-form-builder-seo', label: 'SEO Meta & Open Graph Editor', category: 'Builder Kit', summary: 'Title, description, canonical URL, and search preview.', archetype: 'form' },

  // Docs & Knowledge (2)
  { id: 'pro-docs-quickstart-steps', label: 'Step-by-Step Quickstart Guide', category: 'Docs & Knowledge', summary: 'Numbered onboarding steps with CLI snippets.', archetype: 'docs' },
  { id: 'pro-docs-api-sidebar', label: 'Two-Column API Reference', category: 'Docs & Knowledge', summary: 'Sidebar endpoints alongside request/response examples.', archetype: 'docs' },

  // Portfolio & Agency (2)
  { id: 'pro-media-case-studies', label: 'Selected Project Grid', category: 'Portfolio & Agency', summary: 'Case study cards with fallback visuals and scope tags.', archetype: 'media' },
  { id: 'pro-form-project-brief', label: 'Project Scope Intake Form', category: 'Portfolio & Agency', summary: 'Budget range, timeline, and contact email fields.', archetype: 'form' },

  // Admin & CMS (2)
  { id: 'pro-table-cms-articles', label: 'CMS Articles Management Table', category: 'Admin & CMS', summary: 'Draft/Published articles list with edit triggers.', archetype: 'table' },
  { id: 'pro-table-cms-redirects', label: '301 / 302 Redirect Rules Table', category: 'Admin & CMS', summary: 'Manage Cloudflare _redirects paths safely.', archetype: 'table' },

  // Backend & DevOps (2)
  { id: 'pro-dash-cf-workers', label: 'Cloudflare Workers Deploy Stage', category: 'Backend & DevOps', summary: 'KV, D1, R2 bindings and wrangler.jsonc summary.', archetype: 'dash' },
  { id: 'pro-dash-security-posture', label: 'Security Headers & CSP Report', category: 'Backend & DevOps', summary: 'Inspect HSTS, CSP, XFO, and nosniff compliance.', archetype: 'dash' },

  // Math & Data (2)
  { id: 'pro-form-roi-calculator', label: 'ROI & Savings Estimator', category: 'Math & Data', summary: 'Zero-eval safe numeric calculation inputs and output.', archetype: 'form' },
  { id: 'pro-form-fx-converter', label: 'Multi-Currency FX Estimator', category: 'Math & Data', summary: 'Convert base amounts across USD, EUR, GBP, PHP, JPY.', archetype: 'form' },

  // Media & Embeds (2)
  { id: 'pro-media-hero-video', label: 'Video Demo Stage w/ Controls', category: 'Media & Embeds', summary: 'Embedded video paired with seek & playback rate buttons.', archetype: 'media' },
  { id: 'pro-media-gallery-3col', label: 'Three-Column Visual Gallery', category: 'Media & Embeds', summary: 'Responsive gallery with inline SVG error fallbacks.', archetype: 'media' },

  // Content (2)
  { id: 'pro-docs-longform-article', label: 'Longform Editorial Column', category: 'Content', summary: 'Readable 65ch article container with section headers.', archetype: 'docs' },
  { id: 'pro-grid-faq-split', label: 'Side-by-Side FAQ & Contact Link', category: 'Content', summary: 'Key questions beside direct support CTA.', archetype: 'docs' },

  // Proof & Data (2)
  { id: 'pro-table-competitor-diff', label: 'Feature Comparison Matrix', category: 'Proof & Data', summary: 'Checkmark comparison grid across Standard & Enterprise.', archetype: 'table' },
  { id: 'pro-dash-uptime-history', label: '90-Day Incident & Uptime Log', category: 'Proof & Data', summary: 'Clean regional availability table.', archetype: 'dash' },

  // Forms & CTA (2)
  { id: 'pro-form-contact-validated', label: 'Validated Contact Form Stage', category: 'Forms & CTA', summary: 'Email, message, honeypot check, and offline queue fallback.', archetype: 'form' },
  { id: 'pro-grid-final-cta', label: 'Bottom Conversion Banner', category: 'Forms & CTA', summary: 'Direct action section ready for any footer top edge.', archetype: 'hero', cta: 'Launch Studio' },

  // Footer (2)
  { id: 'pro-foot-four-column', label: 'Four-Column Product Footer', category: 'Footer', summary: 'Brand info plus Product, Developers, Security, Company links.', archetype: 'foot' },
  { id: 'pro-foot-compact-bar', label: 'Single-Row Minimal Footer', category: 'Footer', summary: 'Copyright, Privacy, Terms, and System Status link.', archetype: 'foot' },
];

function buildProSectionNode(meta: ProSectionMeta): CanvasNode {
  const wrap = (tag: 'section' | 'header' | 'footer', children: CanvasNode[], pad = '56px 24px') =>
    el(tag, meta.label, {
      styles: { width: '100%', padding: pad, background: '#08080a', color: '#f3f4f6' },
      children: [
        el('div', 'Container', {
          styles: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' },
          children,
        }),
      ],
    });

  const headBlock = () =>
    el('div', 'Section Header', {
      styles: { display: 'flex', 'flex-direction': 'column', gap: '8px' },
      children: [
        el('h2', 'Section Heading', { text: meta.label, styles: { margin: '0', 'font-size': '28px', 'font-weight': '600', 'letter-spacing': '-0.02em', color: '#f3f4f6' } }),
        el('p', 'Section Subtitle', { text: meta.summary, styles: { margin: '0', 'font-size': '15px', color: '#9ca3af', 'max-width': '660px', 'line-height': '1.55' } }),
      ],
    });

  const btn = (label: string, primary = true) =>
    el('button', label, {
      text: label,
      attrs: { type: 'button' },
      styles: {
        padding: '10px 18px',
        background: primary ? '#2563eb' : '#14161d',
        color: '#f3f4f6',
        border: primary ? 'none' : '1px solid #323642',
        'border-radius': '6px',
        'font-size': '13.5px',
        'font-weight': '600',
        cursor: 'pointer',
      },
    });

  const card = (title: string, body: string) =>
    el('div', title, {
      styles: { padding: '18px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '8px' },
      children: [
        el('h3', 'Card Title', { text: title, styles: { margin: '0', 'font-size': '16px', 'font-weight': '600', color: '#f3f4f6' } }),
        el('p', 'Card Description', { text: body, styles: { margin: '0', 'font-size': '13.5px', color: '#9ca3af', 'line-height': '1.5' } }),
      ],
    });

  switch (meta.archetype) {
    case 'nav':
      return wrap(
        'header',
        [
          el('div', 'Nav Inner', {
            styles: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '16px', 'flex-wrap': 'wrap' },
            children: [
              el('a', 'Brand', { text: meta.label.split(' ')[0], attrs: { href: 'index.html' }, styles: { color: '#f3f4f6', 'font-weight': '600', 'font-size': '16px', 'text-decoration': 'none' } }),
              el('nav', 'Links', {
                styles: { display: 'flex', gap: '18px', 'flex-wrap': 'wrap' },
                children: ['Overview', 'Pricing', 'Docs'].map((l) =>
                  el('a', l, { text: l, attrs: { href: `#${l.toLowerCase()}` }, styles: { color: '#9ca3af', 'font-size': '13.5px', 'text-decoration': 'none' } })
                ),
              }),
              btn(meta.cta || 'Continue'),
            ],
          }),
        ],
        '16px 24px'
      );

    case 'hero':
      return wrap('section', [
        el('div', 'Hero Split', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', 'align-items': 'center' },
          children: [
            el('div', 'Hero Content', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '14px' },
              children: [
                el('h1', 'Hero Headline', { text: meta.label, styles: { margin: '0', 'font-size': '38px', 'font-weight': '600', 'letter-spacing': '-0.025em', 'line-height': '1.15', color: '#f3f4f6' } }),
                el('p', 'Hero Summary', { text: meta.summary, styles: { margin: '0', 'font-size': '15.5px', color: '#9ca3af', 'line-height': '1.6' } }),
                el('div', 'Actions', { styles: { display: 'flex', gap: '10px', 'flex-wrap': 'wrap' }, children: [btn(meta.cta || 'Get Started'), btn('View Docs', false)] }),
              ],
            }),
            el('img', 'Hero Preview Graphic', {
              attrs: { src: SAFE_SEC_IMAGE, 'data-kaalon-fallback-src': SAFE_SEC_IMAGE, alt: meta.label },
              styles: { width: '100%', height: 'auto', 'border-radius': '10px', border: '1px solid #21232b', display: 'block' },
            }),
          ],
        }),
      ]);

    case 'table':
      return wrap('section', [
        headBlock(),
        el('table', `${meta.label} Table`, {
          styles: { width: '100%', 'border-collapse': 'collapse', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', overflow: 'hidden', 'font-size': '13.5px' },
          children: [
            el('thead', 'Head', {
              children: [
                el('tr', 'Columns', {
                  children: ['Item', 'Specification', 'Status'].map((c) =>
                    el('th', c, { text: c, styles: { padding: '12px 14px', 'text-align': 'left', 'border-bottom': '1px solid #21232b', color: '#f3f4f6' } })
                  ),
                }),
              ],
            }),
            el('tbody', 'Body', {
              children: [
                el('tr', 'Row 1', {
                  children: [
                    el('td', 'Name', { text: meta.label, styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22', color: '#e5e7eb' } }),
                    el('td', 'Desc', { text: meta.summary, styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22', color: '#9ca3af' } }),
                    el('td', 'State', { text: 'Active', styles: { padding: '12px 14px', 'border-bottom': '1px solid #181a22', color: '#10b981' } }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ]);

    case 'form':
      return wrap('section', [
        headBlock(),
        el('form', `${meta.label} Form`, {
          styles: { maxWidth: '520px', display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '20px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
          children: [
            el('input', 'Email Field', { attrs: { type: 'email', placeholder: 'you@example.com', required: 'true' }, styles: { padding: '10px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
            el('input', 'Details Field', { attrs: { type: 'text', placeholder: meta.summary }, styles: { padding: '10px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
            btn(meta.cta || 'Submit'),
          ],
        }),
      ]);

    case 'auth':
      return wrap('section', [
        el('div', 'Auth Card', {
          styles: { 'max-width': '420px', margin: '0 auto', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '12px' },
          children: [
            el('h2', 'Auth Title', { text: meta.label, styles: { margin: '0', 'font-size': '22px', color: '#f3f4f6' } }),
            el('p', 'Auth Note', { text: meta.summary, styles: { margin: '0', 'font-size': '13.5px', color: '#9ca3af' } }),
            el('input', 'Email', { attrs: { type: 'email', placeholder: 'you@example.com', autocomplete: 'email', required: 'true' }, styles: { padding: '10px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
            btn(meta.cta || 'Continue'),
          ],
        }),
      ]);

    case 'dash':
      return wrap('section', [
        headBlock(),
        el('div', 'KPI Cards Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' },
          children: [
            card('Primary Metric', '99.98% operational across active edge POPs.'),
            card('Latency P95', '24 ms median verification round-trip.'),
            card('Fallback Coverage', 'Client cache & offline queue active cleanly.'),
          ],
        }),
      ]);

    case 'price':
      return wrap('section', [
        headBlock(),
        el('div', 'Pricing Cards', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' },
          children: [
            card('Starter — $19/mo', 'Up to 10 pages, SSL headers, and static .zip export.'),
            card('Team — $49/mo', 'Shared nav sync, D1 database bindings, and audit scanner.'),
            card('Enterprise — Custom', 'Self-hosted VPS, custom KDF strength, and SLA.'),
          ],
        }),
      ]);

    case 'media':
    case 'shop':
      return wrap('section', [
        headBlock(),
        el('div', 'Media Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' },
          children: [1, 2, 3].map((i) =>
            el('div', `Tile ${i}`, {
              styles: { background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', overflow: 'hidden', padding: '12px', display: 'flex', 'flex-direction': 'column', gap: '10px' },
              children: [
                el('img', `Visual ${i}`, { attrs: { src: SAFE_SEC_IMAGE, 'data-kaalon-fallback-src': SAFE_SEC_IMAGE, alt: `${meta.label} item ${i}` }, styles: { width: '100%', height: 'auto', 'border-radius': '6px', display: 'block' } }),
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
          el('div', 'Footer Row', {
            styles: { display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', 'flex-wrap': 'wrap', gap: '16px', 'border-top': '1px solid #181a22', 'padding-top': '20px' },
            children: [
              el('span', 'Copyright', { text: `${meta.label} — Built with Kaalon`, styles: { 'font-size': '13px', color: '#9ca3af' } }),
              el('div', 'Footer Links', {
                styles: { display: 'flex', gap: '16px' },
                children: ['Privacy', 'Terms', 'Status'].map((l) =>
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
        el('div', 'Content Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
          children: [
            card('Configuration', meta.summary),
            card('Error Handling', 'Includes safe defaults and graceful fallback messaging.'),
            card('Customization', 'All spacing, colors, and logic bindings stay editable.'),
          ],
        }),
      ]);
  }
}

export const PRO_SECTION_DEFINITIONS: SectionDefinition[] = PRO_SECTION_CATALOG.map((meta) => ({
  id: meta.id,
  label: meta.label,
  category: meta.category,
  summary: meta.summary,
  createNode: () => buildProSectionNode(meta),
}));
