import type { CanvasNode, DeviceOsKind, ViewportMode } from './types';

export type DeviceCategory = 'Desktop' | 'Tablet' | 'Phone' | 'Custom';

export type DevicePresetId =
  | 'desktop-fluid'
  | 'desktop-1920'
  | 'desktop-1440'
  | 'laptop-1280'
  | 'ipad-pro'
  | 'ipad-mini'
  | 'iphone-16-pm'
  | 'iphone-16-pro'
  | 'pixel-9'
  | 'galaxy-s24'
  | 'custom';

export type SimulatedOsMode = 'auto' | DeviceOsKind;

export interface DevicePresetDef {
  id: DevicePresetId;
  category: DeviceCategory;
  label: string;
  width: number;
  height: number;
  viewport: ViewportMode;
  form: 'desktop' | 'tablet' | 'phone';
  defaultOs: DeviceOsKind;
  modelHint: string;
}

export const DEVICE_PRESETS: DevicePresetDef[] = [
  {
    id: 'desktop-fluid',
    category: 'Desktop',
    label: 'Fluid Desktop',
    width: 0,
    height: 760,
    viewport: 'desktop',
    form: 'desktop',
    defaultOs: 'windows',
    modelHint: 'Desktop',
  },
  {
    id: 'desktop-1920',
    category: 'Desktop',
    label: 'Monitor 1080p',
    width: 1920,
    height: 1080,
    viewport: 'desktop',
    form: 'desktop',
    defaultOs: 'windows',
    modelHint: 'Monitor',
  },
  {
    id: 'desktop-1440',
    category: 'Desktop',
    label: 'Desktop 1440p',
    width: 1440,
    height: 900,
    viewport: 'desktop',
    form: 'desktop',
    defaultOs: 'windows',
    modelHint: 'Workstation',
  },
  {
    id: 'laptop-1280',
    category: 'Desktop',
    label: 'MacBook / Laptop 1280',
    width: 1280,
    height: 800,
    viewport: 'desktop',
    form: 'desktop',
    defaultOs: 'macos',
    modelHint: 'Laptop',
  },
  {
    id: 'ipad-pro',
    category: 'Tablet',
    label: 'iPad Pro 13"',
    width: 1024,
    height: 1366,
    viewport: 'tablet',
    form: 'tablet',
    defaultOs: 'ios',
    modelHint: 'iPad Pro',
  },
  {
    id: 'ipad-mini',
    category: 'Tablet',
    label: 'iPad Mini / Tablet',
    width: 768,
    height: 1024,
    viewport: 'tablet',
    form: 'tablet',
    defaultOs: 'ios',
    modelHint: 'Tablet',
  },
  {
    id: 'iphone-16-pm',
    category: 'Phone',
    label: 'iPhone 16 Pro Max',
    width: 430,
    height: 932,
    viewport: 'mobile',
    form: 'phone',
    defaultOs: 'ios',
    modelHint: 'iPhone',
  },
  {
    id: 'iphone-16-pro',
    category: 'Phone',
    label: 'iPhone 16 Pro',
    width: 390,
    height: 844,
    viewport: 'mobile',
    form: 'phone',
    defaultOs: 'ios',
    modelHint: 'iPhone',
  },
  {
    id: 'pixel-9',
    category: 'Phone',
    label: 'Google Pixel 9',
    width: 412,
    height: 915,
    viewport: 'mobile',
    form: 'phone',
    defaultOs: 'android',
    modelHint: 'Pixel',
  },
  {
    id: 'galaxy-s24',
    category: 'Phone',
    label: 'Galaxy S24',
    width: 360,
    height: 800,
    viewport: 'mobile',
    form: 'phone',
    defaultOs: 'android',
    modelHint: 'Samsung Galaxy',
  },
  {
    id: 'custom',
    category: 'Custom',
    label: 'Custom Dimensions',
    width: 1280,
    height: 800,
    viewport: 'desktop',
    form: 'desktop',
    defaultOs: 'windows',
    modelHint: 'Custom',
  },
];

export function resolvePresetDimensions(
  id: DevicePresetId,
  orientation: 'portrait' | 'landscape',
  customWidth = 1280,
  customHeight = 800
): { width: number; height: number; viewport: ViewportMode; form: 'desktop' | 'tablet' | 'phone' } {
  if (id === 'custom') {
    const w = Math.max(280, Math.min(3840, Math.round(customWidth || 1280)));
    const h = Math.max(360, Math.min(2400, Math.round(customHeight || 800)));
    const viewport: ViewportMode = w < 640 ? 'mobile' : w <= 1024 ? 'tablet' : 'desktop';
    const form: 'desktop' | 'tablet' | 'phone' = w < 640 ? 'phone' : w <= 1024 ? 'tablet' : 'desktop';
    return { width: w, height: h, viewport, form };
  }
  const def = getDevicePreset(id);
  const isLandscape = def.form !== 'desktop' && orientation === 'landscape';
  const width = def.width > 0 ? (isLandscape ? def.height : def.width) : 0;
  const height = isLandscape && def.width > 0 ? def.width : def.height;
  return { width, height, viewport: def.viewport, form: def.form };
}

export function getDevicePreset(id: DevicePresetId): DevicePresetDef {
  return DEVICE_PRESETS.find((p) => p.id === id) ?? DEVICE_PRESETS[0];
}

export function detectHostOs(): DeviceOsKind {
  if (typeof navigator === 'undefined') return 'windows';
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const raw = `${nav.userAgentData?.platform || ''} ${navigator.platform || ''} ${navigator.userAgent || ''}`.toLowerCase();
  if (raw.includes('iphone') || raw.includes('ipad') || raw.includes('ipod')) return 'ios';
  if (raw.includes('android')) return 'android';
  if (raw.includes('mac')) return 'macos';
  if (raw.includes('linux')) return 'linux';
  return 'windows';
}

export function formatOsLabel(os: DeviceOsKind): string {
  switch (os) {
    case 'ios':
      return 'iOS';
    case 'android':
      return 'Android';
    case 'macos':
      return 'macOS';
    case 'linux':
      return 'Linux';
    default:
      return 'Windows';
  }
}

export function resolveEffectiveOs(sim: SimulatedOsMode, presetId: DevicePresetId): DeviceOsKind {
  if (sim !== 'auto') return sim;
  const preset = getDevicePreset(presetId);
  if (preset.form === 'desktop' || preset.id === 'custom') return detectHostOs();
  return preset.defaultOs;
}

export function isNodeHiddenForSimulation(
  node: CanvasNode,
  ctx: {
    viewport: ViewportMode;
    os: DeviceOsKind;
    form: 'desktop' | 'tablet' | 'phone';
    modelHint: string;
  }
): boolean {
  const v = node.visibility;
  if (!v) return false;
  if (ctx.viewport === 'desktop' && v.hideOnDesktop) return true;
  if (ctx.viewport === 'tablet' && v.hideOnTablet) return true;
  if (ctx.viewport === 'mobile' && v.hideOnMobile) return true;
  if (v.allowOs && v.allowOs.length > 0 && !v.allowOs.includes(ctx.os)) return true;
  if (v.deviceType && v.deviceType !== 'all' && v.deviceType !== ctx.form) return true;
  if (v.phoneModel && v.phoneModel.trim()) {
    const allowed = v.phoneModel
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const curModel = ctx.modelHint.toLowerCase();
    if (allowed.length > 0 && !allowed.some((m) => curModel.includes(m) || m.includes(curModel))) {
      return true;
    }
  }
  return false;
}
