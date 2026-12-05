import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../../core/blocks';
import { applyAllSafeDiagnosticFixes, validateProject } from '../../core/diagnostics';
import { DEFAULT_SETTINGS, loadSettings, resetSettings, saveSettings } from '../../core/settings';
import { createEmptyProject } from '../../core/state';

function installMemoryStorage(): void {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => {
        store.clear();
      },
    },
  });
}

describe('Smart Diagnostics & First-Launch Onboarding Settings', () => {
  it('detects missing button type, empty href, unitless styles, unclosed CSS braces, and incomplete SEO with clean snippets and auto-fixes them', () => {
    const project = createEmptyProject('Smart Code Repair');
    const page = project.pages[0];
    page.title = '';
    page.seo = { ...(page.seo ?? {}), description: '' };

    const btn = createBlockNode('button')!;
    delete btn.attrs.type;

    const link = createBlockNode('link')!;
    link.attrs.href = '';

    const box = createBlockNode('container')!;
    box.styles.desktop.width = '360';
    box.customCode = {
      css: '.box { color: red;',
      js: 'if (true) { console.log("hi");',
    };

    page.root.children.push(btn, link, box);

    const diags = validateProject(project);
    expect(diags.find((d) => d.fixKind === 'add-button-type')?.codeSnippet).toContain('type="button"');
    expect(diags.find((d) => d.fixKind === 'fix-empty-href')?.codeSnippet).toContain('href="#"');
    expect(diags.find((d) => d.fixKind === 'fix-invalid-style-unit')?.codeSnippet).toContain('width: 360px');
    expect(diags.find((d) => d.fixKind === 'fix-custom-css-braces')?.severity).toBe('error');
    expect(diags.find((d) => d.fixKind === 'add-page-seo')?.codeSnippet).toContain('<meta name="description"');
    expect(diags.find((d) => d.id.includes('js-syntax'))?.severity).toBe('error');

    const fixedCount = applyAllSafeDiagnosticFixes(project);
    expect(fixedCount).toBeGreaterThanOrEqual(5);

    expect(btn.attrs.type).toBe('button');
    expect(link.attrs.href).toBe('#');
    expect(box.styles.desktop.width).toBe('360px');
    expect(box.customCode?.css).toContain('}');
    expect(page.title.trim().length).toBeGreaterThan(0);
    expect((page.seo?.description ?? '').trim().length).toBeGreaterThan(0);
  });

  it('persists first-launch onboarding preferences cleanly', () => {
    installMemoryStorage();
    resetSettings();
    const initial = loadSettings();
    expect(initial.onboardingCompleted).toBe(false);
    expect(initial.studioProfile).toBe(DEFAULT_SETTINGS.studioProfile);
    expect(initial.preferredDrawerSide).toBe('left');
    expect(initial.defaultSiteTheme).toBe('dark');

    const saved = saveSettings({
      onboardingCompleted: true,
      studioProfile: 'enterprise',
      preferredDrawerSide: 'right',
      defaultSiteTheme: 'auto',
      autoFixSafeDiagnostics: true,
    });

    expect(saved.onboardingCompleted).toBe(true);
    expect(loadSettings().studioProfile).toBe('enterprise');
    expect(loadSettings().preferredDrawerSide).toBe('right');
    expect(loadSettings().defaultSiteTheme).toBe('auto');
    expect(loadSettings().autoFixSafeDiagnostics).toBe(true);
    resetSettings();
  });
});
