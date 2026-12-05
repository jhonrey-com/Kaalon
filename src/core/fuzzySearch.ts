export interface SearchableCatalogItem {
  id: string;
  label: string;
  category: string;
  summary: string;
  kind: 'section' | 'element';
  tags?: string[];
}

export interface FuzzySearchResult<T extends SearchableCatalogItem> {
  items: T[];
  correctedQuery: string | null;
}

const SYNONYM_MAP: Record<string, string> = {
  dashbord: 'dashboard',
  dashbaord: 'dashboard',
  anlytics: 'analytics',
  analitics: 'analytics',
  logn: 'login',
  lgoin: 'login',
  signin: 'login',
  sign: 'login',
  signup: 'account',
  register: 'account',
  regster: 'account',
  chekout: 'checkout',
  checkot: 'checkout',
  cart: 'checkout',
  ecom: 'store',
  shop: 'store',
  storefront: 'store',
  prcing: 'pricing',
  pricng: 'pricing',
  navbr: 'navigation',
  nav: 'navigation',
  sidebr: 'sidebar',
  sidbar: 'sidebar',
  hedr: 'header',
  footr: 'footer',
  btn: 'button',
  buton: 'button',
  tbl: 'table',
  tabls: 'table',
  frm: 'form',
  chat: 'prompt',
  llm: 'prompt',
  ai: 'prompt',
  byok: 'prompt',
  admin: 'control',
  setings: 'control',
  settings: 'control',
  users: 'member',
  roles: 'member',
  tem: 'team',
  herro: 'hero',
  shwcase: 'showcase',
  portf: 'gallery',
  srch: 'search',
  google: 'search',
};

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev, dp[j], dp[j - 1]) + 1;
      }
      prev = temp;
    }
  }
  return dp[n];
}

function buildVocab<T extends SearchableCatalogItem>(items: T[]): string[] {
  const words = new Set<string>();
  for (const item of items) {
    const text = `${item.id} ${item.label} ${item.category} ${item.summary} ${(item.tags ?? []).join(' ')}`.toLowerCase();
    for (const tok of text.split(/[^a-z0-9]+/)) {
      if (tok.length >= 3) words.add(tok);
    }
  }
  return Array.from(words);
}

function autocorrectToken(tok: string, vocab: string[]): string | null {
  if (SYNONYM_MAP[tok]) return SYNONYM_MAP[tok];
  if (tok.length < 4) return null;
  let bestWord: string | null = null;
  let bestDist = 3;
  for (const cand of vocab) {
    if (Math.abs(cand.length - tok.length) > 2) continue;
    const dist = levenshtein(tok, cand);
    if (dist > 0 && dist < bestDist && dist <= 2) {
      bestDist = dist;
      bestWord = cand;
    }
  }
  return bestWord;
}

function scoreItem(item: SearchableCatalogItem, tokens: string[]): number {
  const label = item.label.toLowerCase();
  const hay = `${item.id} ${label} ${item.category} ${item.summary} ${(item.tags ?? []).join(' ')}`.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (label === t) score += 120;
    else if (label.startsWith(t)) score += 80;
    else if (label.includes(t)) score += 50;
    else if (hay.includes(t)) score += 25;
    else return 0;
  }
  return score;
}

export function searchCatalog<T extends SearchableCatalogItem>(
  catalog: T[],
  rawQuery: string,
  categoryFilter = 'All'
): FuzzySearchResult<T> {
  const scoped =
    categoryFilter === 'All'
      ? catalog
      : categoryFilter === 'Elements'
        ? catalog.filter((i) => i.kind === 'element')
        : catalog.filter((i) => i.category === categoryFilter);

  const q = rawQuery.trim().toLowerCase();
  if (!q) return { items: scoped, correctedQuery: null };

  const tokens = q.split(/\s+/).filter(Boolean);
  const directHits = scoped
    .map((item) => ({ item, score: scoreItem(item, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  if (directHits.length > 0) {
    return { items: directHits, correctedQuery: null };
  }

  // Fuzzy autocorrect fallback across synonym dictionary + catalog vocabulary
  const vocab = buildVocab(scoped);
  let changed = false;
  const correctedTokens = tokens.map((t) => {
    const fixed = autocorrectToken(t, vocab);
    if (fixed && fixed !== t) {
      changed = true;
      return fixed;
    }
    return t;
  });

  if (!changed) {
    return { items: [], correctedQuery: null };
  }

  const correctedHits = scoped
    .map((item) => ({ item, score: scoreItem(item, correctedTokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  return {
    items: correctedHits,
    correctedQuery: correctedHits.length > 0 ? correctedTokens.join(' ') : null,
  };
}
