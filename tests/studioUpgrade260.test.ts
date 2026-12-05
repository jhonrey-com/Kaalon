import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { getAllColorPalettes, resolvePagePalette } from '../src/core/colorPalettes';
import {
  compileRedirectsFile,
  compileSiteContextMenuRuntime,
  compileSitemapXml,
  DEFAULT_SITE_CONTEXT_MENU,
  DEFAULT_SITE_SEO,
} from '../src/core/enterpriseSuite';
import { compilePageHtml, compileProjectScript, compileStylesheet } from '../src/core/htmlCodec';
import { encodeStudioHash, parseStudioHash } from '../src/core/router';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Kaalon Studio Upgrade 2.6.0', () => {
  it('clears element selection on undo/redo and supports Shift+Click multi-select & grouping', () => {
    const store = new KaalonStore(createEmptyProject('Multi Select & Group'));
    const h = createBlockNode('heading')!;
    const p = createBlockNode('paragraph')!;
    const b = createBlockNode('button')!;

    store.insertNode(h);
    store.insertNode(p);
    store.insertNode(b);

    // Undo unselects active element cleanly
    expect(store.getState().selectedNodeId).toBe(b.id);
    expect(store.undo()).toBe(true);
    expect(store.getState().selectedNodeId).toBeNull();
    expect(store.getState().selectedNodeIds).toEqual([]);
    expect(store.redo()).toBe(true);
    expect(store.getState().selectedNodeId).toBeNull();

    // Shift-additive multi-select & batch style + grouping
    store.selectNode(h.id);
    store.selectNode(p.id, true);
    expect(store.getState().selectedNodeIds).toEqual([h.id, p.id]);

    store.updateNodesStyleBatch([h.id, p.id], 'desktop', 'padding', '20px');
    expect(store.getActivePage().root.children[0].styles.desktop.padding).toBe('20px');
    expect(store.getActivePage().root.children[1].styles.desktop.padding).toBe('20px');

    const groupId = store.groupSelectedNodes();
    expect(groupId).not.toBeNull();
    const grp = store.getSelectedNode()!;
    expect(grp.attrs['data-kaalon-group']).toBe('true');
    expect(grp.children).toHaveLength(2);

    // Undo restores ungrouped elements cleanly and clears selection
    expect(store.undo()).toBe(true);
    expect(store.getActivePage().root.children).toHaveLength(3);
    expect(store.getState().selectedNodeId).toBeNull();

    // Redo & Ungroup
    expect(store.redo()).toBe(true);
    expect(store.ungroupNode(groupId!)).toBe(true);
    expect(store.getActivePage().root.children).toHaveLength(3);
    expect(store.getState().selectedNodeIds).toEqual([h.id, p.id]);
  });

  it('compiles mobile header menu styles & runtime, custom color palettes, extended SEO/redirects, visitor context menu & history hash routes', () => {
    const store = new KaalonStore(createEmptyProject('Full Platform Test'));

    // Mobile Header Menu
    const hdr = createBlockNode('header')!;
    hdr.attrs['data-kaalon-mobile-menu'] = 'drawer-left';
    hdr.attrs['data-kaalon-mobile-bp'] = '768';
    hdr.attrs['data-kaalon-mobile-label'] = 'Nav';
    store.insertNode(hdr);

    // Custom Color Palette
    store.upsertCustomPalette({
      id: 'void-cobalt-test',
      name: 'Void Cobalt Test',
      mode: 'dark',
      summary: 'Deep black with cobalt accent',
      tokens: {
        bg: '#040406',
        surface: '#0a0b0f',
        surface2: '#12151d',
        ink: '#f8fafc',
        muted: '#7b8499',
        border: '#202431',
        accent: '#3b82f6',
        accentInk: '#ffffff',
        radius: '8px',
      },
    });
    store.setGlobalPalette('void-cobalt-test');

    // Extended SEO & 308/410 Redirects
    store.setSiteSeo({
      ...DEFAULT_SITE_SEO,
      baseUrl: 'https://kaalon.example.org',
      siteName: 'Kaalon Site',
      titleTemplate: '%page% | %site%',
      defaultDescription: 'Default site SEO description',
      themeColor: '#040406',
      sitemapChangeFreq: 'daily',
      sitemapPriority: '0.9',
      redirects: [
        { from: '/old', to: '/new.html', status: 308, force: true },
        { from: '/gone', to: '', status: 410 },
      ],
    });

    // Extended Visitor Right-Click Customizer
    store.setSiteContextMenu({
      ...DEFAULT_SITE_CONTEXT_MENU,
      mode: 'custom',
      theme: 'custom',
      customStyle: {
        bgColor: '#040406',
        textColor: '#f8fafc',
        borderColor: '#202431',
        accentColor: '#3b82f6',
        radiusPx: 12,
        blurPx: 16,
      },
      items: [
        { id: 'c1', label: 'Copy Selection', action: 'copy-selection', shortcutHint: 'Ctrl+C' },
        { id: 'c2', label: '---', action: 'separator' },
        { id: 'c3', label: 'Toggle Theme', action: 'toggle-theme' },
      ],
    });

    const project = store.getState().project;
    expect(getAllColorPalettes(project).some((p) => p.id === 'void-cobalt-test')).toBe(true);
    expect(resolvePagePalette(project).tokens.bg).toBe('#040406');

    const css = compileStylesheet(project);
    const js = compileProjectScript(project);
    expect(css).toContain('.kaalon-mob-toggle');
    expect(css).toContain('data-mode="drawer-left"');
    expect(js).toContain('data-kaalon-mobile-menu');

    const html = compilePageHtml(project.pages[0], undefined, undefined, false, false, undefined, project);
    expect(html).toContain('<title>Untitled Site | Kaalon Site</title>');
    expect(html).toContain('name="theme-color" content="#040406"');
    expect(html).toContain('property="og:site_name" content="Kaalon Site"');

    expect(compileRedirectsFile(project)).toContain('/old /new.html 308!');
    expect(compileRedirectsFile(project)).toContain('/gone /410.html 410');
    expect(compileSitemapXml(project)).toContain('<changefreq>daily</changefreq>');

    const ctxJs = compileSiteContextMenuRuntime(project.siteContextMenu);
    expect(ctxJs).toContain('copy-selection');
    expect(ctxJs).toContain('toggle-theme');
    expect(ctxJs).toContain('separator');

    // Router hash round-trip
    const h1 = encodeStudioHash({ studioView: 'editor', pageFilename: 'blog/post.html' });
    expect(parseStudioHash(h1)).toEqual({ studioView: 'editor', pageFilename: 'blog/post.html' });
    const h2 = encodeStudioHash({ studioView: 'suite', suiteTab: 'context-menu' });
    expect(parseStudioHash(h2)).toEqual({ studioView: 'suite', suiteTab: 'context-menu' });
  });
});
