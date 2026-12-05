import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createKaalonVpsServer, sanitizePublishPath } from '../server/index.mjs';

describe('VPS server & publish sanitization', () => {
  const cleanups = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      if (fn) await fn();
    }
  });

  it('rejects traversal, backslashes, dotfiles, and absolute paths', () => {
    expect(sanitizePublishPath('index.html')).toBe('index.html');
    expect(sanitizePublishPath('assets/site.css')).toBe('assets/site.css');
    expect(sanitizePublishPath('../etc/passwd')).toBeNull();
    expect(sanitizePublishPath('/etc/passwd')).toBeNull();
    expect(sanitizePublishPath('.env')).toBeNull();
    expect(sanitizePublishPath('.git/config')).toBeNull();
    expect(sanitizePublishPath('nested\\evil.html')).toBeNull();
    expect(sanitizePublishPath('bad\0.html')).toBeNull();
  });

  it('authenticates, enforces rate limits, saves projects, and publishes live site files', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'kaalon-vps-'));
    const distDir = path.join(tmp, 'dist');
    const dataDir = path.join(tmp, 'data');
    await fs.mkdir(distDir, { recursive: true });
    await fs.writeFile(path.join(distDir, 'index.html'), '<html><body>Studio</body></html>', 'utf8');

    const app = createKaalonVpsServer({
      distDir,
      dataDir,
      adminPassword: 'strong-test-password',
      maxAttempts: 4,
    });
    const addr = await app.listen(0, '127.0.0.1');
    const base = `http://127.0.0.1:${addr.port}`;

    cleanups.push(async () => {
      await app.close();
      await fs.rm(tmp, { recursive: true, force: true });
    });

    // Unauthenticated API calls blocked
    const unauthProj = await fetch(`${base}/api/project`);
    expect(unauthProj.status).toBe(401);

    // Wrong password rejected cleanly
    const badLogin = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' }),
    });
    expect(badLogin.status).toBe(401);

    // Valid login sets HttpOnly cookie
    const goodLogin = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'strong-test-password' }),
    });
    expect(goodLogin.status).toBe(200);
    const cookieHeader = goodLogin.headers.get('set-cookie') || '';
    expect(cookieHeader).toContain('HttpOnly');
    const sessionCookie = cookieHeader.split(';')[0];

    // Save project & read it back
    const saveRes = await fetch(`${base}/api/project`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ project: { manifest: { name: 'VPS Site' }, pages: [] } }),
    });
    expect(saveRes.status).toBe(200);

    const loadRes = await fetch(`${base}/api/project`, { headers: { Cookie: sessionCookie } });
    const loaded = await loadRes.json();
    expect(loaded.project.manifest.name).toBe('VPS Site');

    // Traversal path blocked on publish
    const unsafePub = await fetch(`${base}/api/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ files: { '../escape.html': 'bad' } }),
    });
    expect(unsafePub.status).toBe(400);

    // Publish valid files and verify live site at / + studio at /studio/
    const pubRes = await fetch(`${base}/api/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ files: { 'index.html': '<h1>Live VPS</h1>' } }),
    });
    expect(pubRes.status).toBe(200);

    const liveHtml = await (await fetch(`${base}/`)).text();
    expect(liveHtml).toContain('<h1>Live VPS</h1>');

    const studioHtml = await (await fetch(`${base}/studio/`)).text();
    expect(studioHtml).toContain('Studio');

    // Authenticated multi-site endpoints (/api/sites)
    const addSiteRes = await fetch(`${base}/api/sites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ site: { id: 'site-vps-1', name: 'VPS Portal' } }),
    });
    expect(addSiteRes.status).toBe(200);
    const listSitesRes = await (await fetch(`${base}/api/sites`, { headers: { Cookie: sessionCookie } })).json();
    expect(listSitesRes.sites).toHaveLength(1);
    expect(listSitesRes.sites[0].id).toBe('site-vps-1');

    // Rate-limited /api/mail endpoint
    const mailBad = await fetch(`${base}/api/mail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'user@example.org', message: '' }),
    });
    expect(mailBad.status).toBe(400);

    const mailOk = await fetch(`${base}/api/mail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'user@example.org', subject: 'Hello', message: 'Contact form submission' }),
    });
    expect(mailOk.status).toBe(200);

    // /panel redirect & Control Panel API endpoints
    const panelRedir = await fetch(`${base}/panel/`, { redirect: 'manual' });
    expect(panelRedir.status).toBe(302);
    expect(panelRedir.headers.get('location')).toBe('/studio/#/server-panel');

    const unauthOverview = await fetch(`${base}/api/panel/overview`);
    expect(unauthOverview.status).toBe(401);

    const overviewRes = await fetch(`${base}/api/panel/overview`, { headers: { Cookie: sessionCookie } });
    expect(overviewRes.status).toBe(200);
    const overviewJson = await overviewRes.json();
    expect(overviewJson.host.cpuCount).toBeGreaterThanOrEqual(1);

    const panelSiteCreate = await fetch(`${base}/api/panel/sites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ domain: 'crm.example.com', proxyEngine: 'caddy', sslEnabled: true }),
    });
    expect(panelSiteCreate.status).toBe(200);
    const panelSiteJson = await panelSiteCreate.json();
    expect(panelSiteJson.site.vhostConfig).toContain('crm.example.com');

    const panelDbCreate = await fetch(`${base}/api/panel/databases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ name: 'acme_crm', engine: 'postgresql', username: 'acme_user', rlsEnabled: true }),
    });
    expect(panelDbCreate.status).toBe(200);
    const panelDbJson = await panelDbCreate.json();
    expect(panelDbJson.database.connectionHint).toContain('postgres://acme_user:<secret>@127.0.0.1:5432/acme_crm');

    const panelCronCreate = await fetch(`${base}/api/panel/crons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ label: 'SLA Scan', schedule: '*/5 * * * *', command: 'node sla.mjs' }),
    });
    expect(panelCronCreate.status).toBe(200);

    const panelFwCreate = await fetch(`${base}/api/panel/firewall`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ port: 5432, protocol: 'tcp', action: 'allow', source: '10.0.0.0/8', comment: 'DB' }),
    });
    expect(panelFwCreate.status).toBe(200);

    const svcAct = await fetch(`${base}/api/panel/services/postgresql/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ action: 'restart' }),
    });
    expect(svcAct.status).toBe(200);

    const bakRes = await fetch(`${base}/api/panel/backups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ label: 'Pre-Deploy' }),
    });
    expect(bakRes.status).toBe(200);

    const auditRes = await (await fetch(`${base}/api/panel/audit`, { headers: { Cookie: sessionCookie } })).json();
    expect(auditRes.audit.length).toBeGreaterThanOrEqual(6);

    const panelSiteDel = await fetch(`${base}/api/panel/sites/${panelSiteJson.site.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });
    expect(panelSiteDel.status).toBe(200);

    // Custom panel design validation & persistence
    const invalidDesign = await fetch(`${base}/api/panel/custom-design`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        project: {
          manifest: { name: 'Incomplete' },
          pages: [{ id: 'p1', name: 'P1', filename: 'index.html', title: 'P1', root: { id: 'r1', tag: 'body', attrs: {}, children: [] } }],
        },
      }),
    });
    expect(invalidDesign.status).toBe(400);
    const invalidJson = await invalidDesign.json();
    expect(invalidJson.missingSlots).toContain('panel-sites');

    const slotChildren = [
      'panel-header',
      'panel-nav',
      'panel-telemetry',
      'panel-sites',
      'panel-databases',
      'panel-services',
      'panel-crons',
      'panel-firewall',
      'panel-backups',
    ].map((slot, idx) => ({ id: `s-${idx}`, tag: 'section', attrs: { 'data-kaalon-panel-slot': slot }, children: [] }));

    const validDesign = await fetch(`${base}/api/panel/custom-design`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        enabled: true,
        project: {
          manifest: { name: 'Custom VPS UI' },
          pages: [{ id: 'p1', name: 'P1', filename: 'index.html', title: 'P1', root: { id: 'r1', tag: 'body', attrs: {}, children: slotChildren } }],
        },
      }),
    });
    expect(validDesign.status).toBe(200);

    const getDesign = await (await fetch(`${base}/api/panel/custom-design`, { headers: { Cookie: sessionCookie } })).json();
    expect(getDesign.enabled).toBe(true);
    expect(getDesign.project.manifest.name).toBe('Custom VPS UI');

    const resetDesign = await fetch(`${base}/api/panel/custom-design`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });
    expect(resetDesign.status).toBe(200);

    // DNS, SSL, File Manager, Env Vault, SSH Keys, VPN Peers endpoints
    const dnsCreate = await fetch(`${base}/api/panel/dns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ type: 'A', name: 'vpn.example.com', value: '203.0.113.55', ttl: 300 }),
    });
    expect(dnsCreate.status).toBe(200);
    const dnsJson = await dnsCreate.json();
    expect(dnsJson.record.type).toBe('A');

    const sslCreate = await fetch(`${base}/api/panel/ssl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ domain: 'vpn.example.com', issuer: 'letsencrypt', autoRenew: true }),
    });
    expect(sslCreate.status).toBe(200);
    const sslJson = await sslCreate.json();
    expect(sslJson.cert.status).toBe('active');

    const badFileWrite = await fetch(`${base}/api/panel/files/write`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ path: '../secret.txt', content: 'nope' }),
    });
    expect(badFileWrite.status).toBe(400);

    const okFileWrite = await fetch(`${base}/api/panel/files/write`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ path: 'robots.txt', content: 'User-agent: *\nAllow: /\n' }),
    });
    expect(okFileWrite.status).toBe(200);
    const fileRead = await (
      await fetch(`${base}/api/panel/files/read?path=robots.txt`, { headers: { Cookie: sessionCookie } })
    ).json();
    expect(fileRead.content).toContain('User-agent: *');

    const envCreate = await fetch(`${base}/api/panel/env`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ key: 'STRIPE_WEBHOOK_SECRET', value: 'whsec_supersecretvalue99' }),
    });
    expect(envCreate.status).toBe(200);
    const envMasked = await (await fetch(`${base}/api/panel/env`, { headers: { Cookie: sessionCookie } })).json();
    expect(envMasked.vars[0].maskedValue).not.toContain('supersecretvalue');
    const postEnvAudit = await (await fetch(`${base}/api/panel/audit`, { headers: { Cookie: sessionCookie } })).json();
    expect(JSON.stringify(postEnvAudit.audit)).not.toContain('whsec_supersecretvalue99');

    const sshAdd = await fetch(`${base}/api/panel/network/ssh-keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({
        label: 'Ops Key',
        publicKey: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMockPublicKeyMaterialForTestingOnly',
      }),
    });
    expect(sshAdd.status).toBe(200);
    const sshJson = await sshAdd.json();
    expect(sshJson.sshKey.fingerprint).toContain('SHA256:');

    const vpnAdd = await fetch(`${base}/api/panel/network/vpn-peers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ name: 'laptop-1', address: '10.8.0.2/32', allowedIps: '10.8.0.0/24' }),
    });
    expect(vpnAdd.status).toBe(200);
    const vpnJson = await vpnAdd.json();
    expect(vpnJson.vpnPeer.clientConf).toContain('[Interface]');

    // Diagnostics, Live Logs, Containers, Mail Accounts & API Tokens
    const diagRes = await (await fetch(`${base}/api/panel/diagnostics`, { headers: { Cookie: sessionCookie } })).json();
    expect(diagRes.nodeVersion).toContain('v');
    expect(Array.isArray(diagRes.interfaces)).toBe(true);

    const ctrAdd = await fetch(`${base}/api/panel/containers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ name: 'crm-worker', image: 'ghcr.io/example/worker:1.0', port: 4100 }),
    });
    expect(ctrAdd.status).toBe(200);
    const ctrJson = await ctrAdd.json();
    expect(ctrJson.container.composeYaml).toContain('ghcr.io/example/worker:1.0');
    const ctrStop = await fetch(`${base}/api/panel/containers/${ctrJson.container.id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ action: 'stop' }),
    });
    expect((await ctrStop.json()).container.status).toBe('stopped');
    const ctrDel = await fetch(`${base}/api/panel/containers/${ctrJson.container.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });
    expect(ctrDel.status).toBe(200);

    const mailAccAdd = await fetch(`${base}/api/panel/mail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ address: 'ops@example.com', mode: 'forwarder', forwardTo: 'team@example.com' }),
    });
    expect(mailAccAdd.status).toBe(200);
    const mailAccJson = await mailAccAdd.json();
    expect(mailAccJson.mailAccount.forwardTo).toBe('team@example.com');
    await fetch(`${base}/api/panel/mail/${mailAccJson.mailAccount.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });

    const tokIssue = await fetch(`${base}/api/panel/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: sessionCookie },
      body: JSON.stringify({ label: 'CI Bot', role: 'operator' }),
    });
    expect(tokIssue.status).toBe(200);
    const tokJson = await tokIssue.json();
    expect(tokJson.token).toMatch(/^kln_/);
    const tokList = await (await fetch(`${base}/api/panel/tokens`, { headers: { Cookie: sessionCookie } })).json();
    expect(JSON.stringify(tokList)).not.toContain(tokJson.token);
    const tokAudit = await (await fetch(`${base}/api/panel/audit`, { headers: { Cookie: sessionCookie } })).json();
    expect(JSON.stringify(tokAudit)).not.toContain(tokJson.token);
    await fetch(`${base}/api/panel/tokens/${tokJson.meta.id}`, {
      method: 'DELETE',
      headers: { Cookie: sessionCookie },
    });

    const logsRes = await (await fetch(`${base}/api/panel/logs`, { headers: { Cookie: sessionCookie } })).json();
    expect(logsRes.logs.length).toBeGreaterThan(0);
    expect(logsRes.mailSubmissions.length).toBe(1);
    const logsClr = await fetch(`${base}/api/panel/logs`, { method: 'DELETE', headers: { Cookie: sessionCookie } });
    expect(logsClr.status).toBe(200);

    // Trigger rate limit on repeated login attempts
    await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'bad' }),
    });
    await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'bad' }),
    });
    const rateLimited = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'bad' }),
    });
    expect(rateLimited.status).toBe(429);
  });

  it('validates panel-only installer scripts use LF line endings and skip unrelated services', async () => {
    const files = [
      'infra/vps/kaalon-install.sh',
      'infra/vps/kaalon-update.sh',
      'infra/vps/kaalon-uninstall.sh',
      'infra/vps/kaalon-panel.service.tmpl',
    ];
    for (const rel of files) {
      const content = await fs.readFile(path.resolve(process.cwd(), rel), 'utf8');
      expect(content.includes('\r\n'), `${rel} must use LF line endings`).toBe(false);
    }
    const installer = await fs.readFile(path.resolve(process.cwd(), 'infra/vps/kaalon-install.sh'), 'utf8');
    expect(installer).toContain('KAALON_PANEL_ONLY=1');
    expect(installer).toContain('{{NODE_BIN}}');
    expect(installer).toContain('--repo');
    expect(installer).toContain('--branch');
    expect(installer).toContain('--dry-run');
    expect(installer).not.toContain('ufw --force enable');
    expect(installer).not.toContain('caddy-stable');
    expect(installer).not.toContain('apt-get install -y -qq postgresql');

    const svcTmpl = await fs.readFile(path.resolve(process.cwd(), 'infra/vps/kaalon-panel.service.tmpl'), 'utf8');
    expect(svcTmpl).toContain('ExecStart={{NODE_BIN}}');

    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'kaalon-panelonly-'));
    const distDir = path.join(tmp, 'dist');
    const dataDir = path.join(tmp, 'data');
    await fs.mkdir(distDir, { recursive: true });
    await fs.writeFile(path.join(distDir, 'index.html'), '<html></html>', 'utf8');
    const panelApp = createKaalonVpsServer({ distDir, dataDir, adminPassword: 'test', panelOnly: true });
    const addr = await panelApp.listen(0, '127.0.0.1');
    cleanups.push(async () => {
      await panelApp.close();
      await fs.rm(tmp, { recursive: true, force: true });
    });
    const redir = await fetch(`http://127.0.0.1:${addr.port}/`, { redirect: 'manual' });
    expect(redir.status).toBe(302);
    expect(redir.headers.get('location')).toBe('/panel/');
  });
});
