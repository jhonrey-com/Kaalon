import { describe, expect, it } from 'vitest';
import { BLOCK_DEFINITIONS, SECTION_DEFINITIONS } from '../src/core/blocks';
import { searchCatalog, type SearchableCatalogItem } from '../src/core/fuzzySearch';

function buildCatalog(): SearchableCatalogItem[] {
  return [
    ...SECTION_DEFINITIONS.map((s) => ({
      id: s.id,
      label: s.label,
      category: s.category,
      summary: s.summary,
      kind: 'section' as const,
    })),
    ...BLOCK_DEFINITIONS.map((b) => ({
      id: b.id,
      label: b.label,
      category: b.category,
      summary: `HTML <${b.tag}> element`,
      kind: 'element' as const,
    })),
  ];
}

describe('fuzzySearch catalog autocomplete and category filtering', () => {
  it('returns categorized SaaS, Auth, and Commerce sections on exact queries', () => {
    const catalog = buildCatalog();
    const res = searchCatalog(catalog, 'dashboard', 'SaaS & Dashboard');
    expect(res.items.length).toBeGreaterThanOrEqual(1);
    expect(res.items.every((i) => i.category === 'SaaS & Dashboard')).toBe(true);
    expect(res.correctedQuery).toBeNull();
  });

  it('autocorrects common typos via synonym map and Levenshtein matching', () => {
    const catalog = buildCatalog();

    const dashTypo = searchCatalog(catalog, 'dashbord', 'All');
    expect(dashTypo.items.length).toBeGreaterThanOrEqual(1);
    expect(dashTypo.correctedQuery).toBe('dashboard');

    const loginTypo = searchCatalog(catalog, 'logn', 'All');
    expect(loginTypo.items.length).toBeGreaterThanOrEqual(1);
    expect(loginTypo.correctedQuery).toBe('login');

    const checkoutTypo = searchCatalog(catalog, 'chekout', 'All');
    expect(checkoutTypo.items.length).toBeGreaterThanOrEqual(1);
    expect(checkoutTypo.correctedQuery).toBe('checkout');
  });

  it('filters elements cleanly when category is Elements', () => {
    const catalog = buildCatalog();
    const res = searchCatalog(catalog, 'chart', 'Elements');
    expect(res.items.length).toBeGreaterThanOrEqual(1);
    expect(res.items.every((i) => i.kind === 'element')).toBe(true);
  });
});
