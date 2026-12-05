import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmptyProject } from '../src/core/state';
import {
  createBlankSite,
  deleteSite,
  duplicateSite,
  linkSites,
  listSites,
  mergeSites,
  saveSiteProject,
  updateSiteHosting,
} from '../src/core/workspaceRegistry';

describe('workspaceRegistry multi-site management', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    });
  });

  it('creates, duplicates, saves hosting config, and deletes sites', () => {
    const a = createBlankSite('Alpha Launch');
    const b = duplicateSite(a.id)!;
    expect(b).toBeTruthy();
    expect(b.name).toBe('Alpha Launch Copy');
    expect(listSites()).toHaveLength(2);

    const updated = updateSiteHosting(a.id, {
      domain: 'alpha.example.org',
      vpsHost: 'root@203.0.113.1',
      githubRepo: 'git@github.com:org/alpha.git',
    })!;
    expect(updated.domain).toBe('alpha.example.org');
    expect(updated.vpsHost).toBe('root@203.0.113.1');

    expect(deleteSite(b.id)).toBe(true);
    expect(listSites()).toHaveLength(1);
  });

  it('merges two sites with collision-free page filenames and links cross-site navs', () => {
    const p1 = createEmptyProject('Storefront');
    const p2 = createEmptyProject('Docs Portal');
    p1.pages[0].root.children.push({
      id: 'nav-p1',
      tag: 'nav',
      label: 'Main Nav',
      attrs: {},
      styles: { desktop: {} },
      children: [],
    });
    p2.pages[0].root.children.push({
      id: 'nav-p2',
      tag: 'nav',
      label: 'Docs Nav',
      attrs: {},
      styles: { desktop: {} },
      children: [],
    });

    const s1 = saveSiteProject(p1, 'site-1');
    const s2 = saveSiteProject(p2, 'site-2');

    expect(linkSites(s1.id, s2.id)).toBe(true);
    const linked = listSites().find((x) => x.id === s1.id)!;
    expect(linked.linkedSites).toHaveLength(1);

    const merged = mergeSites(s1.id, s2.id)!;
    expect(merged.pagesCount).toBe(2);
    expect(merged.project.pages[1].filename).toBe('merged-index.html');
  });
});
