import { createNodeId } from './blocks';
import { defaultCrmInfraConfig } from './crmInfra';
import { createKaalonLandingProject } from './kaalonLandingProject';
import type { CanvasNode, KaalonPage, KaalonProject, LogicStack } from './types';

export interface CertifiedTemplateMeta {
  id: string;
  name: string;
  category: string;
  summary: string;
  pagesCount: number;
  accent: string;
  logoSvg: string;
  build: () => KaalonProject;
}

const NORTHSTAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><polygon points="32,6 40,24 58,32 40,40 32,58 24,40 6,32 24,24" fill="#3b82f6"/><circle cx="32" cy="32" r="6" fill="#f8fafc"/></svg>`;
const KESTREL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><path d="M12 16L36 10L52 28L30 34Z" fill="#10b981"/><path d="M12 36L40 30L50 52L22 52Z" fill="#e2e8f0"/></svg>`;
const SOLSTICE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><circle cx="32" cy="28" r="16" fill="#f59e0b"/><rect x="10" y="46" width="44" height="6" rx="3" fill="#f3f4f6"/></svg>`;

function makeNav(
  brand: string,
  logoSvg: string,
  links: { label: string; href: string }[],
  ctaLabel: string,
  ctaHref: string,
  accent: string
): CanvasNode {
  return {
    id: createNodeId('nav'),
    tag: 'header',
    label: `${brand} Navbar`,
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        background: '#0b0c10',
        'border-bottom': '1px solid #181a22',
      },
    },
    children: [
      {
        id: createNodeId('navin'),
        tag: 'div',
        label: 'Navbar Inner',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'space-between',
            gap: '16px',
            'flex-wrap': 'wrap',
          },
        },
        children: [
          {
            id: createNodeId('brand'),
            tag: 'a',
            label: brand,
            attrs: { href: 'index.html' },
            styles: {
              desktop: {
                display: 'inline-flex',
                'align-items': 'center',
                gap: '10px',
                'text-decoration': 'none',
                color: '#f3f4f6',
                'font-weight': '600',
                'font-size': '16px',
              },
            },
            children: [
              {
                id: createNodeId('logo'),
                tag: 'div',
                label: 'Custom Logo',
                attrs: { 'data-kaalon-custom-code': 'true' },
                customCode: { html: logoSvg, css: '', js: '' },
                styles: { desktop: { display: 'inline-flex', width: '28px', height: '28px' } },
                children: [],
              },
              { id: createNodeId('btxt'), tag: 'span', label: 'Brand Text', text: brand, attrs: {}, styles: { desktop: {} }, children: [] },
            ],
          },
          {
            id: createNodeId('links'),
            tag: 'nav',
            label: 'Navigation Links',
            attrs: {},
            styles: { desktop: { display: 'flex', 'align-items': 'center', gap: '20px' } },
            children: links.map((l) => ({
              id: createNodeId('link'),
              tag: 'a',
              label: l.label,
              text: l.label,
              attrs: { href: l.href },
              styles: {
                desktop: {
                  color: '#9ca3af',
                  'font-size': '14px',
                  'text-decoration': 'none',
                  transition: 'color 150ms ease',
                },
              },
              children: [],
            })),
          },
          {
            id: createNodeId('cta'),
            tag: 'a',
            label: ctaLabel,
            text: ctaLabel,
            attrs: { href: ctaHref, 'data-kaalon-tpl-btn': 'true' },
            styles: {
              desktop: {
                display: 'inline-flex',
                'align-items': 'center',
                height: '38px',
                padding: '0 16px',
                background: accent,
                color: '#ffffff',
                'border-radius': '6px',
                'font-size': '13px',
                'font-weight': '600',
                'text-decoration': 'none',
                transition: 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 160ms ease',
              },
            },
            children: [],
          },
        ],
      },
    ],
  };
}

function makeFooter(brand: string, pages: { label: string; href: string }[]): CanvasNode {
  return {
    id: createNodeId('footer'),
    tag: 'footer',
    label: `${brand} Footer`,
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        'border-top': '1px solid #181a22',
        background: '#0b0c10',
        padding: '32px 24px',
        'margin-top': 'auto',
      },
    },
    children: [
      {
        id: createNodeId('fin'),
        tag: 'div',
        label: 'Footer Row',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'space-between',
            'flex-wrap': 'wrap',
            gap: '16px',
          },
        },
        children: [
          { id: createNodeId('fcp'), tag: 'p', label: 'Copyright', text: `${brand} (Built with Kaalon)`, attrs: {}, styles: { desktop: { margin: '0', 'font-size': '13px', color: '#9ca3af' } }, children: [] },
          {
            id: createNodeId('flk'),
            tag: 'nav',
            label: 'Footer Links',
            attrs: {},
            styles: { desktop: { display: 'flex', gap: '18px' } },
            children: pages.map((p) => ({
              id: createNodeId('fa'),
              tag: 'a',
              label: p.label,
              text: p.label,
              attrs: { href: p.href },
              styles: { desktop: { 'font-size': '13px', color: '#9ca3af', 'text-decoration': 'none' } },
              children: [],
            })),
          },
        ],
      },
    ],
  };
}

function makeCardBlock(title: string, desc: string, accent = '#21232b', iconSvg?: string): CanvasNode {
  const children: CanvasNode[] = [];
  if (iconSvg) {
    children.push({
      id: createNodeId('ico'),
      tag: 'div',
      label: `${title} Icon`,
      attrs: { 'data-kaalon-custom-code': 'true' },
      customCode: { html: iconSvg, css: '', js: '' },
      styles: { desktop: { width: '28px', height: '28px', display: 'inline-flex', 'align-items': 'center' } },
      children: [],
    });
  }
  children.push(
    { id: createNodeId('h3'), tag: 'h3', label: 'Heading', text: title, attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', 'font-weight': '600', color: '#f3f4f6' } }, children: [] },
    { id: createNodeId('p'), tag: 'p', label: 'Body', text: desc, attrs: {}, styles: { desktop: { margin: '0', 'font-size': '14px', 'line-height': '1.6', color: '#9ca3af' } }, children: [] }
  );
  return {
    id: createNodeId('card'),
    tag: 'div',
    label: title,
    attrs: { 'data-kaalon-tpl-card': 'true' },
    motion: { transition: 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms ease' },
    styles: {
      desktop: {
        padding: '24px',
        background: '#0d0e12',
        border: `1px solid ${accent}`,
        'border-radius': '8px',
        display: 'flex',
        'flex-direction': 'column',
        gap: '10px',
      },
    },
    children,
  };
}

const TEMPLATE_MOTION_CSS = `
[data-kaalon-tpl-card]:hover { transform: translateY(-2px); border-color: #3b82f6 !important; }
[data-kaalon-tpl-btn]:hover { transform: translateY(-1px); opacity: 0.92; }
nav a:hover { color: #f3f4f6 !important; }
@media (prefers-reduced-motion: reduce) {
  [data-kaalon-tpl-card], [data-kaalon-tpl-btn] { transition: none !important; transform: none !important; }
}
`.trim();

const BASIC_STARTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="10" y="10" width="44" height="44" rx="10" stroke="#3b82f6" stroke-width="4" fill="#0d0e12"/><rect x="20" y="20" width="24" height="8" rx="3" fill="#f8fafc"/><rect x="20" y="34" width="16" height="6" rx="3" fill="#3b82f6"/></svg>`;
const BLOG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="12" y="8" width="40" height="48" rx="6" fill="#0d0e12" stroke="#10b981" stroke-width="4"/><line x1="20" y1="22" x2="44" y2="22" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/><line x1="20" y1="32" x2="44" y2="32" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/><line x1="20" y1="42" x2="36" y2="42" stroke="#10b981" stroke-width="3" stroke-linecap="round"/></svg>`;
const FORUM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><path d="M10 14h32v22H22l-12 8V14z" fill="#3b82f6"/><path d="M24 28h30v20H42l-8 7v-7H24V28z" fill="#0d0e12" stroke="#f8fafc" stroke-width="3"/></svg>`;
const DOCS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><path d="M12 12h18c3 0 6 3 6 6v34c0-2-3-4-6-4H12V12z" fill="#0d0e12" stroke="#3b82f6" stroke-width="3"/><path d="M52 12H34c-3 0-6 3-6 6v34c0-2 3-4 6-4h18V12z" fill="#1e293b" stroke="#60a5fa" stroke-width="3"/></svg>`;
const PORTFOLIO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="8" y="16" width="48" height="36" rx="6" fill="#0d0e12" stroke="#f59e0b" stroke-width="3.5"/><circle cx="32" cy="34" r="10" stroke="#f8fafc" stroke-width="3.5"/><circle cx="48" cy="24" r="3" fill="#f59e0b"/></svg>`;

function wrapPage(id: string, name: string, filename: string, title: string, children: CanvasNode[]): KaalonPage {
  return {
    id,
    name,
    filename,
    title,
    root: {
      id: createNodeId('body'),
      tag: 'body',
      label: `${name} Body`,
      attrs: {},
      styles: {
        desktop: {
          margin: '0',
          background: '#08080a',
          color: '#f3f4f6',
          'min-height': '100vh',
          display: 'flex',
          'flex-direction': 'column',
        },
      },
      children,
    },
  };
}

function buildNorthstarCloud(): KaalonProject {
  const links = [
    { label: 'Overview', href: 'index.html' },
    { label: 'Pricing', href: 'pricing.html' },
    { label: 'Contact', href: 'contact.html' },
  ];
  const toggleBtnId = createNodeId('btn');
  const priceTextId = createNodeId('p');
  const contactFormId = createNodeId('form');

  const home = wrapPage('page-ns-home', 'Home', 'index.html', 'Northstar Cloud — Infrastructure Platform', [
    makeNav('Northstar Cloud', NORTHSTAR_SVG, links, 'Deploy Node', 'pricing.html', '#3b82f6'),
    {
      id: createNodeId('hero'),
      tag: 'section',
      label: 'Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '80px 24px', 'border-bottom': '1px solid #181a22' } },
      motion: { animation: 'kaalon-fade-in', duration: '420ms' },
      children: [
        {
          id: createNodeId('heroin'),
          tag: 'div',
          label: 'Hero Inner',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': '1.1fr 0.9fr', gap: '40px', 'align-items': 'center' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            {
              id: createNodeId('hcopy'),
              tag: 'div',
              label: 'Hero Copy',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '18px' } },
              children: [
                { id: createNodeId('h1'), tag: 'h1', label: 'Headline', text: 'Dedicated compute regions with predictable hourly billing', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '44px', 'font-weight': '700', 'line-height': '1.1', 'letter-spacing': '-0.03em' }, mobile: { 'font-size': '32px' } }, children: [] },
                { id: createNodeId('hp'), tag: 'p', label: 'Subtitle', text: 'Provision NVMe instances, private WireGuard meshes, and managed PostgreSQL clusters across 14 global zones.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '16px', color: '#9ca3af', 'line-height': '1.6' } }, children: [] },
                {
                  id: createNodeId('hact'),
                  tag: 'div',
                  label: 'Action Row',
                  attrs: {},
                  styles: { desktop: { display: 'flex', gap: '12px', 'flex-wrap': 'wrap' } },
                  children: [
                    { id: createNodeId('b1'), tag: 'a', label: 'View Plans', text: 'View Plans', attrs: { href: 'pricing.html' }, styles: { desktop: { display: 'inline-flex', 'align-items': 'center', height: '44px', padding: '0 20px', background: '#3b82f6', color: '#fff', 'border-radius': '6px', 'font-weight': '600', 'font-size': '14px', 'text-decoration': 'none' } }, children: [] },
                    { id: createNodeId('b2'), tag: 'a', label: 'Talk to Sales', text: 'Contact Engineers', attrs: { href: 'contact.html' }, styles: { desktop: { display: 'inline-flex', 'align-items': 'center', height: '44px', padding: '0 20px', background: '#14161d', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px', 'font-weight': '500', 'font-size': '14px', 'text-decoration': 'none' } }, children: [] },
                  ],
                },
              ],
            },
            makeCardBlock('Live Cluster Status', 'US-East, EU-Central, and AP-Singapore control planes operate normally. Automatic daily snapshots included on every volume.', '#3b82f6'),
          ],
        },
      ],
    },
    {
      id: createNodeId('feat'),
      tag: 'section',
      label: 'Capabilities',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px' } },
      children: [
        {
          id: createNodeId('fgrid'),
          tag: 'div',
          label: 'Feature Grid',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '20px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('NVMe Block Volumes', 'Attach and resize replicated SSD storage volumes without restarting running virtual machines.'),
            makeCardBlock('Private VPC Networking', 'Isolate internal databases and worker services over encrypted private subnet routes.'),
            makeCardBlock('Predictable Bandwidth', 'Generous pooled egress across all nodes with instant billing alerts in the dashboard.'),
          ],
        },
      ],
    },
    makeFooter('Northstar Cloud', links),
  ]);

  const pricing = wrapPage('page-ns-pricing', 'Pricing', 'pricing.html', 'Pricing — Northstar Cloud', [
    makeNav('Northstar Cloud', NORTHSTAR_SVG, links, 'Contact Us', 'contact.html', '#3b82f6'),
    {
      id: createNodeId('psec'),
      tag: 'section',
      label: 'Plans Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('pin'),
          tag: 'div',
          label: 'Pricing Container',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '24px' } },
          children: [
            { id: createNodeId('ph1'), tag: 'h1', label: 'Heading', text: 'Transparent compute pricing', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px', 'font-weight': '700' } }, children: [] },
            {
              id: createNodeId('prow'),
              tag: 'div',
              label: 'Billing Toggle Bar',
              attrs: {},
              styles: { desktop: { display: 'flex', 'align-items': 'center', gap: '14px' } },
              children: [
                { id: toggleBtnId, tag: 'button', label: 'Switch Billing Button', text: 'Switch to Annual Rate', attrs: { type: 'button' }, styles: { desktop: { height: '38px', padding: '0 14px', background: '#14161d', border: '1px solid #3b82f6', color: '#f3f4f6', 'border-radius': '6px', cursor: 'pointer', 'font-size': '13px' } }, children: [] },
                { id: priceTextId, tag: 'p', label: 'Rate Display', text: 'Monthly Rate Active ($24/mo standard node)', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '14px', color: '#9ca3af' } }, children: [] },
              ],
            },
            {
              id: createNodeId('pgrid'),
              tag: 'div',
              label: 'Pricing Grid',
              attrs: {},
              styles: { desktop: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '20px' }, mobile: { 'grid-template-columns': '1fr' } },
              children: [
                makeCardBlock('Starter — $12/mo', '2 vCPU, 4 GB RAM, 80 GB NVMe storage, 2 TB outbound transfer.'),
                makeCardBlock('Production — $24/mo', '4 vCPU, 8 GB RAM, 160 GB NVMe storage, automated daily backups.', '#3b82f6'),
                makeCardBlock('Dedicated — $64/mo', '8 Dedicated Cores, 32 GB RAM, 480 GB NVMe, SLA response guarantee.'),
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Northstar Cloud', links),
  ]);

  const contact = wrapPage('page-ns-contact', 'Contact', 'contact.html', 'Contact — Northstar Cloud', [
    makeNav('Northstar Cloud', NORTHSTAR_SVG, links, 'View Pricing', 'pricing.html', '#3b82f6'),
    {
      id: createNodeId('csec'),
      tag: 'section',
      label: 'Contact Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('cin'),
          tag: 'div',
          label: 'Contact Container',
          attrs: {},
          styles: { desktop: { 'max-width': '620px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' } },
          children: [
            { id: createNodeId('ch1'), tag: 'h1', label: 'Heading', text: 'Contact Infrastructure Support', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px', 'font-weight': '700' } }, children: [] },
            {
              id: contactFormId,
              tag: 'form',
              label: 'Support Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: createNodeId('in1'), tag: 'input', label: 'Work Email', attrs: { type: 'email', placeholder: 'you@company.com', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('ta1'), tag: 'textarea', label: 'Message', attrs: { rows: '4', placeholder: 'Describe your cluster sizing requirements...' }, styles: { desktop: { padding: '12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('sub'), tag: 'button', label: 'Send Request', text: 'Send Request', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#3b82f6', border: 'none', color: '#fff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Northstar Cloud', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Toggle Annual Pricing Display',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: toggleBtnId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-set-text', params: { targetId: priceTextId, text: 'Annual Rate Active ($19/mo standard node — 20% discount applied)' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Switched plan display to annual billing rates' } },
      ],
    },
    {
      id: createNodeId('ls'),
      name: 'Support Form Confirmation',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: contactFormId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Support request recorded. An engineer will respond shortly.' } }],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Northstar Cloud', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, pricing, contact],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': NORTHSTAR_SVG },
  };
}

function buildKestrelStudio(): KaalonProject {
  const links = [
    { label: 'Studio', href: 'index.html' },
    { label: 'Selected Work', href: 'work.html' },
    { label: 'Inquiries', href: 'contact.html' },
  ];
  const availBtnId = createNodeId('btn');
  const formId = createNodeId('form');

  const home = wrapPage('page-ks-home', 'Studio', 'index.html', 'Kestrel Studio — Product & Architecture', [
    makeNav('Kestrel Studio', KESTREL_SVG, links, 'Start Inquiry', 'contact.html', '#10b981'),
    {
      id: createNodeId('hero'),
      tag: 'section',
      label: 'Studio Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '92px 24px', 'border-bottom': '1px solid #181a22', 'text-align': 'center' } },
      children: [
        {
          id: createNodeId('hin'),
          tag: 'div',
          label: 'Hero Inner',
          attrs: {},
          styles: { desktop: { 'max-width': '780px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', 'align-items': 'center', gap: '18px' } },
          children: [
            { id: createNodeId('h1'), tag: 'h1', label: 'Headline', text: 'Digital tools and architectural software engineered with restraint', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '46px', 'font-weight': '700', 'letter-spacing': '-0.03em', 'line-height': '1.08' }, mobile: { 'font-size': '32px' } }, children: [] },
            { id: createNodeId('hp'), tag: 'p', label: 'Summary', text: 'Kestrel Studio partners with hardware makers, developer tools teams, and publishers to build fast web software.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', color: '#9ca3af', 'line-height': '1.6' } }, children: [] },
            { id: availBtnId, tag: 'button', label: 'Check Availability', text: 'Check Q1 Studio Availability', attrs: { type: 'button' }, styles: { desktop: { height: '44px', padding: '0 22px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    {
      id: createNodeId('workprev'),
      tag: 'section',
      label: 'Disciplines',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px' } },
      children: [
        {
          id: createNodeId('wgrid'),
          tag: 'div',
          label: 'Disciplines Grid',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '20px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('Design Systems', 'Tokenized typography, color architecture, and reusable web components.'),
            makeCardBlock('Web Applications', 'Zero-bloat frontend applications built on native browser primitives.'),
            makeCardBlock('Technical Documentation', 'Interactive product guides, CLI references, and changelog portals.'),
          ],
        },
      ],
    },
    makeFooter('Kestrel Studio', links),
  ]);

  const work = wrapPage('page-ks-work', 'Selected Work', 'work.html', 'Selected Work — Kestrel Studio', [
    makeNav('Kestrel Studio', KESTREL_SVG, links, 'Start Inquiry', 'contact.html', '#10b981'),
    {
      id: createNodeId('wsec'),
      tag: 'section',
      label: 'Case Studies',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('win'),
          tag: 'div',
          label: 'Case Study Container',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, 1fr)', gap: '24px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('Monolith Audio Mixer Console', 'Hardware companion desktop app with sub-millisecond MIDI mapping and high-contrast metering.', '#10b981'),
            makeCardBlock('Verge Geospatial Viewer', 'Browser map telemetry viewer handling 120k terrain vectors smoothly at 60 FPS.'),
            makeCardBlock('Atlas Scientific Notebook', 'Markdown and tabular lab publication platform built for university archives.'),
            makeCardBlock('Beacon Fleet Telemetry', 'Real-time transit route inspector and incident log with offline sync.'),
          ],
        },
      ],
    },
    makeFooter('Kestrel Studio', links),
  ]);

  const contact = wrapPage('page-ks-contact', 'Inquiries', 'contact.html', 'Inquiries — Kestrel Studio', [
    makeNav('Kestrel Studio', KESTREL_SVG, links, 'View Work', 'work.html', '#10b981'),
    {
      id: createNodeId('csec'),
      tag: 'section',
      label: 'Inquiry Form Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('cin'),
          tag: 'div',
          label: 'Inquiry Container',
          attrs: {},
          styles: { desktop: { 'max-width': '620px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '18px' } },
          children: [
            { id: createNodeId('ch1'), tag: 'h1', label: 'Heading', text: 'Start a project inquiry', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px', 'font-weight': '700' } }, children: [] },
            {
              id: formId,
              tag: 'form',
              label: 'Inquiry Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: createNodeId('i1'), tag: 'input', label: 'Name', attrs: { type: 'text', placeholder: 'Your name', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('i2'), tag: 'input', label: 'Email', attrs: { type: 'email', placeholder: 'hello@organization.org', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('sb'), tag: 'button', label: 'Submit', text: 'Send Project Brief', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Kestrel Studio', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Studio Availability Notice',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: availBtnId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Kestrel Studio has 1 engineering slot open for next quarter.' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Inquiry Form Submit',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: formId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Project brief saved. Thank you for reaching out.' } }],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Kestrel Studio', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, work, contact],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': KESTREL_SVG },
  };
}

function buildSolsticePress(): KaalonProject {
  const links = [
    { label: 'Current Issue', href: 'index.html' },
    { label: 'Archive', href: 'articles.html' },
    { label: 'Subscribe', href: 'subscribe.html' },
  ];
  const saveBtnId = createNodeId('btn');
  const subFormId = createNodeId('form');

  const home = wrapPage('page-sp-home', 'Issue Home', 'index.html', 'Solstice Press — Technical Essays', [
    makeNav('Solstice Press', SOLSTICE_SVG, links, 'Subscribe', 'subscribe.html', '#f59e0b'),
    {
      id: createNodeId('hero'),
      tag: 'section',
      label: 'Feature Issue Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '72px 24px', 'border-bottom': '1px solid #181a22' } },
      children: [
        {
          id: createNodeId('hi'),
          tag: 'div',
          label: 'Issue Container',
          attrs: {},
          styles: { desktop: { 'max-width': '820px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('h1'), tag: 'h1', label: 'Issue Title', text: 'Designing Durable Static Web Archives', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '42px', 'font-weight': '700', 'letter-spacing': '-0.025em', 'line-height': '1.12' }, mobile: { 'font-size': '30px' } }, children: [] },
            { id: createNodeId('hp'), tag: 'p', label: 'Lead Excerpt', text: 'Why self-contained HTML documents, plain CSS stylesheets, and unbundled media outlive proprietary web platforms by decades.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', color: '#9ca3af', 'line-height': '1.65' } }, children: [] },
            { id: saveBtnId, tag: 'button', label: 'Bookmark Issue', text: 'Save Issue to Reading List', attrs: { type: 'button' }, styles: { desktop: { 'align-self': 'flex-start', height: '42px', padding: '0 18px', background: '#14161d', border: '1px solid #f59e0b', color: '#f3f4f6', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    {
      id: createNodeId('essays'),
      tag: 'section',
      label: 'Recent Essays',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px' } },
      children: [
        {
          id: createNodeId('egrid'),
          tag: 'div',
          label: 'Essays Grid',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '20px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('01. Typography Without Network Fonts', 'Measuring readability using system UI metrics, balanced line lengths, and optical line heights.'),
            makeCardBlock('02. Zero-Lock-In Data Formats', 'Structuring portable ZIP bundles and encrypted JSON keys for cross-device workflows.'),
            makeCardBlock('03. Local-First Publishing', 'Serving compiled pages directly from small VPS nodes with automated TLS certificates.'),
          ],
        },
      ],
    },
    makeFooter('Solstice Press', links),
  ]);

  const articles = wrapPage('page-sp-archive', 'Archive', 'articles.html', 'Archive — Solstice Press', [
    makeNav('Solstice Press', SOLSTICE_SVG, links, 'Subscribe', 'subscribe.html', '#f59e0b'),
    {
      id: createNodeId('asec'),
      tag: 'section',
      label: 'Archive Index',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('ain'),
          tag: 'div',
          label: 'Archive List',
          attrs: {},
          styles: { desktop: { 'max-width': '840px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '14px' } },
          children: [
            { id: createNodeId('ah1'), tag: 'h1', label: 'Archive Heading', text: 'Complete Essay Index', attrs: {}, styles: { desktop: { margin: '0 0 8px', 'font-size': '32px', 'font-weight': '700' } }, children: [] },
            makeCardBlock('Issue 14 — Static Persistence on Modern Edge Servers', 'Published November 2026'),
            makeCardBlock('Issue 13 — Hardware Accelerated CSS Keyframes', 'Published October 2026'),
            makeCardBlock('Issue 12 — Readable Source Maps and Clean Code Guides', 'Published September 2026'),
          ],
        },
      ],
    },
    makeFooter('Solstice Press', links),
  ]);

  const subscribe = wrapPage('page-sp-sub', 'Subscribe', 'subscribe.html', 'Subscribe — Solstice Press', [
    makeNav('Solstice Press', SOLSTICE_SVG, links, 'Current Issue', 'index.html', '#f59e0b'),
    {
      id: createNodeId('ssec'),
      tag: 'section',
      label: 'Subscribe Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('sin'),
          tag: 'div',
          label: 'Subscribe Container',
          attrs: {},
          styles: { desktop: { 'max-width': '540px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '18px' } },
          children: [
            { id: createNodeId('sh1'), tag: 'h1', label: 'Heading', text: 'Subscribe to Quarterly Issues', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px', 'font-weight': '700' } }, children: [] },
            {
              id: subFormId,
              tag: 'form',
              label: 'Newsletter Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: createNodeId('si'), tag: 'input', label: 'Reader Email', attrs: { type: 'email', placeholder: 'reader@example.org', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('sb'), tag: 'button', label: 'Subscribe Button', text: 'Join Reading List', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#f59e0b', border: 'none', color: '#111827', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Solstice Press', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Bookmark Reading List',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: saveBtnId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-storage-save', params: { key: 'solstice_saved_issue', value: 'Issue 14' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Saved Issue 14 to your browser reading list' } },
      ],
    },
    {
      id: createNodeId('ls'),
      name: 'Newsletter Form Submit',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: subFormId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Subscribed to Solstice Press quarterly dispatches.' } }],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Solstice Press', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, articles, subscribe],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': SOLSTICE_SVG },
  };
}

const VANGUARD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><path d="M32 6L54 14V31C54 45.2 44.6 54.8 32 58C19.4 54.8 10 45.2 10 31V14L32 6Z" fill="#0d0e12" stroke="#3b82f6" stroke-width="3"/><path d="M22 24L32 44L42 24" stroke="#f3f4f6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const MERIDIAN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="12" y="20" width="40" height="34" rx="6" fill="#0d0e12" stroke="#10b981" stroke-width="3"/><path d="M22 20V16C22 10.5 26.5 6 32 6C37.5 6 42 10.5 42 16V20" stroke="#f3f4f6" stroke-width="3" stroke-linecap="round"/><path d="M23 36L32 28L41 36L32 45Z" fill="#10b981"/></svg>`;
const APERTURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><circle cx="32" cy="32" r="24" fill="#0d0e12" stroke="#f59e0b" stroke-width="3"/><circle cx="32" cy="32" r="10" stroke="#f3f4f6" stroke-width="3"/><path d="M32 8L38 24M56 32L40 38M32 56L26 40M8 32L24 26" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/></svg>`;

function buildVanguardSaas(): KaalonProject {
  const links = [
    { label: 'Overview', href: 'index.html' },
    { label: 'Team Directory', href: 'users.html' },
    { label: 'Settings', href: 'settings.html' },
    { label: 'Sign In', href: 'login.html' },
  ];
  const filterInputId = createNodeId('inp');
  const teamTableId = createNodeId('tbl');
  const settingsFormId = createNodeId('frm');
  const orgInputId = createNodeId('org');
  const loginFormId = createNodeId('frm');
  const refreshBtnId = createNodeId('btn');

  const overview = wrapPage('page-vg-home', 'Overview', 'index.html', 'Overview — Vanguard SaaS', [
    makeNav('Vanguard', VANGUARD_SVG, links, 'Sign Out', 'login.html', '#3b82f6'),
    {
      id: createNodeId('vgwrap'),
      tag: 'section',
      label: 'Dashboard Shell',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '36px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('vggrid'),
          tag: 'div',
          label: 'Shell Layout',
          attrs: {},
          styles: {
            desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': '220px 1fr', gap: '24px' },
            mobile: { 'grid-template-columns': '1fr' },
          },
          children: [
            {
              id: createNodeId('vgside'),
              tag: 'aside',
              label: 'Workspace Sidebar',
              attrs: {},
              styles: {
                desktop: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '8px', height: 'fit-content' },
              },
              children: [
                { id: createNodeId('slbl'), tag: 'span', label: 'Workspace Header', text: 'PRODUCTION ENV', attrs: {}, styles: { desktop: { 'font-size': '11px', 'font-weight': '600', color: '#9ca3af', 'letter-spacing': '0.06em', padding: '4px 8px' } }, children: [] },
                ...links.map((item, idx) => ({
                  id: createNodeId('snav'),
                  tag: 'a',
                  label: item.label,
                  text: item.label,
                  attrs: { href: item.href },
                  styles: { desktop: { padding: '9px 10px', 'border-radius': '6px', background: idx === 0 ? '#14161d' : 'transparent', color: idx === 0 ? '#f3f4f6' : '#9ca3af', 'font-size': '13px', 'text-decoration': 'none', border: idx === 0 ? '1px solid #21232b' : '1px solid transparent' } },
                  children: [],
                })),
              ],
            },
            {
              id: createNodeId('vgmain'),
              tag: 'div',
              label: 'Dashboard Content',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '20px' } },
              children: [
                {
                  id: createNodeId('vghead'),
                  tag: 'div',
                  label: 'Header Row',
                  attrs: {},
                  styles: { desktop: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', 'flex-wrap': 'wrap', gap: '12px' } },
                  children: [
                    { id: createNodeId('vh1'), tag: 'h1', label: 'Dashboard Title', text: 'Operations Console', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '26px', 'font-weight': '700' } }, children: [] },
                    { id: refreshBtnId, tag: 'button', label: 'Sync Telemetry', text: 'Sync Telemetry', attrs: { type: 'button' }, styles: { desktop: { height: '38px', padding: '0 14px', background: '#14161d', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px', 'font-size': '13px', cursor: 'pointer' } }, children: [] },
                  ],
                },
                {
                  id: createNodeId('kpis'),
                  tag: 'div',
                  label: 'Metric Cards',
                  attrs: {},
                  styles: { desktop: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '14px' }, mobile: { 'grid-template-columns': '1fr' } },
                  children: [
                    makeCardBlock('Active Sessions', '1,284 authenticated seats across 4 regions', '#3b82f6'),
                    makeCardBlock('Median Response', '42 ms p50 across gateway nodes'),
                    makeCardBlock('Open Audit Alerts', '0 critical incidents in last 24 hours'),
                  ],
                },
                makeCardBlock('Deployment Pipeline', 'Build #412 verified cleanly. Static assets and API workers are aligned on release v2.4.0.'),
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Vanguard SaaS', links),
  ]);

  const users = wrapPage('page-vg-users', 'Team Directory', 'users.html', 'Team Directory — Vanguard SaaS', [
    makeNav('Vanguard', VANGUARD_SVG, links, 'Settings', 'settings.html', '#3b82f6'),
    {
      id: createNodeId('usec'),
      tag: 'section',
      label: 'Directory Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '40px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('uin'),
          tag: 'div',
          label: 'Directory Container',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('uh1'), tag: 'h1', label: 'Team Heading', text: 'Team Access & Roles', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '28px', 'font-weight': '700' } }, children: [] },
            { id: filterInputId, tag: 'input', label: 'Filter Members', attrs: { type: 'search', placeholder: 'Filter team members by name or role...' }, styles: { desktop: { height: '42px', padding: '0 14px', background: '#0d0e12', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px', 'max-width': '360px' } }, children: [] },
            {
              id: teamTableId,
              tag: 'div',
              label: 'Member Rows',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '8px' } },
              children: [
                makeCardBlock('Hannah Park — Security Owner', 'Full audit permissions, key rotation, and environment approvals.'),
                makeCardBlock('David Morales — Infrastructure Lead', 'Worker deployments, database backups, and TLS routing.'),
                makeCardBlock('Nadia Okafor — Product Analyst', 'Read-only metrics export and scheduled weekly reporting.'),
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Vanguard SaaS', links),
  ]);

  const settings = wrapPage('page-vg-settings', 'Settings', 'settings.html', 'Settings — Vanguard SaaS', [
    makeNav('Vanguard', VANGUARD_SVG, links, 'Overview', 'index.html', '#3b82f6'),
    {
      id: createNodeId('ssec'),
      tag: 'section',
      label: 'Workspace Settings',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('sin'),
          tag: 'div',
          label: 'Settings Card',
          attrs: {},
          styles: { desktop: { 'max-width': '640px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('sh1'), tag: 'h1', label: 'Heading', text: 'Workspace Settings', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '28px', 'font-weight': '700' } }, children: [] },
            {
              id: settingsFormId,
              tag: 'form',
              label: 'Settings Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: orgInputId, tag: 'input', label: 'Organization Name', attrs: { type: 'text', value: 'Vanguard Operations', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('dom'), tag: 'input', label: 'Custom Hostname', attrs: { type: 'text', value: 'console.organization.org', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('ssave'), tag: 'button', label: 'Save Settings', text: 'Save Changes', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Vanguard SaaS', links),
  ]);

  const login = wrapPage('page-vg-login', 'Sign In', 'login.html', 'Sign In — Vanguard SaaS', [
    makeNav('Vanguard', VANGUARD_SVG, links, 'Overview', 'index.html', '#3b82f6'),
    {
      id: createNodeId('lsec'),
      tag: 'section',
      label: 'Auth Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '72px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('lin'),
          tag: 'div',
          label: 'Login Box',
          attrs: {},
          styles: { desktop: { 'max-width': '420px', margin: '0 auto', padding: '28px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('lh1'), tag: 'h1', label: 'Login Title', text: 'Sign in to Vanguard', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '24px', 'font-weight': '700' } }, children: [] },
            {
              id: loginFormId,
              tag: 'form',
              label: 'Login Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px' } },
              children: [
                { id: createNodeId('lemail'), tag: 'input', label: 'Work Email', attrs: { type: 'email', placeholder: 'name@organization.org', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('lpass'), tag: 'input', label: 'Password', attrs: { type: 'password', placeholder: 'Password (min 8 chars)', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('lbtn'), tag: 'button', label: 'Sign In', text: 'Continue to Console', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Vanguard SaaS', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Filter Team Directory',
      event: { id: createNodeId('ev'), kind: 'event-input', params: { targetId: filterInputId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-filter-list', params: { selector: `[data-kaalon-id="${teamTableId}"] > div`, queryVar: 'inputValue' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Telemetry Refresh Notice',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: refreshBtnId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Telemetry snapshot refreshed.' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Save Workspace Settings',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: settingsFormId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: orgInputId, minLen: '3' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Workspace settings saved.' } },
      ],
    },
    {
      id: createNodeId('ls'),
      name: 'Handle Workspace Login',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: loginFormId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-storage-save', params: { key: 'vg_session_token', value: 'active' } },
        { id: createNodeId('lb'), kind: 'action-navigate', params: { href: 'index.html' } },
      ],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: {
      schemaVersion: 1,
      name: 'Vanguard SaaS',
      createdAt: now,
      updatedAt: now,
      includeCodeGuides: false,
      backend: { kind: 'node-ts', framework: 'Express' },
      dependencies: { includeKaalonUi: true, cdnLinks: [], npmPackages: [], connectors: [] },
    },
    pages: [overview, users, settings, login],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': VANGUARD_SVG },
  };
}

function buildMeridianCommerce(): KaalonProject {
  const links = [
    { label: 'Catalog', href: 'index.html' },
    { label: 'Flagship Desk Lamp', href: 'product.html' },
    { label: 'Checkout', href: 'checkout.html' },
  ];
  const filterId = createNodeId('inp');
  const gridId = createNodeId('grd');
  const addLampBtnId = createNodeId('btn');
  const addTrayBtnId = createNodeId('btn');
  const addDetailBtnId = createNodeId('btn');
  const checkoutFormId = createNodeId('frm');
  const recipInputId = createNodeId('ckn');

  const catalog = wrapPage('page-mc-home', 'Catalog', 'index.html', 'Catalog — Meridian Marketplace', [
    makeNav('Meridian', MERIDIAN_SVG, links, 'Checkout', 'checkout.html', '#10b981'),
    {
      id: createNodeId('mcsec'),
      tag: 'section',
      label: 'Storefront Catalog',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('mcin'),
          tag: 'div',
          label: 'Catalog Container',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' } },
          children: [
            { id: createNodeId('mch1'), tag: 'h1', label: 'Store Heading', text: 'Studio Hardware Goods', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px', 'font-weight': '700' } }, children: [] },
            { id: filterId, tag: 'input', label: 'Search Catalog', attrs: { type: 'search', placeholder: 'Filter hardware items by name...' }, styles: { desktop: { height: '42px', padding: '0 14px', background: '#0d0e12', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px', 'max-width': '360px' } }, children: [] },
            {
              id: gridId,
              tag: 'div',
              label: 'Product Grid',
              attrs: {},
              styles: { desktop: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '18px' }, mobile: { 'grid-template-columns': '1fr' } },
              children: [
                {
                  id: createNodeId('pcard1'),
                  tag: 'div',
                  label: 'Task Lamp Card',
                  attrs: {},
                  styles: { desktop: { padding: '22px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '10px' } },
                  children: [
                    { id: createNodeId('pt1'), tag: 'h3', label: 'Item Name', text: 'Meridian Task Lamp — \$185', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', 'font-weight': '600' } }, children: [] },
                    { id: createNodeId('pd1'), tag: 'p', label: 'Item Desc', text: 'Machined aluminum arm with 97 CRI warm-neutral LED array.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '14px', color: '#9ca3af' } }, children: [] },
                    { id: addLampBtnId, tag: 'button', label: 'Add Lamp', text: 'Add to Bag', attrs: { type: 'button' }, styles: { desktop: { height: '40px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer', 'margin-top': 'auto' } }, children: [] },
                  ],
                },
                {
                  id: createNodeId('pcard2'),
                  tag: 'div',
                  label: 'Cable Tray Card',
                  attrs: {},
                  styles: { desktop: { padding: '22px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '10px' } },
                  children: [
                    { id: createNodeId('pt2'), tag: 'h3', label: 'Item Name', text: 'Steel Desk Tray — \$68', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', 'font-weight': '600' } }, children: [] },
                    { id: createNodeId('pd2'), tag: 'p', label: 'Item Desc', text: 'Powder-coated steel tray with wool liner for daily tools.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '14px', color: '#9ca3af' } }, children: [] },
                    { id: addTrayBtnId, tag: 'button', label: 'Add Tray', text: 'Add to Bag', attrs: { type: 'button' }, styles: { desktop: { height: '40px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer', 'margin-top': 'auto' } }, children: [] },
                  ],
                },
                makeCardBlock('Acoustic Felt Mat — \$54', '4mm merino wool desk mat sized for full mechanical keyboards and pointing devices.'),
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Meridian Marketplace', links),
  ]);

  const product = wrapPage('page-mc-product', 'Product Detail', 'product.html', 'Meridian Task Lamp — Meridian Marketplace', [
    makeNav('Meridian', MERIDIAN_SVG, links, 'Checkout', 'checkout.html', '#10b981'),
    {
      id: createNodeId('prsec'),
      tag: 'section',
      label: 'Product Showcase',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('prin'),
          tag: 'div',
          label: 'Product Layout',
          attrs: {},
          styles: { desktop: { 'max-width': '920px', margin: '0 auto', display: 'grid', 'grid-template-columns': '1fr 1fr', gap: '32px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('Technical Summary', 'Stepless rotary dimmer from 2700K to 5000K. Weighted cast-iron base with braided USB-C power cord.'),
            {
              id: createNodeId('prbuy'),
              tag: 'div',
              label: 'Purchase Box',
              attrs: {},
              styles: { desktop: { padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '12px' } },
              children: [
                { id: createNodeId('prh'), tag: 'h1', label: 'Product Title', text: 'Meridian Task Lamp', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '24px', 'font-weight': '700' } }, children: [] },
                { id: createNodeId('prp'), tag: 'p', label: 'Price', text: '\$185 USD — Ships within 48 hours', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '15px', color: '#10b981', 'font-weight': '600' } }, children: [] },
                { id: addDetailBtnId, tag: 'button', label: 'Add Lamp', text: 'Add to Shopping Bag', attrs: { type: 'button' }, styles: { desktop: { height: '44px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Meridian Marketplace', links),
  ]);

  const checkout = wrapPage('page-mc-checkout', 'Checkout', 'checkout.html', 'Checkout — Meridian Marketplace', [
    makeNav('Meridian', MERIDIAN_SVG, links, 'Back to Catalog', 'index.html', '#10b981'),
    {
      id: createNodeId('cksec'),
      tag: 'section',
      label: 'Checkout Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('ckin'),
          tag: 'div',
          label: 'Checkout Container',
          attrs: {},
          styles: { desktop: { 'max-width': '580px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '18px' } },
          children: [
            { id: createNodeId('ckh1'), tag: 'h1', label: 'Heading', text: 'Shipping & Order Confirmation', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '28px', 'font-weight': '700' } }, children: [] },
            {
              id: checkoutFormId,
              tag: 'form',
              label: 'Checkout Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: recipInputId, tag: 'input', label: 'Recipient Name', attrs: { type: 'text', placeholder: 'Full name', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('cka'), tag: 'input', label: 'Street Address', attrs: { type: 'text', placeholder: 'Delivery address and postal code', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('ckb'), tag: 'button', label: 'Place Order', text: 'Complete Order', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Meridian Marketplace', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Filter Store Catalog',
      event: { id: createNodeId('ev'), kind: 'event-input', params: { targetId: filterId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-filter-list', params: { selector: `[data-kaalon-id="${gridId}"] > div`, queryVar: 'inputValue' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Add Task Lamp to Cart',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: addLampBtnId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-cart-add', params: { item: 'Meridian Task Lamp', price: '185' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Add Steel Tray to Cart',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: addTrayBtnId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-cart-add', params: { item: 'Steel Desk Tray', price: '68' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Add Lamp from Detail Page',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: addDetailBtnId } },
      blocks: [{ id: createNodeId('lb'), kind: 'action-cart-add', params: { item: 'Meridian Task Lamp', price: '185' } }],
    },
    {
      id: createNodeId('ls'),
      name: 'Validate & Submit Checkout',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: checkoutFormId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: recipInputId, minLen: '2' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Order recorded in local storefront queue.' } },
      ],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: {
      schemaVersion: 1,
      name: 'Meridian Marketplace',
      createdAt: now,
      updatedAt: now,
      includeCodeGuides: false,
      backend: { kind: 'static' },
      dependencies: { includeKaalonUi: true, cdnLinks: [], npmPackages: [], connectors: [] },
    },
    pages: [catalog, product, checkout],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': MERIDIAN_SVG },
  };
}

function buildApertureShowcase(): KaalonProject {
  const links = [
    { label: 'Overview', href: 'index.html' },
    { label: 'Specifications', href: 'specs.html' },
    { label: 'Reserve Unit', href: 'order.html' },
  ];
  const finishBtnId = createNodeId('btn');
  const finishTextId = createNodeId('p');
  const reserveFormId = createNodeId('frm');
  const resNameId = createNodeId('orn');

  const overview = wrapPage('page-ap-home', 'Overview', 'index.html', 'Aperture Field Camera — Overview', [
    makeNav('Aperture', APERTURE_SVG, links, 'Reserve Unit', 'order.html', '#f59e0b'),
    {
      id: createNodeId('apsec'),
      tag: 'section',
      label: 'Hardware Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '80px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('apin'),
          tag: 'div',
          label: 'Hero Container',
          attrs: {},
          styles: { desktop: { 'max-width': '980px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' } },
          children: [
            { id: createNodeId('aph1'), tag: 'h1', label: 'Hero Title', text: 'Precision field optics milled from a single block.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '44px', 'font-weight': '700', 'line-height': '1.1', 'letter-spacing': '-0.03em' } }, children: [] },
            { id: finishTextId, tag: 'p', label: 'Finish Readout', text: 'Selected edition: Anodized Slate Aluminum (620g body)', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '17px', color: '#f59e0b', 'font-weight': '500' } }, children: [] },
            {
              id: createNodeId('aprow'),
              tag: 'div',
              label: 'Action Buttons',
              attrs: {},
              styles: { desktop: { display: 'flex', gap: '12px', 'flex-wrap': 'wrap' } },
              children: [
                { id: finishBtnId, tag: 'button', label: 'Switch Finish', text: 'Preview Titanium Finish', attrs: { type: 'button' }, styles: { desktop: { height: '44px', padding: '0 18px', background: '#14161d', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
                { id: createNodeId('apcta'), tag: 'a', label: 'Read Specs', text: 'View Technical Specs', attrs: { href: 'specs.html' }, styles: { desktop: { display: 'inline-flex', 'align-items': 'center', height: '44px', padding: '0 18px', background: '#f59e0b', color: '#111827', 'border-radius': '6px', 'font-weight': '700', 'text-decoration': 'none' } }, children: [] },
              ],
            },
            {
              id: createNodeId('apcards'),
              tag: 'div',
              label: 'Hardware Pillars',
              attrs: {},
              styles: { desktop: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '16px', 'margin-top': '24px' }, mobile: { 'grid-template-columns': '1fr' } },
              children: [
                makeCardBlock('Full-Frame Sensor', '48MP backlit CMOS with 14 stops of native dynamic range.', '#f59e0b'),
                makeCardBlock('Weather Sealed', 'Machined 6061 aluminum chassis rated to IP54 field conditions.'),
                makeCardBlock('Zero-Latency EVF', '3.69M-dot OLED finder paired with manual brass aperture detents.'),
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Aperture Optical', links),
  ]);

  const specs = wrapPage('page-ap-specs', 'Specifications', 'specs.html', 'Specifications — Aperture Optical', [
    makeNav('Aperture', APERTURE_SVG, links, 'Reserve Unit', 'order.html', '#f59e0b'),
    {
      id: createNodeId('spxsec'),
      tag: 'section',
      label: 'Spec Sheet',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('spxin'),
          tag: 'div',
          label: 'Specs Grid',
          attrs: {},
          styles: { desktop: { 'max-width': '980px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, 1fr)', gap: '18px' }, mobile: { 'grid-template-columns': '1fr' } },
          children: [
            makeCardBlock('Mount & Lens', 'M-bayonet compatible collar with mechanical rangefinder coupling.', '#f59e0b'),
            makeCardBlock('Storage & I/O', 'Dual UHS-II SD slots, 512GB internal NVMe buffer, USB-C 10Gbps.'),
            makeCardBlock('Battery & Power', 'Removable 2,400mAh Li-Ion pack rated for 680 exposures.'),
            makeCardBlock('Dimensions', '138mm x 81mm x 39mm body weight 620g without battery.'),
          ],
        },
      ],
    },
    makeFooter('Aperture Optical', links),
  ]);

  const order = wrapPage('page-ap-order', 'Reserve Unit', 'order.html', 'Reserve Unit — Aperture Optical', [
    makeNav('Aperture', APERTURE_SVG, links, 'Overview', 'index.html', '#f59e0b'),
    {
      id: createNodeId('orsec'),
      tag: 'section',
      label: 'Reservation Form',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', flex: '1' } },
      children: [
        {
          id: createNodeId('orin'),
          tag: 'div',
          label: 'Reserve Container',
          attrs: {},
          styles: { desktop: { 'max-width': '560px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('orh1'), tag: 'h1', label: 'Reserve Heading', text: 'Reserve Production Batch #04', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '28px', 'font-weight': '700' } }, children: [] },
            {
              id: reserveFormId,
              tag: 'form',
              label: 'Reservation Form',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
              children: [
                { id: resNameId, tag: 'input', label: 'Full Name', attrs: { type: 'text', placeholder: 'Your name', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('ore'), tag: 'input', label: 'Email', attrs: { type: 'email', placeholder: 'photographer@studio.org', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
                { id: createNodeId('orb'), tag: 'button', label: 'Submit Reservation', text: 'Confirm Batch Reservation', attrs: { type: 'submit' }, styles: { desktop: { height: '44px', background: '#f59e0b', border: 'none', color: '#111827', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    makeFooter('Aperture Optical', links),
  ]);

  const logicStacks: LogicStack[] = [
    {
      id: createNodeId('ls'),
      name: 'Switch Chassis Finish',
      event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: finishBtnId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-set-text', params: { targetId: finishTextId, text: 'Selected edition: Grade-5 Brushed Titanium (585g body)' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Switched hardware preview to Grade-5 Titanium.' } },
      ],
    },
    {
      id: createNodeId('ls'),
      name: 'Submit Unit Reservation',
      event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: reserveFormId } },
      blocks: [
        { id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: resNameId, minLen: '2' } },
        { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Reservation request recorded for Batch #04.' } },
      ],
    },
  ];

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Aperture Hardware Showcase', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [overview, specs, order],
    customCss: '',
    customJs: '',
    logicStacks,
    files: { 'favicon.svg': APERTURE_SVG },
  };
}

function makePageShell(id: string, name: string, filename: string, title: string, children: CanvasNode[]): KaalonPage {
  return {
    id,
    name,
    filename,
    title,
    root: {
      id: createNodeId('body'),
      tag: 'body',
      label: 'Body',
      attrs: {},
      styles: {
        desktop: {
          'min-height': '100%',
          display: 'flex',
          'flex-direction': 'column',
          background: '#08080a',
          color: '#f3f4f6',
          'font-family': 'Inter, system-ui, sans-serif',
        },
      },
      children,
    },
  };
}

function buildBasicStarter(): KaalonProject {
  const links = [
    { label: 'Home', href: 'index.html' },
    { label: 'About', href: 'about.html' },
    { label: 'Contact', href: 'contact.html' },
  ];
  const heroBtnId = createNodeId('btn');
  const heroMsgId = createNodeId('p');
  const formId = createNodeId('form');
  const nameInId = createNodeId('in');

  const home = makePageShell('page-basic-home', 'Home', 'index.html', 'Basic Starter — Clean Foundation', [
    makeNav('Starter Site', BASIC_STARTER_SVG, links, 'Contact Us', 'contact.html', '#3b82f6'),
    {
      id: createNodeId('sec'),
      tag: 'section',
      label: 'Hero Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '72px 24px 48px' } },
      children: [
        {
          id: createNodeId('wrap'),
          tag: 'div',
          label: 'Hero Container',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
          children: [
            { id: createNodeId('h1'), tag: 'h1', label: 'Headline', text: 'A clean multi-page website starter', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '44px', 'font-weight': '700', 'letter-spacing': '-0.03em' } }, children: [] },
            { id: heroMsgId, tag: 'p', label: 'Summary', text: 'Simple semantic layout ready for custom copy, brand vectors, and sections. Double-click any text on canvas to edit directly.', attrs: {}, styles: { desktop: { margin: '0', 'max-width': '640px', 'font-size': '16px', color: '#9ca3af', 'line-height': '1.6' } }, children: [] },
            {
              id: createNodeId('row'),
              tag: 'div',
              label: 'CTA Actions',
              attrs: {},
              styles: { desktop: { display: 'flex', gap: '12px', 'margin-top': '8px' } },
              children: [
                { id: heroBtnId, tag: 'button', label: 'Explore Action', text: 'Preview Greeting', attrs: { type: 'button', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', padding: '0 20px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
                { id: createNodeId('lnk'), tag: 'a', label: 'About Link', text: 'Read About Page', attrs: { href: 'about.html' }, styles: { desktop: { display: 'inline-flex', 'align-items': 'center', height: '42px', padding: '0 18px', border: '1px solid #2a2d3a', color: '#f3f4f6', 'border-radius': '6px', 'text-decoration': 'none', 'font-size': '14px' } }, children: [] },
              ],
            },
          ],
        },
      ],
    },
    {
      id: createNodeId('sec2'),
      tag: 'section',
      label: 'Key Columns',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '24px 24px 72px' } },
      children: [
        {
          id: createNodeId('grid'),
          tag: 'div',
          label: 'Cards Grid',
          attrs: {},
          styles: { desktop: { 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '18px' } },
          children: [
            makeCardBlock('Clear Structure', 'Organize pages in folders, link shared headers, and export clean HTML and CSS.', '#252834', BASIC_STARTER_SVG),
            makeCardBlock('Responsive Breakpoints', 'Inspect Desktop, Tablet, Mobile, or custom pixel viewports from one canvas.', '#252834', DOCS_SVG),
            makeCardBlock('Portable Output', 'Ship static HTML, CSS, JS, or connect server endpoints and custom domains.', '#252834', PORTFOLIO_SVG),
          ],
        },
      ],
    },
    makeFooter('Starter Site', links),
  ]);

  const about = makePageShell('page-basic-about', 'About', 'about.html', 'About — Basic Starter', [
    makeNav('Starter Site', BASIC_STARTER_SVG, links, 'Contact Us', 'contact.html', '#3b82f6'),
    {
      id: createNodeId('ab'),
      tag: 'section',
      label: 'About Content',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', 'max-width': '820px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'About Title', text: 'About This Organization', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'About Body', text: 'Use this secondary page to share background details, team members, or product milestones.', attrs: {}, styles: { desktop: { margin: '0', color: '#9ca3af', 'font-size': '16px', 'line-height': '1.65' } }, children: [] },
      ],
    },
    makeFooter('Starter Site', links),
  ]);

  const contact = makePageShell('page-basic-contact', 'Contact', 'contact.html', 'Contact — Basic Starter', [
    makeNav('Starter Site', BASIC_STARTER_SVG, links, 'Contact Us', 'contact.html', '#3b82f6'),
    {
      id: createNodeId('ct'),
      tag: 'section',
      label: 'Contact Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', 'max-width': '580px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Heading', text: 'Send a Message', attrs: {}, styles: { desktop: { margin: '0 0 16px', 'font-size': '32px' } }, children: [] },
        {
          id: formId,
          tag: 'form',
          label: 'Contact Form',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
          children: [
            { id: nameInId, tag: 'input', label: 'Name', attrs: { type: 'text', placeholder: 'Your name', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('em'), tag: 'input', label: 'Email', attrs: { type: 'email', placeholder: 'you@example.com', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('msg'), tag: 'textarea', label: 'Message', attrs: { rows: '4', placeholder: 'How can we help?' }, styles: { desktop: { padding: '10px 12px', background: '#08080a', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('sub'), tag: 'button', label: 'Send', text: 'Send Message', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Starter Site', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Basic Starter', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, about, contact],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Starter Hero Action',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: heroBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-set-text', params: { targetId: heroMsgId, text: 'Welcome to your Starter Site. Edit any text or attach an API endpoint cleanly.' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Contact Form Submission',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: formId } },
        blocks: [
          { id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: nameInId, minLen: '2' } },
          { id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Message sent successfully.' } },
        ],
      },
    ],
    files: { 'favicon.svg': BASIC_STARTER_SVG },
  };
}

function buildChronicleBlog(): KaalonProject {
  const links = [
    { label: 'Journal', href: 'index.html' },
    { label: 'Topics', href: 'blog/topics.html' },
    { label: 'Subscribe', href: 'subscribe.html' },
  ];
  const filterBtnId = createNodeId('btn');
  const postTitleId = createNodeId('h3');

  const home = makePageShell('page-blog-home', 'Journal Home', 'index.html', 'Chronicle Blog — Writing & Notes', [
    makeNav('Chronicle', BLOG_SVG, links, 'Subscribe', 'subscribe.html', '#10b981'),
    {
      id: createNodeId('bh'),
      tag: 'section',
      label: 'Blog Header',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px 32px', 'max-width': '980px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Journal Title', text: 'Engineering Notes & Field Essays', attrs: {}, styles: { desktop: { margin: '0 0 12px', 'font-size': '40px', 'font-weight': '700' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Intro', text: 'Long-form writing organized in /blog folders with clean readable typography and instant topic switching.', attrs: {}, styles: { desktop: { margin: '0 0 18px', color: '#9ca3af', 'font-size': '16px' } }, children: [] },
        { id: filterBtnId, tag: 'button', label: 'Highlight Latest', text: 'Show Featured Dispatch', attrs: { type: 'button', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '38px', padding: '0 16px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
      ],
    },
    {
      id: createNodeId('bposts'),
      tag: 'section',
      label: 'Post Feed',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '0 24px 72px', 'max-width': '980px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '18px' } },
      children: [
        {
          id: createNodeId('post1'),
          tag: 'article',
          label: 'Featured Essay Card',
          attrs: { 'data-kaalon-tpl-card': 'true' },
          styles: { desktop: { padding: '24px', background: '#0d0e12', border: '1px solid #1f2937', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '10px' } },
          children: [
            { id: postTitleId, tag: 'h3', label: 'Post Title', text: 'Designing Local-First Web Tools Without Cloud Latency', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '19px', color: '#f3f4f6' } }, children: [] },
            { id: createNodeId('p'), tag: 'p', label: 'Post Excerpt', text: 'Why keeping assets, stylesheets, and build scripts self-contained simplifies deployment and long-term maintenance.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '14px', color: '#9ca3af', 'line-height': '1.6' } }, children: [] },
            { id: createNodeId('a'), tag: 'a', label: 'Read Post', text: 'Open Article Folder', attrs: { href: 'blog/local-first.html' }, styles: { desktop: { color: '#34d399', 'font-size': '13px', 'font-weight': '600', 'text-decoration': 'none' } }, children: [] },
          ],
        },
        makeCardBlock('Static Search Without Server Overhead', 'Build deterministic client search indexes for blogs under ten thousand entries.', '#1f2937', BLOG_SVG),
      ],
    },
    makeFooter('Chronicle Blog', links),
  ]);

  const post = makePageShell('page-blog-post', 'Sample Post', 'blog/local-first.html', 'Designing Local-First Web Tools', [
    makeNav('Chronicle', BLOG_SVG, links.map((l) => ({ ...l, href: `../${l.href}` })), 'Subscribe', '../subscribe.html', '#10b981'),
    {
      id: createNodeId('art'),
      tag: 'article',
      label: 'Article Body',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '740px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Article Heading', text: 'Designing Local-First Web Tools Without Cloud Latency', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px', 'line-height': '1.2' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Paragraph 1', text: 'This page lives at blog/local-first.html and automatically resolves stylesheet and script paths to ../styles.css and ../app.js.', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '16px', color: '#cbd5e1', 'line-height': '1.75' } }, children: [] },
      ],
    },
    makeFooter('Chronicle Blog', links.map((l) => ({ ...l, href: `../${l.href}` }))),
  ]);

  const topics = makePageShell('page-blog-topics', 'Topics', 'blog/topics.html', 'Topics — Chronicle Blog', [
    makeNav('Chronicle', BLOG_SVG, links.map((l) => ({ ...l, href: `../${l.href}` })), 'Subscribe', '../subscribe.html', '#10b981'),
    {
      id: createNodeId('tp'),
      tag: 'section',
      label: 'Topics Grid',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '980px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '16px' } },
      children: [
        makeCardBlock('Systems & Tooling', '14 essays covering compilers, static sites, and packaging.', '#1f2937', BLOG_SVG),
        makeCardBlock('Design Craft', '9 notes on legible typography, layout grids, and motion.', '#1f2937', DOCS_SVG),
        makeCardBlock('Operations', '11 guides on reverse proxies, TLS, and self-hosting.', '#1f2937', FORUM_SVG),
      ],
    },
    makeFooter('Chronicle Blog', links.map((l) => ({ ...l, href: `../${l.href}` }))),
  ]);

  const sub = makePageShell('page-blog-sub', 'Subscribe', 'subscribe.html', 'Subscribe — Chronicle Blog', [
    makeNav('Chronicle', BLOG_SVG, links, 'Subscribe', 'subscribe.html', '#10b981'),
    {
      id: createNodeId('sb'),
      tag: 'section',
      label: 'Newsletter Box',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '64px 24px', 'max-width': '520px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Subscribe Title', text: 'Email Dispatch', attrs: {}, styles: { desktop: { margin: '0 0 12px', 'font-size': '30px' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Copy', text: 'Receive one monthly index of new posts and code notes.', attrs: {}, styles: { desktop: { margin: '0 0 18px', color: '#9ca3af' } }, children: [] },
        {
          id: createNodeId('f'),
          tag: 'form',
          label: 'Subscribe Form',
          attrs: {},
          styles: { desktop: { display: 'flex', gap: '8px' } },
          children: [
            { id: createNodeId('e'), tag: 'input', label: 'Email', attrs: { type: 'email', placeholder: 'reader@domain.com', required: '' }, styles: { desktop: { flex: '1', height: '42px', padding: '0 12px', background: '#0d0e12', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('b'), tag: 'button', label: 'Join', text: 'Subscribe', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', padding: '0 18px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Chronicle Blog', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Chronicle Blog', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, post, topics, sub],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Feature Dispatch',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: filterBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-set-text', params: { targetId: postTitleId, text: 'Featured: Designing Local-First Web Tools Without Cloud Latency' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Newsletter Signup Toast',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: filterBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Highlighted latest dispatch in Chronicle Blog.' } }],
      },
    ],
    collections: [
      {
        id: 'col-blog-posts',
        name: 'Blog Posts',
        slug: 'posts',
        fields: ['title', 'folder', 'author'],
        items: [{ title: 'Designing Local-First Web Tools', folder: 'blog/local-first.html', author: 'Editorial Desk' }],
      },
    ],
    files: { 'favicon.svg': BLOG_SVG },
  };
}

function buildTownhallForum(): KaalonProject {
  const links = [
    { label: 'Discussions', href: 'index.html' },
    { label: 'Categories', href: 'forum/categories.html' },
    { label: 'New Thread', href: 'new-thread.html' },
  ];
  const upvoteBtnId = createNodeId('btn');
  const voteCountId = createNodeId('span');

  const home = makePageShell('page-forum-home', 'Discussions', 'index.html', 'Townhall Forum — Community Threads', [
    makeNav('Townhall', FORUM_SVG, links, 'New Thread', 'new-thread.html', '#3b82f6'),
    {
      id: createNodeId('fh'),
      tag: 'section',
      label: 'Forum Feed',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px 72px', 'max-width': '980px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '14px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Forum Title', text: 'Community Discussions', attrs: {}, styles: { desktop: { margin: '0 0 8px', 'font-size': '34px' } }, children: [] },
        {
          id: createNodeId('th1'),
          tag: 'div',
          label: 'Thread Row 1',
          attrs: { 'data-kaalon-tpl-card': 'true' },
          styles: { desktop: { padding: '18px 20px', background: '#0d0e12', border: '1px solid #212531', 'border-radius': '8px', display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '16px' } },
          children: [
            {
              id: createNodeId('th1m'),
              tag: 'div',
              label: 'Thread Summary',
              attrs: {},
              styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '4px' } },
              children: [
                { id: createNodeId('h3'), tag: 'h3', label: 'Topic', text: 'RFC: Multi-region subdomain caching headers for static docs', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '16px', color: '#f3f4f6' } }, children: [] },
                { id: createNodeId('p'), tag: 'p', label: 'Meta', text: 'Started in Operations | 18 replies | Open thread', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '13px', color: '#9ca3af' } }, children: [] },
              ],
            },
            {
              id: createNodeId('vwrap'),
              tag: 'div',
              label: 'Vote Action',
              attrs: {},
              styles: { desktop: { display: 'flex', 'align-items': 'center', gap: '10px' } },
              children: [
                { id: voteCountId, tag: 'span', label: 'Votes', text: '42 votes', attrs: {}, styles: { desktop: { 'font-family': 'monospace', 'font-size': '13px', color: '#93c5fd' } }, children: [] },
                { id: upvoteBtnId, tag: 'button', label: 'Upvote', text: 'Upvote', attrs: { type: 'button', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '34px', padding: '0 12px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
              ],
            },
          ],
        },
        makeCardBlock('How to organize nested /docs/ and /blog/ folders without broken asset paths', 'Discussion in Q&A Help | 7 replies | Marked answered', '#212531', FORUM_SVG),
      ],
    },
    makeFooter('Townhall Forum', links),
  ]);

  const categories = makePageShell('page-forum-cats', 'Categories', 'forum/categories.html', 'Categories — Townhall Forum', [
    makeNav('Townhall', FORUM_SVG, links.map((l) => ({ ...l, href: `../${l.href}` })), 'New Thread', '../new-thread.html', '#3b82f6'),
    {
      id: createNodeId('fc'),
      tag: 'section',
      label: 'Categories Grid',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '980px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '16px' } },
      children: [
        makeCardBlock('Announcements', 'Release notes, maintenance windows, and roadmap threads.', '#212531', FORUM_SVG),
        makeCardBlock('Questions & Help', 'Peer troubleshooting for layouts, forms, and self-hosting.', '#212531', DOCS_SVG),
        makeCardBlock('Showcase', 'Share launched websites and custom logic recipes.', '#212531', PORTFOLIO_SVG),
      ],
    },
    makeFooter('Townhall Forum', links.map((l) => ({ ...l, href: `../${l.href}` }))),
  ]);

  const postThread = makePageShell('page-forum-new', 'New Thread', 'new-thread.html', 'Start Discussion — Townhall Forum', [
    makeNav('Townhall', FORUM_SVG, links, 'New Thread', 'new-thread.html', '#3b82f6'),
    {
      id: createNodeId('fn'),
      tag: 'section',
      label: 'Thread Composer',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '640px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Heading', text: 'Create a New Topic', attrs: {}, styles: { desktop: { margin: '0 0 16px', 'font-size': '30px' } }, children: [] },
        {
          id: createNodeId('ff'),
          tag: 'form',
          label: 'Topic Form',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '22px', background: '#0d0e12', border: '1px solid #212531', 'border-radius': '8px' } },
          children: [
            { id: createNodeId('ft'), tag: 'input', label: 'Title', attrs: { type: 'text', placeholder: 'Topic headline', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('fb'), tag: 'textarea', label: 'Details', attrs: { rows: '5', placeholder: 'Describe your question or proposal...' }, styles: { desktop: { padding: '10px 12px', background: '#08080a', border: '1px solid #2b2f3c', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('fs'), tag: 'button', label: 'Post Topic', text: 'Publish Thread', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Townhall Forum', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Townhall Forum', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'node-ts' } },
    pages: [home, categories, postThread],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Upvote Thread',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: upvoteBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-set-text', params: { targetId: voteCountId, text: '43 votes (Upvoted)' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Upvote Notification',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: upvoteBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Recorded your vote on thread.' } }],
      },
    ],
    files: { 'favicon.svg': FORUM_SVG },
  };
}

function buildCodexDocs(): KaalonProject {
  const links = [
    { label: 'Overview', href: 'index.html' },
    { label: 'API Reference', href: 'docs/api.html' },
    { label: 'Changelog', href: 'changelog.html' },
  ];

  const docsSubId = createNodeId('p');
  const docsBtnId = createNodeId('dh');

  const home = makePageShell('page-docs-home', 'Docs Home', 'index.html', 'Codex Docs — Technical Documentation', [
    makeNav('Codex Docs', DOCS_SVG, links, 'API Reference', 'docs/api.html', '#3b82f6'),
    {
      id: docsBtnId,
      tag: 'section',
      label: 'Docs Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px 32px', 'max-width': '1040px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Docs Title', text: 'Developer Documentation & Guides', attrs: {}, styles: { desktop: { margin: '0 0 12px', 'font-size': '38px' } }, children: [] },
        { id: docsSubId, tag: 'p', label: 'Subtitle', text: 'Structured manuals organized under /docs routes with clean code examples and release histories.', attrs: {}, styles: { desktop: { margin: '0', color: '#9ca3af', 'font-size': '16px' } }, children: [] },
      ],
    },
    {
      id: createNodeId('dg'),
      tag: 'section',
      label: 'Docs Modules',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '0 24px 72px', 'max-width': '1040px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '16px' } },
      children: [
        makeCardBlock('Quickstart Install', 'Bootstrap the CLI or static bundle in two minutes.', '#252834', DOCS_SVG),
        makeCardBlock('Authentication & Tokens', 'Configure session cookies, short-lived tokens, and role gates.', '#252834', BASIC_STARTER_SVG),
        makeCardBlock('Subdomain Routing', 'Connect docs.example.com and api.example.com edge routes.', '#252834', PORTFOLIO_SVG),
      ],
    },
    makeFooter('Codex Docs', links),
  ]);

  const api = makePageShell('page-docs-api', 'API Reference', 'docs/api.html', 'API Reference — Codex Docs', [
    makeNav('Codex Docs', DOCS_SVG, links.map((l) => ({ ...l, href: `../${l.href}` })), 'Overview', '../index.html', '#3b82f6'),
    {
      id: createNodeId('da'),
      tag: 'section',
      label: 'API Endpoints',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '860px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '14px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Title', text: 'REST & Webhook Reference', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px' } }, children: [] },
        makeCardBlock('GET /v1/projects', 'Returns serialized project metadata and active routes for authenticated callers.', '#252834', DOCS_SVG),
      ],
    },
    makeFooter('Codex Docs', links.map((l) => ({ ...l, href: `../${l.href}` }))),
  ]);

  const log = makePageShell('page-docs-log', 'Changelog', 'changelog.html', 'Changelog — Codex Docs', [
    makeNav('Codex Docs', DOCS_SVG, links, 'API Reference', 'docs/api.html', '#3b82f6'),
    {
      id: createNodeId('dl'),
      tag: 'section',
      label: 'Release List',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '860px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '14px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Title', text: 'Release Notes', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px' } }, children: [] },
        makeCardBlock('v2.5.0 Release', 'Added folder-aware asset prefixes, visitor context menu rules, and inline editing.', '#252834', DOCS_SVG),
      ],
    },
    makeFooter('Codex Docs', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Codex Docs', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, api, log],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Docs Page Init',
        event: { id: createNodeId('ev'), kind: 'event-load', params: {} },
        blocks: [{ id: createNodeId('lb'), kind: 'action-set-attr', params: { targetId: docsSubId, attr: 'data-docs-ready', value: 'true' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Docs Hero Click',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: docsBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Documentation index loaded.' } }],
      },
    ],
    files: { 'favicon.svg': DOCS_SVG },
  };
}

function buildMonolithPortfolio(): KaalonProject {
  const links = [
    { label: 'Work', href: 'index.html' },
    { label: 'Case Study', href: 'work/system-redesign.html' },
    { label: 'Inquiry', href: 'inquiry.html' },
  ];

  const home = makePageShell('page-port-home', 'Work', 'index.html', 'Monolith Portfolio — Selected Work', [
    makeNav('Monolith', PORTFOLIO_SVG, links, 'Start Inquiry', 'inquiry.html', '#f59e0b'),
    {
      id: createNodeId('ph'),
      tag: 'section',
      label: 'Portfolio Intro',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '72px 24px 36px', 'max-width': '1140px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Title', text: 'Industrial Design & Software Interfaces', attrs: {}, styles: { desktop: { margin: '0 0 12px', 'font-size': '44px', 'letter-spacing': '-0.03em' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Sub', text: 'Selected case studies, hardware systems, and web applications shipped from 2022 to 2026.', attrs: {}, styles: { desktop: { margin: '0', color: '#9ca3af', 'font-size': '16px' } }, children: [] },
      ],
    },
    {
      id: createNodeId('pg'),
      tag: 'section',
      label: 'Portfolio Grid',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '0 24px 72px', 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '20px' } },
      children: [
        makeCardBlock('01. Field Recorder OS', 'Tactile hardware screen UI designed for outdoor audio engineers.', '#27272a', PORTFOLIO_SVG),
        makeCardBlock('02. Northbound Transit Map', 'Live departure tables and route signage across 60 stations.', '#27272a', KESTREL_SVG),
      ],
    },
    makeFooter('Monolith Portfolio', links),
  ]);

  const casePage = makePageShell('page-port-case', 'Case Study', 'work/system-redesign.html', 'Field Recorder OS — Case Study', [
    makeNav('Monolith', PORTFOLIO_SVG, links.map((l) => ({ ...l, href: `../${l.href}` })), 'Inquiry', '../inquiry.html', '#f59e0b'),
    {
      id: createNodeId('pc'),
      tag: 'section',
      label: 'Case Detail',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '820px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Title', text: 'Field Recorder OS', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '36px' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Detail', text: 'High-contrast OLED display system tested in daylight with single-thumb rotary controls.', attrs: {}, styles: { desktop: { margin: '0', color: '#cbd5e1', 'line-height': '1.7' } }, children: [] },
      ],
    },
    makeFooter('Monolith Portfolio', links.map((l) => ({ ...l, href: `../${l.href}` }))),
  ]);

  const briefFormId = createNodeId('pf');
  const briefNameId = createNodeId('pn');

  const inquiry = makePageShell('page-port-inq', 'Inquiry', 'inquiry.html', 'Project Inquiry — Monolith Portfolio', [
    makeNav('Monolith', PORTFOLIO_SVG, links, 'Start Inquiry', 'inquiry.html', '#f59e0b'),
    {
      id: createNodeId('pi'),
      tag: 'section',
      label: 'Inquiry Form',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px', 'max-width': '580px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Title', text: 'Project Brief', attrs: {}, styles: { desktop: { margin: '0 0 16px', 'font-size': '32px' } }, children: [] },
        {
          id: briefFormId,
          tag: 'form',
          label: 'Brief Form',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #27272a', 'border-radius': '8px' } },
          children: [
            { id: briefNameId, tag: 'input', label: 'Name', attrs: { type: 'text', placeholder: 'Your name', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('pb'), tag: 'textarea', label: 'Scope', attrs: { rows: '4', placeholder: 'Timeline and project scope' }, styles: { desktop: { padding: '10px 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('ps'), tag: 'button', label: 'Send Brief', text: 'Send Inquiry', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', background: '#f59e0b', border: 'none', color: '#111827', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Monolith Portfolio', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Monolith Portfolio', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [home, casePage, inquiry],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Validate Inquiry Brief',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: briefFormId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: briefNameId, minLen: '2' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Confirm Inquiry Receipt',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: briefFormId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Project brief sent.' } }],
      },
    ],
    files: { 'favicon.svg': PORTFOLIO_SVG },
  };
}

const CRM_ATLAS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="8" y="10" width="48" height="44" rx="8" fill="#0d0e12" stroke="#3b82f6" stroke-width="3.5"/><rect x="16" y="20" width="12" height="24" rx="2" fill="#3b82f6"/><rect x="32" y="26" width="16" height="18" rx="2" fill="#60a5fa"/></svg>`;
const HELIX_ENT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><polygon points="32,8 54,20 54,44 32,56 10,44 10,20" fill="#0d0e12" stroke="#10b981" stroke-width="3.5"/><circle cx="32" cy="32" r="8" fill="#10b981"/></svg>`;

function buildAtlasCrm(): KaalonProject {
  const links = [
    { label: 'Pipeline', href: 'index.html' },
    { label: 'Accounts', href: 'accounts.html' },
    { label: 'Support Desk', href: 'tickets.html' },
    { label: 'Forecast', href: 'forecast.html' },
  ];

  const kpiBtnId = createNodeId('crm_btn');
  const filterFormId = createNodeId('crm_ff');
  const filterInpId = createNodeId('crm_fi');
  const ticketFormId = createNodeId('crm_tf');
  const ticketSubId = createNodeId('crm_ts');

  const pipelinePage = makePageShell('page-crm-home', 'Pipeline', 'index.html', 'Atlas Enterprise CRM — Revenue Pipeline', [
    makeNav('Atlas CRM', CRM_ATLAS_SVG, links, 'New Deal', 'forecast.html', '#3b82f6'),
    {
      id: createNodeId('sec'),
      tag: 'section',
      label: 'Pipeline Header',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px 28px', 'max-width': '1140px', margin: '0 auto', display: 'flex', 'justify-content': 'space-between', 'align-items': 'flex-end', 'flex-wrap': 'wrap', gap: '16px' } },
      children: [
        {
          id: createNodeId('col'),
          tag: 'div',
          label: 'Heading Group',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '8px' } },
          children: [
            { id: createNodeId('h1'), tag: 'h1', label: 'Pipeline Title', text: 'Multi-Tenant Revenue Pipeline', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '36px', 'letter-spacing': '-0.02em' } }, children: [] },
            { id: createNodeId('p'), tag: 'p', label: 'Pipeline Sub', text: 'Row-level isolated accounts, weighted opportunities, SLA queues, and regional forecasts.', attrs: {}, styles: { desktop: { margin: '0', color: '#9ca3af', 'font-size': '15px' } }, children: [] },
          ],
        },
        {
          id: kpiBtnId,
          tag: 'button',
          label: 'Refresh Pipeline Button',
          text: 'Sync Tenant Pipeline',
          attrs: { type: 'button', 'data-kaalon-tpl-btn': 'true' },
          styles: { desktop: { height: '40px', padding: '0 18px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } },
          children: [],
        },
      ],
    },
    {
      id: createNodeId('grid'),
      tag: 'section',
      label: 'CRM Summary Grid',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '0 24px 64px', 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '18px' } },
      children: [
        makeCardBlock('Active Qualified Deals', '142 opportunities across North America and EMEA territories totaling $4.8M.', '#21232b', CRM_ATLAS_SVG),
        makeCardBlock('P1 SLA Compliance', '99.4% response compliance monitored by background escalation workers.', '#21232b', KESTREL_SVG),
        makeCardBlock('SCIM 2.0 Directory Sync', 'Active role assignments synchronized from corporate SAML identity providers.', '#21232b', NORTHSTAR_SVG),
      ],
    },
    makeFooter('Atlas Enterprise CRM', links),
  ]);

  const accountsPage = makePageShell('page-crm-acc', 'Accounts', 'accounts.html', 'Accounts Directory — Atlas CRM', [
    makeNav('Atlas CRM', CRM_ATLAS_SVG, links, 'New Deal', 'forecast.html', '#3b82f6'),
    {
      id: createNodeId('asec'),
      tag: 'section',
      label: 'Accounts Search',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px 64px', 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Accounts Heading', text: 'Enterprise Accounts & Territories', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px' } }, children: [] },
        {
          id: filterFormId,
          tag: 'form',
          label: 'Account Filter Form',
          attrs: {},
          styles: { desktop: { display: 'flex', gap: '10px', 'max-width': '480px' } },
          children: [
            { id: filterInpId, tag: 'input', label: 'Filter Account Input', attrs: { type: 'text', placeholder: 'Filter account name or territory code...' }, styles: { desktop: { flex: '1', height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('fb'), tag: 'button', label: 'Search Accounts', text: 'Filter', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', padding: '0 18px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
          ],
        },
        makeCardBlock('Northwind Freight Corp', 'Tier: Enterprise · Territory: NA-WEST · Owner: s.chen@example.com · ACV: $180,000 USD', '#21232b', CRM_ATLAS_SVG),
        makeCardBlock('Kestrel Financial Group', 'Tier: Enterprise · Territory: EMEA-UK · Owner: m.patel@example.com · ACV: $240,000 GBP', '#21232b', HELIX_ENT_SVG),
      ],
    },
    makeFooter('Atlas Enterprise CRM', links),
  ]);

  const ticketsPage = makePageShell('page-crm-tix', 'Support Desk', 'tickets.html', 'SLA Support Queue — Atlas CRM', [
    makeNav('Atlas CRM', CRM_ATLAS_SVG, links, 'Pipeline', 'index.html', '#3b82f6'),
    {
      id: createNodeId('tsec'),
      tag: 'section',
      label: 'Support Intake',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px 64px', 'max-width': '720px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Tickets Heading', text: 'Priority Support & SLA Escalation Queue', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '32px' } }, children: [] },
        {
          id: ticketFormId,
          tag: 'form',
          label: 'Ticket Intake Form',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
          children: [
            { id: ticketSubId, tag: 'input', label: 'Ticket Subject', attrs: { type: 'text', placeholder: 'Describe ticket issue or SLA priority (P1/P2/P3)', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('tb'), tag: 'button', label: 'Log Ticket', text: 'Create SLA Ticket', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', background: '#3b82f6', border: 'none', color: '#ffffff', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Atlas Enterprise CRM', links),
  ]);

  const forecastPage = makePageShell('page-crm-fc', 'Forecast', 'forecast.html', 'Multi-Currency Forecasting — Atlas CRM', [
    makeNav('Atlas CRM', CRM_ATLAS_SVG, links, 'Pipeline', 'index.html', '#3b82f6'),
    {
      id: createNodeId('fsec'),
      tag: 'section',
      label: 'Forecast Stage',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '48px 24px 64px', 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '18px' } },
      children: [
        makeCardBlock('Q4 Committed Revenue', 'Base USD rollup across 64 committed enterprise contracts with automated weighted conversion.', '#21232b', CRM_ATLAS_SVG),
        makeCardBlock('Multi-Currency Conversion Ledger', 'Server conversion tables track USD, EUR, GBP, and JPY close targets per fiscal quarter.', '#21232b', KESTREL_SVG),
      ],
    },
    makeFooter('Atlas Enterprise CRM', links),
  ]);

  const crmCfg = defaultCrmInfraConfig();
  crmCfg.enabled = true;
  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Atlas Enterprise CRM', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'node-ts' } },
    pages: [pipelinePage, accountsPage, ticketsPage, forecastPage],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    crmInfra: crmCfg,
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Sync CRM Pipeline Notice',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: kpiBtnId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-toast', params: { message: 'Synced tenant CRM pipeline totals.' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Validate Account Filter',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: filterFormId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: filterInpId, minLen: '2' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Validate SLA Ticket Intake',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: ticketFormId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: ticketSubId, minLen: '4' } }],
      },
    ],
    files: { 'favicon.svg': CRM_ATLAS_SVG },
  };
}

function buildHelixEnterprise(): KaalonProject {
  const links = [
    { label: 'Overview', href: 'index.html' },
    { label: 'Solutions', href: 'solutions.html' },
    { label: 'Trust Center', href: 'trust.html' },
    { label: 'Contact', href: 'contact.html' },
  ];

  const heroCtaId = createNodeId('hx_btn');
  const trustBadgeId = createNodeId('hx_tb');
  const contactFormId = createNodeId('hx_cf');
  const contactEmailId = createNodeId('hx_ce');

  const homePage = makePageShell('page-hx-home', 'Overview', 'index.html', 'Helix Global Enterprise — Infrastructure & Operations', [
    makeNav('Helix', HELIX_ENT_SVG, links, 'Contact Sales', 'contact.html', '#10b981'),
    {
      id: createNodeId('hs'),
      tag: 'section',
      label: 'Enterprise Hero',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '72px 24px 48px', 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Hero Heading', text: 'Global Cloud Networking & Identity Infrastructure', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '44px', 'letter-spacing': '-0.03em', 'max-width': '780px' } }, children: [] },
        { id: createNodeId('p'), tag: 'p', label: 'Hero Lead', text: 'Dedicated regional PoPs, deterministic tenant isolation, and SAML/SCIM access controls for distributed engineering organizations.', attrs: {}, styles: { desktop: { margin: '0', color: '#9ca3af', 'font-size': '16px', 'max-width': '640px', 'line-height': '1.6' } }, children: [] },
        {
          id: createNodeId('row'),
          tag: 'div',
          label: 'Hero CTAs',
          attrs: {},
          styles: { desktop: { display: 'flex', gap: '12px', 'margin-top': '8px' } },
          children: [
            { id: heroCtaId, tag: 'a', label: 'Request Briefing', text: 'Request Security Briefing', attrs: { href: 'contact.html', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { display: 'inline-flex', 'align-items': 'center', height: '42px', padding: '0 20px', background: '#10b981', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', 'text-decoration': 'none' } }, children: [] },
          ],
        },
      ],
    },
    {
      id: createNodeId('hg'),
      tag: 'section',
      label: 'Divisions Grid',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '0 24px 64px', 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '18px' } },
      children: [
        makeCardBlock('Edge Routing', 'Sub-25ms BGP anycast ingress across 34 global regions.', '#21232b', HELIX_ENT_SVG),
        makeCardBlock('Zero-Trust Identity', 'Hardware passkeys, SAML 2.0 SSO, and automated SCIM 2.0 offboarding.', '#21232b', NORTHSTAR_SVG),
        makeCardBlock('Dedicated Governance', 'Immutable audit exports and multi-region failover controls.', '#21232b', KESTREL_SVG),
      ],
    },
    makeFooter('Helix Global Enterprise', links),
  ]);

  const solutionsPage = makePageShell('page-hx-sol', 'Solutions', 'solutions.html', 'Department Solutions — Helix Global Enterprise', [
    makeNav('Helix', HELIX_ENT_SVG, links, 'Contact Sales', 'contact.html', '#10b981'),
    {
      id: createNodeId('ss'),
      tag: 'section',
      label: 'Solutions Matrix',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px 72px', 'max-width': '1140px', margin: '0 auto', display: 'grid', 'grid-template-columns': 'repeat(2, minmax(0, 1fr))', gap: '20px' } },
      children: [
        makeCardBlock('Financial Services', 'Strict data residency and per-tenant encryption keys for regulated ledgers.', '#21232b', HELIX_ENT_SVG),
        makeCardBlock('Healthcare & Life Sciences', 'Segmented clinical workloads with role-based record access logs.', '#21232b', NORTHSTAR_SVG),
      ],
    },
    makeFooter('Helix Global Enterprise', links),
  ]);

  const trustPage = makePageShell('page-hx-trust', 'Trust Center', 'trust.html', 'Security & Trust Center — Helix Global Enterprise', [
    makeNav('Helix', HELIX_ENT_SVG, links, 'Contact Sales', 'contact.html', '#10b981'),
    {
      id: createNodeId('ts'),
      tag: 'section',
      label: 'Trust Details',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px 72px', 'max-width': '840px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '16px' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Trust Heading', text: 'Security Architecture & Compliance', attrs: {}, styles: { desktop: { margin: '0', 'font-size': '34px' } }, children: [] },
        { id: trustBadgeId, tag: 'p', label: 'Trust Status', text: 'TLS 1.3 transport encryption, strict Postgres Row-Level Security, and audited HTTP security headers enabled by default.', attrs: { 'data-trust-verified': 'true' }, styles: { desktop: { margin: '0', color: '#cbd5e1', 'line-height': '1.7' } }, children: [] },
      ],
    },
    makeFooter('Helix Global Enterprise', links),
  ]);

  const contactPage = makePageShell('page-hx-contact', 'Contact', 'contact.html', 'Executive Inquiry — Helix Global Enterprise', [
    makeNav('Helix', HELIX_ENT_SVG, links, 'Trust Center', 'trust.html', '#10b981'),
    {
      id: createNodeId('cs'),
      tag: 'section',
      label: 'Contact Section',
      attrs: {},
      styles: { desktop: { width: '100%', padding: '56px 24px 72px', 'max-width': '580px', margin: '0 auto' } },
      children: [
        { id: createNodeId('h1'), tag: 'h1', label: 'Contact Heading', text: 'Schedule Architecture Review', attrs: {}, styles: { desktop: { margin: '0 0 16px', 'font-size': '32px' } }, children: [] },
        {
          id: contactFormId,
          tag: 'form',
          label: 'Enterprise Contact Form',
          attrs: {},
          styles: { desktop: { display: 'flex', 'flex-direction': 'column', gap: '12px', padding: '24px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' } },
          children: [
            { id: contactEmailId, tag: 'input', label: 'Work Email', attrs: { type: 'email', placeholder: 'name@company.com', required: '' }, styles: { desktop: { height: '42px', padding: '0 12px', background: '#08080a', border: '1px solid #323642', color: '#f3f4f6', 'border-radius': '6px' } }, children: [] },
            { id: createNodeId('cb'), tag: 'button', label: 'Submit Review', text: 'Submit Request', attrs: { type: 'submit', 'data-kaalon-tpl-btn': 'true' }, styles: { desktop: { height: '42px', background: '#10b981', border: 'none', color: '#052e16', 'border-radius': '6px', 'font-weight': '700', cursor: 'pointer' } }, children: [] },
          ],
        },
      ],
    },
    makeFooter('Helix Global Enterprise', links),
  ]);

  const now = new Date().toISOString();
  return {
    manifest: { schemaVersion: 1, name: 'Helix Global Enterprise', createdAt: now, updatedAt: now, includeCodeGuides: false, backend: { kind: 'static' } },
    pages: [homePage, solutionsPage, trustPage, contactPage],
    customCss: TEMPLATE_MOTION_CSS,
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('ls'),
        name: 'Mark Trust Page Verified',
        event: { id: createNodeId('ev'), kind: 'event-load', params: {} },
        blocks: [{ id: createNodeId('lb'), kind: 'action-set-attr', params: { targetId: trustBadgeId, attr: 'data-security-checked', value: 'true' } }],
      },
      {
        id: createNodeId('ls'),
        name: 'Validate Enterprise Inquiry Email',
        event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: contactFormId } },
        blocks: [{ id: createNodeId('lb'), kind: 'action-form-validate', params: { targetId: contactEmailId, minLen: '5' } }],
      },
    ],
    files: { 'favicon.svg': HELIX_ENT_SVG },
  };
}

export const CERTIFIED_TEMPLATES: CertifiedTemplateMeta[] = [
  {
    id: 'basic-starter',
    name: 'Basic Starter',
    category: 'Basic',
    summary: 'Clean 3-page baseline with Home, About, Contact form, vector icon cards, and subtle hover transitions.',
    pagesCount: 3,
    accent: '#3b82f6',
    logoSvg: BASIC_STARTER_SVG,
    build: buildBasicStarter,
  },
  {
    id: 'chronicle-blog',
    name: 'Chronicle Blog',
    category: 'Blog',
    summary: 'Publishing layout with /blog folder routes, article pages, topic directory, and newsletter signup.',
    pagesCount: 4,
    accent: '#10b981',
    logoSvg: BLOG_SVG,
    build: buildChronicleBlog,
  },
  {
    id: 'townhall-forum',
    name: 'Townhall Forum',
    category: 'Forum',
    summary: 'Community discussion board with thread feed, upvote logic stack, category directory, and topic composer.',
    pagesCount: 3,
    accent: '#3b82f6',
    logoSvg: FORUM_SVG,
    build: buildTownhallForum,
  },
  {
    id: 'codex-docs',
    name: 'Codex Docs',
    category: 'Documentation',
    summary: 'Technical documentation structure with /docs/api routes, quickstart blocks, and release changelog.',
    pagesCount: 3,
    accent: '#3b82f6',
    logoSvg: DOCS_SVG,
    build: buildCodexDocs,
  },
  {
    id: 'monolith-portfolio',
    name: 'Monolith Portfolio',
    category: 'Portfolio',
    summary: 'Case study portfolio with /work/ folder routes, custom amber vector emblem, and inquiry form.',
    pagesCount: 3,
    accent: '#f59e0b',
    logoSvg: PORTFOLIO_SVG,
    build: buildMonolithPortfolio,
  },
  {
    id: 'northstar-cloud',
    name: 'Northstar Cloud',
    category: 'SaaS',
    summary: 'Complete cloud product website with Home, interactive billing Pricing, Contact form, custom logo, and Visual Logic.',
    pagesCount: 3,
    accent: '#3b82f6',
    logoSvg: NORTHSTAR_SVG,
    build: buildNorthstarCloud,
  },
  {
    id: 'kestrel-studio',
    name: 'Kestrel Studio',
    category: 'Agency',
    summary: 'Architectural portfolio with Home, Selected Work showcase, Inquiry brief page, custom monogram, and availability logic.',
    pagesCount: 3,
    accent: '#10b981',
    logoSvg: KESTREL_SVG,
    build: buildKestrelStudio,
  },
  {
    id: 'solstice-press',
    name: 'Solstice Press',
    category: 'Blog',
    summary: 'Editorial journal site with Issue Home, Essay Archive, Subscribe page, custom horizon mark, and reading list persistence.',
    pagesCount: 3,
    accent: '#f59e0b',
    logoSvg: SOLSTICE_SVG,
    build: buildSolsticePress,
  },
  {
    id: 'vanguard-saas',
    name: 'Vanguard SaaS',
    category: 'SaaS',
    summary: 'Operations dashboard with Overview sidebar shell, filterable Team Directory, Settings, Sign In, and Visual Logic rules.',
    pagesCount: 4,
    accent: '#3b82f6',
    logoSvg: VANGUARD_SVG,
    build: buildVanguardSaas,
  },
  {
    id: 'meridian-commerce',
    name: 'Meridian Marketplace',
    category: 'Commerce',
    summary: 'Hardware storefront with filterable Catalog, Product Detail specs, Checkout validation, and Add-to-Cart logic.',
    pagesCount: 3,
    accent: '#10b981',
    logoSvg: MERIDIAN_SVG,
    build: buildMeridianCommerce,
  },
  {
    id: 'aperture-showcase',
    name: 'Aperture Hardware Showcase',
    category: 'Commerce',
    summary: 'Dark product launch site with finish switcher, technical Specifications, Batch Reservation form, and aperture emblem.',
    pagesCount: 3,
    accent: '#f59e0b',
    logoSvg: APERTURE_SVG,
    build: buildApertureShowcase,
  },
  {
    id: 'atlas-crm',
    name: 'Atlas Enterprise CRM',
    category: 'CRM',
    summary: 'Multi-tenant CRM portal with Pipeline, Accounts, SLA Support Desk, Forecasting, and CRM backend SQL.',
    pagesCount: 4,
    accent: '#3b82f6',
    logoSvg: CRM_ATLAS_SVG,
    build: buildAtlasCrm,
  },
  {
    id: 'helix-enterprise',
    name: 'Helix Global Enterprise',
    category: 'Enterprise',
    summary: 'Corporate architecture website with Overview, Solutions, Security Trust Center, and executive contact workflow.',
    pagesCount: 4,
    accent: '#10b981',
    logoSvg: HELIX_ENT_SVG,
    build: buildHelixEnterprise,
  },
  {
    id: 'kaalon-landing',
    name: 'Kaalon Official Landing',
    category: 'SaaS',
    summary: 'The official Kaalon product landing page authored directly in Kaalon with edition switcher, FAQ accordion, and vector mark.',
    pagesCount: 1,
    accent: '#60a5fa',
    logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="28" height="28" fill="none"><rect x="11" y="8" width="11.5" height="48" rx="5.75" fill="#f8fafc"/><path d="M27.8 30.8L45.4 10.2C46.5 8.9 48.1 8 49.8 8H52.5C54.3 8 55.2 10.2 54.0 11.6L35.4 33.4L27.8 30.8Z" fill="#3b82f6"/><path d="M27.8 33.2L35.4 30.6L54.0 52.4C55.2 53.8 54.3 56 52.5 56H49.4C47.7 56 46.1 55.2 45.0 53.9L27.8 33.2Z" fill="#e2e8f0"/></svg>`,
    build: createKaalonLandingProject,
  },
];
