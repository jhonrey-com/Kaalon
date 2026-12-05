import type { KaalonStore } from '../core/state';
import type { CanvasNode, KaalonProject } from '../core/types';
import { loginVps, probeVpsStatus } from '../core/vpsClient';
import {
  buildDefaultCustomPanelProject,
  REQUIRED_PANEL_SLOTS,
  restoreMissingPanelSlots,
  validateCustomPanelProject,
} from '../core/vpsPanelTemplate';
import { createKaalonLogo } from './brandLogo';
import { createIcon } from './icons';

type PanelTab =
  | 'overview'
  | 'sites'
  | 'dns'
  | 'ssl'
  | 'databases'
  | 'files'
  | 'env'
  | 'containers'
  | 'mail'
  | 'services'
  | 'crons'
  | 'firewall'
  | 'network'
  | 'logs'
  | 'tokens'
  | 'backups'
  | 'customize';

interface PanelSite {
  id: string;
  domain: string;
  docRoot: string;
  proxyTarget?: string;
  proxyEngine: 'caddy' | 'nginx';
  sslEnabled: boolean;
  vhostConfig: string;
  createdAt: string;
}

interface PanelDb {
  id: string;
  name: string;
  engine: 'postgresql' | 'mysql';
  username: string;
  rlsEnabled: boolean;
  connectionHint: string;
  createdAt: string;
}

interface PanelCron {
  id: string;
  label: string;
  schedule: string;
  command: string;
  enabled: boolean;
  createdAt: string;
}

interface PanelFirewallRule {
  id: string;
  port: number;
  protocol: 'tcp' | 'udp';
  action: 'allow' | 'deny';
  source: string;
  comment: string;
}

interface PanelService {
  name: string;
  status: 'running' | 'stopped';
  pid?: number | null;
  description: string;
}

interface PanelBackup {
  id: string;
  filename: string;
  label: string;
  bytes: number;
  createdAt: string;
}

interface PanelAuditEntry {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
}

interface PanelDnsRecord {
  id: string;
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'SRV' | 'CAA';
  name: string;
  value: string;
  ttl: number;
  createdAt: string;
}

interface PanelSslCert {
  id: string;
  domain: string;
  issuer: 'letsencrypt' | 'custom' | 'self-signed';
  autoRenew: boolean;
  status: string;
  expiresAt: string;
  createdAt: string;
}

interface PanelSiteFile {
  path: string;
  bytes: number;
  updatedAt: string;
}

interface PanelEnvVar {
  key: string;
  maskedValue: string;
  value?: string;
  updatedAt: string;
}

interface PanelSshKey {
  id: string;
  label: string;
  fingerprint: string;
  keyPreview: string;
  createdAt: string;
}

interface PanelVpnPeer {
  id: string;
  name: string;
  address: string;
  allowedIps: string;
  endpoint: string;
  clientConf: string;
  createdAt: string;
}

interface PanelContainer {
  id: string;
  name: string;
  image: string;
  port: number;
  restartPolicy: string;
  status: 'running' | 'stopped';
  composeYaml: string;
  createdAt: string;
}

interface PanelMailAccount {
  id: string;
  address: string;
  mode: 'mailbox' | 'forwarder';
  forwardTo: string;
  quotaMb: number;
  createdAt: string;
}

interface PanelRequestLog {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
}

interface PanelDiagnostics {
  panelOnly: boolean;
  disk: { totalGb: number; freeGb: number; usedPct: number };
  interfaces: { name: string; family: string; address: string }[];
  memoryRssMb: number;
  nodeVersion: string;
}

interface PanelApiToken {
  id: string;
  label: string;
  role: 'admin' | 'operator' | 'readonly';
  prefix: string;
  createdAt: string;
}

interface PanelOverviewHost {
  hostname: string;
  platform: string;
  arch: string;
  cpuCount: number;
  loadAvg: number[];
  totalMemMb: number;
  usedMemMb: number;
  uptimeSec: number;
  nodeVersion: string;
  publicHost: string;
}

export interface VpsPanelController {
  element: HTMLElement;
  refresh: () => void;
  open: (tab?: PanelTab) => void;
}

const LOCAL_PREVIEW_KEY = 'kaalon.vpsPanel.localPreview.v1';
const LOCAL_CUSTOM_DESIGN_KEY = 'kaalon.vpsPanel.customDesign.v1';
const UNSAFE_TAGS = new Set(['script', 'iframe', 'object', 'embed', 'frame', 'frameset', 'meta', 'link']);

interface LocalPreviewStore {
  sites: PanelSite[];
  databases: PanelDb[];
  crons: PanelCron[];
  dns: PanelDnsRecord[];
  ssl: PanelSslCert[];
  files: Record<string, string>;
  envVars: PanelEnvVar[];
  sshKeys: PanelSshKey[];
  vpnPeers: PanelVpnPeer[];
  containers: PanelContainer[];
  mailAccounts: PanelMailAccount[];
  apiTokens: PanelApiToken[];
  firewall: PanelFirewallRule[];
  services: PanelService[];
  backups: PanelBackup[];
  audit: PanelAuditEntry[];
}

function defaultLocalState(): LocalPreviewStore {
  return {
    sites: [],
    databases: [],
    crons: [],
    dns: [],
    ssl: [],
    files: { 'index.html': '<!doctype html>\n<html><body><h1>Site Ready</h1></body></html>\n' },
    envVars: [],
    sshKeys: [],
    vpnPeers: [],
    containers: [],
    mailAccounts: [],
    apiTokens: [],
    firewall: [
      { id: 'fw-22', port: 22, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'SSH' },
      { id: 'fw-80', port: 80, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'HTTP' },
      { id: 'fw-443', port: 443, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'HTTPS' },
      { id: 'fw-8083', port: 8083, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'Kaalon Panel' },
    ],
    services: [
      { name: 'kaalon-panel', status: 'running', description: 'Kaalon VPS Panel & Studio HTTP server' },
      { name: 'caddy', status: 'running', description: 'Automatic TLS reverse proxy' },
      { name: 'postgresql', status: 'running', description: 'PostgreSQL 16 strict RLS database' },
      { name: 'redis', status: 'running', description: 'Redis cache & worker queue' },
      { name: 'sla-worker', status: 'running', description: 'CRM escalation cron worker' },
    ],
    backups: [],
    audit: [],
  };
}

function loadLocalPreview(): LocalPreviewStore {
  try {
    const raw = localStorage.getItem(LOCAL_PREVIEW_KEY);
    if (!raw) return defaultLocalState();
    const parsed = JSON.parse(raw) as Partial<LocalPreviewStore>;
    const base = defaultLocalState();
    return {
      sites: Array.isArray(parsed.sites) ? parsed.sites : base.sites,
      databases: Array.isArray(parsed.databases) ? parsed.databases : base.databases,
      crons: Array.isArray(parsed.crons) ? parsed.crons : base.crons,
      dns: Array.isArray(parsed.dns) ? parsed.dns : base.dns,
      ssl: Array.isArray(parsed.ssl) ? parsed.ssl : base.ssl,
      files: parsed.files && typeof parsed.files === 'object' ? parsed.files : base.files,
      envVars: Array.isArray(parsed.envVars) ? parsed.envVars : base.envVars,
      sshKeys: Array.isArray(parsed.sshKeys) ? parsed.sshKeys : base.sshKeys,
      vpnPeers: Array.isArray(parsed.vpnPeers) ? parsed.vpnPeers : base.vpnPeers,
      containers: Array.isArray(parsed.containers) ? parsed.containers : base.containers,
      mailAccounts: Array.isArray(parsed.mailAccounts) ? parsed.mailAccounts : base.mailAccounts,
      apiTokens: Array.isArray(parsed.apiTokens) ? parsed.apiTokens : base.apiTokens,
      firewall: Array.isArray(parsed.firewall) ? parsed.firewall : base.firewall,
      services: Array.isArray(parsed.services) ? parsed.services : base.services,
      backups: Array.isArray(parsed.backups) ? parsed.backups : base.backups,
      audit: Array.isArray(parsed.audit) ? parsed.audit : base.audit,
    };
  } catch {
    return defaultLocalState();
  }
}

function saveLocalPreview(state: LocalPreviewStore): void {
  try {
    localStorage.setItem(LOCAL_PREVIEW_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function loadLocalCustomDesign(): { enabled: boolean; project: KaalonProject | null; updatedAt: string | null } {
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOM_DESIGN_KEY);
    if (!raw) return { enabled: false, project: null, updatedAt: null };
    const parsed = JSON.parse(raw) as { enabled?: boolean; project?: KaalonProject | null; updatedAt?: string | null };
    return {
      enabled: Boolean(parsed.enabled),
      project: parsed.project ?? null,
      updatedAt: parsed.updatedAt ?? null,
    };
  } catch {
    return { enabled: false, project: null, updatedAt: null };
  }
}

function saveLocalCustomDesign(rec: { enabled: boolean; project: KaalonProject | null; updatedAt: string | null }): void {
  try {
    localStorage.setItem(LOCAL_CUSTOM_DESIGN_KEY, JSON.stringify(rec));
  } catch {
    // ignore storage errors
  }
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: 'same-origin', ...init });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function buildSafeCustomNode(node: CanvasNode): HTMLElement {
  const rawTag = (node.tag || 'div').toLowerCase();
  const safeTag = rawTag === 'body' ? 'div' : UNSAFE_TAGS.has(rawTag) ? 'div' : rawTag;
  const el = document.createElement(safeTag);

  if (node.attrs) {
    for (const [k, v] of Object.entries(node.attrs)) {
      if (k.startsWith('on') || k === 'srcdoc') continue;
      if (k === 'href' || k === 'src') {
        const lower = v.trim().toLowerCase();
        if (lower.startsWith('javascript:') || lower.startsWith('data:text/html')) continue;
      }
      el.setAttribute(k, v);
    }
  }

  const desktopStyles = node.styles?.desktop ?? {};
  for (const [prop, val] of Object.entries(desktopStyles)) {
    if (rawTag === 'body' && (prop === 'min-height' || prop === 'margin')) continue;
    el.style.setProperty(prop, val);
  }

  if (node.text && (!node.children || node.children.length === 0)) {
    el.textContent = node.text;
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      el.appendChild(buildSafeCustomNode(child));
    }
  }
  return el;
}

export function createVpsPanelView(
  store: KaalonStore,
  onNotify: (msg: string) => void
): VpsPanelController {
  const pageView = document.createElement('section');
  pageView.className = 'studio-section-view vps-panel-view';
  pageView.hidden = true;

  // 1. Centered login view shown strictly when VPS Mode requires authentication
  const authStage = document.createElement('div');
  authStage.className = 'vps-auth-stage';
  authStage.hidden = true;

  // 2. Standard 2-column Site Suite shell for built-in panel management
  const shell = document.createElement('div');
  shell.className = 'studio-section-shell';

  const sidebar = document.createElement('aside');
  sidebar.className = 'studio-section-sidebar';

  const sideHead = document.createElement('div');
  sideHead.className = 'studio-section-side-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('server', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'VPS Panel';
  titleWrap.appendChild(titleText);

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'tb-btn';
  backBtn.textContent = 'Back to Editor';
  backBtn.addEventListener('click', () => store.setStudioView('editor'));
  sideHead.append(titleWrap, backBtn);

  const navFilterInput = document.createElement('input');
  navFilterInput.type = 'search';
  navFilterInput.id = 'vps-nav-filter';
  navFilterInput.name = 'vps-nav-filter';
  navFilterInput.className = 'vps-side-search';
  navFilterInput.placeholder = 'Filter tools...';
  navFilterInput.ariaLabel = 'Filter control panel tools';

  const navList = document.createElement('nav');
  navList.className = 'studio-section-nav';

  const sideFooter = document.createElement('div');
  sideFooter.className = 'vps-side-footer';
  const sideFooterMeta = document.createElement('div');
  sideFooterMeta.className = 'ent-muted';
  sideFooterMeta.style.fontSize = '11.5px';
  const signOutBtn = document.createElement('button');
  signOutBtn.type = 'button';
  signOutBtn.className = 'tb-btn';
  signOutBtn.style.width = '100%';
  signOutBtn.style.justifyContent = 'center';
  signOutBtn.textContent = 'Sign Out';
  signOutBtn.hidden = true;
  signOutBtn.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    vpsAuthed = false;
    onNotify('Signed out of VPS Control Panel');
    renderCurrentMode();
  });
  sideFooter.append(sideFooterMeta, signOutBtn);

  sidebar.append(sideHead, navFilterInput, navList, sideFooter);

  const mainCol = document.createElement('div');
  mainCol.className = 'studio-section-main';

  const mainHeader = document.createElement('div');
  mainHeader.className = 'studio-section-main-head';
  const headTopRow = document.createElement('div');
  headTopRow.className = 'vps-head-top-row';
  const headTitles = document.createElement('div');
  const mainTitle = document.createElement('h2');
  mainTitle.className = 'studio-section-title';
  const mainDesc = document.createElement('p');
  mainDesc.className = 'studio-section-desc';
  headTitles.append(mainTitle, mainDesc);

  const headActions = document.createElement('div');
  headActions.className = 'vps-head-actions';
  const refreshBtn = document.createElement('button');
  refreshBtn.type = 'button';
  refreshBtn.className = 'tb-btn';
  refreshBtn.textContent = 'Refresh';

  const toggleCustomBtn = document.createElement('button');
  toggleCustomBtn.type = 'button';
  toggleCustomBtn.className = 'tb-btn';
  toggleCustomBtn.textContent = 'Custom View';
  toggleCustomBtn.hidden = true;

  const customizeTopBtn = document.createElement('button');
  customizeTopBtn.type = 'button';
  customizeTopBtn.className = 'tb-btn tb-btn-primary';
  customizeTopBtn.textContent = 'Edit Panel in Studio';
  headActions.append(refreshBtn, toggleCustomBtn, customizeTopBtn);
  headTopRow.append(headTitles, headActions);
  mainHeader.appendChild(headTopRow);

  const body = document.createElement('div');
  body.className = 'studio-section-content';
  mainCol.append(mainHeader, body);
  shell.append(sidebar, mainCol);

  // 3. Hydrated Custom Studio Panel Container
  const customWrap = document.createElement('div');
  customWrap.style.display = 'flex';
  customWrap.style.flexDirection = 'column';
  customWrap.style.flex = '1 1 auto';
  customWrap.style.minHeight = '0';
  customWrap.hidden = true;

  const customBar = document.createElement('div');
  customBar.className = 'vps-custom-bar';
  const customBarTitle = document.createElement('div');
  customBarTitle.className = 'modal-title-wrap';
  customBarTitle.appendChild(createIcon('server', 15));
  const customBarLabel = document.createElement('span');
  customBarLabel.textContent = 'Custom VPS Panel Layout (Hydrated from Studio)';
  customBarTitle.appendChild(customBarLabel);

  const customBarActions = document.createElement('div');
  customBarActions.className = 'vps-head-actions';
  const customBuiltinBtn = document.createElement('button');
  customBuiltinBtn.type = 'button';
  customBuiltinBtn.className = 'tb-btn';
  customBuiltinBtn.textContent = 'Built-In View';
  const customEditBtn = document.createElement('button');
  customEditBtn.type = 'button';
  customEditBtn.className = 'tb-btn';
  customEditBtn.textContent = 'Edit in Studio';
  const customResetBtn = document.createElement('button');
  customResetBtn.type = 'button';
  customResetBtn.className = 'tb-btn';
  customResetBtn.textContent = 'Reset Default';
  customBarActions.append(customBuiltinBtn, customEditBtn, customResetBtn);
  customBar.append(customBarTitle, customBarActions);

  const customHost = document.createElement('div');
  customHost.className = 'vps-custom-host';
  customWrap.append(customBar, customHost);

  pageView.append(authStage, shell, customWrap);

  let fieldSeq = 0;
  let activeTab: PanelTab = 'overview';
  let vpsMode = false;
  let vpsAuthed = false;
  let customDesignProject: KaalonProject | null = null;
  let customDesignEnabled = false;
  let useCustomView = false;

  let hostInfo: PanelOverviewHost = {
    hostname: 'localhost-preview',
    platform: 'linux',
    arch: 'x64',
    cpuCount: 4,
    loadAvg: [0.12, 0.18, 0.15],
    totalMemMb: 8192,
    usedMemMb: 1240,
    uptimeSec: 3600,
    nodeVersion: 'v20.x',
    publicHost: typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1',
  };
  let sites: PanelSite[] = [];
  let databases: PanelDb[] = [];
  let crons: PanelCron[] = [];
  let dnsRecords: PanelDnsRecord[] = [];
  let sslCerts: PanelSslCert[] = [];
  let siteFilesList: PanelSiteFile[] = [];
  let localFilesMap: Record<string, string> = {};
  let editingFilePath = '';
  let editingFileContent = '';
  let envVarsList: PanelEnvVar[] = [];
  let envRevealMap: Record<string, string> = {};
  let sshKeysList: PanelSshKey[] = [];
  let vpnPeersList: PanelVpnPeer[] = [];
  let containersList: PanelContainer[] = [];
  let mailAccountsList: PanelMailAccount[] = [];
  let requestLogsList: PanelRequestLog[] = [];
  let mailSubmissionsList: { receivedAt: string; from: string; subject: string; message: string }[] = [];
  let diagnosticsInfo: PanelDiagnostics = {
    panelOnly: false,
    disk: { totalGb: 0, freeGb: 0, usedPct: 0 },
    interfaces: [],
    memoryRssMb: 0,
    nodeVersion: 'v20.x',
  };
  let apiTokensList: PanelApiToken[] = [];
  let lastCreatedToken = '';
  let navFilterQuery = '';
  let firewall: PanelFirewallRule[] = [];
  let services: PanelService[] = [];
  let backups: PanelBackup[] = [];
  let audit: PanelAuditEntry[] = [];

  const installerDraft = {
    repo: 'https://github.com/kaalon/kaalon.git',
    branch: 'main',
    bind: '0.0.0.0',
    port: '8083',
    hostname: 'panel.example.com',
  };

  const tabDefs: { id: PanelTab; group: string; label: string; desc: string }[] = [
    { id: 'overview', group: 'Server Status', label: 'Overview & Host', desc: 'Host metrics, disk & network diagnostics, quick actions, and GitHub installer.' },
    { id: 'logs', group: 'Server Status', label: 'Live Logs & Diagnostics', desc: 'Inspect recent /api HTTP requests, mail intake logs, and host interfaces.' },
    { id: 'sites', group: 'Hosting & Domains', label: 'Websites & SSL', desc: 'Manage hosted domains, document roots, reverse proxy targets, and Caddy/Nginx vhosts.' },
    { id: 'dns', group: 'Hosting & Domains', label: 'DNS Zones & Records', desc: 'Manage A, AAAA, CNAME, MX, SPF/TXT, and CAA records with BIND zone output.' },
    { id: 'ssl', group: 'Hosting & Domains', label: 'SSL / TLS Certificates', desc: 'Track Let\'s Encrypt, custom PEM, and internal VPN TLS certificates and renewals.' },
    { id: 'files', group: 'Hosting & Domains', label: 'File Manager', desc: 'Browse, edit, create, and remove hosted files safely inside the published web root.' },
    { id: 'databases', group: 'Data & Secrets', label: 'Databases (SQL)', desc: 'Provision PostgreSQL 16 (Strict RLS) and MySQL 8.4 databases with least-privilege users.' },
    { id: 'env', group: 'Data & Secrets', label: 'Env & Secrets Vault', desc: 'Store masked server environment variables safely without writing secret values into logs.' },
    { id: 'containers', group: 'Operations', label: 'Containers & Apps', desc: 'Deploy Docker Compose app workloads alongside the panel with start/stop/restart actions.' },
    { id: 'mail', group: 'Operations', label: 'Mail & Forwarders', desc: 'Configure domain mailboxes, catch-all routes, and SMTP forwarding targets.' },
    { id: 'services', group: 'Operations', label: 'Services & Audit', desc: 'Control managed Linux services and inspect administrative audit logs.' },
    { id: 'crons', group: 'Operations', label: 'Cron Scheduler', desc: 'Configure recurring background jobs for SLA escalation, backups, and queues.' },
    { id: 'firewall', group: 'Operations', label: 'Firewall (UFW)', desc: 'Control inbound TCP/UDP ports allowed through host packet filters.' },
    { id: 'network', group: 'Operations', label: 'SSH Keys & VPN Peers', desc: 'Manage operator SSH public keys and generate WireGuard VPN client configs.' },
    { id: 'tokens', group: 'System & Access', label: 'API Tokens & Access', desc: 'Issue hashed bearer tokens (admin, operator, readonly) and revoke compromised keys.' },
    { id: 'backups', group: 'System & Access', label: 'Backups & Installer', desc: 'Create panel snapshots and build your GitHub or local panel-only installer command.' },
    { id: 'customize', group: 'System & Access', label: 'Customize Panel UI', desc: 'Redesign this control panel inside Kaalon Visual Studio with protected slot checks.' },
  ];

  function deriveRawInstallerUrl(): string {
    const clean = installerDraft.repo.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
    const m = clean.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)$/i);
    const branch = installerDraft.branch.trim() || 'main';
    if (m) {
      return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${branch}/infra/vps/kaalon-install.sh`;
    }
    return `https://raw.githubusercontent.com/<owner>/<repo>/${branch}/infra/vps/kaalon-install.sh`;
  }

  function buildInstallCommand(): string {
    const parts = [
      'sudo bash infra/vps/kaalon-install.sh',
      `--repo ${installerDraft.repo.trim() || 'https://github.com/kaalon/kaalon.git'}`,
      `--branch ${installerDraft.branch.trim() || 'main'}`,
      `--bind ${installerDraft.bind.trim() || '0.0.0.0'}`,
      `--port ${installerDraft.port.trim() || '8083'}`,
      `--hostname ${installerDraft.hostname.trim() || 'panel.example.com'}`,
    ];
    return parts.join(' \\\n  ');
  }

  function buildGithubInstallCommand(): string {
    const rawUrl = deriveRawInstallerUrl();
    const repo = installerDraft.repo.trim() || 'https://github.com/kaalon/kaalon.git';
    const branch = installerDraft.branch.trim() || 'main';
    const bind = installerDraft.bind.trim() || '0.0.0.0';
    const port = installerDraft.port.trim() || '8083';
    const host = installerDraft.hostname.trim() || 'panel.example.com';
    return `curl -fsSL ${rawUrl} | \\\n  sudo bash -s -- --repo ${repo} --branch ${branch} --bind ${bind} --port ${port} --hostname ${host}`;
  }

  function makeCopyBtn(label: string, getText: () => string, noticeMsg: string): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tb-btn';
    b.textContent = label;
    b.addEventListener('click', () => {
      void navigator.clipboard?.writeText(getText());
      onNotify(noticeMsg);
    });
    return b;
  }

  function makeField(labelText: string, control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): HTMLElement {
    fieldSeq += 1;
    const id = control.id || `vps-field-${fieldSeq}`;
    control.id = id;
    if (!control.name) control.name = id;

    const wrap = document.createElement('div');
    wrap.className = 'ent-field';
    const lbl = document.createElement('label');
    lbl.className = 'ent-field-label';
    lbl.htmlFor = id;
    lbl.textContent = labelText;
    wrap.append(lbl, control);
    return wrap;
  }

  function makeCheckbox(labelText: string, checked: boolean): { label: HTMLLabelElement; input: HTMLInputElement } {
    fieldSeq += 1;
    const id = `vps-chk-${fieldSeq}`;
    const label = document.createElement('label');
    label.className = 'ent-check-row';
    label.htmlFor = id;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = id;
    input.name = id;
    input.checked = checked;
    label.append(input, document.createTextNode(labelText));
    return { label, input };
  }

  function formatBytes(n: number): string {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function refreshAuditFromVps(): Promise<void> {
    if (!vpsMode || !vpsAuthed) return;
    const au = await apiJson<{ audit: PanelAuditEntry[] }>('/api/panel/audit');
    audit = au.audit;
  }

  async function syncFromServer(): Promise<void> {
    const status = await probeVpsStatus();
    vpsMode = status.vpsMode;
    vpsAuthed = status.authenticated;

    if (vpsMode && !vpsAuthed) {
      renderCurrentMode();
      return;
    }

    if (vpsMode && vpsAuthed) {
      const [ov, st, db, cr, fw, sv, bk, au, cd, dn, sl, fl, ev, nw, ct, ml, lg, dg, tk] = await Promise.all([
        apiJson<{ host: PanelOverviewHost }>('/api/panel/overview'),
        apiJson<{ sites: PanelSite[] }>('/api/panel/sites'),
        apiJson<{ databases: PanelDb[] }>('/api/panel/databases'),
        apiJson<{ crons: PanelCron[] }>('/api/panel/crons'),
        apiJson<{ rules: PanelFirewallRule[] }>('/api/panel/firewall'),
        apiJson<{ services: PanelService[] }>('/api/panel/services'),
        apiJson<{ backups: PanelBackup[] }>('/api/panel/backups'),
        apiJson<{ audit: PanelAuditEntry[] }>('/api/panel/audit'),
        apiJson<{ enabled: boolean; project: KaalonProject | null }>('/api/panel/custom-design'),
        apiJson<{ records: PanelDnsRecord[] }>('/api/panel/dns'),
        apiJson<{ certs: PanelSslCert[] }>('/api/panel/ssl'),
        apiJson<{ files: PanelSiteFile[] }>('/api/panel/files'),
        apiJson<{ vars: PanelEnvVar[] }>('/api/panel/env'),
        apiJson<{ sshKeys: PanelSshKey[]; vpnPeers: PanelVpnPeer[] }>('/api/panel/network'),
        apiJson<{ containers: PanelContainer[] }>('/api/panel/containers'),
        apiJson<{ mailAccounts: PanelMailAccount[] }>('/api/panel/mail'),
        apiJson<{ logs: PanelRequestLog[]; mailSubmissions: { receivedAt: string; from: string; subject: string; message: string }[] }>('/api/panel/logs'),
        apiJson<PanelDiagnostics>('/api/panel/diagnostics'),
        apiJson<{ tokens: PanelApiToken[] }>('/api/panel/tokens'),
      ]);
      hostInfo = ov.host;
      sites = st.sites;
      databases = db.databases;
      crons = cr.crons;
      firewall = fw.rules;
      services = sv.services;
      backups = bk.backups;
      audit = au.audit;
      dnsRecords = dn.records;
      sslCerts = sl.certs;
      siteFilesList = fl.files;
      envVarsList = ev.vars;
      sshKeysList = nw.sshKeys;
      vpnPeersList = nw.vpnPeers;
      containersList = ct.containers;
      mailAccountsList = ml.mailAccounts;
      requestLogsList = lg.logs;
      mailSubmissionsList = lg.mailSubmissions;
      diagnosticsInfo = dg;
      apiTokensList = tk.tokens;
      customDesignProject = cd.project;
      customDesignEnabled = Boolean(cd.enabled && cd.project);
      if (customDesignEnabled) {
        useCustomView = true;
      }
    } else {
      const local = loadLocalPreview();
      sites = local.sites;
      databases = local.databases;
      crons = local.crons;
      dnsRecords = local.dns;
      sslCerts = local.ssl;
      localFilesMap = local.files;
      siteFilesList = Object.entries(local.files)
        .map(([p, c]) => ({ path: p, bytes: c.length, updatedAt: new Date().toISOString() }))
        .sort((a, b) => a.path.localeCompare(b.path));
      envVarsList = local.envVars;
      sshKeysList = local.sshKeys;
      vpnPeersList = local.vpnPeers;
      containersList = local.containers;
      mailAccountsList = local.mailAccounts;
      apiTokensList = local.apiTokens;
      firewall = local.firewall;
      services = local.services;
      backups = local.backups;
      audit = local.audit;
      const cd = loadLocalCustomDesign();
      customDesignProject = cd.project;
      customDesignEnabled = Boolean(cd.enabled && cd.project);
    }

    renderCurrentMode();
  }

  function persistLocalAndAudit(action: string, detail: string): void {
    const next: LocalPreviewStore = {
      sites,
      databases,
      crons,
      dns: dnsRecords,
      ssl: sslCerts,
      files: localFilesMap,
      envVars: envVarsList,
      sshKeys: sshKeysList,
      vpnPeers: vpnPeersList,
      containers: containersList,
      mailAccounts: mailAccountsList,
      apiTokens: apiTokensList,
      firewall,
      services,
      backups,
      audit: [
        { id: `aud-${Date.now().toString(36)}`, timestamp: new Date().toISOString(), action, detail },
        ...audit,
      ].slice(0, 200),
    };
    audit = next.audit;
    saveLocalPreview(next);
  }

  function openPanelDesignerInStudio(): void {
    const existing = customDesignProject ?? buildDefaultCustomPanelProject();
    store.loadProject(structuredClone(existing));
    store.setStudioView('editor');
    onNotify('Opened VPS Panel layout in Studio. Keep all 9 [data-kaalon-panel-slot] blocks intact.');
  }

  async function publishCurrentStudioProject(): Promise<void> {
    const candidate = structuredClone(store.getState().project);
    const check = validateCustomPanelProject(candidate);
    if (!check.valid) {
      onNotify(`Missing required panel slots: ${check.missingSlots.join(', ')}`);
      renderCurrentMode();
      return;
    }

    if (vpsMode && vpsAuthed) {
      await apiJson('/api/panel/custom-design', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: true, project: candidate }),
      });
      await refreshAuditFromVps();
    } else {
      saveLocalCustomDesign({
        enabled: true,
        project: candidate,
        updatedAt: new Date().toISOString(),
      });
      persistLocalAndAudit('panel.design.publish', 'Published custom VPS control panel layout');
    }

    customDesignProject = candidate;
    customDesignEnabled = true;
    useCustomView = true;
    onNotify('Published custom VPS Control Panel layout');
    renderCurrentMode();
  }

  async function resetCustomDesign(): Promise<void> {
    if (vpsMode && vpsAuthed) {
      await apiJson('/api/panel/custom-design', { method: 'DELETE' });
      await refreshAuditFromVps();
    } else {
      saveLocalCustomDesign({ enabled: false, project: null, updatedAt: null });
      persistLocalAndAudit('panel.design.reset', 'Reset VPS control panel to default UI');
    }
    customDesignProject = null;
    customDesignEnabled = false;
    useCustomView = false;
    onNotify('Reset VPS panel to default layout');
    renderCurrentMode();
  }

  function renderAuthGate(): void {
    authStage.replaceChildren();
    const card = document.createElement('div');
    card.className = 'vps-auth-card';

    const brand = document.createElement('div');
    brand.className = 'vps-auth-brand';
    brand.appendChild(createKaalonLogo(28));
    const title = document.createElement('h2');
    title.className = 'vps-auth-title';
    title.textContent = 'Sign In to Kaalon VPS Panel';
    brand.appendChild(title);

    const sub = document.createElement('p');
    sub.className = 'vps-auth-sub';
    sub.textContent =
      'Enter KAALON_ADMIN_PASSWORD from /etc/kaalon/panel.env or server startup logs to unlock domains, databases, services, firewall rules, backups, and panel customization.';

    const form = document.createElement('form');
    form.className = 'vps-auth-form';

    const pwInput = document.createElement('input');
    pwInput.type = 'password';
    pwInput.id = 'vps-admin-password';
    pwInput.name = 'vps-admin-password';
    pwInput.className = 'prop-input';
    pwInput.placeholder = 'Server admin password';
    pwInput.autocomplete = 'current-password';
    pwInput.required = true;

    const err = document.createElement('p');
    err.className = 'vps-auth-error';
    err.hidden = true;

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'tb-btn tb-btn-primary';
    submit.style.width = '100%';
    submit.style.justifyContent = 'center';
    submit.textContent = 'Sign In to Control Panel';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.hidden = true;
      const ok = await loginVps(pwInput.value);
      if (!ok) {
        err.textContent = 'Invalid admin password or rate limit reached.';
        err.hidden = false;
        return;
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kaalon:vps-ready', { detail: { connected: true } }));
      }
      onNotify('Signed in to VPS Control Panel');
      await syncFromServer();
    });

    form.append(makeField('Administrator Password', pwInput), err, submit);
    card.append(brand, sub, form);
    authStage.appendChild(card);
  }

  function renderTelemetrySection(target: HTMLElement): void {
    const metricsCard = document.createElement('div');
    metricsCard.className = 'ent-card';
    const mh = document.createElement('h4');
    mh.className = 'ent-card-title';
    mh.textContent = `Host Telemetry — ${hostInfo.hostname} (${hostInfo.platform}/${hostInfo.arch})`;
    const mGrid = document.createElement('div');
    mGrid.className = 'vps-metric-grid';

    const memPct = hostInfo.totalMemMb > 0 ? Math.min(100, Math.round((hostInfo.usedMemMb / hostInfo.totalMemMb) * 100)) : 0;
    const upHrs = Math.floor(hostInfo.uptimeSec / 3600);
    const runningCount = services.filter((s) => s.status === 'running').length;

    const makeMetric = (label: string, val: string, subText: string, pctBar?: number) => {
      const card = document.createElement('div');
      card.className = 'vps-metric-card';
      const l = document.createElement('div');
      l.className = 'vps-metric-label';
      l.textContent = label;
      const v = document.createElement('div');
      v.className = 'vps-metric-val';
      v.textContent = val;
      const s = document.createElement('div');
      s.className = 'vps-metric-sub';
      s.textContent = subText;
      card.append(l, v, s);
      if (typeof pctBar === 'number') {
        const track = document.createElement('div');
        track.className = 'vps-meter-track';
        const fill = document.createElement('div');
        fill.className = 'vps-meter-fill';
        fill.style.width = `${pctBar}%`;
        track.appendChild(fill);
        card.appendChild(track);
      }
      return card;
    };

    mGrid.append(
      makeMetric('CPU & Load Average', `${hostInfo.cpuCount} cores`, `1m load: ${hostInfo.loadAvg[0] ?? 0}`),
      makeMetric('Memory Allocation', `${memPct}%`, `${hostInfo.usedMemMb} / ${hostInfo.totalMemMb} MB`, memPct),
      makeMetric(
        'Disk Storage',
        diagnosticsInfo.disk.totalGb > 0 ? `${diagnosticsInfo.disk.usedPct}%` : 'n/a',
        diagnosticsInfo.disk.totalGb > 0
          ? `${diagnosticsInfo.disk.freeGb} GB free / ${diagnosticsInfo.disk.totalGb} GB`
          : `RSS ${diagnosticsInfo.memoryRssMb} MB`,
        diagnosticsInfo.disk.totalGb > 0 ? diagnosticsInfo.disk.usedPct : undefined
      ),
      makeMetric('System Uptime', `${upHrs}h`, `${runningCount}/${services.length} daemons · Node ${hostInfo.nodeVersion}`),
      makeMetric('Sites & Containers', `${sites.length} / ${containersList.length}`, `${sites.length} domains · ${containersList.length} containers`),
      makeMetric('Databases & VPN Peers', `${databases.length} / ${vpnPeersList.length}`, `${databases.length} DBs · ${vpnPeersList.length} peers`)
    );
    metricsCard.append(mh, mGrid);
    target.appendChild(metricsCard);
  }

  function renderOverview(target: HTMLElement): void {
    if (!vpsMode) {
      const notice = document.createElement('div');
      notice.className = 'ent-card';
      const np = document.createElement('p');
      np.className = 'ent-muted';
      np.textContent =
        'Running in local studio preview mode (stored in browser localStorage). Start `node server/index.mjs` or install via `sudo bash infra/vps/kaalon-install.sh` on Linux for live host persistence.';
      notice.appendChild(np);
      target.appendChild(notice);
    }

    renderTelemetrySection(target);

    const quickCard = document.createElement('div');
    quickCard.className = 'ent-card';
    const qh = document.createElement('h4');
    qh.className = 'ent-card-title';
    qh.textContent = 'Quick Server Actions';
    const qGrid = document.createElement('div');
    qGrid.className = 'vps-quick-grid';
    const jumpActions: { tab: PanelTab; label: string }[] = [
      { tab: 'sites', label: 'Add Website / Proxy' },
      { tab: 'dns', label: 'Manage DNS Records' },
      { tab: 'databases', label: 'Provision SQL DB' },
      { tab: 'containers', label: 'Deploy Container' },
      { tab: 'network', label: 'Add WireGuard Peer' },
      { tab: 'logs', label: 'Inspect Live Logs' },
      { tab: 'tokens', label: 'Issue API Token' },
      { tab: 'customize', label: 'Customize Panel UI' },
    ];
    for (const ja of jumpActions) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vps-quick-btn';
      b.textContent = ja.label;
      b.addEventListener('click', () => {
        activeTab = ja.tab;
        renderNav();
        renderBuiltInBody();
      });
      qGrid.appendChild(b);
    }
    quickCard.append(qh, qGrid);
    target.appendChild(quickCard);

    if (diagnosticsInfo.interfaces.length > 0) {
      const netCard = document.createElement('div');
      netCard.className = 'ent-card';
      const nh = document.createElement('h4');
      nh.className = 'ent-card-title';
      nh.textContent = `Detected Host Network Interfaces (${diagnosticsInfo.interfaces.length})`;
      const nList = document.createElement('div');
      nList.className = 'vps-item-list';
      for (const ifc of diagnosticsInfo.interfaces.slice(0, 8)) {
        const row = document.createElement('div');
        row.className = 'vps-audit-row';
        const left = document.createElement('span');
        left.textContent = `${ifc.name} (${ifc.family})`;
        const right = document.createElement('code');
        right.textContent = ifc.address;
        row.append(left, right);
        nList.appendChild(row);
      }
      netCard.append(nh, nList);
      target.appendChild(netCard);
    }

    const cmdCard = document.createElement('div');
    cmdCard.className = 'ent-card';
    const ch = document.createElement('div');
    ch.className = 'ent-row-between';
    const ct = document.createElement('h4');
    ct.className = 'ent-card-title';
    ct.textContent = 'GitHub One-Line VPS Installer (Panel-Only)';
    ch.append(ct, makeCopyBtn('Copy GitHub Command', buildGithubInstallCommand, 'Copied GitHub VPS install command'));
    const pre = document.createElement('pre');
    pre.className = 'ent-code-preview';
    pre.textContent = buildGithubInstallCommand();
    cmdCard.append(ch, pre);
    target.appendChild(cmdCard);
  }

  function renderSites(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add Hosted Website / Domain';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const domInp = document.createElement('input');
    domInp.type = 'text';
    domInp.className = 'prop-input';
    domInp.placeholder = 'app.example.com';

    const proxySel = document.createElement('select');
    proxySel.className = 'prop-select';
    for (const p of [
      { v: 'caddy', t: "Caddy 2 (Auto Let's Encrypt HTTPS)" },
      { v: 'nginx', t: 'Nginx + Certbot' },
    ]) {
      const o = document.createElement('option');
      o.value = p.v;
      o.textContent = p.t;
      proxySel.appendChild(o);
    }

    const upstreamInp = document.createElement('input');
    upstreamInp.type = 'url';
    upstreamInp.className = 'prop-input';
    upstreamInp.placeholder = 'http://127.0.0.1:4000 (blank for static)';

    const sslChk = makeCheckbox('Enable automatic HTTPS certificate', true);

    grid.append(
      makeField('Domain FQDN', domInp),
      makeField('Reverse Proxy', proxySel),
      makeField('Proxy Target (Optional)', upstreamInp),
      sslChk.label
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Create Website';
    addBtn.addEventListener('click', async () => {
      const domain = domInp.value.trim().toLowerCase();
      if (!domain) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ sites: PanelSite[] }>('/api/panel/sites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              domain,
              proxyEngine: proxySel.value,
              proxyTarget: upstreamInp.value.trim(),
              sslEnabled: sslChk.input.checked,
            }),
          });
          sites = out.sites;
          await refreshAuditFromVps();
        } else {
          const docRoot = `/var/lib/kaalon/sites/${domain}`;
          sites.unshift({
            id: `site-${Date.now().toString(36)}`,
            domain,
            docRoot,
            proxyTarget: upstreamInp.value.trim(),
            proxyEngine: proxySel.value === 'nginx' ? 'nginx' : 'caddy',
            sslEnabled: sslChk.input.checked,
            vhostConfig: `${domain} {\n  root * ${docRoot}\n  file_server\n}`,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('site.create', `Added website ${domain}`);
        }
        onNotify(`Added website ${domain}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create website');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Configured Websites (${sites.length})`;
    listCard.appendChild(lh);

    if (sites.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No domains added yet. Add a domain above or publish directly from Kaalon Studio.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const s of sites) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const title = document.createElement('div');
        title.className = 'vps-item-title';
        title.textContent = s.domain;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = `${s.proxyEngine.toUpperCase()}${s.sslEnabled ? ' · HTTPS' : ''}`;
        title.appendChild(pill);
        const sub = document.createElement('div');
        sub.className = 'vps-item-sub';
        sub.textContent = s.proxyTarget ? `Proxy -> ${s.proxyTarget}` : `DocRoot: ${s.docRoot}`;
        info.append(title, sub);

        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'tb-btn';
        editBtn.textContent = 'Edit in Studio';
        editBtn.addEventListener('click', () => store.setStudioView('editor'));
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ sites: PanelSite[] }>(`/api/panel/sites/${encodeURIComponent(s.id)}`, {
              method: 'DELETE',
            });
            sites = out.sites;
            await refreshAuditFromVps();
          } else {
            sites = sites.filter((x) => x.id !== s.id);
            persistLocalAndAudit('site.delete', `Removed website ${s.domain}`);
          }
          onNotify(`Removed ${s.domain}`);
          rerenderActiveView();
        });
        const copyBtn = makeCopyBtn('Copy Vhost', () => s.vhostConfig, `Copied ${s.proxyEngine} config for ${s.domain}`);
        acts.append(copyBtn, editBtn, delBtn);
        row.append(info, acts);

        const vhost = document.createElement('pre');
        vhost.className = 'ent-code-preview';
        vhost.textContent = s.vhostConfig;
        card.append(row, vhost);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    target.append(addCard, listCard);
  }

  function renderDatabases(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Provision SQL Database';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.className = 'prop-input';
    nameInp.placeholder = 'crm_prod';

    const engSel = document.createElement('select');
    engSel.className = 'prop-select';
    for (const oDef of [
      { v: 'postgresql', t: 'PostgreSQL 16 (Strict RLS)' },
      { v: 'mysql', t: 'MySQL 8.4 (InnoDB)' },
    ]) {
      const o = document.createElement('option');
      o.value = oDef.v;
      o.textContent = oDef.t;
      engSel.appendChild(o);
    }

    const userInp = document.createElement('input');
    userInp.type = 'text';
    userInp.className = 'prop-input';
    userInp.placeholder = 'crm_app_user';

    const rlsChk = makeCheckbox('Apply Kaalon 001-003 tenant RLS migrations', true);

    grid.append(
      makeField('Database Identifier', nameInp),
      makeField('Database Engine', engSel),
      makeField('Service Role Username', userInp),
      rlsChk.label
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Create Database';
    addBtn.addEventListener('click', async () => {
      const name = nameInp.value.trim().toLowerCase();
      if (!name) return;
      const username = userInp.value.trim().toLowerCase() || `${name}_app`;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ databases: PanelDb[] }>('/api/panel/databases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name,
              engine: engSel.value,
              username,
              rlsEnabled: rlsChk.input.checked,
            }),
          });
          databases = out.databases;
          await refreshAuditFromVps();
        } else {
          const engine = engSel.value === 'mysql' ? 'mysql' : 'postgresql';
          databases.unshift({
            id: `db-${Date.now().toString(36)}`,
            name,
            engine,
            username,
            rlsEnabled: rlsChk.input.checked,
            connectionHint:
              engine === 'postgresql'
                ? `postgres://${username}:<secret>@127.0.0.1:5432/${name}`
                : `mysql://${username}:<secret>@127.0.0.1:3306/${name}`,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('database.create', `Provisioned ${engine} database ${name}`);
        }
        onNotify(`Created database ${name}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create database');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Databases (${databases.length})`;
    listCard.appendChild(lh);

    if (databases.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No databases provisioned yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const d of databases) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const title = document.createElement('div');
        title.className = 'vps-item-title';
        title.textContent = d.name;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = `${d.engine.toUpperCase()}${d.rlsEnabled ? ' · RLS' : ''}`;
        title.appendChild(pill);
        const sub = document.createElement('div');
        sub.className = 'vps-item-sub';
        sub.textContent = `Role: ${d.username} · URI: ${d.connectionHint}`;
        info.append(title, sub);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ databases: PanelDb[] }>(`/api/panel/databases/${encodeURIComponent(d.id)}`, {
              method: 'DELETE',
            });
            databases = out.databases;
            await refreshAuditFromVps();
          } else {
            databases = databases.filter((x) => x.id !== d.id);
            persistLocalAndAudit('database.delete', `Removed database ${d.name}`);
          }
          onNotify(`Deleted database ${d.name}`);
          rerenderActiveView();
        });
        const copyUriBtn = makeCopyBtn('Copy URI', () => d.connectionHint, `Copied URI for ${d.name}`);
        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        acts.append(copyUriBtn, delBtn);
        row.append(info, acts);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    target.append(addCard, listCard);
  }

  function renderServices(target: HTMLElement): void {
    const svcCard = document.createElement('div');
    svcCard.className = 'ent-card';
    const sh = document.createElement('h4');
    sh.className = 'ent-card-title';
    sh.textContent = 'System Services';
    svcCard.appendChild(sh);

    const list = document.createElement('div');
    list.className = 'vps-item-list';
    for (const svc of services) {
      const card = document.createElement('div');
      card.className = 'vps-item-card';
      const row = document.createElement('div');
      row.className = 'vps-item-row';
      const info = document.createElement('div');
      info.className = 'vps-item-meta';
      const title = document.createElement('div');
      title.className = 'vps-item-title';
      title.textContent = svc.name;
      const pill = document.createElement('span');
      pill.className = `vps-status-pill ${svc.status === 'running' ? 'is-ok' : 'is-stopped'}`;
      pill.textContent = svc.status.toUpperCase();
      title.appendChild(pill);
      const sub = document.createElement('div');
      sub.className = 'vps-item-sub';
      sub.textContent = svc.description;
      info.append(title, sub);

      const acts = document.createElement('div');
      acts.className = 'vps-inline-actions';
      for (const act of ['restart', 'reload', svc.status === 'running' ? 'stop' : 'start'] as const) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tb-btn';
        b.textContent = act[0].toUpperCase() + act.slice(1);
        b.addEventListener('click', async () => {
          try {
            if (vpsMode && vpsAuthed) {
              const out = await apiJson<{ services: PanelService[] }>(
                `/api/panel/services/${encodeURIComponent(svc.name)}/action`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: act }),
                }
              );
              services = out.services;
              await refreshAuditFromVps();
            } else {
              svc.status = act === 'stop' ? 'stopped' : 'running';
              persistLocalAndAudit(`service.${act}`, `${act} executed for ${svc.name}`);
            }
            onNotify(`${act} executed on ${svc.name}`);
            rerenderActiveView();
          } catch (err) {
            onNotify(err instanceof Error ? err.message : 'Service action failed');
          }
        });
        acts.appendChild(b);
      }
      row.append(info, acts);
      card.appendChild(row);
      list.appendChild(card);
    }
    svcCard.appendChild(list);

    const auditCard = document.createElement('div');
    auditCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = `Audit Log (${audit.length})`;
    auditCard.appendChild(ah);

    if (audit.length === 0) {
      const p = document.createElement('p');
      p.className = 'ent-muted';
      p.textContent = 'No control panel actions logged yet.';
      auditCard.appendChild(p);
    } else {
      for (const entry of audit.slice(0, 25)) {
        const row = document.createElement('div');
        row.className = 'vps-audit-row';
        const left = document.createElement('span');
        left.textContent = `${entry.action} — ${entry.detail}`;
        const right = document.createElement('span');
        right.className = 'ent-muted';
        right.style.fontVariantNumeric = 'tabular-nums';
        right.textContent = entry.timestamp.replace('T', ' ').slice(0, 19);
        row.append(left, right);
        auditCard.appendChild(row);
      }
    }

    target.append(svcCard, auditCard);
  }

  function renderCrons(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add Recurring Cron Job';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const lblInp = document.createElement('input');
    lblInp.type = 'text';
    lblInp.className = 'prop-input';
    lblInp.placeholder = 'SLA Breach Escalation Scan';

    const schedInp = document.createElement('input');
    schedInp.type = 'text';
    schedInp.className = 'prop-input';
    schedInp.value = '*/5 * * * *';

    const cmdInp = document.createElement('input');
    cmdInp.type = 'text';
    cmdInp.className = 'prop-input';
    cmdInp.placeholder = 'node /opt/kaalon/sla-runner.mjs';

    grid.append(
      makeField('Job Label', lblInp),
      makeField('Cron Schedule (5 fields)', schedInp),
      makeField('Command', cmdInp)
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Add Cron Job';
    addBtn.addEventListener('click', async () => {
      const label = lblInp.value.trim();
      const schedule = schedInp.value.trim();
      const command = cmdInp.value.trim();
      if (!label || !command) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ crons: PanelCron[] }>('/api/panel/crons', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label, schedule, command }),
          });
          crons = out.crons;
          await refreshAuditFromVps();
        } else {
          crons.unshift({
            id: `cron-${Date.now().toString(36)}`,
            label,
            schedule,
            command,
            enabled: true,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('cron.create', `Added cron "${label}"`);
        }
        onNotify(`Scheduled cron ${label}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create cron job');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Scheduled Cron Jobs (${crons.length})`;
    listCard.appendChild(lh);

    if (crons.length === 0) {
      const p = document.createElement('p');
      p.className = 'ent-muted';
      p.textContent = 'No recurring cron jobs added yet.';
      listCard.appendChild(p);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const c of crons) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = `${c.label} (${c.schedule})`;
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = c.command;
        info.append(t, m);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ crons: PanelCron[] }>(`/api/panel/crons/${encodeURIComponent(c.id)}`, {
              method: 'DELETE',
            });
            crons = out.crons;
            await refreshAuditFromVps();
          } else {
            crons = crons.filter((x) => x.id !== c.id);
            persistLocalAndAudit('cron.delete', `Removed cron "${c.label}"`);
          }
          onNotify(`Removed cron ${c.label}`);
          rerenderActiveView();
        });
        row.append(info, delBtn);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    target.append(addCard, listCard);
  }

  function renderFirewall(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add Firewall Rule (UFW)';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const portInp = document.createElement('input');
    portInp.type = 'number';
    portInp.className = 'prop-input';
    portInp.min = '1';
    portInp.max = '65535';
    portInp.value = '5432';

    const protoSel = document.createElement('select');
    protoSel.className = 'prop-select';
    for (const p of ['tcp', 'udp']) {
      const o = document.createElement('option');
      o.value = p;
      o.textContent = p.toUpperCase();
      protoSel.appendChild(o);
    }

    const actSel = document.createElement('select');
    actSel.className = 'prop-select';
    for (const a of ['allow', 'deny']) {
      const o = document.createElement('option');
      o.value = a;
      o.textContent = a.toUpperCase();
      actSel.appendChild(o);
    }

    const srcInp = document.createElement('input');
    srcInp.type = 'text';
    srcInp.className = 'prop-input';
    srcInp.value = '10.0.0.0/8';

    const cmtInp = document.createElement('input');
    cmtInp.type = 'text';
    cmtInp.className = 'prop-input';
    cmtInp.placeholder = 'Internal DB subnet';

    grid.append(
      makeField('Port', portInp),
      makeField('Protocol', protoSel),
      makeField('Action', actSel),
      makeField('Source CIDR', srcInp),
      makeField('Comment', cmtInp)
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Add Firewall Rule';
    addBtn.addEventListener('click', async () => {
      const port = Number(portInp.value);
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ rules: PanelFirewallRule[] }>('/api/panel/firewall', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              port,
              protocol: protoSel.value,
              action: actSel.value,
              source: srcInp.value.trim(),
              comment: cmtInp.value.trim(),
            }),
          });
          firewall = out.rules;
          await refreshAuditFromVps();
        } else {
          firewall.unshift({
            id: `fw-${Date.now().toString(36)}`,
            port,
            protocol: protoSel.value === 'udp' ? 'udp' : 'tcp',
            action: actSel.value === 'deny' ? 'deny' : 'allow',
            source: srcInp.value.trim() || '0.0.0.0/0',
            comment: cmtInp.value.trim(),
          });
          persistLocalAndAudit('firewall.add', `${actSel.value.toUpperCase()} ${port}/${protoSel.value}`);
        }
        onNotify(`Added rule for port ${port}/${protoSel.value}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to add firewall rule');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Firewall Rules (${firewall.length})`;
    listCard.appendChild(lh);

    const list = document.createElement('div');
    list.className = 'vps-item-list';
    for (const r of firewall) {
      const card = document.createElement('div');
      card.className = 'vps-item-card';
      const row = document.createElement('div');
      row.className = 'vps-item-row';
      const info = document.createElement('div');
      info.className = 'vps-item-meta';
      const title = document.createElement('div');
      title.className = 'vps-item-title';
      title.textContent = `${r.port}/${r.protocol} <- ${r.source}`;
      const pill = document.createElement('span');
      pill.className = `vps-status-pill ${r.action === 'allow' ? 'is-ok' : 'is-stopped'}`;
      pill.textContent = r.action.toUpperCase();
      title.appendChild(pill);
      const m = document.createElement('div');
      m.className = 'vps-item-sub';
      m.textContent = r.comment || 'No comment';
      info.append(title, m);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'tb-btn';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ rules: PanelFirewallRule[] }>(`/api/panel/firewall/${encodeURIComponent(r.id)}`, {
            method: 'DELETE',
          });
          firewall = out.rules;
          await refreshAuditFromVps();
        } else {
          firewall = firewall.filter((x) => x.id !== r.id);
          persistLocalAndAudit('firewall.delete', `Removed rule ${r.port}/${r.protocol}`);
        }
        onNotify(`Removed rule ${r.port}/${r.protocol}`);
        rerenderActiveView();
      });
      row.append(info, delBtn);
      card.appendChild(row);
      list.appendChild(card);
    }
    listCard.appendChild(list);

    target.append(addCard, listCard);
  }

  function renderBackups(target: HTMLElement): void {
    const bakCard = document.createElement('div');
    bakCard.className = 'ent-card';
    const bh = document.createElement('div');
    bh.className = 'ent-row-between';
    const bt = document.createElement('h4');
    bt.className = 'ent-card-title';
    bt.textContent = `Server Snapshots (${backups.length})`;
    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'tb-btn tb-btn-primary';
    createBtn.textContent = 'Create Snapshot Now';
    createBtn.addEventListener('click', async () => {
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ backups: PanelBackup[] }>('/api/panel/backups', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label: 'Manual Panel Snapshot' }),
          });
          backups = out.backups;
          await refreshAuditFromVps();
        } else {
          const stamp = new Date().toISOString().replace(/[:.]/g, '-');
          backups.unshift({
            id: `bak-${Date.now().toString(36)}`,
            filename: `kaalon-backup-${stamp}.json`,
            label: 'Manual Panel Snapshot',
            bytes: 2048,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('backup.create', 'Created manual snapshot');
        }
        onNotify('Created server snapshot');
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create snapshot');
      }
    });
    bh.append(bt, createBtn);
    bakCard.appendChild(bh);

    if (backups.length === 0) {
      const p = document.createElement('p');
      p.className = 'ent-muted';
      p.textContent = 'No snapshots created yet.';
      bakCard.appendChild(p);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const b of backups) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const st = document.createElement('div');
        st.className = 'vps-item-title';
        st.textContent = b.filename;
        const meta = document.createElement('div');
        meta.className = 'vps-item-sub';
        meta.textContent = `${b.label} · ${formatBytes(b.bytes)} · ${b.createdAt.replace('T', ' ').slice(0, 19)}`;
        info.append(st, meta);
        card.appendChild(info);
        list.appendChild(card);
      }
      bakCard.appendChild(list);
    }

    const instCard = document.createElement('div');
    instCard.className = 'ent-card';
    const ih = document.createElement('div');
    ih.className = 'ent-row-between';
    const it = document.createElement('h4');
    it.className = 'ent-card-title';
    it.textContent = 'GitHub & Local Panel-Only Linux Installer Builder';
    ih.append(
      it,
      makeCopyBtn('Copy GitHub Command', buildGithubInstallCommand, 'Copied GitHub VPS install command')
    );

    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const repoInp = document.createElement('input');
    repoInp.type = 'url';
    repoInp.className = 'prop-input';
    repoInp.value = installerDraft.repo;
    repoInp.placeholder = 'https://github.com/<owner>/<repo>.git';

    const branchInp = document.createElement('input');
    branchInp.type = 'text';
    branchInp.className = 'prop-input';
    branchInp.value = installerDraft.branch;
    branchInp.placeholder = 'main';

    const bindInp = document.createElement('input');
    bindInp.type = 'text';
    bindInp.className = 'prop-input';
    bindInp.value = installerDraft.bind;
    bindInp.placeholder = '0.0.0.0 or 10.8.0.1 (VPN IP)';

    const portInp = document.createElement('input');
    portInp.type = 'number';
    portInp.className = 'prop-input';
    portInp.value = installerDraft.port;

    const hostInp = document.createElement('input');
    hostInp.type = 'text';
    hostInp.className = 'prop-input';
    hostInp.value = installerDraft.hostname;

    const ghPre = document.createElement('pre');
    ghPre.className = 'ent-code-preview';
    ghPre.style.marginTop = '12px';

    const localPre = document.createElement('pre');
    localPre.className = 'ent-code-preview';
    localPre.style.marginTop = '8px';

    const syncCmd = () => {
      installerDraft.repo = repoInp.value;
      installerDraft.branch = branchInp.value;
      installerDraft.bind = bindInp.value;
      installerDraft.port = portInp.value;
      installerDraft.hostname = hostInp.value;
      ghPre.textContent = `# Install directly on any Linux VPS / VPN from GitHub:\n${buildGithubInstallCommand()}`;
      localPre.textContent = `# Or run from an existing local checkout:\n${buildInstallCommand()}`;
    };
    repoInp.addEventListener('input', syncCmd);
    branchInp.addEventListener('input', syncCmd);
    bindInp.addEventListener('input', syncCmd);
    portInp.addEventListener('input', syncCmd);
    hostInp.addEventListener('input', syncCmd);
    syncCmd();

    grid.append(
      makeField('GitHub Repository URL', repoInp),
      makeField('Git Branch / Tag', branchInp),
      makeField('Bind Interface IP (Public or VPN IP)', bindInp),
      makeField('Panel HTTP Port', portInp),
      makeField('Host Display Label', hostInp)
    );
    instCard.append(ih, grid, ghPre, localPre);

    target.append(bakCard, instCard);
  }

  function renderDns(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add DNS Record';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const typeSel = document.createElement('select');
    typeSel.className = 'prop-select';
    for (const t of ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'CAA'] as const) {
      const o = document.createElement('option');
      o.value = t;
      o.textContent = t;
      typeSel.appendChild(o);
    }
    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.className = 'prop-input';
    nameInp.placeholder = 'app.example.com or @';
    const valInp = document.createElement('input');
    valInp.type = 'text';
    valInp.className = 'prop-input';
    valInp.placeholder = '203.0.113.10';
    const ttlInp = document.createElement('input');
    ttlInp.type = 'number';
    ttlInp.className = 'prop-input';
    ttlInp.value = '300';

    grid.append(
      makeField('Record Type', typeSel),
      makeField('Host / Name', nameInp),
      makeField('Value / Target', valInp),
      makeField('TTL (sec)', ttlInp)
    );

    const actions = document.createElement('div');
    actions.className = 'vps-inline-actions';
    actions.style.marginTop = '12px';
    const spfPreset = document.createElement('button');
    spfPreset.type = 'button';
    spfPreset.className = 'tb-btn';
    spfPreset.textContent = 'Preset: SPF TXT';
    spfPreset.addEventListener('click', () => {
      typeSel.value = 'TXT';
      nameInp.value = '@';
      valInp.value = 'v=spf1 mx ~all';
    });
    const dmarcPreset = document.createElement('button');
    dmarcPreset.type = 'button';
    dmarcPreset.className = 'tb-btn';
    dmarcPreset.textContent = 'Preset: DMARC TXT';
    dmarcPreset.addEventListener('click', () => {
      typeSel.value = 'TXT';
      nameInp.value = '_dmarc';
      valInp.value = 'v=DMARC1; p=quarantine; rua=mailto:postmaster@example.com';
    });
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Add DNS Record';
    addBtn.addEventListener('click', async () => {
      const name = nameInp.value.trim().toLowerCase();
      const value = valInp.value.trim();
      if (!name || !value) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ records: PanelDnsRecord[] }>('/api/panel/dns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: typeSel.value, name, value, ttl: Number(ttlInp.value) || 300 }),
          });
          dnsRecords = out.records;
          await refreshAuditFromVps();
        } else {
          dnsRecords.unshift({
            id: `dns-${Date.now().toString(36)}`,
            type: typeSel.value as PanelDnsRecord['type'],
            name,
            value,
            ttl: Number(ttlInp.value) || 300,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('dns.create', `Added ${typeSel.value} record ${name}`);
        }
        onNotify(`Added DNS ${typeSel.value} record`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create DNS record');
      }
    });
    actions.append(spfPreset, dmarcPreset, addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `DNS Records (${dnsRecords.length})`;
    listCard.appendChild(lh);
    if (dnsRecords.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No DNS records added yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const r of dnsRecords) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = `${r.type} · ${r.name}`;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = `TTL ${r.ttl}`;
        t.appendChild(pill);
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = r.value;
        info.append(t, m);
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ records: PanelDnsRecord[] }>(`/api/panel/dns/${encodeURIComponent(r.id)}`, {
              method: 'DELETE',
            });
            dnsRecords = out.records;
            await refreshAuditFromVps();
          } else {
            dnsRecords = dnsRecords.filter((x) => x.id !== r.id);
            persistLocalAndAudit('dns.delete', `Removed ${r.type} ${r.name}`);
          }
          onNotify(`Removed ${r.type} ${r.name}`);
          rerenderActiveView();
        });
        row.append(info, delBtn);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    const bindCard = document.createElement('div');
    bindCard.className = 'ent-card';
    const bh = document.createElement('div');
    bh.className = 'ent-row-between';
    const bt = document.createElement('h4');
    bt.className = 'ent-card-title';
    bt.textContent = 'BIND Zone File Export';
    const buildBindText = () =>
      dnsRecords.length === 0
        ? '; Add DNS records above to generate a BIND zone file snippet.'
        : dnsRecords.map((r) => `${r.name}\t${r.ttl}\tIN\t${r.type}\t${r.value}`).join('\n');
    bh.append(bt, makeCopyBtn('Copy Zone File', buildBindText, 'Copied BIND zone snippet'));
    const bindPre = document.createElement('pre');
    bindPre.className = 'ent-code-preview';
    bindPre.textContent = buildBindText();
    bindCard.append(bh, bindPre);

    target.append(addCard, listCard, bindCard);
  }

  function renderSsl(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Issue / Track SSL / TLS Certificate';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const domInp = document.createElement('input');
    domInp.type = 'text';
    domInp.className = 'prop-input';
    domInp.placeholder = 'panel.example.com';

    const issSel = document.createElement('select');
    issSel.className = 'prop-select';
    for (const oDef of [
      { v: 'letsencrypt', t: "Let's Encrypt ACME" },
      { v: 'custom', t: 'Custom Uploaded PEM' },
      { v: 'self-signed', t: 'Internal VPN / Self-Signed' },
    ]) {
      const o = document.createElement('option');
      o.value = oDef.v;
      o.textContent = oDef.t;
      issSel.appendChild(o);
    }
    const autoChk = makeCheckbox('Auto-renew before expiration', true);
    grid.append(makeField('Domain FQDN', domInp), makeField('Certificate Issuer', issSel), autoChk.label);

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Save TLS Certificate';
    addBtn.addEventListener('click', async () => {
      const domain = domInp.value.trim().toLowerCase();
      if (!domain) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ certs: PanelSslCert[] }>('/api/panel/ssl', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ domain, issuer: issSel.value, autoRenew: autoChk.input.checked }),
          });
          sslCerts = out.certs;
          await refreshAuditFromVps();
        } else {
          sslCerts.unshift({
            id: `ssl-${Date.now().toString(36)}`,
            domain,
            issuer: issSel.value as PanelSslCert['issuer'],
            autoRenew: autoChk.input.checked,
            status: 'active',
            expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('ssl.issue', `Configured cert for ${domain}`);
        }
        onNotify(`Configured TLS cert for ${domain}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save certificate');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `TLS Certificates (${sslCerts.length})`;
    listCard.appendChild(lh);
    if (sslCerts.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No SSL certificates tracked yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const c of sslCerts) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = c.domain;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = `${c.issuer} · ${c.autoRenew ? 'AUTO-RENEW' : 'MANUAL'}`;
        t.appendChild(pill);
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `Expires ${c.expiresAt.slice(0, 10)}`;
        info.append(t, m);
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ certs: PanelSslCert[] }>(`/api/panel/ssl/${encodeURIComponent(c.id)}`, {
              method: 'DELETE',
            });
            sslCerts = out.certs;
            await refreshAuditFromVps();
          } else {
            sslCerts = sslCerts.filter((x) => x.id !== c.id);
            persistLocalAndAudit('ssl.revoke', `Removed cert ${c.domain}`);
          }
          onNotify(`Removed TLS cert ${c.domain}`);
          rerenderActiveView();
        });
        row.append(info, delBtn);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }
    target.append(addCard, listCard);
  }

  function renderFiles(target: HTMLElement): void {
    const edCard = document.createElement('div');
    edCard.className = 'ent-card';
    const eh = document.createElement('h4');
    eh.className = 'ent-card-title';
    eh.textContent = 'Web Root File Editor (Sandboxed Inside Published Site Directory)';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const pathInp = document.createElement('input');
    pathInp.type = 'text';
    pathInp.className = 'prop-input';
    pathInp.value = editingFilePath;
    pathInp.placeholder = 'robots.txt or index.html';

    grid.appendChild(makeField('Relative File Path', pathInp));

    const contentArea = document.createElement('textarea');
    contentArea.className = 'prop-input';
    contentArea.rows = 8;
    contentArea.style.marginTop = '10px';
    contentArea.style.width = '100%';
    contentArea.style.height = 'auto';
    contentArea.style.fontFamily = 'ui-monospace, monospace';
    contentArea.value = editingFileContent;

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '10px';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save File';
    saveBtn.addEventListener('click', async () => {
      const p = pathInp.value.trim();
      if (!p) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ files: PanelSiteFile[] }>('/api/panel/files/write', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: p, content: contentArea.value }),
          });
          siteFilesList = out.files;
          editingFilePath = p;
          editingFileContent = contentArea.value;
          await refreshAuditFromVps();
        } else {
          localFilesMap[p] = contentArea.value;
          siteFilesList = Object.entries(localFilesMap)
            .map(([fp, c]) => ({ path: fp, bytes: c.length, updatedAt: new Date().toISOString() }))
            .sort((a, b) => a.path.localeCompare(b.path));
          editingFilePath = p;
          editingFileContent = contentArea.value;
          persistLocalAndAudit('files.write', `Saved ${p}`);
        }
        onNotify(`Saved ${p}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save file');
      }
    });
    actions.appendChild(saveBtn);
    edCard.append(eh, grid, makeField('File Content', contentArea), actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Hosted Files (${siteFilesList.length})`;
    listCard.appendChild(lh);

    if (siteFilesList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No files in hosted site directory yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const f of siteFilesList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = f.path;
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `${formatBytes(f.bytes)} · Updated ${f.updatedAt.slice(0, 19).replace('T', ' ')}`;
        info.append(t, m);

        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'tb-btn';
        editBtn.textContent = 'Open in Editor';
        editBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const res = await apiJson<{ path: string; content: string }>(
              `/api/panel/files/read?path=${encodeURIComponent(f.path)}`
            );
            editingFilePath = res.path;
            editingFileContent = res.content;
          } else {
            editingFilePath = f.path;
            editingFileContent = localFilesMap[f.path] ?? '';
          }
          rerenderActiveView();
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const res = await apiJson<{ files: PanelSiteFile[] }>(
              `/api/panel/files?path=${encodeURIComponent(f.path)}`,
              { method: 'DELETE' }
            );
            siteFilesList = res.files;
            await refreshAuditFromVps();
          } else {
            delete localFilesMap[f.path];
            siteFilesList = siteFilesList.filter((x) => x.path !== f.path);
            persistLocalAndAudit('files.delete', `Deleted ${f.path}`);
          }
          onNotify(`Deleted ${f.path}`);
          rerenderActiveView();
        });
        acts.append(editBtn, delBtn);
        row.append(info, acts);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }
    target.append(edCard, listCard);
  }

  function renderEnv(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Store Environment Variable / Secret';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const keyInp = document.createElement('input');
    keyInp.type = 'text';
    keyInp.className = 'prop-input';
    keyInp.placeholder = 'PAYMENT_WEBHOOK_SECRET';
    const valInp = document.createElement('input');
    valInp.type = 'password';
    valInp.className = 'prop-input';
    valInp.placeholder = 'Secret or configuration value';
    valInp.autocomplete = 'new-password';
    grid.append(makeField('Variable Key (UPPER_SNAKE_CASE)', keyInp), makeField('Secret Value', valInp));

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save Variable';
    saveBtn.addEventListener('click', async () => {
      const k = keyInp.value.trim().toUpperCase();
      const v = valInp.value;
      if (!k || !v) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ vars: PanelEnvVar[] }>('/api/panel/env', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: k, value: v }),
          });
          envVarsList = out.vars;
          await refreshAuditFromVps();
        } else {
          envVarsList = envVarsList.filter((x) => x.key !== k);
          envVarsList.unshift({ key: k, maskedValue: `${v.slice(0, 2)}****${v.slice(-2)}`, value: v, updatedAt: new Date().toISOString() });
          persistLocalAndAudit('env.set', `Updated environment variable ${k}`);
        }
        onNotify(`Saved ${k}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to store variable');
      }
    });
    actions.appendChild(saveBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Environment Variables (${envVarsList.length})`;
    listCard.appendChild(lh);
    if (envVarsList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No variables stored yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const item of envVarsList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = item.key;
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = envRevealMap[item.key] ? envRevealMap[item.key] : item.maskedValue;
        info.append(t, m);

        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        const revBtn = document.createElement('button');
        revBtn.type = 'button';
        revBtn.className = 'tb-btn';
        revBtn.textContent = envRevealMap[item.key] ? 'Hide' : 'Reveal';
        revBtn.addEventListener('click', async () => {
          if (envRevealMap[item.key]) {
            delete envRevealMap[item.key];
          } else if (vpsMode && vpsAuthed) {
            const res = await apiJson<{ vars: PanelEnvVar[] }>('/api/panel/env?reveal=1');
            const found = res.vars.find((x) => x.key === item.key);
            if (found?.value) envRevealMap[item.key] = found.value;
          } else if (item.value) {
            envRevealMap[item.key] = item.value;
          }
          rerenderActiveView();
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          delete envRevealMap[item.key];
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ vars: PanelEnvVar[] }>(`/api/panel/env/${encodeURIComponent(item.key)}`, {
              method: 'DELETE',
            });
            envVarsList = out.vars;
            await refreshAuditFromVps();
          } else {
            envVarsList = envVarsList.filter((x) => x.key !== item.key);
            persistLocalAndAudit('env.delete', `Removed ${item.key}`);
          }
          onNotify(`Deleted ${item.key}`);
          rerenderActiveView();
        });
        acts.append(revBtn, delBtn);
        row.append(info, acts);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }
    target.append(addCard, listCard);
  }

  function renderNetwork(target: HTMLElement): void {
    const sshCard = document.createElement('div');
    sshCard.className = 'ent-card';
    const sh = document.createElement('h4');
    sh.className = 'ent-card-title';
    sh.textContent = `Authorized SSH Keys (${sshKeysList.length})`;
    const sshGrid = document.createElement('div');
    sshGrid.className = 'ent-form-grid';
    const sshLblInp = document.createElement('input');
    sshLblInp.type = 'text';
    sshLblInp.className = 'prop-input';
    sshLblInp.placeholder = 'Ops Laptop ed25519';
    const sshKeyInp = document.createElement('input');
    sshKeyInp.type = 'text';
    sshKeyInp.className = 'prop-input';
    sshKeyInp.placeholder = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI...';
    sshGrid.append(makeField('Key Label', sshLblInp), makeField('OpenSSH Public Key', sshKeyInp));

    const sshActions = document.createElement('div');
    sshActions.className = 'ent-actions-end';
    sshActions.style.marginTop = '10px';
    const addSshBtn = document.createElement('button');
    addSshBtn.type = 'button';
    addSshBtn.className = 'tb-btn tb-btn-primary';
    addSshBtn.textContent = 'Add SSH Key';
    addSshBtn.addEventListener('click', async () => {
      const label = sshLblInp.value.trim();
      const publicKey = sshKeyInp.value.trim();
      if (!label || !publicKey) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ sshKeys: PanelSshKey[] }>('/api/panel/network/ssh-keys', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label, publicKey }),
          });
          sshKeysList = out.sshKeys;
          await refreshAuditFromVps();
        } else {
          sshKeysList.unshift({
            id: `ssh-${Date.now().toString(36)}`,
            label,
            fingerprint: 'SHA256:local-preview',
            keyPreview: `${publicKey.slice(0, 28)}...`,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('ssh.add', `Added SSH key ${label}`);
        }
        onNotify(`Added SSH key ${label}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to add SSH key');
      }
    });
    sshActions.appendChild(addSshBtn);
    sshCard.append(sh, sshGrid, sshActions);

    if (sshKeysList.length > 0) {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const k of sshKeysList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = k.label;
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `${k.fingerprint} · ${k.keyPreview}`;
        info.append(t, m);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'tb-btn';
        del.textContent = 'Revoke';
        del.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ sshKeys: PanelSshKey[] }>(
              `/api/panel/network/ssh-keys/${encodeURIComponent(k.id)}`,
              { method: 'DELETE' }
            );
            sshKeysList = out.sshKeys;
            await refreshAuditFromVps();
          } else {
            sshKeysList = sshKeysList.filter((x) => x.id !== k.id);
            persistLocalAndAudit('ssh.delete', `Revoked SSH key ${k.label}`);
          }
          onNotify(`Revoked SSH key ${k.label}`);
          rerenderActiveView();
        });
        row.append(info, del);
        card.appendChild(row);
        list.appendChild(card);
      }
      sshCard.appendChild(list);
    }

    const vpnCard = document.createElement('div');
    vpnCard.className = 'ent-card';
    const vh = document.createElement('h4');
    vh.className = 'ent-card-title';
    vh.textContent = `WireGuard VPN Peers (${vpnPeersList.length})`;
    const vpnGrid = document.createElement('div');
    vpnGrid.className = 'ent-form-grid';
    const peerNameInp = document.createElement('input');
    peerNameInp.type = 'text';
    peerNameInp.className = 'prop-input';
    peerNameInp.placeholder = 'admin-workstation';
    const addrInp = document.createElement('input');
    addrInp.type = 'text';
    addrInp.className = 'prop-input';
    addrInp.value = '10.8.0.2/32';
    const allowInp = document.createElement('input');
    allowInp.type = 'text';
    allowInp.className = 'prop-input';
    allowInp.value = '10.8.0.0/24';
    const endInp = document.createElement('input');
    endInp.type = 'text';
    endInp.className = 'prop-input';
    endInp.value = `${hostInfo.publicHost || '127.0.0.1'}:51820`;
    vpnGrid.append(
      makeField('Peer Name', peerNameInp),
      makeField('Tunnel Address CIDR', addrInp),
      makeField('Allowed IPs', allowInp),
      makeField('Server Endpoint', endInp)
    );

    const vpnActions = document.createElement('div');
    vpnActions.className = 'ent-actions-end';
    vpnActions.style.marginTop = '10px';
    const addVpnBtn = document.createElement('button');
    addVpnBtn.type = 'button';
    addVpnBtn.className = 'tb-btn tb-btn-primary';
    addVpnBtn.textContent = 'Add WireGuard Peer';
    addVpnBtn.addEventListener('click', async () => {
      const name = peerNameInp.value.trim();
      const address = addrInp.value.trim();
      if (!name || !address) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ vpnPeers: PanelVpnPeer[] }>('/api/panel/network/vpn-peers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name,
              address,
              allowedIps: allowInp.value.trim(),
              endpoint: endInp.value.trim(),
            }),
          });
          vpnPeersList = out.vpnPeers;
          await refreshAuditFromVps();
        } else {
          vpnPeersList.unshift({
            id: `vpn-${Date.now().toString(36)}`,
            name,
            address,
            allowedIps: allowInp.value.trim(),
            endpoint: endInp.value.trim(),
            clientConf: `[Interface]\nPrivateKey = <client-private-key>\nAddress = ${address}\n\n[Peer]\nPublicKey = <server-public-key>\nAllowedIPs = ${allowInp.value.trim()}\nEndpoint = ${endInp.value.trim()}\nPersistentKeepalive = 25`,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('vpn.peer.create', `Added WireGuard peer ${name}`);
        }
        onNotify(`Added VPN peer ${name}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create VPN peer');
      }
    });
    vpnActions.appendChild(addVpnBtn);
    vpnCard.append(vh, vpnGrid, vpnActions);

    if (vpnPeersList.length > 0) {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const p of vpnPeersList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = `${p.name} (${p.address})`;
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `Endpoint: ${p.endpoint} · Allowed: ${p.allowedIps}`;
        info.append(t, m);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'tb-btn';
        del.textContent = 'Revoke';
        del.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ vpnPeers: PanelVpnPeer[] }>(
              `/api/panel/network/vpn-peers/${encodeURIComponent(p.id)}`,
              { method: 'DELETE' }
            );
            vpnPeersList = out.vpnPeers;
            await refreshAuditFromVps();
          } else {
            vpnPeersList = vpnPeersList.filter((x) => x.id !== p.id);
            persistLocalAndAudit('vpn.peer.delete', `Revoked VPN peer ${p.name}`);
          }
          onNotify(`Revoked VPN peer ${p.name}`);
          rerenderActiveView();
        });
        const copyWgBtn = makeCopyBtn('Copy .conf', () => p.clientConf, `Copied WireGuard config for ${p.name}`);
        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        acts.append(copyWgBtn, del);
        row.append(info, acts);
        const pre = document.createElement('pre');
        pre.className = 'ent-code-preview';
        pre.textContent = p.clientConf;
        card.append(row, pre);
        list.appendChild(card);
      }
      vpnCard.appendChild(list);
    }

    target.append(sshCard, vpnCard);
  }

  function renderContainers(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add Docker / Compose App Container';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.className = 'prop-input';
    nameInp.placeholder = 'crm-api';
    const imgInp = document.createElement('input');
    imgInp.type = 'text';
    imgInp.className = 'prop-input';
    imgInp.placeholder = 'ghcr.io/example/crm-api:latest';
    const portInp = document.createElement('input');
    portInp.type = 'number';
    portInp.className = 'prop-input';
    portInp.value = '4000';
    const polSel = document.createElement('select');
    polSel.className = 'prop-select';
    for (const p of ['unless-stopped', 'always', 'on-failure', 'no']) {
      const o = document.createElement('option');
      o.value = p;
      o.textContent = p;
      polSel.appendChild(o);
    }
    grid.append(
      makeField('Service Name', nameInp),
      makeField('Container Image', imgInp),
      makeField('Loopback Port', portInp),
      makeField('Restart Policy', polSel)
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Add Container Stack';
    addBtn.addEventListener('click', async () => {
      const name = nameInp.value.trim().toLowerCase();
      const image = imgInp.value.trim();
      const port = Number(portInp.value) || 4000;
      if (!name || !image) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ containers: PanelContainer[] }>('/api/panel/containers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, image, port, restartPolicy: polSel.value }),
          });
          containersList = out.containers;
          await refreshAuditFromVps();
        } else {
          containersList.unshift({
            id: `ctr-${Date.now().toString(36)}`,
            name,
            image,
            port,
            restartPolicy: polSel.value,
            status: 'running',
            composeYaml: `services:\n  ${name}:\n    image: ${image}\n    restart: ${polSel.value}\n    ports:\n      - "127.0.0.1:${port}:${port}"`,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('container.create', `Added container ${name}`);
        }
        onNotify(`Added container ${name}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to create container');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Configured App Containers (${containersList.length})`;
    listCard.appendChild(lh);

    if (containersList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No app containers added yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const c of containersList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = c.name;
        const pill = document.createElement('span');
        pill.className = `vps-status-pill ${c.status === 'running' ? 'is-ok' : 'is-stopped'}`;
        pill.textContent = c.status.toUpperCase();
        t.appendChild(pill);
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `${c.image} · 127.0.0.1:${c.port} · ${c.restartPolicy}`;
        info.append(t, m);

        const acts = document.createElement('div');
        acts.className = 'vps-inline-actions';
        const toggleAct = c.status === 'running' ? 'stop' : 'start';
        const togBtn = document.createElement('button');
        togBtn.type = 'button';
        togBtn.className = 'tb-btn';
        togBtn.textContent = toggleAct[0].toUpperCase() + toggleAct.slice(1);
        togBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ containers: PanelContainer[] }>(
              `/api/panel/containers/${encodeURIComponent(c.id)}/action`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: toggleAct }),
              }
            );
            containersList = out.containers;
            await refreshAuditFromVps();
          } else {
            c.status = toggleAct === 'stop' ? 'stopped' : 'running';
            persistLocalAndAudit(`container.${toggleAct}`, `${toggleAct} container ${c.name}`);
          }
          onNotify(`${toggleAct} on ${c.name}`);
          rerenderActiveView();
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ containers: PanelContainer[] }>(
              `/api/panel/containers/${encodeURIComponent(c.id)}`,
              { method: 'DELETE' }
            );
            containersList = out.containers;
            await refreshAuditFromVps();
          } else {
            containersList = containersList.filter((x) => x.id !== c.id);
            persistLocalAndAudit('container.delete', `Removed ${c.name}`);
          }
          onNotify(`Removed ${c.name}`);
          rerenderActiveView();
        });
        acts.append(makeCopyBtn('Copy Compose', () => c.composeYaml, `Copied compose YAML for ${c.name}`), togBtn, delBtn);
        row.append(info, acts);
        const pre = document.createElement('pre');
        pre.className = 'ent-code-preview';
        pre.textContent = c.composeYaml;
        card.append(row, pre);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }
    target.append(addCard, listCard);
  }

  function renderMail(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Add Mailbox or Email Forwarder';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const addrInp = document.createElement('input');
    addrInp.type = 'email';
    addrInp.className = 'prop-input';
    addrInp.placeholder = 'support@example.com';

    const modeSel = document.createElement('select');
    modeSel.className = 'prop-select';
    for (const m of [
      { v: 'mailbox', t: 'Local Mailbox' },
      { v: 'forwarder', t: 'Forwarder Alias' },
    ]) {
      const o = document.createElement('option');
      o.value = m.v;
      o.textContent = m.t;
      modeSel.appendChild(o);
    }

    const fwdInp = document.createElement('input');
    fwdInp.type = 'email';
    fwdInp.className = 'prop-input';
    fwdInp.placeholder = 'team@company.com (when forwarder)';

    const quotaInp = document.createElement('input');
    quotaInp.type = 'number';
    quotaInp.className = 'prop-input';
    quotaInp.value = '1024';

    grid.append(
      makeField('Address', addrInp),
      makeField('Route Mode', modeSel),
      makeField('Forward Target (Optional)', fwdInp),
      makeField('Quota (MB)', quotaInp)
    );

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn tb-btn-primary';
    addBtn.textContent = 'Save Mail Route';
    addBtn.addEventListener('click', async () => {
      const address = addrInp.value.trim().toLowerCase();
      if (!address) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ mailAccounts: PanelMailAccount[] }>('/api/panel/mail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              address,
              mode: modeSel.value,
              forwardTo: fwdInp.value.trim().toLowerCase(),
              quotaMb: Number(quotaInp.value) || 1024,
            }),
          });
          mailAccountsList = out.mailAccounts;
          await refreshAuditFromVps();
        } else {
          const mode = modeSel.value === 'forwarder' ? 'forwarder' : 'mailbox';
          mailAccountsList = mailAccountsList.filter((m) => m.address !== address);
          mailAccountsList.unshift({
            id: `mail-${Date.now().toString(36)}`,
            address,
            mode,
            forwardTo: mode === 'forwarder' ? fwdInp.value.trim().toLowerCase() : '',
            quotaMb: Number(quotaInp.value) || 1024,
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('mail.create', `Saved ${mode} ${address}`);
        }
        onNotify(`Saved mail route ${address}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save mail route');
      }
    });
    actions.appendChild(addBtn);
    addCard.append(ah, grid, actions);

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Mail Accounts & Forwarders (${mailAccountsList.length})`;
    listCard.appendChild(lh);

    if (mailAccountsList.length === 0) {
      const p = document.createElement('p');
      p.className = 'ent-muted';
      p.textContent = 'No mail accounts or forwarders configured yet.';
      listCard.appendChild(p);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const m of mailAccountsList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = m.address;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = m.mode.toUpperCase();
        t.appendChild(pill);
        const sub = document.createElement('div');
        sub.className = 'vps-item-sub';
        sub.textContent = m.mode === 'forwarder' ? `Forwards to ${m.forwardTo}` : `Quota: ${m.quotaMb} MB`;
        info.append(t, sub);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ mailAccounts: PanelMailAccount[] }>(
              `/api/panel/mail/${encodeURIComponent(m.id)}`,
              { method: 'DELETE' }
            );
            mailAccountsList = out.mailAccounts;
            await refreshAuditFromVps();
          } else {
            mailAccountsList = mailAccountsList.filter((x) => x.id !== m.id);
            persistLocalAndAudit('mail.delete', `Removed ${m.address}`);
          }
          onNotify(`Removed ${m.address}`);
          rerenderActiveView();
        });
        row.append(info, delBtn);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    target.append(addCard, listCard);
  }

  function renderLogs(target: HTMLElement): void {
    const logCard = document.createElement('div');
    logCard.className = 'ent-card';
    const lh = document.createElement('div');
    lh.className = 'ent-row-between';
    const lt = document.createElement('h4');
    lt.className = 'ent-card-title';
    lt.textContent = `Live API Request Log (${requestLogsList.length})`;
    const acts = document.createElement('div');
    acts.className = 'vps-inline-actions';
    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'tb-btn';
    reloadBtn.textContent = 'Reload Logs';
    reloadBtn.addEventListener('click', () => {
      void syncFromServer();
    });
    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'tb-btn';
    clrBtn.textContent = 'Clear Log Buffer';
    clrBtn.addEventListener('click', async () => {
      if (vpsMode && vpsAuthed) {
        await apiJson('/api/panel/logs', { method: 'DELETE' });
        await refreshAuditFromVps();
      }
      requestLogsList = [];
      onNotify('Cleared live request log buffer');
      rerenderActiveView();
    });
    acts.append(reloadBtn, clrBtn);
    lh.append(lt, acts);
    logCard.appendChild(lh);

    if (requestLogsList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = vpsMode
        ? 'No API requests recorded yet.'
        : 'Live HTTP request logs populate automatically when running against node server/index.mjs.';
      logCard.appendChild(empty);
    } else {
      for (const entry of requestLogsList.slice(0, 60)) {
        const row = document.createElement('div');
        row.className = 'vps-log-row';
        const code = document.createElement('span');
        code.className = `vps-status-code ${entry.status >= 500 ? 'is-5xx' : entry.status >= 400 ? 'is-4xx' : 'is-2xx'}`;
        code.textContent = String(entry.status);
        const meth = document.createElement('strong');
        meth.textContent = entry.method;
        const pth = document.createElement('span');
        pth.textContent = entry.path;
        pth.style.overflow = 'hidden';
        pth.style.textOverflow = 'ellipsis';
        pth.style.whiteSpace = 'nowrap';
        const dur = document.createElement('span');
        dur.className = 'ent-muted';
        dur.textContent = `${entry.durationMs} ms`;
        const ts = document.createElement('span');
        ts.className = 'ent-muted';
        ts.textContent = entry.timestamp.replace('T', ' ').slice(0, 19);
        row.append(code, meth, pth, dur, ts);
        logCard.appendChild(row);
      }
    }

    const mailCard = document.createElement('div');
    mailCard.className = 'ent-card';
    const mh = document.createElement('h4');
    mh.className = 'ent-card-title';
    mh.textContent = `Recent Contact Form & Mail Intake Submissions (${mailSubmissionsList.length})`;
    mailCard.appendChild(mh);
    if (mailSubmissionsList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No POST /api/mail submissions received yet.';
      mailCard.appendChild(empty);
    } else {
      for (const sub of mailSubmissionsList.slice(0, 20)) {
        const row = document.createElement('div');
        row.className = 'vps-audit-row';
        const l = document.createElement('span');
        l.textContent = `${sub.from || 'anonymous'} — ${sub.subject}`;
        const r = document.createElement('span');
        r.className = 'ent-muted';
        r.textContent = sub.receivedAt.replace('T', ' ').slice(0, 19);
        row.append(l, r);
        mailCard.appendChild(row);
      }
    }

    target.append(logCard, mailCard);
  }

  function renderTokens(target: HTMLElement): void {
    const addCard = document.createElement('div');
    addCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Issue Scoped Control Panel API Token';
    const grid = document.createElement('div');
    grid.className = 'ent-form-grid';

    const lblInp = document.createElement('input');
    lblInp.type = 'text';
    lblInp.className = 'prop-input';
    lblInp.placeholder = 'GitHub Actions Deploy Bot';

    const roleSel = document.createElement('select');
    roleSel.className = 'prop-select';
    for (const r of [
      { v: 'operator', t: 'operator (sites, files, deploys)' },
      { v: 'admin', t: 'admin (full server control)' },
      { v: 'readonly', t: 'readonly (telemetry & logs)' },
    ]) {
      const o = document.createElement('option');
      o.value = r.v;
      o.textContent = r.t;
      roleSel.appendChild(o);
    }
    grid.append(makeField('Token Label', lblInp), makeField('Access Scope', roleSel));

    const actions = document.createElement('div');
    actions.className = 'ent-actions-end';
    actions.style.marginTop = '12px';
    const issueBtn = document.createElement('button');
    issueBtn.type = 'button';
    issueBtn.className = 'tb-btn tb-btn-primary';
    issueBtn.textContent = 'Issue Token';
    issueBtn.addEventListener('click', async () => {
      const label = lblInp.value.trim();
      if (!label) return;
      try {
        if (vpsMode && vpsAuthed) {
          const out = await apiJson<{ token: string; tokens: PanelApiToken[] }>('/api/panel/tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label, role: roleSel.value }),
          });
          lastCreatedToken = out.token;
          apiTokensList = out.tokens;
          await refreshAuditFromVps();
        } else {
          const tok = `kln_preview_${Date.now().toString(36)}`;
          lastCreatedToken = tok;
          apiTokensList.unshift({
            id: `tok-${Date.now().toString(36)}`,
            label,
            role: roleSel.value as PanelApiToken['role'],
            prefix: tok.slice(0, 10),
            createdAt: new Date().toISOString(),
          });
          persistLocalAndAudit('token.create', `Issued ${roleSel.value} token "${label}"`);
        }
        onNotify(`Issued token ${label}`);
        rerenderActiveView();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to issue token');
      }
    });
    actions.appendChild(issueBtn);
    addCard.append(ah, grid, actions);

    if (lastCreatedToken) {
      const banner = document.createElement('div');
      banner.className = 'vps-token-banner';
      const top = document.createElement('div');
      top.className = 'ent-row-between';
      const msg = document.createElement('strong');
      msg.textContent = 'New Token Created — Copy Now (shown only once)';
      top.append(msg, makeCopyBtn('Copy Token', () => lastCreatedToken, 'Copied API token to clipboard'));
      const code = document.createElement('code');
      code.textContent = lastCreatedToken;
      banner.append(top, code);
      target.appendChild(banner);
    }

    const listCard = document.createElement('div');
    listCard.className = 'ent-card';
    const lh = document.createElement('h4');
    lh.className = 'ent-card-title';
    lh.textContent = `Issued API Tokens (${apiTokensList.length})`;
    listCard.appendChild(lh);

    if (apiTokensList.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No API tokens issued yet.';
      listCard.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'vps-item-list';
      for (const tok of apiTokensList) {
        const card = document.createElement('div');
        card.className = 'vps-item-card';
        const row = document.createElement('div');
        row.className = 'vps-item-row';
        const info = document.createElement('div');
        info.className = 'vps-item-meta';
        const t = document.createElement('div');
        t.className = 'vps-item-title';
        t.textContent = tok.label;
        const pill = document.createElement('span');
        pill.className = 'vps-status-pill is-ok';
        pill.textContent = tok.role.toUpperCase();
        t.appendChild(pill);
        const m = document.createElement('div');
        m.className = 'vps-item-sub';
        m.textContent = `Prefix: ${tok.prefix}... · Created ${tok.createdAt.slice(0, 10)}`;
        info.append(t, m);

        const revBtn = document.createElement('button');
        revBtn.type = 'button';
        revBtn.className = 'tb-btn';
        revBtn.textContent = 'Revoke';
        revBtn.addEventListener('click', async () => {
          if (vpsMode && vpsAuthed) {
            const out = await apiJson<{ tokens: PanelApiToken[] }>(
              `/api/panel/tokens/${encodeURIComponent(tok.id)}`,
              { method: 'DELETE' }
            );
            apiTokensList = out.tokens;
            await refreshAuditFromVps();
          } else {
            apiTokensList = apiTokensList.filter((x) => x.id !== tok.id);
            persistLocalAndAudit('token.revoke', `Revoked token "${tok.label}"`);
          }
          onNotify(`Revoked token ${tok.label}`);
          rerenderActiveView();
        });
        row.append(info, revBtn);
        card.appendChild(row);
        list.appendChild(card);
      }
      listCard.appendChild(list);
    }

    target.append(addCard, listCard);
  }

  function renderCustomizeTab(target: HTMLElement): void {
    const project = store.getState().project;
    const validation = validateCustomPanelProject(project);

    const actionsCard = document.createElement('div');
    actionsCard.className = 'ent-card';
    const ah = document.createElement('h4');
    ah.className = 'ent-card-title';
    ah.textContent = 'Customize VPS Panel in Kaalon Studio';
    const desc = document.createElement('p');
    desc.className = 'ent-muted';
    desc.style.marginTop = '6px';
    desc.textContent =
      'Redesign the layout, surface theme, and add custom widgets or tools inside Kaalon Visual Studio. Every published custom panel must preserve all 9 [data-kaalon-panel-slot] blocks so server management remains functional.';

    const btnRow = document.createElement('div');
    btnRow.className = 'vps-inline-actions';
    btnRow.style.marginTop = '12px';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'tb-btn';
    editBtn.textContent = 'Edit Panel Design in Studio';
    editBtn.addEventListener('click', () => openPanelDesignerInStudio());

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'tb-btn';
    restoreBtn.textContent = 'Restore Missing Slots';
    restoreBtn.disabled = validation.valid;
    restoreBtn.addEventListener('click', () => {
      const restored = restoreMissingPanelSlots(store.getState().project);
      store.loadProject(restored);
      onNotify('Restored missing required panel slots into Studio project');
      renderCurrentMode();
    });

    const pubBtn = document.createElement('button');
    pubBtn.type = 'button';
    pubBtn.className = 'tb-btn tb-btn-primary';
    pubBtn.textContent = 'Publish Studio Project as VPS Panel';
    pubBtn.disabled = !validation.valid;
    pubBtn.addEventListener('click', () => {
      void publishCurrentStudioProject();
    });

    btnRow.append(editBtn, restoreBtn, pubBtn);

    if (customDesignEnabled && customDesignProject) {
      const openCustomBtn = document.createElement('button');
      openCustomBtn.type = 'button';
      openCustomBtn.className = 'tb-btn';
      openCustomBtn.textContent = 'Open Active Custom View';
      openCustomBtn.addEventListener('click', () => {
        useCustomView = true;
        renderCurrentMode();
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'tb-btn';
      resetBtn.textContent = 'Reset to Default Panel';
      resetBtn.addEventListener('click', () => {
        void resetCustomDesign();
      });
      btnRow.append(openCustomBtn, resetBtn);
    }

    actionsCard.append(ah, desc, btnRow);

    const contractCard = document.createElement('div');
    contractCard.className = 'ent-card';
    const ch = document.createElement('div');
    ch.className = 'ent-row-between';
    const ct = document.createElement('h4');
    ct.className = 'ent-card-title';
    ct.textContent = `Active Studio Project Slot Check (${validation.presentSlots.length}/${REQUIRED_PANEL_SLOTS.length})`;
    const summaryPill = document.createElement('span');
    summaryPill.className = `vps-status-pill ${validation.valid ? 'is-ok' : 'is-missing'}`;
    summaryPill.textContent = validation.valid ? 'VALID FOR PUBLISH' : `${validation.missingSlots.length} MISSING`;
    ch.append(ct, summaryPill);

    const slotGrid = document.createElement('div');
    slotGrid.className = 'vps-slot-grid';
    for (const slot of REQUIRED_PANEL_SLOTS) {
      const present = validation.presentSlots.includes(slot.id);
      const cell = document.createElement('div');
      cell.className = 'vps-slot-card';
      const top = document.createElement('div');
      top.className = 'vps-item-row';
      const lbl = document.createElement('strong');
      lbl.textContent = slot.label;
      lbl.style.fontSize = '12.5px';
      const stPill = document.createElement('span');
      stPill.className = `vps-status-pill ${present ? 'is-ok' : 'is-missing'}`;
      stPill.textContent = present ? 'Present' : 'Missing';
      top.append(lbl, stPill);
      const sub = document.createElement('div');
      sub.className = 'vps-item-sub';
      sub.textContent = `data-kaalon-panel-slot="${slot.id}"`;
      cell.append(top, sub);
      slotGrid.appendChild(cell);
    }

    contractCard.append(ch, slotGrid);
    target.append(actionsCard, contractCard);
  }

  function renderNav(): void {
    navList.replaceChildren();
    const cur = tabDefs.find((t) => t.id === activeTab) ?? tabDefs[0];
    mainTitle.textContent = cur.label;
    mainDesc.textContent = cur.desc;
    const filtered = navFilterQuery
      ? tabDefs.filter(
          (t) =>
            t.label.toLowerCase().includes(navFilterQuery) ||
            t.group.toLowerCase().includes(navFilterQuery) ||
            t.desc.toLowerCase().includes(navFilterQuery)
        )
      : tabDefs;

    let lastGroup = '';
    for (const t of filtered) {
      if (t.group !== lastGroup) {
        lastGroup = t.group;
        const g = document.createElement('div');
        g.className = 'ent-nav-group-label';
        g.textContent = t.group;
        navList.appendChild(g);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-section-nav-btn' + (activeTab === t.id ? ' active' : '');
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        activeTab = t.id;
        renderNav();
        renderBuiltInBody();
      });
      navList.appendChild(btn);
    }

    if (filtered.length === 0) {
      const p = document.createElement('div');
      p.className = 'ent-muted';
      p.style.padding = '10px';
      p.textContent = 'No matching tools.';
      navList.appendChild(p);
    }
  }

  function renderBuiltInBody(): void {
    body.replaceChildren();
    switch (activeTab) {
      case 'overview':
        renderOverview(body);
        break;
      case 'logs':
        renderLogs(body);
        break;
      case 'sites':
        renderSites(body);
        break;
      case 'dns':
        renderDns(body);
        break;
      case 'ssl':
        renderSsl(body);
        break;
      case 'files':
        renderFiles(body);
        break;
      case 'databases':
        renderDatabases(body);
        break;
      case 'env':
        renderEnv(body);
        break;
      case 'containers':
        renderContainers(body);
        break;
      case 'mail':
        renderMail(body);
        break;
      case 'services':
        renderServices(body);
        break;
      case 'crons':
        renderCrons(body);
        break;
      case 'firewall':
        renderFirewall(body);
        break;
      case 'network':
        renderNetwork(body);
        break;
      case 'tokens':
        renderTokens(body);
        break;
      case 'backups':
        renderBackups(body);
        break;
      case 'customize':
        renderCustomizeTab(body);
        break;
    }
  }

  function renderCustomPanelView(): void {
    customHost.replaceChildren();
    if (!customDesignProject || customDesignProject.pages.length === 0) return;

    const firstPage = customDesignProject.pages[0];
    const customDom = buildSafeCustomNode(firstPage.root);
    customHost.appendChild(customDom);

    const hydrateSlot = (slotId: string, fn: (container: HTMLElement) => void) => {
      const slotEl = customHost.querySelector<HTMLElement>(`[data-kaalon-panel-slot="${slotId}"]`);
      if (!slotEl) return;
      slotEl.replaceChildren();
      fn(slotEl);
    };

    hydrateSlot('panel-header', (el) => {
      const row = document.createElement('div');
      row.className = 'vps-item-row';
      const title = document.createElement('strong');
      title.textContent = `${customDesignProject?.manifest.name || 'Custom VPS Panel'} — ${hostInfo.hostname}`;
      const rBtn = document.createElement('button');
      rBtn.type = 'button';
      rBtn.className = 'tb-btn';
      rBtn.textContent = 'Refresh Data';
      rBtn.addEventListener('click', () => {
        void syncFromServer();
      });
      row.append(title, rBtn);
      el.appendChild(row);
    });

    hydrateSlot('panel-nav', (el) => {
      const h = document.createElement('div');
      h.className = 'ent-nav-group-label';
      h.textContent = 'Jump to Panel';
      el.appendChild(h);
      for (const s of REQUIRED_PANEL_SLOTS.slice(2)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'studio-section-nav-btn';
        b.textContent = s.label;
        b.addEventListener('click', () => {
          customHost.querySelector<HTMLElement>(`[data-kaalon-panel-slot="${s.id}"]`)?.scrollIntoView({ behavior: 'smooth' });
        });
        el.appendChild(b);
      }
    });

    hydrateSlot('panel-telemetry', (el) => renderTelemetrySection(el));
    hydrateSlot('panel-sites', (el) => renderSites(el));
    hydrateSlot('panel-databases', (el) => renderDatabases(el));
    hydrateSlot('panel-services', (el) => renderServices(el));
    hydrateSlot('panel-crons', (el) => renderCrons(el));
    hydrateSlot('panel-firewall', (el) => renderFirewall(el));
    hydrateSlot('panel-backups', (el) => renderBackups(el));
  }

  function rerenderActiveView(): void {
    if (useCustomView && customDesignEnabled && customDesignProject) {
      renderCustomPanelView();
    } else {
      renderBuiltInBody();
    }
  }

  function renderCurrentMode(): void {
    const needsAuth = vpsMode && !vpsAuthed;
    authStage.hidden = !needsAuth;
    if (needsAuth) {
      shell.hidden = true;
      customWrap.hidden = true;
      renderAuthGate();
      return;
    }

    sideFooterMeta.textContent = vpsMode
      ? `${hostInfo.hostname} · ${diagnosticsInfo.panelOnly ? 'Panel-Only VPS' : 'VPS Studio Mode'}`
      : 'Local Browser Preview';
    signOutBtn.hidden = !(vpsMode && vpsAuthed);

    toggleCustomBtn.hidden = !(customDesignEnabled && customDesignProject);
    const showCustom = useCustomView && customDesignEnabled && Boolean(customDesignProject);
    shell.hidden = showCustom;
    customWrap.hidden = !showCustom;

    if (showCustom) {
      renderCustomPanelView();
    } else {
      renderNav();
      renderBuiltInBody();
    }
  }

  refreshBtn.addEventListener('click', () => {
    void syncFromServer();
  });
  navFilterInput.addEventListener('input', () => {
    navFilterQuery = navFilterInput.value.trim().toLowerCase();
    renderNav();
  });
  toggleCustomBtn.addEventListener('click', () => {
    useCustomView = true;
    renderCurrentMode();
  });
  customizeTopBtn.addEventListener('click', () => openPanelDesignerInStudio());
  customBuiltinBtn.addEventListener('click', () => {
    useCustomView = false;
    renderCurrentMode();
  });
  customEditBtn.addEventListener('click', () => openPanelDesignerInStudio());
  customResetBtn.addEventListener('click', () => {
    void resetCustomDesign();
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('kaalon:vps-ready', () => {
      void syncFromServer();
    });
  }

  const refresh = () => {
    if (store.getState().studioView !== 'server-panel') return;
    void syncFromServer();
  };

  const open = (tab?: PanelTab) => {
    if (tab) activeTab = tab;
    store.setStudioView('server-panel');
    void syncFromServer();
  };

  renderNav();

  return {
    element: pageView,
    refresh,
    open,
  };
}
