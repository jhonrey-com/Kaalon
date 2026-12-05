import { describe, expect, it } from 'vitest';
import { createKaalonLandingProject } from '../src/core/kaalonLandingProject';
import {
  applySecurityAutoFixes,
  calculateSecurityScore,
  probeLiveSiteSecurity,
  scanProjectSecurity,
} from '../src/core/securityScanner';

describe('securityScanner audit & auto-remediation', () => {
  it('detects exposed secrets, unsafe links, http URLs, dotfiles, and applies safe auto-fixes', async () => {
    const project = createKaalonLandingProject();
    project.files['.env'] = 'DATABASE_URL=postgres://user:pass@localhost/db';
    project.files['dev.sqlite3'] = 'binary-placeholder';
    project.customJs = 'document.body.innerHTML = userInput; const tok = "sk_test_1234567890abcdef1234";';

    const linkNode = {
      id: 'sec-test-link',
      tag: 'a',
      label: 'External Docs',
      text: 'External',
      attrs: { href: 'http://external.example.org/docs', target: '_blank' },
      styles: { desktop: {} },
      children: [],
    };
    const jsHrefNode = {
      id: 'sec-js-link',
      tag: 'a',
      label: 'Bad JS Link',
      text: 'Click',
      attrs: { href: 'javascript:alert(1)' },
      styles: { desktop: {} },
      children: [],
    };
    project.pages[0].root.children.push(linkNode, jsHrefNode);

    const before = scanProjectSecurity(project);
    expect(before.some((f) => f.category === 'Secrets')).toBe(true);
    expect(before.some((f) => f.title.includes('.env'))).toBe(true);
    expect(before.some((f) => f.title.includes('noopener'))).toBe(true);
    expect(before.some((f) => f.title.includes('javascript:'))).toBe(true);
    expect(calculateSecurityScore(before)).toBeLessThan(80);

    const res = applySecurityAutoFixes(project);
    expect(res.fixedCount).toBeGreaterThanOrEqual(5);
    expect(project.files['.env']).toBeUndefined();
    expect(project.files['dev.sqlite3']).toBeUndefined();
    expect(project.files['_headers']).toContain('Content-Security-Policy');
    expect(project.files['_headers']).toContain('Strict-Transport-Security');
    expect(linkNode.attrs.href).toBe('https://external.example.org/docs');
    expect((linkNode.attrs as Record<string, string>).rel).toBe('noopener noreferrer');
    expect(jsHrefNode.attrs.href).toBe('#');

    const invalidProbe = await probeLiveSiteSecurity('ftp://not-http.example');
    expect(invalidProbe.ok).toBe(false);
    expect(invalidProbe.findings.length).toBeGreaterThan(0);
  });
});
