import { detectBackendStack } from './backendAdapters';
import { createNodeId, VOID_TAGS } from './blocks';
import { compilePaletteCss, getPaletteById, resolvePagePalette } from './colorPalettes';
import { buildFontStylesheetUrls, compileTypographyCss } from './fonts';
import {
  compileCaddyfile,
  compileCookieConsentScript,
  compileDesignTokensCss,
  compileDomainCorsHeaders,
  compileDomainManifestJson,
  compileNginxDomainsConf,
  compilePageAccessRuntime,
  compilePageJsonLd,
  compileRedirectsFile,
  compileRobotsTxt,
  compileSiteContextMenuRuntime,
  compileSitemapXml,
  compileTdmRepJson,
  compileThirdPartyNoticesTxt,
  compileTrackingScript,
  compileUiChromeCss,
  compileUiChromeRuntimeJs,
  hashAccessPasscode,
} from './enterpriseSuite';
import {
  buildConnectorsFiles,
  KAALON_UI_CSS,
  KAALON_UI_JS,
  sanitizeCdnUrl,
} from './kaalonUiBundle';
import { compileLogicStacksToJs } from './logicCompiler';
import { loadSettings } from './settings';
import type {
  CanvasNode,
  KaalonManifest,
  KaalonPage,
  KaalonProject,
  ProjectDependencies,
  StyleMap,
} from './types';

export function sanitizeRelativePath(raw: string): string | null {
  if (!raw || raw.includes('\0')) return null;
  const normalized = raw.replace(/\\/g, '/').trim();
  if (!normalized || normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized)) {
    return null;
  }
  const parts = normalized.split('/').filter((p) => p.length > 0 && p !== '.');
  if (parts.length === 0) return null;
  if (parts.some((p) => p === '..')) return null;
  return parts.join('/');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCssBlock(selector: string, styles: StyleMap): string {
  const entries = Object.entries(styles).filter(([, v]) => v !== undefined && v.trim() !== '');
  if (entries.length === 0) return '';
  const body = entries.map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `${selector} {\n${body}\n}`;
}

const KEYFRAME_LIBRARY: Record<string, string> = {
  'kaalon-fade-in': `@keyframes kaalon-fade-in {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}`,
  'kaalon-fade-up': `@keyframes kaalon-fade-up {\n  from { opacity: 0; transform: translateY(22px); }\n  to { opacity: 1; transform: translateY(0); }\n}`,
  'kaalon-slide-up': `@keyframes kaalon-slide-up {\n  from { opacity: 0; transform: translateY(18px); }\n  to { opacity: 1; transform: translateY(0); }\n}`,
  'kaalon-slide-left': `@keyframes kaalon-slide-left {\n  from { opacity: 0; transform: translateX(20px); }\n  to { opacity: 1; transform: translateX(0); }\n}`,
  'kaalon-slide-right': `@keyframes kaalon-slide-right {\n  from { opacity: 0; transform: translateX(-20px); }\n  to { opacity: 1; transform: translateX(0); }\n}`,
  'kaalon-scale-in': `@keyframes kaalon-scale-in {\n  from { opacity: 0; transform: scale(0.95); }\n  to { opacity: 1; transform: scale(1); }\n}`,
  'kaalon-zoom-in': `@keyframes kaalon-zoom-in {\n  from { opacity: 0; transform: scale(0.86); }\n  to { opacity: 1; transform: scale(1); }\n}`,
  'kaalon-flip-in': `@keyframes kaalon-flip-in {\n  from { opacity: 0; transform: perspective(600px) rotateX(-16deg); }\n  to { opacity: 1; transform: perspective(600px) rotateX(0); }\n}`,
  'kaalon-float': `@keyframes kaalon-float {\n  0%, 100% { transform: translateY(0); }\n  50% { transform: translateY(-6px); }\n}`,
  'kaalon-bounce-soft': `@keyframes kaalon-bounce-soft {\n  0%, 100% { transform: translateY(0); }\n  45% { transform: translateY(-8px); }\n}`,
  'kaalon-pulse-soft': `@keyframes kaalon-pulse-soft {\n  0%, 100% { opacity: 1; }\n  50% { opacity: 0.72; }\n}`,
  'kaalon-shimmer-subtle': `@keyframes kaalon-shimmer-subtle {\n  0% { filter: brightness(1); }\n  50% { filter: brightness(1.12); }\n  100% { filter: brightness(1); }\n}`,
};

export const ANIMATION_PRESETS = Object.keys(KEYFRAME_LIBRARY);

function collectNodeCss(
  node: CanvasNode,
  desktopRules: string[],
  tabletRules: string[],
  mobileRules: string[],
  usedKeyframes: Set<string>,
  customCssParts: string[]
): void {
  const safeId = node.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const selector = `[data-kaalon-id="${safeId}"]`;

  const desktopStyles: StyleMap = { ...node.styles.desktop };
  if (node.motion) {
    if (node.motion.transition) {
      desktopStyles.transition = node.motion.transition;
    }
    if (node.motion.transform) {
      desktopStyles.transform = node.motion.transform;
    }
    if (node.motion.animation && node.motion.animation !== 'none') {
      const dur = node.motion.duration || '450ms';
      const easing = node.motion.easing || 'cubic-bezier(0.22, 1, 0.36, 1)';
      const delay = node.motion.delay || '0ms';
      const iter = node.motion.iteration || '1';
      desktopStyles.animation = `${node.motion.animation} ${dur} ${easing} ${delay} ${iter} both`;
      if (node.motion.animation in KEYFRAME_LIBRARY) {
        usedKeyframes.add(node.motion.animation);
      }
    }
  }

  const d = formatCssBlock(selector, desktopStyles);
  if (d) desktopRules.push(d);

  if (node.motion && (node.motion.hoverTransform || node.motion.hoverBg)) {
    const hoverStyles: StyleMap = {};
    if (node.motion.hoverTransform) hoverStyles.transform = node.motion.hoverTransform;
    if (node.motion.hoverBg) hoverStyles.background = node.motion.hoverBg;
    const h = formatCssBlock(`${selector}:hover`, hoverStyles);
    if (h) desktopRules.push(h);
  }

  if (node.styles.tablet) {
    const t = formatCssBlock(selector, node.styles.tablet);
    if (t) tabletRules.push(t);
  }
  if (node.styles.mobile) {
    const m = formatCssBlock(selector, node.styles.mobile);
    if (m) mobileRules.push(m);
  }

  if (node.customCode?.css?.trim()) {
    customCssParts.push(node.customCode.css.trim());
  }

  for (const child of node.children) {
    collectNodeCss(child, desktopRules, tabletRules, mobileRules, usedKeyframes, customCssParts);
  }
}

export function compileStylesheet(project: KaalonProject): string {
  const includeGuides = Boolean(project.manifest.includeCodeGuides);
  const globalPalette = resolvePagePalette(project);
  const darkPalette =
    globalPalette.mode === 'dark' ? globalPalette : getPaletteById('obsidian-mono', project);
  const lightPalette =
    globalPalette.mode === 'light' ? globalPalette : getPaletteById('swiss-paper', project);
  const defaultSiteMode = project.colorTheme?.defaultSiteTheme;
  const activeRootPalette =
    defaultSiteMode === 'light'
      ? lightPalette
      : defaultSiteMode === 'dark'
        ? darkPalette
        : globalPalette;
  const globalPaletteCss = compilePaletteCss(activeRootPalette, ':root');
  const siteThemeSwitchCss = [
    compilePaletteCss(darkPalette, ':root[data-kaalon-site-theme="dark"]'),
    compilePaletteCss(lightPalette, ':root[data-kaalon-site-theme="light"]'),
    `:root[data-kaalon-site-theme] body { background: var(--kaalon-bg); color: var(--kaalon-ink); transition: background-color 200ms ease, color 200ms ease; }`,
    `[data-kaalon-theme-toggle="true"] { cursor: pointer; }`,
  ].join('\n');
  const pagePaletteOverrides = project.pages
    .map((pg) => {
      const resolved = resolvePagePalette(project, pg);
      if (resolved.id === globalPalette.id) return '';
      return compilePaletteCss(resolved, `[data-kaalon-page-id="${pg.id.replace(/[^a-zA-Z0-9_-]/g, '')}"]`);
    })
    .filter(Boolean);
  const tokensCss = compileDesignTokensCss(project.designTokens);
  const desktopRules: string[] = [
    globalPaletteCss,
    siteThemeSwitchCss,
    ...pagePaletteOverrides,
    ...(tokensCss ? [tokensCss] : []),
    includeGuides
      ? `/* Base Reset: keeps padding and borders inside declared element widths */\n*, *::before, *::after {\n  box-sizing: border-box;\n}`
      : `*, *::before, *::after {\n  box-sizing: border-box;\n}`,
    compileTypographyCss(project),
    `* { scrollbar-width: thin; scrollbar-color: #2b2f3d #0b0c10; }\n*::-webkit-scrollbar { width: 8px; height: 8px; }\n*::-webkit-scrollbar-track { background: #0b0c10; }\n*::-webkit-scrollbar-thumb { background: #2b2f3d; border-radius: 999px; border: 2px solid #0b0c10; }\n*::-webkit-scrollbar-thumb:hover { background: #474e63; }`,
    `input[type="checkbox"], input[type="radio"] {\n  appearance: none;\n  width: 16px;\n  height: 16px;\n  margin: 0;\n  border: 1.5px solid #323642;\n  background: #14161d;\n  display: inline-grid;\n  place-content: center;\n  cursor: pointer;\n}\ninput[type="checkbox"] { border-radius: 4px; }\ninput[type="radio"] { border-radius: 999px; }\ninput[type="checkbox"]:checked { background: #3b82f6; border-color: #3b82f6; }\ninput[type="checkbox"]:checked::before {\n  content: "";\n  width: 9px;\n  height: 5px;\n  border-left: 2px solid #fff;\n  border-bottom: 2px solid #fff;\n  transform: translateY(-1px) rotate(-45deg);\n}\ninput[type="radio"]:checked { border-color: #3b82f6; }\ninput[type="radio"]:checked::before {\n  content: "";\n  width: 8px;\n  height: 8px;\n  border-radius: 999px;\n  background: #3b82f6;\n}`,
    `[data-kaalon-hover="lift"] { transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease, border-color 180ms ease; }\n[data-kaalon-hover="lift"]:hover { transform: translateY(-4px); box-shadow: 0 16px 32px rgba(0, 0, 0, 0.28); border-color: #3b82f6 !important; }\n[data-kaalon-hover="scale"] { transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease; }\n[data-kaalon-hover="scale"]:hover { transform: scale(1.025); box-shadow: 0 18px 34px rgba(0, 0, 0, 0.26); }\n[data-kaalon-hover="reveal"] { transition: border-color 180ms ease, background-color 180ms ease; }\n[data-kaalon-hover="reveal"] [data-hover-target] { opacity: 0; transition: opacity 180ms ease; }\n[data-kaalon-hover="reveal"]:hover [data-hover-target], [data-kaalon-hover="reveal"]:focus-within [data-hover-target] { opacity: 1; }\n[data-kaalon-hover="liquid-specular"] { transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease; }\n[data-kaalon-hover="liquid-specular"]:hover { transform: translateY(-2px) scale(1.015); box-shadow: inset 0 1px 0 rgba(255,255,255,0.42), 0 18px 36px rgba(0,0,0,0.34) !important; border-color: rgba(255,255,255,0.36) !important; }\n[data-kaalon-hover="rim-glow"] { transition: box-shadow 180ms ease, border-color 180ms ease; }\n[data-kaalon-hover="rim-glow"]:hover { box-shadow: 0 0 0 1px rgba(59,130,246,0.65), 0 12px 28px rgba(37,99,235,0.22) !important; border-color: #3b82f6 !important; }\n[data-kaalon-tooltip] { position: relative; }\n[data-kaalon-tooltip]::after { content: attr(data-kaalon-tooltip); position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%) translateY(4px); background: #0f172a; color: #f8fafc; font-size: 12px; padding: 5px 9px; border-radius: 5px; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 150ms ease, transform 150ms ease; z-index: 40; }\n[data-kaalon-tooltip]:hover::after, [data-kaalon-tooltip]:focus-visible::after { opacity: 1; transform: translateX(-50%) translateY(0); }`,
    `[data-kaalon-btn-variant="solid"] { background: #2563eb !important; color: #ffffff !important; border: none !important; }\n[data-kaalon-btn-variant="outline"] { background: transparent !important; color: #3b82f6 !important; border: 1.5px solid #3b82f6 !important; }\n[data-kaalon-btn-variant="ghost"] { background: rgba(59, 130, 246, 0.12) !important; color: #3b82f6 !important; border: 1px solid transparent !important; }\n[data-kaalon-btn-variant="pill"] { border-radius: 999px !important; }\n[data-kaalon-scrollbar="minimal"] { scrollbar-width: thin; }\n[data-kaalon-scrollbar="hidden"] { scrollbar-width: none; }\n[data-kaalon-scrollbar="hidden"]::-webkit-scrollbar { display: none; }`,
    `[data-kaalon-glass="subtle-frost"] { background: rgba(15, 23, 42, 0.42) !important; backdrop-filter: blur(10px) saturate(135%); -webkit-backdrop-filter: blur(10px) saturate(135%); border: 1px solid rgba(255, 255, 255, 0.14) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22); color: #f8fafc; }\n[data-kaalon-glass="smoked-liquid"] { background: rgba(11, 13, 18, 0.58) !important; backdrop-filter: blur(18px) saturate(165%); -webkit-backdrop-filter: blur(18px) saturate(165%); border: 1px solid rgba(255, 255, 255, 0.18) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 16px 36px rgba(0, 0, 0, 0.36); color: #ffffff; }\n[data-kaalon-glass="clear-specular"] { background: rgba(255, 255, 255, 0.12) !important; backdrop-filter: blur(14px) saturate(175%); -webkit-backdrop-filter: blur(14px) saturate(175%); border: 1px solid rgba(255, 255, 255, 0.3) !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 12px 28px rgba(0, 0, 0, 0.2); }\n[data-kaalon-glass="adaptive-pill"] { background: rgba(13, 14, 18, 0.64) !important; backdrop-filter: blur(16px) saturate(170%); -webkit-backdrop-filter: blur(16px) saturate(170%); border: 1px solid rgba(255, 255, 255, 0.22) !important; border-radius: 999px !important; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 10px 24px rgba(0, 0, 0, 0.28); color: #ffffff; }\n[data-kaalon-feather="fade-vertical"] { -webkit-mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent); mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent); }\n[data-kaalon-feather="fade-horizontal"] { -webkit-mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent); }\n[data-kaalon-feather="fade-radial"] { -webkit-mask-image: radial-gradient(ellipse at center, #000 58%, transparent 100%); mask-image: radial-gradient(ellipse at center, #000 58%, transparent 100%); }\n[data-kaalon-feather="vignette"] { box-shadow: inset 0 0 48px rgba(0, 0, 0, 0.65) !important; }\n@media (min-width: 1025px) { [data-kaalon-vis-desktop="hide"] { display: none !important; } }\n@media (min-width: 768px) and (max-width: 1024px) { [data-kaalon-vis-tablet="hide"] { display: none !important; } }\n@media (max-width: 767px) { [data-kaalon-vis-mobile="hide"] { display: none !important; } }`,
  ];
  const tabletRules: string[] = [];
  const mobileRules: string[] = [];
  const usedKeyframes = new Set<string>();
  const customCssParts: string[] = [];

  for (const page of project.pages) {
    collectNodeCss(page.root, desktopRules, tabletRules, mobileRules, usedKeyframes, customCssParts);
  }

  const sections: string[] = [desktopRules.join('\n\n')];
  if (usedKeyframes.size > 0) {
    const kf = Array.from(usedKeyframes)
      .map((name) => KEYFRAME_LIBRARY[name])
      .filter(Boolean)
      .join('\n\n');
    if (kf) {
      sections.push(
        (includeGuides ? `/* Keyframe Animations & Reduced-Motion Accessibility */\n` : '') + kf
      );
      sections.push(
        `@media (prefers-reduced-motion: reduce) {\n  [data-kaalon-id] {\n    animation: none !important;\n    transition: none !important;\n  }\n}`
      );
    }
  }
  if (tabletRules.length > 0) {
    const prefix = includeGuides ? `/* Tablet Responsive Overrides (<= 1024px) */\n` : '';
    sections.push(`${prefix}@media (max-width: 1024px) {\n${tabletRules.join('\n\n')}\n}`);
  }
  if (mobileRules.length > 0) {
    const prefix = includeGuides ? `/* Mobile Responsive Overrides (<= 640px) */\n` : '';
    sections.push(`${prefix}@media (max-width: 640px) {\n${mobileRules.join('\n\n')}\n}`);
  }
  if (customCssParts.length > 0) {
    const prefix = includeGuides ? `/* Node Custom CSS */\n` : '';
    sections.push(prefix + customCssParts.join('\n\n'));
  }
  if (project.customCss.trim()) {
    sections.push(project.customCss.trim());
  }
  const chromeCss = compileUiChromeCss(project.uiChrome);
  if (chromeCss) {
    sections.push(chromeCss);
  }
  const mobMenuCss = compileMobileHeaderMenuCss(project);
  if (mobMenuCss) {
    sections.push(mobMenuCss);
  }

  return sections.join('\n\n') + '\n';
}

function collectMobileMenuNodes(node: CanvasNode, out: CanvasNode[]): void {
  const mode = node.attrs['data-kaalon-mobile-menu'];
  if ((node.tag === 'header' || node.tag === 'nav') && mode && mode !== 'off') {
    out.push(node);
  }
  for (const child of node.children) collectMobileMenuNodes(child, out);
}

function compileMobileHeaderMenuCss(project: KaalonProject): string {
  const nodes: CanvasNode[] = [];
  for (const p of project.pages) collectMobileMenuNodes(p.root, nodes);
  if (nodes.length === 0) return '';

  const baseRules = [
    `.kaalon-mob-toggle { display: none; align-items: center; gap: 6px; padding: 7px 11px; border-radius: 6px; border: 1px solid rgba(148,163,184,0.35); background: transparent; color: inherit; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; margin-left: auto; }`,
    `.kaalon-mob-backdrop { position: fixed; inset: 0; z-index: 9998; background: rgba(4, 4, 6, 0.55); opacity: 0; pointer-events: none; transition: opacity 180ms ease; }`,
    `.kaalon-mob-backdrop[data-backdrop="blur"] { backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }`,
    `.kaalon-mob-backdrop[data-backdrop="none"] { background: transparent; }`,
    `.kaalon-mob-backdrop.is-open { opacity: 1; pointer-events: auto; }`,
    `.kaalon-mob-panel { position: fixed; z-index: 9999; display: flex; flex-direction: column; gap: 10px; padding: 18px; background: var(--kaalon-surface, #0a0b0f); color: var(--kaalon-ink, #f8fafc); border: 1px solid var(--kaalon-border, #202431); box-shadow: 0 20px 50px rgba(0,0,0,0.45); opacity: 0; pointer-events: none; transition: transform 200ms cubic-bezier(0.22,1,0.36,1), opacity 180ms ease; overflow-y: auto; }`,
    `.kaalon-mob-panel[data-mode="dropdown"] { top: 64px; left: 12px; right: 12px; border-radius: 10px; transform: translateY(-10px); max-height: 75vh; }`,
    `.kaalon-mob-panel[data-mode="drawer-left"] { top: 0; bottom: 0; left: 0; width: min(320px, 84vw); transform: translateX(-100%); }`,
    `.kaalon-mob-panel[data-mode="drawer-right"] { top: 0; bottom: 0; right: 0; width: min(320px, 84vw); transform: translateX(100%); }`,
    `.kaalon-mob-panel[data-mode="drawer-top"] { top: 0; left: 0; right: 0; max-height: 75vh; transform: translateY(-100%); }`,
    `.kaalon-mob-panel[data-mode="drawer-bottom"] { bottom: 0; left: 0; right: 0; max-height: 75vh; border-radius: 14px 14px 0 0; transform: translateY(100%); }`,
    `.kaalon-mob-panel[data-mode="fullscreen"] { inset: 0; transform: scale(0.98); }`,
    `.kaalon-mob-panel.is-open { opacity: 1; pointer-events: auto; transform: translate3d(0,0,0) scale(1); }`,
    `.kaalon-mob-panel-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid rgba(148,163,184,0.22); }`,
    `.kaalon-mob-close { padding: 5px 9px; border-radius: 6px; border: 1px solid rgba(148,163,184,0.3); background: transparent; color: inherit; cursor: pointer; font-size: 13px; }`,
    `.kaalon-mob-links { display: flex; flex-direction: column; gap: 6px; }`,
    `.kaalon-mob-links a { padding: 9px 10px; border-radius: 6px; color: inherit; text-decoration: none; font-weight: 500; }`,
    `.kaalon-mob-links a:hover { background: rgba(59,130,246,0.14); }`,
  ];

  const scopedRules: string[] = [];
  const seen = new Set<string>();
  for (const n of nodes) {
    const safeId = n.id.replace(/[^a-zA-Z0-9_-]/g, '');
    const bp = Math.max(360, Math.min(1280, Number(n.attrs['data-kaalon-mobile-bp']) || 768));
    const key = `${safeId}:${bp}`;
    if (seen.has(key)) continue;
    seen.add(key);
    scopedRules.push(
      `@media (max-width: ${bp}px) {\n  [data-kaalon-id="${safeId}"] nav, [data-kaalon-id="${safeId}"] .kaalon-nav-links { display: none !important; }\n  [data-kaalon-id="${safeId}"] .kaalon-mob-toggle { display: inline-flex; }\n}`
    );
  }
  baseRules.push(`@media (prefers-reduced-motion: reduce) { .kaalon-mob-panel, .kaalon-mob-backdrop { transition: none; } }`);
  return `/* Kaalon Customizable Mobile Header Menu */\n${baseRules.join('\n')}\n${scopedRules.join('\n')}`;
}

function compileMobileHeaderMenuJs(project: KaalonProject): string {
  const nodes: CanvasNode[] = [];
  for (const p of project.pages) collectMobileMenuNodes(p.root, nodes);
  if (nodes.length === 0) return '';

  return `/* Kaalon Mobile Header Menu Runtime */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-kaalon-mobile-menu]').forEach((hdr) => {
    const mode = hdr.getAttribute('data-kaalon-mobile-menu') || 'off';
    if (mode === 'off') return;
    const iconKind = hdr.getAttribute('data-kaalon-mobile-icon') || 'hamburger';
    const labelTxt = hdr.getAttribute('data-kaalon-mobile-label') || 'Menu';
    const bg = hdr.getAttribute('data-kaalon-mobile-bg') || '';
    const ink = hdr.getAttribute('data-kaalon-mobile-ink') || '';
    const backdropMode = hdr.getAttribute('data-kaalon-mobile-backdrop') || 'dim';
    const autoClose = hdr.getAttribute('data-kaalon-mobile-autoclose') !== 'false';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kaalon-mob-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', labelTxt);

    if (iconKind !== 'text') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 18 18');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.8');
      svg.setAttribute('stroke-linecap', 'round');
      const dList = iconKind === 'two-line'
        ? ['M2 6h14', 'M2 12h14']
        : iconKind === 'dots'
        ? ['M4 9h.01', 'M9 9h.01', 'M14 9h.01']
        : ['M2 4.5h14', 'M2 9h14', 'M2 13.5h14'];
      dList.forEach((d) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      });
      btn.appendChild(svg);
    }
    if (iconKind === 'text' || labelTxt) {
      const sp = document.createElement('span');
      sp.textContent = labelTxt;
      btn.appendChild(sp);
    }
    hdr.appendChild(btn);

    const bd = document.createElement('div');
    bd.className = 'kaalon-mob-backdrop';
    bd.setAttribute('data-backdrop', backdropMode);
    const panel = document.createElement('div');
    panel.className = 'kaalon-mob-panel';
    panel.setAttribute('data-mode', mode);
    panel.setAttribute('role', 'dialog');
    if (bg) panel.style.background = bg;
    if (ink) panel.style.color = ink;

    const head = document.createElement('div');
    head.className = 'kaalon-mob-panel-head';
    const title = document.createElement('strong');
    title.textContent = document.title || 'Navigation';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'kaalon-mob-close';
    closeBtn.textContent = 'Close';
    head.append(title, closeBtn);

    const linksWrap = document.createElement('div');
    linksWrap.className = 'kaalon-mob-links';
    hdr.querySelectorAll('a[href]').forEach((a) => {
      const clone = document.createElement('a');
      clone.href = a.getAttribute('href') || '#';
      clone.textContent = (a.textContent || clone.href).trim();
      if (autoClose) clone.addEventListener('click', () => setOpen(false));
      linksWrap.appendChild(clone);
    });
    panel.append(head, linksWrap);
    document.body.append(bd, panel);

    function setOpen(open) {
      btn.setAttribute('aria-expanded', String(open));
      bd.classList.toggle('is-open', open);
      panel.classList.toggle('is-open', open);
    }
    btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
    closeBtn.addEventListener('click', () => setOpen(false));
    bd.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  });
});`;
}

function collectCustomJs(node: CanvasNode, out: string[]): void {
  if (node.customCode?.js?.trim()) {
    out.push(`/* ${node.label || node.id} */\n${node.customCode.js.trim()}`);
  }
  for (const child of node.children) {
    collectCustomJs(child, out);
  }
}

function hasNodeWith3d(node: CanvasNode): boolean {
  if (node.attrs['data-kaalon-3d']) return true;
  return node.children.some(hasNodeWith3d);
}

function hasNodeAttr(node: CanvasNode, attr: string): boolean {
  if (node.attrs[attr] !== undefined) return true;
  return node.children.some((c) => hasNodeAttr(c, attr));
}

function hasNodeWithBinding(node: CanvasNode): boolean {
  if (node.binding?.endpoint?.trim()) return true;
  return node.children.some(hasNodeWithBinding);
}

function hasNodeWithVisibilityGates(node: CanvasNode): boolean {
  const v = node.visibility;
  if (
    v &&
    ((v.allowOs && v.allowOs.length > 0) ||
      (v.deviceType && v.deviceType !== 'all') ||
      v.phoneModel ||
      v.countriesAllow ||
      v.countriesBlock ||
      v.ipAllow ||
      v.languagesAllow ||
      v.currencyMatch ||
      v.walletRequired ||
      v.couponRequired)
  ) {
    return true;
  }
  return node.children.some(hasNodeWithVisibilityGates);
}

export function compileProjectScript(project: KaalonProject): string {
  const includeGuides = Boolean(project.manifest.includeCodeGuides);
  const parts: string[] = [];
  if (project.customJs.trim()) {
    parts.push(project.customJs.trim());
  }
  const logicJs = compileLogicStacksToJs(
    project.logicStacks ?? [],
    includeGuides,
    project.logicGroups ?? []
  );
  if (logicJs.trim()) {
    parts.push(logicJs.trim());
  }
  if (project.pages.some((p) => hasNodeWithBinding(p.root))) {
    parts.push(`/* Kaalon Element API, Database & Endpoint Connector Runtime */
document.addEventListener('DOMContentLoaded', () => {
  const getByPath = (obj, path) => {
    if (!path) return obj;
    return String(path).split('.').reduce((acc, k) => (acc && typeof acc === 'object' ? acc[k] : undefined), obj);
  };
  const applyVal = (el, val, bindTarget, bindAttr) => {
    if (val === undefined) return;
    if (bindTarget === 'list' && Array.isArray(val)) {
      el.textContent = '';
      for (const row of val) {
        const li = document.createElement('div');
        li.textContent = typeof row === 'object' && row ? JSON.stringify(row) : String(row);
        el.appendChild(li);
      }
      return;
    }
    const str = typeof val === 'string' ? val : JSON.stringify(val, null, 2);
    if (bindTarget === 'value' && 'value' in el) el.value = str;
    else if (bindTarget === 'src' && 'src' in el) el.src = str;
    else if (bindTarget === 'href' && 'href' in el) el.href = str;
    else if (bindTarget === 'attr' && bindAttr) el.setAttribute(bindAttr, str);
    else el.textContent = str;
  };
  document.querySelectorAll('[data-kaalon-endpoint]').forEach((el) => {
    const ep = el.getAttribute('data-kaalon-endpoint') || '';
    if (!ep) return;
    const source = el.getAttribute('data-kaalon-source') || 'rest';
    const method = (el.getAttribute('data-kaalon-method') || 'GET').toUpperCase();
    const path = el.getAttribute('data-kaalon-path') || '';
    const bindTarget = el.getAttribute('data-kaalon-bind') || 'text';
    const bindAttr = el.getAttribute('data-kaalon-bind-attr') || '';
    const trigger = el.getAttribute('data-kaalon-trigger') || 'load';
    const intervalMs = Math.max(500, Number(el.getAttribute('data-kaalon-interval') || '10000') || 10000);
    const fallback = el.getAttribute('data-kaalon-fallback') || '';
    const loading = el.getAttribute('data-kaalon-loading') || '';
    const bodyTpl = el.getAttribute('data-kaalon-body') || '';
    const authHeader = el.getAttribute('data-kaalon-auth') || '';

    if (source === 'websocket' || ep.startsWith('ws://') || ep.startsWith('wss://')) {
      try {
        const ws = new WebSocket(ep);
        ws.onmessage = (ev) => {
          let payload = ev.data;
          try { payload = JSON.parse(ev.data); } catch {}
          applyVal(el, getByPath(payload, path), bindTarget, bindAttr);
        };
      } catch {}
      return;
    }

    const run = async (ev) => {
      if (trigger === 'submit' && ev?.preventDefault) ev.preventDefault();
      if (loading && bindTarget === 'text') el.textContent = loading;
      try {
        const headers = { Accept: 'application/json' };
        if (authHeader) headers.Authorization = authHeader;
        const init = { method, headers };
        if (trigger === 'submit' && el.tagName === 'FORM') {
          headers['Content-Type'] = 'application/json';
          init.method = method === 'GET' ? 'POST' : method;
          init.body = JSON.stringify(Object.fromEntries(new FormData(el).entries()));
        } else if (method !== 'GET' && method !== 'HEAD') {
          headers['Content-Type'] = 'application/json';
          init.body = bodyTpl || (source === 'graphql' ? JSON.stringify({ query: '{ __typename }' }) : '{}');
        }
        const res = await fetch(ep, init);
        const text = await res.text();
        let data = text;
        try { data = JSON.parse(text); } catch {}
        applyVal(el, getByPath(data, path), bindTarget, bindAttr);
      } catch {
        if (fallback) applyVal(el, fallback, bindTarget, bindAttr);
      }
    };

    if (trigger === 'click') el.addEventListener('click', run);
    else if (trigger === 'submit') el.addEventListener('submit', run);
    else if (trigger === 'interval') { void run(); setInterval(run, intervalMs); }
    else void run();
  });
});`);
  }
  if (project.pages.some((p) => hasNodeAttr(p.root, 'data-kaalon-scroll-progress') || hasNodeAttr(p.root, 'data-kaalon-share-trigger') || hasNodeAttr(p.root, 'data-kaalon-back-to-top'))) {
    parts.push(`/* Kaalon Scroll Progress & Interactive Fallback Runtime */
document.addEventListener('DOMContentLoaded', () => {
  try {
    const bars = Array.from(document.querySelectorAll('[data-kaalon-scroll-progress]'));
    if (bars.length > 0) {
      const updateScroll = () => {
        const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.max(0, Math.min(100, (window.scrollY / maxY) * 100));
        document.documentElement.style.setProperty('--kaalon-scroll-pct', pct.toFixed(1) + '%');
        for (const bar of bars) bar.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', () => requestAnimationFrame(updateScroll), { passive: true });
      updateScroll();
    }
    document.querySelectorAll('[data-kaalon-share-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = window.location.href;
        if (navigator.share) { navigator.share({ title: document.title, url }).catch(() => navigator.clipboard?.writeText(url)); }
        else { navigator.clipboard?.writeText(url).catch(() => {}); }
      });
    });
    document.querySelectorAll('[data-kaalon-back-to-top]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    });
  } catch {}
});`);
  }
  if (project.pages.some((p) => hasNodeWith3d(p.root))) {
    parts.push(`/* Kaalon 3D Scroll & Smooth Anchor Engine */
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nodes3d = Array.from(document.querySelectorAll('[data-kaalon-3d]'));
  if (!reduceMotion && nodes3d.length > 0) {
    const update3d = () => {
      const vh = window.innerHeight || 800;
      for (const el of nodes3d) {
        const r = el.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, ((r.top + r.height * 0.5) - vh * 0.5) / vh));
        const mode = el.getAttribute('data-kaalon-3d');
        if (mode === 'tilt') {
          el.style.transform = 'perspective(1100px) rotateX(' + (-p * 5).toFixed(2) + 'deg) rotateY(' + (p * 3).toFixed(2) + 'deg)';
        } else if (mode === 'depth') {
          el.style.transform = 'perspective(1100px) translate3d(0,' + (p * -18).toFixed(1) + 'px,0)';
        } else {
          el.style.transform = 'translateY(' + (Math.abs(p) * 14).toFixed(1) + 'px)';
        }
      }
    };
    window.addEventListener('scroll', () => requestAnimationFrame(update3d), { passive: true });
    update3d();
  }
  document.addEventListener('click', (ev) => {
    const link = ev.target?.closest?.('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute('href');
    if (targetId && targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        ev.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  });
});`);
  }
  if (project.pages.some((p) => hasNodeWithVisibilityGates(p.root))) {
    parts.push(`/* Kaalon Device, OS, Geo, Language, Currency & Gate Visibility Runtime */
document.addEventListener('DOMContentLoaded', () => {
  try {
    const ua = navigator.userAgent || '';
    const os = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : /Win/i.test(ua) ? 'windows' : /Mac/i.test(ua) ? 'macos' : 'linux';
    const form = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'phone' : 'desktop';
    const lang = (navigator.language || 'en').toLowerCase();
    const curCountry = (document.documentElement.dataset.visitorCountry || localStorage.getItem('kaalon_country') || '').toUpperCase();
    const curIp = document.documentElement.dataset.visitorIp || localStorage.getItem('kaalon_ip') || '';
    const curCurrency = (document.documentElement.dataset.currency || localStorage.getItem('kaalon_currency') || 'USD').toUpperCase();
    const walletConnected = Boolean(localStorage.getItem('kaalon_wallet'));
    const activeCoupon = (localStorage.getItem('kaalon_coupon') || '').trim().toUpperCase();

    document.querySelectorAll('[data-kaalon-vis-os],[data-kaalon-vis-device],[data-kaalon-vis-model],[data-kaalon-vis-country-allow],[data-kaalon-vis-country-block],[data-kaalon-vis-ip],[data-kaalon-vis-lang],[data-kaalon-vis-currency],[data-kaalon-vis-wallet],[data-kaalon-vis-coupon]').forEach((el) => {
      let show = true;
      const allowOs = el.getAttribute('data-kaalon-vis-os');
      if (allowOs && !allowOs.split(',').map((s) => s.trim().toLowerCase()).includes(os)) show = false;
      const dev = el.getAttribute('data-kaalon-vis-device');
      if (dev && dev !== 'all' && dev !== form) show = false;
      const mdl = el.getAttribute('data-kaalon-vis-model');
      if (mdl && !ua.toLowerCase().includes(mdl.trim().toLowerCase())) show = false;
      const cAllow = el.getAttribute('data-kaalon-vis-country-allow');
      if (cAllow && curCountry && !cAllow.split(',').map((s) => s.trim().toUpperCase()).includes(curCountry)) show = false;
      const cBlock = el.getAttribute('data-kaalon-vis-country-block');
      if (cBlock && curCountry && cBlock.split(',').map((s) => s.trim().toUpperCase()).includes(curCountry)) show = false;
      const ipAllow = el.getAttribute('data-kaalon-vis-ip');
      if (ipAllow && curIp && !ipAllow.split(',').map((s) => s.trim()).includes(curIp)) show = false;
      const lAllow = el.getAttribute('data-kaalon-vis-lang');
      if (lAllow && !lAllow.split(',').map((s) => s.trim().toLowerCase()).some((code) => lang.startsWith(code))) show = false;
      const curr = el.getAttribute('data-kaalon-vis-currency');
      if (curr && !curr.split(',').map((s) => s.trim().toUpperCase()).includes(curCurrency)) show = false;
      if (el.getAttribute('data-kaalon-vis-wallet') === 'true' && !walletConnected) show = false;
      const reqCoupon = el.getAttribute('data-kaalon-vis-coupon');
      if (reqCoupon && activeCoupon !== reqCoupon.trim().toUpperCase()) show = false;
      if (!show) el.style.display = 'none';
    });
  } catch {}
});`);
  }
  if (project.pages.some((p) => hasNodeAttr(p.root, 'data-kaalon-fallback-src'))) {
    parts.push(`/* Kaalon Image Error Fallback Handler */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('img[data-kaalon-fallback-src]').forEach((img) => {
    img.addEventListener('error', () => {
      const fb = img.getAttribute('data-kaalon-fallback-src');
      if (fb && img.getAttribute('src') !== fb) {
        img.setAttribute('src', fb);
      }
    }, { once: true });
  });
});`);
  }
  const mobMenuJs = compileMobileHeaderMenuJs(project);
  if (mobMenuJs) {
    parts.push(mobMenuJs);
  }
  if (project.collections && project.collections.length > 0) {
    const cmsMap: Record<string, Record<string, string>[]> = {};
    for (const col of project.collections) {
      cmsMap[col.slug] = col.items;
    }
    const serialized = JSON.stringify(cmsMap).replace(/<\/script/gi, '<\\/script');
    parts.push(`/* Kaalon Static CMS Collection Cache */\nwindow.__KAALON_CMS__ = Object.freeze(${serialized});`);
  }
  const accessRuntime = compilePageAccessRuntime(project);
  if (accessRuntime) parts.push(accessRuntime);
  const cookieRuntime = compileCookieConsentScript(project.cookiePolicy);
  if (cookieRuntime) parts.push(cookieRuntime);
  const trackingRuntime = compileTrackingScript(project.tracking, project.cookiePolicy);
  if (trackingRuntime) parts.push(trackingRuntime);
  const ctxRuntime = compileSiteContextMenuRuntime(project.siteContextMenu);
  if (ctxRuntime) parts.push(ctxRuntime);
  const chromeRuntime = compileUiChromeRuntimeJs(project.uiChrome);
  if (chromeRuntime) parts.push(chromeRuntime);
  const defaultThemeMode = project.colorTheme?.defaultSiteTheme ?? '';
  parts.push(
    `/* Kaalon Website Theme Switcher Runtime */\n(() => {\n  const STORAGE_KEY = 'kaalon_site_theme';\n  const defaultMode = ${JSON.stringify(defaultThemeMode)};\n  const resolveInitialTheme = () => {\n    try {\n      const saved = window.localStorage.getItem(STORAGE_KEY);\n      if (saved === 'light' || saved === 'dark') return saved;\n    } catch {}\n    if (defaultMode === 'light' || defaultMode === 'dark') return defaultMode;\n    if (defaultMode === 'auto' && window.matchMedia) {\n      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';\n    }\n    return document.documentElement.dataset.kaalonSiteTheme || 'dark';\n  };\n  const applySiteTheme = (mode) => {\n    const next = mode === 'light' ? 'light' : 'dark';\n    document.documentElement.dataset.kaalonSiteTheme = next;\n    document.documentElement.style.colorScheme = next;\n    document.querySelectorAll('[data-kaalon-theme-toggle="true"]').forEach((btn) => {\n      btn.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');\n      btn.setAttribute('data-theme-state', next);\n    });\n  };\n  applySiteTheme(resolveInitialTheme());\n  document.addEventListener('click', (ev) => {\n    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-kaalon-theme-toggle="true"]') : null;\n    if (!btn) return;\n    const cur = document.documentElement.dataset.kaalonSiteTheme === 'light' ? 'light' : 'dark';\n    const next = cur === 'light' ? 'dark' : 'light';\n    try { window.localStorage.setItem(STORAGE_KEY, next); } catch {}\n    applySiteTheme(next);\n  });\n})();`
  );
  if (project.domains?.primaryDomain?.trim() || (project.domains?.subdomains?.length ?? 0) > 0) {
    const serializedDomains = JSON.stringify({
      primaryDomain: project.domains?.primaryDomain || '',
      subdomains: (project.domains?.subdomains ?? []).map((s) => ({
        subdomain: s.subdomain,
        targetPath: s.targetPath,
        visibility: s.visibility,
      })),
    }).replace(/<\/script/gi, '<\\/script');
    parts.push(`/* Kaalon Domain & Subdomain Router Map */\nwindow.__KAALON_DOMAINS__ = Object.freeze(${serializedDomains});`);
  }
  for (const page of project.pages) {
    collectCustomJs(page.root, parts);
  }
  return parts.join('\n\n') + (parts.length > 0 ? '\n' : '');
}

function renderNodeHtml(node: CanvasNode, indent = 2, includeGuides = false, topLevel = false): string {
  const pad = ' '.repeat(indent);
  const tag = node.tag.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'div';
  const attrs: string[] = [`data-kaalon-id="${escapeHtml(node.id)}"`];

  for (const [k, v] of Object.entries(node.attrs)) {
    const cleanKey = k.replace(/[^a-zA-Z0-9_:-]/g, '');
    if (!cleanKey || cleanKey === 'data-kaalon-id') continue;
    if (v === '') {
      attrs.push(cleanKey);
    } else {
      attrs.push(`${cleanKey}="${escapeHtml(v)}"`);
    }
  }

  if (node.binding?.endpoint) {
    attrs.push(`data-kaalon-endpoint="${escapeHtml(node.binding.endpoint)}"`);
    if (node.binding.method) {
      attrs.push(`data-kaalon-method="${escapeHtml(node.binding.method)}"`);
    }
    if (node.binding.source) attrs.push(`data-kaalon-source="${escapeHtml(node.binding.source)}"`);
    if (node.binding.responsePath) attrs.push(`data-kaalon-path="${escapeHtml(node.binding.responsePath)}"`);
    if (node.binding.bindTarget) attrs.push(`data-kaalon-bind="${escapeHtml(node.binding.bindTarget)}"`);
    if (node.binding.bindAttr) attrs.push(`data-kaalon-bind-attr="${escapeHtml(node.binding.bindAttr)}"`);
    if (node.binding.trigger) attrs.push(`data-kaalon-trigger="${escapeHtml(node.binding.trigger)}"`);
    if (node.binding.intervalMs) attrs.push(`data-kaalon-interval="${node.binding.intervalMs}"`);
    if (node.binding.authHeader) attrs.push(`data-kaalon-auth="${escapeHtml(node.binding.authHeader)}"`);
    if (node.binding.bodyTemplate) attrs.push(`data-kaalon-body="${escapeHtml(node.binding.bodyTemplate)}"`);
    if (node.binding.fallbackText) attrs.push(`data-kaalon-fallback="${escapeHtml(node.binding.fallbackText)}"`);
    if (node.binding.loadingText) attrs.push(`data-kaalon-loading="${escapeHtml(node.binding.loadingText)}"`);
  }

  const v = node.visibility;
  if (v) {
    if (v.hideOnDesktop) attrs.push(`data-kaalon-vis-desktop="hide"`);
    if (v.hideOnTablet) attrs.push(`data-kaalon-vis-tablet="hide"`);
    if (v.hideOnMobile) attrs.push(`data-kaalon-vis-mobile="hide"`);
    if (v.allowOs && v.allowOs.length > 0) attrs.push(`data-kaalon-vis-os="${escapeHtml(v.allowOs.join(','))}"`);
    if (v.deviceType && v.deviceType !== 'all') attrs.push(`data-kaalon-vis-device="${escapeHtml(v.deviceType)}"`);
    if (v.phoneModel) attrs.push(`data-kaalon-vis-model="${escapeHtml(v.phoneModel)}"`);
    if (v.countriesAllow) attrs.push(`data-kaalon-vis-country-allow="${escapeHtml(v.countriesAllow)}"`);
    if (v.countriesBlock) attrs.push(`data-kaalon-vis-country-block="${escapeHtml(v.countriesBlock)}"`);
    if (v.ipAllow) attrs.push(`data-kaalon-vis-ip="${escapeHtml(v.ipAllow)}"`);
    if (v.languagesAllow) attrs.push(`data-kaalon-vis-lang="${escapeHtml(v.languagesAllow)}"`);
    if (v.currencyMatch) attrs.push(`data-kaalon-vis-currency="${escapeHtml(v.currencyMatch)}"`);
    if (v.walletRequired) attrs.push(`data-kaalon-vis-wallet="true"`);
    if (v.couponRequired) attrs.push(`data-kaalon-vis-coupon="${escapeHtml(v.couponRequired)}"`);
  }

  const attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
  const guideLine =
    includeGuides && topLevel
      ? `${pad}<!-- Section: ${escapeHtml(node.label || tag)} (<${tag}>) -->\n`
      : '';

  if (VOID_TAGS.has(tag)) {
    return `${guideLine}${pad}<${tag}${attrStr} />`;
  }

  if (node.customCode?.html !== undefined) {
    const indented = node.customCode.html
      .split('\n')
      .map((line) => `${' '.repeat(indent + 2)}${line}`)
      .join('\n');
    return `${guideLine}${pad}<${tag}${attrStr}>\n${indented}\n${pad}</${tag}>`;
  }

  if (node.children.length === 0) {
    const text = node.text ? escapeHtml(node.text) : '';
    return `${guideLine}${pad}<${tag}${attrStr}>${text}</${tag}>`;
  }

  const inner = node.children.map((c) => renderNodeHtml(c, indent + 2, includeGuides, false)).join('\n');
  const textPrefix = node.text ? `${' '.repeat(indent + 2)}${escapeHtml(node.text)}\n` : '';
  return `${guideLine}${pad}<${tag}${attrStr}>\n${textPrefix}${inner}\n${pad}</${tag}>`;
}

export function compileNodesHtml(nodes: CanvasNode[], indent = 0): string {
  return nodes.map((n) => renderNodeHtml(n, indent, false, indent === 0)).join('\n');
}

export function compilePageHtml(
  page: KaalonPage,
  inlineCss?: string,
  inlineJs?: string,
  includeGuides = false,
  hasFavicon = false,
  deps?: ProjectDependencies,
  projectForSeo?: KaalonProject
): string {
  const cleanPagePath = sanitizeRelativePath(page.filename) ?? 'index.html';
  const folderDepth = cleanPagePath.split('/').length - 1;
  const relPrefix = folderDepth > 0 ? '../'.repeat(folderDepth) : '';

  const bodyChildren = page.root.children
    .map((c) => renderNodeHtml(c, 4, includeGuides, true))
    .join('\n');

  const safeCdnCss = (deps?.cdnLinks ?? [])
    .filter((d) => d.type === 'css')
    .map((d) => sanitizeCdnUrl(d.url))
    .filter((u): u is string => Boolean(u))
    .map((u) => `    <link rel="stylesheet" href="${escapeHtml(u)}" />`)
    .join('\n');
  const safeCdnJs = (deps?.cdnLinks ?? [])
    .filter((d) => d.type === 'js')
    .map((d) => sanitizeCdnUrl(d.url))
    .filter((u): u is string => Boolean(u))
    .map((u) => `    <script src="${escapeHtml(u)}" defer></script>`)
    .join('\n');

  const kaalonUiCssLine =
    deps?.includeKaalonUi && inlineCss === undefined
      ? `    <link rel="stylesheet" href="${relPrefix}kaalon-ui.css" />\n`
      : '';
  const kaalonUiJsLine =
    deps?.includeKaalonUi && inlineJs === undefined
      ? `    <script src="${relPrefix}kaalon-ui.js" defer></script>\n`
      : '';

  const mergedInlineCss =
    inlineCss !== undefined
      ? (deps?.includeKaalonUi ? `${KAALON_UI_CSS}\n${inlineCss}` : inlineCss)
      : undefined;
  const mergedInlineJs =
    inlineJs !== undefined
      ? (deps?.includeKaalonUi ? `${KAALON_UI_JS}\n${inlineJs}` : inlineJs)
      : undefined;

  const fontUrls = projectForSeo ? buildFontStylesheetUrls(projectForSeo) : [];
  const hasGoogleFont = fontUrls.some((u) => u.includes('fonts.googleapis.com'));
  const fontLinks = [
    ...(hasGoogleFont
      ? [
          `    <link rel="preconnect" href="https://fonts.googleapis.com" />`,
          `    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
        ]
      : []),
    ...fontUrls.map((u) => `    <link rel="stylesheet" href="${escapeHtml(u)}" />`),
  ].join('\n');
  const fontBlock = fontLinks ? `\n${fontLinks}` : '';

  const styleBlock =
    (safeCdnCss ? `${safeCdnCss}\n` : '') +
    kaalonUiCssLine +
    (mergedInlineCss !== undefined
      ? `    <style>\n${mergedInlineCss}\n    </style>`
      : `    <link rel="stylesheet" href="${relPrefix}styles.css" />`);

  const scriptBlock =
    (safeCdnJs ? `${safeCdnJs}\n` : '') +
    kaalonUiJsLine +
    (mergedInlineJs !== undefined
      ? `    <script>\n${mergedInlineJs}\n    </script>`
      : `    <script src="${relPrefix}app.js" defer></script>`);

  const faviconBlock = hasFavicon
    ? `\n    <link rel="icon" type="image/svg+xml" href="${relPrefix}favicon.svg" />`
    : '';
  const cfg = loadSettings();
  const cspBlock = cfg.strictCspExport
    ? `\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com;" />`
    : '';
  const genBlock = cfg.includeGeneratorMeta
    ? `\n    <meta name="generator" content="${escapeHtml(cfg.studioBrandName || 'Kaalon')}" />`
    : '';
  const siteSeo = projectForSeo?.seo;
  const pageSeo = page.seo;
  const pageAccess = page.access;
  const seoMetaLines: string[] = [];
  const rawPageTitle = page.title || page.name;
  const siteTitle = siteSeo?.siteName?.trim() || projectForSeo?.manifest.name || '';
  const tpl = siteSeo?.titleTemplate?.trim();
  const resolvedTitle =
    tpl && tpl.includes('%page%')
      ? tpl.replace(/%page%/g, rawPageTitle).replace(/%site%/g, siteTitle)
      : rawPageTitle;

  const resolvedDesc = pageSeo?.description?.trim() || siteSeo?.defaultDescription?.trim() || '';
  if (resolvedDesc) {
    seoMetaLines.push(`<meta name="description" content="${escapeHtml(resolvedDesc)}" />`);
  }
  if (siteSeo?.themeColor?.trim()) {
    seoMetaLines.push(`<meta name="theme-color" content="${escapeHtml(siteSeo.themeColor.trim())}" />`);
  }
  if (siteSeo?.googleVerification?.trim()) {
    seoMetaLines.push(`<meta name="google-site-verification" content="${escapeHtml(siteSeo.googleVerification.trim())}" />`);
  }
  if (siteSeo?.bingVerification?.trim()) {
    seoMetaLines.push(`<meta name="msvalidate.01" content="${escapeHtml(siteSeo.bingVerification.trim())}" />`);
  }
  const prot = projectForSeo?.protection;
  if (prot?.copyrightHolder?.trim()) {
    const yr = prot.copyrightYear?.trim() || String(new Date().getFullYear());
    seoMetaLines.push(`<meta name="copyright" content="Copyright (c) ${escapeHtml(yr)} ${escapeHtml(prot.copyrightHolder.trim())}" />`);
  }
  const forceNoIndex = Boolean(pageSeo?.noIndex) || (pageAccess !== undefined && pageAccess.visibility !== 'public');
  const robotsDirectives: string[] = [];
  if (forceNoIndex) robotsDirectives.push('noindex', 'nofollow');
  if (prot?.blockAiTraining) robotsDirectives.push('noai', 'noimageai');
  if (robotsDirectives.length > 0) {
    seoMetaLines.push(`<meta name="robots" content="${robotsDirectives.join(', ')}" />`);
  }
  if (prot?.emitTdmRep) {
    seoMetaLines.push(`<meta name="tdm-reservation" content="1" />`);
  }
  if (prot?.antiScrapeMeta) {
    seoMetaLines.push(`<meta name="kaalon-license" content="${escapeHtml(prot.licenseType)}" />`);
  }
  const ogTitle = pageSeo?.ogTitle?.trim() || resolvedTitle;
  const ogDesc = pageSeo?.ogDescription?.trim() || resolvedDesc;
  const ogImage = pageSeo?.ogImage?.trim() || siteSeo?.defaultOgImage?.trim() || '';
  if (siteSeo?.baseUrl?.trim() || pageSeo?.canonicalPath?.trim()) {
    const base = (siteSeo?.baseUrl ?? '').trim().replace(/\/+$/, '');
    const pathPart = (pageSeo?.canonicalPath ?? '').trim()
      ? pageSeo!.canonicalPath!.trim().replace(/^\/+/, '')
      : page.filename === 'index.html'
      ? ''
      : page.filename;
    const canonicalHref = base ? (pathPart ? `${base}/${pathPart}` : `${base}/`) : `/${pathPart}`;
    seoMetaLines.push(`<link rel="canonical" href="${escapeHtml(canonicalHref)}" />`);
  }
  if (ogDesc || ogImage || pageSeo?.ogTitle || siteSeo?.baseUrl || siteTitle) {
    seoMetaLines.push(`<meta property="og:title" content="${escapeHtml(ogTitle)}" />`);
    seoMetaLines.push(`<meta property="og:type" content="website" />`);
    if (siteTitle) seoMetaLines.push(`<meta property="og:site_name" content="${escapeHtml(siteTitle)}" />`);
    if (siteSeo?.locale?.trim()) {
      seoMetaLines.push(`<meta property="og:locale" content="${escapeHtml(siteSeo.locale.trim())}" />`);
    }
    if (ogDesc) seoMetaLines.push(`<meta property="og:description" content="${escapeHtml(ogDesc)}" />`);
    if (ogImage) seoMetaLines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
    if (siteSeo?.twitterCard) {
      seoMetaLines.push(`<meta name="twitter:card" content="${escapeHtml(siteSeo.twitterCard)}" />`);
    }
    if (siteSeo?.twitterHandle?.trim()) {
      seoMetaLines.push(`<meta name="twitter:site" content="${escapeHtml(siteSeo.twitterHandle.trim())}" />`);
    }
  }
  if (projectForSeo && (pageSeo?.jsonLdType || pageSeo?.description || siteSeo?.baseUrl)) {
    seoMetaLines.push(`<script type="application/ld+json">${compilePageJsonLd(projectForSeo, page)}</script>`);
  }
  const seoBlock = seoMetaLines.length > 0 ? `\n    ${seoMetaLines.join('\n    ')}` : '';

  const accessAttrs: string[] = [];
  if (pageAccess && pageAccess.visibility !== 'public') {
    accessAttrs.push(`data-kaalon-visibility="${escapeHtml(pageAccess.visibility)}"`);
  }
  if (pageAccess?.expiresAt) {
    accessAttrs.push(`data-kaalon-expires="${escapeHtml(pageAccess.expiresAt)}"`);
  }
  if (pageAccess?.loginPath) {
    accessAttrs.push(`data-kaalon-login-path="${escapeHtml(pageAccess.loginPath)}"`);
  }
  if (pageAccess?.redirectOnDeny) {
    accessAttrs.push(`data-kaalon-redirect-deny="${escapeHtml(pageAccess.redirectOnDeny)}"`);
  }
  if (pageAccess?.allowedRoles?.length) {
    accessAttrs.push(`data-kaalon-roles="${escapeHtml(pageAccess.allowedRoles.join(','))}"`);
  }
  if (pageAccess?.visibility === 'passcode' && pageAccess.passcode) {
    accessAttrs.push(`data-kaalon-passcode-hash="${hashAccessPasscode(pageAccess.passcode)}"`);
  }
  const bodyAccessAttrStr = accessAttrs.length > 0 ? ` ${accessAttrs.join(' ')}` : '';

  const headGuide = includeGuides
    ? `    <!-- Document metadata, viewport scaling, and stylesheet link -->\n`
    : '';
  const bodyGuide = includeGuides
    ? `  <!-- Page Body: primary layout sections render sequentially below -->\n`
    : '';

  return `<!doctype html>
<html lang="en">
  <head>
${headGuide}    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />${cspBlock}${genBlock}${seoBlock}
    <title>${escapeHtml(resolvedTitle)}</title>${faviconBlock}${fontBlock}
${styleBlock}
  </head>
${bodyGuide}  <body data-kaalon-id="${escapeHtml(page.root.id)}" data-kaalon-page-id="${escapeHtml(page.id)}"${bodyAccessAttrStr}>
${bodyChildren}
${scriptBlock}
  </body>
</html>
`;
}

export function compileProjectToFiles(project: KaalonProject): Record<string, string> {
  const out: Record<string, string> = {};
  const includeGuides = Boolean(project.manifest.includeCodeGuides);
  const hasFavicon = Boolean(project.files['favicon.svg']);
  const deps = project.manifest.dependencies;

  for (const [rawPath, content] of Object.entries(project.files)) {
    const clean = sanitizeRelativePath(rawPath);
    if (clean) {
      out[clean] = content;
    }
  }

  for (const page of project.pages) {
    const cleanName = sanitizeRelativePath(page.filename) ?? 'index.html';
    out[cleanName] = compilePageHtml(page, undefined, undefined, includeGuides, hasFavicon, deps, project);
  }

  out['styles.css'] = compileStylesheet(project);
  out['app.js'] = compileProjectScript(project);

  for (const col of project.collections ?? []) {
    const cleanSlug =
      col.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '') || 'items';
    out[`data/${cleanSlug}.json`] = JSON.stringify(
      {
        id: col.id,
        name: col.name,
        slug: cleanSlug,
        fields: col.fields,
        sourceMode: col.sourceMode ?? 'static-mock',
        endpoint: col.endpoint,
        tableName: col.tableName,
        mockFallbackOnPreviewOnly: Boolean(col.mockFallbackOnPreviewOnly),
        items: col.items,
      },
      null,
      2
    ) + '\n';
  }

  if (project.seo?.baseUrl?.trim() || project.seo?.robotsMode || project.protection?.blockAiCrawlers) {
    if (project.seo?.baseUrl?.trim() || project.seo?.robotsMode) {
      out['sitemap.xml'] = compileSitemapXml(project);
    }
    out['robots.txt'] = compileRobotsTxt(project);
  }
  if (project.protection?.emitTdmRep) {
    out['.well-known/tdmrep.json'] = compileTdmRepJson(project);
  }
  if ((project.protection?.thirdPartyNotices?.length ?? 0) > 0 || project.protection?.copyrightHolder?.trim()) {
    out['THIRD_PARTY_NOTICES.txt'] = compileThirdPartyNoticesTxt(project);
  }

  const redirectLines = compileRedirectsFile(project);
  const customUrlRewrites = project.pages
    .filter((p) => p.access?.customUrl?.trim())
    .map((p) => {
      const slug = p.access!.customUrl!.trim().replace(/\s+/g, '');
      const cleanFrom = slug.startsWith('/') ? slug : `/${slug}`;
      const cleanTarget = `/${sanitizeRelativePath(p.filename) ?? 'index.html'}`;
      return `${cleanFrom} ${cleanTarget} 200`;
    })
    .join('\n');
  const combinedRedirects = [out['_redirects']?.trimEnd(), redirectLines.trimEnd(), customUrlRewrites]
    .filter(Boolean)
    .join('\n');
  if (combinedRedirects) {
    out['_redirects'] = `${combinedRedirects}\n`;
  }

  if (
    project.domains?.primaryDomain?.trim() ||
    (project.domains?.subdomains?.length ?? 0) > 0 ||
    (project.domains?.linkedDomains?.length ?? 0) > 0
  ) {
    out['domains.json'] = compileDomainManifestJson(project);
    out['nginx-domains.conf'] = compileNginxDomainsConf(project);
    out['Caddyfile'] = compileCaddyfile(project);
    out['_headers'] = compileDomainCorsHeaders(project);
  }

  if (deps?.includeKaalonUi) {
    out['kaalon-ui.css'] = KAALON_UI_CSS;
    out['kaalon-ui.js'] = KAALON_UI_JS;
  }

  const npmPkgs = deps?.npmPackages ?? [];
  if (npmPkgs.length > 0 || deps?.includeKaalonUi) {
    const depsMap: Record<string, string> = {};
    if (deps?.includeKaalonUi) depsMap['@kaalon/ui'] = '^0.8.0';
    for (const pkg of npmPkgs) {
      if (pkg.name.trim()) depsMap[pkg.name.trim()] = pkg.version.trim() || 'latest';
    }
    const slug = (project.manifest.name || 'kaalon-site')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || 'kaalon-site';
    out['package.json'] = JSON.stringify({
      name: slug,
      version: '1.0.0',
      private: true,
      type: 'module',
      dependencies: depsMap,
    }, null, 2) + '\n';
  }

  const connectors = deps?.connectors ?? [];
  if (connectors.length > 0) {
    const generated = buildConnectorsFiles(connectors);
    out['connectors.js'] = generated.connectorsJs;
    out['.env.example'] = generated.envExample;
  }

  out['.kaalon'] = JSON.stringify(project.manifest, null, 2) + '\n';

  return out;
}

function parseInlineStyle(raw: string | null): StyleMap {
  const map: StyleMap = {};
  if (!raw) return map;
  for (const decl of raw.split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (prop && val) {
      map[prop] = val;
    }
  }
  return map;
}

function parseCssById(cssText: string): Record<string, StyleMap> {
  const result: Record<string, StyleMap> = {};
  const ruleRegex = /\[data-kaalon-id="([^"]+)"\]\s*\{([^}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = ruleRegex.exec(cssText)) !== null) {
    const id = match[1];
    const styles = parseInlineStyle(match[2]);
    result[id] = { ...(result[id] ?? {}), ...styles };
  }
  return result;
}

function elementToCanvasNode(
  el: Element,
  cssById: Record<string, StyleMap>
): CanvasNode | null {
  const tag = el.tagName.toLowerCase();
  if (tag === 'script' || tag === 'style' || tag === 'meta' || tag === 'link') {
    return null;
  }

  const existingId = el.getAttribute('data-kaalon-id');
  const id = existingId || createNodeId(tag);
  const attrs: Record<string, string> = {};

  const bindingAttrNames = new Set([
    'style',
    'data-kaalon-id',
    'data-kaalon-endpoint',
    'data-kaalon-method',
    'data-kaalon-source',
    'data-kaalon-path',
    'data-kaalon-bind',
    'data-kaalon-bind-attr',
    'data-kaalon-trigger',
    'data-kaalon-interval',
    'data-kaalon-auth',
    'data-kaalon-body',
    'data-kaalon-fallback',
    'data-kaalon-loading',
  ]);

  for (const attr of Array.from(el.attributes)) {
    if (bindingAttrNames.has(attr.name)) {
      continue;
    }
    attrs[attr.name] = attr.value;
  }

  const endpoint = el.getAttribute('data-kaalon-endpoint');
  const methodRaw = el.getAttribute('data-kaalon-method');
  const allowedMethods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
  const binding = endpoint
    ? {
        endpoint,
        method: (methodRaw && allowedMethods.has(methodRaw.toUpperCase())
          ? methodRaw.toUpperCase()
          : 'GET') as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        source: (el.getAttribute('data-kaalon-source') || undefined) as NonNullable<CanvasNode['binding']>['source'],
        responsePath: el.getAttribute('data-kaalon-path') || undefined,
        bindTarget: (el.getAttribute('data-kaalon-bind') || undefined) as NonNullable<CanvasNode['binding']>['bindTarget'],
        bindAttr: el.getAttribute('data-kaalon-bind-attr') || undefined,
        trigger: (el.getAttribute('data-kaalon-trigger') || undefined) as NonNullable<CanvasNode['binding']>['trigger'],
        intervalMs: el.getAttribute('data-kaalon-interval')
          ? Number(el.getAttribute('data-kaalon-interval'))
          : undefined,
        authHeader: el.getAttribute('data-kaalon-auth') || undefined,
        bodyTemplate: el.getAttribute('data-kaalon-body') || undefined,
        fallbackText: el.getAttribute('data-kaalon-fallback') || undefined,
        loadingText: el.getAttribute('data-kaalon-loading') || undefined,
      }
    : undefined;

  const desktopStyles: StyleMap = {
    ...(cssById[id] ?? {}),
    ...parseInlineStyle(el.getAttribute('style')),
  };

  if (el.getAttribute('data-kaalon-custom-code') === 'true') {
    return {
      id,
      tag,
      label: 'Custom Code',
      attrs,
      customCode: {
        html: el.innerHTML.trim(),
        css: '',
        js: '',
      },
      styles: { desktop: desktopStyles },
      binding,
      children: [],
    };
  }

  const children: CanvasNode[] = [];
  let text = '';

  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 1) {
      const converted = elementToCanvasNode(child as Element, cssById);
      if (converted) children.push(converted);
    } else if (child.nodeType === 3) {
      const t = child.textContent?.trim();
      if (t) {
        text = text ? `${text} ${t}` : t;
      }
    }
  }

  return {
    id,
    tag,
    label: tag.toUpperCase(),
    text: text || undefined,
    attrs,
    styles: { desktop: desktopStyles },
    binding,
    children,
  };
}

export function parseHtmlToPage(
  html: string,
  filename: string,
  existingCss = ''
): KaalonPage {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const cssById = parseCssById(existingCss);

  const title = doc.title?.trim() || filename.replace(/\.html?$/i, '') || 'Page';
  const bodyEl = doc.body;
  const rootId = bodyEl?.getAttribute('data-kaalon-id') || createNodeId('body');

  const children: CanvasNode[] = [];
  if (bodyEl) {
    for (const child of Array.from(bodyEl.children)) {
      const node = elementToCanvasNode(child, cssById);
      if (node) children.push(node);
    }
  }

  const cleanFile = sanitizeRelativePath(filename) ?? 'index.html';
  const pageName = cleanFile.replace(/\.html?$/i, '');

  return {
    id: createNodeId('page'),
    name: pageName === 'index' ? 'Home' : pageName,
    filename: cleanFile,
    title,
    root: {
      id: rootId,
      tag: 'body',
      label: 'Body',
      attrs: {},
      styles: {
        desktop: {
          ...(cssById[rootId] ?? {}),
          'min-height': '100%',
          display: 'flex',
          'flex-direction': 'column',
        },
      },
      children,
    },
  };
}

export function importFilesToProject(
  rawFiles: Record<string, string>,
  fallbackName = 'Imported Site'
): KaalonProject {
  const cleanFiles: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawFiles)) {
    const clean = sanitizeRelativePath(k);
    if (clean) cleanFiles[clean] = v;
  }

  let manifest: KaalonManifest | null = null;
  if (cleanFiles['.kaalon']) {
    try {
      const parsed = JSON.parse(cleanFiles['.kaalon']) as Partial<KaalonManifest>;
      if (parsed && parsed.schemaVersion === 1 && typeof parsed.name === 'string') {
        manifest = {
          schemaVersion: 1,
          name: parsed.name,
          createdAt: parsed.createdAt ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          backend: parsed.backend ?? { kind: 'static' },
        };
      }
    } catch {
      manifest = null;
    }
  }

  const existingCss = cleanFiles['styles.css'] ?? '';
  const customJs = cleanFiles['app.js'] ?? '';

  const htmlEntries = Object.entries(cleanFiles)
    .filter(([p]) => /\.html?$/i.test(p))
    .sort(([a], [b]) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));

  const pages: KaalonPage[] = htmlEntries.map(([path, html]) =>
    parseHtmlToPage(html, path, existingCss)
  );

  if (pages.length === 0) {
    pages.push(parseHtmlToPage('<!doctype html><html><body></body></html>', 'index.html'));
  }

  const extraFiles: Record<string, string> = {};
  for (const [path, content] of Object.entries(cleanFiles)) {
    if (
      /\.html?$/i.test(path) ||
      path === 'styles.css' ||
      path === 'app.js' ||
      path === '.kaalon'
    ) {
      continue;
    }
    extraFiles[path] = content;
  }

  const detected = detectBackendStack(cleanFiles);
  const now = new Date().toISOString();

  return {
    manifest: manifest ?? {
      schemaVersion: 1,
      name: fallbackName,
      createdAt: now,
      updatedAt: now,
      backend: {
        kind: detected.kind,
        framework: detected.framework,
      },
    },
    pages,
    customCss: '',
    customJs,
    logicStacks: [],
    files: extraFiles,
  };
}
