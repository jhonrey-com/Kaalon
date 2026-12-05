import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Shared Header & Footer sync across pages', () => {
  it('syncs universal header/footer to existing and newly added pages and locks synced instances', () => {
    const store = new KaalonStore(createEmptyProject('SharedTest'));
    const header = createBlockNode('navbar-pro')!;
    const footer = createBlockNode('footer-columns')!;
    store.insertNode(header);
    store.insertNode(footer);

    store.addPage('Pricing');
    store.addPage('Docs');

    const homeId = store.getState().project.pages[0].id;
    const pricingId = store.getState().project.pages[1].id;
    const docsId = store.getState().project.pages[2].id;

    store.setActivePage(homeId);
    store.setSharedRegion('header', {
      sourcePageId: homeId,
      sourceNodeId: header.id,
      scope: 'all',
      pageIds: [],
      locked: true,
    });
    store.setSharedRegion('footer', {
      sourcePageId: homeId,
      sourceNodeId: footer.id,
      scope: 'all',
      pageIds: [],
      locked: true,
    });

    // Existing pages receive locked header at index 0 and locked footer at end
    for (const pid of [pricingId, docsId]) {
      const page = store.getState().project.pages.find((p) => p.id === pid)!;
      expect(page.root.children).toHaveLength(2);
      expect(page.root.children[0].attrs['data-kaalon-shared-role']).toBe('header');
      expect(page.root.children[0].attrs['data-kaalon-shared-instance']).toBe('true');
      expect(page.root.children[0].attrs['data-kaalon-locked']).toBe('true');
      expect(page.root.children[1].attrs['data-kaalon-shared-role']).toBe('footer');
    }

    // Adding a new page automatically propagates universal shared regions
    store.addPage('Changelog');
    const changelog = store.getState().project.pages.find((p) => p.name === 'Changelog')!;
    expect(changelog.root.children).toHaveLength(2);
    expect(changelog.root.children[0].attrs['data-kaalon-shared-role']).toBe('header');

    // Editing text on a master child propagates cleanly to synced pages
    const findNodeByText = (root: typeof header, needle: string): typeof header | null => {
      if (root.text === needle) return root;
      for (const ch of root.children) {
        const hit = findNodeByText(ch, needle);
        if (hit) return hit;
      }
      return null;
    };
    const masterBrand = findNodeByText(header, 'Brand');
    expect(masterBrand).not.toBeNull();
    store.setActivePage(homeId);
    store.updateNodeText(masterBrand!.id, 'AcmeCloud');
    const syncedPage = store.getState().project.pages.find((p) => p.id === pricingId)!;
    expect(findNodeByText(syncedPage.root.children[0], 'AcmeCloud')).not.toBeNull();

    // Switching scope to selected pages removes synced copies from excluded pages
    store.updateSharedRegion('header', { scope: 'selected', pageIds: [pricingId] });
    const pricingAfter = store.getState().project.pages.find((p) => p.id === pricingId)!;
    const docsAfter = store.getState().project.pages.find((p) => p.id === docsId)!;
    expect(pricingAfter.root.children.some((c) => c.attrs['data-kaalon-shared-role'] === 'header')).toBe(true);
    expect(docsAfter.root.children.some((c) => c.attrs['data-kaalon-shared-role'] === 'header')).toBe(false);

    // Clearing header strips shared markers across all pages
    store.clearSharedRegion('header');
    const pricingCleared = store.getState().project.pages.find((p) => p.id === pricingId)!;
    expect(pricingCleared.root.children.some((c) => c.attrs['data-kaalon-shared-role'] === 'header')).toBe(false);
  });
});
