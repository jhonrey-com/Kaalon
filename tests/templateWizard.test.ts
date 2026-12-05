import { describe, expect, it } from 'vitest';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import { compileProjectToFiles } from '../src/core/htmlCodec';
import { applyTemplateWizardAnswers } from '../src/core/templateWizard';

describe('templateWizard deterministic Q&A customizer', () => {
  it('customizes branding, palette, header, and requested modules cleanly without AI', () => {
    const tpl = CERTIFIED_TEMPLATES.find((t) => t.id === 'northstar-cloud')!;
    const built = applyTemplateWizardAnswers(tpl, {
      siteName: 'Atlas Telemetry',
      tagline: 'Real-time edge metrics in plain HTML.',
      heroHeadline: 'Observable telemetry across regions',
      ctaLabel: 'Deploy Node',
      contactEmail: 'ops@atlas.example.org',
      accentColor: '#059669',
      surfacePalette: 'light',
      headerStyle: 'centered',
      features: ['3d-scroll', 'email-form', 'math-tools', 'custom-dialog'],
      hostingTarget: 'node',
    });

    expect(built.manifest.name).toBe('Atlas Telemetry');
    expect(built.manifest.backend.kind).toBe('node-ts');
    expect(built.pages[0].root.styles.desktop.background).toBe('#ffffff');
    expect(built.logicStacks.some((s) => s.blocks.some((b) => b.kind === 'action-send-email'))).toBe(true);
    expect(built.logicStacks.some((s) => s.blocks.some((b) => b.kind === 'action-open-dialog'))).toBe(true);

    const files = compileProjectToFiles(built);
    expect(files['index.html']).toContain('Observable telemetry across regions');
    expect(files['index.html']).toContain('data-kaalon-3d');
    expect(files['app.js']).toContain('Kaalon 3D Scroll');
    expect(files['package.json']).toContain('"@kaalon/ui"');
  });

  it('applies full-page Q&A v2.0.0 options (favicon SVG, locked shared regions, Cloudflare & DB config)', () => {
    const tpl = CERTIFIED_TEMPLATES.find((t) => t.id === 'vanguard-saas')!;
    const customSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#2563eb"/></svg>';
    const built = applyTemplateWizardAnswers(tpl, {
      siteName: 'Beacon Docs',
      tagline: 'Fast developer documentation.',
      heroHeadline: 'Structured API docs',
      ctaLabel: 'Open Console',
      contactEmail: 'team@beacon.example',
      accentColor: '#2563eb',
      surfacePalette: 'obsidian',
      headerStyle: 'bar',
      features: ['email-form'],
      hostingTarget: 'static',
      faviconSvg: customSvg,
      lockSharedHeaderFooter: true,
      cloudflareEnabled: true,
      turnstileSiteKey: '1x00000000000000000000AA',
      databaseProvider: 'cloudflare-d1',
      backendTarget: 'php',
    });

    expect(built.files['favicon.svg']).toBe(customSvg);
    expect(built.sharedRegions?.header?.locked).toBe(true);
    expect(built.manifest.dependencies?.cloudflare?.turnstileSiteKey).toBe('1x00000000000000000000AA');
    expect(built.manifest.dependencies?.cloudflare?.d1Database).toBe('kaalon_db');
    expect(built.manifest.dependencies?.customBackends?.[0]?.database).toBe('d1');
    expect(built.manifest.backend.kind).toBe('php');
  });
});
