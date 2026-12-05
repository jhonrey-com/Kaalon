import { beforeEach, describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import {
  DEVICE_PRESETS,
  detectHostOs,
  getDevicePreset,
  isNodeHiddenForSimulation,
  resolveEffectiveOs,
} from '../src/core/devicePresets';
import { loadSettings, resetSettings, saveSettings } from '../src/core/settings';
import { createEmptyProject, KaalonStore } from '../src/core/state';
import {
  createBlankSite,
  deleteSitePermanently,
  emptyTrash,
  listSites,
  listTrashedSites,
  moveSiteToTrash,
  restoreSiteFromTrash,
} from '../src/core/workspaceRegistry';

function installMockLocalStorage() {
  const data = new Map<string, string>();
  const mock = {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      data.set(String(key), String(value));
    },
    removeItem(key: string) {
      data.delete(key);
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: mock, configurable: true });
}

describe('Studio UX v2.3.0: Trash Lifecycle, Settings & Device/OS Simulation', () => {
  beforeEach(() => {
    installMockLocalStorage();
    resetSettings();
  });

  it('moves deleted sites to Trash, restores them, and supports permanent deletion & Empty Trash', () => {
    const s1 = createBlankSite('Primary Site');
    const s2 = createBlankSite('Draft Site');
    expect(listSites().map((s) => s.id)).toContain(s2.id);
    expect(listTrashedSites()).toHaveLength(0);

    expect(moveSiteToTrash(s2.id)).toBe(true);
    expect(listSites().map((s) => s.id)).not.toContain(s2.id);
    expect(listTrashedSites().map((s) => s.id)).toContain(s2.id);

    expect(restoreSiteFromTrash(s2.id)).toBe(true);
    expect(listSites().map((s) => s.id)).toContain(s2.id);
    expect(listTrashedSites()).toHaveLength(0);

    moveSiteToTrash(s2.id);
    expect(deleteSitePermanently(s2.id)).toBe(true);
    expect(listTrashedSites()).toHaveLength(0);

    const s3 = createBlankSite('Temp Site');
    moveSiteToTrash(s3.id);
    expect(emptyTrash()).toBe(1);
    expect(listTrashedSites()).toHaveLength(0);
    expect(listSites().some((s) => s.id === s1.id)).toBe(true);
  });

  it('persists siteDeleteMode preference in Settings (defaulting to trash)', () => {
    expect(loadSettings().siteDeleteMode).toBe('trash');
    saveSettings({ siteDeleteMode: 'permanent' });
    expect(loadSettings().siteDeleteMode).toBe('permanent');
    saveSettings({ siteDeleteMode: 'trash' });
    expect(loadSettings().siteDeleteMode).toBe('trash');
  });

  it('resolves device presets, host/preset OS detection, and visibility rules cleanly', () => {
    expect(DEVICE_PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(['windows', 'macos', 'linux', 'ios', 'android']).toContain(detectHostOs());

    expect(resolveEffectiveOs('auto', 'iphone-16-pro')).toBe('ios');
    expect(resolveEffectiveOs('auto', 'pixel-9')).toBe('android');
    expect(resolveEffectiveOs('linux', 'iphone-16-pro')).toBe('linux');

    const node = createBlockNode('heading')!;
    node.visibility = {
      allowOs: ['ios'],
      deviceType: 'phone',
      hideOnDesktop: true,
    };

    const iphone = getDevicePreset('iphone-16-pro');
    expect(
      isNodeHiddenForSimulation(node, {
        viewport: iphone.viewport,
        os: 'ios',
        form: iphone.form,
        modelHint: iphone.modelHint,
      })
    ).toBe(false);

    const pixel = getDevicePreset('pixel-9');
    expect(
      isNodeHiddenForSimulation(node, {
        viewport: pixel.viewport,
        os: 'android',
        form: pixel.form,
        modelHint: pixel.modelHint,
      })
    ).toBe(true);

    const desktop = getDevicePreset('desktop-1440');
    expect(
      isNodeHiddenForSimulation(node, {
        viewport: desktop.viewport,
        os: 'ios',
        form: desktop.form,
        modelHint: desktop.modelHint,
      })
    ).toBe(true);
  });

  it('updates store device preset, simulated OS, orientation, and node viewport hiding', () => {
    const store = new KaalonStore(createEmptyProject('Sim Demo'));
    store.setDevicePreset('iphone-16-pro');
    expect(store.getState().viewportMode).toBe('mobile');
    store.setSimulatedOs('android');
    expect(store.getState().simulatedOs).toBe('android');
    store.toggleDeviceOrientation();
    expect(store.getState().deviceOrientation).toBe('landscape');

    const heading = createBlockNode('heading')!;
    store.insertNode(heading);
    store.toggleNodeViewportHidden(heading.id, 'mobile');
    expect(store.getSelectedNode()?.visibility?.hideOnMobile).toBe(true);
    store.toggleNodeViewportHidden(heading.id, 'mobile');
    expect(store.getSelectedNode()?.visibility?.hideOnMobile).toBe(false);
  });
});
