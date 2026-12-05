import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import {
  compilePageHtml,
  compileProjectToFiles,
  compileStylesheet,
  sanitizeRelativePath,
} from '../src/core/htmlCodec';
import { createKaalonLandingProject } from '../src/core/kaalonLandingProject';
import { createEmptyProject } from '../src/core/state';

describe('htmlCodec', () => {
  it('sanitizes relative paths and blocks traversal', () => {
    expect(sanitizeRelativePath('pages/about.html')).toBe('pages/about.html');
    expect(sanitizeRelativePath('src\\app.ts')).toBe('src/app.ts');
    expect(sanitizeRelativePath('../secret.txt')).toBeNull();
    expect(sanitizeRelativePath('/etc/passwd')).toBeNull();
    expect(sanitizeRelativePath('C:\\Windows\\system32')).toBeNull();
    expect(sanitizeRelativePath('bad\0path.html')).toBeNull();
  });

  it('compiles project to HTML, responsive CSS, JS, .kaalon, and preserved files', () => {
    const project = createEmptyProject('Portfolio');
    project.files['server.ts'] = 'export default { fetch() { return new Response("ok"); } };';

    const grid = createBlockNode('grid-2')!;
    const heading = createBlockNode('heading')!;
    heading.text = 'Hello <World> & "Friends"';
    grid.children.push(heading);
    project.pages[0].root.children.push(grid);

    const files = compileProjectToFiles(project);
    expect(files['index.html']).toContain('Hello &lt;World&gt; &amp; &quot;Friends&quot;');
    expect(files['styles.css']).toContain('@media (max-width: 640px)');
    expect(files['.kaalon']).toContain('"schemaVersion": 1');
    expect(files['server.ts']).toContain('Response("ok")');
  });

  it('inlines CSS and JS when compiling single-file HTML export', () => {
    const project = createEmptyProject('Single');
    const css = compileStylesheet(project);
    const html = compilePageHtml(project.pages[0], css, 'console.log("hi");');
    expect(html).toContain('<style>');
    expect(html).toContain('<script>');
    expect(html).not.toContain('<link rel="stylesheet" href="styles.css" />');
  });

  it('compiles motion keyframes, hover rules, and custom-code blocks', () => {
    const project = createEmptyProject('Animated');
    const btn = createBlockNode('button')!;
    btn.motion = {
      animation: 'kaalon-slide-up',
      duration: '400ms',
      transition: 'transform 150ms ease',
      hoverTransform: 'translateY(-2px)',
      hoverBg: '#1d4ed8',
    };
    const custom = createBlockNode('custom-code')!;
    custom.customCode = {
      html: '<div class="badge">Live</div>',
      css: '.badge { color: #3b82f6; }',
      js: 'window.__customLoaded = true;',
    };
    project.pages[0].root.children.push(btn, custom);

    const files = compileProjectToFiles(project);
    expect(files['styles.css']).toContain('@keyframes kaalon-slide-up');
    expect(files['styles.css']).toContain(':hover');
    expect(files['styles.css']).toContain('.badge { color: #3b82f6; }');
    expect(files['index.html']).toContain('<div class="badge">Live</div>');
    expect(files['app.js']).toContain('window.__customLoaded = true;');
  });

  it('supports optional Code Guides comments and compiles KaalonLandingProject cleanly', () => {
    const landing = createKaalonLandingProject();
    landing.manifest.includeCodeGuides = false;
    const cleanFiles = compileProjectToFiles(landing);
    expect(cleanFiles['index.html']).not.toContain('<!-- Section:');
    expect(cleanFiles['styles.css']).not.toContain('/* Base Reset:');

    landing.manifest.includeCodeGuides = true;
    const guidedFiles = compileProjectToFiles(landing);
    expect(guidedFiles['index.html']).toContain('<!-- Section:');
    expect(guidedFiles['styles.css']).toContain('/* Base Reset:');
    expect(guidedFiles['app.js']).toContain('/* Kaalon Visual Logic:');
  });

  it('emits favicon.svg link tag when favicon.svg exists in project files', () => {
    const project = createEmptyProject('BrandSite');
    const withoutFavicon = compileProjectToFiles(project);
    expect(withoutFavicon['index.html']).not.toContain('href="favicon.svg"');

    project.files['favicon.svg'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"></svg>';
    const withFavicon = compileProjectToFiles(project);
    expect(withFavicon['index.html']).toContain('<link rel="icon" type="image/svg+xml" href="favicon.svg" />');
    expect(withFavicon['favicon.svg']).toContain('viewBox="0 0 64 64"');
  });

  it('bundles @kaalon/ui, package.json, sanitized CDN links, and BYOK connectors cleanly', () => {
    const project = createEmptyProject('EnterpriseApp');
    project.manifest.dependencies = {
      includeKaalonUi: true,
      cdnLinks: [
        { type: 'css', url: 'https://cdn.example.org/reset.css' },
        { type: 'css', url: 'javascript:alert(1)' },
        { type: 'js', url: 'https://cdn.example.org/widgets.js' },
        { type: 'js', url: 'data:text/javascript,alert(1)' },
      ],
      npmPackages: [{ name: 'chart.js', version: '^4.4.0' }],
      connectors: [
        {
          name: 'Custom LLM Proxy',
          endpoint: 'https://api.example.org/v1',
          envKey: 'CUSTOM_LLM_KEY',
        },
      ],
    };

    const files = compileProjectToFiles(project);
    expect(files['kaalon-ui.css']).toContain('.kui-card');
    expect(files['kaalon-ui.js']).toContain('KaalonUI');
    expect(files['index.html']).toContain('href="kaalon-ui.css"');
    expect(files['index.html']).toContain('https://cdn.example.org/reset.css');
    expect(files['index.html']).not.toContain('javascript:alert(1)');
    expect(files['index.html']).not.toContain('data:text/javascript');
    expect(files['package.json']).toContain('"@kaalon/ui"');
    expect(files['package.json']).toContain('"chart.js": "^4.4.0"');
    expect(files['connectors.js']).toContain('callConfiguredConnector');
    expect(files['.env.example']).toContain('CUSTOM_LLM_KEY=');
  });

  it('emits lightweight 3D scroll runtime when any node has data-kaalon-3d', () => {
    const project = createEmptyProject('SpatialSite');
    project.pages[0].root.children.push({
      id: 'card-3d',
      tag: 'section',
      label: '3D Stage',
      attrs: { 'data-kaalon-3d': 'tilt' },
      styles: { desktop: {} },
      children: [],
    });
    const files = compileProjectToFiles(project);
    expect(files['index.html']).toContain('data-kaalon-3d="tilt"');
    expect(files['app.js']).toContain('Kaalon 3D Scroll');
    expect(files['app.js']).toContain('prefers-reduced-motion');
  });

  it('compiles hovering boxes and tooltip CSS rules cleanly', () => {
    const project = createEmptyProject('Hover Test');
    const hoverBox = createBlockNode('hover-box');
    expect(hoverBox).not.toBeNull();
    project.pages[0].root.children.push(hoverBox!);

    const files = compileProjectToFiles(project);
    expect(files['styles.css']).toContain('[data-kaalon-hover="lift"]:hover');
    expect(files['styles.css']).toContain('[data-kaalon-tooltip]:hover::after');
    expect(files['index.html']).toContain('data-kaalon-hover="lift"');
  });

  it('compiles v1.2.0 button variants, custom scrollbars, fade-up animations, and scroll progress runtime', () => {
    const project = createEmptyProject('v1.2 Features');
    const prog = createBlockNode('scroll-progress-bar')!;
    const btn = createBlockNode('button')!;
    btn.attrs['data-kaalon-btn-variant'] = 'outline';
    btn.attrs['data-kaalon-scrollbar'] = 'minimal';
    btn.motion = { animation: 'kaalon-fade-up', duration: '350ms' };
    project.pages[0].root.children.push(prog, btn);

    const files = compileProjectToFiles(project);
    expect(files['styles.css']).toContain('[data-kaalon-btn-variant="outline"]');
    expect(files['styles.css']).toContain('[data-kaalon-scrollbar="minimal"]');
    expect(files['styles.css']).toContain('@keyframes kaalon-fade-up');
    expect(files['app.js']).toContain('--kaalon-scroll-pct');
  });

  it('emits extended element API binding attributes and syntactically valid binding runtime', () => {
    const project = createEmptyProject('ApiBound');
    const widget = createBlockNode('rest-feed-card')!;
    project.pages[0].root.children.push(widget);

    const files = compileProjectToFiles(project);
    expect(files['index.html']).toContain('data-kaalon-source="rest"');
    expect(files['index.html']).toContain('data-kaalon-path="title"');
    expect(files['index.html']).toContain('data-kaalon-trigger="load"');
    expect(files['index.html']).toContain('data-kaalon-bind="text"');
    expect(files['app.js']).toContain('Kaalon Element API, Database & Endpoint Connector Runtime');
    expect(() => new Function(files['app.js'])).not.toThrow();
  });

  it('compiles v2.0.0 liquid glass, feather effects, and device/OS/geo/coupon visibility runtime', () => {
    const project = createEmptyProject('v2.0 Optics & Gates');
    const card = createBlockNode('card')!;
    card.attrs['data-kaalon-glass'] = 'smoked-liquid';
    card.attrs['data-kaalon-feather'] = 'fade-vertical';
    card.visibility = {
      hideOnMobile: true,
      allowOs: ['windows', 'macos'],
      countriesAllow: 'US,CA',
      couponRequired: 'VIP20',
      walletRequired: true,
    };
    project.pages[0].root.children.push(card);

    const files = compileProjectToFiles(project);
    expect(files['styles.css']).toContain('[data-kaalon-glass="smoked-liquid"]');
    expect(files['styles.css']).toContain('[data-kaalon-feather="fade-vertical"]');
    expect(files['styles.css']).toContain('[data-kaalon-vis-mobile="hide"]');
    expect(files['index.html']).toContain('data-kaalon-vis-mobile="hide"');
    expect(files['index.html']).toContain('data-kaalon-vis-os="windows,macos"');
    expect(files['index.html']).toContain('data-kaalon-vis-country-allow="US,CA"');
    expect(files['index.html']).toContain('data-kaalon-vis-wallet="true"');
    expect(files['index.html']).toContain('data-kaalon-vis-coupon="VIP20"');
    expect(files['app.js']).toContain('Kaalon Device, OS, Geo, Language, Currency & Gate Visibility Runtime');
    expect(() => new Function(files['app.js'])).not.toThrow();
  });
});
