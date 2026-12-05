import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import { applyAllSafeDiagnosticFixes, applyDiagnosticFix, validateProject } from '../src/core/diagnostics';
import { createKaalonLandingProject } from '../src/core/kaalonLandingProject';
import { createEmptyProject } from '../src/core/state';

describe('project diagnostics', () => {
  it('flags disconnected triggers, missing targets, and empty sections/images cleanly', () => {
    const project = createEmptyProject('Diagnostics Test');
    const sec = createBlockNode('section')!;
    const img = createBlockNode('image')!;
    img.attrs.src = '';
    img.attrs.alt = '';
    project.pages[0].root.children.push(sec, img);

    project.logicStacks.push({
      id: 'st1',
      name: 'Click Missing',
      event: { id: 'ev1', kind: 'event-click', params: { targetId: '' } },
      blocks: [
        { id: 'b1', kind: 'action-call-fn', params: { fnName: 'DoesNotExist' } },
      ],
    });

    const diags = validateProject(project);
    expect(diags.some((d) => d.scope === 'logic' && d.severity === 'error' && d.blockId === 'ev1')).toBe(true);
    expect(diags.some((d) => d.scope === 'logic' && d.blockId === 'b1')).toBe(true);
    expect(diags.some((d) => d.scope === 'section' && d.nodeId === sec.id)).toBe(true);
    expect(diags.some((d) => d.scope === 'element' && d.nodeId === img.id && d.severity === 'error')).toBe(true);
  });

  it('reports zero errors when triggers and nodes are wired cleanly', () => {
    const project = createEmptyProject('Clean Site');
    const btn = createBlockNode('button')!;
    const sec = createBlockNode('section')!;
    sec.children.push(btn);
    project.pages[0].root.children.push(sec);

    project.logicStacks.push({
      id: 'st1',
      name: 'Notice On Click',
      event: { id: 'ev1', kind: 'event-click', params: { targetId: btn.id } },
      blocks: [{ id: 'b1', kind: 'action-toast', params: { message: 'Clicked' } }],
    });

    const diags = validateProject(project);
    expect(diags.filter((d) => d.severity === 'error')).toHaveLength(0);
  });

  it('ignores nested <header> inside <article> cards while catching duplicate top-level <header>', () => {
    const project = createEmptyProject('Depth Landmark Check');
    const headerTop = createBlockNode('header')!;
    const sec = createBlockNode('section')!;
    const grid = createBlockNode('grid-2')!;
    const card = createBlockNode('container')!;
    card.tag = 'article';
    const cardHeader = createBlockNode('header')!;
    const cardHeader2 = createBlockNode('header')!;
    card.children.push(cardHeader, cardHeader2);
    grid.children.push(card);
    sec.children.push(grid);
    project.pages[0].root.children.push(headerTop, sec);

    const diags = validateProject(project);
    const dupHeaderDiags = diags.filter((d) => d.fixKind === 'remove-duplicate-node' && d.title.includes('<header>'));
    expect(dupHeaderDiags).toHaveLength(0);

    const extraTopHeader = createBlockNode('header')!;
    project.pages[0].root.children.push(extraTopHeader);
    const diags2 = validateProject(project);
    expect(diags2.some((d) => d.fixKind === 'remove-duplicate-node' && d.nodeId === extraTopHeader.id)).toBe(true);
  });

  it('protects non-empty duplicate landmarks and logic-targeted empty sections from unsafe auto-deletion', () => {
    const project = createEmptyProject('Safe Guard Test');
    const h1 = createBlockNode('header')!;
    const h2 = createBlockNode('header')!;
    const h2Text = createBlockNode('paragraph')!;
    h2.children.push(h2Text);

    const targetedSec = createBlockNode('section')!;
    project.pages[0].root.children.push(h1, h2, targetedSec);
    project.logicStacks.push({
      id: 'st-ref',
      name: 'Toggle Section',
      event: { id: 'ev-ref', kind: 'event-load', params: {} },
      blocks: [{ id: 'blk-ref', kind: 'action-set-visible', params: { targetId: targetedSec.id, mode: 'show' } }],
    });

    const diags = validateProject(project);
    const emptySecDiag = diags.find((d) => d.nodeId === targetedSec.id && d.title.includes('Empty section'));
    expect(emptySecDiag).toBeDefined();
    expect(emptySecDiag?.fixKind).toBeUndefined();

    const dupHeaderDiag = diags.find(
      (d) => d.nodeId === h2.id && (d.fixKind === 'convert-landmark-to-div' || d.fixKind === 'remove-duplicate-node')
    );
    expect(dupHeaderDiag).toBeDefined();
    expect(dupHeaderDiag?.fixKind).toBe('convert-landmark-to-div');
    expect(dupHeaderDiag?.safeAuto).toBe(false);

    // Identical cloned header triggers remove-duplicate-node advisory (still non-auto-deleting when non-empty)
    const hCloneSrc = createBlockNode('header')!;
    hCloneSrc.children.push(createBlockNode('paragraph')!);
    const hCloneDup = JSON.parse(JSON.stringify(hCloneSrc));
    hCloneDup.id = 'hdr-cloned-dup';
    const cloneProj = createEmptyProject('Cloned Duplicate');
    cloneProj.pages[0].root.children.push(hCloneSrc, hCloneDup);
    const cloneDiags = validateProject(cloneProj);
    const cloneDupDiag = cloneDiags.find((d) => d.nodeId === hCloneDup.id && d.fixKind === 'remove-duplicate-node');
    expect(cloneDupDiag).toBeDefined();
    expect(cloneDupDiag?.safeAuto).toBe(false);

    // Safe auto-fix must not delete the non-empty duplicate header
    applyAllSafeDiagnosticFixes(project);
    expect(project.pages[0].root.children.some((n) => n.id === h2.id)).toBe(true);
  });

  it('detects UI/UX, accessibility, link, form, routing, and logic bugs and applies non-destructive safe fixes cleanly', () => {
    const project = createEmptyProject('Smart UX & Repair Test');
    const page1 = project.pages[0];

    // Add duplicate second page sharing index.html
    project.pages.push({
      id: 'page-2',
      name: 'Pricing',
      filename: 'index.html',
      title: 'Pricing',
      root: { id: 'root-2', tag: 'body', label: 'Body', attrs: {}, styles: { desktop: {} }, children: [] },
    });

    const h1a = createBlockNode('heading')!;
    h1a.tag = 'h1';
    const h1b = createBlockNode('heading')!;
    h1b.tag = 'h1';

    const wideBox = createBlockNode('container')!;
    wideBox.styles.desktop = { width: '900px', color: '#ffffff', 'background-color': '#ffffff', 'font-size': '8px' };
    wideBox.tag = 'p';
    wideBox.text = 'Contrast sample';

    const negBtn = createBlockNode('button')!;
    negBtn.styles.desktop['z-index'] = '-5';
    negBtn.text = '';
    delete negBtn.attrs['aria-label'];

    const outerLink = createBlockNode('link')!;
    outerLink.attrs.href = 'javascript:alert(1)';
    outerLink.attrs.target = '_blank';
    const innerBtn = createBlockNode('button')!;
    outerLink.children.push(innerBtn);

    const form = createBlockNode('form')!;
    form.attrs.action = '/submit';
    const field = createBlockNode('input')!;
    delete field.attrs.name;
    delete field.attrs.placeholder;
    form.children.push(field);

    page1.root.children.push(h1a, h1b, wideBox, negBtn, outerLink, form);

    // Logic issues: circular parent, <50ms timer, unbalanced formula, undefined fn
    project.logicStacks.push(
      {
        id: 'stk-a',
        name: 'Fast Timer',
        parentStackId: 'stk-missing',
        event: { id: 'ev-a', kind: 'event-timer', params: { ms: '10' } },
        blocks: [{ id: 'blk-call', kind: 'action-call-fn', params: { fnName: 'MissingHelper' } }],
      },
      {
        id: 'stk-b',
        name: 'Broken Formula',
        event: { id: 'ev-b', kind: 'event-load', params: {} },
        blocks: [{ id: 'blk-math', kind: 'action-math-eval', params: { expr: '(a + b', varName: 'total' } }],
      }
    );

    const beforeDiags = validateProject(project);
    expect(beforeDiags.some((d) => d.fixKind === 'dedupe-page-filename')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'demote-extra-h1')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'add-responsive-max-width')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'fix-text-contrast')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'fix-tiny-font')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'fix-negative-zindex')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'unwrap-nested-interactive')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'scrub-unsafe-url')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'add-link-noopener')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'add-input-name')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'clear-invalid-parent-stack')).toBe(true);
    expect(beforeDiags.some((d) => d.fixKind === 'clamp-timer-ms')).toBe(true);
    expect(beforeDiags.some((d) => d.id.includes('math-syntax'))).toBe(true);

    const fixedCount = applyAllSafeDiagnosticFixes(project);
    expect(fixedCount).toBeGreaterThanOrEqual(10);

    expect(project.pages[1].filename).toBe('pricing.html');
    expect(h1b.tag).toBe('h2');
    expect(wideBox.styles.desktop['max-width']).toBe('100%');
    expect(wideBox.styles.desktop.color).toBe('#0b0d12');
    expect(wideBox.styles.desktop['font-size']).toBe('12px');
    expect(negBtn.styles.desktop['z-index']).toBe('1');
    expect(innerBtn.tag).toBe('span');
    expect(outerLink.attrs.href).toBe('#');
    expect(outerLink.attrs.rel).toContain('noopener');
    expect(field.attrs.name).toBeTruthy();
    expect(project.logicStacks[0].parentStackId).toBeUndefined();
    expect(project.logicStacks[0].event.params.ms).toBe('250');

    // Manual scaffold fix for missing function stack works cleanly too
    const afterSafe = validateProject(project);
    const missingFnDiag = afterSafe.find((d) => d.fixKind === 'create-missing-fn-stack');
    expect(missingFnDiag).toBeDefined();
    expect(applyDiagnosticFix(project, missingFnDiag!)).toBe(true);
    expect(project.logicStacks.some((s) => s.event.kind === 'event-define' && s.event.params.fnName === 'MissingHelper')).toBe(true);
  });

  it('produces zero error diagnostics across all certified templates and landing site', () => {
    expect(validateProject(createKaalonLandingProject()).filter((d) => d.severity === 'error')).toHaveLength(0);
    for (const tpl of CERTIFIED_TEMPLATES) {
      const built = tpl.build();
      const errs = validateProject(built).filter((d) => d.severity === 'error');
      expect(errs, `${tpl.id} errors`).toHaveLength(0);
    }
  });
});
