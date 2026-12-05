import { compileLogicStacksToJs } from './logicCompiler';
import type { CanvasNode, KaalonProject } from './types';

export type SecuritySeverity = 'critical' | 'high' | 'medium' | 'low';

export interface SecurityFixTarget {
  kind:
    | 'remove-file'
    | 'add-headers'
    | 'add-noopener'
    | 'scrub-js-href'
    | 'upgrade-https'
    | 'strip-inline-handler'
    | 'harden-cookies';
  path?: string;
  pageId?: string;
  nodeId?: string;
  attrKey?: string;
  stackId?: string;
  blockId?: string;
  paramKey?: string;
}

export interface SecurityFinding {
  id: string;
  severity: SecuritySeverity;
  category: 'Secrets' | 'XSS & Links' | 'Transport & Headers' | 'Files & Storage' | 'Payments & Auth';
  title: string;
  detail: string;
  whyItMatters?: string;
  proposedFix?: string;
  fixTarget?: SecurityFixTarget;
  location?: string;
  autoFixable: boolean;
}

export interface LiveSecurityProbeReport {
  url: string;
  ok: boolean;
  status: number;
  https: boolean;
  headers: Record<string, string>;
  exposedFiles: string[];
  findings: SecurityFinding[];
  note: string;
}

const SECRET_PATTERNS: { name: string; re: RegExp }[] = [
  { name: 'Stripe Live/Test Secret Key', re: /\bsk_(live|test)_[0-9A-Za-z]{16,}\b/ },
  { name: 'AWS Access Key ID', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API Key', re: /\bAIza[0-9A-Za-z_-]{20,}\b/ },
  { name: 'GitHub Personal Access Token', re: /\bgh[ps]_[0-9A-Za-z]{20,}\b/ },
  { name: 'Hardcoded Private Key Block', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const HARDENED_CF_HEADERS = `/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https:; frame-ancestors 'none'
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/*.env*
  X-Robots-Tag: noindex
`;

function walkNodes(node: CanvasNode, pageName: string, visitor: (n: CanvasNode, page: string) => void): void {
  visitor(node, pageName);
  for (const ch of node.children) walkNodes(ch, pageName, visitor);
}

export function scanProjectSecurity(project: KaalonProject): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  let idx = 0;
  const nextId = () => `sec_${++idx}`;

  // 1. Check secrets and XSS sinks across customJs & compiled logic & project.files
  const compiledLogic = compileLogicStacksToJs(project.logicStacks ?? []);
  const codeCorpora: { loc: string; text: string }[] = [
    { loc: 'custom.js', text: project.customJs || '' },
    { loc: 'logic (app.js)', text: compiledLogic },
    ...Object.entries(project.files ?? {}).map(([k, v]) => ({ loc: k, text: v || '' })),
  ];

  for (const corp of codeCorpora) {
    if (!corp.text) continue;
    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(corp.text)) {
        findings.push({
          id: nextId(),
          severity: 'critical',
          category: 'Secrets',
          title: `Potential exposed secret (${pat.name})`,
          detail: `Detected pattern in ${corp.loc}. Move credentials to server environment secrets instead of shipping them to client assets.`,
          location: corp.loc,
          autoFixable: false,
        });
      }
    }
    if (corp.loc !== '_headers' && /\b(eval\s*\(|document\.write\s*\(|\.\s*innerHTML\s*=)/.test(corp.text)) {
      findings.push({
        id: nextId(),
        severity: 'high',
        category: 'XSS & Links',
        title: 'DOM injection or dynamic evaluation sink detected',
        detail: `Found eval(), document.write(), or innerHTML assignment in ${corp.loc}. Use textContent cleanly.`,
        location: corp.loc,
        autoFixable: false,
      });
    }
  }

  // 2. Check exposed dotfiles or local DB files in public files map
  for (const path of Object.keys(project.files ?? {})) {
    const low = path.toLowerCase();
    if (
      low === '.env' ||
      low.startsWith('.env.') ||
      low.includes('.git/') ||
      low.endsWith('.sqlite') ||
      low.endsWith('.sqlite3') ||
      low.endsWith('.db')
    ) {
      findings.push({
        id: nextId(),
        severity: 'critical',
        category: 'Files & Storage',
        title: `Sensitive file included in export (${path})`,
        detail: 'Database files and .env secrets must never live inside static web roots.',
        whyItMatters:
          'Publicly served .env, .git, or database files expose API keys, database contents, and source history to anyone requesting that URL.',
        proposedFix: `Remove "${path}" from the static bundle map (project.files). Keep environment secrets outside public HTML output.`,
        fixTarget: { kind: 'remove-file', path },
        location: path,
        autoFixable: true,
      });
    }
  }

  // 3. Check _headers security baseline
  const headersRaw = project.files?.['_headers'] || '';
  if (
    !headersRaw.includes('Content-Security-Policy') ||
    !headersRaw.includes('X-Frame-Options') ||
    !headersRaw.includes('Strict-Transport-Security')
  ) {
    findings.push({
      id: nextId(),
      severity: 'medium',
      category: 'Transport & Headers',
      title: 'Missing hardened _headers security policy',
      detail: 'Add Content-Security-Policy, HSTS, X-Frame-Options: DENY, X-Content-Type-Options, and Referrer-Policy.',
      whyItMatters:
        'Security response headers prevent clickjacking, MIME sniffing, downgraded HTTP connections, and unauthorized script execution.',
      proposedFix: `Create or update _headers with CSP, HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, and *.env* noindex rules.`,
      fixTarget: { kind: 'add-headers' },
      location: '_headers',
      autoFixable: true,
    });
  }

  // 3b. Check cookie security policy if enabled
  if (project.cookiePolicy?.enabled && (!project.cookiePolicy.secureFlag || project.cookiePolicy.sameSite === 'None')) {
    findings.push({
      id: nextId(),
      severity: 'medium',
      category: 'Payments & Auth',
      title: 'Cookie consent writes cookies without Strict/Lax Secure flags',
      detail: 'Enable the Secure flag and set SameSite to Lax or Strict to reduce CSRF and plaintext exposure.',
      whyItMatters:
        'Cookies without Secure can be transmitted over plain HTTP, and SameSite=None without HTTPS exposes session identifiers across origins.',
      proposedFix: 'Set cookiePolicy.secureFlag = true and cookiePolicy.sameSite = "Lax".',
      fixTarget: { kind: 'harden-cookies' },
      location: 'Site Suite -> Access & Privacy',
      autoFixable: true,
    });
  }

  // 4. Inspect DOM tree across all pages
  for (const page of project.pages) {
    walkNodes(page.root, page.name, (n, pg) => {
      for (const attrName of Object.keys(n.attrs ?? {})) {
        if (/^on[a-z]+$/i.test(attrName)) {
          findings.push({
            id: nextId(),
            severity: 'high',
            category: 'XSS & Links',
            title: `Inline event handler attribute "${attrName}" on "${n.label}"`,
            detail: `Inline HTML attributes like ${attrName} bypass Content-Security-Policy script-src controls.`,
            whyItMatters:
              'Inline HTML event attributes weaken CSP protection and create injection risk compared to compiled Visual Logic listeners.',
            proposedFix: `Remove the raw "${attrName}" attribute from "${n.label}" and attach a Visual Logic event listener instead.`,
            fixTarget: { kind: 'strip-inline-handler', pageId: page.id, nodeId: n.id, attrKey: attrName },
            location: `${pg} -> ${n.label}`,
            autoFixable: true,
          });
        }
      }

      if (n.attrs?.target === '_blank' && !(n.attrs?.rel || '').includes('noopener')) {
        findings.push({
          id: nextId(),
          severity: 'medium',
          category: 'XSS & Links',
          title: `External link "${n.label}" opens _blank without noopener`,
          detail: 'Add rel="noopener noreferrer" to prevent tabnabbing leaks.',
          whyItMatters:
            'Links with target="_blank" and no rel="noopener" can expose window.opener to the external page.',
          proposedFix: `Set rel="noopener noreferrer" on <${n.tag}> "${n.label}".`,
          fixTarget: { kind: 'add-noopener', pageId: page.id, nodeId: n.id },
          location: `${pg} -> ${n.label}`,
          autoFixable: true,
        });
      }

      const href = (n.attrs?.href || '').trim();
      const src = (n.attrs?.src || '').trim();
      const action = (n.attrs?.action || '').trim();
      if (/^javascript:/i.test(href)) {
        findings.push({
          id: nextId(),
          severity: 'high',
          category: 'XSS & Links',
          title: `javascript: URL on "${n.label}"`,
          detail: 'Replace javascript: links with click event listeners or clean anchors.',
          whyItMatters:
            'javascript: URIs execute arbitrary code outside CSP script hashes and are flagged by security auditors as XSS sinks.',
          proposedFix: `Replace "${href}" with "#" on "${n.label}".`,
          fixTarget: { kind: 'scrub-js-href', pageId: page.id, nodeId: n.id },
          location: `${pg} -> ${n.label}`,
          autoFixable: true,
        });
      }

      for (const [attrKey, attrVal] of [
        ['href', href],
        ['src', src],
        ['action', action],
        ['endpoint', n.binding?.endpoint || ''],
      ] as const) {
        if (
          attrVal.startsWith('http://') &&
          !attrVal.startsWith('http://localhost') &&
          !attrVal.startsWith('http://127.0.0.1')
        ) {
          findings.push({
            id: nextId(),
            severity: 'medium',
            category: 'Transport & Headers',
            title: `Plain HTTP reference on "${n.label}"`,
            detail: `URL "${attrVal}" uses unencrypted http:// instead of https://.`,
            whyItMatters:
              'Unencrypted HTTP links, assets, and form targets allow network interception and trigger browser mixed-content blocks.',
            proposedFix: `Upgrade "${attrVal}" to "https://${attrVal.slice(7)}".`,
            fixTarget: { kind: 'upgrade-https', pageId: page.id, nodeId: n.id, attrKey },
            location: `${pg} -> ${n.label}`,
            autoFixable: true,
          });
        }
      }

      if (n.customCode?.html) {
        if (/<script/i.test(n.customCode.html)) {
          findings.push({
            id: nextId(),
            severity: 'medium',
            category: 'XSS & Links',
            title: `Inline <script> inside Custom HTML node "${n.label}"`,
            detail: 'Move scripts into Visual Logic stacks or external app.js for strict CSP compliance.',
            whyItMatters:
              'Inline <script> blocks inside HTML markup are blocked when strict Content-Security-Policy headers are active.',
            proposedFix: 'Manual review: extract inline <script> logic into Visual Logic or Custom JS.',
            location: `${pg} -> ${n.label}`,
            autoFixable: false,
          });
        }
      }
    });
  }

  for (const stack of project.logicStacks ?? []) {
    for (const blk of stack.blocks ?? []) {
      for (const key of ['endpoint', 'url', 'verifyEndpoint', 'primaryUrl', 'fallbackUrl'] as const) {
        const v = (blk.params[key] || '').trim();
        if (v.startsWith('http://') && !v.startsWith('http://localhost') && !v.startsWith('http://127.0.0.1')) {
          findings.push({
            id: nextId(),
            severity: 'medium',
            category: 'Transport & Headers',
            title: `Plain HTTP endpoint in Visual Logic "${stack.name}"`,
            detail: `Parameter "${key}" calls "${v}" over HTTP.`,
            whyItMatters: 'Credentials and JSON payloads sent over plain HTTP can be read or modified in transit.',
            proposedFix: `Upgrade "${v}" to "https://${v.slice(7)}".`,
            fixTarget: { kind: 'upgrade-https', stackId: stack.id, blockId: blk.id, paramKey: key },
            location: `Logic -> ${stack.name}`,
            autoFixable: true,
          });
        }
      }
    }
  }

  return findings;
}

export function applySingleSecurityFix(project: KaalonProject, finding: SecurityFinding): boolean {
  const t = finding.fixTarget;
  if (!t) return false;

  if (t.kind === 'remove-file' && t.path && project.files && t.path in project.files) {
    delete project.files[t.path];
    return true;
  }
  if (t.kind === 'add-headers') {
    project.files = project.files || {};
    project.files['_headers'] = HARDENED_CF_HEADERS;
    return true;
  }
  if (t.kind === 'harden-cookies' && project.cookiePolicy) {
    project.cookiePolicy.secureFlag = true;
    if (project.cookiePolicy.sameSite === 'None') project.cookiePolicy.sameSite = 'Lax';
    return true;
  }
  if (t.stackId && t.blockId && t.paramKey && t.kind === 'upgrade-https') {
    const stack = (project.logicStacks ?? []).find((s) => s.id === t.stackId);
    const blk = stack?.blocks.find((b) => b.id === t.blockId);
    const val = blk?.params[t.paramKey] || '';
    if (blk && val.startsWith('http://')) {
      blk.params[t.paramKey] = 'https://' + val.slice('http://'.length);
      return true;
    }
    return false;
  }
  if (t.pageId && t.nodeId) {
    const page = project.pages.find((p) => p.id === t.pageId);
    if (!page) return false;
    let applied = false;
    walkNodes(page.root, page.name, (n) => {
      if (n.id !== t.nodeId) return;
      if (t.kind === 'add-noopener') {
        n.attrs.rel = 'noopener noreferrer';
        applied = true;
      } else if (t.kind === 'scrub-js-href') {
        n.attrs.href = '#';
        applied = true;
      } else if (t.kind === 'strip-inline-handler' && t.attrKey && t.attrKey in n.attrs) {
        delete n.attrs[t.attrKey];
        applied = true;
      } else if (t.kind === 'upgrade-https' && t.attrKey) {
        if (t.attrKey === 'endpoint' && n.binding?.endpoint?.startsWith('http://')) {
          n.binding.endpoint = 'https://' + n.binding.endpoint.slice('http://'.length);
          applied = true;
        } else if (n.attrs[t.attrKey]?.startsWith('http://')) {
          n.attrs[t.attrKey] = 'https://' + n.attrs[t.attrKey].slice('http://'.length);
          applied = true;
        }
      }
    });
    return applied;
  }
  return false;
}

export function applySecurityAutoFixes(project: KaalonProject): { fixedCount: number; summary: string[] } {
  const summary: string[] = [];
  let fixedCount = 0;

  // 1. Remove exposed dotfiles/databases from static export map
  if (project.files) {
    for (const path of Object.keys(project.files)) {
      const low = path.toLowerCase();
      if (
        low === '.env' ||
        low.startsWith('.env.') ||
        low.includes('.git/') ||
        low.endsWith('.sqlite') ||
        low.endsWith('.sqlite3') ||
        low.endsWith('.db')
      ) {
        delete project.files[path];
        fixedCount++;
        summary.push(`Removed exposed file "${path}" from static bundle`);
      }
    }

    const curHeaders = project.files['_headers'] || '';
    if (
      !curHeaders.includes('Content-Security-Policy') ||
      !curHeaders.includes('X-Frame-Options') ||
      !curHeaders.includes('Strict-Transport-Security')
    ) {
      project.files['_headers'] = HARDENED_CF_HEADERS;
      fixedCount++;
      summary.push('Wrote hardened CSP, HSTS, X-Frame-Options, and Referrer-Policy into _headers');
    }
  }

  // 2. Fix node links, targets, and external http:// URLs
  let upgradedLinks = 0;
  let fixedTargets = 0;
  let scrubbedJsHref = 0;

  for (const page of project.pages) {
    walkNodes(page.root, page.name, (n) => {
      if (n.attrs?.target === '_blank' && !(n.attrs?.rel || '').includes('noopener')) {
        n.attrs.rel = 'noopener noreferrer';
        fixedTargets++;
        fixedCount++;
      }
      if (n.attrs?.href && /^javascript:/i.test(n.attrs.href.trim())) {
        n.attrs.href = '#';
        scrubbedJsHref++;
        fixedCount++;
      }
      for (const k of ['href', 'src'] as const) {
        const v = (n.attrs?.[k] || '').trim();
        if (v.startsWith('http://') && !v.startsWith('http://localhost') && !v.startsWith('http://127.0.0.1')) {
          n.attrs[k] = 'https://' + v.slice('http://'.length);
          upgradedLinks++;
          fixedCount++;
        }
      }
      if (n.binding?.endpoint) {
        const ep = n.binding.endpoint.trim();
        if (ep.startsWith('http://') && !ep.startsWith('http://localhost') && !ep.startsWith('http://127.0.0.1')) {
          n.binding.endpoint = 'https://' + ep.slice('http://'.length);
          upgradedLinks++;
          fixedCount++;
        }
      }
    });
  }

  // 3. Upgrade external http:// in logic stack params
  for (const stack of project.logicStacks ?? []) {
    for (const blk of stack.blocks ?? []) {
      for (const key of ['endpoint', 'url', 'verifyEndpoint', 'primaryUrl', 'fallbackUrl'] as const) {
        const v = (blk.params[key] || '').trim();
        if (v.startsWith('http://') && !v.startsWith('http://localhost') && !v.startsWith('http://127.0.0.1')) {
          blk.params[key] = 'https://' + v.slice('http://'.length);
          upgradedLinks++;
          fixedCount++;
        }
      }
    }
  }

  if (fixedTargets > 0) summary.push(`Added rel="noopener noreferrer" on ${fixedTargets} external link(s)`);
  if (scrubbedJsHref > 0) summary.push(`Replaced ${scrubbedJsHref} javascript: URI link(s)`);
  if (upgradedLinks > 0) summary.push(`Upgraded ${upgradedLinks} external http:// reference(s) to https://`);

  return { fixedCount, summary };
}

export function calculateSecurityScore(findings: SecurityFinding[]): number {
  let score = 100;
  for (const f of findings) {
    if (f.severity === 'critical') score -= 25;
    else if (f.severity === 'high') score -= 14;
    else if (f.severity === 'medium') score -= 7;
    else score -= 3;
  }
  return Math.max(0, score);
}

export async function probeLiveSiteSecurity(rawUrl: string): Promise<LiveSecurityProbeReport> {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      url: trimmed,
      ok: false,
      status: 0,
      https: false,
      headers: {},
      exposedFiles: [],
      findings: [
        {
          id: 'probe_invalid_url',
          severity: 'high',
          category: 'Transport & Headers',
          title: 'Invalid Target URL',
          detail: 'Enter a complete http:// or https:// URL.',
          autoFixable: false,
        },
      ],
      note: 'URL validation failed before network probe.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      url: trimmed,
      ok: false,
      status: 0,
      https: false,
      headers: {},
      exposedFiles: [],
      findings: [
        {
          id: 'probe_scheme',
          severity: 'high',
          category: 'Transport & Headers',
          title: 'Unsupported URL Protocol',
          detail: 'Only http:// and https:// endpoints can be probed.',
          autoFixable: false,
        },
      ],
      note: 'Rejected non-HTTP scheme.',
    };
  }

  const findings: SecurityFinding[] = [];
  const https = parsed.protocol === 'https:';
  if (!https && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    findings.push({
      id: 'probe_https',
      severity: 'high',
      category: 'Transport & Headers',
      title: 'Target uses unencrypted HTTP',
      detail: 'Enable HTTPS / TLS 1.2+ on your domain or Cloudflare edge.',
      autoFixable: false,
    });
  }

  if (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const res = await invoke<{
        url: string;
        status_code: number;
        headers: Record<string, string>;
        exposed_env_status: number;
        exposed_git_status: number;
        error?: string;
      }>('probe_url_security', { url: parsed.toString() });

      const headers: Record<string, string> = {};
      for (const [k, v] of Object.entries(res.headers ?? {})) {
        headers[k.toLowerCase()] = v;
      }

      if (!headers['strict-transport-security'] && https) {
        findings.push({ id: 'probe_hsts', severity: 'medium', category: 'Transport & Headers', title: 'Missing Strict-Transport-Security header', detail: 'Enable HSTS on server or Cloudflare SSL/TLS Edge Certificates.', autoFixable: true });
      }
      if (!headers['content-security-policy']) {
        findings.push({ id: 'probe_csp', severity: 'medium', category: 'Transport & Headers', title: 'Missing Content-Security-Policy header', detail: 'Deploy hardened _headers CSP rules to mitigate XSS.', autoFixable: true });
      }
      if (!headers['x-frame-options']) {
        findings.push({ id: 'probe_xfo', severity: 'low', category: 'Transport & Headers', title: 'Missing X-Frame-Options / frame-ancestors', detail: 'Set X-Frame-Options: DENY to prevent clickjacking.', autoFixable: true });
      }
      if (!headers['x-content-type-options']) {
        findings.push({ id: 'probe_xcto', severity: 'low', category: 'Transport & Headers', title: 'Missing X-Content-Type-Options: nosniff', detail: 'Add nosniff header for static files.', autoFixable: true });
      }

      const exposedFiles: string[] = [];
      if (res.exposed_env_status >= 200 && res.exposed_env_status < 300) {
        exposedFiles.push('/.env');
        findings.push({ id: 'probe_env', severity: 'critical', category: 'Files & Storage', title: '/.env file returned HTTP 200', detail: 'Block dotfile access at Nginx/Caddy/Cloudflare WAF immediately.', autoFixable: false });
      }
      if (res.exposed_git_status >= 200 && res.exposed_git_status < 300) {
        exposedFiles.push('/.git/config');
        findings.push({ id: 'probe_git', severity: 'critical', category: 'Files & Storage', title: '/.git/config is publicly reachable', detail: 'Deny /.git access in web server configuration.', autoFixable: false });
      }

      return {
        url: res.url,
        ok: !res.error && res.status_code > 0,
        status: res.status_code,
        https,
        headers,
        exposedFiles,
        findings,
        note: res.error ? res.error : 'Probed live target headers and dotfile exposure via native desktop runner.',
      };
    } catch (err) {
      return {
        url: parsed.toString(),
        ok: false,
        status: 0,
        https,
        headers: {},
        exposedFiles: [],
        findings,
        note: err instanceof Error ? err.message : 'Native probe failed.',
      };
    }
  }

  // Web Browser probe (subject to browser CORS on cross-origin targets)
  try {
    const resp = await fetch(parsed.toString(), { method: 'HEAD' });
    const headers: Record<string, string> = {};
    resp.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    return {
      url: parsed.toString(),
      ok: resp.ok,
      status: resp.status,
      https,
      headers,
      exposedFiles: [],
      findings,
      note: 'Completed browser fetch check (note: cross-origin hosts only expose CORS-allowed headers in Web mode; Desktop mode inspects full headers).',
    };
  } catch {
    return {
      url: parsed.toString(),
      ok: false,
      status: 0,
      https,
      headers: {},
      exposedFiles: [],
      findings,
      note: 'Browser CORS blocked direct cross-origin header reading. Use Kaalon Desktop or CLI curl check (`npm audit` / Security header probe task) for deep origin probing.',
    };
  }
}
