import { createNodeId } from './id';
import type {
  CanvasNode,
  CmsCollection,
  CmsSourceMode,
  CookiePolicyConfig,
  DesignTokenMap,
  DomainNetworkConfig,
  KaalonPage,
  KaalonProject,
  KaalonProtectionConfig,
  SiteContextMenuConfig,
  SiteSeoConfig,
  SiteTrackingConfig,
  SiteUiChromeConfig,
} from './types';

export const DEFAULT_PROTECTION_CONFIG: KaalonProtectionConfig = {
  copyrightHolder: '',
  copyrightYear: String(new Date().getFullYear()),
  licenseType: 'All Rights Reserved',
  allowCommercialUse: false,
  allowRedistribution: false,
  allowResale: false,
  requireAttribution: true,
  readOnlyLock: false,
  enforceIntegrityHash: true,
  blockAiTraining: false,
  blockAiCrawlers: false,
  emitTdmRep: false,
  antiScrapeMeta: false,
  thirdPartyNotices: [],
};

export const AI_CRAWLER_AGENTS = [
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Google-Extended',
  'Bytespider',
  'Applebot-Extended',
  'PerplexityBot',
] as const;

export function compileTdmRepJson(project: KaalonProject): string {
  const p = project.protection;
  return (
    JSON.stringify(
      [
        {
          location: '/',
          'tdm-reservation': p?.emitTdmRep || p?.blockAiTraining ? 1 : 0,
          'tdm-policy': p?.domainLock ? `https://${p.domainLock}/terms` : undefined,
          holder: p?.copyrightHolder || project.manifest.name || undefined,
          license: p?.licenseType || 'All Rights Reserved',
        },
      ],
      null,
      2
    ) + '\n'
  );
}

export function compileThirdPartyNoticesTxt(project: KaalonProject): string {
  const p = project.protection;
  const lines: string[] = [
    `# Copyright & License Notices — ${project.manifest.name || 'Kaalon Site'}`,
  ];
  if (p?.copyrightHolder) {
    lines.push(`Copyright (c) ${p.copyrightYear || new Date().getFullYear()} ${p.copyrightHolder}`);
  }
  if (p) {
    const lic = p.licenseType === 'Custom' && p.customLicenseName ? p.customLicenseName : p.licenseType;
    lines.push(`License: ${lic}`);
    lines.push(
      `Rights: Commercial Use=${p.allowCommercialUse ? 'Allowed' : 'Restricted'}, Redistribution=${p.allowRedistribution ? 'Allowed' : 'Restricted'}, Resale=${p.allowResale ? 'Allowed' : 'Restricted'}`
    );
  }
  const notices = p?.thirdPartyNotices ?? [];
  if (notices.length > 0) {
    lines.push('', '## Third-Party Components');
    for (const n of notices) {
      lines.push(`- ${n.name} (${n.license})${n.scope ? ` [${n.scope}]` : ''}${n.url ? ` — ${n.url}` : ''}`);
    }
  }
  return lines.join('\n') + '\n';
}

export const DEFAULT_SITE_CONTEXT_MENU: SiteContextMenuConfig = {
  mode: 'browser-default',
  theme: 'auto',
  restrictImagesOnly: false,
  blockCopyPaste: false,
  blockTextSelection: false,
  blockDevToolsShortcuts: false,
  customNotice: '',
  items: [
    { id: 'ctx-copy-url', label: 'Copy Page Link', action: 'copy-url' },
    { id: 'ctx-share', label: 'Share Page', action: 'share' },
    { id: 'ctx-top', label: 'Back to Top', action: 'top', dividerAfter: true },
    { id: 'ctx-print', label: 'Print Page', action: 'print' },
  ],
};

export const DEFAULT_TRACKING_CONFIG: SiteTrackingConfig = {
  enabled: false,
  respectDnt: true,
  trackPageViews: true,
  trackClicks: false,
  anonymizeIp: true,
};

export const DEFAULT_COOKIE_POLICY: CookiePolicyConfig = {
  enabled: false,
  bannerTitle: 'Cookie Preferences',
  bannerMessage: 'We use essential cookies to keep this site running and optional analytics cookies if you accept.',
  policyUrl: '/privacy.html',
  consentExpiryDays: 180,
  defaultCategories: ['essential'],
  sameSite: 'Lax',
  secureFlag: true,
};

export const DEFAULT_DOMAIN_NETWORK: DomainNetworkConfig = {
  primaryDomain: '',
  apexRedirectWww: true,
  enforceHttps: true,
  hstsMaxAgeDays: 365,
  linkedDomains: [],
  subdomains: [],
  edgeProvider: 'cloudflare',
};

export const DEFAULT_DESIGN_TOKENS: DesignTokenMap = {
  '--site-bg': '#0b0c10',
  '--site-surface': '#14161d',
  '--site-border': '#252834',
  '--site-ink': '#f3f4f6',
  '--site-muted': '#9ca3af',
  '--site-accent': '#3b82f6',
  '--site-accent-ink': '#ffffff',
  '--site-radius': '10px',
  '--site-font-sans': 'Inter, system-ui, sans-serif',
  '--site-font-mono': 'ui-monospace, SFMono-Regular, monospace',
};

export interface DesignTokenPreset {
  id: string;
  label: string;
  tokens: DesignTokenMap;
}

export const DESIGN_TOKEN_PRESETS: DesignTokenPreset[] = [
  {
    id: 'obsidian-slate',
    label: 'Obsidian Slate',
    tokens: { ...DEFAULT_DESIGN_TOKENS },
  },
  {
    id: 'architectural-light',
    label: 'Architectural Light',
    tokens: {
      '--site-bg': '#ffffff',
      '--site-surface': '#f4f5f7',
      '--site-border': '#e2e5ea',
      '--site-ink': '#0f172a',
      '--site-muted': '#475569',
      '--site-accent': '#2563eb',
      '--site-accent-ink': '#ffffff',
      '--site-radius': '8px',
      '--site-font-sans': 'Inter, system-ui, sans-serif',
      '--site-font-mono': 'ui-monospace, SFMono-Regular, monospace',
    },
  },
  {
    id: 'nordic-ice',
    label: 'Nordic Ice',
    tokens: {
      '--site-bg': '#f8fafc',
      '--site-surface': '#edf2f7',
      '--site-border': '#cbd5e1',
      '--site-ink': '#1e293b',
      '--site-muted': '#64748b',
      '--site-accent': '#0284c7',
      '--site-accent-ink': '#ffffff',
      '--site-radius': '12px',
      '--site-font-sans': 'Plus Jakarta Sans, system-ui, sans-serif',
      '--site-font-mono': 'JetBrains Mono, ui-monospace, monospace',
    },
  },
  {
    id: 'forest-editorial',
    label: 'Forest Editorial',
    tokens: {
      '--site-bg': '#0c120e',
      '--site-surface': '#131d16',
      '--site-border': '#223328',
      '--site-ink': '#ecfdf5',
      '--site-muted': '#86a395',
      '--site-accent': '#10b981',
      '--site-accent-ink': '#052e16',
      '--site-radius': '6px',
      '--site-font-sans': 'Newsreader, Georgia, serif',
      '--site-font-mono': 'ui-monospace, SFMono-Regular, monospace',
    },
  },
  {
    id: 'industrial-steel',
    label: 'Industrial Steel',
    tokens: {
      '--site-bg': '#111214',
      '--site-surface': '#191b1f',
      '--site-border': '#2e323a',
      '--site-ink': '#f1f5f9',
      '--site-muted': '#94a3b8',
      '--site-accent': '#f59e0b',
      '--site-accent-ink': '#111827',
      '--site-radius': '4px',
      '--site-font-sans': 'Space Grotesk, system-ui, sans-serif',
      '--site-font-mono': 'IBM Plex Mono, ui-monospace, monospace',
    },
  },
];

export const DEFAULT_SITE_SEO: SiteSeoConfig = {
  baseUrl: '',
  defaultOgImage: '',
  twitterHandle: '',
  robotsMode: 'allow',
  customRobotsTxt: '',
  redirects: [],
  siteName: '',
  titleTemplate: '%page%',
  defaultDescription: '',
  locale: 'en_US',
  themeColor: '#0b0d12',
  twitterCard: 'summary_large_image',
  googleVerification: '',
  bingVerification: '',
  sitemapChangeFreq: 'weekly',
  sitemapPriority: '0.8',
};

export function sanitizeTokenName(raw: string): string | null {
  const clean = raw.trim().toLowerCase();
  return /^--[a-z0-9-]+$/.test(clean) ? clean : null;
}

export function sanitizeTokenValue(raw: string): string {
  return (raw.split(/[;{}<>]/)[0] ?? '').trim().slice(0, 200);
}

export function compileDesignTokensCss(tokens?: DesignTokenMap): string {
  if (!tokens) return '';
  const decls: string[] = [];
  for (const [k, v] of Object.entries(tokens)) {
    const cleanName = sanitizeTokenName(k);
    const cleanVal = typeof v === 'string' ? sanitizeTokenValue(v) : '';
    if (cleanName && cleanVal) {
      decls.push(`  ${cleanName}: ${cleanVal};`);
    }
  }
  if (decls.length === 0) return '';
  return `:root {\n${decls.join('\n')}\n}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function cleanBaseUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) return 'https://example.com';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function compileSitemapXml(project: KaalonProject): string {
  const base = cleanBaseUrl(project.seo?.baseUrl);
  const lastMod = (project.manifest.updatedAt || new Date().toISOString()).slice(0, 10);
  const changeFreq = project.seo?.sitemapChangeFreq || 'weekly';
  const priorityRaw = project.seo?.sitemapPriority?.trim();
  const priority = priorityRaw && /^(0(\.[0-9])?|1(\.0)?)$/.test(priorityRaw) ? priorityRaw : '';
  const urls = project.pages
    .filter((p) => !p.seo?.noIndex)
    .map((p) => {
      const path = p.seo?.canonicalPath?.trim()
        ? p.seo.canonicalPath.trim().replace(/^\/+/, '')
        : p.filename === 'index.html'
        ? ''
        : p.filename;
      const loc = path ? `${base}/${path}` : `${base}/`;
      const parts = [
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${escapeXml(lastMod)}</lastmod>`,
        `    <changefreq>${escapeXml(changeFreq)}</changefreq>`,
      ];
      if (priority) parts.push(`    <priority>${escapeXml(priority)}</priority>`);
      return `  <url>\n${parts.join('\n')}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function compileRobotsTxt(project: KaalonProject): string {
  const seo = project.seo;
  if (seo?.robotsMode === 'custom' && seo.customRobotsTxt.trim()) {
    return seo.customRobotsTxt.trim() + '\n';
  }
  const lines = ['User-agent: *'];
  lines.push(seo?.robotsMode === 'disallow' ? 'Disallow: /' : 'Allow: /');
  if (project.protection?.blockAiCrawlers) {
    for (const bot of AI_CRAWLER_AGENTS) {
      lines.push('', `User-agent: ${bot}`, 'Disallow: /');
    }
  }
  if (seo?.baseUrl?.trim()) {
    lines.push('', `Sitemap: ${cleanBaseUrl(seo.baseUrl)}/sitemap.xml`);
  }
  return lines.join('\n') + '\n';
}

export function compileRedirectsFile(project: KaalonProject): string {
  const rules = project.seo?.redirects ?? [];
  const allowedStatuses = new Set([301, 302, 307, 308, 410]);
  return (
    rules
      .map((r) => {
        const from = r.from.trim().replace(/\s+/g, '');
        const to = r.to.trim().replace(/\s+/g, '');
        const status = allowedStatuses.has(Number(r.status)) ? Number(r.status) : 301;
        if (!from.startsWith('/')) return '';
        if (status === 410) return `${from} /410.html 410${r.force ? '!' : ''}`;
        if (!to) return '';
        return `${from} ${to} ${status}${r.force ? '!' : ''}`;
      })
      .filter(Boolean)
      .join('\n') + (rules.length > 0 ? '\n' : '')
  );
}

export function compilePageJsonLd(project: KaalonProject, page: KaalonPage): string {
  const base = project.seo?.baseUrl?.trim() ? cleanBaseUrl(project.seo.baseUrl) : '';
  const type = page.seo?.jsonLdType || 'WebPage';
  const payload: Record<string, string> = {
    '@context': 'https://schema.org',
    '@type': type,
    name: page.seo?.ogTitle?.trim() || page.title || page.name || project.manifest.name,
    description: page.seo?.description?.trim() || `${project.manifest.name} — ${page.name}`,
  };
  if (base) {
    const slug = page.filename === 'index.html' ? '' : page.filename;
    payload.url = slug ? `${base}/${slug}` : `${base}/`;
  }
  return JSON.stringify(payload).replace(/<\/script/gi, '<\\/script');
}

export function buildBoundCollectionSection(collection: CmsCollection): CanvasNode {
  const cleanSlug =
    collection.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || 'items';
  const fields = collection.fields.length > 0 ? collection.fields : ['title', 'summary'];
  const previewRows = collection.items.slice(0, 3);
  const cards: CanvasNode[] = (previewRows.length > 0
    ? previewRows
    : [{ [fields[0]]: `${collection.name} Item 1`, [fields[1] || 'summary']: 'Add rows inside Enterprise Studio > CMS Collections.' }]
  ).map((row, idx) => {
    const titleVal = row[fields[0]] || `${collection.name} #${idx + 1}`;
    const bodyVal = fields[1] ? row[fields[1]] || '' : '';
    const cardChildren: CanvasNode[] = [
      {
        id: createNodeId('h3'),
        tag: 'h3',
        label: 'Entry Title',
        text: titleVal,
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '18px', color: '#f3f4f6' } },
        children: [],
      },
      {
        id: createNodeId('p'),
        tag: 'p',
        label: 'Entry Summary',
        text: bodyVal,
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '14px', color: '#9ca3af', 'line-height': '1.5' } },
        children: [],
      },
    ];
    return {
      id: createNodeId('article'),
      tag: 'article',
      label: `CMS Card ${idx + 1}`,
      attrs: {},
      styles: {
        desktop: {
          padding: '20px',
          background: '#14161d',
          border: '1px solid #252834',
          'border-radius': '10px',
          display: 'flex',
          'flex-direction': 'column',
          gap: '8px',
        },
      },
      children: cardChildren,
    };
  });

  return {
    id: createNodeId('section'),
    tag: 'section',
    label: `CMS Collection: ${collection.name}`,
    attrs: { 'data-kaalon-collection': cleanSlug },
    styles: {
      desktop: {
        padding: '48px 24px',
        display: 'grid',
        'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '20px',
        'max-width': '1140px',
        margin: '0 auto',
        width: '100%',
      },
    },
    binding: {
      source: 'rest',
      method: 'GET',
      endpoint: `data/${cleanSlug}.json`,
      responsePath: 'items',
      bindTarget: 'list',
      trigger: 'load',
      fallbackText: `${collection.name} (${collection.items.length} entries)`,
      loadingText: `Loading ${collection.name}...`,
    },
    children: cards,
  };
}

export interface ReadinessIssue {
  id: string;
  category: 'Accessibility' | 'SEO' | 'Performance' | 'Links';
  severity: 'error' | 'warning';
  pageName: string;
  nodeId?: string;
  message: string;
  autoFixable: boolean;
}

function walkSubtree(node: CanvasNode, fn: (n: CanvasNode) => void): void {
  fn(node);
  for (const child of node.children) walkSubtree(child, fn);
}

export function auditEnterpriseReadiness(project: KaalonProject): {
  score: number;
  issues: ReadinessIssue[];
} {
  const issues: ReadinessIssue[] = [];
  const validPages = new Set(project.pages.map((p) => p.filename));
  const seenHtmlIds = new Map<string, string>();

  if (!project.seo?.baseUrl?.trim()) {
    issues.push({
      id: 'seo-base-url',
      category: 'SEO',
      severity: 'warning',
      pageName: 'Site-wide',
      message: 'Set a Production Base URL in Enterprise Studio > SEO to emit sitemap.xml and canonical URLs.',
      autoFixable: false,
    });
  }

  for (const page of project.pages) {
    if (!page.title?.trim()) {
      issues.push({
        id: `seo-title-${page.id}`,
        category: 'SEO',
        severity: 'error',
        pageName: page.name,
        message: `Page "${page.name}" is missing an HTML <title>.`,
        autoFixable: true,
      });
    }
    if (!page.seo?.description?.trim()) {
      issues.push({
        id: `seo-desc-${page.id}`,
        category: 'SEO',
        severity: 'warning',
        pageName: page.name,
        message: `Page "${page.name}" has no meta description configured.`,
        autoFixable: true,
      });
    }

    let hasH1 = false;
    let imgIndex = 0;

    walkSubtree(page.root, (node) => {
      if (node.tag === 'h1') hasH1 = true;

      const htmlId = node.attrs.id?.trim();
      if (htmlId) {
        const key = `${page.id}:${htmlId}`;
        if (seenHtmlIds.has(key)) {
          issues.push({
            id: `dup-id-${node.id}`,
            category: 'Accessibility',
            severity: 'warning',
            pageName: page.name,
            nodeId: node.id,
            message: `Duplicate HTML id="${htmlId}" found on "${page.name}".`,
            autoFixable: false,
          });
        } else {
          seenHtmlIds.set(key, node.id);
        }
      }

      if (node.tag === 'img') {
        imgIndex += 1;
        if (!node.attrs.alt?.trim()) {
          issues.push({
            id: `img-alt-${node.id}`,
            category: 'Accessibility',
            severity: 'error',
            pageName: page.name,
            nodeId: node.id,
            message: `Image "${node.label || node.id}" on "${page.name}" is missing alt text.`,
            autoFixable: true,
          });
        }
        if (imgIndex > 1 && !node.attrs.loading) {
          issues.push({
            id: `img-lazy-${node.id}`,
            category: 'Performance',
            severity: 'warning',
            pageName: page.name,
            nodeId: node.id,
            message: `Image "${node.label || node.id}" on "${page.name}" is missing loading="lazy".`,
            autoFixable: true,
          });
        }
        if ((node.attrs.src?.length ?? 0) > 250_000) {
          issues.push({
            id: `img-size-${node.id}`,
            category: 'Performance',
            severity: 'warning',
            pageName: page.name,
            nodeId: node.id,
            message: `Inline image on "${page.name}" exceeds 250 KB; consider an external compressed asset.`,
            autoFixable: false,
          });
        }
      }

      if (node.tag === 'button' && !node.text?.trim() && !node.attrs['aria-label']?.trim() && node.children.length === 0) {
        issues.push({
          id: `btn-label-${node.id}`,
          category: 'Accessibility',
          severity: 'warning',
          pageName: page.name,
          nodeId: node.id,
          message: `Empty button "${node.label || node.id}" on "${page.name}" needs an aria-label.`,
          autoFixable: true,
        });
      }

      if ((node.tag === 'input' || node.tag === 'textarea' || node.tag === 'select') && !node.attrs['aria-label']?.trim() && !node.attrs.placeholder?.trim()) {
        issues.push({
          id: `input-label-${node.id}`,
          category: 'Accessibility',
          severity: 'warning',
          pageName: page.name,
          nodeId: node.id,
          message: `Form field "${node.label || node.id}" on "${page.name}" needs placeholder or aria-label.`,
          autoFixable: true,
        });
      }

      if (node.tag === 'a') {
        const href = (node.attrs.href ?? '').trim();
        if (
          href &&
          !href.startsWith('#') &&
          !href.startsWith('http://') &&
          !href.startsWith('https://') &&
          !href.startsWith('mailto:') &&
          !href.startsWith('tel:') &&
          href.endsWith('.html') &&
          !validPages.has(href.replace(/^\//, '').split('#')[0])
        ) {
          issues.push({
            id: `broken-link-${node.id}`,
            category: 'Links',
            severity: 'error',
            pageName: page.name,
            nodeId: node.id,
            message: `Broken internal link "${href}" on "${page.name}" has no matching project page.`,
            autoFixable: false,
          });
        }
        if (node.attrs.target === '_blank' && !(node.attrs.rel ?? '').includes('noopener')) {
          issues.push({
            id: `rel-opener-${node.id}`,
            category: 'Accessibility',
            severity: 'warning',
            pageName: page.name,
            nodeId: node.id,
            message: `External _blank link "${node.label || href}" is missing rel="noopener noreferrer".`,
            autoFixable: true,
          });
        }
      }
    });

    if (!hasH1 && page.root.children.length > 0) {
      issues.push({
        id: `missing-h1-${page.id}`,
        category: 'SEO',
        severity: 'warning',
        pageName: page.name,
        message: `Page "${page.name}" has content sections without an <h1> heading.`,
        autoFixable: false,
      });
    }
  }

  let penalty = 0;
  for (const item of issues) {
    penalty += item.severity === 'error' ? 10 : 4;
  }
  const score = Math.max(0, 100 - penalty);
  return { score, issues };
}

export function autoFixEnterpriseReadiness(project: KaalonProject): {
  project: KaalonProject;
  fixedCount: number;
} {
  const next = structuredClone(project);
  let fixedCount = 0;

  for (const page of next.pages) {
    if (!page.title?.trim()) {
      page.title = `${page.name || 'Page'} | ${next.manifest.name || 'Kaalon Site'}`;
      fixedCount += 1;
    }
    if (!page.seo?.description?.trim()) {
      page.seo = {
        ...(page.seo ?? {}),
        description: `${page.title || page.name} on ${next.manifest.name || 'this website'}.`,
      };
      fixedCount += 1;
    }

    let imgIndex = 0;
    walkSubtree(page.root, (node) => {
      if (node.tag === 'img') {
        imgIndex += 1;
        if (!node.attrs.alt?.trim()) {
          node.attrs.alt = node.label || 'Page visual preview';
          fixedCount += 1;
        }
        if (imgIndex > 1 && !node.attrs.loading) {
          node.attrs.loading = 'lazy';
          fixedCount += 1;
        }
      }
      if (node.tag === 'button' && !node.text?.trim() && !node.attrs['aria-label']?.trim() && node.children.length === 0) {
        node.attrs['aria-label'] = node.label || 'Action button';
        fixedCount += 1;
      }
      if ((node.tag === 'input' || node.tag === 'textarea' || node.tag === 'select') && !node.attrs['aria-label']?.trim() && !node.attrs.placeholder?.trim()) {
        node.attrs['aria-label'] = node.label || 'Input field';
        fixedCount += 1;
      }
      if (node.tag === 'a' && node.attrs.target === '_blank' && !(node.attrs.rel ?? '').includes('noopener')) {
        node.attrs.rel = 'noopener noreferrer';
        fixedCount += 1;
      }
    });
  }

  return { project: next, fixedCount };
}

export function hashAccessPasscode(passcode: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < passcode.length; i += 1) {
    h ^= passcode.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function safeHost(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9.-]/g, '');
}

export function compileDomainManifestJson(project: KaalonProject): string {
  const cfg = project.domains ?? DEFAULT_DOMAIN_NETWORK;
  const primary = safeHost(cfg.primaryDomain);
  const subs = (cfg.subdomains ?? []).map((s) => {
    const subPrefix = s.subdomain.trim().toLowerCase().replace(/[^a-z0-9.-]/g, '');
    const fqdn = primary ? `${subPrefix}.${primary}` : subPrefix;
    return {
      subdomain: subPrefix,
      host: fqdn,
      targetPath: s.targetPath || '/',
      visibility: s.visibility,
      sslMode: s.sslMode,
      corsEnabled: Boolean(s.corsEnabled),
      corsOrigin: s.corsOrigin || '*',
      linkedPageId: s.linkedPageId || null,
    };
  });
  return (
    JSON.stringify(
      {
        schemaVersion: 1,
        primaryDomain: primary,
        apexRedirectWww: cfg.apexRedirectWww,
        enforceHttps: cfg.enforceHttps,
        hstsMaxAgeDays: cfg.hstsMaxAgeDays,
        linkedDomains: (cfg.linkedDomains ?? []).map(safeHost).filter(Boolean),
        edgeProvider: cfg.edgeProvider,
        subdomains: subs,
      },
      null,
      2
    ) + '\n'
  );
}

export function compileNginxDomainsConf(project: KaalonProject): string {
  const cfg = project.domains ?? DEFAULT_DOMAIN_NETWORK;
  const primary = safeHost(cfg.primaryDomain) || 'example.com';
  const linked = (cfg.linkedDomains ?? []).map(safeHost).filter(Boolean);
  const allNames = [primary, ...(cfg.apexRedirectWww ? [`www.${primary}`] : []), ...linked].join(' ');
  const blocks: string[] = [
    `# Kaalon Generated Nginx Domain & Subdomain Routing`,
    `server {`,
    `  listen ${cfg.enforceHttps ? '443 ssl http2' : '80'};`,
    `  server_name ${allNames};`,
    `  root /var/www/kaalon-site;`,
    `  index index.html;`,
    cfg.hstsMaxAgeDays > 0
      ? `  add_header Strict-Transport-Security "max-age=${cfg.hstsMaxAgeDays * 86400}; includeSubDomains" always;`
      : '',
    `  location / {`,
    `    try_files $uri $uri/ /index.html;`,
    `  }`,
    `}`,
  ].filter(Boolean);

  for (const sub of cfg.subdomains ?? []) {
    const prefix = sub.subdomain.trim().toLowerCase().replace(/[^a-z0-9.-]/g, '');
    if (!prefix) continue;
    const host = prefix.includes('.') ? prefix : `${prefix}.${primary}`;
    const target = sub.targetPath.trim().replace(/^\/+/, '') || 'index.html';
    blocks.push(
      ``,
      `server {`,
      `  listen ${cfg.enforceHttps ? '443 ssl http2' : '80'};`,
      `  server_name ${host};`,
      `  root /var/www/kaalon-site;`,
      sub.corsEnabled
        ? `  add_header Access-Control-Allow-Origin "${(sub.corsOrigin || '*').replace(/"/g, '')}" always;`
        : '',
      `  location / {`,
      `    try_files $uri /${target} =404;`,
      `  }`,
      `}`
    );
  }
  return blocks.filter((line) => line !== undefined).join('\n') + '\n';
}

export function compileCaddyfile(project: KaalonProject): string {
  const cfg = project.domains ?? DEFAULT_DOMAIN_NETWORK;
  const primary = safeHost(cfg.primaryDomain) || 'example.com';
  const hosts = [primary, ...(cfg.apexRedirectWww ? [`www.${primary}`] : []), ...(cfg.linkedDomains ?? []).map(safeHost).filter(Boolean)];
  const lines: string[] = [
    `# Kaalon Generated Caddyfile`,
    `${hosts.join(', ')} {`,
    `  root * /srv/kaalon-site`,
    `  encode gzip zstd`,
    `  file_server`,
    `}`,
  ];
  for (const sub of cfg.subdomains ?? []) {
    const prefix = sub.subdomain.trim().toLowerCase().replace(/[^a-z0-9.-]/g, '');
    if (!prefix) continue;
    const host = prefix.includes('.') ? prefix : `${prefix}.${primary}`;
    const target = sub.targetPath.trim().replace(/^\/+/, '') || 'index.html';
    lines.push(
      ``,
      `${host} {`,
      `  root * /srv/kaalon-site`,
      `  try_files {path} /${target}`,
      sub.corsEnabled ? `  header Access-Control-Allow-Origin "${(sub.corsOrigin || '*').replace(/"/g, '')}"` : '',
      `  file_server`,
      `}`
    );
  }
  return lines.filter((l) => l !== '').join('\n') + '\n';
}

export function compileDomainCorsHeaders(project: KaalonProject): string {
  const cfg = project.domains ?? DEFAULT_DOMAIN_NETWORK;
  const primary = safeHost(cfg.primaryDomain);
  const lines: string[] = ['/*'];
  lines.push('  X-Frame-Options: SAMEORIGIN');
  lines.push('  X-Content-Type-Options: nosniff');
  lines.push('  Referrer-Policy: strict-origin-when-cross-origin');
  if (cfg.hstsMaxAgeDays > 0 && cfg.enforceHttps) {
    lines.push(`  Strict-Transport-Security: max-age=${cfg.hstsMaxAgeDays * 86400}; includeSubDomains`);
  }
  for (const sub of cfg.subdomains ?? []) {
    if (!sub.corsEnabled) continue;
    const target = sub.targetPath.startsWith('/') ? sub.targetPath : `/${sub.targetPath}`;
    const origin = sub.corsOrigin?.trim() || (primary ? `https://${primary}` : '*');
    lines.push('', target);
    lines.push(`  Access-Control-Allow-Origin: ${origin}`);
    lines.push('  Access-Control-Allow-Methods: GET, POST, OPTIONS');
  }
  return lines.join('\n') + '\n';
}

export function compilePageAccessRuntime(project: KaalonProject): string {
  const hasGatedPage = project.pages.some((p) => p.access && (p.access.visibility !== 'public' || Boolean(p.access.expiresAt)));
  if (!hasGatedPage) return '';
  return `/* Kaalon Page Access, Expiry & Passcode Gate */
document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  if (!body) return;
  const vis = body.getAttribute('data-kaalon-visibility') || 'public';
  const exp = body.getAttribute('data-kaalon-expires') || '';
  const loginPath = body.getAttribute('data-kaalon-login-path') || '/login.html';
  const denyRedirect = body.getAttribute('data-kaalon-redirect-deny') || '';
  const expectedHash = body.getAttribute('data-kaalon-passcode-hash') || '';

  const showGate = (titleText, msgText, askPasscode) => {
    Array.from(body.children).forEach((el) => { el.style.display = 'none'; });
    const wrap = document.createElement('div');
    wrap.setAttribute('data-kaalon-access-gate', 'true');
    wrap.style.cssText = 'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#0b0c10;color:#f3f4f6;font-family:Inter,system-ui,sans-serif;';
    const box = document.createElement('div');
    box.style.cssText = 'width:100%;max-width:400px;padding:24px;border-radius:10px;border:1px solid #262934;background:#14161d;display:flex;flex-direction:column;gap:12px;';
    const h2 = document.createElement('h2');
    h2.textContent = titleText;
    h2.style.cssText = 'margin:0;font-size:18px;font-weight:600;';
    const p = document.createElement('p');
    p.textContent = msgText;
    p.style.cssText = 'margin:0;font-size:14px;color:#9ca3af;line-height:1.5;';
    box.append(h2, p);
    if (askPasscode) {
      const form = document.createElement('form');
      form.style.cssText = 'display:flex;gap:8px;margin-top:4px;';
      const input = document.createElement('input');
      input.type = 'password';
      input.placeholder = 'Enter passcode';
      input.style.cssText = 'flex:1;height:38px;padding:0 12px;border-radius:6px;border:1px solid #2d313e;background:#0b0c10;color:#f3f4f6;';
      const btn = document.createElement('button');
      btn.type = 'submit';
      btn.textContent = 'Unlock';
      btn.style.cssText = 'height:38px;padding:0 16px;border-radius:6px;border:none;background:#3b82f6;color:#fff;font-weight:500;cursor:pointer;';
      const err = document.createElement('div');
      err.style.cssText = 'font-size:12px;color:#f87171;display:none;';
      form.append(input, btn);
      box.append(form, err);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let h = 0x811c9dc5;
        for (let i = 0; i < input.value.length; i += 1) { h ^= input.value.charCodeAt(i); h = Math.imul(h, 0x01000193); }
        const got = (h >>> 0).toString(16).padStart(8, '0');
        if (!expectedHash || got === expectedHash) {
          sessionStorage.setItem('kaalon_pass_' + location.pathname, got);
          wrap.remove();
          Array.from(body.children).forEach((el) => { el.style.display = ''; });
        } else {
          err.textContent = 'Incorrect passcode.';
          err.style.display = 'block';
        }
      });
    } else if (vis === 'auth') {
      const a = document.createElement('a');
      a.href = loginPath;
      a.textContent = 'Sign in to continue';
      a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;height:38px;padding:0 16px;border-radius:6px;background:#3b82f6;color:#fff;text-decoration:none;font-size:14px;font-weight:500;';
      box.appendChild(a);
    }
    wrap.appendChild(box);
    body.appendChild(wrap);
  };

  if (exp) {
    const ms = Date.parse(exp);
    if (Number.isFinite(ms) && Date.now() > ms) {
      if (denyRedirect) { location.replace(denyRedirect); return; }
      showGate('Page Expired', 'This page expired on ' + new Date(ms).toLocaleDateString() + '.', false);
      return;
    }
  }
  if (vis === 'private') {
    if (denyRedirect) { location.replace(denyRedirect); return; }
    showGate('Private Page', 'Access to this page is restricted to site administrators.', false);
  } else if (vis === 'auth') {
    const hasSession = Boolean(localStorage.getItem('kaalon_auth_token') || sessionStorage.getItem('kaalon_auth_token'));
    if (!hasSession) {
      showGate('Authentication Required', 'Please sign in before viewing this page.', false);
    }
  } else if (vis === 'passcode') {
    const saved = sessionStorage.getItem('kaalon_pass_' + location.pathname);
    if (!saved || (expectedHash && saved !== expectedHash)) {
      showGate('Protected Page', 'Enter the page passcode to continue.', true);
    }
  }
});`;
}

export function compileCookieConsentScript(policy?: CookiePolicyConfig): string {
  if (!policy || !policy.enabled) return '';
  const safeCfg = JSON.stringify({
    title: policy.bannerTitle || 'Cookie Preferences',
    message: policy.bannerMessage || 'This site uses cookies for core functionality.',
    policyUrl: policy.policyUrl || '/privacy.html',
    days: Math.max(1, Math.min(730, Number(policy.consentExpiryDays) || 180)),
    sameSite: policy.sameSite || 'Lax',
    secure: Boolean(policy.secureFlag),
  }).replace(/<\/script/gi, '<\\/script');

  return `/* Kaalon Cookie Consent Manager */
document.addEventListener('DOMContentLoaded', () => {
  const cfg = ${safeCfg};
  const key = 'kaalon_cookie_consent';
  if (document.cookie.includes(key + '=') || localStorage.getItem(key)) return;
  const bar = document.createElement('div');
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', cfg.title);
  bar.style.cssText = 'position:fixed;right:20px;bottom:20px;max-width:380px;z-index:9999;padding:16px;border-radius:10px;background:#14161d;color:#f3f4f6;border:1px solid #2b2f3c;box-shadow:0 16px 36px rgba(0,0,0,0.45);font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;';
  const title = document.createElement('strong');
  title.textContent = cfg.title;
  title.style.cssText = 'font-size:14px;';
  const msg = document.createElement('p');
  msg.textContent = cfg.message;
  msg.style.cssText = 'margin:0;font-size:12px;line-height:1.5;color:#b2b8c6;';
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;align-items:center;gap:8px;justify-content:flex-end;';
  const link = document.createElement('a');
  link.href = cfg.policyUrl;
  link.textContent = 'Policy';
  link.style.cssText = 'margin-right:auto;font-size:12px;color:#93c5fd;text-decoration:underline;';
  const declineBtn = document.createElement('button');
  declineBtn.type = 'button';
  declineBtn.textContent = 'Essential Only';
  declineBtn.style.cssText = 'height:32px;padding:0 12px;border-radius:6px;border:1px solid #303545;background:transparent;color:#d1d5db;font-size:12px;cursor:pointer;';
  const acceptBtn = document.createElement('button');
  acceptBtn.type = 'button';
  acceptBtn.textContent = 'Accept All';
  acceptBtn.style.cssText = 'height:32px;padding:0 12px;border-radius:6px;border:none;background:#3b82f6;color:#ffffff;font-size:12px;font-weight:500;cursor:pointer;';
  const save = (level) => {
    const exp = new Date(Date.now() + cfg.days * 86400000).toUTCString();
    const sec = cfg.secure && location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = key + '=' + level + '; expires=' + exp + '; path=/; SameSite=' + cfg.sameSite + sec;
    try { localStorage.setItem(key, level); } catch {}
    window.dispatchEvent(new CustomEvent('kaalon:consent', { detail: { level } }));
    bar.remove();
  };
  declineBtn.addEventListener('click', () => save('essential'));
  acceptBtn.addEventListener('click', () => save('all'));
  actions.append(link, declineBtn, acceptBtn);
  bar.append(title, msg, actions);
  document.body.appendChild(bar);
});`;
}

export function compileTrackingScript(
  tracking?: SiteTrackingConfig,
  cookiePolicy?: CookiePolicyConfig
): string {
  if (!tracking || !tracking.enabled) return '';
  const cfg = JSON.stringify({
    gaId: tracking.gaMeasurementId?.trim() || '',
    plausibleDomain: tracking.plausibleDomain?.trim() || '',
    posthogKey: tracking.posthogKey?.trim() || '',
    respectDnt: Boolean(tracking.respectDnt),
    trackPageViews: tracking.trackPageViews !== false,
    trackClicks: Boolean(tracking.trackClicks),
    requireConsent: Boolean(cookiePolicy?.enabled),
  }).replace(/<\/script/gi, '<\\/script');

  return `/* Kaalon Telemetry & Tracking Runtime */
document.addEventListener('DOMContentLoaded', () => {
  const cfg = ${cfg};
  if (cfg.respectDnt && (navigator.doNotTrack === '1' || window.doNotTrack === '1')) return;
  const start = () => {
    if (window.__kaalonTrackingStarted) return;
    window.__kaalonTrackingStarted = true;
    const events = (window.__kaalonEvents = window.__kaalonEvents || []);
    const record = (name, payload) => {
      events.push({ name, path: location.pathname, ts: Date.now(), ...payload });
      window.dispatchEvent(new CustomEvent('kaalon:track', { detail: { name, ...payload } }));
    };
    if (cfg.gaId) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.gaId);
      document.head.appendChild(s);
    }
    if (cfg.plausibleDomain) {
      const s = document.createElement('script');
      s.defer = true;
      s.setAttribute('data-domain', cfg.plausibleDomain);
      s.src = 'https://plausible.io/js/script.js';
      document.head.appendChild(s);
    }
    if (cfg.trackPageViews) record('pageview', { title: document.title });
    if (cfg.trackClicks) {
      document.addEventListener('click', (ev) => {
        const el = ev.target && ev.target.closest ? ev.target.closest('a,button,[data-track]') : null;
        if (el) record('click', { label: (el.getAttribute('data-track') || el.textContent || '').trim().slice(0, 80) });
      });
    }
  };
  if (cfg.requireConsent && localStorage.getItem('kaalon_cookie_consent') !== 'all') {
    window.addEventListener('kaalon:consent', (ev) => {
      if (ev.detail && ev.detail.level === 'all') start();
    });
  } else {
    start();
  }
});`;
}

export const DEFAULT_UI_CHROME: SiteUiChromeConfig = {
  scrollbar: {
    style: 'minimal',
    widthPx: 8,
    radiusPx: 999,
    trackColor: '#0b0c10',
    thumbColor: '#2b2f3d',
    thumbHoverColor: '#474e63',
  },
  dialog: {
    backdropColor: 'rgba(11, 13, 18, 0.65)',
    backdropBlurPx: 10,
    surfaceColor: '#14161d',
    borderColor: '#252936',
    textColor: '#f3f4f6',
    radiusPx: 10,
    maxWidthPx: 520,
    animation: 'scale',
  },
  toast: {
    position: 'bottom-right',
    style: 'solid',
    bgColor: '#14161d',
    textColor: '#f3f4f6',
    accentColor: '#3b82f6',
    radiusPx: 8,
    durationMs: 2800,
  },
  selection: {
    bgColor: 'rgba(59, 130, 246, 0.28)',
    textColor: '#ffffff',
    focusRingColor: '#3b82f6',
  },
};

export interface UiChromePreset {
  id: string;
  label: string;
  chrome: SiteUiChromeConfig;
}

export const UI_CHROME_PRESETS: UiChromePreset[] = [
  {
    id: 'medium-editorial',
    label: 'Editorial Print',
    chrome: {
      scrollbar: {
        style: 'editorial',
        widthPx: 7,
        radiusPx: 999,
        trackColor: 'transparent',
        thumbColor: '#cbd5e1',
        thumbHoverColor: '#64748b',
      },
      dialog: {
        backdropColor: 'rgba(255, 255, 255, 0.78)',
        backdropBlurPx: 8,
        surfaceColor: '#ffffff',
        borderColor: '#e6e6e6',
        textColor: '#242424',
        radiusPx: 8,
        maxWidthPx: 540,
        animation: 'scale',
      },
      toast: {
        position: 'bottom-center',
        style: 'pill',
        bgColor: '#191919',
        textColor: '#ffffff',
        accentColor: '#1a8917',
        radiusPx: 999,
        durationMs: 2600,
      },
      selection: {
        bgColor: 'rgba(26, 137, 23, 0.18)',
        textColor: '#242424',
        focusRingColor: '#1a8917',
      },
    },
  },
  {
    id: 'obsidian-hairline',
    label: 'Obsidian Hairline',
    chrome: structuredClone(DEFAULT_UI_CHROME),
  },
  {
    id: 'liquid-glass',
    label: 'Liquid Glass',
    chrome: {
      scrollbar: {
        style: 'pill',
        widthPx: 8,
        radiusPx: 999,
        trackColor: 'rgba(13, 14, 18, 0.45)',
        thumbColor: 'rgba(255, 255, 255, 0.28)',
        thumbHoverColor: 'rgba(255, 255, 255, 0.48)',
      },
      dialog: {
        backdropColor: 'rgba(8, 10, 15, 0.56)',
        backdropBlurPx: 18,
        surfaceColor: 'rgba(20, 22, 29, 0.84)',
        borderColor: 'rgba(255, 255, 255, 0.18)',
        textColor: '#f8fafc',
        radiusPx: 14,
        maxWidthPx: 560,
        animation: 'slide-up',
      },
      toast: {
        position: 'bottom-right',
        style: 'glass',
        bgColor: 'rgba(17, 19, 25, 0.78)',
        textColor: '#ffffff',
        accentColor: '#60a5fa',
        radiusPx: 999,
        durationMs: 3000,
      },
      selection: {
        bgColor: 'rgba(96, 165, 250, 0.3)',
        textColor: '#ffffff',
        focusRingColor: '#60a5fa',
      },
    },
  },
  {
    id: 'minimal-slate',
    label: 'Minimal Slate',
    chrome: {
      scrollbar: {
        style: 'minimal',
        widthPx: 6,
        radiusPx: 4,
        trackColor: '#f8fafc',
        thumbColor: '#cbd5e1',
        thumbHoverColor: '#94a3b8',
      },
      dialog: {
        backdropColor: 'rgba(15, 23, 42, 0.52)',
        backdropBlurPx: 6,
        surfaceColor: '#ffffff',
        borderColor: '#e2e8f0',
        textColor: '#0f172a',
        radiusPx: 6,
        maxWidthPx: 500,
        animation: 'fade',
      },
      toast: {
        position: 'top-right',
        style: 'solid',
        bgColor: '#0f172a',
        textColor: '#f8fafc',
        accentColor: '#2563eb',
        radiusPx: 6,
        durationMs: 2500,
      },
      selection: {
        bgColor: 'rgba(37, 99, 235, 0.2)',
        textColor: '#0f172a',
        focusRingColor: '#2563eb',
      },
    },
  },
];

function cleanCssColor(raw: string | undefined, fallback: string): string {
  const val = (raw ?? '').trim();
  if (!val || /[;{}<>]/.test(val)) return fallback;
  return val;
}

export function compileUiChromeCss(chrome?: SiteUiChromeConfig): string {
  if (!chrome) return '';
  const sb = chrome.scrollbar ?? DEFAULT_UI_CHROME.scrollbar;
  const dlg = chrome.dialog ?? DEFAULT_UI_CHROME.dialog;
  const tst = chrome.toast ?? DEFAULT_UI_CHROME.toast;
  const sel = chrome.selection ?? DEFAULT_UI_CHROME.selection;

  const sbWidth = Math.max(4, Math.min(20, Math.round(Number(sb.widthPx) || 8)));
  const sbHorizH = Math.max(4, Math.min(20, Math.round(Number(sb.horizontalHeightPx) || sbWidth)));
  const sbRad = Math.max(0, Math.min(999, Math.round(Number(sb.radiusPx) || 999)));
  const sbBorderPx = Math.max(0, Math.min(6, Math.round(Number(sb.thumbBorderPx ?? 2))));
  const sbThumbBorder = cleanCssColor(sb.thumbBorderColor || 'transparent', 'transparent');
  const sbTrackBorder = cleanCssColor(sb.trackBorderColor || 'transparent', 'transparent');
  const sbThumbActive = cleanCssColor(sb.thumbActiveColor || sb.thumbHoverColor, '#334155');
  const dlgRad = Math.max(0, Math.min(32, Math.round(Number(dlg.radiusPx) || 10)));
  const dlgBlur = Math.max(0, Math.min(36, Math.round(Number(dlg.backdropBlurPx) || 0)));
  const dlgMaxW = Math.max(320, Math.min(960, Math.round(Number(dlg.maxWidthPx) || 520)));
  const tstRad = Math.max(0, Math.min(999, Math.round(Number(tst.radiusPx) || 8)));

  const htmlExtras = [
    sb.smoothScroll ? 'scroll-behavior: smooth;' : '',
    sb.gutterStable ? 'scrollbar-gutter: stable;' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const sbCss =
    sb.style === 'hidden'
      ? `* { scrollbar-width: none; }\n*::-webkit-scrollbar { display: none; }`
      : `${htmlExtras ? `html { ${htmlExtras} }\n` : ''}` +
        `* { scrollbar-width: ${sbWidth <= 7 ? 'thin' : 'auto'}; scrollbar-color: ${cleanCssColor(sb.thumbColor, '#64748b')} ${cleanCssColor(sb.trackColor, 'transparent')}; }\n` +
        `*::-webkit-scrollbar { width: ${sbWidth}px; height: ${sbHorizH}px; }\n` +
        `*::-webkit-scrollbar-track { background: ${cleanCssColor(sb.trackColor, 'transparent')};${sbTrackBorder !== 'transparent' ? ` border-left: 1px solid ${sbTrackBorder};` : ''} }\n` +
        `*::-webkit-scrollbar-thumb { background: ${cleanCssColor(sb.thumbColor, '#64748b')}; border-radius: ${sbRad}px; border: ${sbBorderPx}px solid ${sbThumbBorder}; background-clip: content-box;${sb.autoHide ? ' opacity: 0.45;' : ''} }\n` +
        `*::-webkit-scrollbar-thumb:hover { background: ${cleanCssColor(sb.thumbHoverColor, '#475569')}; opacity: 1; }\n` +
        `*::-webkit-scrollbar-thumb:active { background: ${sbThumbActive}; }`;

  const posCss =
    tst.position === 'bottom-center'
      ? 'left: 50%; bottom: 20px; transform: translateX(-50%);'
      : tst.position === 'top-center'
        ? 'left: 50%; top: 20px; transform: translateX(-50%);'
        : tst.position === 'top-right'
          ? 'right: 20px; top: 20px;'
          : 'right: 20px; bottom: 20px;';

  const glassExtra =
    tst.style === 'glass'
      ? 'backdrop-filter: blur(14px) saturate(160%); -webkit-backdrop-filter: blur(14px) saturate(160%); border: 1px solid rgba(255, 255, 255, 0.22);'
      : `border: 1px solid ${cleanCssColor(tst.accentColor, '#3b82f6')};`;

  const dlgGlassExtra = dlgBlur > 0 ? `backdrop-filter: blur(${dlgBlur}px); -webkit-backdrop-filter: blur(${dlgBlur}px);` : '';

  return `/* Kaalon Designed UI Chrome: Scrollbar, Selection, Custom Dialogs & Toasts */
${sbCss}

::selection {
  background: ${cleanCssColor(sel.bgColor, 'rgba(59,130,246,0.28)')};
  color: ${cleanCssColor(sel.textColor, 'inherit')};
}

:focus-visible {
  outline: 2px solid ${cleanCssColor(sel.focusRingColor, '#3b82f6')};
  outline-offset: 2px;
}

.kaalon-custom-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 12000;
  background: ${cleanCssColor(dlg.backdropColor, 'rgba(11,13,18,0.65)')};
  ${dlgGlassExtra}
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.kaalon-custom-dialog-backdrop[hidden] {
  display: none !important;
}

.kaalon-custom-dialog {
  width: min(${dlgMaxW}px, 100%);
  max-height: min(86vh, 760px);
  overflow-y: auto;
  background: ${cleanCssColor(dlg.surfaceColor, '#14161d')};
  color: ${cleanCssColor(dlg.textColor, '#f3f4f6')};
  border: 1px solid ${cleanCssColor(dlg.borderColor, '#252936')};
  border-radius: ${dlgRad}px;
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.34);
  padding: 22px 24px;
}

.kaalon-custom-toast-host {
  position: fixed;
  ${posCss}
  z-index: 12100;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.kaalon-custom-toast {
  pointer-events: auto;
  padding: 10px 16px;
  background: ${cleanCssColor(tst.bgColor, '#14161d')};
  color: ${cleanCssColor(tst.textColor, '#f3f4f6')};
  border-radius: ${tstRad}px;
  ${glassExtra}
  font-size: 13px;
  font-weight: 500;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .kaalon-custom-dialog,
  .kaalon-custom-toast {
    animation: none !important;
    transition: none !important;
  }
}${chrome.customChromeCss?.trim() ? `\n\n/* User Custom UI Chrome CSS */\n${chrome.customChromeCss.trim()}` : ''}`;
}

export function compileUiChromeRuntimeJs(chrome?: SiteUiChromeConfig): string {
  if (!chrome) return '';
  const durationMs = Math.max(1000, Math.min(12000, Math.round(Number(chrome.toast?.durationMs) || 2800)));

  return `/* Kaalon UI Chrome Runtime: Custom Toast & Accessible Dialog Controller */
(() => {
  let toastHost = null;
  const ensureHost = () => {
    if (toastHost && document.body.contains(toastHost)) return toastHost;
    toastHost = document.createElement('div');
    toastHost.className = 'kaalon-custom-toast-host';
    toastHost.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastHost);
    return toastHost;
  };
  const showToast = (msg) => {
    if (!msg) return;
    const host = ensureHost();
    const item = document.createElement('div');
    item.className = 'kaalon-custom-toast';
    item.textContent = String(msg);
    host.appendChild(item);
    window.setTimeout(() => { item.remove(); }, ${durationMs});
  };
  const openDialog = (idOrSelector) => {
    const sel = String(idOrSelector || '').trim();
    if (!sel) return false;
    const target = document.getElementById(sel) || document.querySelector('[data-kaalon-id="' + sel.replace(/"/g, '') + '"]') || document.querySelector(sel);
    if (!target) return false;
    target.hidden = false;
    target.setAttribute('aria-modal', 'true');
    const firstInput = target.querySelector('input, textarea, select, button');
    if (firstInput && typeof firstInput.focus === 'function') firstInput.focus();
    return true;
  };
  const closeDialog = (idOrEl) => {
    if (!idOrEl) {
      document.querySelectorAll('.kaalon-custom-dialog-backdrop').forEach((d) => { d.hidden = true; });
      return;
    }
    if (typeof idOrEl === 'string') {
      const target = document.getElementById(idOrEl) || document.querySelector('[data-kaalon-id="' + idOrEl.replace(/"/g, '') + '"]');
      if (target) target.hidden = true;
    } else if (idOrEl instanceof HTMLElement) {
      idOrEl.hidden = true;
    }
  };
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    if (!(t instanceof Element)) return;
    const openTrig = t.closest('[data-kaalon-open-dialog]');
    if (openTrig) {
      ev.preventDefault();
      openDialog(openTrig.getAttribute('data-kaalon-open-dialog') || '');
      return;
    }
    const closeTrig = t.closest('[data-kaalon-close-dialog]');
    if (closeTrig) {
      const dlg = closeTrig.closest('.kaalon-custom-dialog-backdrop');
      if (dlg) closeDialog(dlg);
      return;
    }
    if (t.classList.contains('kaalon-custom-dialog-backdrop')) {
      closeDialog(t);
    }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') closeDialog();
  });
  window.KaalonChrome = { toast: showToast, openDialog, closeDialog };
})();${chrome.customChromeJs?.trim() ? `\n\n/* User Custom UI Chrome JS */\ntry {\n${chrome.customChromeJs.trim()}\n} catch (_) {}` : ''}`;
}

export interface MockDatasetTemplate {
  id: 'medium-stories' | 'forum-threads' | 'wattpad-books' | 'authors-members' | 'commerce-products';
  label: string;
  slug: string;
  fields: string[];
  defaultTable: string;
  items: Record<string, string>[];
}

export const MOCK_DATASET_TEMPLATES: MockDatasetTemplate[] = [
  {
    id: 'medium-stories',
    label: 'Editorial Feature Stories',
    slug: 'stories',
    fields: ['slug', 'title', 'author', 'publication', 'topic', 'date', 'readTime', 'claps'],
    defaultTable: 'editorial_stories',
    items: [
      {
        slug: 'local-first-software',
        title: 'Why Local-First Software Feels Faster Than Cloud Apps',
        author: 'Maya Lin',
        publication: 'Systems Dispatch',
        topic: 'Engineering',
        date: 'Nov 28',
        readTime: '7 min read',
        claps: '412',
      },
      {
        slug: 'typography-that-disappears',
        title: 'The Case for Typography That Gets Out of the Way',
        author: 'Daniel Okafor',
        publication: 'Type & Grid',
        topic: 'Design',
        date: 'Nov 24',
        readTime: '5 min read',
        claps: '289',
      },
      {
        slug: 'small-teams-high-trust',
        title: 'How Small Engineering Teams Ship Without Endless Meetings',
        author: 'Hannah Cho',
        publication: 'Field Notes',
        topic: 'Culture',
        date: 'Nov 19',
        readTime: '6 min read',
        claps: '534',
      },
    ],
  },
  {
    id: 'forum-threads',
    label: 'Community Forum Threads',
    slug: 'forum-threads',
    fields: ['id', 'title', 'category', 'author', 'votes', 'replies', 'createdAt', 'summary'],
    defaultTable: 'community_threads',
    items: [
      {
        id: 'thr-sqlite-sync',
        title: 'Benchmarks: SQLite WAL mode vs IndexedDB for 50k local records',
        category: 'Engineering',
        author: 'David Park',
        votes: '84',
        replies: '14',
        createdAt: '2h ago',
        summary: 'Sharing read/write latency percentiles tested on desktop and mobile Chromium.',
      },
      {
        id: 'thr-editorial-type',
        title: 'What body font sizes and line heights do you use for long reading?',
        category: 'Design',
        author: 'Sofia Alvarez',
        votes: '61',
        replies: '19',
        createdAt: '5h ago',
        summary: 'Comparing 18px-21px Georgia, Charter, and system serif readability across 4K displays.',
      },
      {
        id: 'thr-serial-cadence',
        title: 'Weekly serialized chapters vs full volume drops for indie writers',
        category: 'Writing Craft',
        author: 'Elena Brooks',
        votes: '47',
        replies: '11',
        createdAt: '1d ago',
        summary: 'Reader retention patterns from six months of publishing 2,200-word installments.',
      },
    ],
  },
  {
    id: 'wattpad-books',
    label: 'Serialized Fiction Books',
    slug: 'wattpad-books',
    fields: ['id', 'title', 'author', 'genre', 'reads', 'votes', 'chapters', 'status', 'blurb'],
    defaultTable: 'serialized_books',
    items: [
      {
        id: 'bk-harbor-lights',
        title: 'Harbor Lights & Clockwork',
        author: 'Nadia Reyes',
        genre: 'Mystery',
        reads: '128.4K',
        votes: '9.2K',
        chapters: '14',
        status: 'Ongoing',
        blurb: 'A coastal archivist uncovers encrypted ship logs connecting three abandoned lighthouses.',
      },
      {
        id: 'bk-glass-botany',
        title: 'The Glass Botanist of Kyoto',
        author: 'Ren Sato',
        genre: 'Speculative Fiction',
        reads: '94.1K',
        votes: '7.4K',
        chapters: '18',
        status: 'Completed',
        blurb: 'Inside a winter conservatory where rare orchids preserve forgotten neighborhood memories.',
      },
      {
        id: 'bk-orbit-seven',
        title: 'Station Seven Relay',
        author: 'Tarek Haddad',
        genre: 'Sci-Fi',
        reads: '76.5K',
        votes: '6.1K',
        chapters: '9',
        status: 'Ongoing',
        blurb: 'A two-person communications crew intercepts an unscheduled acoustic signal from lunar orbit.',
      },
    ],
  },
  {
    id: 'authors-members',
    label: 'Authors & Members Directory',
    slug: 'authors-members',
    fields: ['handle', 'name', 'role', 'publication', 'followers', 'tier'],
    defaultTable: 'members',
    items: [
      { handle: 'mayalin', name: 'Maya Lin', role: 'Staff Systems Writer', publication: 'Systems Dispatch', followers: '14.2K', tier: 'Member' },
      { handle: 'dokafor', name: 'Daniel Okafor', role: 'Editorial Designer', publication: 'Type & Grid', followers: '9.8K', tier: 'Member' },
      { handle: 'nreyes', name: 'Nadia Reyes', role: 'Serial Fiction Author', publication: 'Fiction House', followers: '22.5K', tier: 'Founder' },
    ],
  },
  {
    id: 'commerce-products',
    label: 'Subscriptions & Digital Products',
    slug: 'commerce-products',
    fields: ['sku', 'name', 'price', 'interval', 'status', 'summary'],
    defaultTable: 'products',
    items: [
      { sku: 'folio-member-mo', name: 'Folio Monthly Membership', price: '$5', interval: 'monthly', status: 'active', summary: 'Full archive access and direct author revenue sharing.' },
      { sku: 'folio-member-yr', name: 'Folio Annual Membership', price: '$50', interval: 'yearly', status: 'active', summary: 'Twelve months of unlimited essays and serialized fiction.' },
    ],
  },
];

export function createMockCollection(
  templateId: MockDatasetTemplate['id'],
  options?: {
    sourceMode?: CmsSourceMode;
    endpoint?: string;
    tableName?: string;
    mockFallbackOnPreviewOnly?: boolean;
  }
): CmsCollection {
  const tpl = MOCK_DATASET_TEMPLATES.find((t) => t.id === templateId) ?? MOCK_DATASET_TEMPLATES[0];
  return {
    id: createNodeId('col'),
    name: tpl.label,
    slug: tpl.slug,
    fields: [...tpl.fields],
    items: tpl.items.map((row) => ({ ...row })),
    sourceMode: options?.sourceMode ?? 'static-mock',
    endpoint: options?.endpoint?.trim() || undefined,
    tableName: options?.tableName?.trim() || tpl.defaultTable,
    mockFallbackOnPreviewOnly: Boolean(options?.mockFallbackOnPreviewOnly),
  };
}

export function compileSiteContextMenuRuntime(cfg?: SiteContextMenuConfig): string {
  if (!cfg) return '';
  const enabledRules = (cfg.rules ?? []).filter((r) => r.enabled);
  const hasRestrictions =
    Boolean(cfg.restrictImagesOnly) ||
    Boolean(cfg.blockCopyPaste) ||
    Boolean(cfg.blockTextSelection) ||
    Boolean(cfg.blockDevToolsShortcuts);
  if (
    cfg.mode === 'browser-default' &&
    !hasRestrictions &&
    enabledRules.length === 0 &&
    !cfg.customCss?.trim() &&
    !cfg.customJs?.trim()
  ) {
    return '';
  }

  const serializeItems = (items: SiteContextMenuConfig['items']) =>
    (items ?? []).map((it) => ({
      id: it.id,
      label: it.label,
      action: it.action,
      value: it.value || '',
      shortcutHint: it.shortcutHint || '',
      sublabel: it.sublabel || '',
      logicStackId: it.logicStackId || '',
      webhookUrl: it.webhookUrl || '',
      customJs: it.customJs || '',
      dividerAfter: Boolean(it.dividerAfter),
    }));

  const serializeStyle = (cs?: SiteContextMenuConfig['customStyle']) =>
    cs
      ? {
          bgColor: cs.bgColor || '#0f1117',
          textColor: cs.textColor || '#f8fafc',
          borderColor: cs.borderColor || '#2e3446',
          accentColor: cs.accentColor || '#3b82f6',
          radiusPx: Math.max(0, Math.min(24, Number(cs.radiusPx) || 10)),
          blurPx: Math.max(0, Math.min(32, Number(cs.blurPx) || 14)),
        }
      : null;

  const payload = JSON.stringify({
    mode: cfg.mode,
    theme: cfg.theme || 'auto',
    customStyle: serializeStyle(cfg.customStyle),
    restrictImagesOnly: Boolean(cfg.restrictImagesOnly),
    blockCopyPaste: Boolean(cfg.blockCopyPaste),
    blockTextSelection: Boolean(cfg.blockTextSelection),
    blockDevToolsShortcuts: Boolean(cfg.blockDevToolsShortcuts),
    notice: cfg.customNotice?.trim() || '',
    customCss: cfg.customCss?.trim() || '',
    items: serializeItems(cfg.items),
    rules: enabledRules.map((r) => ({
      id: r.id,
      name: r.name,
      scope: r.scope,
      pageIds: r.pageIds ?? [],
      sectionSelector: r.sectionSelector || '',
      authTarget: r.authTarget || 'all',
      mode: r.mode,
      theme: r.theme || 'auto',
      restrictImagesOnly: Boolean(r.restrictImagesOnly),
      blockCopyPaste: Boolean(r.blockCopyPaste),
      blockTextSelection: Boolean(r.blockTextSelection),
      blockDevToolsShortcuts: Boolean(r.blockDevToolsShortcuts),
      notice: r.customNotice?.trim() || '',
      customCss: r.customCss?.trim() || '',
      customStyle: serializeStyle(r.customStyle),
      items: serializeItems(r.items),
    })),
  }).replace(/<\/script/gi, '<\\/script');

  return `/* Kaalon Published Visitor Context Menu & Scoped Content Controls */
document.addEventListener('DOMContentLoaded', () => {
  const cfg = ${payload};
  const pageId = document.body.dataset.kaalonPageId || '';
  const getAuthRole = () => {
    const raw = (document.documentElement.dataset.authState || localStorage.getItem('kaalon_auth_role') || '').toLowerCase();
    if (raw === 'admin') return 'admin';
    if (raw === 'authenticated' || raw === 'member' || localStorage.getItem('kaalon_auth_token')) return 'authenticated';
    return 'guest';
  };
  const ruleMatches = (rule, targetEl) => {
    if (rule.authTarget && rule.authTarget !== 'all') {
      const role = getAuthRole();
      if (rule.authTarget === 'authenticated' && role === 'guest') return false;
      if (rule.authTarget === 'guest' && role !== 'guest') return false;
      if (rule.authTarget === 'admin' && role !== 'admin') return false;
    }
    if ((rule.scope === 'page' || rule.scope === 'page-group') && rule.pageIds && rule.pageIds.length > 0) {
      if (!rule.pageIds.includes(pageId)) return false;
    }
    if (rule.scope === 'section' && rule.sectionSelector) {
      if (!targetEl || typeof targetEl.closest !== 'function' || !targetEl.closest(rule.sectionSelector)) return false;
    }
    return true;
  };
  const resolveProfile = (targetEl) => {
    for (let i = cfg.rules.length - 1; i >= 0; i--) {
      if (ruleMatches(cfg.rules[i], targetEl)) return cfg.rules[i];
    }
    return cfg;
  };

  const cssChunks = [cfg.customCss, ...cfg.rules.map((r) => r.customCss)].filter(Boolean);
  if (cssChunks.length > 0) {
    const styleEl = document.createElement('style');
    styleEl.textContent = cssChunks.join('\\n');
    document.head.appendChild(styleEl);
  }

  const pageProfile = resolveProfile(document.body);
  if (pageProfile.blockTextSelection) {
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
  }
  if (pageProfile.blockCopyPaste) {
    ['copy', 'cut', 'paste'].forEach((evt) => {
      document.addEventListener(evt, (e) => e.preventDefault());
    });
  }
  if (pageProfile.blockDevToolsShortcuts) {
    document.addEventListener('keydown', (e) => {
      const k = (e.key || '').toLowerCase();
      if (k === 'f12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === 'i' || k === 'j' || k === 'c')) || ((e.ctrlKey || e.metaKey) && k === 'u')) {
        e.preventDefault();
      }
    });
  }

  let menuEl = null;
  let toastEl = null;
  let lastContextTarget = null;
  const closeMenu = () => {
    if (menuEl) menuEl.hidden = true;
  };
  const showNotice = (msg) => {
    if (!msg) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:10002;padding:8px 12px;border-radius:6px;background:#0a0b0f;color:#f8fafc;border:1px solid #2e3446;font-size:12px;font-family:Inter,system-ui,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,0.45);';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.setTimeout(() => { if (toastEl) toastEl.hidden = true; }, 2200);
  };

  const buildMenu = (profile) => {
    if (menuEl) menuEl.remove();
    const isLight = profile.theme === 'light' || (profile.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
    menuEl = document.createElement('div');
    menuEl.className = 'kaalon-visitor-context-menu';
    menuEl.setAttribute('role', 'menu');
    menuEl.hidden = true;
    let bg = isLight ? '#f8fafc' : '#0a0b0f';
    let fg = isLight ? '#0b0d12' : '#f8fafc';
    let brd = isLight ? '#cbd5e1' : '#202431';
    let rad = '10px';
    let hoverBg = isLight ? 'rgba(37,99,235,0.1)' : 'rgba(59,130,246,0.18)';
    let extraCss = '';
    if (profile.theme === 'glass') {
      bg = 'rgba(10, 11, 15, 0.72)';
      fg = '#f8fafc';
      brd = 'rgba(255, 255, 255, 0.16)';
      extraCss = 'backdrop-filter:blur(16px) saturate(160%);-webkit-backdrop-filter:blur(16px) saturate(160%);';
    } else if (profile.theme === 'custom' && profile.customStyle) {
      bg = profile.customStyle.bgColor;
      fg = profile.customStyle.textColor;
      brd = profile.customStyle.borderColor;
      rad = profile.customStyle.radiusPx + 'px';
      hoverBg = profile.customStyle.accentColor + '26';
      if (profile.customStyle.blurPx > 0) {
        extraCss = 'backdrop-filter:blur(' + profile.customStyle.blurPx + 'px);-webkit-backdrop-filter:blur(' + profile.customStyle.blurPx + 'px);';
      }
    }
    menuEl.style.cssText = 'position:fixed;z-index:10001;min-width:228px;padding:6px;font-family:Inter,system-ui,sans-serif;box-shadow:0 18px 42px rgba(0,0,0,0.42);border-radius:' + rad + ';border:1px solid ' + brd + ';background:' + bg + ';color:' + fg + ';' + extraCss;

    (profile.items || []).forEach((it) => {
      if (it.action === 'separator') {
        const sep = document.createElement('div');
        sep.style.cssText = 'height:1px;margin:4px 4px;background:' + brd + ';';
        menuEl.appendChild(sep);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kaalon-visitor-context-item';
      btn.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:7px 10px;border:none;border-radius:6px;background:transparent;color:inherit;font-size:12.5px;cursor:pointer;';
      const lblWrap = document.createElement('span');
      lblWrap.style.cssText = 'display:flex;flex-direction:column;gap:1px;';
      const lblSpan = document.createElement('span');
      lblSpan.textContent = it.label;
      lblWrap.appendChild(lblSpan);
      if (it.sublabel) {
        const sub = document.createElement('span');
        sub.textContent = it.sublabel;
        sub.style.cssText = 'font-size:10.5px;opacity:0.62;';
        lblWrap.appendChild(sub);
      }
      btn.appendChild(lblWrap);
      if (it.shortcutHint) {
        const kbd = document.createElement('span');
        kbd.textContent = it.shortcutHint;
        kbd.style.cssText = 'font-family:ui-monospace,monospace;font-size:10.5px;opacity:0.65;';
        btn.appendChild(kbd);
      }
      btn.addEventListener('mouseenter', () => { btn.style.background = hoverBg; });
      btn.addEventListener('mouseleave', () => { btn.style.background = 'transparent'; });
      btn.addEventListener('click', () => {
        closeMenu();
        if (it.action === 'copy-url') {
          navigator.clipboard?.writeText(location.href).then(() => showNotice('Link copied')).catch(() => {});
        } else if (it.action === 'copy-selection') {
          const selText = (window.getSelection?.()?.toString() || '').trim();
          if (selText) navigator.clipboard?.writeText(selText).then(() => showNotice('Selection copied')).catch(() => {});
          else showNotice('No text selected');
        } else if (it.action === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (it.action === 'back') {
          history.back();
        } else if (it.action === 'forward') {
          history.forward();
        } else if (it.action === 'reload') {
          location.reload();
        } else if (it.action === 'print') {
          window.print();
        } else if (it.action === 'toggle-theme') {
          const cur = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.dataset.theme = cur;
          showNotice('Theme: ' + cur);
        } else if (it.action === 'mailto' && it.value) {
          const cleanMail = it.value.replace(/^mailto:/i, '').trim();
          if (cleanMail) location.assign('mailto:' + cleanMail);
        } else if (it.action === 'share') {
          if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => {});
          else navigator.clipboard?.writeText(location.href).catch(() => {});
        } else if (it.action === 'link' && it.value) {
          if (/^(https?:|\\/)/i.test(it.value)) location.assign(it.value);
        } else if (it.action === 'trigger-logic') {
          const stackId = it.logicStackId || it.value || '';
          window.dispatchEvent(new CustomEvent('kaalon:logic-trigger', { detail: { stackId, target: lastContextTarget } }));
          if (typeof window.__kaalonRunLogic === 'function' && stackId) window.__kaalonRunLogic(stackId);
          showNotice(it.label + ' triggered');
        } else if (it.action === 'webhook' && (it.webhookUrl || it.value)) {
          const url = it.webhookUrl || it.value;
          if (/^https?:\\/\\//i.test(url) || url.startsWith('/')) {
            fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'context_menu', label: it.label, page: location.pathname }) })
              .then(() => showNotice(it.label + ' sent'))
              .catch(() => showNotice('Webhook request failed'));
          }
        } else if (it.action === 'auth-action') {
          if (it.value === 'logout') {
            localStorage.removeItem('kaalon_auth_token');
            localStorage.removeItem('kaalon_auth_role');
            document.documentElement.dataset.authState = 'guest';
            showNotice('Signed out');
          } else {
            location.assign(it.value || '/login.html');
          }
        } else if (it.action === 'open-modal' && it.value) {
          const modal = document.querySelector('[data-kaalon-modal="' + it.value.replace(/"/g, '') + '"]') || document.querySelector(it.value);
          if (modal) modal.hidden = false;
        } else if (it.action === 'custom-js') {
          window.dispatchEvent(new CustomEvent('kaalon:context-custom-action', { detail: { id: it.id, value: it.value, customJs: it.customJs, target: lastContextTarget } }));
          const fn = window.__kaalonContextHandlers && window.__kaalonContextHandlers[it.value || it.id];
          if (typeof fn === 'function') fn(lastContextTarget);
        } else if (it.action === 'custom-event') {
          window.dispatchEvent(new CustomEvent('kaalon:context-action', { detail: { value: it.value, label: it.label, target: lastContextTarget } }));
        }
      });
      menuEl.appendChild(btn);
      if (it.dividerAfter) {
        const sep = document.createElement('div');
        sep.style.cssText = 'height:1px;margin:4px 4px;background:' + brd + ';';
        menuEl.appendChild(sep);
      }
    });
    document.body.appendChild(menuEl);
    return menuEl;
  };

  document.addEventListener('contextmenu', (e) => {
    const target = e.target;
    lastContextTarget = target;
    const profile = resolveProfile(target);
    if (profile.restrictImagesOnly) {
      if (target && target.tagName && (target.tagName.toLowerCase() === 'img' || target.tagName.toLowerCase() === 'video')) {
        e.preventDefault();
        if (profile.notice) showNotice(profile.notice);
      }
      if (profile.mode !== 'custom') return;
    }
    if (profile.mode === 'browser-default') {
      closeMenu();
      return;
    }
    if (profile.mode === 'disabled') {
      e.preventDefault();
      if (profile.notice) showNotice(profile.notice);
      return;
    }
    if (profile.mode === 'custom') {
      e.preventDefault();
      const m = buildMenu(profile);
      m.hidden = false;
      const r = m.getBoundingClientRect();
      const x = Math.max(8, Math.min(e.clientX, window.innerWidth - r.width - 8));
      const y = Math.max(8, Math.min(e.clientY, window.innerHeight - r.height - 8));
      m.style.left = x + 'px';
      m.style.top = y + 'px';
    }
  });
  document.addEventListener('click', closeMenu);
  window.addEventListener('resize', closeMenu);
});`;
}
