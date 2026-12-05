export type StudioDensity = 'comfortable' | 'compact';
export type KdfStrength = 'standard' | 'enterprise' | 'ultra';
export type ArchiveLicense = 'MIT' | 'Proprietary' | 'Commercial' | 'Apache-2.0';
export type AdminModeScope = 'off' | 'timed' | 'forever';
export type AiProviderKind = 'openai-compat' | 'openrouter' | 'anthropic' | 'gemini' | 'ollama' | 'custom';
export type SiteDeleteMode = 'trash' | 'permanent';
export type StudioProfileKind = 'starter' | 'creator' | 'developer' | 'enterprise';
export type PreferredDrawerSide = 'left' | 'right';
export type SiteThemePreference = 'dark' | 'light' | 'auto';

export interface AdminGrant {
  mode: AdminModeScope;
  expiresAt?: number;
}

export interface AdminModeSettings {
  global: AdminGrant;
  siteOverrides: Record<string, AdminGrant>;
}

export interface AiPermissions {
  enabled: boolean;
  provider: AiProviderKind;
  endpoint: string;
  model: string;
  apiKeyStorageKey: string;
  fullControl: boolean;
  allowCanvasEdits: boolean;
  allowStyleEdits: boolean;
  allowPageMutations: boolean;
  allowLogicMutations: boolean;
  allowCodeInjection: boolean;
  allowBackendScaffold: boolean;
  allowSecurityChanges: boolean;
  allowTerminalCommands: boolean;
  allowDeleteActions: boolean;
  allowBrandStudioEdits: boolean;
  requireConfirmation: boolean;
  customRules: string;
}

export interface KaalonSettings {
  studioBrandName: string;
  studioAccentColor: string;
  studioDensity: StudioDensity;
  showCanvasGrid: boolean;
  defaultViewport: 'desktop' | 'tablet' | 'mobile';
  onboardingCompleted: boolean;
  studioProfile: StudioProfileKind;
  preferredDrawerSide: PreferredDrawerSide;
  defaultSiteTheme: SiteThemePreference;
  autoFixSafeDiagnostics: boolean;
  autosaveIntervalSec: 1 | 5 | 15;
  keyPrefix: string;
  defaultPassphrase: string;
  kdfStrength: KdfStrength;
  archiveAuthor: string;
  archiveOrganization: string;
  archiveLicense: ArchiveLicense;
  archiveVersionTag: string;
  customProperties: Record<string, string>;
  strictCspExport: boolean;
  includeGeneratorMeta: boolean;
  defaultCodeGuides: boolean;
  defaultDomain: string;
  customCopyright: string;
  siteDeleteMode: SiteDeleteMode;
  livePreviewAutoSync: boolean;
  vpsAutoPublishOnEdit: boolean;
  hostingWebhookUrl: string;
  adminMode: AdminModeSettings;
  aiPermissions: AiPermissions;
}

const SETTINGS_KEY = 'kaalon.studio.settings.v1';

export const DEFAULT_ADMIN_MODE: AdminModeSettings = {
  global: { mode: 'off' },
  siteOverrides: {},
};

export const DEFAULT_AI_PERMISSIONS: AiPermissions = {
  enabled: true,
  provider: 'openai-compat',
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  apiKeyStorageKey: 'kaalon_byok_llm_key',
  fullControl: true,
  allowCanvasEdits: true,
  allowStyleEdits: true,
  allowPageMutations: true,
  allowLogicMutations: true,
  allowCodeInjection: true,
  allowBackendScaffold: true,
  allowSecurityChanges: true,
  allowTerminalCommands: true,
  allowDeleteActions: true,
  allowBrandStudioEdits: true,
  requireConfirmation: false,
  customRules: '',
};

export const DEFAULT_SETTINGS: KaalonSettings = {
  studioBrandName: 'Kaalon',
  studioAccentColor: '#2563eb',
  studioDensity: 'comfortable',
  showCanvasGrid: true,
  defaultViewport: 'desktop',
  onboardingCompleted: false,
  studioProfile: 'creator',
  preferredDrawerSide: 'left',
  defaultSiteTheme: 'dark',
  autoFixSafeDiagnostics: false,
  autosaveIntervalSec: 1,
  keyPrefix: 'KLN',
  defaultPassphrase: '',
  kdfStrength: 'standard',
  archiveAuthor: '',
  archiveOrganization: '',
  archiveLicense: 'MIT',
  archiveVersionTag: '1.0.0',
  customProperties: {},
  strictCspExport: false,
  includeGeneratorMeta: true,
  defaultCodeGuides: false,
  defaultDomain: '',
  customCopyright: '',
  siteDeleteMode: 'trash',
  livePreviewAutoSync: true,
  vpsAutoPublishOnEdit: false,
  hostingWebhookUrl: '',
  adminMode: structuredClone(DEFAULT_ADMIN_MODE),
  aiPermissions: structuredClone(DEFAULT_AI_PERMISSIONS),
};

const listeners = new Set<(settings: KaalonSettings) => void>();

export function sanitizeKeyPrefix(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return cleaned.length >= 2 ? cleaned : 'KLN';
}

export function sanitizeAccentColor(raw: string): string {
  const clean = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : '#2563eb';
}

function darkenHex(hex: string, factor = 0.84): string {
  const c = sanitizeAccentColor(hex);
  const r = Math.max(0, Math.min(255, Math.round(parseInt(c.slice(1, 3), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(c.slice(3, 5), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(c.slice(5, 7), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function hexToTint(hex: string, alpha = 0.12): string {
  const c = sanitizeAccentColor(hex);
  const r = parseInt(c.slice(1, 3), 16);
  const g = parseInt(c.slice(3, 5), 16);
  const b = parseInt(c.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function loadSettings(): KaalonSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<KaalonSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      studioBrandName: typeof parsed.studioBrandName === 'string' && parsed.studioBrandName.trim() ? parsed.studioBrandName.trim().slice(0, 32) : 'Kaalon',
      studioAccentColor: sanitizeAccentColor(parsed.studioAccentColor ?? DEFAULT_SETTINGS.studioAccentColor),
      onboardingCompleted: parsed.onboardingCompleted === true,
      studioProfile:
        parsed.studioProfile === 'starter' ||
        parsed.studioProfile === 'creator' ||
        parsed.studioProfile === 'developer' ||
        parsed.studioProfile === 'enterprise'
          ? parsed.studioProfile
          : DEFAULT_SETTINGS.studioProfile,
      preferredDrawerSide:
        parsed.preferredDrawerSide === 'right' ? 'right' : 'left',
      defaultSiteTheme:
        parsed.defaultSiteTheme === 'light' || parsed.defaultSiteTheme === 'auto'
          ? parsed.defaultSiteTheme
          : 'dark',
      autoFixSafeDiagnostics: Boolean(parsed.autoFixSafeDiagnostics),
      siteDeleteMode: parsed.siteDeleteMode === 'permanent' ? 'permanent' : 'trash',
      keyPrefix: sanitizeKeyPrefix(parsed.keyPrefix ?? DEFAULT_SETTINGS.keyPrefix),
      customProperties:
        parsed.customProperties && typeof parsed.customProperties === 'object' && !Array.isArray(parsed.customProperties)
          ? { ...parsed.customProperties }
          : {},
      adminMode: {
        global: parsed.adminMode?.global ?? { mode: 'off' },
        siteOverrides:
          parsed.adminMode?.siteOverrides && typeof parsed.adminMode.siteOverrides === 'object'
            ? { ...parsed.adminMode.siteOverrides }
            : {},
      },
      aiPermissions: {
        ...DEFAULT_AI_PERMISSIONS,
        ...(parsed.aiPermissions ?? {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(patch: Partial<KaalonSettings>): KaalonSettings {
  const current = loadSettings();
  const next: KaalonSettings = {
    ...current,
    ...patch,
    studioBrandName:
      typeof patch.studioBrandName === 'string' && patch.studioBrandName.trim()
        ? patch.studioBrandName.trim().slice(0, 32)
        : current.studioBrandName,
    studioAccentColor: sanitizeAccentColor(patch.studioAccentColor ?? current.studioAccentColor),
    keyPrefix: sanitizeKeyPrefix(patch.keyPrefix ?? current.keyPrefix),
    customProperties:
      patch.customProperties && typeof patch.customProperties === 'object' && !Array.isArray(patch.customProperties)
        ? { ...patch.customProperties }
        : current.customProperties,
    adminMode: patch.adminMode
      ? {
          global: patch.adminMode.global ?? current.adminMode.global,
          siteOverrides: patch.adminMode.siteOverrides ?? current.adminMode.siteOverrides,
        }
      : current.adminMode,
    aiPermissions: patch.aiPermissions
      ? { ...current.aiPermissions, ...patch.aiPermissions }
      : current.aiPermissions,
  };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  applySettingsToDocument(next);
  for (const fn of listeners) fn(next);
  return next;
}

export function resetSettings(): KaalonSettings {
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore
  }
  const fresh = structuredClone(DEFAULT_SETTINGS);
  applySettingsToDocument(fresh);
  for (const fn of listeners) fn(fresh);
  return fresh;
}

export function subscribeSettings(fn: (settings: KaalonSettings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applySettingsToDocument(settings: KaalonSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const accent = sanitizeAccentColor(settings.studioAccentColor);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-hover', darkenHex(accent));
  root.style.setProperty('--accent-tint', hexToTint(accent, 0.12));
  root.dataset.density = settings.studioDensity;
  root.dataset.canvasGrid = settings.showCanvasGrid ? 'on' : 'off';
}

export function isAdminModeActive(
  settings: KaalonSettings,
  siteId?: string | null
): { active: boolean; scope: 'global' | 'site' | 'off'; label: string; remainingSec?: number } {
  const now = Date.now();
  const siteKey = (siteId || '').trim();
  const siteGrant = siteKey ? settings.adminMode?.siteOverrides?.[siteKey] : undefined;

  const evalGrant = (grant: AdminGrant | undefined, scope: 'global' | 'site') => {
    if (!grant || grant.mode === 'off') return null;
    if (grant.mode === 'forever') {
      return {
        active: true,
        scope,
        label: scope === 'site' ? 'Site Admin (Forever)' : 'Admin Mode (Forever)',
      };
    }
    if (grant.mode === 'timed' && grant.expiresAt && grant.expiresAt > now) {
      const remSec = Math.max(1, Math.ceil((grant.expiresAt - now) / 1000));
      const remMin = Math.ceil(remSec / 60);
      return {
        active: true,
        scope,
        label: `${scope === 'site' ? 'Site Admin' : 'Admin Mode'} (${remMin}m left)`,
        remainingSec: remSec,
      };
    }
    return null;
  };

  return (
    evalGrant(siteGrant, 'site') ??
    evalGrant(settings.adminMode?.global, 'global') ?? {
      active: false,
      scope: 'off',
      label: 'Standard Mode',
    }
  );
}

export function grantAdminMode(
  mode: AdminModeScope,
  durationMin = 30,
  siteId?: string | null
): KaalonSettings {
  const cfg = loadSettings();
  const grant: AdminGrant =
    mode === 'off'
      ? { mode: 'off' }
      : mode === 'forever'
        ? { mode: 'forever' }
        : { mode: 'timed', expiresAt: Date.now() + Math.max(1, durationMin) * 60_000 };

  if (siteId && siteId.trim()) {
    const nextOverrides = { ...(cfg.adminMode?.siteOverrides ?? {}) };
    if (mode === 'off') {
      delete nextOverrides[siteId.trim()];
    } else {
      nextOverrides[siteId.trim()] = grant;
    }
    return saveSettings({
      adminMode: {
        global: cfg.adminMode?.global ?? { mode: 'off' },
        siteOverrides: nextOverrides,
      },
    });
  }

  return saveSettings({
    adminMode: {
      global: grant,
      siteOverrides: cfg.adminMode?.siteOverrides ?? {},
    },
  });
}
