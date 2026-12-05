import { describe, expect, it } from 'vitest';
import { BLOCK_DEFINITIONS, createBlockNode } from '../../core/blocks';
import { compileProjectScript, compileStylesheet } from '../../core/htmlCodec';
import { KaalonStore, createEmptyProject, findNodeById } from '../../core/state';

describe('Studio Redesign, Layout Containers & Website Theme System', () => {
  it('defines atomic theme-toggle block with data-kaalon-theme-toggle="true"', () => {
    const def = BLOCK_DEFINITIONS.find((b) => b.id === 'theme-toggle');
    expect(def).toBeDefined();
    const node = createBlockNode('theme-toggle');
    expect(node).not.toBeNull();
    expect(node!.children.length).toBe(0);
    expect(node!.attrs['data-kaalon-theme-toggle']).toBe('true');
  });

  it('compiles site theme variables and runtime click handler for [data-kaalon-theme-toggle]', () => {
    const store = new KaalonStore(createEmptyProject());
    store.setSiteThemeMode('light');
    const st = store.getState();
    expect(st.project.colorTheme?.defaultSiteTheme).toBe('light');

    const css = compileStylesheet(st.project);
    expect(css).toContain(':root[data-kaalon-site-theme="dark"]');
    expect(css).toContain(':root[data-kaalon-site-theme="light"]');

    const js = compileProjectScript(st.project);
    expect(js).toContain('[data-kaalon-theme-toggle="true"]');
    expect(js).toContain('kaalon_site_theme');
  });

  it('clears position: absolute and Free Roam attributes when moving a node into a Grid/Flex layout', () => {
    const store = new KaalonStore(createEmptyProject());
    const rootId = store.getActivePage().root.id;
    const grid = createBlockNode('grid-2');
    const card = createBlockNode('button');
    expect(grid).not.toBeNull();
    expect(card).not.toBeNull();

    store.insertNode(grid!, rootId);
    store.insertFreeRoamNode(card!, rootId, 120, 80, 210);

    const beforeMove = findNodeById(store.getActivePage().root, card!.id)!;
    expect(beforeMove.styles.desktop.position).toBe('absolute');
    expect(beforeMove.attrs['data-kaalon-free']).toBe('true');

    const ok = store.moveNodeIntoLayout(card!.id, grid!.id);
    expect(ok).toBe(true);

    const movedParent = findNodeById(store.getActivePage().root, grid!.id)!;
    expect(movedParent.children.some((c) => c.id === card!.id)).toBe(true);

    const afterMove = findNodeById(store.getActivePage().root, card!.id)!;
    expect(afterMove.styles.desktop.position).toBeUndefined();
    expect(afterMove.styles.desktop.left).toBeUndefined();
    expect(afterMove.styles.desktop.top).toBeUndefined();
    expect(afterMove.attrs['data-kaalon-free']).toBeUndefined();
  });

  it('provides structured data-kaalon-layout and explicit min-height on Grid, Flex, and Container blocks', () => {
    for (const [id, expectedKind] of [
      ['container', 'container'],
      ['grid-2', 'grid'],
      ['grid-3', 'grid'],
      ['grid-4', 'grid'],
      ['flex-row', 'flex'],
      ['flex-col', 'flex'],
    ] as const) {
      const node = createBlockNode(id);
      expect(node, `Expected block ${id}`).not.toBeNull();
      expect(node!.attrs['data-kaalon-layout']).toBe(expectedKind);
      expect(node!.styles.desktop['min-height']).toBeDefined();
    }
  });
});
