import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { compileSiteContextMenuRuntime, compileRobotsTxt } from '../src/core/enterpriseSuite';
import { compilePageHtml, compileProjectToFiles } from '../src/core/htmlCodec';
import { decodeKaalonArchiveWithMeta, encodeKaalonArchive } from '../src/core/kaalonCrypto';
import { createEmptyProject, KaalonStore } from '../src/core/state';

describe('Studio Upgrade 2.7.0 — Free Roam, .kaalon Protection & Scoped Right-Click', () => {
  it('supports freeRoamMode toggle, commitFreeRoamPosition, and arrow key nudging', () => {
    const store = new KaalonStore(createEmptyProject('Free Roam Test'));
    const rootId = store.getActivePage().root.id;
    const btn = createBlockNode('button')!;
    store.insertNode(btn, rootId);

    expect(store.getState().freeRoamMode).toBe(true);
    store.commitFreeRoamPosition(btn.id, 140, 88);
    const updated = store.getSelectedNode()!;
    expect(updated.styles.desktop.position).toBe('absolute');
    expect(updated.styles.desktop.left).toBe('140px');
    expect(updated.styles.desktop.top).toBe('88px');
    expect(updated.attrs['data-kaalon-free']).toBe('true');

    expect(store.nudgeFreeNodePosition(btn.id, 10, -8)).toBe(true);
    const nudged = store.getSelectedNode()!;
    expect(nudged.styles.desktop.left).toBe('150px');
    expect(nudged.styles.desktop.top).toBe('80px');
  });

  it('seals copyright, commercial, AI, and 3rd-party protections inside .kaalon and web output', async () => {
    const store = new KaalonStore(createEmptyProject('IP Protected Site'));
    store.setProtectionConfig({
      copyrightHolder: 'Northwind Studio',
      copyrightYear: '2026',
      licenseType: 'Commercial Single-Site',
      allowCommercialUse: true,
      allowRedistribution: false,
      allowResale: false,
      requireAttribution: true,
      domainLock: 'northwind.example',
      blockAiTraining: true,
      blockAiCrawlers: true,
      emitTdmRep: true,
      antiScrapeMeta: true,
      enforceIntegrityHash: true,
      thirdPartyNotices: [
        { id: 'tp-1', name: 'Inter Font', license: 'SIL OFL 1.1', scope: 'Typography' },
      ],
    });

    const project = store.getState().project;
    const bytes = await encodeKaalonArchive(project, { key: 'KLN-SECRET-1234', isTransferKey: true });
    const decoded = await decodeKaalonArchiveWithMeta(bytes, 'KLN-SECRET-1234');
    expect(decoded.meta.protection?.copyrightHolder).toBe('Northwind Studio');
    expect(decoded.meta.commercialRights).toContain('commercial:yes');
    expect(decoded.meta.commercialRights).toContain('resale:no');
    expect(decoded.meta.aiPolicy).toContain('noai');
    expect(decoded.meta.thirdPartyCount).toBe(1);
    expect(decoded.meta.integritySha256).toMatch(/^[a-f0-9]{64}$/);

    const html = compilePageHtml(project.pages[0], undefined, undefined, false, false, undefined, project);
    expect(html).toContain('name="copyright" content="Copyright (c) 2026 Northwind Studio"');
    expect(html).toContain('noai, noimageai');
    expect(html).toContain('name="tdm-reservation" content="1"');

    const robots = compileRobotsTxt(project);
    expect(robots).toContain('User-agent: GPTBot');
    expect(robots).toContain('User-agent: ClaudeBot');

    const files = compileProjectToFiles(project);
    expect(files['.well-known/tdmrep.json']).toContain('"tdm-reservation": 1');
    expect(files['THIRD_PARTY_NOTICES.txt']).toContain('Inter Font (SIL OFL 1.1)');
  });

  it('compiles scoped Visitor Right-Click rules for pages, auth, sections, and logic connectors', () => {
    const js = compileSiteContextMenuRuntime({
      mode: 'custom',
      theme: 'dark',
      customCss: '.kaalon-visitor-context-menu { border-width: 1px; }',
      items: [{ id: 'g1', label: 'Copy Link', action: 'copy-url' }],
      rules: [
        {
          id: 'r1',
          name: 'Auth Hero Menu',
          enabled: true,
          scope: 'section',
          sectionSelector: '.hero-section',
          authTarget: 'authenticated',
          mode: 'custom',
          theme: 'glass',
          items: [
            { id: 'i1', label: 'Run Workflow', action: 'trigger-logic', logicStackId: 'stk-save' },
            { id: 'i2', label: 'Notify Webhook', action: 'webhook', webhookUrl: 'https://api.example.com/hook' },
          ],
        },
      ],
    });

    expect(js).toContain('Auth Hero Menu');
    expect(js).toContain('.hero-section');
    expect(js).toContain('trigger-logic');
    expect(js).toContain('stk-save');
    expect(js).toContain('https://api.example.com/hook');
    expect(js).toContain('kaalon-visitor-context-menu');
  });
});
