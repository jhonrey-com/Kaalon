import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import { applyDiagnosticFix, validateProject } from '../src/core/diagnostics';
import { compileSiteContextMenuRuntime } from '../src/core/enterpriseSuite';
import { getRecommendedGuideBlocks, recordGuideActivity } from '../src/core/guideRecommendations';
import { compileProjectToFiles } from '../src/core/htmlCodec';
import { applySingleSecurityFix, scanProjectSecurity } from '../src/core/securityScanner';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Kaalon v2.5.0 diagnostics autofix, visitor right-click, security review, templates & guide', () => {
  it('flags duplicate headers and removes duplicates cleanly with full Undo/Redo support', () => {
    const project = createEmptyProject('Dup Check');
    const store = new KaalonStore(project);
    const h1 = createBlockNode('header')!;
    const h2 = createBlockNode('header')!;
    store.insertNode(h1);
    store.insertNode(h2);

    const diags = validateProject(store.getState().project);
    const dupHeader = diags.find(
      (d) => d.fixKind === 'remove-duplicate-node' && d.title.includes('<header>')
    );
    expect(dupHeader).toBeDefined();

    store.applyProjectMutator((draft) => {
      applyDiagnosticFix(draft, dupHeader!);
    });
    expect(store.getActivePage().root.children.filter((n) => n.tag === 'header')).toHaveLength(1);

    expect(store.undo()).toBe(true);
    expect(store.getActivePage().root.children.filter((n) => n.tag === 'header')).toHaveLength(2);

    expect(store.redo()).toBe(true);
    expect(store.getActivePage().root.children.filter((n) => n.tag === 'header')).toHaveLength(1);
  });

  it('compiles published visitor custom right-click menus and restrictions safely without eval or innerHTML', () => {
    const js = compileSiteContextMenuRuntime({
      mode: 'custom',
      theme: 'dark',
      restrictImagesOnly: true,
      blockCopyPaste: true,
      blockTextSelection: true,
      blockDevToolsShortcuts: true,
      customNotice: 'Images protected.',
      items: [
        { id: 'c1', label: 'Copy Link', action: 'copy-url', dividerAfter: true },
        { id: 'c2', label: 'Contact', action: 'link', value: '/contact.html' },
      ],
    });
    expect(js).toContain('contextmenu');
    expect(js).toContain('Copy Link');
    expect(js).toContain('kaalon:context-action');
    expect(js).not.toContain('innerHTML');
    expect(js).not.toContain('eval(');
  });

  it('provides transparent security finding explanations and applies approved single fixes without touching other findings', () => {
    const project = createEmptyProject('Security Audit');
    const badLink = createBlockNode('link')!;
    badLink.attrs.href = 'http://external.example.org/docs';
    badLink.attrs.target = '_blank';
    project.pages[0].root.children.push(badLink);
    project.files['.env'] = 'SECRET_KEY=demo';

    const findings = scanProjectSecurity(project);
    const envFinding = findings.find((f) => f.fixTarget?.kind === 'remove-file');
    const noopenerFinding = findings.find((f) => f.fixTarget?.kind === 'add-noopener');

    expect(envFinding?.whyItMatters).toBeTruthy();
    expect(envFinding?.proposedFix).toContain('.env');
    expect(noopenerFinding?.proposedFix).toContain('rel="noopener noreferrer"');

    expect(applySingleSecurityFix(project, noopenerFinding!)).toBe(true);
    expect(badLink.attrs.rel).toBe('noopener noreferrer');
    // Unapproved findings remain untouched
    expect(project.files['.env']).toBe('SECRET_KEY=demo');
  });

  it('builds and compiles new Basic, Blog, Forum, Docs, and Portfolio templates cleanly', () => {
    for (const tplId of [
      'basic-starter',
      'chronicle-blog',
      'townhall-forum',
      'codex-docs',
      'monolith-portfolio',
    ]) {
      const meta = CERTIFIED_TEMPLATES.find((t) => t.id === tplId);
      expect(meta).toBeDefined();
      const built = meta!.build();
      const files = compileProjectToFiles(built);
      expect(files['index.html']).toBeTruthy();
      expect(files['styles.css']).toContain('data-kaalon-id');
    }
  });

  it('prioritizes personalized guide recommendations based on recorded searches and usage', () => {
    const project = createEmptyProject('Guide Test');
    recordGuideActivity({ searchTerm: 'accordion', category: 'Interactive' });
    const recs = getRecommendedGuideBlocks(project, 8);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.some((r) => r.id.includes('accordion') || r.category === 'Interactive')).toBe(true);
  });
});
