import type { CustomColorPaletteEntry, KaalonPage, KaalonProject } from './types';

export interface PaletteTokens {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  accentInk: string;
  radius: string;
}

export interface ColorPaletteDefinition {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  summary: string;
  isCustom?: boolean;
  tokens: PaletteTokens;
}

const CUSTOM_PALETTES_KEY = 'kaalon.custom.palettes.v1';

export const COLOR_PALETTES: ColorPaletteDefinition[] = [
  {
    id: 'obsidian-mono',
    name: 'Obsidian Mono',
    mode: 'dark',
    summary: 'Architectural dark obsidian frame with crisp white typography and cobalt focus.',
    tokens: {
      bg: '#08080a',
      surface: '#0d0e12',
      surface2: '#14161d',
      ink: '#f3f4f6',
      muted: '#9ca3af',
      border: '#21232b',
      accent: '#2563eb',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'swiss-paper',
    name: 'Swiss Paper',
    mode: 'light',
    summary: 'Pure white gallery canvas with high-contrast charcoal ink and hairline borders.',
    tokens: {
      bg: '#ffffff',
      surface: '#f8fafc',
      surface2: '#f1f5f9',
      ink: '#0f172a',
      muted: '#475569',
      border: '#e2e8f0',
      accent: '#1d4ed8',
      accentInk: '#ffffff',
      radius: '6px',
    },
  },
  {
    id: 'editorial-print',
    name: 'Editorial Print',
    mode: 'light',
    summary: 'White publication layout paired with deep ink prose and forest green action buttons.',
    tokens: {
      bg: '#ffffff',
      surface: '#fafafa',
      surface2: '#f2f2f2',
      ink: '#242424',
      muted: '#595959',
      border: '#e5e7eb',
      accent: '#1a8917',
      accentInk: '#ffffff',
      radius: '999px',
    },
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    mode: 'dark',
    summary: 'Balanced slate-blue surfaces with legible cool-white labels and sky accents.',
    tokens: {
      bg: '#0b1120',
      surface: '#111827',
      surface2: '#1e293b',
      ink: '#f8fafc',
      muted: '#94a3b8',
      border: '#293548',
      accent: '#0284c7',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt',
    mode: 'dark',
    summary: 'Deep navy workspace for data dashboards and developer documentation.',
    tokens: {
      bg: '#060a14',
      surface: '#0c1324',
      surface2: '#152038',
      ink: '#f1f5f9',
      muted: '#94a3b8',
      border: '#23324d',
      accent: '#3b82f6',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'forest-archive',
    name: 'Forest Archive',
    mode: 'dark',
    summary: 'Dark pine studio surfaces matched with high-contrast emerald highlights.',
    tokens: {
      bg: '#070f0b',
      surface: '#0c1812',
      surface2: '#13261d',
      ink: '#ecfdf5',
      muted: '#9caea4',
      border: '#1f3b2c',
      accent: '#059669',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'warm-graphite',
    name: 'Warm Graphite',
    mode: 'dark',
    summary: 'Matte neutral charcoal workspace paired with bronze amber highlights.',
    tokens: {
      bg: '#0f0e0d',
      surface: '#171614',
      surface2: '#22201d',
      ink: '#fafaf9',
      muted: '#a8a29e',
      border: '#2e2b27',
      accent: '#b45309',
      accentInk: '#ffffff',
      radius: '6px',
    },
  },
  {
    id: 'copper-studio',
    name: 'Copper Studio',
    mode: 'light',
    summary: 'Crisp studio white canvas paired with burnt-copper primary actions.',
    tokens: {
      bg: '#ffffff',
      surface: '#fafafa',
      surface2: '#f4f4f5',
      ink: '#18181b',
      muted: '#52525b',
      border: '#e4e4e7',
      accent: '#c2410c',
      accentInk: '#ffffff',
      radius: '6px',
    },
  },
  {
    id: 'botanical-paper',
    name: 'Botanical Paper',
    mode: 'light',
    summary: 'Cool mineral white canvas with deep spruce ink and sage borders.',
    tokens: {
      bg: '#f9fbfa',
      surface: '#ffffff',
      surface2: '#edf4f0',
      ink: '#102119',
      muted: '#405a4d',
      border: '#d3e3da',
      accent: '#15803d',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'deep-navy',
    name: 'Deep Navy',
    mode: 'dark',
    summary: 'High-contrast maritime indigo dark canvas built for SaaS portals.',
    tokens: {
      bg: '#090d16',
      surface: '#101626',
      surface2: '#182138',
      ink: '#f8fafc',
      muted: '#9ca8c2',
      border: '#263352',
      accent: '#4f46e5',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'carbon-mint',
    name: 'Carbon Mint',
    mode: 'dark',
    summary: 'Technical carbon black paired with clean teal-mint interactive states.',
    tokens: {
      bg: '#090b0c',
      surface: '#111517',
      surface2: '#181e21',
      ink: '#f4f7f7',
      muted: '#93a1a3',
      border: '#232c2f',
      accent: '#0d9488',
      accentInk: '#ffffff',
      radius: '6px',
    },
  },
  {
    id: 'monochrome-grid',
    name: 'Monochrome Grid',
    mode: 'light',
    summary: 'Zero-hue architectural grid palette with sharp black buttons and 1px rules.',
    tokens: {
      bg: '#ffffff',
      surface: '#fafafa',
      surface2: '#f0f0f0',
      ink: '#111111',
      muted: '#525252',
      border: '#dcdcdc',
      accent: '#111111',
      accentInk: '#ffffff',
      radius: '2px',
    },
  },
  {
    id: 'sandstone-ink',
    name: 'Sandstone Ink',
    mode: 'light',
    summary: 'Muted limestone surface palette with espresso ink and rust accents.',
    tokens: {
      bg: '#fcfcfd',
      surface: '#f4f5f7',
      surface2: '#e9ecef',
      ink: '#1c1917',
      muted: '#57534e',
      border: '#d6d3d1',
      accent: '#9a3412',
      accentInk: '#ffffff',
      radius: '6px',
    },
  },
  {
    id: 'alpine-ice',
    name: 'Alpine Ice',
    mode: 'light',
    summary: 'Glacial blue-white palette designed for fintech, analytics, and cloud suites.',
    tokens: {
      bg: '#f8fafc',
      surface: '#ffffff',
      surface2: '#e2e8f0',
      ink: '#0f172a',
      muted: '#475569',
      border: '#cbd5e1',
      accent: '#0369a1',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'terracotta-clay',
    name: 'Terracotta Clay',
    mode: 'dark',
    summary: 'Deep basalt charcoal paired with burnt terracotta CTAs and warm gray copy.',
    tokens: {
      bg: '#100d0d',
      surface: '#191414',
      surface2: '#241d1d',
      ink: '#faf7f7',
      muted: '#b5a8a8',
      border: '#362b2b',
      accent: '#c2410c',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'cobalt-daylight',
    name: 'Cobalt Daylight',
    mode: 'light',
    summary: 'Clean daylight enterprise portal with accessible cobalt blue calls to action.',
    tokens: {
      bg: '#ffffff',
      surface: '#f8faff',
      surface2: '#eef2ff',
      ink: '#111827',
      muted: '#4b5563',
      border: '#dbe4f0',
      accent: '#1d4ed8',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'velvet-charcoal',
    name: 'Velvet Charcoal',
    mode: 'dark',
    summary: 'Smooth neutral charcoal dark mode with deep crimson accent highlights.',
    tokens: {
      bg: '#0c0b0e',
      surface: '#141218',
      surface2: '#1e1b24',
      ink: '#f5f3f7',
      muted: '#a6a0b0',
      border: '#2d2836',
      accent: '#be123c',
      accentInk: '#ffffff',
      radius: '8px',
    },
  },
  {
    id: 'titanium-silver',
    name: 'Titanium Silver',
    mode: 'dark',
    summary: 'Brushed gunmetal hardware palette with crisp white controls and steel rims.',
    tokens: {
      bg: '#0d0f12',
      surface: '#15181d',
      surface2: '#1f232a',
      ink: '#f8fafc',
      muted: '#9ca3af',
      border: '#2e343e',
      accent: '#e2e8f0',
      accentInk: '#0b0d12',
      radius: '6px',
    },
  },
];

export function loadStoredCustomPalettes(): ColorPaletteDefinition[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PALETTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is ColorPaletteDefinition =>
        Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.name === 'string' && p.tokens)
    );
  } catch {
    return [];
  }
}

export function saveStoredCustomPalette(palette: CustomColorPaletteEntry): void {
  try {
    const list = loadStoredCustomPalettes().filter((p) => p.id !== palette.id);
    list.push({ ...palette, isCustom: true });
    localStorage.setItem(CUSTOM_PALETTES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors in non-browser contexts
  }
}

export function deleteStoredCustomPalette(id: string): void {
  try {
    const list = loadStoredCustomPalettes().filter((p) => p.id !== id);
    localStorage.setItem(CUSTOM_PALETTES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export function getAllColorPalettes(project?: KaalonProject): ColorPaletteDefinition[] {
  const byId = new Map<string, ColorPaletteDefinition>();
  for (const p of COLOR_PALETTES) byId.set(p.id, p);
  for (const p of loadStoredCustomPalettes()) {
    byId.set(p.id, { ...p, isCustom: true });
  }
  for (const p of project?.colorTheme?.customPalettes ?? []) {
    byId.set(p.id, { ...p, isCustom: true });
  }
  return Array.from(byId.values());
}

export function getPaletteById(id?: string, project?: KaalonProject): ColorPaletteDefinition {
  const all = getAllColorPalettes(project);
  if (!id) return all[0];
  return all.find((p) => p.id === id) ?? all[0];
}

export function resolvePagePalette(project: KaalonProject, page?: KaalonPage): ColorPaletteDefinition {
  const theme = project.colorTheme;
  let chosenId = page?.paletteId?.trim();
  if (!chosenId && page && theme?.multiPageRules?.length) {
    const matchedRule = theme.multiPageRules.find((r) => r.pageIds.includes(page.id));
    if (matchedRule) chosenId = matchedRule.paletteId;
  }
  if (!chosenId) {
    chosenId = theme?.globalPaletteId?.trim() || 'obsidian-mono';
  }
  const base = getPaletteById(chosenId, project);
  const ov = theme?.customOverrides;
  if (!ov || Object.keys(ov).length === 0) return base;
  return {
    ...base,
    tokens: {
      bg: ov['--kaalon-bg'] || base.tokens.bg,
      surface: ov['--kaalon-surface'] || base.tokens.surface,
      surface2: ov['--kaalon-surface-2'] || base.tokens.surface2,
      ink: ov['--kaalon-ink'] || base.tokens.ink,
      muted: ov['--kaalon-muted'] || base.tokens.muted,
      border: ov['--kaalon-border'] || base.tokens.border,
      accent: ov['--kaalon-accent'] || base.tokens.accent,
      accentInk: ov['--kaalon-accent-ink'] || base.tokens.accentInk,
      radius: ov['--kaalon-radius'] || base.tokens.radius,
    },
  };
}

export function paletteToCssVars(palette: ColorPaletteDefinition): Record<string, string> {
  return {
    '--kaalon-bg': palette.tokens.bg,
    '--kaalon-surface': palette.tokens.surface,
    '--kaalon-surface-2': palette.tokens.surface2,
    '--kaalon-ink': palette.tokens.ink,
    '--kaalon-muted': palette.tokens.muted,
    '--kaalon-border': palette.tokens.border,
    '--kaalon-accent': palette.tokens.accent,
    '--kaalon-accent-ink': palette.tokens.accentInk,
    '--kaalon-radius': palette.tokens.radius,
  };
}

export function compilePaletteCss(palette: ColorPaletteDefinition, scopeSelector = ':root'): string {
  const vars = paletteToCssVars(palette);
  const decls = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${scopeSelector} {\n${decls}\n  color-scheme: ${palette.mode};\n}`;
}
