import type { KaalonProject, SiteTypographyConfig } from './types';

export type FontCategory =
  | 'Sans-Serif'
  | 'Serif'
  | 'Display'
  | 'Monospace'
  | 'Handwriting'
  | 'System';

export type FontProvider = 'google' | 'fontshare' | 'bunny' | 'system' | 'custom';

export interface FontEntry {
  family: string;
  category: FontCategory;
  provider: FontProvider;
  weights: string[];
  cssValue: string;
  fontshareSlug?: string;
}

export const DEFAULT_SITE_TYPOGRAPHY: SiteTypographyConfig = {
  defaultFont: 'Inter',
  headingFont: '',
  monoFont: 'JetBrains Mono',
  provider: 'google',
  customFontUrls: [],
};

const SYSTEM_KEYWORDS = new Set([
  'system-ui',
  '-apple-system',
  'blinkmacsystemfont',
  'segoe ui',
  'sans-serif',
  'serif',
  'monospace',
  'cursive',
  'fantasy',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'inherit',
  'initial',
  'unset',
  'system ui',
  'system serif',
  'system mono',
  'georgia',
  'times new roman',
  'menlo',
  'monaco',
  'consolas',
  'sfmono-regular',
  'helvetica',
  'helvetica neue',
  'arial',
]);

function fallbackForCategory(cat: FontCategory): string {
  switch (cat) {
    case 'Serif':
      return 'Georgia, serif';
    case 'Monospace':
      return 'ui-monospace, SFMono-Regular, Menlo, monospace';
    case 'Handwriting':
      return 'cursive';
    default:
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  }
}

function g(family: string, category: FontCategory, weights = ['400', '500', '600', '700']): FontEntry {
  return {
    family,
    category,
    provider: 'google',
    weights,
    cssValue: `"${family}", ${fallbackForCategory(category)}`,
  };
}

function fs(
  family: string,
  slug: string,
  category: FontCategory,
  weights = ['400', '500', '600', '700']
): FontEntry {
  return {
    family,
    category,
    provider: 'fontshare',
    fontshareSlug: slug,
    weights,
    cssValue: `"${family}", ${fallbackForCategory(category)}`,
  };
}

export const FONT_CATALOG: FontEntry[] = [
  // Curated Google Fonts & Open-Source Sans-Serif (52)
  g('Inter', 'Sans-Serif', ['300', '400', '500', '600', '700', '800']),
  g('Plus Jakarta Sans', 'Sans-Serif', ['400', '500', '600', '700', '800']),
  g('DM Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Manrope', 'Sans-Serif', ['400', '500', '600', '700', '800']),
  g('Space Grotesk', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Outfit', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Work Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Public Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('IBM Plex Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Source Sans 3', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Geist', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Figtree', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Onest', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Albert Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Urbanist', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Sora', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Bricolage Grotesque', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Archivo', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Barlow', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Roboto', 'Sans-Serif', ['300', '400', '500', '700']),
  g('Open Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Lato', 'Sans-Serif', ['400', '700']),
  g('Montserrat', 'Sans-Serif', ['400', '500', '600', '700', '800']),
  g('Poppins', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Raleway', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Nunito', 'Sans-Serif', ['400', '600', '700']),
  g('Rubik', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Quicksand', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Karla', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Mulish', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Jost', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Hind', 'Sans-Serif', ['400', '500', '600', '700']),
  g('PT Sans', 'Sans-Serif', ['400', '700']),
  g('Cabin', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Titillium Web', 'Sans-Serif', ['400', '600', '700']),
  g('Exo 2', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Chakra Petch', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Lexend', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Atkinson Hyperlegible', 'Sans-Serif', ['400', '700']),
  g('Epilogue', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Red Hat Display', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Red Hat Text', 'Sans-Serif', ['400', '500', '700']),
  g('Chivo', 'Sans-Serif', ['400', '600', '700']),
  g('Instrument Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Be Vietnam Pro', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Heebo', 'Sans-Serif', ['400', '500', '700']),
  g('Overpass', 'Sans-Serif', ['400', '600', '700']),
  g('Asap', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Commissioner', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Golos Text', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Schibsted Grotesk', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Hanken Grotesk', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Noto Sans', 'Sans-Serif', ['400', '500', '600', '700']),
  g('Noto Sans JP', 'Sans-Serif', ['400', '500', '700']),
  g('Noto Sans KR', 'Sans-Serif', ['400', '500', '700']),
  g('Noto Sans SC', 'Sans-Serif', ['400', '500', '700']),
  g('Noto Sans Arabic', 'Sans-Serif', ['400', '500', '700']),

  // Fontshare Open-Source Sans (6)
  fs('Satoshi', 'satoshi', 'Sans-Serif'),
  fs('General Sans', 'general-sans', 'Sans-Serif'),
  fs('Cabinet Grotesk', 'cabinet-grotesk', 'Sans-Serif'),
  fs('Switzer', 'switzer', 'Sans-Serif'),
  fs('Ranade', 'ranade', 'Sans-Serif'),
  fs('Supreme', 'supreme', 'Sans-Serif'),

  // Serif (32)
  g('Source Serif 4', 'Serif', ['400', '500', '600', '700']),
  g('Newsreader', 'Serif', ['400', '500', '600', '700']),
  g('Fraunces', 'Serif', ['400', '500', '600', '700']),
  g('Lora', 'Serif', ['400', '500', '600', '700']),
  g('Merriweather', 'Serif', ['400', '700']),
  g('Playfair Display', 'Serif', ['400', '500', '600', '700']),
  g('Cormorant Garamond', 'Serif', ['400', '500', '600', '700']),
  g('Libre Baskerville', 'Serif', ['400', '700']),
  g('Crimson Pro', 'Serif', ['400', '500', '600', '700']),
  g('Spectral', 'Serif', ['400', '500', '600', '700']),
  g('IBM Plex Serif', 'Serif', ['400', '500', '600', '700']),
  g('Roboto Serif', 'Serif', ['400', '500', '600', '700']),
  g('Bitter', 'Serif', ['400', '500', '600', '700']),
  g('EB Garamond', 'Serif', ['400', '500', '600', '700']),
  g('Vollkorn', 'Serif', ['400', '600', '700']),
  g('Cardo', 'Serif', ['400', '700']),
  g('Alegreya', 'Serif', ['400', '500', '700']),
  g('Arvo', 'Serif', ['400', '700']),
  g('Rokkitt', 'Serif', ['400', '500', '700']),
  g('Zilla Slab', 'Serif', ['400', '500', '600', '700']),
  g('Roboto Slab', 'Serif', ['400', '500', '600', '700']),
  g('PT Serif', 'Serif', ['400', '700']),
  g('Noto Serif', 'Serif', ['400', '600', '700']),
  g('Bodoni Moda', 'Serif', ['400', '500', '600', '700']),
  g('Literata', 'Serif', ['400', '500', '600', '700']),
  g('Piazzolla', 'Serif', ['400', '500', '700']),
  g('Petrona', 'Serif', ['400', '500', '600', '700']),
  g('Gelasio', 'Serif', ['400', '500', '700']),
  g('Domine', 'Serif', ['400', '500', '700']),
  g('Bree Serif', 'Serif', ['400']),
  fs('Boska', 'boska', 'Serif'),
  fs('Zodiak', 'zodiak', 'Serif'),

  // Display (26)
  g('Syne', 'Display', ['500', '600', '700', '800']),
  g('DM Serif Display', 'Display', ['400']),
  g('Young Serif', 'Display', ['400']),
  g('Bebas Neue', 'Display', ['400']),
  g('Oswald', 'Display', ['400', '500', '600', '700']),
  g('Anton', 'Display', ['400']),
  g('Archivo Black', 'Display', ['400']),
  g('Cinzel', 'Display', ['400', '500', '600', '700']),
  g('Abril Fatface', 'Display', ['400']),
  g('Orbitron', 'Display', ['400', '500', '700']),
  g('Unbounded', 'Display', ['400', '500', '600', '700']),
  g('Righteous', 'Display', ['400']),
  g('Alfa Slab One', 'Display', ['400']),
  g('Staatliches', 'Display', ['400']),
  g('Teko', 'Display', ['400', '500', '600', '700']),
  g('Russo One', 'Display', ['400']),
  g('Kanit', 'Display', ['400', '500', '600', '700']),
  g('Prompt', 'Display', ['400', '500', '600', '700']),
  g('Bungee', 'Display', ['400']),
  g('Comfortaa', 'Display', ['400', '500', '700']),
  g('Fredoka', 'Display', ['400', '500', '600', '700']),
  g('Fjalla One', 'Display', ['400']),
  g('Passion One', 'Display', ['400', '700']),
  g('Silkscreen', 'Display', ['400', '700']),
  g('Press Start 2P', 'Display', ['400']),
  fs('Clash Display', 'clash-display', 'Display'),

  // Monospace (20)
  g('JetBrains Mono', 'Monospace', ['400', '500', '600', '700']),
  g('Fira Code', 'Monospace', ['400', '500', '600', '700']),
  g('Geist Mono', 'Monospace', ['400', '500', '600', '700']),
  g('IBM Plex Mono', 'Monospace', ['400', '500', '600', '700']),
  g('Space Mono', 'Monospace', ['400', '700']),
  g('Source Code Pro', 'Monospace', ['400', '500', '600', '700']),
  g('Inconsolata', 'Monospace', ['400', '500', '700']),
  g('Roboto Mono', 'Monospace', ['400', '500', '700']),
  g('Anonymous Pro', 'Monospace', ['400', '700']),
  g('Cousine', 'Monospace', ['400', '700']),
  g('Overpass Mono', 'Monospace', ['400', '600', '700']),
  g('Share Tech Mono', 'Monospace', ['400']),
  g('Ubuntu Mono', 'Monospace', ['400', '700']),
  g('Victor Mono', 'Monospace', ['400', '500', '700']),
  g('Recursive', 'Monospace', ['400', '500', '700']),
  g('Red Hat Mono', 'Monospace', ['400', '500', '700']),
  g('Azeret Mono', 'Monospace', ['400', '500', '700']),
  g('DM Mono', 'Monospace', ['400', '500']),
  g('Martian Mono', 'Monospace', ['400', '500', '700']),
  g('Courier Prime', 'Monospace', ['400', '700']),

  // Handwriting & Script (16)
  g('Caveat', 'Handwriting', ['400', '500', '600', '700']),
  g('Dancing Script', 'Handwriting', ['400', '500', '600', '700']),
  g('Pacifico', 'Handwriting', ['400']),
  g('Permanent Marker', 'Handwriting', ['400']),
  g('Kalam', 'Handwriting', ['400', '700']),
  g('Patrick Hand', 'Handwriting', ['400']),
  g('Shadows Into Light', 'Handwriting', ['400']),
  g('Indie Flower', 'Handwriting', ['400']),
  g('Architects Daughter', 'Handwriting', ['400']),
  g('Satisfy', 'Handwriting', ['400']),
  g('Great Vibes', 'Handwriting', ['400']),
  g('Sacramento', 'Handwriting', ['400']),
  g('Amatic SC', 'Handwriting', ['400', '700']),
  g('Homemade Apple', 'Handwriting', ['400']),
  g('Marck Script', 'Handwriting', ['400']),
  g('Gloria Hallelujah', 'Handwriting', ['400']),

  // System Built-in Stacks (4)
  {
    family: 'System UI',
    category: 'System',
    provider: 'system',
    weights: ['400', '500', '600', '700'],
    cssValue: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  {
    family: 'System Serif',
    category: 'System',
    provider: 'system',
    weights: ['400', '700'],
    cssValue: 'Georgia, "Times New Roman", serif',
  },
  {
    family: 'System Mono',
    category: 'System',
    provider: 'system',
    weights: ['400', '700'],
    cssValue: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  {
    family: 'Helvetica / Arial',
    category: 'System',
    provider: 'system',
    weights: ['400', '700'],
    cssValue: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  },
];

const CATALOG_BY_LOWER = new Map(FONT_CATALOG.map((e) => [e.family.toLowerCase(), e]));

export function sanitizeFontFamilyName(raw: string): string {
  return raw
    .replace(/[;{}<>'"`\n\r\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

export function extractPrimaryFontName(cssFontFamily: string): string {
  const first = cssFontFamily.split(',')[0] ?? '';
  return sanitizeFontFamilyName(first);
}

export function resolveFontCssValue(familyOrStack: string): string {
  const cleanRaw = familyOrStack.replace(/[;{}<>`\n\r\\]/g, '').trim();
  if (!cleanRaw) return FONT_CATALOG[0].cssValue;
  const first = extractPrimaryFontName(cleanRaw);
  const match = CATALOG_BY_LOWER.get(first.toLowerCase());
  if (match) return match.cssValue;
  if (cleanRaw.includes(',')) return cleanRaw;
  if (SYSTEM_KEYWORDS.has(first.toLowerCase())) return first;
  return `"${first}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
}

export function sanitizeFontStylesheetUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:') return u.toString();
  } catch {
    return null;
  }
  return null;
}

export function collectProjectFontFamilies(project: KaalonProject): string[] {
  const found = new Set<string>();
  const addStack = (val?: string) => {
    if (!val || !val.trim()) return;
    const primary = extractPrimaryFontName(val);
    if (!primary || SYSTEM_KEYWORDS.has(primary.toLowerCase())) return;
    const match = CATALOG_BY_LOWER.get(primary.toLowerCase());
    if (match?.provider === 'system') return;
    found.add(match ? match.family : primary);
  };

  const typo = project.typography;
  if (typo?.defaultFont) addStack(typo.defaultFont);
  if (typo?.headingFont) addStack(typo.headingFont);
  if (typo?.monoFont) addStack(typo.monoFont);

  const walkNode = (node: KaalonProject['pages'][number]['root']) => {
    addStack(node.styles.desktop?.['font-family']);
    addStack(node.styles.tablet?.['font-family']);
    addStack(node.styles.mobile?.['font-family']);
    for (const child of node.children) walkNode(child);
  };
  for (const page of project.pages) {
    walkNode(page.root);
  }

  return [...found];
}

export function buildFontStylesheetUrls(project: KaalonProject): string[] {
  const families = collectProjectFontFamilies(project);
  const googleFamilies: FontEntry[] = [];
  const fontshareSlugs: string[] = [];

  for (const fam of families) {
    const entry = CATALOG_BY_LOWER.get(fam.toLowerCase());
    if (entry?.provider === 'system') continue;
    if (entry?.provider === 'fontshare' && entry.fontshareSlug) {
      fontshareSlugs.push(entry.fontshareSlug);
      continue;
    }
    googleFamilies.push(
      entry ?? {
        family: fam,
        category: 'Sans-Serif',
        provider: 'google',
        weights: ['400', '500', '600', '700'],
        cssValue: `"${fam}", system-ui, sans-serif`,
      }
    );
  }

  const urls: string[] = [];
  if (googleFamilies.length > 0) {
    const host =
      project.typography?.provider === 'bunny'
        ? 'https://fonts.bunny.net/css2'
        : 'https://fonts.googleapis.com/css2';
    const params = googleFamilies
      .map((f) => {
        const w = f.weights.length > 0 ? `:wght@${f.weights.join(';')}` : '';
        return `family=${encodeURIComponent(f.family).replace(/%20/g, '+')}${w}`;
      })
      .join('&');
    urls.push(`${host}?${params}&display=swap`);
  }

  if (fontshareSlugs.length > 0) {
    const parts = fontshareSlugs.map((s) => `f[]=${encodeURIComponent(s)}@400,500,600,700`).join('&');
    urls.push(`https://api.fontshare.com/v2/css?${parts}&display=swap`);
  }

  for (const rawCustom of project.typography?.customFontUrls ?? []) {
    const clean = sanitizeFontStylesheetUrl(rawCustom);
    if (clean && !urls.includes(clean)) urls.push(clean);
  }

  return urls;
}

export function compileTypographyCss(project: KaalonProject): string {
  const typo = project.typography;
  const bodyStack = typo?.defaultFont
    ? resolveFontCssValue(typo.defaultFont)
    : 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const rules: string[] = [
    `body {\n  margin: 0;\n  font-family: ${bodyStack};\n  line-height: 1.5;\n}`,
  ];
  if (typo?.headingFont?.trim()) {
    rules.push(`h1, h2, h3, h4, h5, h6 {\n  font-family: ${resolveFontCssValue(typo.headingFont)};\n}`);
  }
  if (typo?.monoFont?.trim()) {
    rules.push(`code, pre, kbd, samp {\n  font-family: ${resolveFontCssValue(typo.monoFont)};\n}`);
  }
  return rules.join('\n\n');
}
