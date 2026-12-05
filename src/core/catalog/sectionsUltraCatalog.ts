import { createNodeId } from '../id';
import type { CanvasNode, SectionCategory, SectionDefinition } from '../types';
import { ULTRA_BLOCK_DEFINITIONS } from './elementsUltraCatalog';

type UltraSectionLayout =
  | 'split-workbench'
  | 'three-col-grid'
  | 'two-col-detail'
  | 'matrix-compare'
  | 'motion-showcase'
  | 'commerce-store'
  | 'crm-pipeline'
  | 'domain-console'
  | 'minimal-hero'
  | 'editorial-band'
  | 'auth-portal'
  | 'footer-clean';

interface UltraSecSpec {
  id: string;
  label: string;
  category: SectionCategory;
  summary: string;
  layout: UltraSectionLayout;
  childIds?: string[];
  accentTag?: string;
}

const uSecEl = (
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

const pickElement = (id: string): CanvasNode => {
  const found = ULTRA_BLOCK_DEFINITIONS.find((b) => b.id === id);
  return found ? found.createNode() : ULTRA_BLOCK_DEFINITIONS[0].createNode();
};

const wrapUltraSection = (label: string, summary: string, bodyNodes: CanvasNode[], tagName = 'section'): CanvasNode =>
  uSecEl(tagName, label, {
    attrs: { 'data-kaalon-theme-aware': 'true' },
    styles: {
      width: '100%',
      padding: '52px 24px',
      background: 'var(--kaalon-bg, #08080a)',
      color: 'var(--kaalon-ink, #f3f4f6)',
      'border-bottom': '1px solid var(--kaalon-border, #21232b)',
    },
    children: [
      uSecEl('div', 'Container', {
        styles: { 'max-width': '1160px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '22px' },
        children: [
          uSecEl('div', 'Section Header', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '6px' },
            children: [
              uSecEl('h2', 'Section Title', {
                text: label,
                styles: { margin: '0', 'font-size': '26px', 'font-weight': '600', 'letter-spacing': '-0.02em', color: 'var(--kaalon-ink, #f3f4f6)' },
              }),
              uSecEl('p', 'Section Summary', {
                text: summary,
                styles: { margin: '0', 'font-size': '14px', color: 'var(--kaalon-muted, #9ca3af)', 'max-width': '680px', 'line-height': '1.5' },
              }),
            ],
          }),
          ...bodyNodes,
        ],
      }),
    ],
  });

function buildUltraSectionNode(spec: UltraSecSpec): CanvasNode {
  const picks = (spec.childIds ?? []).map(pickElement);

  switch (spec.layout) {
    case 'minimal-hero':
      return uSecEl('section', spec.label, {
        attrs: { 'data-kaalon-theme-aware': 'true', 'data-kaalon-scroll-anim': 'fade-up' },
        styles: {
          width: '100%',
          padding: '76px 24px',
          background: 'var(--kaalon-bg, #08080a)',
          color: 'var(--kaalon-ink, #f3f4f6)',
          'border-bottom': '1px solid var(--kaalon-border, #21232b)',
        },
        children: [
          uSecEl('div', 'Hero Container', {
            styles: { 'max-width': '920px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' },
            children: [
              uSecEl('h1', 'Hero Headline', {
                text: spec.label,
                styles: { margin: '0', 'font-size': 'clamp(32px, 4.4vw, 52px)', 'font-weight': '700', 'letter-spacing': '-0.03em', 'line-height': '1.1', color: 'var(--kaalon-ink, #f3f4f6)' },
              }),
              uSecEl('p', 'Hero Lead Copy', {
                text: spec.summary,
                styles: { margin: '0', 'font-size': '17px', 'line-height': '1.6', color: 'var(--kaalon-muted, #9ca3af)', 'max-width': '660px' },
              }),
              uSecEl('div', 'Hero Actions', {
                styles: { display: 'flex', gap: '12px', 'flex-wrap': 'wrap', 'margin-top': '8px' },
                children: [
                  uSecEl('a', 'Primary Action', {
                    text: 'Get Started',
                    attrs: { href: 'index.html' },
                    styles: { padding: '11px 22px', background: 'var(--kaalon-accent, #2563eb)', color: 'var(--kaalon-accent-ink, #ffffff)', 'text-decoration': 'none', 'border-radius': 'var(--kaalon-radius, 8px)', 'font-weight': '600', 'font-size': '14px' },
                  }),
                  uSecEl('a', 'Secondary Action', {
                    text: 'View Documentation',
                    attrs: { href: 'index.html' },
                    styles: { padding: '11px 20px', background: 'transparent', color: 'var(--kaalon-ink, #f3f4f6)', border: '1px solid var(--kaalon-border, #21232b)', 'text-decoration': 'none', 'border-radius': 'var(--kaalon-radius, 8px)', 'font-weight': '500', 'font-size': '14px' },
                  }),
                ],
              }),
              ...picks,
            ],
          }),
        ],
      });

    case 'footer-clean':
      return uSecEl('footer', spec.label, {
        attrs: { 'data-kaalon-theme-aware': 'true' },
        styles: {
          width: '100%',
          padding: '32px 24px',
          background: 'var(--kaalon-surface, #0d0e12)',
          color: 'var(--kaalon-muted, #9ca3af)',
          'border-top': '1px solid var(--kaalon-border, #21232b)',
        },
        children: [
          uSecEl('div', 'Footer Inner', {
            styles: { 'max-width': '1160px', margin: '0 auto', display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', 'flex-wrap': 'wrap', gap: '16px' },
            children: [
              uSecEl('span', 'Footer Brand Note', { text: `${spec.label} — ${spec.summary}`, styles: { 'font-size': '13px', color: 'var(--kaalon-muted, #9ca3af)' } }),
              uSecEl('div', 'Footer Links', {
                styles: { display: 'flex', gap: '18px', 'font-size': '13px' },
                children: ['Overview', 'Documentation', 'Security', 'Status'].map((lk) =>
                  uSecEl('a', lk, { text: lk, attrs: { href: 'index.html' }, styles: { color: 'var(--kaalon-ink, #f3f4f6)', 'text-decoration': 'none' } })
                ),
              }),
            ],
          }),
        ],
      });

    case 'split-workbench':
    case 'crm-pipeline':
    case 'domain-console':
      return wrapUltraSection(spec.label, spec.summary, [
        uSecEl('div', 'Workspace Split', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', 'align-items': 'start' },
          children: picks.length > 0 ? picks : [pickElement('u-crm-k-kpi-mrr'), pickElement('u-crm-d-deal-qualified')],
        }),
      ]);

    case 'motion-showcase':
      return wrapUltraSection(spec.label, spec.summary, [
        uSecEl('div', 'Motion Showcase Track', {
          attrs: { 'data-stagger': 'true', 'data-kaalon-scroll-anim': 'fade-up' },
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
          children: picks.length > 0 ? picks : [pickElement('u-mot-r-fade-up'), pickElement('u-mot-c-cnt-uptime'), pickElement('u-mot-p-prog-scroll')],
        }),
      ]);

    case 'matrix-compare':
    case 'commerce-store':
    case 'two-col-detail':
    case 'auth-portal':
    case 'editorial-band':
    case 'three-col-grid':
    default:
      return wrapUltraSection(spec.label, spec.summary, [
        uSecEl('div', 'Structured Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' },
          children: picks.length > 0 ? picks : [pickElement('u-pub-e-minimal-callout'), pickElement('u-lay-m-bento-3col')],
        }),
      ]);
  }
}

const SECTION_FAMILIES: {
  prefix: string;
  category: SectionCategory;
  layout: UltraSectionLayout;
  defaultChildren: string[];
  entries: [string, string, string?][];
}[] = [
  {
    prefix: 'u-sec-crm',
    category: 'CRM & Pipelines',
    layout: 'crm-pipeline',
    defaultChildren: ['u-crm-k-kpi-mrr', 'u-crm-k-kpi-pipeline', 'u-crm-d-deal-qualified', 'u-crm-a-act-call', 'u-crm-f-form-lead-capture'],
    entries: [
      ['Sales Pipeline Kanban Overview', 'Multi-stage Kanban opportunity columns with weighted pipeline totals.'],
      ['Executive Revenue KPI Strip', 'MRR, ARR, Win Rate, and Net Dollar Retention cards in responsive grid.'],
      ['Lead Intake & Qualification Desk', 'Inbound work email intake paired with lead scoring and territory assignment.'],
      ['Account Health & Renewal Monitor', 'Track at-risk accounts, SLA timers, and 60-day renewal tasks.'],
      ['Support Desk Queue & CSAT Split', 'Priority P1 tickets beside live CSAT rating and escalation composer.'],
    ],
  },
  {
    prefix: 'u-sec-dns',
    category: 'Domains & DNS',
    layout: 'domain-console',
    defaultChildren: ['u-dns-s-lookup-single', 'u-dns-r-rec-a', 'u-dns-r-rec-cname', 'u-dns-b-ssl-tls13', 'u-dns-b-ssl-dnssec'],
    entries: [
      ['Domain Availability & Registrar Desk', 'Search available TLDs, compare annual renewals, and reserve domains cleanly.'],
      ['Full DNS Zone Record Editor', 'Manage A, AAAA, CNAME, MX, TXT, SRV, and CAA records with validation.'],
      ['Email Authentication Studio (SPF/DKIM/DMARC)', 'Inspect mail DNS posture and publish DMARC quarantine TXT rules.'],
      ['SSL/TLS Certificate & HSTS Console', 'Monitor certificate expiration windows, CAA issuers, and HTTP/3 status.'],
      ['TLD Pricing & Multi-Year Matrix', 'Transparent registration, renewal, and transfer fee comparison grid.'],
    ],
  },
  {
    prefix: 'u-sec-fin',
    category: 'Finance & Currency',
    layout: 'commerce-store',
    defaultChildren: ['u-fin-shop-sku-chair', 'u-fin-fx-fx-usd-eur', 'u-fin-coin-coin-wallet', 'u-fin-inv-inv-subtotal', 'u-x-frm-coupon-bar'],
    entries: [
      ['Full Storefront Catalog & Quick Add', 'Product cards paired with SKU stock badges, variant chips, and cart totals.'],
      ['Multi-Currency Storefront Switcher', 'Convert catalog prices dynamically across USD, EUR, GBP, JPY, and PHP.'],
      ['Coins & Virtual Credits Wallet Hub', 'Credit/debit platform coins, view ledger history, and redeem packs.'],
      ['Escrow Milestone Payout Workbench', 'Hold buyer deposits in escrow and track step-by-step release payouts.'],
      ['Itemized Invoice & Receipt Builder', 'Clean printable line-item invoice with discount and payment status lines.'],
    ],
  },
  {
    prefix: 'u-sec-mot',
    category: 'Motion & Scroll',
    layout: 'motion-showcase',
    defaultChildren: ['u-mot-r-fade-up', 'u-mot-r-slide-left', 'u-mot-c-cnt-uptime', 'u-mot-p-prog-scroll', 'u-mot-m-marq-stack'],
    entries: [
      ['Scroll-Reveal Staggered Feature Grid', 'Three cards revealing sequentially via IntersectionObserver cleanly.'],
      ['Parallax Split Narrative Showcase', 'Sticky product commentary beside smooth scroll-offset visual cards.'],
      ['Kinetic Counter & Milestone Band', 'Animated tabular numbers counting up once scrolled into viewport.'],
      ['Sticky Reading Progress & Chapter Bar', 'Scroll-driven progress bar tracking position across long essays.'],
      ['Before/After Interactive Comparison Band', 'Draggable range scrubber comparing light vs dark theme optics.'],
    ],
  },
  {
    prefix: 'u-sec-mat',
    category: 'Matrices & Grids',
    layout: 'matrix-compare',
    defaultChildren: ['u-mat-g-mat-pricing', 'u-mat-r-rbac-pages', 'u-mat-h-heat-jan'],
    entries: [
      ['Plan Feature Comparison Matrix Section', 'Clear side-by-side plan matrix with Diff-Only highlight toggle.'],
      ['RBAC Workspace Permissions Matrix', 'Interactive Read/Write/Admin capability grid across roles.'],
      ['Retention Cohort Percentage Heatmap', 'Monthly cohort retention matrix using accessible tonal badges.'],
      ['Security Controls & Compliance Matrix', 'Compare CSP, HSTS, AES-GCM, and audit trails across tiers.'],
    ],
  },
  {
    prefix: 'u-sec-auth',
    category: 'Auth & Account',
    layout: 'auth-portal',
    defaultChildren: ['u-sec-btn-passkey', 'u-sec-btn-sso-saml', 'u-sec-row-key-prod', 'u-sec-chip-scope-csrf'],
    entries: [
      ['Passkey & Passwordless Portal', 'WebAuthn passkey sign-in paired with magic email login link form.'],
      ['Two-Factor TOTP Enrollment Flow', 'Manual TOTP setup key, 6-digit verify row, and backup recovery codes.'],
      ['API Keys & Token Rotation Manager', 'Issue scoped kl_live tokens, mask values, and rotate expirations cleanly.'],
      ['Granular Privacy & Consent Manager', 'Essential/analytics preference checkboxes with local preference export.'],
    ],
  },
  {
    prefix: 'u-sec-hero',
    category: 'Hero',
    layout: 'minimal-hero',
    defaultChildren: ['u-mot-c-cnt-uptime', 'u-mot-c-cnt-latency'],
    entries: [
      ['Architectural Monochrome Hero', 'Crisp large-type headline with balanced 660px subtitle and dual hairline actions.'],
      ['Split Editorial Publication Hero', 'Headline and writing CTA framed cleanly over white or obsidian canvas.'],
      ['Commerce Collection Launch Hero', 'Seasonal product line headline with direct catalog jump button.'],
      ['Serialized Fiction Shelf Hero', 'Curated serialized reading welcome directing visitors to active chapters.'],
    ],
  },
  {
    prefix: 'u-sec-ed',
    category: 'Social & Community',
    layout: 'editorial-band',
    defaultChildren: ['u-pub-e-essay-lead', 'u-pub-e-forum-pin', 'u-pub-e-book-shelf-card', 'u-pub-e-reading-note'],
    entries: [
      ['Minimalist Staff Picks Grid', 'Three curated essay summaries paired with publication metadata and read times.'],
      ['Topic Directory & Follow Band', 'Categorized topic pills allowing instant feed filtering across pages.'],
      ['Solved Community Q&A Strip', 'Verified technical forum answers ranked cleanly by upvotes.'],
      ['Serialized Chapter Release Tracker', 'Newly updated fiction installments with Ongoing/Completed indicators.'],
    ],
  },
  {
    prefix: 'u-sec-db',
    category: 'API & Database',
    layout: 'two-col-detail',
    defaultChildren: ['u-api-w-stories-feed', 'u-api-w-crm-deals', 'u-code-b-sqlite-schema', 'u-code-b-nginx-vhost'],
    entries: [
      ['Connected Local-First Sync Showcase', 'IndexedDB offline cache paired cleanly with outbox flush queue status.'],
      ['Edge SQL & Worker Query Console', 'Inspect live REST/SQL query bindings with fallback preview handling.'],
      ['GraphQL & WebSocket Live Feed Grid', 'Combine typed GraphQL queries with live WebSocket stream chips.'],
      ['CMS Seeded Collections Directory', 'List stories, forum threads, books, and catalog JSON feeds cleanly.'],
    ],
  },
  {
    prefix: 'u-sec-saas',
    category: 'SaaS & Dashboard',
    layout: 'split-workbench',
    defaultChildren: ['u-crm-k-kpi-mrr', 'u-crm-k-kpi-csat', 'u-crm-a-act-call', 'u-mat-g-mat-quota'],
    entries: [
      ['Minimalist Analytics Command Overview', 'Clean 4-KPI summary grid above recent audit events and quota bars.'],
      ['Engineering Release Pipeline Board', 'Track staging, canary, and production releases with rollback controls.'],
      ['Team Seats & Workspace Governance', 'Manage member invitations, RBAC scopes, and billing proration.'],
      ['Audit Trail & Compliance Export Desk', 'Filterable timestamped activity log with CSV & JSON export buttons.'],
    ],
  },
  {
    prefix: 'u-sec-foot',
    category: 'Footer',
    layout: 'footer-clean',
    defaultChildren: [],
    entries: [
      ['Minimal Single-Row Editorial Footer', 'Concise copyright and 4 clean navigation links on balanced baseline.'],
      ['Architectural Hairline SaaS Footer', '1px top border rule framing product, docs, security, and status links.'],
      ['Commerce Storefront Guarantee Footer', 'Includes transparent refund window, shipping FAQ, and order lookup links.'],
    ],
  },
];

// Curated high-utility specialty layouts complementing the core families
const INDUSTRY_SPECIALS: [string, string, SectionCategory, string][] = [
  ['podcast-show', 'Podcast Season & Episode Index', 'Media & Embeds', 'Playable audio episode rows paired with full readable transcripts.'],
  ['real-estate', 'Architectural Property Listing Grid', 'Platforms & Apps', 'Filterable floorplans, square footage tables, and private viewing form.'],
  ['research-lab', 'Academic Research Papers Archive', 'Docs & Knowledge', 'Searchable preprints, citation snippets, and open dataset links.'],
  ['event-schedule', 'Multi-Track Conference Schedule', 'Social & Community', 'Filterable Day 1 & Day 2 technical talk tracks with speaker bios.'],
  ['telemetry-bench', 'Zero-Dependency Performance Report', 'Math & Data', 'Metrics dashboard, asset weight table, and core timing breakdown.'],
  ['print-edition', 'Print-Friendly Long Essay Layout', 'Content', 'Clean @media print margins paired with readable long-form typography.'],
];

function buildUltraSectionDefinitions(): SectionDefinition[] {
  const defs: SectionDefinition[] = [];

  for (const fam of SECTION_FAMILIES) {
    fam.entries.forEach(([label, summary], idx) => {
      const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const id = `${fam.prefix}-${slug}`;
      const rotatedPicks =
        fam.defaultChildren.length > 0
          ? fam.defaultChildren.map((_, k) => fam.defaultChildren[(k + idx) % fam.defaultChildren.length])
          : [];
      const spec: UltraSecSpec = {
        id,
        label,
        category: fam.category,
        summary,
        layout: fam.layout,
        childIds: rotatedPicks,
      };
      defs.push({
        id,
        label,
        category: fam.category,
        summary,
        createNode: () => buildUltraSectionNode(spec),
      });
    });
  }

  const curatedMinimalistGroups: {
    prefix: string;
    category: SectionCategory;
    layout: UltraSectionLayout;
    picks: string[];
    titles: [string, string][];
  }[] = [
    {
      prefix: 'u-sec-min',
      category: 'Content',
      layout: 'two-col-detail',
      picks: ['u-lay-m-prose-680', 'u-pub-e-essay-pullquote'],
      titles: [
        ['Long-Form Reading Column & TOC', '680px serif prose paired cleanly with a sticky table of contents.'],
        ['Two-Column Architectural Spec Split', 'Pairs structured specifications left with a concise engineering rationale right.'],
        ['Clean Two-Column FAQ Pair', 'Focused questions balanced evenly across two columns.'],
      ],
    },
    {
      prefix: 'u-sec-min-w',
      category: 'Builder Kit',
      layout: 'split-workbench',
      picks: ['u-x-bldr-pal-swatch', 'u-x-bldr-chrome-sb-demo', 'u-x-bldr-chrome-toast-demo', 'u-x-bldr-diag-clean-pill'],
      titles: [
        ['Palette & Swatch Live Preview Strip', 'Preview global and page-specific palette tokens cleanly side by side.'],
        ['Scrollbar & UI Chrome Customizer Preview', 'Demonstrate custom thin scrollbars, modal backdrop, and toast position.'],
        ['Responsive Viewport Frame Showcase', 'Compare Desktop 1280px, Tablet 768px, and Mobile 390px containers.'],
      ],
    },
    {
      prefix: 'u-sec-min-g',
      category: 'Proof & Data',
      layout: 'three-col-grid',
      picks: ['u-mot-c-cnt-uptime', 'u-mot-c-cnt-latency', 'u-mot-c-cnt-score'],
      titles: [
        ['3-Metric Architectural Proof Row', 'Clean tabular numbers showing uptime, latency, and test coverage.'],
        ['Three-Pillar System Guarantees', 'Security, local performance, and open export standards summarized plainly.'],
      ],
    },
    {
      prefix: 'u-sec-min-f',
      category: 'Forms & CTA',
      layout: 'two-col-detail',
      picks: ['u-x-frm-newsletter-inline', 'u-x-frm-waitlist-signup'],
      titles: [
        ['Concise Call-to-Action Footer Band', 'Direct single-sentence prompt paired cleanly with work email input.'],
        ['Technical Consultation Request Strip', 'Gather project URL and preferred architecture review window cleanly.'],
      ],
    },
  ];

  for (const mv of curatedMinimalistGroups) {
    mv.titles.forEach(([label, summary], i) => {
      const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const id = `${mv.prefix}-${slug}-${i + 1}`;
      defs.push({
        id,
        label,
        category: mv.category,
        summary,
        createNode: () =>
          buildUltraSectionNode({
            id,
            label,
            category: mv.category,
            summary,
            layout: mv.layout,
            childIds: mv.picks,
          }),
      });
    });
  }

  for (const [slug, label, category, summary] of INDUSTRY_SPECIALS) {
    const id = `u-sec-ind-${slug}`;
    defs.push({
      id,
      label,
      category,
      summary,
      createNode: () =>
        buildUltraSectionNode({
          id,
          label,
          category,
          summary,
          layout: 'two-col-detail',
          childIds: ['u-pub-e-minimal-callout', 'u-x-frm-newsletter-inline'],
        }),
    });
  }

  return defs;
}

export const ULTRA_SECTION_DEFINITIONS: SectionDefinition[] = buildUltraSectionDefinitions();
