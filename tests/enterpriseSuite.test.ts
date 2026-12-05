import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { COLOR_PALETTES, resolvePagePalette } from '../src/core/colorPalettes';
import {
  UI_CHROME_PRESETS,
  auditEnterpriseReadiness,
  autoFixEnterpriseReadiness,
  buildBoundCollectionSection,
  compileDesignTokensCss,
  compileUiChromeCss,
  compileUiChromeRuntimeJs,
  createMockCollection,
} from '../src/core/enterpriseSuite';
import { compileProjectToFiles } from '../src/core/htmlCodec';
import { compileLogicStacksToJs } from '../src/core/logicCompiler';
import { createEmptyProject, KaalonStore } from '../src/core/state';
import type { LogicBlockKind, LogicStack } from '../src/core/types';

describe('Enterprise Suite v2.2.0 capabilities', () => {
  it('sanitizes and compiles global design tokens CSS into styles.css', () => {
    const css = compileDesignTokensCss({
      '--site-accent': '#10b981',
      'invalid-key': 'red',
      '--site-bg': '#0b0c10; } body { display:none',
    });
    expect(css).toContain('--site-accent: #10b981;');
    expect(css).not.toContain('invalid-key');
    expect(css).not.toContain('display:none');

    const store = new KaalonStore(createEmptyProject('Tokens Demo'));
    store.setDesignTokens({ '--site-accent': '#0284c7' });
    const files = compileProjectToFiles(store.getState().project);
    expect(files['styles.css']).toContain('--site-accent: #0284c7;');
  });

  it('saves reusable components, inserts unique instances, and syncs across all pages', () => {
    const store = new KaalonStore(createEmptyProject('Components Demo'));
    const card = createBlockNode('ent-lay-status-banner')!;
    const cmp = store.saveReusableComponent('Maint Notice', 'Layout', 'Shared notice banner', card);

    const p1Inst = store.insertReusableComponent(cmp.id);
    expect(p1Inst).not.toBeNull();
    expect(p1Inst!.attrs['data-kaalon-component']).toBe(cmp.id);

    store.addPage('Pricing');
    const p2Inst = store.insertReusableComponent(cmp.id);
    expect(p2Inst!.id).not.toBe(p1Inst!.id);

    const updatedCount = store.syncReusableComponentInstances(cmp.id);
    expect(updatedCount).toBe(2);
  });

  it('compiles SEO metadata, OpenGraph, JSON-LD, sitemap.xml, robots.txt, _redirects, and CMS JSON files', () => {
    const store = new KaalonStore(createEmptyProject('SEO & CMS Site'));
    const activePageId = store.getActivePage().id;
    store.setSiteSeo({
      baseUrl: 'https://kaalon.example.com',
      defaultOgImage: 'https://kaalon.example.com/og.png',
      twitterHandle: '@kaalonhq',
      robotsMode: 'allow',
      customRobotsTxt: '',
      redirects: [{ from: '/legacy', to: '/index.html', status: 301 }],
    });
    store.setPageSeo(activePageId, {
      description: 'Enterprise workspace builder documentation and templates.',
      jsonLdType: 'SoftwareApplication',
    });
    store.upsertCmsCollection({
      id: 'col-releases',
      name: 'Releases',
      slug: 'releases',
      fields: ['title', 'summary'],
      items: [{ title: 'v2.2.0', summary: 'Design tokens and static CMS export' }],
    });

    const files = compileProjectToFiles(store.getState().project);
    expect(files['index.html']).toContain('<meta name="description" content="Enterprise workspace builder documentation and templates." />');
    expect(files['index.html']).toContain('<link rel="canonical" href="https://kaalon.example.com/" />');
    expect(files['index.html']).toContain('"@type":"SoftwareApplication"');
    expect(files['sitemap.xml']).toContain('<loc>https://kaalon.example.com/</loc>');
    expect(files['robots.txt']).toContain('Sitemap: https://kaalon.example.com/sitemap.xml');
    expect(files['_redirects']).toContain('/legacy /index.html 301');
    expect(files['data/releases.json']).toContain('"title": "v2.2.0"');
    expect(files['app.js']).toContain('window.__KAALON_CMS__');

    const cmsGrid = buildBoundCollectionSection(store.getState().project.collections![0]);
    expect(cmsGrid.binding?.endpoint).toBe('data/releases.json');
    expect(cmsGrid.children.length).toBeGreaterThan(0);
  });

  it('creates and restores snapshots non-destructively with automatic pre-restore backup', () => {
    const store = new KaalonStore(createEmptyProject('Snapshot Site'));
    store.insertNode(createBlockNode('ent-hero-platform-ops')!);
    const snap = store.createSnapshot('Before Delete');
    expect(snap.pageCount).toBe(1);
    expect(snap.nodeCount).toBeGreaterThan(2);

    const firstChildId = store.getActivePage().root.children[0].id;
    store.removeNode(firstChildId);
    expect(store.getActivePage().root.children.length).toBe(0);

    const restored = store.restoreSnapshot(snap.id);
    expect(restored).toBe(true);
    expect(store.getActivePage().root.children.length).toBeGreaterThan(0);
    expect(store.getState().project.snapshots!.length).toBe(2);
  });

  it('audits WCAG, SEO, links, and performance issues and auto-fixes safe items', () => {
    const store = new KaalonStore(createEmptyProject('Audit Site'));
    const page = store.getActivePage();
    page.title = '';
    const imgNode = createBlockNode('image')!;
    delete imgNode.attrs.alt;
    const linkNode = createBlockNode('link')!;
    linkNode.attrs.target = '_blank';
    delete linkNode.attrs.rel;
    store.insertNode(imgNode);
    store.insertNode(linkNode);

    const before = auditEnterpriseReadiness(store.getState().project);
    expect(before.score).toBeLessThan(100);
    expect(before.issues.some((i) => i.id.startsWith('img-alt-'))).toBe(true);
    expect(before.issues.some((i) => i.id.startsWith('rel-opener-'))).toBe(true);

    const fixed = autoFixEnterpriseReadiness(store.getState().project);
    expect(fixed.fixedCount).toBeGreaterThanOrEqual(4);
    const after = auditEnterpriseReadiness(fixed.project);
    expect(after.score).toBeGreaterThan(before.score);
  });

  it('compiles all 9 Enterprise Visual Logic domains with defensive try/catch isolation', () => {
    const domainKinds: LogicBlockKind[] = [
      'crm-lead-score',
      'cal-download-ics',
      'bill-seat-proration',
      'cms-reading-time',
      'ana-capture-utm',
      'pwa-export-table-csv',
      'wf-idempotency-uuid',
      'collab-comment-append',
      'ops-uptime-calc',
    ];
    const stack: LogicStack = {
      id: 'stack-ent-9',
      name: 'Enterprise 9-Domain Audit',
      event: { id: 'ev-1', kind: 'event-load', params: {} },
      blocks: domainKinds.map((kind, idx) => ({
        id: `ent-b-${idx}`,
        kind,
        params: {
          inputId: 'el-in',
          outputId: 'el-out',
          sourceId: 'el-src',
          targetId: 'el-tgt',
          varName: 'entVal',
        },
      })),
    };

    const compiled = compileLogicStacksToJs([stack], false);
    expect(compiled).toContain('_kaalonStackErr');
    expect(compiled).toContain('_kaalonBlockErr');
    expect(() => new Function(compiled)).not.toThrow();
  });

  it('compiles UI Chrome Designer CSS, runtime modal/toast helper, and Mock DB seeders cleanly', () => {
    const preset = UI_CHROME_PRESETS[0];
    const css = compileUiChromeCss(preset.chrome);
    expect(css).toContain('::-webkit-scrollbar-thumb');
    expect(css).toContain('.kaalon-custom-dialog');
    expect(css).toContain('.kaalon-custom-toast');

    const js = compileUiChromeRuntimeJs(preset.chrome);
    expect(js).toContain('window.KaalonChrome');
    expect(() => new Function(js)).not.toThrow();

    const stories = createMockCollection('medium-stories', { sourceMode: 'static-mock', tableName: 'stories' });
    const forum = createMockCollection('forum-threads', { sourceMode: 'rest', endpoint: 'https://api.example.org/threads' });
    const books = createMockCollection('wattpad-books');
    expect(stories.items.length).toBeGreaterThan(0);
    expect(forum.sourceMode).toBe('rest');
    expect(books.fields).toContain('chapters');

    const store = new KaalonStore(createEmptyProject('Chrome & DB'));
    store.setUiChrome(preset.chrome);
    store.upsertCmsCollection(stories);
    const files = compileProjectToFiles(store.getState().project);
    expect(files['styles.css']).toContain('::-webkit-scrollbar');
    expect(files['app.js']).toContain('window.KaalonChrome');
    expect(files['data/stories.json']).toContain('"sourceMode": "static-mock"');
  });

  it('compiles Global, Multi-Page, and Page-Specific Color Palettes plus expanded Scrollbar Chrome options', () => {
    expect(COLOR_PALETTES.length).toBeGreaterThanOrEqual(18);
    const store = new KaalonStore(createEmptyProject('Palette & Scrollbar Site'));
    store.addPage('Forum');
    store.addPage('Serials');
    const [_initHome, initForum, initSerials] = store.getState().project.pages;

    store.setGlobalPalette('obsidian-mono');
    store.upsertMultiPagePaletteRule({ label: 'Light Readers', paletteId: 'editorial-print', pageIds: [initSerials.id] });
    store.setPagePalette(initForum.id, 'swiss-paper');

    const proj = store.getState().project;
    const [pHome, pForum, pSerials] = proj.pages;
    expect(resolvePagePalette(proj, pHome).id).toBe('obsidian-mono');
    expect(resolvePagePalette(proj, pForum).id).toBe('swiss-paper');
    expect(resolvePagePalette(proj, pSerials).id).toBe('editorial-print');

    const customChrome = structuredClone(UI_CHROME_PRESETS[0].chrome);
    customChrome.scrollbar.smoothScroll = true;
    customChrome.scrollbar.gutterStable = true;
    customChrome.scrollbar.thumbBorderColor = '#1a8917';
    customChrome.scrollbar.thumbBorderPx = 1;
    customChrome.customChromeCss = '.custom-chrome-marker { letter-spacing: 0.01em; }';
    store.setUiChrome(customChrome);

    const files = compileProjectToFiles(store.getState().project);
    expect(files['styles.css']).toContain('--kaalon-bg: #08080a;');
    expect(files['styles.css']).toContain(`[data-kaalon-page-id="${pForum.id}"]`);
    expect(files['styles.css']).toContain(`[data-kaalon-page-id="${pSerials.id}"]`);
    expect(files['styles.css']).toContain('scroll-behavior: smooth;');
    expect(files['styles.css']).toContain('scrollbar-gutter: stable;');
    expect(files['styles.css']).toContain('.custom-chrome-marker');
  });
});
