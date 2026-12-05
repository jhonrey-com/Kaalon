import { createNodeId } from '../core/blocks';
import {
  createBrandAssetFromSvg,
  deleteSavedBrandAsset,
  loadSavedBrandAssets,
  sanitizeSvgMarkup,
  upsertSavedBrandAsset,
} from '../core/brandLibrary';
import type { KaalonStore } from '../core/state';
import { createIcon, type IconName } from './icons';

type ShapeKind = 'rect' | 'circle' | 'line' | 'polygon' | 'path' | 'text';
type BackdropMode = 'obsidian' | 'light' | 'checker';
type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'difference';

export type VectorTool =
  | 'select'
  | 'anchor'
  | 'pen'
  | 'pencil'
  | 'rect'
  | 'roundrect'
  | 'circle'
  | 'polygon'
  | 'star'
  | 'line'
  | 'arc'
  | 'text'
  | 'eyedropper'
  | 'gradient'
  | 'eraser'
  | 'artboard'
  | 'hand'
  | 'zoom';

export interface VectorLayer {
  id: string;
  name: string;
  kind: ShapeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  rotation: number;
  fillMode: 'solid' | 'gradient' | 'radial' | 'none';
  fill: string;
  fillRule?: 'nonzero' | 'evenodd';
  gradStart: string;
  gradEnd: string;
  gradAngle: number;
  stroke: string;
  strokeWidth: number;
  strokeDash: string;
  strokeCap?: 'round' | 'butt' | 'square';
  strokeJoin?: 'round' | 'miter' | 'bevel';
  blendMode?: BlendMode;
  opacity: number;
  visible: boolean;
  locked: boolean;
  flipX?: boolean;
  flipY?: boolean;
  shadow?: boolean;
  text?: string;
  fontFamily?: string;
  fontWeight?: string;
  letterSpacing?: string;
  d?: string;
  points?: string;
}

const SWATCH_STORAGE_KEY = 'kaalon.vector.swatches.v1';

const DEFAULT_SWATCHES = [
  '#ffffff', '#e2e8f0', '#94a3b8', '#475569', '#1e293b', '#0a0b0f', '#000000',
  '#3b82f6', '#2563eb', '#06b6d4', '#10b981', '#22c55e', '#f59e0b', '#f43f5e',
];

const COLOR_PRESETS: { name: string; start: string; end: string }[] = [
  { name: 'Cobalt', start: '#3b82f6', end: '#60a5fa' },
  { name: 'Emerald', start: '#10b981', end: '#34d399' },
  { name: 'Amber', start: '#f59e0b', end: '#fbbf24' },
  { name: 'Rose', start: '#f43f5e', end: '#fb7185' },
  { name: 'Mono', start: '#f8fafc', end: '#94a3b8' },
];

export const ARTBOARD_PRESETS: { id: string; label: string; w: number; h: number }[] = [
  { id: 'icon-256', label: 'Icon 256×256', w: 256, h: 256 },
  { id: 'mark-512', label: 'Mark 512×512', w: 512, h: 512 },
  { id: 'fav-64', label: 'Favicon 64×64', w: 64, h: 64 },
  { id: 'social-1080', label: 'Square 1080×1080', w: 1080, h: 1080 },
  { id: 'og-1200', label: 'Banner 1200×630', w: 1200, h: 630 },
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadCustomSwatches(): string[] {
  try {
    const raw = localStorage.getItem(SWATCH_STORAGE_KEY);
    if (!raw) return DEFAULT_SWATCHES;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) && arr.length > 0 ? arr : DEFAULT_SWATCHES;
  } catch {
    return DEFAULT_SWATCHES;
  }
}

function saveCustomSwatches(list: string[]): void {
  try {
    localStorage.setItem(SWATCH_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota
  }
}

function makeLayer(partial: Partial<VectorLayer> & Pick<VectorLayer, 'name' | 'kind'>): VectorLayer {
  return {
    id: uid('vl'),
    x: 64,
    y: 64,
    w: 128,
    h: 128,
    rx: 12,
    rotation: 0,
    fillMode: 'solid',
    fill: '#3b82f6',
    gradStart: '#3b82f6',
    gradEnd: '#60a5fa',
    gradAngle: 45,
    stroke: 'none',
    strokeWidth: 0,
    strokeDash: '',
    strokeCap: 'round',
    strokeJoin: 'round',
    blendMode: 'normal',
    opacity: 1,
    visible: true,
    locked: false,
    ...partial,
  };
}

function makeStarPoints(cx: number, cy: number, outerR: number, innerR: number, pts = 5): string {
  const arr: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / pts) * i - Math.PI / 2;
    arr.push(`${Math.round(cx + Math.cos(angle) * r)},${Math.round(cy + Math.sin(angle) * r)}`);
  }
  return arr.join(' ');
}

function makePolyPoints(cx: number, cy: number, r: number, sides: number): string {
  const arr: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    arr.push(`${Math.round(cx + Math.cos(angle) * r)},${Math.round(cy + Math.sin(angle) * r)}`);
  }
  return arr.join(' ');
}

function parsePolygonPoints(raw: string): { x: number; y: number }[] {
  return raw
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [xs, ys] = pair.split(',');
      return { x: Number(xs) || 0, y: Number(ys) || 0 };
    })
    .filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y));
}

function translateLayer(l: VectorLayer, dx: number, dy: number): void {
  l.x = Math.round(l.x + dx);
  l.y = Math.round(l.y + dy);
  if (l.kind === 'polygon' && l.points) {
    const pts = parsePolygonPoints(l.points);
    l.points = pts.map((p) => `${Math.round(p.x + dx)},${Math.round(p.y + dy)}`).join(' ');
  } else if (l.kind === 'path' && l.d) {
    l.d = l.d.replace(/([MLCQSTAZ])\s*([^MLCQSTAZ]*)/gi, (_m, cmd: string, args: string) => {
      if (cmd.toUpperCase() === 'Z') return 'Z';
      if (cmd.toUpperCase() === 'H') {
        return `${cmd}${args.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(Number(n) + dx)))}`;
      }
      if (cmd.toUpperCase() === 'V') {
        return `${cmd}${args.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(Number(n) + dy)))}`;
      }
      let idx = 0;
      const shifted = args.replace(/-?\d+(\.\d+)?/g, (n) => {
        const val = Number(n) + (idx % 2 === 0 ? dx : dy);
        idx += 1;
        return String(Math.round(val));
      });
      return `${cmd}${shifted}`;
    });
  }
}

export function layerToSvgPathD(l: VectorLayer): string {
  if (l.kind === 'path' && l.d) return l.d;
  if (l.kind === 'rect') {
    return `M${l.x} ${l.y} H${l.x + l.w} V${l.y + l.h} H${l.x} Z`;
  }
  if (l.kind === 'circle') {
    const r = Math.max(4, Math.round(l.w / 2));
    return `M${l.x - r} ${l.y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
  }
  if (l.kind === 'polygon' && l.points) {
    const pts = parsePolygonPoints(l.points);
    if (pts.length > 0) {
      return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ') + ' Z';
    }
  }
  if (l.kind === 'line') {
    return `M${l.x} ${l.y} L${l.x + l.w} ${l.y + l.h}`;
  }
  return `M${l.x} ${l.y} H${l.x + l.w} V${l.y + l.h} H${l.x} Z`;
}

function getTemplateLayers(template: string): VectorLayer[] {
  switch (template) {
    case 'kaalon':
      return [
        makeLayer({ name: 'Spine', kind: 'rect', x: 44, y: 32, w: 46, h: 192, rx: 23, fill: '#f8fafc' }),
        makeLayer({ name: 'Upper Wing', kind: 'path', x: 111, y: 32, w: 105, h: 102, rx: 0, fillMode: 'gradient', gradStart: '#3b82f6', gradEnd: '#60a5fa', gradAngle: 35, d: 'M111 123 L182 41 C186 36 192 32 199 32 H210 C217 32 221 41 216 46 L142 134 Z' }),
        makeLayer({ name: 'Lower Leg', kind: 'path', x: 111, y: 122, w: 105, h: 102, rx: 0, fill: '#e2e8f0', d: 'M111 133 L142 122 L216 210 C221 215 217 224 210 224 H198 C191 224 185 220 180 215 Z' }),
      ];
    case 'monogram':
      return [
        makeLayer({ name: 'Ring', kind: 'circle', x: 128, y: 128, w: 204, h: 204, fill: '#0d0e12', stroke: '#3b82f6', strokeWidth: 10 }),
        makeLayer({ name: 'Letter', kind: 'text', x: 128, y: 158, w: 108, h: 108, fill: '#f8fafc', text: 'K', fontWeight: '700', letterSpacing: '-0.04em' }),
      ];
    case 'grid':
      return [
        makeLayer({ name: 'Tile 1', kind: 'rect', x: 36, y: 36, w: 84, h: 84, rx: 18, fillMode: 'gradient', gradStart: '#3b82f6', gradEnd: '#60a5fa' }),
        makeLayer({ name: 'Tile 2', kind: 'rect', x: 136, y: 36, w: 84, h: 84, rx: 18, fill: '#f8fafc' }),
        makeLayer({ name: 'Tile 3', kind: 'rect', x: 36, y: 136, w: 84, h: 84, rx: 18, fill: '#f8fafc' }),
        makeLayer({ name: 'Tile 4', kind: 'rect', x: 136, y: 136, w: 84, h: 84, rx: 18, fill: '#14161d', stroke: '#323642', strokeWidth: 6 }),
      ];
    case 'emblem':
      return [
        makeLayer({ name: 'Hexagon', kind: 'polygon', x: 128, y: 128, w: 196, h: 196, fill: '#0d0e12', stroke: '#3b82f6', strokeWidth: 10, points: makePolyPoints(128, 128, 96, 6) }),
        makeLayer({ name: 'Star', kind: 'polygon', x: 128, y: 128, w: 96, h: 96, fill: '#f8fafc', points: makeStarPoints(128, 128, 46, 20, 5) }),
      ];
    default:
      return [];
  }
}

function getLayerBounds(l: VectorLayer): { x: number; y: number; w: number; h: number } {
  if (l.kind === 'circle') {
    return { x: l.x - l.w / 2, y: l.y - l.h / 2, w: l.w, h: l.h };
  }
  if (l.kind === 'polygon' && l.points) {
    const pts = parsePolygonPoints(l.points);
    if (pts.length > 0) {
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      return { x: minX, y: minY, w: Math.max(8, maxX - minX), h: Math.max(8, maxY - minY) };
    }
    return { x: l.x - l.w / 2, y: l.y - l.h / 2, w: l.w, h: l.h };
  }
  if (l.kind === 'path' && l.d) {
    const nums = (l.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    if (nums.length >= 2) {
      const xs = nums.filter((_, i) => i % 2 === 0);
      const ys = nums.filter((_, i) => i % 2 === 1);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      if (Number.isFinite(minX) && Number.isFinite(minY)) {
        return { x: minX, y: minY, w: Math.max(12, maxX - minX), h: Math.max(12, maxY - minY) };
      }
    }
  }
  if (l.kind === 'text') {
    return { x: l.x - l.w * 0.45, y: l.y - l.w * 0.8, w: l.w * 0.9, h: l.w * 0.95 };
  }
  return { x: l.x, y: l.y, w: Math.max(8, l.w), h: Math.max(8, l.h) };
}

export function buildSvgElement(
  layers: VectorLayer[],
  widthAttr = 64,
  heightAttr = widthAttr,
  artboardW = 256,
  artboardH = 256,
  interactiveSelect?: (id: string, ev: PointerEvent) => void
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('xmlns', SVG_NS);
  svg.setAttribute('viewBox', `0 0 ${artboardW} ${artboardH}`);
  svg.setAttribute('width', String(widthAttr));
  svg.setAttribute('height', String(heightAttr));
  svg.setAttribute('fill', 'none');

  const defs = document.createElementNS(SVG_NS, 'defs');
  let hasDefs = false;
  let needsShadow = false;

  for (const l of layers) {
    if (!l.visible) continue;
    if (l.shadow) needsShadow = true;
    if (l.fillMode === 'gradient') {
      hasDefs = true;
      const grad = document.createElementNS(SVG_NS, 'linearGradient');
      grad.setAttribute('id', `lg-${l.id}`);
      const rad = (l.gradAngle * Math.PI) / 180;
      grad.setAttribute('x1', `${Math.round(50 - Math.cos(rad) * 50)}%`);
      grad.setAttribute('y1', `${Math.round(50 - Math.sin(rad) * 50)}%`);
      grad.setAttribute('x2', `${Math.round(50 + Math.cos(rad) * 50)}%`);
      grad.setAttribute('y2', `${Math.round(50 + Math.sin(rad) * 50)}%`);

      const s1 = document.createElementNS(SVG_NS, 'stop');
      s1.setAttribute('offset', '0%');
      s1.setAttribute('stop-color', l.gradStart);
      const s2 = document.createElementNS(SVG_NS, 'stop');
      s2.setAttribute('offset', '100%');
      s2.setAttribute('stop-color', l.gradEnd);
      grad.append(s1, s2);
      defs.appendChild(grad);
    } else if (l.fillMode === 'radial') {
      hasDefs = true;
      const grad = document.createElementNS(SVG_NS, 'radialGradient');
      grad.setAttribute('id', `rg-${l.id}`);
      grad.setAttribute('cx', '50%');
      grad.setAttribute('cy', '50%');
      grad.setAttribute('r', '55%');
      const s1 = document.createElementNS(SVG_NS, 'stop');
      s1.setAttribute('offset', '0%');
      s1.setAttribute('stop-color', l.gradStart);
      const s2 = document.createElementNS(SVG_NS, 'stop');
      s2.setAttribute('offset', '100%');
      s2.setAttribute('stop-color', l.gradEnd);
      grad.append(s1, s2);
      defs.appendChild(grad);
    }
  }
  if (needsShadow) {
    hasDefs = true;
    const flt = document.createElementNS(SVG_NS, 'filter');
    flt.setAttribute('id', 'kaalon-logo-shadow');
    flt.setAttribute('x', '-20%');
    flt.setAttribute('y', '-20%');
    flt.setAttribute('width', '140%');
    flt.setAttribute('height', '140%');
    const ds = document.createElementNS(SVG_NS, 'feDropShadow');
    ds.setAttribute('dx', '0');
    ds.setAttribute('dy', '6');
    ds.setAttribute('stdDeviation', '5');
    ds.setAttribute('flood-color', '#000000');
    ds.setAttribute('flood-opacity', '0.45');
    flt.appendChild(ds);
    defs.appendChild(flt);
  }
  if (hasDefs) svg.appendChild(defs);

  for (const l of layers) {
    if (!l.visible) continue;
    let el: SVGElement;
    if (l.kind === 'rect') {
      el = document.createElementNS(SVG_NS, 'rect');
      el.setAttribute('x', String(l.x));
      el.setAttribute('y', String(l.y));
      el.setAttribute('width', String(l.w));
      el.setAttribute('height', String(l.h));
      el.setAttribute('rx', String(l.rx));
    } else if (l.kind === 'circle') {
      el = document.createElementNS(SVG_NS, 'ellipse');
      el.setAttribute('cx', String(l.x));
      el.setAttribute('cy', String(l.y));
      el.setAttribute('rx', String(Math.max(4, Math.round(l.w / 2))));
      el.setAttribute('ry', String(Math.max(4, Math.round(l.h / 2))));
    } else if (l.kind === 'line') {
      el = document.createElementNS(SVG_NS, 'line');
      el.setAttribute('x1', String(l.x));
      el.setAttribute('y1', String(l.y));
      el.setAttribute('x2', String(l.x + l.w));
      el.setAttribute('y2', String(l.y + l.h));
    } else if (l.kind === 'polygon') {
      el = document.createElementNS(SVG_NS, 'polygon');
      el.setAttribute('points', l.points || makePolyPoints(l.x, l.y, l.w / 2, 3));
    } else if (l.kind === 'path') {
      el = document.createElementNS(SVG_NS, 'path');
      el.setAttribute('d', l.d || 'M48 168 Q128 56 208 168');
      if (l.fillRule) el.setAttribute('fill-rule', l.fillRule);
    } else {
      el = document.createElementNS(SVG_NS, 'text');
      el.setAttribute('x', String(l.x));
      el.setAttribute('y', String(l.y));
      el.setAttribute('text-anchor', 'middle');
      el.setAttribute('font-family', l.fontFamily || 'system-ui, sans-serif');
      el.setAttribute('font-weight', l.fontWeight || '700');
      if (l.letterSpacing) el.setAttribute('letter-spacing', l.letterSpacing);
      el.setAttribute('font-size', String(l.w));
      el.textContent = l.text || 'K';
    }

    el.setAttribute(
      'fill',
      l.fillMode === 'none'
        ? 'none'
        : l.fillMode === 'gradient'
          ? `url(#lg-${l.id})`
          : l.fillMode === 'radial'
            ? `url(#rg-${l.id})`
            : l.fill || 'none'
    );
    if (l.stroke && l.stroke !== 'none' && l.strokeWidth > 0) {
      el.setAttribute('stroke', l.stroke);
      el.setAttribute('stroke-width', String(l.strokeWidth));
      el.setAttribute('stroke-linecap', l.strokeCap || 'round');
      el.setAttribute('stroke-linejoin', l.strokeJoin || 'round');
      if (l.strokeDash.trim()) {
        el.setAttribute('stroke-dasharray', l.strokeDash.trim());
      }
    }
    if (l.opacity < 1) {
      el.setAttribute('opacity', String(l.opacity));
    }
    if (l.blendMode && l.blendMode !== 'normal') {
      el.style.mixBlendMode = l.blendMode;
    }
    if (l.shadow) {
      el.setAttribute('filter', 'url(#kaalon-logo-shadow)');
    }
    const transforms: string[] = [];
    const b = getLayerBounds(l);
    const cx = Math.round(b.x + b.w / 2);
    const cy = Math.round(b.y + b.h / 2);
    if (l.rotation !== 0) {
      transforms.push(`rotate(${l.rotation} ${cx} ${cy})`);
    }
    if (l.flipX || l.flipY) {
      const sx = l.flipX ? -1 : 1;
      const sy = l.flipY ? -1 : 1;
      transforms.push(`translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`);
    }
    if (transforms.length > 0) {
      el.setAttribute('transform', transforms.join(' '));
    }

    if (interactiveSelect) {
      el.style.cursor = l.locked ? 'not-allowed' : 'move';
      el.addEventListener('pointerdown', (ev) => interactiveSelect(l.id, ev as PointerEvent));
    }

    svg.appendChild(el);
  }
  return svg;
}

export function serializeVectorDocumentSvg(
  layers: VectorLayer[],
  artboardW = 256,
  artboardH = 256
): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const defs: string[] = [];
  let needsShadow = false;
  for (const l of layers) {
    if (!l.visible) continue;
    if (l.shadow) needsShadow = true;
    if (l.fillMode === 'gradient') {
      const rad = (l.gradAngle * Math.PI) / 180;
      const x1 = Math.round(50 - Math.cos(rad) * 50);
      const y1 = Math.round(50 - Math.sin(rad) * 50);
      const x2 = Math.round(50 + Math.cos(rad) * 50);
      const y2 = Math.round(50 + Math.sin(rad) * 50);
      defs.push(
        `<linearGradient id="lg-${esc(l.id)}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%"><stop offset="0%" stop-color="${esc(l.gradStart)}"/><stop offset="100%" stop-color="${esc(l.gradEnd)}"/></linearGradient>`
      );
    } else if (l.fillMode === 'radial') {
      defs.push(
        `<radialGradient id="rg-${esc(l.id)}" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="${esc(l.gradStart)}"/><stop offset="100%" stop-color="${esc(l.gradEnd)}"/></radialGradient>`
      );
    }
  }
  if (needsShadow) {
    defs.push(
      '<filter id="kaalon-logo-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000000" flood-opacity="0.45"/></filter>'
    );
  }
  const items = layers
    .filter((l) => l.visible)
    .map((l) => {
      const fill =
        l.fillMode === 'none'
          ? 'none'
          : l.fillMode === 'gradient'
            ? `url(#lg-${l.id})`
            : l.fillMode === 'radial'
              ? `url(#rg-${l.id})`
              : l.fill || 'none';
      const common = [
        `fill="${esc(fill)}"`,
        l.stroke && l.stroke !== 'none' && l.strokeWidth > 0
          ? `stroke="${esc(l.stroke)}" stroke-width="${l.strokeWidth}" stroke-linecap="${l.strokeCap || 'round'}" stroke-linejoin="${l.strokeJoin || 'round'}"${l.strokeDash ? ` stroke-dasharray="${esc(l.strokeDash)}"` : ''}`
          : '',
        l.opacity < 1 ? `opacity="${l.opacity}"` : '',
        l.blendMode && l.blendMode !== 'normal' ? `style="mix-blend-mode:${esc(l.blendMode)}"` : '',
      ]
        .filter(Boolean)
        .join(' ');
      if (l.kind === 'rect') {
        return `<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="${l.rx}" ${common}/>`;
      }
      if (l.kind === 'circle') {
        return `<ellipse cx="${l.x}" cy="${l.y}" rx="${Math.max(4, Math.round(l.w / 2))}" ry="${Math.max(4, Math.round(l.h / 2))}" ${common}/>`;
      }
      if (l.kind === 'line') {
        return `<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y + l.h}" ${common}/>`;
      }
      if (l.kind === 'polygon') {
        return `<polygon points="${esc(l.points || makePolyPoints(l.x, l.y, l.w / 2, 3))}" ${common}/>`;
      }
      if (l.kind === 'path') {
        return `<path d="${esc(l.d || 'M0 0')}"${l.fillRule ? ` fill-rule="${l.fillRule}"` : ''} ${common}/>`;
      }
      return `<text x="${l.x}" y="${l.y}" text-anchor="middle" font-family="${esc(l.fontFamily || 'system-ui, sans-serif')}" font-weight="${esc(l.fontWeight || '700')}" font-size="${l.w}" ${common}>${esc(l.text || 'K')}</text>`;
    })
    .join('');

  return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${artboardW} ${artboardH}" width="${artboardW}" height="${artboardH}" fill="none">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${items}</svg>`;
}

export interface LogoStudioController {
  element: HTMLElement;
  open: () => void;
  close: () => void;
}

export function createLogoStudio(
  store: KaalonStore,
  onNotify: (msg: string) => void
): LogoStudioController {
  let layers: VectorLayer[] = getTemplateLayers('kaalon');
  let selectedId: string | null = layers[0]?.id ?? null;
  let selectedIds: string[] = selectedId ? [selectedId] : [];
  let activeTool: VectorTool = 'select';
  let rightTab: 'properties' | 'appearance' | 'artboard' = 'properties';
  let penPoints: { x: number; y: number }[] = [];
  let pencilPoints: { x: number; y: number }[] = [];
  let undoStack: VectorLayer[][] = [];
  let redoStack: VectorLayer[][] = [];
  let showGrid = true;
  let snapToGrid = true;
  let backdropMode: BackdropMode = 'light';
  let zoomPercent = 125;
  let artboardW = 256;
  let artboardH = 256;
  let pngScale = 2;
  let swatches = loadCustomSwatches();

  const pushHistory = () => {
    undoStack.push(structuredClone(layers));
    if (undoStack.length > 60) undoStack.shift();
    redoStack = [];
  };

  const setSelectedSingle = (id: string | null) => {
    selectedId = id;
    selectedIds = id ? [id] : [];
  };

  const pageEl = document.createElement('section');
  pageEl.className = 'logo-page-view';

  const header = document.createElement('div');
  header.className = 'logo-page-toolbar';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('svg-box', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Brand & Vector Studio';
  titleWrap.appendChild(titleText);

  const headCenter = document.createElement('div');
  headCenter.className = 'topbar-group';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.className = 'tb-btn tb-icon-btn tb-flat';
  undoBtn.appendChild(createIcon('undo', 14));
  undoBtn.title = 'Undo (Ctrl+Z)';
  undoBtn.addEventListener('click', () => {
    const prev = undoStack.pop();
    if (!prev) return;
    redoStack.push(structuredClone(layers));
    layers = prev;
    if (selectedId && !layers.some((l) => l.id === selectedId)) setSelectedSingle(layers[0]?.id ?? null);
    render();
  });

  const redoBtn = document.createElement('button');
  redoBtn.type = 'button';
  redoBtn.className = 'tb-btn tb-icon-btn tb-flat';
  redoBtn.appendChild(createIcon('redo', 14));
  redoBtn.title = 'Redo (Ctrl+Y)';
  redoBtn.addEventListener('click', () => {
    const next = redoStack.pop();
    if (!next) return;
    undoStack.push(structuredClone(layers));
    layers = next;
    render();
  });

  const bgSelect = document.createElement('select');
  bgSelect.className = 'tb-select';
  bgSelect.ariaLabel = 'Artboard backdrop';
  for (const opt of [
    { v: 'light', t: 'Light Artboard' },
    { v: 'obsidian', t: 'Dark Artboard' },
    { v: 'checker', t: 'Transparent' },
  ]) {
    const o = document.createElement('option');
    o.value = opt.v;
    o.textContent = opt.t;
    bgSelect.appendChild(o);
  }
  bgSelect.addEventListener('change', () => {
    backdropMode = bgSelect.value as BackdropMode;
    render();
  });

  const zoomSel = document.createElement('select');
  zoomSel.className = 'tb-select';
  zoomSel.ariaLabel = 'Canvas zoom';
  for (const z of [50, 75, 100, 125, 150, 200, 300, 400]) {
    const o = document.createElement('option');
    o.value = String(z);
    o.textContent = `${z}%`;
    if (z === 125) o.selected = true;
    zoomSel.appendChild(o);
  }
  zoomSel.addEventListener('change', () => {
    zoomPercent = Number(zoomSel.value) || 125;
    render();
  });

  const gridBtn = document.createElement('button');
  gridBtn.type = 'button';
  gridBtn.className = 'tb-btn active';
  gridBtn.appendChild(createIcon('grid-snap', 13));
  const gridLbl = document.createElement('span');
  gridLbl.textContent = 'Snap Grid';
  gridBtn.appendChild(gridLbl);
  gridBtn.addEventListener('click', () => {
    showGrid = !showGrid;
    snapToGrid = showGrid;
    gridBtn.classList.toggle('active', showGrid);
    render();
  });

  const artboardPresetSel = document.createElement('select');
  artboardPresetSel.className = 'tb-select';
  artboardPresetSel.ariaLabel = 'Artboard size preset';
  for (const ab of ARTBOARD_PRESETS) {
    const o = document.createElement('option');
    o.value = ab.id;
    o.textContent = ab.label;
    artboardPresetSel.appendChild(o);
  }
  artboardPresetSel.addEventListener('change', () => {
    const found = ARTBOARD_PRESETS.find((p) => p.id === artboardPresetSel.value);
    if (found) {
      artboardW = found.w;
      artboardH = found.h;
      if (artboardW >= 800) {
        zoomPercent = 50;
        zoomSel.value = '50';
      }
      render();
    }
  });

  const finishPenBtn = document.createElement('button');
  finishPenBtn.type = 'button';
  finishPenBtn.className = 'tb-btn tb-btn-primary';
  finishPenBtn.hidden = true;
  finishPenBtn.textContent = 'Close / Finish Path';

  headCenter.append(undoBtn, redoBtn, bgSelect, zoomSel, artboardPresetSel, gridBtn, finishPenBtn);

  const headRight = document.createElement('div');
  headRight.className = 'topbar-group';

  const dlSvgBtn = document.createElement('button');
  dlSvgBtn.type = 'button';
  dlSvgBtn.className = 'tb-btn';
  dlSvgBtn.textContent = 'SVG';
  dlSvgBtn.addEventListener('click', () => {
    const svg = buildSvgElement(layers, artboardW, artboardH, artboardW, artboardH);
    const raw = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kaalon-vector.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Downloaded kaalon-vector.svg');
  });

  const dlPngBtn = document.createElement('button');
  dlPngBtn.type = 'button';
  dlPngBtn.className = 'tb-btn';
  dlPngBtn.textContent = `PNG ${pngScale}x`;
  dlPngBtn.addEventListener('click', () => {
    const outW = artboardW * pngScale;
    const outH = artboardH * pngScale;
    const svg = buildSvgElement(layers, outW, outH, artboardW, artboardH);
    const raw = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, outW, outH);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pUrl;
          a.download = `kaalon-vector-${outW}x${outH}.png`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(pUrl), 1000);
          onNotify(`Exported ${outW}x${outH} PNG`);
        });
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  const setFaviconBtn = document.createElement('button');
  setFaviconBtn.type = 'button';
  setFaviconBtn.className = 'tb-btn';
  setFaviconBtn.textContent = 'Set Favicon';
  setFaviconBtn.addEventListener('click', () => {
    const svg = buildSvgElement(layers, 64, 64, artboardW, artboardH);
    store.setSiteFavicon(new XMLSerializer().serializeToString(svg));
    onNotify('Saved favicon.svg into active site project');
  });

  const insertBtn = document.createElement('button');
  insertBtn.type = 'button';
  insertBtn.className = 'tb-btn tb-btn-primary';
  insertBtn.textContent = 'Apply Logo to Page';
  insertBtn.addEventListener('click', () => {
    const svg = buildSvgElement(layers, Math.min(240, artboardW), Math.round(Math.min(240, artboardW) * (artboardH / artboardW)), artboardW, artboardH);
    const html = new XMLSerializer().serializeToString(svg);
    store.insertNode({
      id: createNodeId('logo'),
      tag: 'div',
      label: 'Vector Logo',
      attrs: { 'data-kaalon-custom-code': 'true' },
      customCode: { html, css: '', js: '' },
      styles: { desktop: { display: 'inline-flex', padding: '8px' } },
      children: [],
    });
    store.setStudioView('editor');
    onNotify('Inserted vector graphic onto active page');
  });

  headRight.append(dlPngBtn, dlSvgBtn, setFaviconBtn, insertBtn);
  header.append(titleWrap, headCenter, headRight);

  const workspace = document.createElement('div');
  workspace.className = 'logo-page-workspace';

  const toolRail = document.createElement('nav');
  toolRail.className = 'studio-rail logo-tool-rail';
  toolRail.ariaLabel = 'Vector Tools';

  const leftCol = document.createElement('div');
  leftCol.className = 'logo-studio-col';

  const centerCol = document.createElement('div');
  centerCol.className = 'logo-studio-stage';
  centerCol.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomPercent = Math.max(25, Math.min(400, zoomPercent + (e.deltaY < 0 ? 15 : -15)));
        render();
      }
    },
    { passive: false }
  );

  const rightCol = document.createElement('div');
  rightCol.className = 'logo-studio-col logo-right-col';

  workspace.append(toolRail, leftCol, centerCol, rightCol);
  pageEl.append(header, workspace);

  const TOOLS: { id: VectorTool; icon: IconName; label: string }[] = [
    { id: 'select', icon: 'cursor-select', label: 'Selection Tool (V)' },
    { id: 'anchor', icon: 'anchor-node', label: 'Direct Anchor Tool (A)' },
    { id: 'pen', icon: 'pen-tool', label: 'Pen Path Tool (P)' },
    { id: 'pencil', icon: 'heading', label: 'Freehand Pencil Tool (N)' },
    { id: 'rect', icon: 'shape-rect', label: 'Rectangle Tool (M)' },
    { id: 'roundrect', icon: 'container', label: 'Rounded Rectangle Tool (U)' },
    { id: 'circle', icon: 'shape-ellipse', label: 'Ellipse Tool (L)' },
    { id: 'polygon', icon: 'shape-poly', label: 'Polygon Tool (Y)' },
    { id: 'star', icon: 'star', label: 'Star Tool (S)' },
    { id: 'line', icon: 'shape-line', label: 'Line Segment Tool (\\)' },
    { id: 'arc', icon: 'code', label: 'Curved Arc Tool (C)' },
    { id: 'text', icon: 'type-tool', label: 'Vector Type Tool (T)' },
    { id: 'eyedropper', icon: 'eyedropper', label: 'Eyedropper Color Sampler (I)' },
    { id: 'gradient', icon: 'surface', label: 'Toggle Gradient Fill (G)' },
    { id: 'eraser', icon: 'trash', label: 'Delete Clicked Layer (E)' },
    { id: 'artboard', icon: 'layout', label: 'Artboard Settings (O)' },
    { id: 'hand', icon: 'panel-left', label: 'Hand Pan Tool (H)' },
    { id: 'zoom', icon: 'zoom-in', label: 'Zoom Tool (Z)' },
  ];

  function commitPenPath(): void {
    if (penPoints.length >= 2) {
      pushHistory();
      const parts = penPoints.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x} ${pt.y}`);
      const layer = makeLayer({
        name: 'Custom Path',
        kind: 'path',
        x: 0,
        y: 0,
        w: 160,
        h: 160,
        fill: '#3b82f6',
        fillMode: 'none',
        stroke: '#3b82f6',
        strokeWidth: 6,
        d: parts.join(' '),
      });
      layers.push(layer);
      setSelectedSingle(layer.id);
      onNotify(`Created custom vector path (${penPoints.length} anchors)`);
    }
    penPoints = [];
    activeTool = 'select';
    render();
  }

  finishPenBtn.addEventListener('click', commitPenPath);

  function runPathfinder(op: 'unite' | 'minus' | 'intersect' | 'exclude'): void {
    const selectedLayers = layers.filter((l) => selectedIds.includes(l.id));
    if (selectedLayers.length < 2) {
      onNotify('Shift+Click 2 or more layers to run Pathfinder');
      return;
    }
    pushHistory();
    const base = selectedLayers[0];
    const dParts = selectedLayers.map((l) => layerToSvgPathD(l));
    let nextD = dParts.join(' ');
    let fillRule: 'nonzero' | 'evenodd' = 'nonzero';
    if (op === 'exclude' || op === 'minus') {
      fillRule = 'evenodd';
    } else if (op === 'intersect') {
      nextD = dParts[dParts.length - 1];
      fillRule = 'evenodd';
    }
    const merged = makeLayer({
      ...structuredClone(base),
      id: uid('pf'),
      name: `${op.toUpperCase()} Shape`,
      kind: 'path',
      d: nextD,
      fillRule,
    });
    const removeSet = new Set(selectedIds);
    layers = layers.filter((l) => !removeSet.has(l.id));
    layers.push(merged);
    setSelectedSingle(merged.id);
    onNotify(`Pathfinder ${op} applied`);
    render();
  }

  function addPresetShape(preset: string): void {
    pushHistory();
    const cx = Math.round(artboardW / 2);
    const cy = Math.round(artboardH / 2);
    let layer: VectorLayer;
    if (preset === 'rect') {
      layer = makeLayer({ name: 'Rectangle', kind: 'rect', x: cx - 60, y: cy - 60, w: 120, h: 120, rx: 14 });
    } else if (preset === 'circle') {
      layer = makeLayer({ name: 'Ellipse', kind: 'circle', x: cx, y: cy, w: 120, h: 120, rx: 0 });
    } else if (preset === 'triangle') {
      layer = makeLayer({ name: 'Triangle', kind: 'polygon', x: cx, y: cy, w: 120, h: 120, points: makePolyPoints(cx, cy, 64, 3) });
    } else if (preset === 'hexagon') {
      layer = makeLayer({ name: 'Hexagon', kind: 'polygon', x: cx, y: cy, w: 128, h: 128, points: makePolyPoints(cx, cy, 64, 6) });
    } else if (preset === 'star') {
      layer = makeLayer({ name: 'Star', kind: 'polygon', x: cx, y: cy, w: 128, h: 128, points: makeStarPoints(cx, cy, 64, 28, 5) });
    } else if (preset === 'line') {
      layer = makeLayer({ name: 'Line', kind: 'line', x: cx - 72, y: cy, w: 144, h: 0, fillMode: 'none', fill: 'none', stroke: '#3b82f6', strokeWidth: 8 });
    } else if (preset === 'arc') {
      layer = makeLayer({ name: 'Arc Path', kind: 'path', x: cx - 80, y: cy - 40, w: 160, h: 100, fillMode: 'none', fill: 'none', stroke: '#3b82f6', strokeWidth: 10, d: `M${cx - 80} ${cy + 40} Q${cx} ${cy - 80} ${cx + 80} ${cy + 40}` });
    } else {
      layer = makeLayer({ name: 'Type', kind: 'text', x: cx, y: cy + 28, w: 96, h: 96, fill: '#f8fafc', text: 'K', fontWeight: '700' });
    }
    layers.push(layer);
    setSelectedSingle(layer.id);
    render();
  }

  function render(): void {
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;
    finishPenBtn.hidden = activeTool !== 'pen' || penPoints.length < 2;
    dlPngBtn.textContent = `PNG ${pngScale}x`;

    // 0. Vector Tool Rail
    toolRail.replaceChildren();
    for (const tool of TOOLS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rail-btn' + (activeTool === tool.id ? ' active' : '');
      b.title = tool.label;
      b.ariaLabel = tool.label;
      b.appendChild(createIcon(tool.icon, 15));
      b.addEventListener('click', () => {
        activeTool = tool.id;
        if (tool.id === 'artboard') rightTab = 'artboard';
        if (tool.id === 'gradient') rightTab = 'appearance';
        if (tool.id !== 'pen') penPoints = [];
        render();
      });
      toolRail.appendChild(b);
    }

    // 1. Left Column: Templates, Shapes, Layer Stack, Brand Library
    leftCol.replaceChildren();
    const tmplLabel = document.createElement('div');
    tmplLabel.className = 'section-label';
    tmplLabel.textContent = 'Templates';
    const tmplRow = document.createElement('div');
    tmplRow.className = 'blocks-grid';
    for (const t of [
      { id: 'kaalon', label: 'Kaalon Mark' },
      { id: 'monogram', label: 'Monogram' },
      { id: 'grid', label: 'Grid Mark' },
      { id: 'emblem', label: 'Hex Star' },
      { id: 'blank', label: 'Blank' },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tb-btn';
      b.textContent = t.label;
      b.addEventListener('click', () => {
        pushHistory();
        artboardW = 256;
        artboardH = 256;
        artboardPresetSel.value = 'icon-256';
        layers = getTemplateLayers(t.id);
        setSelectedSingle(layers[0]?.id ?? null);
        render();
      });
      tmplRow.appendChild(b);
    }

    const addLabel = document.createElement('div');
    addLabel.className = 'section-label';
    addLabel.textContent = 'Vector Primitives';
    const addGrid = document.createElement('div');
    addGrid.className = 'blocks-grid';
    for (const s of [
      { id: 'rect', label: 'Rect' },
      { id: 'circle', label: 'Ellipse' },
      { id: 'triangle', label: 'Triangle' },
      { id: 'hexagon', label: 'Hexagon' },
      { id: 'star', label: 'Star' },
      { id: 'line', label: 'Line' },
      { id: 'arc', label: 'Arc' },
      { id: 'text', label: 'Type' },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tb-btn';
      b.textContent = s.label;
      b.addEventListener('click', () => addPresetShape(s.id));
      addGrid.appendChild(b);
    }

    const layerLabel = document.createElement('div');
    layerLabel.className = 'section-label';
    layerLabel.textContent = `Layers (${layers.length}) — Shift+Click to Multi-Select`;
    const layerList = document.createElement('div');
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      const isSel = selectedIds.includes(l.id);
      const row = document.createElement('div');
      row.className = 'file-row' + (isSel ? ' active' : '');
      const span = document.createElement('span');
      span.style.overflow = 'hidden';
      span.style.textOverflow = 'ellipsis';
      span.textContent = l.name;
      row.appendChild(span);
      row.addEventListener('click', (ev) => {
        if (ev.shiftKey) {
          if (selectedIds.includes(l.id)) {
            selectedIds = selectedIds.filter((x) => x !== l.id);
            selectedId = selectedIds[selectedIds.length - 1] ?? null;
          } else {
            selectedIds = [...selectedIds, l.id];
            selectedId = l.id;
          }
        } else {
          setSelectedSingle(l.id);
        }
        render();
      });

      const acts = document.createElement('span');
      acts.style.display = 'inline-flex';
      acts.style.gap = '3px';
      const visBtn = document.createElement('button');
      visBtn.type = 'button';
      visBtn.className = 'file-del-btn';
      visBtn.appendChild(createIcon(l.visible ? 'eye' : 'eye-off', 11));
      visBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pushHistory();
        l.visible = !l.visible;
        render();
      });
      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'file-del-btn';
      lockBtn.appendChild(createIcon(l.locked ? 'lock' : 'unlock', 11));
      lockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pushHistory();
        l.locked = !l.locked;
        render();
      });
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'file-del-btn';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pushHistory();
        layers = layers.filter((x) => x.id !== l.id);
        selectedIds = selectedIds.filter((x) => x !== l.id);
        if (selectedId === l.id) selectedId = selectedIds[0] ?? layers[0]?.id ?? null;
        render();
      });
      acts.append(visBtn, lockBtn, delBtn);
      row.appendChild(acts);
      layerList.appendChild(row);
    }

    const libHead = document.createElement('div');
    libHead.className = 'section-label';
    libHead.style.marginTop = '10px';
    libHead.textContent = 'Brand Library';
    const libActions = document.createElement('div');
    libActions.className = 'logo-lib-actions';
    const saveMarkBtn = document.createElement('button');
    saveMarkBtn.type = 'button';
    saveMarkBtn.className = 'tb-btn tb-btn-primary';
    saveMarkBtn.textContent = 'Save Vector';
    saveMarkBtn.addEventListener('click', () => {
      const siteTitle = store.getState().project.manifest.name || 'Brand';
      const svgRaw = serializeVectorDocumentSvg(layers, artboardW, artboardH);
      const asset = createBrandAssetFromSvg(`${siteTitle} Mark`, svgRaw, 'logo', layers);
      upsertSavedBrandAsset(asset);
      store.saveBrandAsset(asset);
      onNotify(`Saved "${asset.name}" to Brand Library`);
      render();
    });
    const importSvgLbl = document.createElement('label');
    importSvgLbl.className = 'tb-btn';
    importSvgLbl.textContent = 'Import SVG';
    const importSvgIn = document.createElement('input');
    importSvgIn.type = 'file';
    importSvgIn.accept = '.svg,image/svg+xml';
    importSvgIn.hidden = true;
    importSvgIn.addEventListener('change', () => {
      const file = importSvgIn.files?.[0];
      if (!file) return;
      void file.text().then((raw) => {
        const clean = sanitizeSvgMarkup(raw);
        const asset = createBrandAssetFromSvg(file.name.replace(/\.svg$/i, ''), clean, 'icon');
        upsertSavedBrandAsset(asset);
        store.saveBrandAsset(asset);
        onNotify(`Imported "${asset.name}" to Brand Library`);
        render();
      });
    });
    importSvgLbl.appendChild(importSvgIn);
    libActions.append(saveMarkBtn, importSvgLbl);

    const libList = document.createElement('div');
    libList.className = 'logo-lib-list';
    const projAssets = store.getState().project.brandAssets ?? [];
    const globalAssets = loadSavedBrandAssets();
    const seenIds = new Set<string>();
    const combinedAssets = [...projAssets, ...globalAssets].filter((a) => {
      if (seenIds.has(a.id)) return false;
      seenIds.add(a.id);
      return true;
    });
    for (const asset of combinedAssets) {
      const card = document.createElement('div');
      card.className = 'logo-lib-card';
      const thumb = document.createElement('div');
      thumb.className = 'logo-lib-thumb';
      const parsedDoc = new DOMParser().parseFromString(sanitizeSvgMarkup(asset.svg), 'image/svg+xml');
      if (parsedDoc.documentElement && parsedDoc.documentElement.nodeName.toLowerCase() === 'svg') {
        thumb.appendChild(document.importNode(parsedDoc.documentElement, true));
      }
      const meta = document.createElement('div');
      meta.className = 'logo-lib-meta';
      const nm = document.createElement('div');
      nm.className = 'logo-lib-name';
      nm.textContent = asset.name;
      const rowBtns = document.createElement('div');
      rowBtns.className = 'logo-lib-row-btns';
      if (asset.layersJson) {
        try {
          const parsedLayers = JSON.parse(asset.layersJson) as VectorLayer[];
          if (Array.isArray(parsedLayers) && parsedLayers.length > 0) {
            const loadBtn = document.createElement('button');
            loadBtn.type = 'button';
            loadBtn.className = 'file-del-btn';
            loadBtn.textContent = 'Edit';
            loadBtn.addEventListener('click', () => {
              pushHistory();
              layers = structuredClone(parsedLayers);
              setSelectedSingle(layers[0]?.id ?? null);
              render();
            });
            rowBtns.appendChild(loadBtn);
          }
        } catch {}
      }
      const delAssetBtn = document.createElement('button');
      delAssetBtn.type = 'button';
      delAssetBtn.className = 'file-del-btn';
      delAssetBtn.textContent = '×';
      delAssetBtn.addEventListener('click', () => {
        deleteSavedBrandAsset(asset.id);
        store.removeBrandAsset(asset.id);
        render();
      });
      rowBtns.appendChild(delAssetBtn);
      meta.append(nm, rowBtns);
      card.append(thumb, meta);
      libList.appendChild(card);
    }

    leftCol.append(tmplLabel, tmplRow, addLabel, addGrid, layerLabel, layerList, libHead, libActions, libList);

    // 2. Center Interactive Artboard + 2D Rulers + Multi-Tool Creation + Anchors
    centerCol.replaceChildren();
    const scaleFactor = zoomPercent / 100;
    const dispW = Math.round(artboardW * scaleFactor);
    const dispH = Math.round(artboardH * scaleFactor);

    const rulerWrap = document.createElement('div');
    rulerWrap.className = 'logo-ruler-wrap';

    const rulerCorner = document.createElement('div');
    rulerCorner.className = 'logo-ruler-corner';

    const topRuler = document.createElement('div');
    topRuler.className = 'logo-ruler-top';
    topRuler.style.width = `${dispW}px`;
    for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
      const sp = document.createElement('span');
      sp.textContent = String(Math.round(artboardW * frac));
      topRuler.appendChild(sp);
    }

    const leftRuler = document.createElement('div');
    leftRuler.className = 'logo-ruler-left';
    leftRuler.style.height = `${dispH}px`;
    for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
      const sp = document.createElement('span');
      sp.textContent = String(Math.round(artboardH * frac));
      leftRuler.appendChild(sp);
    }

    const board = document.createElement('div');
    board.className = `logo-canvas-board backdrop-${backdropMode}` + (showGrid ? ' has-grid' : '');
    board.style.width = `${dispW}px`;
    board.style.height = `${dispH}px`;
    board.style.cursor =
      activeTool === 'select' || activeTool === 'anchor'
        ? 'default'
        : activeTool === 'eyedropper'
          ? 'copy'
          : activeTool === 'hand'
            ? 'grab'
            : 'crosshair';

    const guideX = document.createElement('div');
    guideX.className = 'logo-axis-guide-x';
    guideX.hidden = true;
    const guideY = document.createElement('div');
    guideY.className = 'logo-axis-guide-y';
    guideY.hidden = true;

    const svgEl = buildSvgElement(layers, dispW, dispH, artboardW, artboardH, (id, ev) => {
      ev.stopPropagation();
      if (activeTool === 'eraser') {
        pushHistory();
        layers = layers.filter((x) => x.id !== id);
        setSelectedSingle(layers[0]?.id ?? null);
        render();
        return;
      }
      if (activeTool === 'eyedropper') {
        const picked = layers.find((x) => x.id === id);
        if (picked) {
          const selLayer = layers.find((x) => x.id === selectedId);
          if (selLayer && picked.id !== selLayer.id) {
            pushHistory();
            selLayer.fill = picked.fill;
            selLayer.fillMode = picked.fillMode;
          }
          navigator.clipboard?.writeText(picked.fill).catch(() => {});
          onNotify(`Sampled color ${picked.fill}`);
          activeTool = 'select';
          render();
        }
        return;
      }
      if (activeTool === 'gradient') {
        const target = layers.find((x) => x.id === id);
        if (target) {
          pushHistory();
          target.fillMode = target.fillMode === 'gradient' ? 'radial' : 'gradient';
          setSelectedSingle(id);
          render();
        }
        return;
      }
      if (activeTool !== 'select' && activeTool !== 'anchor') return;

      if (ev.shiftKey) {
        if (!selectedIds.includes(id)) selectedIds = [...selectedIds, id];
        selectedId = id;
        render();
        return;
      }
      setSelectedSingle(id);
      const target = layers.find((x) => x.id === id);
      if (!target || target.locked) {
        render();
        return;
      }
      pushHistory();
      const startX = ev.clientX;
      const startY = ev.clientY;
      let prevDx = 0;
      let prevDy = 0;
      const invX = artboardW / Math.max(1, dispW);
      const invY = artboardH / Math.max(1, dispH);

      const onMove = (mv: PointerEvent) => {
        let totalDx = (mv.clientX - startX) * invX;
        let totalDy = (mv.clientY - startY) * invY;
        if (snapToGrid) {
          totalDx = Math.round(totalDx / 4) * 4;
          totalDy = Math.round(totalDy / 4) * 4;
        }
        const deltaX = totalDx - prevDx;
        const deltaY = totalDy - prevDy;
        if (deltaX === 0 && deltaY === 0) return;
        prevDx = totalDx;
        prevDy = totalDy;
        translateLayer(target, deltaX, deltaY);

        const b = getLayerBounds(target);
        guideX.hidden = Math.abs(b.x + b.w / 2 - artboardW / 2) > 4;
        guideY.hidden = Math.abs(b.y + b.h / 2 - artboardH / 2) > 4;
        renderArtboardOnly();
      };
      const onUp = () => {
        guideX.hidden = true;
        guideY.hidden = true;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        render();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    board.addEventListener('pointerdown', (ev) => {
      if (activeTool === 'select' || activeTool === 'anchor' || activeTool === 'eyedropper' || activeTool === 'eraser' || activeTool === 'gradient') return;
      if (activeTool === 'hand') {
        const sx = ev.clientX;
        const sy = ev.clientY;
        const origL = centerCol.scrollLeft;
        const origT = centerCol.scrollTop;
        const onPanMove = (mv: PointerEvent) => {
          centerCol.scrollLeft = origL - (mv.clientX - sx);
          centerCol.scrollTop = origT - (mv.clientY - sy);
        };
        const onPanUp = () => {
          window.removeEventListener('pointermove', onPanMove);
          window.removeEventListener('pointerup', onPanUp);
        };
        window.addEventListener('pointermove', onPanMove);
        window.addEventListener('pointerup', onPanUp);
        return;
      }
      if (activeTool === 'zoom') {
        zoomPercent = ev.altKey ? Math.max(25, zoomPercent - 25) : Math.min(400, zoomPercent + 25);
        zoomSel.value = String(zoomPercent);
        render();
        return;
      }

      const rect = board.getBoundingClientRect();
      const invX = artboardW / Math.max(1, dispW);
      const invY = artboardH / Math.max(1, dispH);
      const step = snapToGrid ? 4 : 1;
      const toCoord = (cx: number, cy: number) => ({
        x: Math.max(0, Math.min(artboardW, Math.round(((cx - rect.left) * invX) / step) * step)),
        y: Math.max(0, Math.min(artboardH, Math.round(((cy - rect.top) * invY) / step) * step)),
      });
      const pt = toCoord(ev.clientX, ev.clientY);

      if (activeTool === 'pen') {
        penPoints.push(pt);
        render();
        return;
      }

      if (activeTool === 'pencil') {
        pencilPoints = [pt];
        const onPenMove = (mv: PointerEvent) => {
          const nextPt = toCoord(mv.clientX, mv.clientY);
          const prevPt = pencilPoints[pencilPoints.length - 1];
          if (Math.hypot(nextPt.x - prevPt.x, nextPt.y - prevPt.y) >= 4) {
            pencilPoints.push(nextPt);
          }
        };
        const onPenUp = () => {
          window.removeEventListener('pointermove', onPenMove);
          window.removeEventListener('pointerup', onPenUp);
          if (pencilPoints.length >= 2) {
            pushHistory();
            const dStr = pencilPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
            const strokeL = makeLayer({
              name: 'Freehand Stroke',
              kind: 'path',
              x: pencilPoints[0].x,
              y: pencilPoints[0].y,
              w: 120,
              h: 120,
              fillMode: 'none',
              fill: 'none',
              stroke: '#3b82f6',
              strokeWidth: 5,
              d: dStr,
            });
            layers.push(strokeL);
            setSelectedSingle(strokeL.id);
          }
          pencilPoints = [];
          render();
        };
        window.addEventListener('pointermove', onPenMove);
        window.addEventListener('pointerup', onPenUp);
        return;
      }

      pushHistory();
      let created: VectorLayer;
      const sz = Math.round(Math.min(artboardW, artboardH) * 0.36);
      if (activeTool === 'rect') {
        created = makeLayer({ name: 'Rectangle', kind: 'rect', x: pt.x - Math.round(sz / 2), y: pt.y - Math.round(sz / 2), w: sz, h: sz, rx: 0 });
      } else if (activeTool === 'roundrect') {
        created = makeLayer({ name: 'Rounded Rect', kind: 'rect', x: pt.x - Math.round(sz / 2), y: pt.y - Math.round(sz / 2), w: sz, h: sz, rx: 18 });
      } else if (activeTool === 'circle') {
        created = makeLayer({ name: 'Ellipse', kind: 'circle', x: pt.x, y: pt.y, w: sz, h: sz, rx: 0 });
      } else if (activeTool === 'polygon') {
        created = makeLayer({ name: 'Polygon', kind: 'polygon', x: pt.x, y: pt.y, w: sz, h: sz, points: makePolyPoints(pt.x, pt.y, Math.round(sz / 2), 6) });
      } else if (activeTool === 'star') {
        created = makeLayer({ name: 'Star', kind: 'polygon', x: pt.x, y: pt.y, w: sz, h: sz, points: makeStarPoints(pt.x, pt.y, Math.round(sz / 2), Math.round(sz * 0.22), 5) });
      } else if (activeTool === 'line') {
        created = makeLayer({ name: 'Line', kind: 'line', x: pt.x - Math.round(sz / 2), y: pt.y, w: sz, h: 0, fillMode: 'none', fill: 'none', stroke: '#3b82f6', strokeWidth: 8 });
      } else if (activeTool === 'arc') {
        created = makeLayer({ name: 'Arc', kind: 'path', x: pt.x, y: pt.y, w: sz, h: sz, fillMode: 'none', fill: 'none', stroke: '#3b82f6', strokeWidth: 8, d: `M${pt.x - Math.round(sz / 2)} ${pt.y + 20} Q${pt.x} ${pt.y - Math.round(sz * 0.6)} ${pt.x + Math.round(sz / 2)} ${pt.y + 20}` });
      } else {
        created = makeLayer({ name: 'Type', kind: 'text', x: pt.x, y: pt.y + 20, w: Math.round(sz * 0.8), h: Math.round(sz * 0.8), fill: '#f8fafc', text: 'K', fontWeight: '700' });
      }
      layers.push(created);
      setSelectedSingle(created.id);
      activeTool = 'select';
      render();
    });

    board.addEventListener('dblclick', () => {
      if (activeTool === 'pen' && penPoints.length >= 2) commitPenPath();
    });

    const overlay = document.createElement('div');
    overlay.className = 'logo-selection-overlay';

    const anchorLayer = document.createElement('div');
    anchorLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:6;';

    const renderArtboardOnly = () => {
      const nextSvg = buildSvgElement(layers, dispW, dispH, artboardW, artboardH);
      svgEl.replaceChildren(...Array.from(nextSvg.childNodes));
      positionOverlay();
    };

    const positionOverlay = () => {
      overlay.replaceChildren();
      anchorLayer.replaceChildren();
      const sel = layers.find((x) => x.id === selectedId && x.visible && !x.locked);
      if (!sel) {
        overlay.hidden = true;
        return;
      }
      const sx = dispW / Math.max(1, artboardW);
      const sy = dispH / Math.max(1, artboardH);

      if (activeTool === 'anchor' && sel.kind === 'polygon' && sel.points) {
        overlay.hidden = true;
        const pts = parsePolygonPoints(sel.points);
        pts.forEach((p, idx) => {
          const handle = document.createElement('div');
          handle.className = 'logo-anchor-node';
          handle.style.pointerEvents = 'auto';
          handle.style.left = `${p.x * sx}px`;
          handle.style.top = `${p.y * sy}px`;
          handle.addEventListener('pointerdown', (ev) => {
            ev.stopPropagation();
            pushHistory();
            const startX = ev.clientX;
            const startY = ev.clientY;
            const origX = p.x;
            const origY = p.y;
            const onMove = (mv: PointerEvent) => {
              pts[idx] = {
                x: Math.round(origX + (mv.clientX - startX) / sx),
                y: Math.round(origY + (mv.clientY - startY) / sy),
              };
              sel.points = pts.map((q) => `${q.x},${q.y}`).join(' ');
              renderArtboardOnly();
            };
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
              render();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          });
          anchorLayer.appendChild(handle);
        });
        return;
      }

      overlay.hidden = false;
      const b = getLayerBounds(sel);
      overlay.style.left = `${b.x * sx}px`;
      overlay.style.top = `${b.y * sy}px`;
      overlay.style.width = `${Math.max(12, b.w * sx)}px`;
      overlay.style.height = `${Math.max(12, b.h * sy)}px`;

      const knobPositions: { cls: string; dxMult: number; dyMult: number; left: string; top: string; cursor: string }[] = [
        { cls: 'tl', dxMult: -1, dyMult: -1, left: '-4px', top: '-4px', cursor: 'nwse-resize' },
        { cls: 'tr', dxMult: 1, dyMult: -1, left: 'calc(100% - 4px)', top: '-4px', cursor: 'nesw-resize' },
        { cls: 'bl', dxMult: -1, dyMult: 1, left: '-4px', top: 'calc(100% - 4px)', cursor: 'nesw-resize' },
        { cls: 'br', dxMult: 1, dyMult: 1, left: 'calc(100% - 4px)', top: 'calc(100% - 4px)', cursor: 'nwse-resize' },
      ];
      for (const kp of knobPositions) {
        const knob = document.createElement('div');
        knob.className = 'logo-handle-box';
        knob.style.left = kp.left;
        knob.style.top = kp.top;
        knob.style.cursor = kp.cursor;
        knob.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          pushHistory();
          const stX = ev.clientX;
          const stY = ev.clientY;
          const ow = sel.w;
          const oh = sel.h;
          const onMove = (mv: PointerEvent) => {
            sel.w = Math.max(8, Math.round(ow + (mv.clientX - stX) * (1 / sx) * kp.dxMult));
            sel.h = Math.max(8, Math.round(oh + (mv.clientY - stY) * (1 / sy) * kp.dyMult));
            renderArtboardOnly();
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            render();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
        overlay.appendChild(knob);
      }

      const rotKnob = document.createElement('div');
      rotKnob.className = 'logo-handle-rot';
      rotKnob.title = 'Drag to rotate';
      rotKnob.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        pushHistory();
        const rect = board.getBoundingClientRect();
        const rcx = rect.left + (b.x + b.w / 2) * sx;
        const rcy = rect.top + (b.y + b.h / 2) * sy;
        const onMove = (mv: PointerEvent) => {
          sel.rotation = Math.round((Math.atan2(mv.clientY - rcy, mv.clientX - rcx) * 180) / Math.PI + 90);
          renderArtboardOnly();
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          render();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
      overlay.appendChild(rotKnob);
    };

    board.append(svgEl, guideX, guideY, overlay, anchorLayer);
    positionOverlay();

    rulerWrap.append(rulerCorner, topRuler, leftRuler, board);

    const previewStrip = document.createElement('div');
    previewStrip.className = 'logo-size-strip';
    for (const sz of [16, 24, 32, 48]) {
      const item = document.createElement('div');
      item.className = 'logo-size-item';
      item.appendChild(buildSvgElement(layers, sz, sz, artboardW, artboardH));
      const cap = document.createElement('span');
      cap.textContent = `${sz}px`;
      item.appendChild(cap);
      previewStrip.appendChild(item);
    }
    centerCol.append(rulerWrap, previewStrip);

    // 3. Right Dock: Tabbed Properties, Appearance & Swatches, Artboard & Export
    rightCol.replaceChildren();
    const tabBar = document.createElement('div');
    tabBar.className = 'logo-right-tabs';
    for (const rt of [
      { id: 'properties' as const, label: 'Transform' },
      { id: 'appearance' as const, label: 'Appearance' },
      { id: 'artboard' as const, label: 'Artboard' },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'logo-right-tab' + (rightTab === rt.id ? ' active' : '');
      b.textContent = rt.label;
      b.addEventListener('click', () => {
        rightTab = rt.id;
        render();
      });
      tabBar.appendChild(b);
    }
    rightCol.appendChild(tabBar);

    const numField = (label: string, val: number, onSet: (n: number) => void) => {
      const wrap = document.createElement('div');
      wrap.className = 'prop-field';
      const lbl = document.createElement('label');
      lbl.textContent = label;
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.className = 'prop-input';
      inp.value = String(val);
      inp.addEventListener('input', () => {
        onSet(Number(inp.value) || 0);
        renderArtboardOnly();
      });
      wrap.append(lbl, inp);
      return wrap;
    };

    const strField = (label: string, val: string, onSet: (s: string) => void) => {
      const wrap = document.createElement('div');
      wrap.className = 'prop-field';
      const lbl = document.createElement('label');
      lbl.textContent = label;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'prop-input';
      inp.value = val;
      inp.addEventListener('input', () => {
        onSet(inp.value);
        renderArtboardOnly();
      });
      wrap.append(lbl, inp);
      return wrap;
    };

    if (rightTab === 'artboard') {
      const abTitle = document.createElement('div');
      abTitle.className = 'section-label';
      abTitle.textContent = `Artboard (${artboardW} × ${artboardH})`;
      const abGrid = document.createElement('div');
      abGrid.className = 'prop-grid';
      abGrid.append(
        numField('Artboard Width', artboardW, (n) => { artboardW = Math.max(16, Math.min(2400, n)); }),
        numField('Artboard Height', artboardH, (n) => { artboardH = Math.max(16, Math.min(2400, n)); })
      );
      const scaleWrap = document.createElement('div');
      scaleWrap.className = 'prop-field';
      const scLbl = document.createElement('label');
      scLbl.textContent = 'PNG Export Multiplier';
      const scSeg = document.createElement('div');
      scSeg.className = 'icon-toggle-group';
      for (const m of [1, 2, 4]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'icon-toggle-btn' + (pngScale === m ? ' active' : '');
        b.textContent = `${m}x (${artboardW * m}px)`;
        b.addEventListener('click', () => {
          pngScale = m;
          render();
        });
        scSeg.appendChild(b);
      }
      scaleWrap.append(scLbl, scSeg);
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'tb-btn';
      applyBtn.textContent = 'Refresh Artboard';
      applyBtn.addEventListener('click', () => render());
      rightCol.append(abTitle, abGrid, scaleWrap, applyBtn);
      return;
    }

    const sel = layers.find((l) => l.id === selectedId);
    if (!sel) {
      const empty = document.createElement('div');
      empty.className = 'inspector-empty';
      empty.textContent = 'Select or draw a vector layer to edit geometry, Pathfinder, Swatches, and Blend Modes.';
      rightCol.appendChild(empty);
      return;
    }

    if (rightTab === 'properties') {
      const pTitle = document.createElement('div');
      pTitle.className = 'section-label';
      pTitle.textContent = selectedIds.length > 1 ? `Multi-Selected (${selectedIds.length})` : `Layer: ${sel.name}`;

      // 6-Way Artboard Align
      const alignHead = document.createElement('div');
      alignHead.className = 'section-label';
      alignHead.textContent = 'Align to Artboard';
      const alignRow = document.createElement('div');
      alignRow.className = 'icon-toggle-group';
      for (const a of [
        { l: 'Left', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, -b.x, 0); } },
        { l: 'H-Ctr', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, artboardW / 2 - (b.x + b.w / 2), 0); } },
        { l: 'Right', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, artboardW - (b.x + b.w), 0); } },
        { l: 'Top', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, 0, -b.y); } },
        { l: 'V-Ctr', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, 0, artboardH / 2 - (b.y + b.h / 2)); } },
        { l: 'Bot', fn: () => { const b = getLayerBounds(sel); translateLayer(sel, 0, artboardH - (b.y + b.h)); } },
      ]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'icon-toggle-btn';
        btn.textContent = a.l;
        btn.addEventListener('click', () => {
          pushHistory();
          a.fn();
          render();
        });
        alignRow.appendChild(btn);
      }

      // Pathfinder Shape Modes
      const pfHead = document.createElement('div');
      pfHead.className = 'section-label';
      pfHead.textContent = 'Pathfinder (Select 2+ Layers)';
      const pfGrid = document.createElement('div');
      pfGrid.className = 'logo-pathfinder-grid';
      for (const pf of [
        { id: 'unite' as const, l: 'Unite' },
        { id: 'minus' as const, l: 'Minus' },
        { id: 'intersect' as const, l: 'Intersect' },
        { id: 'exclude' as const, l: 'Exclude' },
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tb-btn';
        b.style.justifyContent = 'center';
        b.disabled = selectedIds.length < 2;
        b.textContent = pf.l;
        b.addEventListener('click', () => runPathfinder(pf.id));
        pfGrid.appendChild(b);
      }

      const zRow = document.createElement('div');
      zRow.className = 'icon-toggle-group';
      for (const act of [
        { label: 'Front', fn: () => { const idx = layers.findIndex((x) => x.id === sel.id); if (idx >= 0 && idx < layers.length - 1) { pushHistory(); const [m] = layers.splice(idx, 1); layers.push(m); render(); } } },
        { label: 'Back', fn: () => { const idx = layers.findIndex((x) => x.id === sel.id); if (idx > 0) { pushHistory(); const [m] = layers.splice(idx, 1); layers.unshift(m); render(); } } },
        { label: 'Dup', fn: () => { pushHistory(); const c = { ...structuredClone(sel), id: uid('vl'), name: `${sel.name} Copy` }; translateLayer(c, 12, 12); layers.push(c); setSelectedSingle(c.id); render(); } },
        { label: 'Flip H', fn: () => { pushHistory(); sel.flipX = !sel.flipX; render(); } },
        { label: 'Flip V', fn: () => { pushHistory(); sel.flipY = !sel.flipY; render(); } },
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'icon-toggle-btn';
        b.textContent = act.label;
        b.addEventListener('click', act.fn);
        zRow.appendChild(b);
      }

      const grid = document.createElement('div');
      grid.className = 'prop-grid';
      grid.append(
        numField('X', sel.x, (n) => (sel.x = n)),
        numField('Y', sel.y, (n) => (sel.y = n)),
        numField('Width / Size', sel.w, (n) => (sel.w = n)),
        numField('Height', sel.h, (n) => (sel.h = n)),
        numField('Corner Rx', sel.rx, (n) => (sel.rx = n)),
        numField('Rotate°', sel.rotation, (n) => (sel.rotation = n))
      );

      rightCol.append(pTitle, alignHead, alignRow, pfHead, pfGrid, zRow, grid);
      if (sel.kind === 'text') {
        rightCol.append(
          strField('Text', sel.text ?? 'K', (s) => (sel.text = s)),
          strField('Weight', sel.fontWeight ?? '700', (s) => (sel.fontWeight = s))
        );
      }
      if (sel.kind === 'path') {
        rightCol.appendChild(strField('Path d', sel.d ?? '', (s) => (sel.d = s)));
      }
      if (sel.kind === 'polygon') {
        rightCol.appendChild(strField('Polygon Points', sel.points ?? '', (s) => (sel.points = s)));
      }
      return;
    }

    // Appearance & Swatches Tab
    const swHead = document.createElement('div');
    swHead.className = 'ent-row-between';
    const swLbl = document.createElement('span');
    swLbl.className = 'section-label';
    swLbl.style.margin = '0';
    swLbl.textContent = 'Swatches';
    const saveSwBtn = document.createElement('button');
    saveSwBtn.type = 'button';
    saveSwBtn.className = 'tb-btn';
    saveSwBtn.textContent = '+ Save Swatch';
    saveSwBtn.addEventListener('click', () => {
      if (sel.fill && sel.fill !== 'none' && !swatches.includes(sel.fill)) {
        swatches = [...swatches.slice(-20), sel.fill];
        saveCustomSwatches(swatches);
        render();
      }
    });
    swHead.append(swLbl, saveSwBtn);

    const swGrid = document.createElement('div');
    swGrid.className = 'logo-swatch-grid';
    for (const hex of swatches) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'logo-swatch-btn';
      sb.title = `Apply ${hex}`;
      sb.style.background = hex;
      sb.addEventListener('click', () => {
        pushHistory();
        sel.fillMode = 'solid';
        sel.fill = hex;
        render();
      });
      swGrid.appendChild(sb);
    }

    const palRow = document.createElement('div');
    palRow.style.display = 'grid';
    palRow.style.gridTemplateColumns = 'repeat(5, 1fr)';
    palRow.style.gap = '5px';
    for (const preset of COLOR_PRESETS) {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'icon-toggle-btn';
      pBtn.title = `${preset.name} Gradient`;
      pBtn.style.background = `linear-gradient(135deg, ${preset.start}, ${preset.end})`;
      pBtn.style.color = '#0b0c10';
      pBtn.style.fontWeight = '700';
      pBtn.textContent = preset.name.slice(0, 1);
      pBtn.addEventListener('click', () => {
        pushHistory();
        sel.fillMode = 'gradient';
        sel.gradStart = preset.start;
        sel.gradEnd = preset.end;
        render();
      });
      palRow.appendChild(pBtn);
    }

    const fmSeg = document.createElement('div');
    fmSeg.className = 'icon-toggle-group';
    for (const m of ['none', 'solid', 'gradient', 'radial'] as const) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'icon-toggle-btn' + (sel.fillMode === m ? ' active' : '');
      b.textContent = m === 'none' ? 'None' : m === 'solid' ? 'Solid' : m === 'gradient' ? 'Linear' : 'Radial';
      b.addEventListener('click', () => {
        pushHistory();
        sel.fillMode = m;
        render();
      });
      fmSeg.appendChild(b);
    }

    const styleGrid = document.createElement('div');
    styleGrid.className = 'prop-grid';
    if (sel.fillMode === 'solid') {
      styleGrid.append(
        strField('Fill Color', sel.fill, (s) => (sel.fill = s)),
        strField('Stroke Color', sel.stroke, (s) => (sel.stroke = s))
      );
    } else if (sel.fillMode === 'gradient' || sel.fillMode === 'radial') {
      styleGrid.append(
        strField('Start Color', sel.gradStart, (s) => (sel.gradStart = s)),
        strField('End Color', sel.gradEnd, (s) => (sel.gradEnd = s)),
        numField('Angle°', sel.gradAngle, (n) => (sel.gradAngle = n)),
        strField('Stroke Color', sel.stroke, (s) => (sel.stroke = s))
      );
    } else {
      styleGrid.append(strField('Stroke Color', sel.stroke, (s) => (sel.stroke = s)));
    }
    styleGrid.append(
      numField('Stroke W', sel.strokeWidth, (n) => (sel.strokeWidth = n)),
      strField('Dash Array', sel.strokeDash, (s) => (sel.strokeDash = s))
    );

    const blendWrap = document.createElement('div');
    blendWrap.className = 'prop-field';
    const bLbl = document.createElement('label');
    bLbl.textContent = 'Blend Mode';
    const bSel = document.createElement('select');
    bSel.className = 'prop-select';
    for (const bm of ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'difference'] as BlendMode[]) {
      const o = document.createElement('option');
      o.value = bm;
      o.textContent = bm;
      o.selected = (sel.blendMode || 'normal') === bm;
      bSel.appendChild(o);
    }
    bSel.addEventListener('change', () => {
      pushHistory();
      sel.blendMode = bSel.value as BlendMode;
      renderArtboardOnly();
    });
    blendWrap.append(bLbl, bSel);

    const shadowBtn = document.createElement('button');
    shadowBtn.type = 'button';
    shadowBtn.className = 'tb-btn' + (sel.shadow ? ' active' : '');
    shadowBtn.textContent = sel.shadow ? 'Drop Shadow: On' : 'Drop Shadow: Off';
    shadowBtn.addEventListener('click', () => {
      pushHistory();
      sel.shadow = !sel.shadow;
      render();
    });

    const opRange = document.createElement('input');
    opRange.type = 'range';
    opRange.min = '0';
    opRange.max = '100';
    opRange.value = String(Math.round(sel.opacity * 100));
    const opLbl = document.createElement('label');
    opLbl.textContent = `Opacity (${Math.round(sel.opacity * 100)}%)`;
    opRange.addEventListener('input', () => {
      sel.opacity = Number(opRange.value) / 100;
      opLbl.textContent = `Opacity (${opRange.value}%)`;
      renderArtboardOnly();
    });

    rightCol.append(swHead, swGrid, palRow, fmSeg, styleGrid, blendWrap, opLbl, opRange, shadowBtn);
  }

  function open(): void {
    store.setStudioView('brand');
    render();
  }

  function close(): void {
    store.setStudioView('editor');
  }

  window.addEventListener('keydown', (e) => {
    if (store.getState().studioView !== 'brand') return;
    const target = e.target as HTMLElement | null;
    if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT' || target?.isContentEditable) {
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (mod && key === 'z') {
      e.preventDefault();
      if (e.shiftKey) redoBtn.click();
      else undoBtn.click();
      return;
    }
    if (mod && key === 'y') {
      e.preventDefault();
      redoBtn.click();
      return;
    }
    if (e.key === 'Escape' && activeTool === 'pen' && penPoints.length >= 2) {
      e.preventDefault();
      commitPenPath();
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
      e.preventDefault();
      pushHistory();
      const rm = new Set(selectedIds);
      layers = layers.filter((l) => l.locked || !rm.has(l.id));
      setSelectedSingle(layers[0]?.id ?? null);
      render();
      return;
    }
    if (!mod && !e.altKey) {
      const map: Record<string, VectorTool> = {
        v: 'select',
        a: 'anchor',
        p: 'pen',
        n: 'pencil',
        m: 'rect',
        u: 'roundrect',
        l: 'circle',
        y: 'polygon',
        s: 'star',
        '\\': 'line',
        c: 'arc',
        t: 'text',
        i: 'eyedropper',
        g: 'gradient',
        e: 'eraser',
        o: 'artboard',
        h: 'hand',
        z: 'zoom',
      };
      if (map[key]) {
        e.preventDefault();
        activeTool = map[key];
        if (activeTool === 'artboard') rightTab = 'artboard';
        if (activeTool !== 'pen') penPoints = [];
        render();
      }
    }
  });

  window.addEventListener('kaalon:brand-action', (ev) => {
    if (store.getState().studioView !== 'brand') return;
    const action = (ev as CustomEvent<{ action?: string }>).detail?.action;
    const cx = Math.round(artboardW / 2);
    const cy = Math.round(artboardH / 2);
    const sz = Math.round(Math.min(artboardW, artboardH) * 0.36);
    if (action === 'add-rect') {
      pushHistory();
      const created = makeLayer({
        name: 'Rectangle',
        kind: 'rect',
        x: cx - Math.round(sz / 2),
        y: cy - Math.round(sz / 2),
        w: sz,
        h: sz,
        rx: 0,
      });
      layers.push(created);
      setSelectedSingle(created.id);
      render();
    } else if (action === 'add-circle') {
      pushHistory();
      const created = makeLayer({ name: 'Ellipse', kind: 'circle', x: cx, y: cy, w: sz, h: sz, rx: 0 });
      layers.push(created);
      setSelectedSingle(created.id);
      render();
    } else if (action === 'add-text') {
      pushHistory();
      const created = makeLayer({
        name: 'Wordmark',
        kind: 'text',
        x: cx,
        y: cy,
        w: Math.round(artboardW * 0.6),
        h: 48,
        text: 'Kaalon',
        fontFamily: 'Inter, sans-serif',
        fontWeight: '700',
      });
      layers.push(created);
      setSelectedSingle(created.id);
      render();
    } else if (action === 'undo') {
      undoBtn.click();
    } else if (action === 'redo') {
      redoBtn.click();
    } else if (action === 'export-svg') {
      dlSvgBtn.click();
    } else if (action === 'export-png-2x') {
      pngScale = 2;
      dlPngBtn.click();
    }
  });

  render();
  return { element: pageEl, open, close };
}
