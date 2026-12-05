import { createNodeId } from './blocks';
import { createEmptyProject, normalizeProject } from './state';
import type { CanvasNode, KaalonProject } from './types';

export interface LinkedSiteRef {
  siteId: string;
  name: string;
  href: string;
}

export interface SiteHostingMeta {
  domain?: string;
  vpsHost?: string;
  githubRepo?: string;
}

export interface SiteRecord {
  id: string;
  name: string;
  updatedAt: string;
  pagesCount: number;
  domain?: string;
  vpsHost?: string;
  githubRepo?: string;
  trashedAt?: string;
  linkedSites: LinkedSiteRef[];
  project: KaalonProject;
}

const REGISTRY_KEY = 'kaalon.workspace.sites.v1';
const ACTIVE_SITE_KEY = 'kaalon.workspace.activeSiteId.v1';

function safeReadRegistry(): SiteRecord[] {
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x) => x && typeof x === 'object' && typeof x.id === 'string' && x.project)
      .map((x) => {
        const cleanProj = normalizeProject(x.project);
        return {
          id: String(x.id),
          name: cleanProj.manifest.name,
          updatedAt: cleanProj.manifest.updatedAt,
          pagesCount: cleanProj.pages.length,
          domain: typeof x.domain === 'string' ? x.domain : undefined,
          vpsHost: typeof x.vpsHost === 'string' ? x.vpsHost : undefined,
          githubRepo: typeof x.githubRepo === 'string' ? x.githubRepo : undefined,
          trashedAt: typeof x.trashedAt === 'string' ? x.trashedAt : undefined,
          linkedSites: Array.isArray(x.linkedSites) ? x.linkedSites : [],
          project: cleanProj,
        };
      });
  } catch {
    return [];
  }
}

function writeRegistry(sites: SiteRecord[]): void {
  try {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(sites));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveSiteId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SITE_KEY);
  } catch {
    return null;
  }
}

export function setActiveSiteId(siteId: string | null): void {
  try {
    if (siteId) localStorage.setItem(ACTIVE_SITE_KEY, siteId);
    else localStorage.removeItem(ACTIVE_SITE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function listSites(): SiteRecord[] {
  const sites = safeReadRegistry().filter((s) => !s.trashedAt);
  sites.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return sites;
}

export function listTrashedSites(): SiteRecord[] {
  const sites = safeReadRegistry().filter((s) => Boolean(s.trashedAt));
  sites.sort((a, b) => (b.trashedAt ?? '').localeCompare(a.trashedAt ?? ''));
  return sites;
}

export function getSite(siteId: string): SiteRecord | null {
  return safeReadRegistry().find((s) => s.id === siteId) ?? null;
}

export function saveSiteProject(project: KaalonProject, existingId?: string | null): SiteRecord {
  const sites = safeReadRegistry();
  const clean = normalizeProject(project);
  const id = existingId && existingId.trim() ? existingId.trim() : createNodeId('site');
  const idx = sites.findIndex((s) => s.id === id);

  const prev = idx >= 0 ? sites[idx] : null;
  const record: SiteRecord = {
    id,
    name: clean.manifest.name,
    updatedAt: clean.manifest.updatedAt || new Date().toISOString(),
    pagesCount: clean.pages.length,
    domain: prev?.domain,
    vpsHost: prev?.vpsHost,
    githubRepo: prev?.githubRepo,
    trashedAt: prev?.trashedAt,
    linkedSites: prev?.linkedSites ?? [],
    project: structuredClone(clean),
  };

  if (idx >= 0) {
    sites[idx] = record;
  } else {
    sites.unshift(record);
  }
  writeRegistry(sites);
  setActiveSiteId(record.id);
  return record;
}

export function createBlankSite(name = 'Untitled Site'): SiteRecord {
  const project = createEmptyProject(name);
  return saveSiteProject(project, createNodeId('site'));
}

export function duplicateSite(siteId: string): SiteRecord | null {
  const src = getSite(siteId);
  if (!src) return null;
  const copy = structuredClone(src.project);
  copy.manifest.name = `${src.name} Copy`;
  copy.manifest.createdAt = new Date().toISOString();
  copy.manifest.updatedAt = copy.manifest.createdAt;
  return saveSiteProject(copy, createNodeId('site'));
}

export function moveSiteToTrash(siteId: string): boolean {
  const sites = safeReadRegistry();
  const idx = sites.findIndex((s) => s.id === siteId);
  if (idx < 0) return false;
  sites[idx] = { ...sites[idx], trashedAt: new Date().toISOString() };
  writeRegistry(sites);
  if (getActiveSiteId() === siteId) {
    const firstActive = sites.find((s) => !s.trashedAt && s.id !== siteId);
    setActiveSiteId(firstActive?.id ?? null);
  }
  return true;
}

export function restoreSiteFromTrash(siteId: string): boolean {
  const sites = safeReadRegistry();
  const idx = sites.findIndex((s) => s.id === siteId);
  if (idx < 0) return false;
  const updated = { ...sites[idx] };
  delete updated.trashedAt;
  sites[idx] = updated;
  writeRegistry(sites);
  return true;
}

export function deleteSitePermanently(siteId: string): boolean {
  const sites = safeReadRegistry();
  const next = sites.filter((s) => s.id !== siteId);
  if (next.length === sites.length) return false;
  writeRegistry(next);
  if (getActiveSiteId() === siteId) {
    const firstActive = next.find((s) => !s.trashedAt);
    setActiveSiteId(firstActive?.id ?? null);
  }
  return true;
}

export function emptyTrash(): number {
  const sites = safeReadRegistry();
  const kept = sites.filter((s) => !s.trashedAt);
  const removed = sites.length - kept.length;
  if (removed > 0) writeRegistry(kept);
  return removed;
}

export function deleteSite(siteId: string): boolean {
  return deleteSitePermanently(siteId);
}

export function updateSiteHosting(siteId: string, meta: SiteHostingMeta): SiteRecord | null {
  const sites = safeReadRegistry();
  const idx = sites.findIndex((s) => s.id === siteId);
  if (idx < 0) return null;
  sites[idx] = {
    ...sites[idx],
    domain: meta.domain?.trim() || undefined,
    vpsHost: meta.vpsHost?.trim() || undefined,
    githubRepo: meta.githubRepo?.trim() || undefined,
  };
  writeRegistry(sites);
  return sites[idx];
}

function cloneNodeWithFreshIds(node: CanvasNode): CanvasNode {
  return {
    ...structuredClone(node),
    id: createNodeId(node.tag),
    children: node.children.map(cloneNodeWithFreshIds),
  };
}

export function mergeSites(targetId: string, sourceId: string): SiteRecord | null {
  if (targetId === sourceId) return null;
  const sites = safeReadRegistry();
  const targetIdx = sites.findIndex((s) => s.id === targetId);
  const source = sites.find((s) => s.id === sourceId);
  if (targetIdx < 0 || !source) return null;

  const targetProj = structuredClone(sites[targetIdx].project);
  const existingFilenames = new Set(targetProj.pages.map((p) => p.filename.toLowerCase()));

  for (const srcPage of source.project.pages) {
    const baseName = srcPage.filename.replace(/\.html?$/i, '') || 'page';
    let candidate = `merged-${baseName}.html`;
    let n = 2;
    while (existingFilenames.has(candidate.toLowerCase())) {
      candidate = `merged-${baseName}-${n}.html`;
      n += 1;
    }
    existingFilenames.add(candidate.toLowerCase());

    targetProj.pages.push({
      id: createNodeId('page'),
      name: `${source.name}: ${srcPage.name}`,
      filename: candidate,
      title: srcPage.title || srcPage.name,
      root: cloneNodeWithFreshIds(srcPage.root),
    });
  }

  if (source.project.customCss.trim()) {
    targetProj.customCss = `${targetProj.customCss}\n/* Merged from ${source.name} */\n${source.project.customCss}`.trim();
  }
  if (source.project.customJs.trim()) {
    targetProj.customJs = `${targetProj.customJs}\n/* Merged from ${source.name} */\n${source.project.customJs}`.trim();
  }
  for (const stack of source.project.logicStacks ?? []) {
    targetProj.logicStacks.push({
      ...structuredClone(stack),
      id: createNodeId('ls'),
    });
  }
  for (const [k, v] of Object.entries(source.project.files ?? {})) {
    if (!(k in targetProj.files)) {
      targetProj.files[k] = v;
    }
  }
  targetProj.manifest.updatedAt = new Date().toISOString();

  sites[targetIdx] = {
    ...sites[targetIdx],
    pagesCount: targetProj.pages.length,
    updatedAt: targetProj.manifest.updatedAt,
    project: targetProj,
  };
  writeRegistry(sites);
  return sites[targetIdx];
}

function appendNavLinkToProject(project: KaalonProject, label: string, href: string): void {
  const home = project.pages[0];
  if (!home) return;
  const findNav = (node: CanvasNode): CanvasNode | null => {
    if (node.tag === 'nav') return node;
    for (const c of node.children) {
      const found = findNav(c);
      if (found) return found;
    }
    return null;
  };
  const nav = findNav(home.root);
  if (!nav) return;
  const already = nav.children.some((c) => c.tag === 'a' && c.attrs.href === href);
  if (already) return;
  nav.children.push({
    id: createNodeId('link'),
    tag: 'a',
    label,
    text: label,
    attrs: { href },
    styles: { desktop: { 'font-size': '14px', 'text-decoration': 'none', color: '#4b5563' } },
    children: [],
  });
}

export function linkSites(siteAId: string, siteBId: string, customHref?: string): boolean {
  if (siteAId === siteBId) return false;
  const sites = safeReadRegistry();
  const aIdx = sites.findIndex((s) => s.id === siteAId);
  const bIdx = sites.findIndex((s) => s.id === siteBId);
  if (aIdx < 0 || bIdx < 0) return false;

  const siteA = sites[aIdx];
  const siteB = sites[bIdx];
  const hrefToB = customHref?.trim() || (siteB.domain ? `https://${siteB.domain}` : `${siteB.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`);
  const hrefToA = siteA.domain ? `https://${siteA.domain}` : `${siteA.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;

  if (!siteA.linkedSites.some((r) => r.siteId === siteB.id)) {
    siteA.linkedSites.push({ siteId: siteB.id, name: siteB.name, href: hrefToB });
  }
  if (!siteB.linkedSites.some((r) => r.siteId === siteA.id)) {
    siteB.linkedSites.push({ siteId: siteA.id, name: siteA.name, href: hrefToA });
  }

  appendNavLinkToProject(siteA.project, siteB.name, hrefToB);
  appendNavLinkToProject(siteB.project, siteA.name, hrefToA);
  siteA.updatedAt = new Date().toISOString();
  siteB.updatedAt = siteA.updatedAt;

  writeRegistry(sites);
  return true;
}
