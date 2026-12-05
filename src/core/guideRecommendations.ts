import { BLOCK_DEFINITIONS, SECTION_DEFINITIONS } from './blocks';
import type { CanvasNode, KaalonProject } from './types';

const ACTIVITY_KEY = 'kaalon.guide.activity.v1';
const MAX_TERMS = 16;
const MAX_USED = 24;

export interface GuideActivityState {
  searchTerms: string[];
  recentBlockIds: string[];
  recentCategories: string[];
}

export interface GuideRecommendation {
  id: string;
  kind: 'section' | 'element';
  label: string;
  category: string;
  reason: string;
}

function defaultActivity(): GuideActivityState {
  return {
    searchTerms: [],
    recentBlockIds: [],
    recentCategories: [],
  };
}

export function loadGuideActivity(): GuideActivityState {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return defaultActivity();
    const parsed = JSON.parse(raw) as Partial<GuideActivityState>;
    return {
      searchTerms: Array.isArray(parsed.searchTerms) ? parsed.searchTerms.slice(0, MAX_TERMS) : [],
      recentBlockIds: Array.isArray(parsed.recentBlockIds) ? parsed.recentBlockIds.slice(0, MAX_USED) : [],
      recentCategories: Array.isArray(parsed.recentCategories) ? parsed.recentCategories.slice(0, MAX_TERMS) : [],
    };
  } catch {
    return defaultActivity();
  }
}

export function recordGuideActivity(entry: {
  searchTerm?: string;
  blockId?: string;
  category?: string;
}): void {
  try {
    const cur = loadGuideActivity();
    if (entry.searchTerm) {
      const clean = entry.searchTerm.trim().toLowerCase();
      if (clean.length >= 2) {
        cur.searchTerms = [clean, ...cur.searchTerms.filter((t) => t !== clean)].slice(0, MAX_TERMS);
      }
    }
    if (entry.blockId) {
      const id = entry.blockId.trim();
      if (id) {
        cur.recentBlockIds = [id, ...cur.recentBlockIds.filter((x) => x !== id)].slice(0, MAX_USED);
      }
    }
    if (entry.category && entry.category !== 'All') {
      const cat = entry.category.trim();
      cur.recentCategories = [cat, ...cur.recentCategories.filter((c) => c !== cat)].slice(0, MAX_TERMS);
    }
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(cur));
  } catch {
    // Ignore storage quota or SSR absence
  }
}

function indexProjectTags(project: KaalonProject): Set<string> {
  const tags = new Set<string>();
  const walk = (n: CanvasNode) => {
    tags.add(n.tag.toLowerCase());
    for (const ch of n.children) walk(ch);
  };
  for (const p of project.pages) walk(p.root);
  return tags;
}

export function getRecommendedGuideBlocks(project: KaalonProject, limit = 8): GuideRecommendation[] {
  const act = loadGuideActivity();
  const projectTags = indexProjectTags(project);
  const scored = new Map<string, { item: GuideRecommendation; score: number }>();

  const pushScore = (
    id: string,
    kind: 'section' | 'element',
    label: string,
    category: string,
    delta: number,
    reason: string
  ) => {
    const existing = scored.get(id);
    if (existing) {
      existing.score += delta;
      return;
    }
    scored.set(id, {
      score: delta,
      item: { id, kind, label, category, reason },
    });
  };

  for (const sec of SECTION_DEFINITIONS) {
    const hay = `${sec.label} ${sec.summary} ${sec.category}`.toLowerCase();
    for (let i = 0; i < act.searchTerms.length; i += 1) {
      if (hay.includes(act.searchTerms[i])) {
        pushScore(sec.id, 'section', sec.label, sec.category, 14 - i, `Matches recent search "${act.searchTerms[i]}"`);
      }
    }
    if (act.recentCategories.includes(sec.category)) {
      pushScore(sec.id, 'section', sec.label, sec.category, 8, `Related to your ${sec.category} browsing`);
    }
    if (act.recentBlockIds.includes(sec.id)) {
      pushScore(sec.id, 'section', sec.label, sec.category, 6, 'Frequently inspected or placed section');
    }
  }

  for (const blk of BLOCK_DEFINITIONS) {
    const hay = `${blk.label} ${blk.tag} ${blk.category}`.toLowerCase();
    for (let i = 0; i < act.searchTerms.length; i += 1) {
      if (hay.includes(act.searchTerms[i])) {
        pushScore(blk.id, 'element', blk.label, blk.category, 13 - i, `Matches recent search "${act.searchTerms[i]}"`);
      }
    }
    if (act.recentCategories.includes(blk.category)) {
      pushScore(blk.id, 'element', blk.label, blk.category, 7, `Related to ${blk.category} elements`);
    }
    if (act.recentBlockIds.includes(blk.id)) {
      pushScore(blk.id, 'element', blk.label, blk.category, 6, 'Recently used in studio');
    }
    if (projectTags.has(blk.tag.toLowerCase())) {
      pushScore(blk.id, 'element', blk.label, blk.category, 3, `Active <${blk.tag}> pattern in your project`);
    }
  }

  if (scored.size < limit) {
    const starterPicks: { id: string; kind: 'section' | 'element'; reason: string }[] = [
      { id: 'hero-split', kind: 'section', reason: 'Foundation hero layout with responsive media column' },
      { id: 'nav-bar', kind: 'section', reason: 'Primary navigation bar with shared header sync' },
      { id: 'footer-cols', kind: 'section', reason: 'Structured multi-column site footer' },
      { id: 'button', kind: 'element', reason: 'Interactive CTA button with logic event triggers' },
      { id: 'form', kind: 'element', reason: 'Form container for REST, Supabase, or PHP delivery' },
      { id: 'hover-box', kind: 'element', reason: 'Hover-reveal interactive card container' },
      { id: 'image', kind: 'element', reason: 'Responsive image with automatic fallback handling' },
      { id: 'heading', kind: 'element', reason: 'Semantic heading (double-click directly on canvas to edit)' },
    ];
    for (const pick of starterPicks) {
      if (pick.kind === 'section') {
        const s = SECTION_DEFINITIONS.find((d) => d.id === pick.id);
        if (s) pushScore(s.id, 'section', s.label, s.category, 1, pick.reason);
      } else {
        const b = BLOCK_DEFINITIONS.find((d) => d.id === pick.id);
        if (b) pushScore(b.id, 'element', b.label, b.category, 1, pick.reason);
      }
    }
  }

  return Array.from(scored.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.item);
}
