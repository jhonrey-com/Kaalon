import { describe, expect, it } from 'vitest';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import { compileProjectToFiles } from '../src/core/htmlCodec';

describe('CERTIFIED_TEMPLATES', () => {
  it('provides multi-page Kaalon-certified templates plus the Kaalon landing template', () => {
    expect(CERTIFIED_TEMPLATES.length).toBe(14);

    for (const tpl of CERTIFIED_TEMPLATES) {
      const project = tpl.build();
      const files = compileProjectToFiles(project);

      expect(project.pages.length).toBe(tpl.pagesCount);
      expect(files['index.html']).toContain('<!doctype html>');
      expect(files['styles.css']).toContain('box-sizing: border-box');

      if (tpl.id !== 'kaalon-landing') {
        expect(project.pages.length).toBeGreaterThanOrEqual(3);
        expect(files['favicon.svg']).toContain('<svg');
        expect(files['index.html']).toContain('href="favicon.svg"');
        expect(project.logicStacks.length).toBeGreaterThanOrEqual(2);
        expect(files['app.js']).toContain('DOMContentLoaded');
      }
    }
  });
});
