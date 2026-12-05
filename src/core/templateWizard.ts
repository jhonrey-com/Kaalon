import { createBlockNode, createNodeId } from './blocks';
import type { CertifiedTemplateMeta } from './certifiedTemplates';
import type {
  BackendKind,
  CanvasNode,
  CustomBackendConfig,
  KaalonProject,
  LogicStack,
} from './types';

export type WizardFeatureId =
  | '3d-scroll'
  | 'payments'
  | 'donations'
  | 'discounts'
  | 'membership-lock'
  | 'social-feed'
  | 'math-tools'
  | 'email-form'
  | 'live-matrix'
  | 'custom-dialog';

export type WizardAuthMode = 'none' | 'email-password' | 'oauth-magic' | 'members-only';
export type WizardDatabaseProvider =
  | 'none'
  | 'supabase'
  | 'firebase'
  | 'postgres'
  | 'mysql'
  | 'mongodb'
  | 'sqlite'
  | 'cloudflare-d1';

export interface TemplateWizardAnswers {
  siteName: string;
  tagline: string;
  heroHeadline: string;
  ctaLabel: string;
  contactEmail: string;
  accentColor: string;
  surfacePalette: 'light' | 'graphite' | 'obsidian';
  headerStyle: 'bar' | 'centered' | 'sidebar';
  features: WizardFeatureId[];
  hostingTarget: 'static' | 'vps' | 'node' | 'docker';
  domain?: string;
  language?: string;
  currency?: string;
  faviconSvg?: string;
  brandLogoSvg?: string;
  lockSharedHeaderFooter?: boolean;
  authMode?: WizardAuthMode;
  databaseProvider?: WizardDatabaseProvider;
  cloudflareEnabled?: boolean;
  turnstileSiteKey?: string;
  llmEndpoint?: string;
  paymentsEnabled?: boolean;
  backendTarget?: BackendKind;
}

export const WIZARD_FEATURE_OPTIONS: { id: WizardFeatureId; label: string; desc: string }[] = [
  { id: '3d-scroll', label: '3D Scroll Perspective Stage', desc: 'Adds hardware-accelerated 3D tilt depth section.' },
  { id: 'payments', label: 'Payment Checkout & Order Form', desc: 'Order form, promo field, and summary card.' },
  { id: 'donations', label: 'Donation & Sponsor Tiers', desc: 'Recurring contribution and sponsor buttons.' },
  { id: 'discounts', label: 'Discount & Coupon Banner', desc: 'Top promo strip with coupon code action.' },
  { id: 'membership-lock', label: 'Membership & Private Lock Gate', desc: 'Passcode-protected member access section.' },
  { id: 'social-feed', label: 'Social Feed & Post Composer', desc: 'Interactive member timeline and post composer.' },
  { id: 'math-tools', label: 'Math Formula & Estimator', desc: 'Structured equation display + safe live calculator.' },
  { id: 'email-form', label: 'Email Relay & Message Form', desc: 'Direct contact form wired to /api/mail.' },
  { id: 'live-matrix', label: 'Live Data Matrix & Telemetry', desc: 'Multi-region status and metric grid.' },
  { id: 'custom-dialog', label: 'Custom Modal Dialog Trigger', desc: 'Native <dialog> modal with open/close trigger.' },
];

const FEATURE_SECTION_MAP: Record<WizardFeatureId, string> = {
  '3d-scroll': 'scroll-3d-stage',
  payments: 'payment-checkout-full',
  donations: 'donation-campaign',
  discounts: 'discount-offer-banner',
  'membership-lock': 'private-content-lock',
  'social-feed': 'social-feed-composer',
  'math-tools': 'math-calculator-section',
  'email-form': 'email-contact-hub',
  'live-matrix': 'live-matrix-dashboard',
  'custom-dialog': 'custom-dialog-showcase',
};

function sanitizeHex(raw: string): string {
  const clean = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : '#2563eb';
}

function applyPaletteToTree(node: CanvasNode, surface: 'light' | 'graphite' | 'obsidian', accent: string): void {
  const bg =
    surface === 'light' ? '#ffffff' : surface === 'graphite' ? '#16181d' : '#08080a';
  const cardBg =
    surface === 'light' ? '#f8fafc' : surface === 'graphite' ? '#1e222b' : '#0d0e12';
  const fg = surface === 'light' ? '#111827' : '#f3f4f6';
  const muted = surface === 'light' ? '#4b5563' : '#9ca3af';
  const border = surface === 'light' ? '#d1d5db' : '#2a2f3d';

  const d = node.styles.desktop;
  if (node.tag === 'body') {
    d.background = bg;
    d.color = fg;
  } else if (d.background === '#0b0c10' || d.background === '#08080a') {
    d.background = bg;
  } else if (d.background === '#0d0e12' || d.background === '#14161d') {
    d.background = cardBg;
  }
  if (d.color === '#f3f4f6' || d.color === '#ffffff') {
    if (d.background !== accent && d.background !== '#3b82f6' && d.background !== '#10b981' && d.background !== '#f59e0b') {
      d.color = fg;
    }
  }
  if (d.color === '#9ca3af') d.color = muted;
  if (d.border?.includes('#21232b') || d.border?.includes('#181a22')) {
    d.border = `1px solid ${border}`;
  }
  if (d.background === '#3b82f6' || d.background === '#10b981' || d.background === '#f59e0b') {
    d.background = accent;
    d.color = '#ffffff';
  }
  if (node.customCode?.html?.includes('<svg')) {
    node.customCode.html = node.customCode.html.replace(/#(3b82f6|10b981|f59e0b)/gi, accent);
  }
  for (const child of node.children) {
    applyPaletteToTree(child, surface, accent);
  }
}

export function applySetupAnswersToExistingProject(
  baseProject: KaalonProject,
  answers: TemplateWizardAnswers
): KaalonProject {
  const project = structuredClone(baseProject);
  const accent = sanitizeHex(answers.accentColor);
  const siteName = answers.siteName.trim() || project.manifest.name || 'Untitled Site';

  project.manifest.name = siteName;
  project.manifest.updatedAt = new Date().toISOString();

  const prevDeps = project.manifest.dependencies ?? {
    includeKaalonUi: true,
    cdnLinks: [],
    npmPackages: [],
    connectors: [],
  };

  const dbProvider = answers.databaseProvider ?? 'none';
  const dbMap: Record<WizardDatabaseProvider, string> = {
    none: 'none',
    supabase: 'postgres',
    firebase: 'mongodb',
    postgres: 'postgres',
    mysql: 'mysql',
    mongodb: 'mongodb',
    sqlite: 'sqlite',
    'cloudflare-d1': 'd1',
  };

  const prevBackends = prevDeps.customBackends ?? [];
  const nextBackends: CustomBackendConfig[] =
    dbProvider !== 'none' || answers.backendTarget
      ? [
          {
            name: 'Primary Backend',
            kind: answers.backendTarget ?? (answers.cloudflareEnabled ? 'cloudflare-workers' : 'static'),
            baseUrl: answers.llmEndpoint?.trim() || '/api',
            database: dbMap[dbProvider] || 'none',
            envKey: 'KAALON_API_TOKEN',
          },
          ...prevBackends.filter((b) => b.name !== 'Primary Backend'),
        ]
      : prevBackends;

  project.manifest.dependencies = {
    ...prevDeps,
    includeKaalonUi: true,
    cdnLinks: prevDeps.cdnLinks ?? [],
    npmPackages: prevDeps.npmPackages ?? [],
    connectors: prevDeps.connectors ?? [],
    customBackends: nextBackends,
    cloudflare: answers.cloudflareEnabled
      ? {
          projectName: siteName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          turnstileSiteKey: answers.turnstileSiteKey?.trim() || prevDeps.cloudflare?.turnstileSiteKey || '',
          d1Database: dbProvider === 'cloudflare-d1' ? 'kaalon_db' : prevDeps.cloudflare?.d1Database,
          kvNamespace: prevDeps.cloudflare?.kvNamespace || 'KAALON_KV',
          r2Bucket: prevDeps.cloudflare?.r2Bucket,
        }
      : prevDeps.cloudflare,
  };

  project.manifest.backend =
    answers.backendTarget && answers.backendTarget !== 'static'
      ? { kind: answers.backendTarget, framework: answers.backendTarget === 'node-ts' ? 'Express' : undefined }
      : answers.hostingTarget === 'node'
        ? { kind: 'node-ts', framework: 'Express' }
        : { kind: 'static' };

  if (answers.faviconSvg?.trim().includes('<svg')) {
    project.files['favicon.svg'] = answers.faviconSvg.trim();
  } else if (project.files['favicon.svg']) {
    project.files['favicon.svg'] = project.files['favicon.svg'].replace(/#(3b82f6|10b981|f59e0b)/gi, accent);
  }

  for (const page of project.pages) {
    applyPaletteToTree(page.root, answers.surfacePalette, accent);

    const header = page.root.children.find((c) => c.tag === 'header');
    if (header && header.children[0]) {
      const inner = header.children[0];
      if (answers.headerStyle === 'centered') {
        inner.styles.desktop['flex-direction'] = 'column';
        inner.styles.desktop['justify-content'] = 'center';
      }
      const replaceBrand = (n: CanvasNode) => {
        if (n.label === 'Brand Text' || n.label === 'Copyright') {
          n.text = n.label === 'Copyright' ? `${siteName} (${answers.contactEmail || 'Built with Kaalon'})` : siteName;
        }
        if (answers.brandLogoSvg?.trim().includes('<svg') && n.label === 'Custom Logo' && n.customCode) {
          n.customCode.html = answers.brandLogoSvg.trim();
        }
        n.children.forEach(replaceBrand);
      };
      replaceBrand(page.root);
    }
  }

  if (answers.lockSharedHeaderFooter && project.pages[0]) {
    const firstPage = project.pages[0];
    const firstHeader = firstPage.root.children.find((c) => c.tag === 'header');
    const firstFooter = firstPage.root.children.find((c) => c.tag === 'footer');
    project.sharedRegions = {
      header: firstHeader
        ? {
            role: 'header',
            sourcePageId: firstPage.id,
            sourceNodeId: firstHeader.id,
            scope: 'all',
            pageIds: [],
            locked: true,
          }
        : project.sharedRegions?.header,
      footer: firstFooter
        ? {
            role: 'footer',
            sourcePageId: firstPage.id,
            sourceNodeId: firstFooter.id,
            scope: 'all',
            pageIds: [],
            locked: true,
          }
        : project.sharedRegions?.footer,
    };
  }

  const home = project.pages[0];
  if (home) {
    const updateHero = (n: CanvasNode, depth: number): boolean => {
      if (n.tag === 'h1' && answers.heroHeadline.trim()) {
        n.text = answers.heroHeadline.trim();
        return true;
      }
      if (depth < 4) {
        for (const c of n.children) {
          if (updateHero(c, depth + 1)) return true;
        }
      }
      return false;
    };
    updateHero(home.root, 0);

    if (answers.tagline.trim()) {
      const findSubtitle = (n: CanvasNode): boolean => {
        if (n.tag === 'p' && n.text && n.text.length > 20 && !n.label.includes('Copyright')) {
          n.text = answers.tagline.trim();
          return true;
        }
        return n.children.some(findSubtitle);
      };
      findSubtitle(home.root);
    }

    if (answers.ctaLabel.trim()) {
      const findCta = (n: CanvasNode): boolean => {
        if (n.tag === 'a' && n.styles.desktop.background === accent) {
          n.text = answers.ctaLabel.trim();
          return true;
        }
        return n.children.some(findCta);
      };
      findCta(home.root);
    }

    const footerIdx = home.root.children.findIndex((c) => c.tag === 'footer');
    const insertAt = footerIdx >= 0 ? footerIdx : home.root.children.length;

    const featureSet = new Set<WizardFeatureId>(answers.features);
    if (answers.paymentsEnabled) featureSet.add('payments');

    const addedStacks: LogicStack[] = [];
    for (const feat of featureSet) {
      const secId = FEATURE_SECTION_MAP[feat];
      const secNode = createBlockNode(secId);
      if (!secNode) continue;
      applyPaletteToTree(secNode, answers.surfacePalette, accent);
      home.root.children.splice(insertAt, 0, secNode);

      if (feat === 'email-form') {
        const frm = findFirstByTag(secNode, 'form');
        if (frm) {
          addedStacks.push({
            id: createNodeId('ls'),
            name: 'Send Email Form Relay',
            event: { id: createNodeId('ev'), kind: 'event-submit', params: { targetId: frm.id } },
            blocks: [{ id: createNodeId('lb'), kind: 'action-send-email', params: { endpoint: '/api/mail', formId: frm.id } }],
          });
        }
      } else if (feat === 'custom-dialog') {
        const dlgNode = createBlockNode('custom-dialog');
        if (dlgNode) {
          home.root.children.splice(insertAt + 1, 0, dlgNode);
          const trigger = findFirstByTag(secNode, 'a') ?? findFirstByTag(secNode, 'button');
          if (trigger) {
            addedStacks.push({
              id: createNodeId('ls'),
              name: 'Open Custom Dialog',
              event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: trigger.id } },
              blocks: [{ id: createNodeId('lb'), kind: 'action-open-dialog', params: { targetId: dlgNode.id } }],
            });
          }
        }
      }
    }
    project.logicStacks.push(...addedStacks);
  }

  return project;
}

export function applyTemplateWizardAnswers(
  template: CertifiedTemplateMeta,
  answers: TemplateWizardAnswers
): KaalonProject {
  return applySetupAnswersToExistingProject(template.build(), answers);
}

function findFirstByTag(node: CanvasNode, tag: string): CanvasNode | null {
  if (node.tag === tag) return node;
  for (const c of node.children) {
    const found = findFirstByTag(c, tag);
    if (found) return found;
  }
  return null;
}
