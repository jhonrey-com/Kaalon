import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { compilePageHtml } from '../src/core/htmlCodec';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  resetSettings,
  sanitizeAccentColor,
  sanitizeKeyPrefix,
  saveSettings,
} from '../src/core/settings';
import { createEmptyProject } from '../src/core/state';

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

describe('settings', () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  afterEach(() => {
    resetSettings();
  });

  it('sanitizes key prefixes and accent colors', () => {
    expect(sanitizeKeyPrefix('acme-corp!!')).toBe('ACMECORP');
    expect(sanitizeKeyPrefix('a')).toBe('KLN');
    expect(sanitizeAccentColor('#059669')).toBe('#059669');
    expect(sanitizeAccentColor('javascript:bad')).toBe('#2563eb');
  });

  it('persists custom .kaalon key preferences, custom properties, and strict CSP export flag', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    const updated = saveSettings({
      studioBrandName: 'Acme Studio',
      keyPrefix: 'acme_9',
      kdfStrength: 'ultra',
      archiveAuthor: 'Lead Dev',
      archiveOrganization: 'Acme Ltd',
      archiveLicense: 'Commercial',
      customProperties: { environment: 'production', owner: 'ops' },
      strictCspExport: true,
    });

    expect(updated.studioBrandName).toBe('Acme Studio');
    expect(updated.keyPrefix).toBe('ACME9');
    expect(updated.kdfStrength).toBe('ultra');
    expect(updated.customProperties).toEqual({ environment: 'production', owner: 'ops' });

    const reloaded = loadSettings();
    expect(reloaded.archiveOrganization).toBe('Acme Ltd');
    expect(reloaded.strictCspExport).toBe(true);

    const project = createEmptyProject('CSP Demo');
    const html = compilePageHtml(project.pages[0]);
    expect(html).toContain('Content-Security-Policy');
  });
});
