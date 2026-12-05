import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildRichProjectContext,
  executeControlledLocalCommand,
  isAiCapabilityAllowed,
  parseKaalonActionsFromReply,
  runByokAiPrompt,
} from '../src/core/aiController';
import {
  DEFAULT_AI_PERMISSIONS,
  grantAdminMode,
  isAdminModeActive,
  loadSettings,
  resetSettings,
  saveSettings,
} from '../src/core/settings';
import { KaalonStore } from '../src/core/state';

function installMemoryStorage(): void {
  const mem = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => mem.set(k, String(v)),
      removeItem: (k: string) => mem.delete(k),
      clear: () => mem.clear(),
    },
  });
}

describe('aiController BYOK & Admin permission enforcement', () => {
  beforeEach(() => {
    installMemoryStorage();
    resetSettings();
    saveSettings({
      aiPermissions: { ...DEFAULT_AI_PERMISSIONS },
    });
  });

  it('enforces master toggle and granular capability locks cleanly', async () => {
    const store = new KaalonStore();

    saveSettings({
      aiPermissions: {
        ...DEFAULT_AI_PERMISSIONS,
        enabled: true,
        fullControl: false,
        allowCanvasEdits: false,
        allowPageMutations: false,
        allowLogicMutations: true,
        allowSecurityChanges: true,
      },
    });

    expect(isAiCapabilityAllowed('allowCanvasEdits')).toBe(false);
    expect(isAiCapabilityAllowed('allowLogicMutations')).toBe(true);

    const blockedLayout = executeControlledLocalCommand(store, 'add-section', 'hero-split');
    expect(blockedLayout.ok).toBe(false);
    expect(blockedLayout.blockedByPermission).toBe('allowCanvasEdits');

    const blockedPage = executeControlledLocalCommand(store, 'add-page', 'Blocked');
    expect(blockedPage.ok).toBe(false);
    expect(blockedPage.blockedByPermission).toBe('allowPageMutations');

    const allowedAudit = executeControlledLocalCommand(store, 'security-audit');
    expect(allowedAudit.ok).toBe(true);

    const noKeyRes = await runByokAiPrompt('Review project', 'summary');
    expect(noKeyRes.ok).toBe(false);
    expect(noKeyRes.title).toContain('Missing BYOK API Key');

    saveSettings({
      aiPermissions: { ...DEFAULT_AI_PERMISSIONS, enabled: false },
    });
    const disabledRes = executeControlledLocalCommand(store, 'fix-logic');
    expect(disabledRes.ok).toBe(false);
    expect(disabledRes.blockedByPermission).toBe('enabled');
  });

  it('grants global timed, forever, and per-site Admin Mode properly', () => {
    expect(isAdminModeActive(loadSettings(), 'site-a').active).toBe(false);

    grantAdminMode('timed', 15);
    expect(isAdminModeActive(loadSettings(), 'site-a').active).toBe(true);

    grantAdminMode('off');
    expect(isAdminModeActive(loadSettings(), 'site-a').active).toBe(false);

    grantAdminMode('forever', 0, 'site-vip');
    expect(isAdminModeActive(loadSettings(), 'site-vip').active).toBe(true);
    expect(isAdminModeActive(loadSettings(), 'site-other').active).toBe(false);
  });

  it('builds large rich project context with pinned memory and attached files, parses kaalon-actions, and executes new platform commands', () => {
    const store = new KaalonStore();
    saveSettings({
      ...loadSettings(),
      aiPermissions: {
        ...DEFAULT_AI_PERMISSIONS,
        enabled: true,
        allowCanvasEdits: true,
        allowStyleEdits: true,
        allowBackendScaffold: true,
        allowLogicMutations: true,
      },
    });

    const secRes = executeControlledLocalCommand(store, 'add-section', 'sec-medium-editorial-feed');
    expect(secRes.ok).toBe(true);

    const blkRes = executeControlledLocalCommand(store, 'add-element', 'editorial-clap-bar');
    expect(blkRes.ok).toBe(true);

    const firstId = store.getActivePage().root.children[0].id;
    const styRes = executeControlledLocalCommand(store, 'update-node-style', undefined, {
      nodeId: firstId,
      prop: 'padding',
      value: '24px',
    });
    expect(styRes.ok).toBe(true);

    const dbRes = executeControlledLocalCommand(store, 'seed-mock-collection', 'forum-threads');
    expect(dbRes.ok).toBe(true);
    expect((store.getState().project.collections ?? []).some((c) => c.slug === 'forum-threads')).toBe(true);

    const chromeRes = executeControlledLocalCommand(store, 'apply-ui-chrome', 'medium-editorial');
    expect(chromeRes.ok).toBe(true);
    expect(store.getState().project.uiChrome?.scrollbar.style).toBe('editorial');

    const ctx = buildRichProjectContext(
      store,
      [{ id: 'm1', title: 'Brand Rule', content: 'Use editorial green #1a8917', pinned: true, updatedAt: '2026-12-03T10:00:00Z' }],
      [{ id: 'f1', path: 'notes.md', source: 'local', content: 'Medium + Forum + Wattpad notes' }],
      128000
    );
    expect(ctx).toContain('Brand Rule');
    expect(ctx).toContain('notes.md');
    expect(ctx).toContain('sec-medium-editorial-feed');

    const parsed = parseKaalonActionsFromReply(
      'Here is your setup:\n```kaalon-actions\n[{"command":"add-page","arg":"Forum"},{"command":"seed-mock-collection","arg":"wattpad-books"}]\n```'
    );
    expect(parsed.length).toBe(2);
    expect(parsed[0].command).toBe('add-page');
    expect(parsed[1].arg).toBe('wattpad-books');
  });
});
