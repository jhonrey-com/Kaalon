import {
  compilePageHtml,
  compileProjectScript,
  compileProjectToFiles,
  compileStylesheet,
} from '../core/htmlCodec';
import { detectEdition } from '../core/io';
import { loadSettings } from '../core/settings';
import type { KaalonStore } from '../core/state';
import { createIcon } from './icons';

export interface HostServerStatus {
  running: boolean;
  bind_host: string;
  port: number;
  custom_domain: string | null;
  local_url: string;
  lan_ip: string | null;
  network_url: string | null;
  domain_url: string | null;
}

export interface ServerModalController {
  element: HTMLElement;
  open: () => void;
  close: () => void;
  syncIfRunning: () => Promise<void>;
  openLivePreview: () => void;
}

function compiledToEntries(store: KaalonStore) {
  const compiled = compileProjectToFiles(store.getState().project);
  return Object.entries(compiled).map(([path, content]) => ({
    path,
    content,
    is_binary: false,
  }));
}

export function createServerModal(
  store: KaalonStore,
  onNotify: (msg: string) => void
): ServerModalController {
  const edition = detectEdition();
  let isRunning = false;

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-lg';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('server', 16));
  const titleEl = document.createElement('span');
  titleEl.textContent =
    edition === 'desktop' ? 'Host, HTTPS SSL & VPS Connectors' : 'Preview, SSL & VPS Connectors';
  titleWrap.appendChild(titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  header.append(titleWrap, closeBtn);

  const tabsRow = document.createElement('div');
  tabsRow.className = 'settings-tabs-bar';

  const body = document.createElement('div');
  body.className = 'studio-modal-body';
  modal.append(header, tabsRow, body);
  backdrop.appendChild(modal);

  let activeTab: 'host' | 'ssl' | 'vps' = 'host';

  function renderTabs(): void {
    tabsRow.replaceChildren();
    for (const t of [
      { id: 'host', label: edition === 'desktop' ? 'Local & LAN Host' : 'Instant Preview' },
      { id: 'ssl', label: 'HTTPS, SSL & Domain' },
      { id: 'vps', label: 'VPS & Private Lines' },
    ] as const) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn' + (activeTab === t.id ? ' active' : '');
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        activeTab = t.id;
        renderCurrentTab();
      });
      tabsRow.appendChild(btn);
    }
  }

  function close(): void {
    backdrop.hidden = true;
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  let liveChannel: BroadcastChannel | null =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('kaalon-live-preview') : null;
  let lastPreviewWin: Window | null = null;

  function buildStandaloneLiveHtml(): string {
    const st = store.getState();
    const project = st.project;
    const page = project.pages.find((p) => p.id === st.activePageId) ?? project.pages[0];
    const css = compileStylesheet(project);
    const js = compileProjectScript(project);
    const liveSyncScript = `\n(function(){
  var bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('kaalon-live-preview') : null;
  var applyUpdate = function(html) {
    if (!html || typeof html !== 'string') return;
    try {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      if (doc && doc.body) {
        var newStyle = doc.querySelector('style');
        var curStyle = document.querySelector('style');
        if (newStyle && curStyle) curStyle.textContent = newStyle.textContent || '';
        document.title = doc.title || document.title;
        document.body.innerHTML = doc.body.innerHTML;
      }
    } catch {}
  };
  if (bc) bc.addEventListener('message', function(ev) { if (ev.data && ev.data.html) applyUpdate(ev.data.html); });
  window.addEventListener('message', function(ev) { if (ev.data && ev.data.type === 'kaalon-preview-html') applyUpdate(ev.data.html); });
})();`;
    return compilePageHtml(
      page,
      css,
      js + liveSyncScript,
      false,
      Boolean(project.files['favicon.svg']),
      project.manifest.dependencies,
      project
    );
  }

  function openWebLivePreviewWindow(): void {
    const html = buildStandaloneLiveHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    lastPreviewWin = window.open(url, 'kaalon_live_preview');
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function openLivePreview(): void {
    if (edition === 'desktop') {
      void (async () => {
        try {
          const { invoke } = await import('@tauri-apps/api/core');
          let st = await invoke<HostServerStatus>('get_host_server_status');
          if (!st.running) {
            st = await invoke<HostServerStatus>('start_host_server', {
              bindMode: 'localhost',
              port: 4173,
              customDomain: null,
              files: compiledToEntries(store),
            });
            isRunning = st.running;
          }
          await invoke('open_external_url', { url: st.local_url });
          onNotify(`Opened live preview with auto-reload at ${st.local_url}`);
        } catch {
          openWebLivePreviewWindow();
        }
      })();
      return;
    }
    openWebLivePreviewWindow();
    onNotify('Opened Live Sync Preview tab (edits update automatically)');
  }

  async function syncIfRunning(): Promise<void> {
    const cfg = loadSettings();
    if (!cfg.livePreviewAutoSync) return;

    if (liveChannel || (lastPreviewWin && !lastPreviewWin.closed)) {
      const html = buildStandaloneLiveHtml();
      try {
        liveChannel?.postMessage({ html });
      } catch {
        // Ignore broadcast error
      }
      try {
        if (lastPreviewWin && !lastPreviewWin.closed) {
          lastPreviewWin.postMessage({ type: 'kaalon-preview-html', html }, '*');
        }
      } catch {
        // Ignore cross-window preview error
      }
    }

    if (edition !== 'desktop' || !isRunning) return;
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('sync_host_files', { files: compiledToEntries(store) });
    } catch {
      // Ignore transient sync error
    }
  }

  async function renderDesktopBody(): Promise<void> {
    body.replaceChildren();
    let status: HostServerStatus = {
      running: false,
      bind_host: '127.0.0.1',
      port: 4173,
      custom_domain: null,
      local_url: 'http://127.0.0.1:4173',
      lan_ip: null,
      network_url: null,
      domain_url: null,
    };

    try {
      const { invoke } = await import('@tauri-apps/api/core');
      status = await invoke<HostServerStatus>('get_host_server_status');
      isRunning = status.running;
    } catch {
      // fallback default
    }

    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'Serve compiled HTML, CSS animations, JavaScript, and project files directly from your machine on localhost or bind to 0.0.0.0 with your own custom domain.';

    const modeLabel = document.createElement('label');
    modeLabel.className = 'modal-label';
    modeLabel.textContent = 'Bind Mode';
    const modeSelect = document.createElement('select');
    modeSelect.className = 'prop-select';
    const optLocal = document.createElement('option');
    optLocal.value = 'localhost';
    optLocal.textContent = 'Localhost Only (127.0.0.1)';
    const optLan = document.createElement('option');
    optLan.value = 'lan';
    optLan.textContent = 'Wi-Fi / Local Network (0.0.0.0 — Phone & Tablet Preview)';
    const optSelf = document.createElement('option');
    optSelf.value = 'selfhost';
    optSelf.textContent = 'Custom Domain + Reverse Proxy (0.0.0.0)';
    modeSelect.append(optLocal, optLan, optSelf);
    modeSelect.value =
      status.bind_host === '0.0.0.0' ? (status.custom_domain ? 'selfhost' : 'lan') : 'localhost';

    const grid = document.createElement('div');
    grid.className = 'prop-grid';
    grid.style.marginTop = '10px';

    const portWrap = document.createElement('div');
    portWrap.className = 'prop-field';
    const portLabel = document.createElement('label');
    portLabel.textContent = 'Port (1024-65535)';
    const portInput = document.createElement('input');
    portInput.type = 'number';
    portInput.min = '1024';
    portInput.max = '65535';
    portInput.className = 'prop-input';
    portInput.value = String(status.port || 4173);
    portWrap.append(portLabel, portInput);

    const domWrap = document.createElement('div');
    domWrap.className = 'prop-field';
    const domLabel = document.createElement('label');
    domLabel.textContent = 'Custom Domain (optional)';
    const domInput = document.createElement('input');
    domInput.type = 'text';
    domInput.className = 'prop-input';
    domInput.placeholder = 'mysite.example.com';
    domInput.value = status.custom_domain ?? '';
    domWrap.append(domLabel, domInput);

    grid.append(portWrap, domWrap);

    const statusBox = document.createElement('div');
    statusBox.className = 'backend-meta-box';
    const statusLine = document.createElement('div');
    statusLine.style.fontWeight = '600';
    statusLine.textContent = status.running
      ? `Running on ${status.local_url}`
      : 'Server stopped';
    statusBox.appendChild(statusLine);

    const makeCopyRow = (label: string, urlValue: string) => {
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.alignItems = 'center';
      row.style.justifyContent = 'space-between';
      row.style.gap = '8px';
      row.style.marginTop = '6px';
      const txt = document.createElement('span');
      txt.style.fontFamily = 'var(--font-mono)';
      txt.style.fontSize = '12px';
      txt.style.color = 'var(--text-secondary)';
      txt.textContent = `${label}: ${urlValue}`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'tb-btn';
      copyBtn.style.height = '24px';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(urlValue).catch(() => {});
        onNotify(`Copied ${urlValue}`);
      });
      row.append(txt, copyBtn);
      return row;
    };

    if (status.running) {
      statusBox.appendChild(makeCopyRow('Localhost', status.local_url));
      if (status.network_url) {
        statusBox.appendChild(makeCopyRow('Wi-Fi / LAN IP', status.network_url));
      } else if (status.lan_ip) {
        statusBox.appendChild(
          makeCopyRow('Detected Wi-Fi IP (switch Bind Mode to LAN)', `http://${status.lan_ip}:${status.port}`)
        );
      }
      if (status.domain_url) {
        statusBox.appendChild(makeCopyRow('Custom Domain', status.domain_url));
      }
    } else {
      const subLine = document.createElement('div');
      subLine.style.color = 'var(--text-secondary)';
      subLine.style.marginTop = '4px';
      subLine.textContent = status.lan_ip
        ? `Detected local Wi-Fi IP: ${status.lan_ip}. Choose Wi-Fi / Local Network bind mode to preview on phones or tablets.`
        : 'Edits sync automatically while the server is running.';
      statusBox.appendChild(subLine);
    }

    const proxyBox = document.createElement('pre');
    proxyBox.className = 'server-proxy-snippet';
    const updateSnippet = () => {
      const domain = domInput.value.trim() || 'mysite.example.com';
      const port = Number(portInput.value) || 4173;
      proxyBox.textContent = `# Caddy reverse proxy for HTTPS custom domain\n${domain} {\n  reverse_proxy 127.0.0.1:${port}\n}`;
    };
    updateSnippet();
    domInput.addEventListener('input', updateSnippet);
    portInput.addEventListener('input', updateSnippet);

    const errEl = document.createElement('div');
    errEl.className = 'modal-error';
    errEl.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'tb-btn';
    openBtn.appendChild(createIcon('globe', 14));
    const openSpan = document.createElement('span');
    openSpan.textContent = 'Open Localhost';
    openBtn.appendChild(openSpan);
    openBtn.disabled = !status.running;
    openBtn.addEventListener('click', async () => {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('open_external_url', { url: status.local_url });
      } catch {
        window.open(status.local_url, '_blank', 'noopener,noreferrer');
      }
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'tb-btn tb-btn-primary';
    toggleBtn.appendChild(createIcon(status.running ? 'stop' : 'play', 14));
    const toggleSpan = document.createElement('span');
    toggleSpan.textContent = status.running ? 'Stop Server' : 'Start Server';
    toggleBtn.appendChild(toggleSpan);

    toggleBtn.addEventListener('click', async () => {
      errEl.hidden = true;
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        if (isRunning) {
          const next = await invoke<HostServerStatus>('stop_host_server');
          isRunning = next.running;
          onNotify('Local server stopped');
        } else {
          const port = Number(portInput.value) || 4173;
          const next = await invoke<HostServerStatus>('start_host_server', {
            bindMode: modeSelect.value,
            port,
            customDomain: domInput.value.trim() || null,
            files: compiledToEntries(store),
          });
          isRunning = next.running;
          onNotify(`Hosting live on ${next.local_url}`);
        }
        await renderDesktopBody();
      } catch (err) {
        errEl.textContent = String(err);
        errEl.hidden = false;
      }
    });

    actions.append(openBtn, toggleBtn);
    body.append(desc, modeLabel, modeSelect, grid, statusBox, proxyBox, errEl, actions);
  }

  function renderWebBody(): void {
    body.replaceChildren();
    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'Open an instant compiled browser preview of the current page, or share your network host URL when running Kaalon locally or via Docker/VPS.';

    const originBox = document.createElement('div');
    originBox.className = 'backend-meta-box';
    const originTitle = document.createElement('div');
    originTitle.style.fontWeight = '600';
    originTitle.textContent = `Active Origin: ${window.location.origin}`;
    const lanHint = document.createElement('div');
    lanHint.style.color = 'var(--text-secondary)';
    lanHint.style.marginTop = '6px';
    lanHint.style.fontSize = '12px';
    lanHint.textContent =
      'Desktop vs. Web: Web Studio provides instant compiled browser previews. Kaalon Desktop adds a native Localhost server, Wi-Fi LAN preview (0.0.0.0), custom domain reverse proxy templates, OS shell access, direct disk folder sync, and unlimited multi-page/logic builds.';
    originBox.append(originTitle, lanHint);

    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'tb-btn tb-btn-primary';
    previewBtn.appendChild(createIcon('play', 14));
    const span = document.createElement('span');
    span.textContent = 'Open Instant Live Preview';
    previewBtn.appendChild(span);
    previewBtn.addEventListener('click', () => {
      openWebLivePreviewWindow();
      close();
    });

    actions.appendChild(previewBtn);
    body.append(desc, originBox, actions);
  }

  function renderSslTab(): void {
    body.replaceChildren();
    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'Generate production TLS 1.3 / HTTPS reverse-proxy configs or local development self-signed certificates for your custom domain.';

    const grid = document.createElement('div');
    grid.className = 'prop-grid';

    const domIn = document.createElement('input');
    domIn.type = 'text';
    domIn.className = 'prop-input';
    domIn.value = 'app.example.com';

    const emailIn = document.createElement('input');
    emailIn.type = 'email';
    emailIn.className = 'prop-input';
    emailIn.value = 'ops@example.com';

    const portIn = document.createElement('input');
    portIn.type = 'number';
    portIn.className = 'prop-input';
    portIn.value = '4173';

    const modeSel = document.createElement('select');
    modeSel.className = 'prop-select';
    for (const o of [
      { v: 'caddy', l: 'Caddy Automatic HTTPS (Zero-Config TLS)' },
      { v: 'nginx', l: "Nginx + Let's Encrypt Certbot (TLS 1.3)" },
      { v: 'openssl', l: 'Local Self-Signed OpenSSL Certificate' },
    ]) {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      modeSel.appendChild(opt);
    }

    const wrapF = (lbl: string, el: HTMLElement) => {
      const d = document.createElement('div');
      d.className = 'prop-field';
      const l = document.createElement('label');
      l.textContent = lbl;
      d.append(l, el);
      return d;
    };

    grid.append(
      wrapF('Domain Name', domIn),
      wrapF('Admin Email (ACME)', emailIn),
      wrapF('App Origin Port', portIn),
      wrapF('SSL Generator Target', modeSel)
    );

    const outPre = document.createElement('pre');
    outPre.className = 'server-proxy-snippet';

    const dnsBox = document.createElement('div');
    dnsBox.className = 'backend-meta-box';

    const updateSsl = () => {
      const dom = domIn.value.trim() || 'app.example.com';
      const mail = emailIn.value.trim() || 'ops@example.com';
      const port = Number(portIn.value) || 4173;
      const mode = modeSel.value;

      if (mode === 'caddy') {
        outPre.textContent = `# Caddyfile — Automatic Let's Encrypt HTTPS + HSTS\n{\n  email ${mail}\n}\n${dom} {\n  encode zstd gzip\n  header {\n    Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"\n    X-Content-Type-Options "nosniff"\n    X-Frame-Options "DENY"\n  }\n  reverse_proxy 127.0.0.1:${port}\n}`;
      } else if (mode === 'nginx') {
        outPre.textContent = `# Nginx + Certbot TLS 1.3\nserver {\n  listen 443 ssl http2;\n  server_name ${dom};\n  ssl_certificate /etc/letsencrypt/live/${dom}/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/${dom}/privkey.pem;\n  ssl_protocols TLSv1.2 TLSv1.3;\n  location / {\n    proxy_pass http://127.0.0.1:${port};\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-Proto https;\n  }\n}\n# Issue command:\nsudo certbot --nginx -d ${dom} -m ${mail} --agree-tos --non-interactive`;
      } else {
        outPre.textContent = `# Local Development Self-Signed TLS Certificate\nmkdir -p certs\nopenssl req -x509 -newkey rsa:2048 -nodes \\\n  -keyout certs/${dom}.key \\\n  -out certs/${dom}.crt \\\n  -days 365 \\\n  -subj "/CN=${dom}" \\\n  -addext "subjectAltName=DNS:${dom},IP:127.0.0.1"`;
      }

      dnsBox.textContent = `DNS Connector Checklist: Point an A record for ${dom} to your VPS public IP (or CNAME to your GitHub Pages / tunnel host), allow TCP 80 & 443 in firewall, and verify TLS.`;
    };

    domIn.addEventListener('input', updateSsl);
    emailIn.addEventListener('input', updateSsl);
    portIn.addEventListener('input', updateSsl);
    modeSel.addEventListener('change', updateSsl);
    updateSsl();

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tb-btn tb-btn-primary';
    copyBtn.textContent = 'Copy SSL / HTTPS Configuration';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(outPre.textContent ?? '').catch(() => {});
      onNotify('Copied HTTPS / SSL config');
    });

    const actRow = document.createElement('div');
    actRow.className = 'modal-actions';
    actRow.appendChild(copyBtn);

    body.append(desc, grid, outPre, dnsBox, actRow);
  }

  function renderVpsTab(): void {
    body.replaceChildren();
    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'Connect your self-hosted VPS over private encrypted SSH tunnels or deploy directly with restricted admin ports and UFW firewall rules.';

    const pre = document.createElement('pre');
    pre.className = 'server-proxy-snippet';
    pre.textContent = [
      '# 1. Private SSH Tunnel for Admin / Localhost Studio Access',
      'ssh -N -L 8443:127.0.0.1:4173 root@YOUR_VPS_IP',
      '',
      '# 2. Lock down VPS Firewall (Public HTTP/HTTPS + SSH only)',
      'sudo ufw allow OpenSSH',
      'sudo ufw allow 80/tcp',
      'sudo ufw allow 443/tcp',
      'sudo ufw --force enable',
      '',
      '# 3. Install & Auto-Bind Kaalon VPS Runtime + TLS Domain',
      'sudo bash deploy/install-vps.sh --domain app.example.com --auto-node',
    ].join('\n');

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tb-btn tb-btn-primary';
    copyBtn.textContent = 'Copy Private VPS & Tunnel Commands';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(pre.textContent ?? '').catch(() => {});
      onNotify('Copied private VPS & tunnel commands');
    });

    const webhookUrl = loadSettings().hostingWebhookUrl;
    const triggerWebhookBtn = document.createElement('button');
    triggerWebhookBtn.type = 'button';
    triggerWebhookBtn.className = 'tb-btn';
    triggerWebhookBtn.textContent = webhookUrl ? 'Trigger Hosting Webhook' : 'No Webhook Configured (See Settings)';
    triggerWebhookBtn.disabled = !webhookUrl;
    triggerWebhookBtn.addEventListener('click', async () => {
      if (!webhookUrl) return;
      try {
        const resp = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            project: store.getState().project.manifest.name,
            updatedAt: new Date().toISOString(),
          }),
        });
        onNotify(resp.ok ? 'Hosting deploy webhook triggered' : `Webhook returned HTTP ${resp.status}`);
      } catch (err) {
        onNotify(`Webhook error: ${err instanceof Error ? err.message : String(err)}`);
      }
    });

    const actRow = document.createElement('div');
    actRow.className = 'modal-actions';
    actRow.append(triggerWebhookBtn, copyBtn);
    body.append(desc, pre, actRow);
  }

  function renderCurrentTab(): void {
    renderTabs();
    if (activeTab === 'ssl') {
      renderSslTab();
    } else if (activeTab === 'vps') {
      renderVpsTab();
    } else if (edition === 'desktop') {
      void renderDesktopBody();
    } else {
      renderWebBody();
    }
  }

  function open(): void {
    backdrop.hidden = false;
    renderCurrentTab();
  }

  return { element: backdrop, open, close, syncIfRunning, openLivePreview };
}
