import { createNodeId } from './id';
import type { BrandDesignAsset } from './types';

const BRAND_LIBRARY_STORAGE_KEY = 'kaalon_brand_library_v1';

export function sanitizeSvgMarkup(rawSvg: string): string {
  const clean = rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/on[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '');
  if (!/<svg[\s>]/i.test(clean)) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="48" height="48" fill="none"><rect x="8" y="8" width="48" height="48" rx="12" fill="#2563eb"/><path d="M22 20V44M28 32L42 20M28 32L42 44" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  return clean.trim();
}

export function loadSavedBrandAssets(): BrandDesignAsset[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(BRAND_LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BrandDesignAsset =>
        Boolean(item && typeof item.id === 'string' && typeof item.svg === 'string')
    );
  } catch {
    return [];
  }
}

export function saveBrandAssets(assets: BrandDesignAsset[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(BRAND_LIBRARY_STORAGE_KEY, JSON.stringify(assets.slice(0, 60)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function upsertSavedBrandAsset(asset: BrandDesignAsset): BrandDesignAsset[] {
  const existing = loadSavedBrandAssets();
  const next = existing.filter((a) => a.id !== asset.id);
  next.unshift({ ...asset, svg: sanitizeSvgMarkup(asset.svg), updatedAt: new Date().toISOString() });
  saveBrandAssets(next);
  return next;
}

export function deleteSavedBrandAsset(assetId: string): BrandDesignAsset[] {
  const next = loadSavedBrandAssets().filter((a) => a.id !== assetId);
  saveBrandAssets(next);
  return next;
}

export function createBrandAssetFromSvg(
  name: string,
  svg: string,
  category: BrandDesignAsset['category'] = 'logo',
  layers?: unknown[]
): BrandDesignAsset {
  return {
    id: createNodeId('brand'),
    name: name.trim() || 'Untitled Brand Mark',
    category,
    svg: sanitizeSvgMarkup(svg),
    layersJson: layers ? JSON.stringify(layers) : undefined,
    updatedAt: new Date().toISOString(),
  };
}
