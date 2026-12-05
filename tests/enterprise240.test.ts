import { describe, expect, it } from 'vitest';
import { DEVICE_PRESETS, resolvePresetDimensions } from '../src/core/devicePresets';
import {
  compileCaddyfile,
  compileCookieConsentScript,
  compileDomainCorsHeaders,
  compileDomainManifestJson,
  compileNginxDomainsConf,
  compilePageAccessRuntime,
  compileTrackingScript,
  hashAccessPasscode,
} from '../src/core/enterpriseSuite';
import { compilePageHtml, compileProjectToFiles } from '../src/core/htmlCodec';
import { createEmptyProject, KaalonStore, sanitizePageFilename } from '../src/core/state';

describe('Kaalon v2.4.0 nested folders, access control, domains & device simulation', () => {
  it('sanitizes nested folder page filenames while stripping traversal', () => {
    expect(sanitizePageFilename('blog/post')).toBe('blog/post.html');
    expect(sanitizePageFilename('../docs/api/Auth Guide.html')).toBe('docs/api/auth-guide.html');
    expect(sanitizePageFilename('///')).toBe('page.html');
  });

  it('compiles nested folder pages with accurate relative asset prefixes', () => {
    const project = createEmptyProject('Nested Docs');
    const store = new KaalonStore(project);
    store.addPage('Auth Guide', 'docs/api/auth');
    const updated = store.getState().project;
    const nestedPage = updated.pages.find((p) => p.filename === 'docs/api/auth.html');
    expect(nestedPage).toBeDefined();

    const html = compilePageHtml(nestedPage!, undefined, undefined, false, true, { includeKaalonUi: true }, updated);
    expect(html).toContain('href="../../styles.css"');
    expect(html).toContain('src="../../app.js"');
    expect(html).toContain('href="../../favicon.svg"');
    expect(html).toContain('href="../../kaalon-ui.css"');

    const files = compileProjectToFiles(updated);
    expect(files['docs/api/auth.html']).toBeDefined();
    expect(files['index.html']).toBeDefined();
  });

  it('compiles page access visibility, hashed passcode, expiration & customUrl rewrites', () => {
    const project = createEmptyProject('Access Gate');
    const store = new KaalonStore(project);
    store.addPage('Beta Portal', 'portal/beta');
    const beta = store.getState().project.pages.find((p) => p.filename === 'portal/beta.html')!;
    store.setPageAccess(beta.id, {
      visibility: 'passcode',
      passcode: 'secret-240',
      expiresAt: '2027-06-01T00:00',
      customUrl: '/launch-beta',
      redirectOnDeny: '/expired.html',
      allowedRoles: ['member'],
    });

    const latest = store.getState().project;
    const files = compileProjectToFiles(latest);
    const betaHtml = files['portal/beta.html'];

    expect(betaHtml).toContain('name="robots" content="noindex, nofollow"');
    expect(betaHtml).toContain('data-kaalon-visibility="passcode"');
    expect(betaHtml).toContain(`data-kaalon-passcode-hash="${hashAccessPasscode('secret-240')}"`);
    expect(betaHtml).not.toContain('secret-240');
    expect(betaHtml).toContain('data-kaalon-expires="2027-06-01T00:00"');
    expect(files['_redirects']).toContain('/launch-beta /portal/beta.html 200');

    const runtime = compilePageAccessRuntime(latest);
    expect(runtime).toContain('kaalon_pass_');
    expect(runtime).not.toContain('innerHTML');
  });

  it('compiles cookie consent banner and DNT-aware tracking scripts safely', () => {
    const cookieJs = compileCookieConsentScript({
      enabled: true,
      bannerTitle: 'Cookies',
      bannerMessage: 'Essential and analytics cookies.',
      policyUrl: '/privacy.html',
      consentExpiryDays: 90,
      defaultCategories: ['essential'],
      sameSite: 'Strict',
      secureFlag: true,
    });
    expect(cookieJs).toContain('SameSite=');
    expect(cookieJs).toContain('kaalon:consent');
    expect(cookieJs).not.toContain('innerHTML');

    const trackJs = compileTrackingScript(
      {
        enabled: true,
        gaMeasurementId: 'G-TEST1234',
        plausibleDomain: 'acme.dev',
        respectDnt: true,
        trackPageViews: true,
        trackClicks: true,
      },
      {
        enabled: true,
        bannerTitle: 'Cookies',
        bannerMessage: 'Msg',
        policyUrl: '/privacy.html',
        consentExpiryDays: 90,
        defaultCategories: ['essential'],
        sameSite: 'Lax',
        secureFlag: true,
      }
    );
    expect(trackJs).toContain('doNotTrack');
    expect(trackJs).toContain('G-TEST1234');
    expect(trackJs).toContain('acme.dev');
  });

  it('exports interconnected domain manifests, Nginx, Caddyfile & CORS headers', () => {
    const project = createEmptyProject('Domain Mesh');
    const store = new KaalonStore(project);
    store.setDomainNetwork({
      primaryDomain: 'Acme.com',
      apexRedirectWww: true,
      enforceHttps: true,
      hstsMaxAgeDays: 365,
      linkedDomains: ['acme.io'],
      edgeProvider: 'nginx',
      subdomains: [
        {
          id: 'sub-docs',
          subdomain: 'docs',
          targetPath: '/docs/index.html',
          visibility: 'public',
          sslMode: 'strict',
          corsEnabled: true,
          corsOrigin: 'https://acme.com',
        },
      ],
    });

    const latest = store.getState().project;
    const files = compileProjectToFiles(latest);

    expect(files['domains.json']).toContain('"primaryDomain": "acme.com"');
    expect(files['nginx-domains.conf']).toContain('server_name acme.com www.acme.com acme.io');
    expect(files['nginx-domains.conf']).toContain('server_name docs.acme.com');
    expect(files['Caddyfile']).toContain('docs.acme.com');
    expect(files['_headers']).toContain('Access-Control-Allow-Origin: https://acme.com');
    expect(files['app.js']).toContain('window.__KAALON_DOMAINS__');

    // Direct helper verification
    expect(compileDomainManifestJson(latest)).toContain('docs.acme.com');
    expect(compileNginxDomainsConf(latest)).toContain('Strict-Transport-Security');
    expect(compileCaddyfile(latest)).toContain('encode gzip zstd');
    expect(compileDomainCorsHeaders(latest)).toContain('X-Frame-Options: SAMEORIGIN');
  });

  it('resolves categorized device presets and custom WxH dimensions accurately', () => {
    const cats = new Set(DEVICE_PRESETS.map((p) => p.category));
    expect(cats.has('Desktop')).toBe(true);
    expect(cats.has('Tablet')).toBe(true);
    expect(cats.has('Phone')).toBe(true);
    expect(cats.has('Custom')).toBe(true);

    expect(resolvePresetDimensions('iphone-16-pm', 'landscape', 1000, 700)).toMatchObject({
      width: 932,
      height: 430,
      viewport: 'mobile',
      form: 'phone',
    });
    expect(resolvePresetDimensions('custom', 'portrait', 1440, 960)).toMatchObject({
      width: 1440,
      height: 960,
      viewport: 'desktop',
      form: 'desktop',
    });
  });
});
