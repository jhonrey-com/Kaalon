import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const SESSION_COOKIE = 'kaalon_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function sanitizePublishPath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) return null;
  if (rawPath.includes('\0') || rawPath.includes('\\')) return null;
  const normalized = path.posix.normalize(rawPath.trim());
  if (
    normalized === '.' ||
    normalized.startsWith('/') ||
    normalized.startsWith('..') ||
    normalized.includes('/..')
  ) {
    return null;
  }
  const segments = normalized.split('/');
  if (segments.some((s) => !s || s === '.' || s === '..' || s.startsWith('.'))) {
    return null;
  }
  return normalized;
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

async function readJsonBody(req, maxBytes) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) {
      const err = new Error('Payload too large');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extraHeaders,
  });
  res.end(body);
}

async function serveStaticFile(res, baseDir, reqPath, isStudio = false) {
  const safeRel = reqPath.replace(/^\/+/, '') || 'index.html';
  const cleaned = safeRel.endsWith('/') ? `${safeRel}index.html` : safeRel;
  if (cleaned.includes('\0') || cleaned.split('/').some((s) => s === '..' || s.startsWith('.'))) {
    res.writeHead(403, { 'X-Content-Type-Options': 'nosniff' });
    res.end('Forbidden');
    return true;
  }

  const resolvedBase = path.resolve(baseDir);
  let target = path.resolve(resolvedBase, cleaned);
  if (!target.startsWith(resolvedBase + path.sep) && target !== resolvedBase) {
    res.writeHead(403, { 'X-Content-Type-Options': 'nosniff' });
    res.end('Forbidden');
    return true;
  }

  try {
    let stat = await fs.stat(target);
    if (stat.isDirectory()) {
      target = path.join(target, 'index.html');
      stat = await fs.stat(target);
    }
    if (!stat.isFile()) return false;
    const ext = path.extname(target).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.readFile(target);
    const headers = {
      'Content-Type': mime,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };
    if (isStudio) {
      headers['X-Frame-Options'] = 'SAMEORIGIN';
    }
    res.writeHead(200, headers);
    res.end(data);
    return true;
  } catch {
    return false;
  }
}

export function createKaalonVpsServer(options = {}) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const distDir = path.resolve(options.distDir || process.env.KAALON_DIST_DIR || path.join(rootDir, 'dist'));
  const dataDir = path.resolve(options.dataDir || process.env.KAALON_DATA_DIR || path.join(rootDir, 'data'));
  const siteDir = path.join(dataDir, 'site');
  const projectFile = path.join(dataDir, 'project.json');
  const sitesFile = path.join(dataDir, 'sites.json');
  const mailLogFile = path.join(dataDir, 'mail-submissions.jsonl');
  const panelStateFile = path.join(dataDir, 'panel-state.json');
  const customDesignFile = path.join(dataDir, 'panel-custom-design.json');
  const backupsDir = path.join(dataDir, 'backups');
  const REQUIRED_PANEL_SLOTS = [
    'panel-header',
    'panel-nav',
    'panel-telemetry',
    'panel-sites',
    'panel-databases',
    'panel-services',
    'panel-crons',
    'panel-firewall',
    'panel-backups',
  ];

  function collectDesignSlots(node, found) {
    if (!node || typeof node !== 'object') return;
    const slot = node.attrs && node.attrs['data-kaalon-panel-slot'];
    if (typeof slot === 'string' && slot.trim()) {
      found.add(slot.trim());
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) collectDesignSlots(ch, found);
    }
  }

  function findMissingDesignSlots(project) {
    const found = new Set();
    if (project && Array.isArray(project.pages)) {
      for (const pg of project.pages) collectDesignSlots(pg?.root, found);
    }
    return REQUIRED_PANEL_SLOTS.filter((id) => !found.has(id));
  }
  const trustProxy = Boolean(options.trustProxy ?? process.env.KAALON_TRUST_PROXY === '1');
  const panelOnly = Boolean(options.panelOnly ?? process.env.KAALON_PANEL_ONLY === '1');
  const maxAttempts = Number(options.maxAttempts ?? 10);

  const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
  const DB_IDENT_RE = /^[a-z][a-z0-9_]{1,48}$/;
  const CRON_FIELD_RE = /^[\d*/,-]+$/;
  const ENV_KEY_RE = /^[A-Z_][A-Z0-9_]{1,64}$/;
  const SSH_KEY_RE = /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp256)\s+[A-Za-z0-9+/=]{16,}/;
  const DNS_TYPES = new Set(['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'CAA']);
  const ALLOWED_SERVICES = new Set(['kaalon-panel', 'caddy', 'postgresql', 'mysql', 'redis', 'sla-worker', 'nginx']);
  const ALLOWED_SERVICE_ACTIONS = new Set(['start', 'stop', 'restart', 'reload']);

  function hostHeaderHost(req) {
    const raw = typeof req.headers.host === 'string' && req.headers.host ? req.headers.host : os.hostname();
    return raw.split(':')[0] || '127.0.0.1';
  }

  function maskSecretValue(val) {
    const s = String(val ?? '');
    if (s.length <= 4) return '****';
    return `${s.slice(0, 2)}${'*'.repeat(Math.min(12, s.length - 4))}${s.slice(-2)}`;
  }

  async function walkSiteFiles(dir, prefix = '') {
    const out = [];
    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return out;
    }
    for (const ent of entries) {
      if (ent.name.startsWith('.')) continue;
      const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        out.push(...(await walkSiteFiles(full, rel)));
      } else if (ent.isFile()) {
        const st = await fs.stat(full);
        out.push({ path: rel, bytes: st.size, updatedAt: st.mtime.toISOString() });
      }
    }
    return out.sort((a, b) => a.path.localeCompare(b.path));
  }

  function defaultPanelState() {
    return {
      sites: [],
      databases: [],
      crons: [],
      dns: [],
      ssl: [],
      envVars: [],
      sshKeys: [],
      vpnPeers: [],
      containers: [],
      mailAccounts: [],
      apiTokens: [],
      firewall: [
        { id: 'fw-22', port: 22, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'SSH', createdAt: new Date().toISOString() },
        { id: 'fw-80', port: 80, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'HTTP', createdAt: new Date().toISOString() },
        { id: 'fw-443', port: 443, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'HTTPS', createdAt: new Date().toISOString() },
        { id: 'fw-8083', port: 8083, protocol: 'tcp', action: 'allow', source: '0.0.0.0/0', comment: 'Kaalon Panel', createdAt: new Date().toISOString() },
      ],
      services: [
        { name: 'kaalon-panel', status: 'running', pid: process.pid, description: 'Kaalon VPS Panel & Studio server' },
        { name: 'caddy', status: 'running', pid: null, description: 'HTTPS reverse proxy' },
        { name: 'postgresql', status: 'running', pid: null, description: 'PostgreSQL 16 RLS database' },
        { name: 'redis', status: 'running', pid: null, description: 'Redis cache & worker queue' },
        { name: 'sla-worker', status: 'running', pid: null, description: 'CRM escalation cron worker' },
      ],
      backups: [],
      audit: [],
    };
  }

  async function loadPanelState() {
    const base = defaultPanelState();
    try {
      const raw = await fs.readFile(panelStateFile, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        sites: Array.isArray(parsed.sites) ? parsed.sites : base.sites,
        databases: Array.isArray(parsed.databases) ? parsed.databases : base.databases,
        crons: Array.isArray(parsed.crons) ? parsed.crons : base.crons,
        dns: Array.isArray(parsed.dns) ? parsed.dns : base.dns,
        ssl: Array.isArray(parsed.ssl) ? parsed.ssl : base.ssl,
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
      return base;
    }
  }

  async function savePanelState(state) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(panelStateFile, JSON.stringify(state, null, 2), 'utf8');
  }

  function appendAudit(state, action, detail) {
    state.audit.unshift({
      id: crypto.randomBytes(6).toString('hex'),
      timestamp: new Date().toISOString(),
      action,
      detail,
    });
    if (state.audit.length > 200) state.audit = state.audit.slice(0, 200);
  }

  function buildVhostSnippet({ domain, docRoot, proxyTarget, sslEnabled, proxyEngine }) {
    if (proxyEngine === 'nginx') {
      return [
        `server {`,
        `  listen ${sslEnabled ? '443 ssl http2' : '80'};`,
        `  server_name ${domain};`,
        proxyTarget
          ? `  location / { proxy_pass ${proxyTarget}; proxy_set_header Host $host; }`
          : `  root ${docRoot}; index index.html; location / { try_files $uri $uri/ /index.html; }`,
        `}`,
      ].join('\n');
    }
    return [
      `${domain} {`,
      sslEnabled ? `  tls admin@${domain}` : `  # HTTP only`,
      proxyTarget ? `  reverse_proxy ${proxyTarget}` : `  root * ${docRoot}\n  file_server`,
      `}`,
    ].join('\n');
  }

  const generatedPass =
    options.adminPassword || process.env.KAALON_ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url');
  const isGenerated = !options.adminPassword && !process.env.KAALON_ADMIN_PASSWORD;

  const passSalt = crypto.randomBytes(16);
  const passHash = crypto.scryptSync(generatedPass, passSalt, 32);

  const sessionSecret = options.sessionSecret || process.env.KAALON_SESSION_SECRET || crypto.randomBytes(32);

  const loginBuckets = new Map();
  const mailBuckets = new Map();
  const requestLogs = [];

  function verifyPassword(candidate) {
    if (typeof candidate !== 'string' || !candidate) return false;
    const derived = crypto.scryptSync(candidate, passSalt, 32);
    return crypto.timingSafeEqual(derived, passHash);
  }

  function signSession() {
    const exp = Date.now() + SESSION_TTL_MS;
    const payload = Buffer.from(
      JSON.stringify({ exp, n: crypto.randomBytes(8).toString('hex') }),
      'utf8'
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifySession(token) {
    if (typeof token !== 'string' || !token.includes('.')) return false;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return false;
    const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return typeof parsed.exp === 'number' && parsed.exp > Date.now();
    } catch {
      return false;
    }
  }

  function isAuthenticated(req) {
    const cookies = parseCookies(req.headers.cookie);
    return verifySession(cookies[SESSION_COOKIE]);
  }

  function clientKey(req) {
    if (trustProxy && typeof req.headers['x-forwarded-for'] === 'string') {
      return req.headers['x-forwarded-for'].split(',')[0].trim();
    }
    return req.socket.remoteAddress || 'unknown';
  }

  function checkRateLimit(bucketMap, ip) {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const history = (bucketMap.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (history.length >= maxAttempts) {
      bucketMap.set(ip, history);
      return false;
    }
    history.push(now);
    bucketMap.set(ip, history);
    return true;
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);
      const method = (req.method || 'GET').toUpperCase();
      const startedAt = Date.now();
      if (pathname.startsWith('/api/')) {
        res.on('finish', () => {
          requestLogs.unshift({
            id: crypto.randomBytes(4).toString('hex'),
            timestamp: new Date().toISOString(),
            method,
            path: pathname,
            status: res.statusCode,
            durationMs: Math.max(0, Date.now() - startedAt),
          });
          if (requestLogs.length > 250) requestLogs.length = 250;
        });
      }

      // Health & API endpoints
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, { ok: true, mode: 'vps' });
      }

      if (pathname === '/api/auth/status' && method === 'GET') {
        return sendJson(res, 200, { vpsMode: true, authenticated: isAuthenticated(req) });
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const ip = clientKey(req);
        if (!checkRateLimit(loginBuckets, ip)) {
          return sendJson(res, 429, { error: 'Too many login attempts. Wait 15 minutes and retry.' });
        }
        const body = await readJsonBody(req, 16 * 1024);
        if (!verifyPassword(body?.password)) {
          return sendJson(res, 401, { error: 'Invalid password' });
        }
        const token = signSession();
        const isSecure = trustProxy && req.headers['x-forwarded-proto'] === 'https';
        const cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${isSecure ? '; Secure' : ''}`;
        return sendJson(res, 200, { authenticated: true }, { 'Set-Cookie': cookie });
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        const cookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
        return sendJson(res, 200, { authenticated: false }, { 'Set-Cookie': cookie });
      }

      if (pathname === '/api/project') {
        if (!isAuthenticated(req)) {
          return sendJson(res, 401, { error: 'Authentication required' });
        }
        if (method === 'GET') {
          try {
            const raw = await fs.readFile(projectFile, 'utf8');
            return sendJson(res, 200, { project: JSON.parse(raw) });
          } catch {
            return sendJson(res, 200, { project: null });
          }
        }
        if (method === 'PUT') {
          const body = await readJsonBody(req, 10 * 1024 * 1024);
          if (!body || typeof body.project !== 'object' || body.project === null) {
            return sendJson(res, 400, { error: 'Expected { project } object' });
          }
          await fs.mkdir(dataDir, { recursive: true });
          await fs.writeFile(projectFile, JSON.stringify(body.project, null, 2), 'utf8');
          return sendJson(res, 200, { saved: true });
        }
      }

      if (pathname === '/api/publish' && method === 'POST') {
        if (!isAuthenticated(req)) {
          return sendJson(res, 401, { error: 'Authentication required' });
        }
        const body = await readJsonBody(req, 25 * 1024 * 1024);
        const files = body?.files;
        if (!files || typeof files !== 'object' || Array.isArray(files)) {
          return sendJson(res, 400, { error: 'Expected { files } map' });
        }
        const validated = [];
        for (const [relPath, content] of Object.entries(files)) {
          const clean = sanitizePublishPath(relPath);
          if (!clean) {
            return sendJson(res, 400, { error: `Unsafe file path rejected: ${relPath}` });
          }
          if (typeof content !== 'string') {
            return sendJson(res, 400, { error: `File content must be a string: ${clean}` });
          }
          validated.push([clean, content]);
        }

        await fs.rm(siteDir, { recursive: true, force: true });
        await fs.mkdir(siteDir, { recursive: true });
        for (const [rel, content] of validated) {
          const dest = path.join(siteDir, rel);
          await fs.mkdir(path.dirname(dest), { recursive: true });
          await fs.writeFile(dest, content, 'utf8');
        }
        return sendJson(res, 200, { published: validated.length });
      }

      if (pathname === '/api/sites' || pathname.startsWith('/api/sites/')) {
        if (!isAuthenticated(req)) {
          return sendJson(res, 401, { error: 'Authentication required' });
        }
        let existing = [];
        try {
          const rawSites = await fs.readFile(sitesFile, 'utf8');
          const parsed = JSON.parse(rawSites);
          if (Array.isArray(parsed)) existing = parsed;
        } catch {
          existing = [];
        }

        if (pathname === '/api/sites' && method === 'GET') {
          return sendJson(res, 200, { sites: existing });
        }
        if (pathname === '/api/sites' && method === 'POST') {
          const body = await readJsonBody(req, 15 * 1024 * 1024);
          const site = body?.site;
          if (!site || typeof site !== 'object' || typeof site.id !== 'string' || !site.id.trim()) {
            return sendJson(res, 400, { error: 'Expected { site: { id, ... } }' });
          }
          const next = existing.filter((s) => s.id !== site.id);
          next.unshift(site);
          await fs.mkdir(dataDir, { recursive: true });
          await fs.writeFile(sitesFile, JSON.stringify(next, null, 2), 'utf8');
          return sendJson(res, 200, { saved: true, count: next.length });
        }
        if (pathname.startsWith('/api/sites/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/sites/'.length)).trim();
          const next = existing.filter((s) => s.id !== delId);
          await fs.mkdir(dataDir, { recursive: true });
          await fs.writeFile(sitesFile, JSON.stringify(next, null, 2), 'utf8');
          return sendJson(res, 200, { deleted: next.length !== existing.length });
        }
      }

      if (pathname === '/api/mail' && method === 'POST') {
        const ip = clientKey(req);
        if (!checkRateLimit(mailBuckets, ip)) {
          return sendJson(res, 429, { error: 'Too many mail requests. Wait and retry.' });
        }
        const body = await readJsonBody(req, 32 * 1024);
        const rawFrom = String(body?.from ?? body?.email ?? '').replace(/[\r\n]+/g, ' ').trim();
        const rawSubject = String(body?.subject ?? 'Website Contact').replace(/[\r\n]+/g, ' ').trim();
        const rawMessage = String(body?.message ?? '').trim();
        if (!rawMessage || rawMessage.length > 8000) {
          return sendJson(res, 400, { error: 'Message body is required (max 8000 chars)' });
        }
        const entry = {
          receivedAt: new Date().toISOString(),
          from: rawFrom.slice(0, 200),
          subject: rawSubject.slice(0, 200),
          message: rawMessage,
        };
        await fs.mkdir(dataDir, { recursive: true });
        await fs.appendFile(mailLogFile, `${JSON.stringify(entry)}\n`, 'utf8');

        const webhook = process.env.KAALON_MAIL_WEBHOOK_URL;
        if (webhook && /^https?:\/\//i.test(webhook)) {
          fetch(webhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry),
          }).catch(() => {});
        }
        return sendJson(res, 200, { ok: true, queued: true });
      }

      if (pathname.startsWith('/api/panel/')) {
        if (!isAuthenticated(req)) {
          return sendJson(res, 401, { error: 'Authentication required' });
        }
        const state = await loadPanelState();

        if (pathname === '/api/panel/overview' && method === 'GET') {
          const totalMem = os.totalmem();
          const freeMem = os.freemem();
          return sendJson(res, 200, {
            host: {
              hostname: os.hostname(),
              platform: os.platform(),
              arch: os.arch(),
              cpuCount: os.cpus().length,
              loadAvg: os.loadavg().map((v) => Number(v.toFixed(2))),
              totalMemMb: Math.round(totalMem / (1024 * 1024)),
              usedMemMb: Math.round((totalMem - freeMem) / (1024 * 1024)),
              uptimeSec: Math.round(os.uptime()),
              nodeVersion: process.version,
              publicHost: process.env.KAALON_PUBLIC_HOST || os.hostname(),
            },
            counts: {
              sites: state.sites.length,
              databases: state.databases.length,
              crons: state.crons.length,
              firewallRules: state.firewall.length,
              backups: state.backups.length,
              dnsRecords: state.dns.length,
              sslCerts: state.ssl.length,
              envVars: state.envVars.length,
              vpnPeers: state.vpnPeers.length,
              runningServices: state.services.filter((s) => s.status === 'running').length,
            },
          });
        }

        if (pathname === '/api/panel/sites' && method === 'GET') {
          return sendJson(res, 200, { sites: state.sites });
        }
        if (pathname === '/api/panel/sites' && method === 'POST') {
          const body = await readJsonBody(req, 32 * 1024);
          const domain = String(body?.domain ?? '').trim().toLowerCase();
          if (!DOMAIN_RE.test(domain)) {
            return sendJson(res, 400, { error: 'Valid domain name is required (e.g. app.example.com)' });
          }
          if (state.sites.some((s) => s.domain === domain)) {
            return sendJson(res, 400, { error: `Domain already exists: ${domain}` });
          }
          const proxyEngine = body?.proxyEngine === 'nginx' ? 'nginx' : 'caddy';
          const sslEnabled = body?.sslEnabled !== false;
          const docRoot = `/var/lib/kaalon/sites/${domain}`;
          const proxyTarget = typeof body?.proxyTarget === 'string' && /^https?:\/\/[a-z0-9.:-]+$/i.test(body.proxyTarget.trim())
            ? body.proxyTarget.trim()
            : '';
          const entry = {
            id: `site-${crypto.randomBytes(5).toString('hex')}`,
            domain,
            docRoot,
            proxyTarget,
            proxyEngine,
            sslEnabled,
            vhostConfig: buildVhostSnippet({ domain, docRoot, proxyTarget, sslEnabled, proxyEngine }),
            createdAt: new Date().toISOString(),
          };
          state.sites.unshift(entry);
          appendAudit(state, 'site.create', `Added website ${domain} (${proxyEngine})`);
          await savePanelState(state);
          return sendJson(res, 200, { site: entry, sites: state.sites });
        }
        if (pathname.startsWith('/api/panel/sites/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/sites/'.length)).trim();
          const prev = state.sites.find((s) => s.id === delId);
          state.sites = state.sites.filter((s) => s.id !== delId);
          if (prev) {
            appendAudit(state, 'site.delete', `Removed website ${prev.domain}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), sites: state.sites });
        }

        if (pathname === '/api/panel/databases' && method === 'GET') {
          return sendJson(res, 200, { databases: state.databases });
        }
        if (pathname === '/api/panel/databases' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const name = String(body?.name ?? '').trim().toLowerCase();
          if (!DB_IDENT_RE.test(name)) {
            return sendJson(res, 400, { error: 'Database name must match ^[a-z][a-z0-9_]{1,48}$' });
          }
          if (state.databases.some((d) => d.name === name)) {
            return sendJson(res, 400, { error: `Database already exists: ${name}` });
          }
          const engine = body?.engine === 'mysql' ? 'mysql' : 'postgresql';
          const rawUser = String(body?.username ?? `${name}_app`).trim().toLowerCase();
          if (!DB_IDENT_RE.test(rawUser)) {
            return sendJson(res, 400, { error: 'Username must match ^[a-z][a-z0-9_]{1,48}$' });
          }
          const rlsEnabled = body?.rlsEnabled !== false;
          const entry = {
            id: `db-${crypto.randomBytes(5).toString('hex')}`,
            name,
            engine,
            username: rawUser,
            rlsEnabled,
            connectionHint: engine === 'postgresql'
              ? `postgres://${rawUser}:<secret>@127.0.0.1:5432/${name}`
              : `mysql://${rawUser}:<secret>@127.0.0.1:3306/${name}`,
            createdAt: new Date().toISOString(),
          };
          state.databases.unshift(entry);
          appendAudit(state, 'database.create', `Provisioned ${engine} database ${name}`);
          await savePanelState(state);
          return sendJson(res, 200, { database: entry, databases: state.databases });
        }
        if (pathname.startsWith('/api/panel/databases/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/databases/'.length)).trim();
          const prev = state.databases.find((d) => d.id === delId);
          state.databases = state.databases.filter((d) => d.id !== delId);
          if (prev) {
            appendAudit(state, 'database.delete', `Dropped database record ${prev.name}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), databases: state.databases });
        }

        if (pathname === '/api/panel/crons' && method === 'GET') {
          return sendJson(res, 200, { crons: state.crons });
        }
        if (pathname === '/api/panel/crons' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const label = String(body?.label ?? '').trim();
          const schedule = String(body?.schedule ?? '*/5 * * * *').trim();
          const command = String(body?.command ?? '').trim();
          const fields = schedule.split(/\s+/);
          if (!label || label.length > 80) {
            return sendJson(res, 400, { error: 'Job label is required (1-80 chars)' });
          }
          if (fields.length !== 5 || !fields.every((f) => CRON_FIELD_RE.test(f))) {
            return sendJson(res, 400, { error: 'Schedule must be a valid 5-field cron expression' });
          }
          if (!command || command.length > 240) {
            return sendJson(res, 400, { error: 'Command description is required (1-240 chars)' });
          }
          const entry = {
            id: `cron-${crypto.randomBytes(5).toString('hex')}`,
            label,
            schedule,
            command,
            enabled: body?.enabled !== false,
            createdAt: new Date().toISOString(),
          };
          state.crons.unshift(entry);
          appendAudit(state, 'cron.create', `Added cron job "${label}" (${schedule})`);
          await savePanelState(state);
          return sendJson(res, 200, { cron: entry, crons: state.crons });
        }
        if (pathname.startsWith('/api/panel/crons/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/crons/'.length)).trim();
          const prev = state.crons.find((c) => c.id === delId);
          state.crons = state.crons.filter((c) => c.id !== delId);
          if (prev) {
            appendAudit(state, 'cron.delete', `Removed cron job "${prev.label}"`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), crons: state.crons });
        }

        if (pathname === '/api/panel/firewall' && method === 'GET') {
          return sendJson(res, 200, { rules: state.firewall });
        }
        if (pathname === '/api/panel/firewall' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const port = Number(body?.port);
          const protocol = body?.protocol === 'udp' ? 'udp' : 'tcp';
          const action = body?.action === 'deny' ? 'deny' : 'allow';
          const source = String(body?.source ?? '0.0.0.0/0').trim().slice(0, 64) || '0.0.0.0/0';
          const comment = String(body?.comment ?? '').trim().slice(0, 80);
          if (!Number.isInteger(port) || port < 1 || port > 65535) {
            return sendJson(res, 400, { error: 'Port must be an integer between 1 and 65535' });
          }
          const entry = {
            id: `fw-${crypto.randomBytes(5).toString('hex')}`,
            port,
            protocol,
            action,
            source,
            comment,
            createdAt: new Date().toISOString(),
          };
          state.firewall.unshift(entry);
          appendAudit(state, 'firewall.add', `${action.toUpperCase()} ${port}/${protocol} from ${source}`);
          await savePanelState(state);
          return sendJson(res, 200, { rule: entry, rules: state.firewall });
        }
        if (pathname.startsWith('/api/panel/firewall/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/firewall/'.length)).trim();
          const prev = state.firewall.find((f) => f.id === delId);
          state.firewall = state.firewall.filter((f) => f.id !== delId);
          if (prev) {
            appendAudit(state, 'firewall.delete', `Removed rule ${prev.port}/${prev.protocol}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), rules: state.firewall });
        }

        if (pathname === '/api/panel/services' && method === 'GET') {
          return sendJson(res, 200, { services: state.services });
        }
        if (pathname.startsWith('/api/panel/services/') && pathname.endsWith('/action') && method === 'POST') {
          const rawName = decodeURIComponent(
            pathname.slice('/api/panel/services/'.length, pathname.length - '/action'.length)
          ).trim();
          const body = await readJsonBody(req, 8 * 1024);
          const action = String(body?.action ?? '').trim();
          if (!ALLOWED_SERVICES.has(rawName)) {
            return sendJson(res, 400, { error: `Unknown service: ${rawName}` });
          }
          if (!ALLOWED_SERVICE_ACTIONS.has(action)) {
            return sendJson(res, 400, { error: `Invalid service action: ${action}` });
          }
          let target = state.services.find((s) => s.name === rawName);
          if (!target) {
            target = { name: rawName, status: 'running', pid: null, description: 'Managed service' };
            state.services.push(target);
          }
          target.status = action === 'stop' ? 'stopped' : 'running';
          target.lastActionAt = new Date().toISOString();
          appendAudit(state, `service.${action}`, `${action} executed for ${rawName}`);
          await savePanelState(state);
          return sendJson(res, 200, { service: target, services: state.services });
        }

        if (pathname === '/api/panel/backups' && method === 'GET') {
          return sendJson(res, 200, { backups: state.backups });
        }
        if (pathname === '/api/panel/backups' && method === 'POST') {
          const body = await readJsonBody(req, 8 * 1024);
          const label = String(body?.label ?? 'Manual Snapshot').trim().slice(0, 80) || 'Manual Snapshot';
          const stamp = new Date().toISOString().replace(/[:.]/g, '-');
          const filename = `kaalon-backup-${stamp}.json`;
          await fs.mkdir(backupsDir, { recursive: true });
          const snapshotBody = JSON.stringify(
            {
              createdAt: new Date().toISOString(),
              label,
              sites: state.sites.length,
              databases: state.databases.length,
              crons: state.crons.length,
            },
            null,
            2
          );
          await fs.writeFile(path.join(backupsDir, filename), snapshotBody, 'utf8');
          const entry = {
            id: `bak-${crypto.randomBytes(5).toString('hex')}`,
            filename,
            label,
            bytes: Buffer.byteLength(snapshotBody, 'utf8'),
            createdAt: new Date().toISOString(),
          };
          state.backups.unshift(entry);
          appendAudit(state, 'backup.create', `Created backup snapshot ${filename}`);
          await savePanelState(state);
          return sendJson(res, 200, { backup: entry, backups: state.backups });
        }

        if (pathname === '/api/panel/audit' && method === 'GET') {
          return sendJson(res, 200, { audit: state.audit });
        }

        if (pathname === '/api/panel/dns' && method === 'GET') {
          return sendJson(res, 200, { records: state.dns });
        }
        if (pathname === '/api/panel/dns' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const type = String(body?.type ?? 'A').trim().toUpperCase();
          const name = String(body?.name ?? '').trim().toLowerCase();
          const value = String(body?.value ?? '').trim();
          const ttl = Math.max(60, Math.min(86400, Number(body?.ttl) || 300));
          if (!DNS_TYPES.has(type)) {
            return sendJson(res, 400, { error: 'Invalid DNS record type' });
          }
          if (!name || name.length > 180 || !value || value.length > 512) {
            return sendJson(res, 400, { error: 'DNS record name and value are required' });
          }
          const entry = {
            id: `dns-${crypto.randomBytes(5).toString('hex')}`,
            type,
            name,
            value,
            ttl,
            createdAt: new Date().toISOString(),
          };
          state.dns.unshift(entry);
          appendAudit(state, 'dns.create', `Added ${type} record ${name}`);
          await savePanelState(state);
          return sendJson(res, 200, { record: entry, records: state.dns });
        }
        if (pathname.startsWith('/api/panel/dns/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/dns/'.length)).trim();
          const prev = state.dns.find((r) => r.id === delId);
          state.dns = state.dns.filter((r) => r.id !== delId);
          if (prev) {
            appendAudit(state, 'dns.delete', `Removed ${prev.type} record ${prev.name}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), records: state.dns });
        }

        if (pathname === '/api/panel/ssl' && method === 'GET') {
          return sendJson(res, 200, { certs: state.ssl });
        }
        if (pathname === '/api/panel/ssl' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const domain = String(body?.domain ?? '').trim().toLowerCase();
          const issuer = ['letsencrypt', 'custom', 'self-signed'].includes(body?.issuer)
            ? body.issuer
            : 'letsencrypt';
          if (!DOMAIN_RE.test(domain)) {
            return sendJson(res, 400, { error: 'Valid domain name is required for SSL certificate' });
          }
          const now = Date.now();
          const expiresAt = new Date(now + 90 * 24 * 60 * 60 * 1000).toISOString();
          const entry = {
            id: `ssl-${crypto.randomBytes(5).toString('hex')}`,
            domain,
            issuer,
            autoRenew: body?.autoRenew !== false,
            status: 'active',
            expiresAt,
            createdAt: new Date(now).toISOString(),
          };
          state.ssl = state.ssl.filter((c) => c.domain !== domain);
          state.ssl.unshift(entry);
          appendAudit(state, 'ssl.issue', `Configured ${issuer} TLS cert for ${domain}`);
          await savePanelState(state);
          return sendJson(res, 200, { cert: entry, certs: state.ssl });
        }
        if (pathname.startsWith('/api/panel/ssl/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/ssl/'.length)).trim();
          const prev = state.ssl.find((c) => c.id === delId);
          state.ssl = state.ssl.filter((c) => c.id !== delId);
          if (prev) {
            appendAudit(state, 'ssl.revoke', `Removed TLS cert ${prev.domain}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), certs: state.ssl });
        }

        if (pathname === '/api/panel/files' && method === 'GET') {
          const files = await walkSiteFiles(siteDir);
          return sendJson(res, 200, { files });
        }
        if (pathname === '/api/panel/files/read' && method === 'GET') {
          const clean = sanitizePublishPath(url.searchParams.get('path') || '');
          if (!clean) {
            return sendJson(res, 400, { error: 'Unsafe or invalid relative path' });
          }
          const full = path.join(siteDir, clean);
          try {
            const st = await fs.stat(full);
            if (!st.isFile() || st.size > 512 * 1024) {
              return sendJson(res, 400, { error: 'File unreadable or exceeds 512 KB edit cap' });
            }
            const content = await fs.readFile(full, 'utf8');
            return sendJson(res, 200, { path: clean, content });
          } catch {
            return sendJson(res, 404, { error: 'File not found' });
          }
        }
        if (pathname === '/api/panel/files/write' && method === 'PUT') {
          const body = await readJsonBody(req, 1024 * 1024);
          const clean = sanitizePublishPath(body?.path || '');
          if (!clean || typeof body?.content !== 'string') {
            return sendJson(res, 400, { error: 'Expected valid path and string content' });
          }
          const dest = path.join(siteDir, clean);
          await fs.mkdir(path.dirname(dest), { recursive: true });
          await fs.writeFile(dest, body.content, 'utf8');
          appendAudit(state, 'files.write', `Saved ${clean}`);
          await savePanelState(state);
          return sendJson(res, 200, { saved: true, path: clean, files: await walkSiteFiles(siteDir) });
        }
        if (pathname === '/api/panel/files' && method === 'DELETE') {
          const clean = sanitizePublishPath(url.searchParams.get('path') || '');
          if (!clean) {
            return sendJson(res, 400, { error: 'Unsafe or invalid relative path' });
          }
          await fs.rm(path.join(siteDir, clean), { force: true });
          appendAudit(state, 'files.delete', `Deleted ${clean}`);
          await savePanelState(state);
          return sendJson(res, 200, { deleted: true, files: await walkSiteFiles(siteDir) });
        }

        if (pathname === '/api/panel/env' && method === 'GET') {
          const reveal = url.searchParams.get('reveal') === '1';
          const vars = state.envVars.map((v) => ({
            key: v.key,
            maskedValue: maskSecretValue(v.value),
            value: reveal ? v.value : undefined,
            updatedAt: v.updatedAt,
          }));
          return sendJson(res, 200, { vars });
        }
        if (pathname === '/api/panel/env' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const key = String(body?.key ?? '').trim().toUpperCase();
          const value = String(body?.value ?? '');
          if (!ENV_KEY_RE.test(key)) {
            return sendJson(res, 400, { error: 'Variable name must match ^[A-Z_][A-Z0-9_]{1,64}$' });
          }
          if (!value || value.length > 4096) {
            return sendJson(res, 400, { error: 'Variable value must be 1-4096 chars' });
          }
          state.envVars = state.envVars.filter((v) => v.key !== key);
          state.envVars.unshift({ key, value, updatedAt: new Date().toISOString() });
          appendAudit(state, 'env.set', `Updated environment variable ${key}`);
          await savePanelState(state);
          return sendJson(res, 200, {
            vars: state.envVars.map((v) => ({ key: v.key, maskedValue: maskSecretValue(v.value), updatedAt: v.updatedAt })),
          });
        }
        if (pathname.startsWith('/api/panel/env/') && method === 'DELETE') {
          const delKey = decodeURIComponent(pathname.slice('/api/panel/env/'.length)).trim().toUpperCase();
          const prev = state.envVars.find((v) => v.key === delKey);
          state.envVars = state.envVars.filter((v) => v.key !== delKey);
          if (prev) {
            appendAudit(state, 'env.delete', `Removed environment variable ${delKey}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, {
            deleted: Boolean(prev),
            vars: state.envVars.map((v) => ({ key: v.key, maskedValue: maskSecretValue(v.value), updatedAt: v.updatedAt })),
          });
        }

        if (pathname === '/api/panel/network' && method === 'GET') {
          return sendJson(res, 200, { sshKeys: state.sshKeys, vpnPeers: state.vpnPeers });
        }
        if (pathname === '/api/panel/network/ssh-keys' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const label = String(body?.label ?? '').trim().slice(0, 80);
          const publicKey = String(body?.publicKey ?? '').trim();
          if (!label || !SSH_KEY_RE.test(publicKey)) {
            return sendJson(res, 400, { error: 'Provide a label and valid ssh-ed25519/ssh-rsa/ecdsa public key' });
          }
          const fp = `SHA256:${crypto.createHash('sha256').update(publicKey).digest('base64').replace(/=+$/, '')}`;
          const entry = {
            id: `ssh-${crypto.randomBytes(5).toString('hex')}`,
            label,
            fingerprint: fp,
            keyPreview: `${publicKey.slice(0, 28)}...${publicKey.slice(-16)}`,
            createdAt: new Date().toISOString(),
          };
          state.sshKeys.unshift(entry);
          appendAudit(state, 'ssh.add', `Added SSH key ${label} (${fp})`);
          await savePanelState(state);
          return sendJson(res, 200, { sshKey: entry, sshKeys: state.sshKeys });
        }
        if (pathname.startsWith('/api/panel/network/ssh-keys/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/network/ssh-keys/'.length)).trim();
          const prev = state.sshKeys.find((k) => k.id === delId);
          state.sshKeys = state.sshKeys.filter((k) => k.id !== delId);
          if (prev) {
            appendAudit(state, 'ssh.delete', `Revoked SSH key ${prev.label}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), sshKeys: state.sshKeys });
        }
        if (pathname === '/api/panel/network/vpn-peers' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const name = String(body?.name ?? '').trim().slice(0, 64);
          const address = String(body?.address ?? '10.8.0.2/32').trim();
          const allowedIps = String(body?.allowedIps ?? '10.8.0.0/24').trim();
          const endpoint = String(body?.endpoint ?? `${hostHeaderHost(req)}:51820`).trim();
          if (!name || !/^\d+\.\d+\.\d+\.\d+\/\d{1,2}$/.test(address)) {
            return sendJson(res, 400, { error: 'Peer name and valid IPv4 CIDR (e.g. 10.8.0.2/32) required' });
          }
          const clientConf = [
            '[Interface]',
            `# Peer: ${name}`,
            'PrivateKey = <client-private-key>',
            `Address = ${address}`,
            'DNS = 1.1.1.1',
            '',
            '[Peer]',
            'PublicKey = <server-wireguard-public-key>',
            `AllowedIPs = ${allowedIps}`,
            `Endpoint = ${endpoint}`,
            'PersistentKeepalive = 25',
          ].join('\n');
          const entry = {
            id: `vpn-${crypto.randomBytes(5).toString('hex')}`,
            name,
            address,
            allowedIps,
            endpoint,
            clientConf,
            createdAt: new Date().toISOString(),
          };
          state.vpnPeers.unshift(entry);
          appendAudit(state, 'vpn.peer.create', `Added WireGuard peer ${name} (${address})`);
          await savePanelState(state);
          return sendJson(res, 200, { vpnPeer: entry, vpnPeers: state.vpnPeers });
        }
        if (pathname.startsWith('/api/panel/network/vpn-peers/') && method === 'DELETE') {
          const delId = decodeURIComponent(pathname.slice('/api/panel/network/vpn-peers/'.length)).trim();
          const prev = state.vpnPeers.find((p) => p.id === delId);
          state.vpnPeers = state.vpnPeers.filter((p) => p.id !== delId);
          if (prev) {
            appendAudit(state, 'vpn.peer.delete', `Revoked WireGuard peer ${prev.name}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), vpnPeers: state.vpnPeers });
        }

        if (pathname === '/api/panel/logs' && method === 'GET') {
          let mailSubmissions = [];
          try {
            const raw = await fs.readFile(mailLogFile, 'utf8');
            mailSubmissions = raw
              .trim()
              .split(/\r?\n/)
              .filter(Boolean)
              .slice(-50)
              .reverse()
              .map((line) => JSON.parse(line));
          } catch {
            mailSubmissions = [];
          }
          return sendJson(res, 200, { logs: requestLogs, mailSubmissions });
        }
        if (pathname === '/api/panel/logs' && method === 'DELETE') {
          requestLogs.length = 0;
          appendAudit(state, 'logs.clear', 'Cleared API request log buffer');
          await savePanelState(state);
          return sendJson(res, 200, { cleared: true, logs: [] });
        }

        if (pathname === '/api/panel/diagnostics' && method === 'GET') {
          let disk = { totalGb: 0, freeGb: 0, usedPct: 0 };
          try {
            if (typeof fs.statfs === 'function') {
              await fs.mkdir(dataDir, { recursive: true });
              const st = await fs.statfs(dataDir);
              const total = Number(st.blocks) * Number(st.bsize);
              const avail = Number(st.bavail) * Number(st.bsize);
              const totalGb = Number((total / 1024 ** 3).toFixed(1));
              const freeGb = Number((avail / 1024 ** 3).toFixed(1));
              const usedPct = total > 0 ? Math.min(100, Math.round(((total - avail) / total) * 100)) : 0;
              disk = { totalGb, freeGb, usedPct };
            }
          } catch {
            // Leave disk zeros if host restricts statfs
          }

          const interfaces = [];
          for (const [ifName, entries] of Object.entries(os.networkInterfaces())) {
            for (const info of entries || []) {
              if (!info.internal) {
                interfaces.push({
                  name: ifName,
                  family: String(info.family),
                  address: info.address,
                });
              }
            }
          }

          return sendJson(res, 200, {
            panelOnly,
            disk,
            interfaces,
            memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
            nodeVersion: process.version,
          });
        }

        if (pathname === '/api/panel/containers' && method === 'GET') {
          return sendJson(res, 200, { containers: state.containers });
        }
        if (pathname === '/api/panel/containers' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const name = String(body?.name ?? '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
          const image = String(body?.image ?? '').trim();
          const port = Math.max(1, Math.min(65535, Number(body?.port) || 4000));
          const restartPolicy = ['unless-stopped', 'always', 'on-failure', 'no'].includes(body?.restartPolicy)
            ? body.restartPolicy
            : 'unless-stopped';
          if (!name || !image || !/^[a-z0-9._/:@-]+$/i.test(image)) {
            return sendJson(res, 400, { error: 'Valid container name and image reference required' });
          }
          const composeYaml = [
            'services:',
            `  ${name}:`,
            `    image: ${image}`,
            `    restart: ${restartPolicy}`,
            '    ports:',
            `      - "127.0.0.1:${port}:${port}"`,
          ].join('\n');
          const entry = {
            id: `ctr-${crypto.randomBytes(5).toString('hex')}`,
            name,
            image,
            port,
            restartPolicy,
            status: 'running',
            composeYaml,
            createdAt: new Date().toISOString(),
          };
          state.containers.unshift(entry);
          appendAudit(state, 'container.create', `Added app container ${name} (${image})`);
          await savePanelState(state);
          return sendJson(res, 200, { container: entry, containers: state.containers });
        }
        if (pathname.startsWith('/api/panel/containers/') && pathname.endsWith('/action') && method === 'POST') {
          const id = decodeURIComponent(
            pathname.slice('/api/panel/containers/'.length, pathname.length - '/action'.length)
          ).trim();
          const body = await readJsonBody(req, 8 * 1024);
          const action = String(body?.action ?? '').trim();
          if (!['start', 'stop', 'restart'].includes(action)) {
            return sendJson(res, 400, { error: 'Action must be start, stop, or restart' });
          }
          const target = state.containers.find((c) => c.id === id);
          if (!target) {
            return sendJson(res, 404, { error: 'Container not found' });
          }
          target.status = action === 'stop' ? 'stopped' : 'running';
          appendAudit(state, `container.${action}`, `${action} on container ${target.name}`);
          await savePanelState(state);
          return sendJson(res, 200, { container: target, containers: state.containers });
        }
        if (pathname.startsWith('/api/panel/containers/') && method === 'DELETE') {
          const id = decodeURIComponent(pathname.slice('/api/panel/containers/'.length)).trim();
          const prev = state.containers.find((c) => c.id === id);
          state.containers = state.containers.filter((c) => c.id !== id);
          if (prev) {
            appendAudit(state, 'container.delete', `Removed container ${prev.name}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), containers: state.containers });
        }

        if (pathname === '/api/panel/mail' && method === 'GET') {
          return sendJson(res, 200, { mailAccounts: state.mailAccounts });
        }
        if (pathname === '/api/panel/mail' && method === 'POST') {
          const body = await readJsonBody(req, 16 * 1024);
          const address = String(body?.address ?? '').trim().toLowerCase();
          const mode = body?.mode === 'forwarder' ? 'forwarder' : 'mailbox';
          const forwardTo = String(body?.forwardTo ?? '').trim().toLowerCase();
          const quotaMb = Math.max(50, Math.min(102400, Number(body?.quotaMb) || 1024));
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
            return sendJson(res, 400, { error: 'Valid email address required' });
          }
          if (mode === 'forwarder' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forwardTo)) {
            return sendJson(res, 400, { error: 'Valid destination email required for forwarder' });
          }
          const entry = {
            id: `mail-${crypto.randomBytes(5).toString('hex')}`,
            address,
            mode,
            forwardTo: mode === 'forwarder' ? forwardTo : '',
            quotaMb,
            createdAt: new Date().toISOString(),
          };
          state.mailAccounts = state.mailAccounts.filter((m) => m.address !== address);
          state.mailAccounts.unshift(entry);
          appendAudit(state, 'mail.create', `Configured ${mode} ${address}`);
          await savePanelState(state);
          return sendJson(res, 200, { mailAccount: entry, mailAccounts: state.mailAccounts });
        }
        if (pathname.startsWith('/api/panel/mail/') && method === 'DELETE') {
          const id = decodeURIComponent(pathname.slice('/api/panel/mail/'.length)).trim();
          const prev = state.mailAccounts.find((m) => m.id === id);
          state.mailAccounts = state.mailAccounts.filter((m) => m.id !== id);
          if (prev) {
            appendAudit(state, 'mail.delete', `Removed mail route ${prev.address}`);
            await savePanelState(state);
          }
          return sendJson(res, 200, { deleted: Boolean(prev), mailAccounts: state.mailAccounts });
        }

        if (pathname === '/api/panel/tokens' && method === 'GET') {
          const tokens = state.apiTokens.map((t) => ({
            id: t.id,
            label: t.label,
            role: t.role,
            prefix: t.prefix,
            createdAt: t.createdAt,
          }));
          return sendJson(res, 200, { tokens });
        }
        if (pathname === '/api/panel/tokens' && method === 'POST') {
          const body = await readJsonBody(req, 8 * 1024);
          const label = String(body?.label ?? '').trim().slice(0, 64);
          const role = ['admin', 'operator', 'readonly'].includes(body?.role) ? body.role : 'operator';
          if (!label) {
            return sendJson(res, 400, { error: 'Token label is required' });
          }
          const rawToken = `kln_${crypto.randomBytes(16).toString('hex')}`;
          const sha256Hash = crypto.createHash('sha256').update(rawToken).digest('hex');
          const prefix = rawToken.slice(0, 10);
          const entry = {
            id: `tok-${crypto.randomBytes(5).toString('hex')}`,
            label,
            role,
            prefix,
            sha256Hash,
            createdAt: new Date().toISOString(),
          };
          state.apiTokens.unshift(entry);
          appendAudit(state, 'token.create', `Issued ${role} API token "${label}" (${prefix}...)`);
          await savePanelState(state);
          return sendJson(res, 200, {
            token: rawToken,
            meta: { id: entry.id, label: entry.label, role: entry.role, prefix: entry.prefix, createdAt: entry.createdAt },
            tokens: state.apiTokens.map((t) => ({ id: t.id, label: t.label, role: t.role, prefix: t.prefix, createdAt: t.createdAt })),
          });
        }
        if (pathname.startsWith('/api/panel/tokens/') && method === 'DELETE') {
          const id = decodeURIComponent(pathname.slice('/api/panel/tokens/'.length)).trim();
          const prev = state.apiTokens.find((t) => t.id === id);
          state.apiTokens = state.apiTokens.filter((t) => t.id !== id);
          if (prev) {
            appendAudit(state, 'token.revoke', `Revoked API token "${prev.label}"`);
            await savePanelState(state);
          }
          return sendJson(res, 200, {
            deleted: Boolean(prev),
            tokens: state.apiTokens.map((t) => ({ id: t.id, label: t.label, role: t.role, prefix: t.prefix, createdAt: t.createdAt })),
          });
        }

        if (pathname === '/api/panel/custom-design') {
          if (method === 'GET') {
            try {
              const raw = await fs.readFile(customDesignFile, 'utf8');
              const parsed = JSON.parse(raw);
              return sendJson(res, 200, {
                enabled: Boolean(parsed?.enabled),
                project: parsed?.project ?? null,
                updatedAt: parsed?.updatedAt ?? null,
              });
            } catch {
              return sendJson(res, 200, { enabled: false, project: null, updatedAt: null });
            }
          }
          if (method === 'PUT') {
            const body = await readJsonBody(req, 10 * 1024 * 1024);
            const project = body?.project;
            if (!project || typeof project !== 'object' || !Array.isArray(project.pages)) {
              return sendJson(res, 400, { error: 'Expected { project } with pages array' });
            }
            const missingSlots = findMissingDesignSlots(project);
            if (missingSlots.length > 0) {
              return sendJson(res, 400, {
                error: `Missing required panel slots: ${missingSlots.join(', ')}`,
                missingSlots,
              });
            }
            const record = {
              enabled: body?.enabled !== false,
              project,
              updatedAt: new Date().toISOString(),
            };
            await fs.mkdir(dataDir, { recursive: true });
            await fs.writeFile(customDesignFile, JSON.stringify(record, null, 2), 'utf8');
            appendAudit(state, 'panel.design.publish', 'Published custom VPS control panel layout');
            await savePanelState(state);
            return sendJson(res, 200, record);
          }
          if (method === 'DELETE') {
            await fs.rm(customDesignFile, { force: true });
            appendAudit(state, 'panel.design.reset', 'Reset VPS control panel to default UI');
            await savePanelState(state);
            return sendJson(res, 200, { reset: true });
          }
        }

        return sendJson(res, 404, { error: 'Unknown panel endpoint' });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'Not found' });
      }

      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, { 'X-Content-Type-Options': 'nosniff' });
        res.end('Method Not Allowed');
        return;
      }

      // Studio, Panel & Docs routes (/studio, /panel, /admin, /course, /help)
      if (pathname === '/panel' || pathname === '/panel/') {
        res.writeHead(302, { Location: '/studio/#/server-panel' });
        res.end();
        return;
      }
      if (pathname === '/studio' || pathname === '/admin' || pathname === '/admin/') {
        res.writeHead(302, { Location: '/studio/' });
        res.end();
        return;
      }

      if (pathname.startsWith('/studio/')) {
        const rel = pathname.slice('/studio/'.length) || 'index.html';
        const served = await serveStaticFile(res, distDir, rel, true);
        if (served) return;
      }

      if (
        pathname.startsWith('/course/') ||
        pathname === '/course' ||
        pathname.startsWith('/help/') ||
        pathname === '/help' ||
        pathname.startsWith('/assets/')
      ) {
        if (pathname === '/course' || pathname === '/help') {
          res.writeHead(302, { Location: `${pathname}/` });
          res.end();
          return;
        }
        const served = await serveStaticFile(res, distDir, pathname, true);
        if (served) return;
      }

      // Panel-only deployments route / directly to /panel/
      if (panelOnly && (pathname === '/' || pathname === '/index.html')) {
        res.writeHead(302, { Location: '/panel/' });
        res.end();
        return;
      }

      // Public live published site at /
      const publicServed = await serveStaticFile(res, siteDir, pathname, false);
      if (publicServed) return;

      // Fallback when no site has been published yet
      if (pathname === '/' || pathname === '/index.html') {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(
          `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kaalon Server Ready</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08080a;color:#f3f4f6;font-family:system-ui,sans-serif}.card{max-width:440px;padding:28px;border:1px solid #21232b;border-radius:10px;background:#0d0e12}a{display:inline-block;margin-top:16px;padding:9px 16px;background:#3b82f6;color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500}h1{margin:0 0 8px;font-size:20px}p{margin:0;color:#9ca3af;font-size:14px;line-height:1.5}</style></head><body><div class="card"><h1>Kaalon Self-Hosted Server</h1><p>No site has been published yet. Open the builder studio to create pages and publish directly to this domain.</p><a href="/studio/">Open Kaalon Studio</a></div></body></html>`
        );
        return;
      }

      res.writeHead(404, { 'X-Content-Type-Options': 'nosniff' });
      res.end('Not Found');
    } catch (err) {
      const code = err && typeof err.statusCode === 'number' ? err.statusCode : 500;
      sendJson(res, code, { error: code === 413 ? 'Payload too large' : 'Internal server error' });
    }
  });

  return {
    server,
    generatedPass,
    isGenerated,
    listen: (port = 3000, host = '0.0.0.0') =>
      new Promise((resolve) => {
        server.listen(port, host, () => resolve(server.address()));
      }),
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const app = createKaalonVpsServer();
  await app.listen(port, host);
  console.log(`Kaalon VPS server listening on http://127.0.0.1:${port}`);
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const info of ifaces || []) {
      if (info.family === 'IPv4' && !info.internal) {
        console.log(`Wi-Fi / LAN URL: http://${info.address}:${port}`);
      }
    }
  }
  console.log(`Studio URL: http://127.0.0.1:${port}/studio/`);
  if (app.isGenerated) {
    console.error(`KAALON_ADMIN_PASSWORD not set. Temporary session password: ${app.generatedPass}`);
  }
}
