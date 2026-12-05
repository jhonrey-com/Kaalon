import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import {
  buildFontStylesheetUrls,
  compileTypographyCss,
  DEFAULT_SITE_TYPOGRAPHY,
  FONT_CATALOG,
  resolveFontCssValue,
} from '../src/core/fonts';
import { compilePageHtml, compileStylesheet } from '../src/core/htmlCodec';
import { parseMediaCodeSnippet, resolveIconifySlugUrl, sanitizeSvgCode } from '../src/core/mediaTools';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Open-Source & Google Fonts Engine + Media/Icon Tools', () => {
  it('provides 150+ curated fonts across all categories without defaulting to Instrument Serif', () => {
    expect(FONT_CATALOG.length).toBeGreaterThanOrEqual(150);
    expect(DEFAULT_SITE_TYPOGRAPHY.defaultFont).not.toBe('Instrument Serif');
    const categories = new Set(FONT_CATALOG.map((f) => f.category));
    expect(categories.has('Sans-Serif')).toBe(true);
    expect(categories.has('Serif')).toBe(true);
    expect(categories.has('Display')).toBe(true);
    expect(categories.has('Monospace')).toBe(true);
    expect(categories.has('Handwriting')).toBe(true);
    expect(categories.has('System')).toBe(true);
  });

  it('compiles global default fonts, per-element Google Fonts overrides, Bunny mirror, and custom URLs cleanly', () => {
    const store = new KaalonStore(createEmptyProject('Typography Site'));
    store.setSiteTypography({
      defaultFont: 'Plus Jakarta Sans',
      headingFont: 'Fraunces',
      monoFont: 'Fira Code',
      provider: 'google',
      customFontUrls: [
        'https://cdn.example.org/custom-font.css',
        'javascript:alert(1)',
      ],
    });

    const heading = createBlockNode('heading')!;
    store.insertNode(heading);
    // Test arbitrary user-typed Google Font not required to be in static catalog
    store.updateNodeStyle(heading.id, 'desktop', 'font-family', resolveFontCssValue('Syne Mono'));

    const project = store.getState().project;
    expect(project.typography?.customFontUrls).toEqual(['https://cdn.example.org/custom-font.css']);

    const css = compileStylesheet(project);
    const typoCss = compileTypographyCss(project);
    expect(typoCss).toContain('"Plus Jakarta Sans"');
    expect(typoCss).toContain('"Fraunces"');
    expect(typoCss).toContain('"Fira Code"');
    expect(css).toContain('"Plus Jakarta Sans"');

    const fontUrls = buildFontStylesheetUrls(project);
    expect(fontUrls.some((u) => u.includes('fonts.googleapis.com/css2') && u.includes('Syne+Mono'))).toBe(true);
    expect(fontUrls.some((u) => u.includes('Georgia'))).toBe(false);
    expect(fontUrls).toContain('https://cdn.example.org/custom-font.css');

    const html = compilePageHtml(project.pages[0], undefined, undefined, false, false, undefined, project);
    expect(html).toContain('fonts.googleapis.com/css2');
    expect(html).toContain('Syne+Mono');

    // Bunny privacy CDN option
    store.setSiteTypography({ provider: 'bunny' });
    const bunnyUrls = buildFontStylesheetUrls(store.getState().project);
    expect(bunnyUrls.some((u) => u.startsWith('https://fonts.bunny.net/css2'))).toBe(true);
  });

  it('sanitizes pasted SVG markup and parses URLs, <img> tags, and Iconify slugs safely', () => {
    const dirtySvg =
      '<svg viewBox="0 0 24 24" onload="alert(1)"><script>alert(2)</script><path d="M0 0h24v24H0z"/><a href="javascript:evil()"><circle cx="12" cy="12" r="4"/></a></svg>';
    const cleanSvg = sanitizeSvgCode(dirtySvg);
    expect(cleanSvg).not.toBeNull();
    expect(cleanSvg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(cleanSvg).not.toContain('<script');
    expect(cleanSvg).not.toContain('onload=');
    expect(cleanSvg).not.toContain('javascript:');

    expect(parseMediaCodeSnippet('<img src="https://example.org/hero.webp" alt="Hero Banner" />')).toEqual({
      kind: 'img',
      src: 'https://example.org/hero.webp',
      alt: 'Hero Banner',
    });

    expect(resolveIconifySlugUrl('lucide:rocket', '#3b82f6')).toBe(
      'https://api.iconify.design/lucide/rocket.svg?color=%233b82f6'
    );
    expect(parseMediaCodeSnippet('tabler:bolt')?.kind).toBe('iconify');
    expect(parseMediaCodeSnippet('data:image/png;base64,AAAA')?.kind).toBe('url');
  });
});
