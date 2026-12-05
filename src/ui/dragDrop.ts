import { CONTAINER_TAGS, createBlockNode, getSectionDefinition, VOID_TAGS } from '../core/blocks';
import { findNodeById, findParentById, type KaalonStore } from '../core/state';
import type { CanvasNode, StyleMap, ViewportMode } from '../core/types';
import {
  captureFlipRects,
  clearSmartGuidesLayer,
  computeFreeRoamSnap,
  getFrameScale,
  playFlipRects,
  renderGuidesOverlay,
  toFrameBox,
  type RectBox,
} from './freeRoam';

export type DropZone = 'before' | 'inside' | 'after';

export type ActiveDragPayload =
  | { kind: 'block'; blockId: string }
  | { kind: 'node'; nodeId: string }
  | { kind: 'logic'; logicKind: string }
  | { kind: 'logic-move'; stackId: string; blockId: string }
  | { kind: 'reporter'; expr: string };

let activePayload: ActiveDragPayload | null = null;
let dragCallbacksInitialized = false;
let suppressClickUntil = 0;

export function markJustDragged(): void {
  suppressClickUntil = Date.now() + 260;
}

export function wasJustPointerDragged(): boolean {
  return Date.now() < suppressClickUntil;
}

export function setActiveDragPayload(payload: ActiveDragPayload | null): void {
  activePayload = payload;
  if (!dragCallbacksInitialized && typeof window !== 'undefined') {
    dragCallbacksInitialized = true;
    window.addEventListener('dragend', () => {
      activePayload = null;
      document.querySelectorAll('.kaalon-drop-line, .kaalon-drop-box').forEach((el) => {
        (el as HTMLElement).hidden = true;
      });
    });
  }
}

export function getActiveDragPayload(): ActiveDragPayload | null {
  return activePayload;
}

export function clearActiveDragPayload(): void {
  activePayload = null;
}

export function writeCanvasDragData(
  dt: DataTransfer,
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  label: string
): void {
  setActiveDragPayload(payload);
  if (payload.kind === 'block') {
    dt.setData('application/x-kaalon-block', payload.blockId);
    dt.setData('text/plain', `kaalon:block:${payload.blockId}`);
    dt.effectAllowed = 'copy';
  } else {
    dt.setData('application/x-kaalon-node', payload.nodeId);
    dt.setData('text/plain', `kaalon:node:${payload.nodeId}`);
    dt.effectAllowed = 'move';
  }
  attachDragGhost(dt, label);
}

export function readCanvasDragData(
  dt: DataTransfer | null
): { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string } | null {
  if (dt) {
    const bId = dt.getData('application/x-kaalon-block');
    if (bId) return { kind: 'block', blockId: bId };
    const nId = dt.getData('application/x-kaalon-node');
    if (nId) return { kind: 'node', nodeId: nId };
    const txt = dt.getData('text/plain');
    if (txt.startsWith('kaalon:block:')) {
      return { kind: 'block', blockId: txt.slice('kaalon:block:'.length) };
    }
    if (txt.startsWith('kaalon:node:')) {
      return { kind: 'node', nodeId: txt.slice('kaalon:node:'.length) };
    }
  }
  const fallback = getActiveDragPayload();
  if (fallback && (fallback.kind === 'block' || fallback.kind === 'node')) {
    return fallback;
  }
  return null;
}

export function hasCanvasDragData(dt: DataTransfer | null): boolean {
  const fallback = getActiveDragPayload();
  if (fallback && (fallback.kind === 'block' || fallback.kind === 'node')) {
    return true;
  }
  if (!dt) return false;
  const types = Array.from(dt.types);
  return (
    types.includes('application/x-kaalon-block') ||
    types.includes('application/x-kaalon-node') ||
    types.includes('text/plain')
  );
}

export class FloatingDropIndicator {
  private readonly line: HTMLDivElement;
  private readonly badge: HTMLSpanElement;
  private readonly box: HTMLDivElement;
  private readonly boxBadge: HTMLSpanElement;
  private rafId: number | null = null;
  private pending: { rect: DOMRect; zone: DropZone; label?: string } | null = null;

  constructor() {
    document.querySelectorAll('.kaalon-drop-line, .kaalon-drop-box').forEach((stale) => stale.remove());
    this.line = document.createElement('div');
    this.line.className = 'kaalon-drop-line';
    this.line.hidden = true;
    this.badge = document.createElement('span');
    this.badge.className = 'kaalon-drop-badge';
    this.line.appendChild(this.badge);

    this.box = document.createElement('div');
    this.box.className = 'kaalon-drop-box';
    this.box.hidden = true;
    this.boxBadge = document.createElement('span');
    this.boxBadge.className = 'kaalon-drop-box-badge';
    this.box.appendChild(this.boxBadge);

    document.body.append(this.line, this.box);
  }

  show(targetEl: HTMLElement, zone: DropZone, hintLabel?: string, isDanger = false): void {
    this.pending = { rect: targetEl.getBoundingClientRect(), zone, label: hintLabel };
    this.box.classList.toggle('is-delete-zone', isDanger);
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      const item = this.pending;
      if (!item) return;
      const { rect, zone: z, label } = item;
      if (z === 'inside') {
        this.line.hidden = true;
        this.box.hidden = false;
        this.box.style.left = `${rect.left}px`;
        this.box.style.top = `${rect.top}px`;
        this.box.style.width = `${rect.width}px`;
        this.box.style.height = `${rect.height}px`;
        if (label) {
          this.boxBadge.textContent = label;
          this.boxBadge.hidden = false;
        } else {
          this.boxBadge.hidden = true;
        }
      } else {
        this.box.hidden = true;
        this.line.hidden = false;
        const topPos = z === 'before' ? rect.top - 1 : rect.bottom - 1;
        this.line.style.left = `${rect.left}px`;
        this.line.style.width = `${Math.max(24, rect.width)}px`;
        this.line.style.top = `${topPos}px`;
        if (label) {
          this.badge.textContent = label;
          this.badge.hidden = false;
          this.badge.style.top = topPos < 34 ? '6px' : '-24px';
        } else {
          this.badge.hidden = true;
        }
      }
    });
  }

  hide(): void {
    this.pending = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.box.classList.remove('is-delete-zone');
    this.line.hidden = true;
    this.box.hidden = true;
  }
}

export function attachDragGhost(dataTransfer: DataTransfer, label: string): void {
  const ghost = document.createElement('div');
  ghost.className = 'kaalon-drag-ghost';
  ghost.textContent = label;
  document.body.appendChild(ghost);
  try {
    dataTransfer.setDragImage(ghost, 14, 14);
  } catch {
    // Fallback if runtime denies setDragImage
  }
  window.setTimeout(() => ghost.remove(), 60);
}

export function autoScrollContainer(scrollEl: HTMLElement, clientY: number): void {
  const rect = scrollEl.getBoundingClientRect();
  const edge = 48;
  if (clientY < rect.top + edge) {
    const ratio = Math.max(0.2, (rect.top + edge - clientY) / edge);
    scrollEl.scrollTop -= Math.round(14 * ratio);
  } else if (clientY > rect.bottom - edge) {
    const ratio = Math.max(0.2, (clientY - (rect.bottom - edge)) / edge);
    scrollEl.scrollTop += Math.round(14 * ratio);
  }
}

function containsNode(root: CanvasNode, targetId: string): boolean {
  if (root.id === targetId) return true;
  return root.children.some((c) => containsNode(c, targetId));
}

function isTopSectionPayload(
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  pageRoot: CanvasNode
): boolean {
  if (payload.kind === 'block') {
    return Boolean(getSectionDefinition(payload.blockId));
  }
  const top = pageRoot.children.find((c) => c.id === payload.nodeId);
  return Boolean(top && (top.tag === 'section' || top.tag === 'header' || top.tag === 'footer' || top.tag === 'nav'));
}

export interface ResolvedDropTarget {
  kind: 'layer' | 'node' | 'root' | 'delete';
  targetId: string;
  zone: DropZone;
  visualEl: HTMLElement;
  hintLabel: string;
}

export function resolveCanvasDropTarget(
  clientX: number,
  clientY: number,
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  store: KaalonStore
): ResolvedDropTarget | null {
  const stack = document.elementsFromPoint(clientX, clientY);
  const page = store.getActivePage();
  const draggingNode = payload.kind === 'node' ? findNodeById(page.root, payload.nodeId) : null;
  const isSection = isTopSectionPayload(payload, page.root);

  for (const raw of stack) {
    const el = raw as HTMLElement;
    if (
      el.closest('[data-kaalon-drop-ghost="true"]') ||
      el.classList.contains('kaalon-pointer-ghost') ||
      el.classList.contains('kaalon-drop-line') ||
      el.classList.contains('kaalon-drop-box') ||
      el.classList.contains('canvas-toolbar') ||
      el.classList.contains('quick-insert-box')
    ) {
      continue;
    }

    // 1. Layer Tree Drop Target
    const layerRow = el.closest<HTMLElement>('.layer-row[data-layer-id]');
    if (layerRow && layerRow.dataset.layerId) {
      const targetId = layerRow.dataset.layerId;
      if (draggingNode && containsNode(draggingNode, targetId)) return null;
      const targetNode = findNodeById(page.root, targetId);
      if (!targetNode) continue;
      const rect = layerRow.getBoundingClientRect();
      const ratio = (clientY - rect.top) / Math.max(1, rect.height);
      const isRoot = targetId === page.root.id;
      const zone: DropZone =
        isRoot || (CONTAINER_TAGS.has(targetNode.tag) && !targetNode.customCode && ratio > 0.25 && ratio < 0.75)
          ? 'inside'
          : ratio < 0.5
            ? 'before'
            : 'after';
      return {
        kind: isRoot ? 'root' : 'layer',
        targetId,
        zone,
        visualEl: layerRow,
        hintLabel:
          zone === 'inside'
            ? `Inside ${targetNode.label}`
            : zone === 'before'
              ? `Before ${targetNode.label}`
              : `After ${targetNode.label}`,
      };
    }

    // 1b. Dragging a page element back onto the left menu deletes it from the page
    if (payload.kind === 'node') {
      const deleteSurface = el.closest<HTMLElement>('.left-panel, .studio-rail');
      if (deleteSurface) {
        const targetNode = findNodeById(page.root, payload.nodeId);
        return {
          kind: 'delete',
          targetId: payload.nodeId,
          zone: 'inside',
          visualEl: deleteSurface,
          hintLabel: `Drop to delete ${targetNode?.label || 'element'}`,
        };
      }
    }

    // 2. Canvas Node Drop Target
    const nodeEl = el.closest<HTMLElement>('.kaalon-node[data-kaalon-id]');
    if (nodeEl && nodeEl.dataset.kaalonId) {
      const rawTargetId = nodeEl.dataset.kaalonId;
      if (draggingNode && containsNode(draggingNode, rawTargetId)) return null;

      // Smart Section snapping: drop full sections before/after top-level page sections instead of nesting inside inner cards
      if (isSection) {
        const topMatch = page.root.children.find((top) => containsNode(top, rawTargetId));
        if (topMatch) {
          const topEl = document.querySelector<HTMLElement>(
            `.canvas-frame [data-kaalon-id="${CSS.escape(topMatch.id)}"]`
          );
          const visual = topEl ?? nodeEl;
          const rect = visual.getBoundingClientRect();
          const zone: DropZone = clientY < rect.top + rect.height / 2 ? 'before' : 'after';
          return {
            kind: 'node',
            targetId: topMatch.id,
            zone,
            visualEl: visual,
            hintLabel: `${zone === 'before' ? 'Above' : 'Below'} ${topMatch.label}`,
          };
        }
      }

      const targetNode = findNodeById(page.root, rawTargetId);
      if (!targetNode) continue;
      const rect = nodeEl.getBoundingClientRect();
      const ratio = (clientY - rect.top) / Math.max(1, rect.height);
      const zone: DropZone =
        CONTAINER_TAGS.has(targetNode.tag) && !targetNode.customCode && ratio > 0.25 && ratio < 0.75
          ? 'inside'
          : ratio < 0.5
            ? 'before'
            : 'after';
      return {
        kind: 'node',
        targetId: rawTargetId,
        zone,
        visualEl: nodeEl,
        hintLabel:
          zone === 'inside'
            ? `Inside ${targetNode.label}`
            : `${zone === 'before' ? 'Above' : 'Below'} ${targetNode.label}`,
      };
    }

    // 3. Empty Canvas Frame / Viewport Scroll Background
    if (
      el.classList.contains('canvas-root') ||
      el.classList.contains('canvas-frame') ||
      el.classList.contains('canvas-scale-shell') ||
      el.classList.contains('canvas-viewport-scroll')
    ) {
      const frameEl =
        el.closest<HTMLElement>('.canvas-frame') ??
        document.querySelector<HTMLElement>('.canvas-frame');
      if (!frameEl) continue;
      return {
        kind: 'root',
        targetId: page.root.id,
        zone: 'inside',
        visualEl: frameEl,
        hintLabel: 'Append to Page',
      };
    }
  }

  return null;
}

export function commitCanvasDrop(
  resolved: ResolvedDropTarget,
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  store: KaalonStore,
  precreatedNode?: CanvasNode | null
): boolean {
  const page = store.getActivePage();

  if (resolved.kind === 'delete' && payload.kind === 'node') {
    store.removeNode(payload.nodeId);
    return true;
  }

  if (resolved.kind === 'root' || resolved.targetId === page.root.id) {
    if (payload.kind === 'block') {
      const created = precreatedNode ?? createBlockNode(payload.blockId);
      if (!created) return false;
      store.insertNode(created, page.root.id);
      return true;
    }
    store.moveNode(payload.nodeId, page.root.id);
    return true;
  }

  const targetNode = findNodeById(page.root, resolved.targetId);
  const parentInfo = findParentById(page.root, resolved.targetId);

  if (payload.kind === 'block') {
    const created = precreatedNode ?? createBlockNode(payload.blockId);
    if (!created) return false;
    if (resolved.zone === 'inside' && targetNode && CONTAINER_TAGS.has(targetNode.tag) && !targetNode.customCode) {
      store.insertNode(created, targetNode.id);
      return true;
    }
    if (parentInfo) {
      const idx = resolved.zone === 'before' ? parentInfo.index : parentInfo.index + 1;
      store.insertNode(created, parentInfo.parent.id, idx);
      return true;
    }
    store.insertNode(created, page.root.id);
    return true;
  }

  if (payload.nodeId === resolved.targetId) return false;
  if (resolved.zone === 'inside' && targetNode && CONTAINER_TAGS.has(targetNode.tag) && !targetNode.customCode) {
    store.moveNode(payload.nodeId, targetNode.id);
    return true;
  }
  if (parentInfo) {
    const idx = resolved.zone === 'before' ? parentInfo.index : parentInfo.index + 1;
    store.moveNode(payload.nodeId, parentInfo.parent.id, idx);
    return true;
  }
  return false;
}

let sharedDropIndicator: FloatingDropIndicator | null = null;
function getSharedIndicator(): FloatingDropIndicator {
  if (!sharedDropIndicator) {
    sharedDropIndicator = new FloatingDropIndicator();
  }
  return sharedDropIndicator;
}

export interface PointerDragOptions {
  store: KaalonStore;
  getPayload: () => ({ kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string }) | null;
  getLabel: () => string;
  allowInteractiveSelf?: boolean;
  canStart?: (e: PointerEvent) => boolean;
  onDragStateChange?: (active: boolean) => void;
  onDropCommitted?: (label: string) => void;
}

export function parseSanitizedSvg(rawHtml: string): SVGSVGElement | null {
  const trimmed = rawHtml.trim();
  if (!trimmed.startsWith('<svg')) return null;
  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg || doc.querySelector('parsererror')) return null;

  const stripUnsafe = (node: Element) => {
    for (const attr of Array.from(node.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        node.removeAttribute(attr.name);
      }
    }
    for (const child of Array.from(node.children)) {
      if (child.tagName.toLowerCase() === 'script') {
        child.remove();
      } else {
        stripUnsafe(child);
      }
    }
  };
  stripUnsafe(svg);
  const imported = document.importNode(svg, true) as SVGSVGElement;
  imported.style.maxWidth = '100%';
  imported.style.display = 'block';
  return imported;
}

function buildPreviewStyleMap(node: CanvasNode, viewport: ViewportMode): StyleMap {
  if (viewport === 'desktop') return node.styles.desktop;
  if (viewport === 'tablet') return { ...node.styles.desktop, ...(node.styles.tablet ?? {}) };
  return { ...node.styles.desktop, ...(node.styles.tablet ?? {}), ...(node.styles.mobile ?? {}) };
}

function renderVisualPreviewNode(node: CanvasNode, viewport: ViewportMode, depth = 0): HTMLElement {
  const tag = node.tag.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'div';
  const el = document.createElement(tag);
  el.classList.add('kaalon-node');
  for (const [k, v] of Object.entries(node.attrs)) {
    const lower = k.toLowerCase();
    if (lower.startsWith('on') || lower === 'data-kaalon-id' || lower === 'id' || lower === 'href' || lower === 'action') continue;
    el.setAttribute(k, v);
  }
  const styles = buildPreviewStyleMap(node, viewport);
  for (const [prop, val] of Object.entries(styles)) {
    if (val !== undefined && val !== '') el.style.setProperty(prop, val);
  }
  if (node.motion?.transform) {
    el.style.transform = node.motion.transform;
  }
  el.style.pointerEvents = 'none';
  if (VOID_TAGS.has(tag) || depth >= 16) {
    if (!VOID_TAGS.has(tag) && node.text !== undefined) el.textContent = node.text;
    return el;
  }
  if (node.customCode) {
    const sanitizedSvg = parseSanitizedSvg(node.customCode.html ?? '');
    if (sanitizedSvg) {
      if (el.style.width && el.style.width !== 'auto') sanitizedSvg.style.width = '100%';
      if (el.style.height && el.style.height !== 'auto') sanitizedSvg.style.height = '100%';
      el.appendChild(sanitizedSvg);
    } else {
      const box = document.createElement('div');
      box.className = 'custom-code-preview';
      box.textContent = node.label || '<custom>';
      box.style.padding = '8px 10px';
      box.style.fontSize = '12px';
      box.style.opacity = '0.85';
      el.appendChild(box);
    }
    return el;
  }
  if (node.children.length > 0) {
    if (node.text) el.appendChild(document.createTextNode(node.text));
    for (const child of node.children) {
      el.appendChild(renderVisualPreviewNode(child, viewport, depth + 1));
    }
  } else if (node.text !== undefined) {
    el.textContent = node.text;
  }
  return el;
}

function copyCanvasThemeVars(target: HTMLElement): void {
  const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
  const rootEl = document.querySelector<HTMLElement>('.canvas-root');
  const src = frameEl ?? rootEl;
  if (!src) return;
  const cs = getComputedStyle(src);
  const vars = [
    '--kaalon-bg',
    '--kaalon-surface',
    '--kaalon-surface-2',
    '--kaalon-ink',
    '--kaalon-muted',
    '--kaalon-border',
    '--kaalon-accent',
    '--kaalon-accent-ink',
    '--kaalon-radius',
  ];
  for (const v of vars) {
    const val = src.style.getPropertyValue(v) || cs.getPropertyValue(v);
    if (val) target.style.setProperty(v, val.trim());
  }
  if (cs.fontFamily) target.style.fontFamily = cs.fontFamily;
  if (cs.color) target.style.color = cs.color;
  if (cs.lineHeight) target.style.lineHeight = cs.lineHeight;
}

const INLINE_FLOW_TAGS = new Set([
  'a',
  'button',
  'span',
  'small',
  'strong',
  'em',
  'label',
  'img',
  'input',
  'badge',
  'i',
]);

interface ExactDragGhostResult {
  ghostEl: HTMLDivElement;
  naturalW: number;
  naturalH: number;
  previewScale: number;
  canvasScale: number;
  renderedW: number;
  renderedH: number;
  isSection: boolean;
  previewTag: string;
}

interface FreeRoamDropContext {
  containerId: string;
  containerEl: HTMLElement;
}

interface PendingFreeRoamDrop {
  containerId: string;
  localLeft: number;
  localTop: number;
  structuredLayout?: boolean;
  containerEl?: HTMLElement;
}

function resolveFreeRoamDropContext(
  clientX: number,
  clientY: number,
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  store: KaalonStore,
  frameEl: HTMLElement
): FreeRoamDropContext | null {
  const stack = document.elementsFromPoint(clientX, clientY);
  const page = store.getActivePage();
  const draggingNode = payload.kind === 'node' ? findNodeById(page.root, payload.nodeId) : null;
  const isSection = isTopSectionPayload(payload, page.root);

  for (const raw of stack) {
    const el = raw as HTMLElement;
    if (
      el.closest('[data-kaalon-drop-ghost="true"]') ||
      el.classList.contains('kaalon-pointer-ghost') ||
      el.classList.contains('kaalon-drop-line') ||
      el.classList.contains('kaalon-drop-box') ||
      el.closest('.kaalon-smart-guides-layer') ||
      el.closest('.kaalon-resize-overlay') ||
      el.classList.contains('kaalon-hover-pill') ||
      el.classList.contains('canvas-toolbar') ||
      el.classList.contains('quick-insert-box')
    ) {
      continue;
    }

    if (el.closest('.layer-row[data-layer-id]')) {
      return null;
    }
    if (payload.kind === 'node' && el.closest('.left-panel, .studio-rail')) {
      return null;
    }

    const nodeEl = el.closest<HTMLElement>('.kaalon-node[data-kaalon-id]');
    if (nodeEl && nodeEl.dataset.kaalonId && frameEl.contains(nodeEl)) {
      const targetId = nodeEl.dataset.kaalonId;
      if (draggingNode && containsNode(draggingNode, targetId)) {
        continue;
      }
      if (isSection) {
        const rootEl =
          frameEl.querySelector<HTMLElement>(`.canvas-root > [data-kaalon-id="${CSS.escape(page.root.id)}"]`) ??
          frameEl.querySelector<HTMLElement>('.canvas-root') ??
          frameEl;
        return { containerId: page.root.id, containerEl: rootEl };
      }
      const targetNode = findNodeById(page.root, targetId);
      if (targetNode && CONTAINER_TAGS.has(targetNode.tag) && !targetNode.customCode) {
        return { containerId: targetNode.id, containerEl: nodeEl };
      }
      const parentInfo = findParentById(page.root, targetId);
      if (parentInfo) {
        const parentEl =
          frameEl.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(parentInfo.parent.id)}"]`) ??
          frameEl;
        return { containerId: parentInfo.parent.id, containerEl: parentEl };
      }
    }

    if (
      el === frameEl ||
      el.classList.contains('canvas-root') ||
      el.classList.contains('canvas-scale-shell')
    ) {
      const rootEl =
        frameEl.querySelector<HTMLElement>(`.canvas-root > [data-kaalon-id="${CSS.escape(page.root.id)}"]`) ??
        frameEl.querySelector<HTMLElement>('.canvas-root') ??
        frameEl;
      return { containerId: page.root.id, containerEl: rootEl };
    }
  }

  return null;
}

function createVisualGhostContent(
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  store: KaalonStore,
  precreatedNode: CanvasNode | null
): HTMLElement | null {
  const vp = store.getState().viewportMode;
  if (payload.kind === 'block') {
    const node = precreatedNode ?? createBlockNode(payload.blockId);
    return node ? renderVisualPreviewNode(node, vp) : null;
  }
  const page = store.getActivePage();
  const node = findNodeById(page.root, payload.nodeId);
  return node ? renderVisualPreviewNode(node, vp) : null;
}

function createExactDragGhost(
  payload: { kind: 'block'; blockId: string } | { kind: 'node'; nodeId: string },
  store: KaalonStore,
  precreatedNode: CanvasNode | null,
  label: string,
  liveEl: HTMLElement | null
): ExactDragGhostResult {
  const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
  const canvasScale = frameEl ? getFrameScale(frameEl) : 1;
  const page = store.getActivePage();
  const isSection = isTopSectionPayload(payload, page.root);
  const visualPreview = createVisualGhostContent(payload, store, precreatedNode);

  if (!visualPreview) {
    const fallback = document.createElement('div');
    fallback.className = 'kaalon-pointer-ghost';
    const title = document.createElement('span');
    title.textContent = label;
    fallback.appendChild(title);
    return {
      ghostEl: fallback,
      naturalW: 160,
      naturalH: 36,
      previewScale: 1,
      canvasScale,
      renderedW: 160,
      renderedH: 36,
      isSection,
      previewTag: 'div',
    };
  }

  const previewTag = visualPreview.tagName.toLowerCase();

  const frameWidth = frameEl?.offsetWidth || 1280;
  visualPreview.style.margin = '0';
  visualPreview.style.boxSizing = 'border-box';
  visualPreview.style.position = 'relative';
  visualPreview.style.left = '';
  visualPreview.style.top = '';
  visualPreview.style.right = '';
  visualPreview.style.bottom = '';

  let naturalW = 0;
  let naturalH = 0;

  if (payload.kind === 'node' && liveEl && frameEl?.contains(liveEl)) {
    const liveRect = liveEl.getBoundingClientRect();
    naturalW = Math.max(24, liveRect.width / canvasScale);
    naturalH = Math.max(20, liveRect.height / canvasScale);
    visualPreview.style.width = `${naturalW.toFixed(1)}px`;
  } else {
    const rawW = visualPreview.style.width.trim();
    const isPercentW = rawW.endsWith('%') || rawW === '100vw';
    if (isSection) {
      visualPreview.style.width = `${frameWidth}px`;
    } else if (isPercentW) {
      visualPreview.style.width = `${Math.min(440, frameWidth)}px`;
    }
    const probe = document.createElement('div');
    probe.className = 'kaalon-ghost-probe';
    copyCanvasThemeVars(probe);
    probe.style.position = 'fixed';
    probe.style.left = '-99999px';
    probe.style.top = '0';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.maxWidth = `${frameWidth}px`;
    probe.style.width = isSection ? `${frameWidth}px` : 'max-content';
    probe.appendChild(visualPreview);
    document.body.appendChild(probe);
    const rect = visualPreview.getBoundingClientRect();
    naturalW = Math.max(32, rect.width || 160);
    naturalH = Math.max(20, rect.height || 36);
    probe.remove();
    visualPreview.style.width = `${naturalW.toFixed(1)}px`;
  }

  const maxW = Math.min(isSection ? 620 : 680, Math.max(280, window.innerWidth * 0.56));
  const maxH = Math.min(isSection ? 340 : 420, Math.max(180, window.innerHeight * 0.46));
  let previewScale = canvasScale;
  if (naturalW * previewScale > maxW) {
    previewScale = Math.min(previewScale, maxW / naturalW);
  }
  if (naturalH * previewScale > maxH) {
    previewScale = Math.min(previewScale, maxH / naturalH);
  }
  previewScale = Math.max(0.22, previewScale);

  const renderedW = naturalW * previewScale;
  const renderedH = naturalH * previewScale;

  const ghostEl = document.createElement('div');
  ghostEl.className = 'kaalon-pointer-ghost has-visual';
  copyCanvasThemeVars(ghostEl);
  ghostEl.style.width = `${renderedW.toFixed(1)}px`;
  ghostEl.style.height = `${renderedH.toFixed(1)}px`;

  const stage = document.createElement('div');
  stage.className = 'kaalon-ghost-stage';
  stage.style.width = `${naturalW.toFixed(1)}px`;
  stage.style.height = `${naturalH.toFixed(1)}px`;
  stage.style.transform = `scale(${previewScale.toFixed(4)})`;
  stage.style.transformOrigin = 'top left';
  stage.appendChild(visualPreview);
  ghostEl.appendChild(stage);

  return {
    ghostEl,
    naturalW,
    naturalH,
    previewScale,
    canvasScale,
    renderedW,
    renderedH,
    isSection,
    previewTag,
  };
}

export function attachPointerDraggable(el: HTMLElement, opts: PointerDragOptions): void {
  el.draggable = false;

  el.addEventListener('pointerdown', (startEv) => {
    if (startEv.button !== 0) return;
    const hit = startEv.target as HTMLElement | null;
    const ignoreSelector = opts.allowInteractiveSelf
      ? '.canvas-toolbar, .block-info-btn, .layer-action-btn, .layer-chevron-btn, [contenteditable="true"]'
      : 'button, input, textarea, select, option, [contenteditable="true"], .block-info-btn';
    if (hit?.closest(ignoreSelector)) {
      return;
    }
    if (opts.canStart && !opts.canStart(startEv)) return;

    const payload = opts.getPayload();
    if (!payload) return;
    if (opts.allowInteractiveSelf) {
      startEv.stopPropagation();
    }
    if (
      !hit?.closest('[contenteditable="true"], .is-inline-editing') &&
      (opts.allowInteractiveSelf || !hit?.closest('input, textarea, select'))
    ) {
      startEv.preventDefault();
    }

    const sx = startEv.clientX;
    const sy = startEv.clientY;
    let dragging = false;
    let isCanvasSource = false;
    let ghostInfo: ExactDragGhostResult | null = null;
    let flowSlot: HTMLDivElement | null = null;
    let lastSlotKey = '';
    let lastSlotSwitchAt = 0;
    let lastSlotSwitchX = 0;
    let lastSlotSwitchY = 0;
    let precreatedBlockNode: CanvasNode | null = null;
    let lastResolved: ResolvedDropTarget | null = null;
    let lastFreeDrop: PendingFreeRoamDrop | null = null;
    let grabOffsetX = 0;
    let grabOffsetY = 0;
    let curGhostX = sx;
    let curGhostY = sy;
    let targetGhostX = sx;
    let targetGhostY = sy;
    let glideRafId: number | null = null;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const indicator = getSharedIndicator();

    const stepGlide = () => {
      if (!ghostInfo) {
        glideRafId = null;
        return;
      }
      if (reducedMotion) {
        curGhostX = targetGhostX;
        curGhostY = targetGhostY;
      } else {
        curGhostX += (targetGhostX - curGhostX) * 0.44;
        curGhostY += (targetGhostY - curGhostY) * 0.44;
      }
      ghostInfo.ghostEl.style.transform = `translate3d(${curGhostX.toFixed(1)}px, ${curGhostY.toFixed(1)}px, 0)`;
      if (Math.abs(targetGhostX - curGhostX) > 0.3 || Math.abs(targetGhostY - curGhostY) > 0.3) {
        glideRafId = requestAnimationFrame(stepGlide);
      } else {
        curGhostX = targetGhostX;
        curGhostY = targetGhostY;
        ghostInfo.ghostEl.style.transform = `translate3d(${curGhostX.toFixed(1)}px, ${curGhostY.toFixed(1)}px, 0)`;
        glideRafId = null;
      }
    };

    const kickGlide = (nextX: number, nextY: number) => {
      targetGhostX = nextX;
      targetGhostY = nextY;
      if (glideRafId === null && ghostInfo) {
        glideRafId = requestAnimationFrame(stepGlide);
      }
    };

    const removeFlowSlot = (animate: boolean) => {
      if (!flowSlot) return;
      const oldParent = flowSlot.parentElement;
      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      const scale = frameEl ? getFrameScale(frameEl) : 1;
      const before =
        animate && oldParent ? captureFlipRects([oldParent], isCanvasSource ? el : null) : null;
      if (flowSlot.parentNode) {
        flowSlot.remove();
      }
      if (before) {
        playFlipRects(before, scale, reducedMotion);
      }
      lastSlotKey = '';
    };

    const moveFlowSlot = (
      resolved: ResolvedDropTarget | null,
      clientX: number,
      clientY: number
    ) => {
      if (!flowSlot) return;
      if (!resolved || resolved.kind === 'delete' || resolved.kind === 'layer') {
        removeFlowSlot(true);
        return;
      }

      const nextKey = `${resolved.kind}:${resolved.targetId}:${resolved.zone}`;
      if (nextKey === lastSlotKey && flowSlot.isConnected) {
        return;
      }

      const now = performance.now();
      const dist = Math.hypot(clientX - lastSlotSwitchX, clientY - lastSlotSwitchY);
      if (lastSlotKey && now - lastSlotSwitchAt < 110 && dist < 14) {
        return;
      }

      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      const rootNodeMount = document.querySelector<HTMLElement>('.canvas-root > [data-kaalon-id]');
      let targetContainer: HTMLElement | null = null;
      let insertFn: (() => void) | null = null;

      if (resolved.kind === 'root' || !resolved.targetId) {
        if (!rootNodeMount) return;
        targetContainer = rootNodeMount;
        const emptyBox = rootNodeMount.querySelector('.canvas-empty');
        insertFn = () => {
          if (!flowSlot) return;
          if (emptyBox) rootNodeMount.insertBefore(flowSlot, emptyBox);
          else rootNodeMount.appendChild(flowSlot);
        };
      } else {
        const targetEl = document.querySelector<HTMLElement>(
          `.canvas-frame [data-kaalon-id="${CSS.escape(resolved.targetId)}"]`
        );
        if (!targetEl || !targetEl.parentElement) {
          removeFlowSlot(true);
          return;
        }
        if (resolved.zone === 'inside') {
          targetContainer = targetEl;
          insertFn = () => {
            if (flowSlot) targetEl.appendChild(flowSlot);
          };
        } else if (resolved.zone === 'before') {
          targetContainer = targetEl.parentElement;
          insertFn = () => {
            if (flowSlot) targetEl.parentElement?.insertBefore(flowSlot, targetEl);
          };
        } else {
          targetContainer = targetEl.parentElement;
          insertFn = () => {
            if (flowSlot) targetEl.parentElement?.insertBefore(flowSlot, targetEl.nextSibling);
          };
        }
      }

      if (!targetContainer || !insertFn) return;

      const containers = new Set<HTMLElement>([targetContainer]);
      if (flowSlot.parentElement) containers.add(flowSlot.parentElement);

      const scale = frameEl ? getFrameScale(frameEl) : 1;
      const before = captureFlipRects(containers, isCanvasSource ? el : null);
      insertFn();
      playFlipRects(before, scale, reducedMotion);

      lastSlotKey = nextKey;
      lastSlotSwitchAt = now;
      lastSlotSwitchX = clientX;
      lastSlotSwitchY = clientY;
    };

    const computeFreePlacement = (
      clientX: number,
      clientY: number,
      altKey: boolean
    ): { drop: PendingFreeRoamDrop; screenX: number; screenY: number } | null => {
      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      if (!frameEl || !ghostInfo) return null;
      const freeCtx = resolveFreeRoamDropContext(clientX, clientY, payload, opts.store, frameEl);
      if (!freeCtx) return null;

      const scale = getFrameScale(frameEl);
      const frameRect = frameEl.getBoundingClientRect();
      const containerRect = freeCtx.containerEl.getBoundingClientRect();
      const cStyle = getComputedStyle(freeCtx.containerEl);
      const cBorderL = parseFloat(cStyle.borderLeftWidth) || 0;
      const cBorderT = parseFloat(cStyle.borderTopWidth) || 0;

      const desiredScreenX = clientX - grabOffsetX;
      const desiredScreenY = clientY - grabOffsetY;
      const rawFrameLeft = (desiredScreenX - frameRect.left) / scale;
      const rawFrameTop = (desiredScreenY - frameRect.top) / scale;

      const parentBox: RectBox = toFrameBox(containerRect, frameRect, scale);
      const siblingBoxes: RectBox[] = [];
      const draggingNodeId = payload.kind === 'node' ? payload.nodeId : '';
      for (const child of Array.from(freeCtx.containerEl.children)) {
        if (!(child instanceof HTMLElement)) continue;
        const cid = child.getAttribute('data-kaalon-id');
        if (!cid || cid === draggingNodeId) continue;
        siblingBoxes.push(toFrameBox(child.getBoundingClientRect(), frameRect, scale));
      }

      const snap = computeFreeRoamSnap(
        rawFrameLeft,
        rawFrameTop,
        ghostInfo.naturalW,
        ghostInfo.naturalH,
        parentBox,
        siblingBoxes,
        altKey
      );
      const pOffsetFromFrameX = (containerRect.left - frameRect.left) / scale + cBorderL;
      const pOffsetFromFrameY = (containerRect.top - frameRect.top) / scale + cBorderT;
      const localLeft = Math.round(snap.frameLeft - pOffsetFromFrameX);
      const localTop = Math.round(snap.frameTop - pOffsetFromFrameY);

      const layoutKind = freeCtx.containerEl.getAttribute('data-kaalon-layout');
      const structuredLayout = layoutKind === 'grid' || layoutKind === 'flex';
      if (structuredLayout) {
        clearSmartGuidesLayer(frameEl);
        return {
          drop: {
            containerId: freeCtx.containerId,
            localLeft: 0,
            localTop: 0,
            structuredLayout: true,
            containerEl: freeCtx.containerEl,
          },
          screenX: clientX - grabOffsetX,
          screenY: clientY - grabOffsetY,
        };
      }

      const activeBox: RectBox = {
        left: snap.frameLeft,
        top: snap.frameTop,
        right: snap.frameLeft + ghostInfo.naturalW,
        bottom: snap.frameTop + ghostInfo.naturalH,
        width: ghostInfo.naturalW,
        height: ghostInfo.naturalH,
        cx: snap.frameLeft + ghostInfo.naturalW / 2,
        cy: snap.frameTop + ghostInfo.naturalH / 2,
      };
      renderGuidesOverlay(frameEl, snap.guides, { x: localLeft, y: localTop, box: activeBox });

      return {
        drop: { containerId: freeCtx.containerId, localLeft, localTop },
        screenX: frameRect.left + snap.frameLeft * scale,
        screenY: frameRect.top + snap.frameTop * scale,
      };
    };

    const onMove = (mv: PointerEvent) => {
      if (!dragging) {
        if (Math.hypot(mv.clientX - sx, mv.clientY - sy) < 6) return;
        dragging = true;
        if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
        setActiveDragPayload(payload);
        opts.onDragStateChange?.(true);

        if (payload.kind === 'block') {
          precreatedBlockNode = createBlockNode(payload.blockId);
        }

        isCanvasSource = Boolean(payload.kind === 'node' && el.closest('.canvas-frame'));
        ghostInfo = createExactDragGhost(
          payload,
          opts.store,
          precreatedBlockNode,
          opts.getLabel(),
          isCanvasSource ? el : null
        );

        const isFlowStart = false;
        if (isFlowStart) {
          flowSlot = document.createElement('div');
          flowSlot.className = 'kaalon-flow-slot';
          flowSlot.dataset.kaalonDropGhost = 'true';
          if (ghostInfo.isSection) {
            flowSlot.style.display = 'block';
            flowSlot.style.width = '100%';
            flowSlot.style.height = `${Math.min(140, Math.max(48, Math.round(ghostInfo.naturalH)))}px`;
          } else if (INLINE_FLOW_TAGS.has(ghostInfo.previewTag)) {
            flowSlot.style.display = 'inline-block';
            flowSlot.style.verticalAlign = 'middle';
            flowSlot.style.width = `${Math.round(ghostInfo.naturalW)}px`;
            flowSlot.style.height = `${Math.round(ghostInfo.naturalH)}px`;
          } else {
            flowSlot.style.display = 'block';
            flowSlot.style.width = `${Math.round(ghostInfo.naturalW)}px`;
            flowSlot.style.maxWidth = '100%';
            flowSlot.style.height = `${Math.min(180, Math.max(28, Math.round(ghostInfo.naturalH)))}px`;
          }
        }

        if (isCanvasSource) {
          const liftRect = el.getBoundingClientRect();
          const ratio = ghostInfo.previewScale / Math.max(0.01, ghostInfo.canvasScale);
          grabOffsetX = Math.max(0, Math.min(ghostInfo.renderedW, (sx - liftRect.left) * ratio));
          grabOffsetY = Math.max(0, Math.min(ghostInfo.renderedH, (sy - liftRect.top) * ratio));

          if (flowSlot && el.parentElement) {
            const nextSib =
              el.nextElementSibling instanceof HTMLElement &&
              el.nextElementSibling.hasAttribute('data-kaalon-id')
                ? el.nextElementSibling
                : null;
            const prevSib =
              el.previousElementSibling instanceof HTMLElement &&
              el.previousElementSibling.hasAttribute('data-kaalon-id')
                ? el.previousElementSibling
                : null;
            el.parentElement.insertBefore(flowSlot, el);
            if (nextSib?.dataset.kaalonId) {
              lastResolved = {
                kind: 'node',
                targetId: nextSib.dataset.kaalonId,
                zone: 'before',
                visualEl: nextSib,
                hintLabel: '',
              };
              lastSlotKey = `node:${nextSib.dataset.kaalonId}:before`;
            } else if (prevSib?.dataset.kaalonId) {
              lastResolved = {
                kind: 'node',
                targetId: prevSib.dataset.kaalonId,
                zone: 'after',
                visualEl: prevSib,
                hintLabel: '',
              };
              lastSlotKey = `node:${prevSib.dataset.kaalonId}:after`;
            } else if (el.parentElement.dataset.kaalonId) {
              lastResolved = {
                kind: 'node',
                targetId: el.parentElement.dataset.kaalonId,
                zone: 'inside',
                visualEl: el.parentElement,
                hintLabel: '',
              };
              lastSlotKey = `node:${el.parentElement.dataset.kaalonId}:inside`;
            }
          }
          el.classList.add('is-drag-lifted');
        } else {
          grabOffsetX = Math.min(ghostInfo.renderedW / 2, 140);
          grabOffsetY = Math.min(ghostInfo.renderedH / 2, 32);
          el.classList.add('is-dragging-source');
        }

        document.body.classList.add('kaalon-pointer-dragging');
        window.getSelection()?.removeAllRanges();
        curGhostX = mv.clientX - grabOffsetX;
        curGhostY = mv.clientY - grabOffsetY;
        targetGhostX = curGhostX;
        targetGhostY = curGhostY;
        ghostInfo.ghostEl.style.transform = `translate3d(${curGhostX.toFixed(1)}px, ${curGhostY.toFixed(1)}px, 0)`;
        document.body.appendChild(ghostInfo.ghostEl);
      }

      const scrollWrap = document.querySelector<HTMLElement>('.canvas-viewport-scroll');
      if (scrollWrap) {
        const sr = scrollWrap.getBoundingClientRect();
        if (mv.clientX >= sr.left && mv.clientX <= sr.right) {
          autoScrollContainer(scrollWrap, mv.clientY);
        }
      }

      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      const freePlacement = computeFreePlacement(mv.clientX, mv.clientY, mv.altKey);

      if (freePlacement && ghostInfo) {
        lastFreeDrop = freePlacement.drop;
        lastResolved = null;
        frameEl?.classList.add('is-drag-over-canvas');
        if (freePlacement.drop.structuredLayout && freePlacement.drop.containerEl) {
          indicator.show(freePlacement.drop.containerEl, 'inside', 'Drop into Layout Container');
        } else {
          indicator.hide();
        }
        kickGlide(freePlacement.screenX, freePlacement.screenY);
        return;
      }

      lastFreeDrop = null;
      if (frameEl) clearSmartGuidesLayer(frameEl);

      if (ghostInfo) {
        kickGlide(mv.clientX - grabOffsetX, mv.clientY - grabOffsetY);
      }

      let hoveringInsideSlot = false;
      if (flowSlot && flowSlot.isConnected && lastResolved) {
        const sr = flowSlot.getBoundingClientRect();
        if (
          mv.clientX >= sr.left - 6 &&
          mv.clientX <= sr.right + 6 &&
          mv.clientY >= sr.top - 6 &&
          mv.clientY <= sr.bottom + 6
        ) {
          hoveringInsideSlot = true;
        }
      }

      if (!hoveringInsideSlot) {
        lastResolved = resolveCanvasDropTarget(mv.clientX, mv.clientY, payload, opts.store);
      }
      const isDanger = lastResolved?.kind === 'delete';
      frameEl?.classList.toggle('is-drag-over-canvas', Boolean(lastResolved && !isDanger));

      moveFlowSlot(lastResolved, mv.clientX, mv.clientY);

      if (lastResolved && (lastResolved.kind === 'layer' || lastResolved.kind === 'delete' || !flowSlot?.isConnected)) {
        indicator.show(
          lastResolved.visualEl,
          lastResolved.zone,
          lastResolved.hintLabel,
          isDanger
        );
      } else {
        indicator.hide();
      }
    };

    const cleanup = (wasDropped: boolean, upEv?: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (glideRafId !== null) {
        cancelAnimationFrame(glideRafId);
        glideRafId = null;
      }
      if (!dragging) return;

      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      let finalFreeDrop: PendingFreeRoamDrop | null = null;
      let finalTarget: ResolvedDropTarget | null = null;

      if (wasDropped && upEv) {
        const upFree = computeFreePlacement(upEv.clientX, upEv.clientY, upEv.altKey);
        if (upFree) {
          finalFreeDrop = upFree.drop;
        } else if (lastFreeDrop) {
          finalFreeDrop = lastFreeDrop;
        } else {
          let insideSlot = false;
          if (flowSlot && flowSlot.isConnected && lastResolved) {
            const sr = flowSlot.getBoundingClientRect();
            if (
              upEv.clientX >= sr.left - 6 &&
              upEv.clientX <= sr.right + 6 &&
              upEv.clientY >= sr.top - 6 &&
              upEv.clientY <= sr.bottom + 6
            ) {
              insideSlot = true;
            }
          }
          finalTarget = insideSlot && lastResolved
            ? lastResolved
            : resolveCanvasDropTarget(upEv.clientX, upEv.clientY, payload, opts.store) ?? lastResolved;
        }
      }

      const droppedNaturalW = ghostInfo?.naturalW;
      const droppedIsSection = ghostInfo?.isSection ?? false;

      el.classList.remove('is-dragging-source', 'is-drag-lifted');
      removeFlowSlot(!wasDropped);
      flowSlot = null;
      frameEl?.classList.remove('is-drag-over-canvas');
      if (frameEl) clearSmartGuidesLayer(frameEl);
      document.body.classList.remove('kaalon-pointer-dragging');
      indicator.hide();
      ghostInfo?.ghostEl.remove();
      ghostInfo = null;
      clearActiveDragPayload();
      opts.onDragStateChange?.(false);
      markJustDragged();

      if (!wasDropped) return;

      let committedId: string | null = null;
      let didCommit = false;

      if (finalFreeDrop) {
        const widthPx =
          droppedIsSection || !droppedNaturalW ? undefined : Math.round(droppedNaturalW);
        if (finalFreeDrop.structuredLayout) {
          if (payload.kind === 'block') {
            const created = precreatedBlockNode ?? createBlockNode(payload.blockId);
            if (created) {
              opts.store.insertNode(created, finalFreeDrop.containerId);
              committedId = created.id;
              didCommit = true;
            }
          } else {
            opts.store.moveNodeIntoLayout(payload.nodeId, finalFreeDrop.containerId);
            committedId = payload.nodeId;
            didCommit = true;
          }
        } else if (payload.kind === 'block') {
          const created = precreatedBlockNode ?? createBlockNode(payload.blockId);
          if (created) {
            opts.store.insertFreeRoamNode(
              created,
              finalFreeDrop.containerId,
              finalFreeDrop.localLeft,
              finalFreeDrop.localTop,
              widthPx
            );
            committedId = created.id;
            didCommit = true;
          }
        } else {
          opts.store.moveAndPositionFreeRoamNode(
            payload.nodeId,
            finalFreeDrop.containerId,
            finalFreeDrop.localLeft,
            finalFreeDrop.localTop,
            widthPx
          );
          committedId = payload.nodeId;
          didCommit = true;
        }
      } else if (finalTarget && commitCanvasDrop(finalTarget, payload, opts.store, precreatedBlockNode)) {
        committedId = payload.kind === 'node' ? payload.nodeId : opts.store.getState().selectedNodeId;
        didCommit = true;
      }

      if (didCommit) {
        opts.onDropCommitted?.(opts.getLabel());
        requestAnimationFrame(() => {
          const targetId = committedId ?? opts.store.getState().selectedNodeId;
          if (!targetId) return;
          const droppedEl = document.querySelector<HTMLElement>(
            `.canvas-frame [data-kaalon-id="${CSS.escape(targetId)}"]`
          );
          if (droppedEl) {
            droppedEl.classList.add('kaalon-just-dropped');
            window.setTimeout(() => droppedEl.classList.remove('kaalon-just-dropped'), 650);
          }
        });
      }
    };

    const onUp = (upEv: PointerEvent) => cleanup(true, upEv);
    const onCancel = () => cleanup(false);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  });
}
