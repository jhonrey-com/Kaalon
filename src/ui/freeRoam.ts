import type { KaalonStore } from '../core/state';
import { markJustDragged } from './dragDrop';

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export interface GuideLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'edge' | 'center' | 'measure';
  label?: string;
}

export function toFrameBox(rect: DOMRect, frameRect: DOMRect, scale: number): RectBox {
  const left = (rect.left - frameRect.left) / scale;
  const top = (rect.top - frameRect.top) / scale;
  const width = rect.width / scale;
  const height = rect.height / scale;
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    cx: left + width / 2,
    cy: top + height / 2,
  };
}

export function getFrameScale(frameEl: HTMLElement): number {
  const r = frameEl.getBoundingClientRect();
  const baseW = frameEl.offsetWidth;
  if (!baseW) return 1;
  return r.width / baseW;
}

const flipCleanupTimers = new WeakMap<HTMLElement, number>();
const flipBaseTransforms = new WeakMap<HTMLElement, string>();

/** Captures bounding boxes of direct `.kaalon-node[data-kaalon-id]` children for FLIP layout transitions. */
export function captureFlipRects(
  containers: Iterable<HTMLElement>,
  exclude?: HTMLElement | null
): Map<HTMLElement, DOMRect> {
  const map = new Map<HTMLElement, DOMRect>();
  for (const container of containers) {
    for (const child of Array.from(container.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child === exclude) continue;
      if (
        !child.classList.contains('kaalon-node') ||
        !child.hasAttribute('data-kaalon-id') ||
        child.classList.contains('is-drag-lifted') ||
        child.hasAttribute('data-kaalon-drop-ghost')
      ) {
        continue;
      }
      map.set(child, child.getBoundingClientRect());
    }
  }
  return map;
}

/** Smoothly animates elements from their captured `before` positions into their new layout positions. */
export function playFlipRects(
  before: Map<HTMLElement, DOMRect>,
  scale: number,
  reducedMotion: boolean
): void {
  if (before.size === 0 || reducedMotion) return;
  const safeScale = Math.max(0.05, scale || 1);
  const shifted: { el: HTMLElement; dx: number; dy: number; base: string }[] = [];

  for (const [child] of before) {
    if (!child.isConnected) continue;
    const prevTimer = flipCleanupTimers.get(child);
    if (prevTimer !== undefined) {
      window.clearTimeout(prevTimer);
      flipCleanupTimers.delete(child);
    } else {
      flipBaseTransforms.set(child, child.style.transform || '');
    }
    const base = flipBaseTransforms.get(child) ?? '';
    child.style.transition = 'none';
    child.style.transform = base;
  }

  for (const [child, b] of before) {
    if (!child.isConnected) continue;
    const after = child.getBoundingClientRect();
    const dx = (b.left - after.left) / safeScale;
    const dy = (b.top - after.top) / safeScale;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      const base = flipBaseTransforms.get(child) ?? '';
      shifted.push({ el: child, dx, dy, base });
    } else {
      child.style.transition = '';
      flipBaseTransforms.delete(child);
    }
  }

  if (shifted.length === 0) return;

  for (const item of shifted) {
    const translate = `translate3d(${item.dx.toFixed(1)}px, ${item.dy.toFixed(1)}px, 0)`;
    item.el.style.transform = item.base ? `${translate} ${item.base}` : translate;
  }

  // Single layout read to commit starting transforms before enabling transitions
  void shifted[0].el.offsetWidth;

  for (const item of shifted) {
    item.el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
    item.el.style.transform = item.base;
    const tid = window.setTimeout(() => {
      item.el.style.transition = '';
      item.el.style.transform = item.base;
      flipCleanupTimers.delete(item.el);
      flipBaseTransforms.delete(item.el);
    }, 240);
    flipCleanupTimers.set(item.el, tid);
  }
}

function ensureGuidesLayer(frameEl: HTMLElement): HTMLDivElement {
  let layer = frameEl.querySelector<HTMLDivElement>('.kaalon-smart-guides-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'kaalon-smart-guides-layer';
    frameEl.appendChild(layer);
  }
  return layer;
}

export function clearSmartGuidesLayer(frameEl: HTMLElement): void {
  frameEl.querySelectorAll('.kaalon-smart-guides-layer').forEach((n) => n.remove());
}

export function renderGuidesOverlay(
  frameEl: HTMLElement,
  guides: GuideLine[],
  coordLabel?: { x: number; y: number; box: RectBox }
): void {
  const layer = ensureGuidesLayer(frameEl);
  layer.replaceChildren();

  const w = Math.max(1, frameEl.scrollWidth || frameEl.offsetWidth);
  const h = Math.max(1, frameEl.scrollHeight || frameEl.offsetHeight);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'kaalon-smart-guides-svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));

  for (const g of guides) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', g.x1.toFixed(1));
    line.setAttribute('y1', g.y1.toFixed(1));
    line.setAttribute('x2', g.x2.toFixed(1));
    line.setAttribute('y2', g.y2.toFixed(1));
    line.setAttribute('class', `kaalon-guide-line is-${g.kind}`);
    svg.appendChild(line);

    if (g.kind === 'measure') {
      const horiz = Math.abs(g.y2 - g.y1) < 0.5;
      const tickA = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const tickB = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      if (horiz) {
        tickA.setAttribute('x1', g.x1.toFixed(1));
        tickA.setAttribute('y1', (g.y1 - 4).toFixed(1));
        tickA.setAttribute('x2', g.x1.toFixed(1));
        tickA.setAttribute('y2', (g.y1 + 4).toFixed(1));
        tickB.setAttribute('x1', g.x2.toFixed(1));
        tickB.setAttribute('y1', (g.y2 - 4).toFixed(1));
        tickB.setAttribute('x2', g.x2.toFixed(1));
        tickB.setAttribute('y2', (g.y2 + 4).toFixed(1));
      } else {
        tickA.setAttribute('x1', (g.x1 - 4).toFixed(1));
        tickA.setAttribute('y1', g.y1.toFixed(1));
        tickA.setAttribute('x2', (g.x1 + 4).toFixed(1));
        tickA.setAttribute('y2', g.y1.toFixed(1));
        tickB.setAttribute('x1', (g.x2 - 4).toFixed(1));
        tickB.setAttribute('y1', g.y2.toFixed(1));
        tickB.setAttribute('x2', (g.x2 + 4).toFixed(1));
        tickB.setAttribute('y2', g.y2.toFixed(1));
      }
      tickA.setAttribute('class', 'kaalon-guide-tick');
      tickB.setAttribute('class', 'kaalon-guide-tick');
      svg.append(tickA, tickB);

      const dotA = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotA.setAttribute('cx', g.x1.toFixed(1));
      dotA.setAttribute('cy', g.y1.toFixed(1));
      dotA.setAttribute('r', '3.5');
      dotA.setAttribute('class', 'kaalon-guide-dot');
      const dotB = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotB.setAttribute('cx', g.x2.toFixed(1));
      dotB.setAttribute('cy', g.y2.toFixed(1));
      dotB.setAttribute('r', '3.5');
      dotB.setAttribute('class', 'kaalon-guide-dot');
      svg.append(dotA, dotB);
    }

    if (g.label) {
      const badge = document.createElement('span');
      badge.className = `kaalon-guide-badge is-${g.kind}`;
      badge.textContent = g.label;
      badge.style.left = `${((g.x1 + g.x2) / 2).toFixed(1)}px`;
      badge.style.top = `${((g.y1 + g.y2) / 2).toFixed(1)}px`;
      layer.appendChild(badge);
    }
  }

  layer.prepend(svg);

  if (coordLabel) {
    const pill = document.createElement('div');
    pill.className = 'kaalon-coord-pill';
    pill.textContent = `X ${Math.round(coordLabel.x)}px  Y ${Math.round(coordLabel.y)}px`;
    pill.style.left = `${Math.max(6, Math.round(coordLabel.box.left))}px`;
    pill.style.top = `${Math.max(6, Math.round(coordLabel.box.bottom + 8))}px`;
    layer.appendChild(pill);
  }
}

export function collectNearestEdgeDistances(active: RectBox, parentBox: RectBox, siblings: RectBox[]): GuideLine[] {
  const lines: GuideLine[] = [];

  // Nearest left boundary: any sibling strictly to the left with vertical overlap, else parent left
  let leftBound = parentBox.left;
  for (const s of siblings) {
    if (s.bottom > active.top && s.top < active.bottom && s.right <= active.left + 0.5) {
      if (s.right > leftBound) leftBound = s.right;
    }
  }
  const dLeft = Math.round(active.left - leftBound);
  if (dLeft > 0) {
    lines.push({
      x1: leftBound,
      y1: active.cy,
      x2: active.left,
      y2: active.cy,
      kind: 'measure',
      label: `${dLeft}px`,
    });
  }

  // Nearest right boundary
  let rightBound = parentBox.right;
  for (const s of siblings) {
    if (s.bottom > active.top && s.top < active.bottom && s.left >= active.right - 0.5) {
      if (s.left < rightBound) rightBound = s.left;
    }
  }
  const dRight = Math.round(rightBound - active.right);
  if (dRight > 0) {
    lines.push({
      x1: active.right,
      y1: active.cy,
      x2: rightBound,
      y2: active.cy,
      kind: 'measure',
      label: `${dRight}px`,
    });
  }

  // Nearest top boundary
  let topBound = parentBox.top;
  for (const s of siblings) {
    if (s.right > active.left && s.left < active.right && s.bottom <= active.top + 0.5) {
      if (s.bottom > topBound) topBound = s.bottom;
    }
  }
  const dTop = Math.round(active.top - topBound);
  if (dTop > 0) {
    lines.push({
      x1: active.cx,
      y1: topBound,
      x2: active.cx,
      y2: active.top,
      kind: 'measure',
      label: `${dTop}px`,
    });
  }

  // Nearest bottom boundary
  let bottomBound = parentBox.bottom;
  for (const s of siblings) {
    if (s.right > active.left && s.left < active.right && s.top >= active.bottom - 0.5) {
      if (s.top < bottomBound) bottomBound = s.top;
    }
  }
  const dBottom = Math.round(bottomBound - active.bottom);
  if (dBottom > 0) {
    lines.push({
      x1: active.cx,
      y1: active.bottom,
      x2: active.cx,
      y2: bottomBound,
      kind: 'measure',
      label: `${dBottom}px`,
    });
  }

  return lines;
}

function collectBoxToBoxMeasures(a: RectBox, b: RectBox): GuideLine[] {
  const lines: GuideLine[] = [];
  if (b.right <= a.left) {
    const d = Math.round(a.left - b.right);
    const y = Math.max(Math.min(a.cy, b.bottom), b.top);
    lines.push({ x1: b.right, y1: y, x2: a.left, y2: y, kind: 'measure', label: `${d}px` });
  } else if (b.left >= a.right) {
    const d = Math.round(b.left - a.right);
    const y = Math.max(Math.min(a.cy, b.bottom), b.top);
    lines.push({ x1: a.right, y1: y, x2: b.left, y2: y, kind: 'measure', label: `${d}px` });
  } else {
    const dLeft = Math.round(Math.abs(a.left - b.left));
    if (dLeft > 0) {
      lines.push({ x1: Math.min(a.left, b.left), y1: a.top + 8, x2: Math.max(a.left, b.left), y2: a.top + 8, kind: 'measure', label: `${dLeft}px` });
    }
  }

  if (b.bottom <= a.top) {
    const d = Math.round(a.top - b.bottom);
    const x = Math.max(Math.min(a.cx, b.right), b.left);
    lines.push({ x1: x, y1: b.bottom, x2: x, y2: a.top, kind: 'measure', label: `${d}px` });
  } else if (b.top >= a.bottom) {
    const d = Math.round(b.top - a.bottom);
    const x = Math.max(Math.min(a.cx, b.right), b.left);
    lines.push({ x1: x, y1: a.bottom, x2: x, y2: b.top, kind: 'measure', label: `${d}px` });
  } else {
    const dTop = Math.round(Math.abs(a.top - b.top));
    if (dTop > 0) {
      lines.push({ x1: a.left + 8, y1: Math.min(a.top, b.top), x2: a.left + 8, y2: Math.max(a.top, b.top), kind: 'measure', label: `${dTop}px` });
    }
  }
  return lines;
}

/** Computes alignment snap offsets and measurement guides relative to parent and sibling boxes. */
export function computeFreeRoamSnap(
  frameLeft: number,
  frameTop: number,
  elWidth: number,
  elHeight: number,
  parentBox: RectBox,
  siblingBoxes: RectBox[],
  disableSnap: boolean,
  snapThreshold = 6
): { frameLeft: number; frameTop: number; dx: number; dy: number; guides: GuideLine[] } {
  let snappedLeft = frameLeft;
  let snappedTop = frameTop;
  let shiftX = 0;
  let shiftY = 0;
  const guides: GuideLine[] = [];

  if (!disableSnap) {
    const targets = [parentBox, ...siblingBoxes];
    let bestDx = snapThreshold + 1;
    let snapXGuide: GuideLine | null = null;

    for (const t of targets) {
      const xChecks: { cur: number; target: number; kind: 'edge' | 'center' }[] = [
        { cur: snappedLeft, target: t.left, kind: 'edge' },
        { cur: snappedLeft, target: t.right, kind: 'edge' },
        { cur: snappedLeft + elWidth, target: t.left, kind: 'edge' },
        { cur: snappedLeft + elWidth, target: t.right, kind: 'edge' },
        { cur: snappedLeft + elWidth / 2, target: t.cx, kind: 'center' },
      ];
      for (const c of xChecks) {
        const diff = c.target - c.cur;
        if (Math.abs(diff) < Math.abs(bestDx)) {
          bestDx = diff;
          shiftX = diff;
          const yMin = Math.min(snappedTop, t.top) - 12;
          const yMax = Math.max(snappedTop + elHeight, t.bottom) + 12;
          snapXGuide = { x1: c.target, y1: yMin, x2: c.target, y2: yMax, kind: c.kind };
        }
      }
    }
    if (Math.abs(bestDx) <= snapThreshold && snapXGuide) {
      snappedLeft += shiftX;
      guides.push(snapXGuide);
    } else {
      shiftX = 0;
    }

    let bestDy = snapThreshold + 1;
    let snapYGuide: GuideLine | null = null;

    for (const t of targets) {
      const yChecks: { cur: number; target: number; kind: 'edge' | 'center' }[] = [
        { cur: snappedTop, target: t.top, kind: 'edge' },
        { cur: snappedTop, target: t.bottom, kind: 'edge' },
        { cur: snappedTop + elHeight, target: t.top, kind: 'edge' },
        { cur: snappedTop + elHeight, target: t.bottom, kind: 'edge' },
        { cur: snappedTop + elHeight / 2, target: t.cy, kind: 'center' },
      ];
      for (const c of yChecks) {
        const diff = c.target - c.cur;
        if (Math.abs(diff) < Math.abs(bestDy)) {
          bestDy = diff;
          shiftY = diff;
          const xMin = Math.min(snappedLeft, t.left) - 12;
          const xMax = Math.max(snappedLeft + elWidth, t.right) + 12;
          snapYGuide = { x1: xMin, y1: c.target, x2: xMax, y2: c.target, kind: c.kind };
        }
      }
    }
    if (Math.abs(bestDy) <= snapThreshold && snapYGuide) {
      snappedTop += shiftY;
      guides.push(snapYGuide);
    } else {
      shiftY = 0;
    }
  }

  const activeBox: RectBox = {
    left: snappedLeft,
    top: snappedTop,
    right: snappedLeft + elWidth,
    bottom: snappedTop + elHeight,
    width: elWidth,
    height: elHeight,
    cx: snappedLeft + elWidth / 2,
    cy: snappedTop + elHeight / 2,
  };
  guides.push(...collectNearestEdgeDistances(activeBox, parentBox, siblingBoxes));

  return {
    frameLeft: snappedLeft,
    frameTop: snappedTop,
    dx: shiftX,
    dy: shiftY,
    guides,
  };
}

export function attachFreeRoamBehavior(
  el: HTMLElement,
  nodeId: string,
  store: KaalonStore,
  frameEl: HTMLElement
): void {
  el.addEventListener('pointerdown', (startEv) => {
    if (startEv.button !== 0) return;
    const hit = startEv.target as HTMLElement | null;
    if (hit?.closest('.canvas-toolbar, [contenteditable="true"], .is-inline-editing')) {
      return;
    }
    startEv.stopPropagation();
    startEv.preventDefault();

    const sx = startEv.clientX;
    const sy = startEv.clientY;
    let dragging = false;
    let parentEl: HTMLElement | null = null;
    let startLeft = 0;
    let startTop = 0;
    let scale = 1;
    let currentLeft = 0;
    let currentTop = 0;
    let parentBox: RectBox | null = null;
    let siblingBoxes: RectBox[] = [];
    let elWidth = 0;
    let elHeight = 0;
    let pBorderL = 0;
    let pBorderT = 0;
    let hadExplicitWidth = false;
    let hadOrigWidthPct = false;
    let hadDockClear = false;
    let axisLock: '' | 'x' | 'y' = '';
    let clampBounds = false;
    let responsiveScale = false;
    let parentHadExplicitHeight = false;

    const initFreeDrag = () => {
      dragging = true;
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }
      window.getSelection()?.removeAllRanges();
      clearResizeOverlay(frameEl);
      frameEl.querySelectorAll<HTMLElement>('.kaalon-node.is-selected, .kaalon-node.is-multi-selected').forEach((n) => {
        n.classList.remove('is-selected', 'is-multi-selected');
      });
      el.classList.add('is-selected');
      scale = getFrameScale(frameEl);
      parentEl = el.parentElement;
      if (parentEl && getComputedStyle(parentEl).position === 'static') {
        parentEl.style.position = 'relative';
      }

      const frameRect = frameEl.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const pRect = (parentEl ?? frameEl).getBoundingClientRect();

      elWidth = elRect.width / scale;
      elHeight = elRect.height / scale;
      hadExplicitWidth = Boolean(el.style.width && el.style.width !== 'auto');
      hadOrigWidthPct = el.style.width.trim().endsWith('%');
      axisLock = ((el.getAttribute('data-kaalon-axis-lock') || '') as '' | 'x' | 'y');
      clampBounds = el.getAttribute('data-kaalon-clamp-bounds') === 'true';
      responsiveScale =
        el.getAttribute('data-kaalon-responsive') === 'scale' ||
        el.style.left.trim().endsWith('%') ||
        el.style.top.trim().endsWith('%');
      hadDockClear = Boolean(
        el.style.right ||
          el.style.bottom ||
          (el.style.transform && el.style.transform.includes('-50%'))
      );

      if (parentEl) {
        const pStyle = getComputedStyle(parentEl);
        pBorderL = parseFloat(pStyle.borderLeftWidth) || 0;
        pBorderT = parseFloat(pStyle.borderTopWidth) || 0;
        parentHadExplicitHeight = Boolean(
          (parentEl.style.height && parentEl.style.height !== 'auto') || parentEl.style.minHeight
        );
        if (!parentHadExplicitHeight) {
          parentEl.style.minHeight = `${Math.round(pRect.height / scale)}px`;
        }
      }

      startLeft = (elRect.left - pRect.left) / scale - pBorderL;
      startTop = (elRect.top - pRect.top) / scale - pBorderT;
      currentLeft = startLeft;
      currentTop = startTop;

      const wasFlowSibling = getComputedStyle(el).position !== 'absolute';
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const beforeFlip =
        wasFlowSibling && parentEl ? captureFlipRects([parentEl], el) : null;

      el.style.position = 'absolute';
      el.style.margin = '0';
      el.style.right = '';
      el.style.bottom = '';
      if (hadDockClear && el.style.transform.includes('-50%')) {
        el.style.transform = '';
      }
      el.style.width = `${elWidth.toFixed(1)}px`;
      el.style.left = `${startLeft.toFixed(1)}px`;
      el.style.top = `${startTop.toFixed(1)}px`;
      el.classList.add('is-free-dragging');
      document.body.classList.add('kaalon-pointer-dragging');

      if (beforeFlip) {
        playFlipRects(beforeFlip, scale, reducedMotion);
      }

      parentBox = toFrameBox(pRect, frameRect, scale);
      siblingBoxes = [];
      if (parentEl) {
        for (const child of Array.from(parentEl.children)) {
          if (child === el || !(child instanceof HTMLElement)) continue;
          if (!child.hasAttribute('data-kaalon-id')) continue;
          siblingBoxes.push(toFrameBox(child.getBoundingClientRect(), frameRect, scale));
        }
      }
    };

    const onMove = (mv: PointerEvent) => {
      const dxScreen = mv.clientX - sx;
      const dyScreen = mv.clientY - sy;
      if (!dragging) {
        if (Math.hypot(dxScreen, dyScreen) < 4) return;
        initFreeDrag();
      }

      const dx = axisLock === 'y' ? 0 : dxScreen / scale;
      const dy = axisLock === 'x' ? 0 : dyScreen / scale;
      let nextLeft = startLeft + dx;
      let nextTop = startTop + dy;

      const frameRect = frameEl.getBoundingClientRect();
      const pBox = parentBox ?? toFrameBox(frameRect, frameRect, scale);
      const innerMaxX = Math.max(0, pBox.width - pBorderL * 2 - elWidth);
      const innerMaxY = Math.max(0, pBox.height - pBorderT * 2 - elHeight);

      if (clampBounds) {
        nextLeft = Math.max(0, Math.min(innerMaxX, nextLeft));
        nextTop = Math.max(0, Math.min(innerMaxY, nextTop));
      }

      const pOffsetFromFrameX = parentEl
        ? (parentEl.getBoundingClientRect().left - frameRect.left) / scale + pBorderL
        : 0;
      const pOffsetFromFrameY = parentEl
        ? (parentEl.getBoundingClientRect().top - frameRect.top) / scale + pBorderT
        : 0;

      const rawFrameLeft = pOffsetFromFrameX + nextLeft;
      const rawFrameTop = pOffsetFromFrameY + nextTop;

      const snap = computeFreeRoamSnap(
        rawFrameLeft,
        rawFrameTop,
        elWidth,
        elHeight,
        pBox,
        siblingBoxes,
        mv.altKey
      );
      if (axisLock !== 'y') nextLeft += snap.dx;
      if (axisLock !== 'x') nextTop += snap.dy;

      if (clampBounds) {
        nextLeft = Math.max(0, Math.min(innerMaxX, nextLeft));
        nextTop = Math.max(0, Math.min(innerMaxY, nextTop));
      }

      currentLeft = Math.round(nextLeft);
      currentTop = Math.round(nextTop);
      el.style.left = `${currentLeft}px`;
      el.style.top = `${currentTop}px`;

      const displayFrameLeft = pOffsetFromFrameX + currentLeft;
      const displayFrameTop = pOffsetFromFrameY + currentTop;
      const activeBox: RectBox = {
        left: displayFrameLeft,
        top: displayFrameTop,
        right: displayFrameLeft + elWidth,
        bottom: displayFrameTop + elHeight,
        width: elWidth,
        height: elHeight,
        cx: displayFrameLeft + elWidth / 2,
        cy: displayFrameTop + elHeight / 2,
      };
      renderGuidesOverlay(frameEl, snap.guides, { x: currentLeft, y: currentTop, box: activeBox });
    };

    const cleanup = (commit: boolean) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      if (!dragging) return;

      el.classList.remove('is-free-dragging');
      if (parentEl && !parentHadExplicitHeight) {
        parentEl.style.minHeight = '';
      }
      document.body.classList.remove('kaalon-pointer-dragging');
      clearSmartGuidesLayer(frameEl);
      markJustDragged();
      if (commit) {
        if (responsiveScale && parentBox && parentBox.width > 1 && parentBox.height > 1) {
          const pctLeft = `${((currentLeft / parentBox.width) * 100).toFixed(2)}%`;
          const pctTop = `${((currentTop / parentBox.height) * 100).toFixed(2)}%`;
          const widthVal =
            hadExplicitWidth && !hadOrigWidthPct
              ? undefined
              : `${((elWidth / parentBox.width) * 100).toFixed(2)}%`;
          store.commitFreeRoamResponsivePosition(
            nodeId,
            {
              left: pctLeft,
              top: pctTop,
              right: '',
              bottom: '',
              ...(hadDockClear ? { transform: '' } : {}),
              ...(widthVal ? { width: widthVal } : {}),
            },
            !hadExplicitWidth
          );
        } else if (hadDockClear) {
          store.commitFreeRoamResponsivePosition(
            nodeId,
            {
              left: `${currentLeft}px`,
              top: `${currentTop}px`,
              right: '',
              bottom: '',
              transform: '',
              ...(hadExplicitWidth ? {} : { width: `${Math.round(elWidth)}px` }),
            },
            !hadExplicitWidth
          );
        } else {
          store.commitFreeRoamPosition(
            nodeId,
            currentLeft,
            currentTop,
            hadExplicitWidth ? undefined : Math.round(elWidth)
          );
        }
      }
    };

    const onUp = () => cleanup(true);
    const onCancel = () => cleanup(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  });
}

export function attachAltHoverMeasure(frameEl: HTMLElement, store: KaalonStore): void {
  let hoverTarget: HTMLElement | null = null;

  const restoreSelectionGuides = (selId: string | null) => {
    const page = store.getActivePage();
    if (selId && selId !== page.root.id && store.getState().selectedNodeIds.length <= 1) {
      const selEl = frameEl.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(selId)}"]`);
      if (selEl) {
        renderSelectionDistanceGuides(selEl, frameEl);
        return;
      }
    }
    clearSmartGuidesLayer(frameEl);
  };

  const update = (altHeld: boolean) => {
    const selId = store.getState().selectedNodeId;
    if (document.body.classList.contains('kaalon-pointer-dragging')) return;
    if (!altHeld || !selId) {
      restoreSelectionGuides(selId);
      return;
    }
    const selEl = frameEl.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(selId)}"]`);
    if (!selEl) {
      clearSmartGuidesLayer(frameEl);
      return;
    }
    const scale = getFrameScale(frameEl);
    const frameRect = frameEl.getBoundingClientRect();
    const selBox = toFrameBox(selEl.getBoundingClientRect(), frameRect, scale);

    if (hoverTarget && hoverTarget !== selEl && frameEl.contains(hoverTarget)) {
      const targetBox = toFrameBox(hoverTarget.getBoundingClientRect(), frameRect, scale);
      renderGuidesOverlay(frameEl, collectBoxToBoxMeasures(selBox, targetBox));
      return;
    }
    const parentEl = selEl.parentElement;
    const parentBox = toFrameBox((parentEl ?? frameEl).getBoundingClientRect(), frameRect, scale);
    renderGuidesOverlay(frameEl, collectNearestEdgeDistances(selBox, parentBox, []));
  };

  frameEl.addEventListener('mousemove', (e) => {
    const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-kaalon-id]');
    hoverTarget = hit ?? null;
    update(e.altKey);
  });
  frameEl.addEventListener('mouseleave', () => {
    hoverTarget = null;
    if (!document.body.classList.contains('kaalon-pointer-dragging')) {
      restoreSelectionGuides(store.getState().selectedNodeId);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'Alt') update(false);
  });
}

type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export function clearResizeOverlay(frameEl: HTMLElement): void {
  frameEl.querySelectorAll('.kaalon-resize-overlay').forEach((n) => n.remove());
}

export function renderSelectionResizeHandles(
  frameEl: HTMLElement,
  selectedEl: HTMLElement,
  nodeId: string,
  store: KaalonStore
): void {
  clearResizeOverlay(frameEl);
  if (!selectedEl.isConnected || !frameEl.contains(selectedEl)) return;

  const scale = getFrameScale(frameEl);
  const frameRect = frameEl.getBoundingClientRect();
  const box = toFrameBox(selectedEl.getBoundingClientRect(), frameRect, scale);
  if (box.width < 2 || box.height < 2) return;

  const overlay = document.createElement('div');
  overlay.className = 'kaalon-resize-overlay';
  overlay.style.left = `${box.left.toFixed(1)}px`;
  overlay.style.top = `${box.top.toFixed(1)}px`;
  overlay.style.width = `${box.width.toFixed(1)}px`;
  overlay.style.height = `${box.height.toFixed(1)}px`;

  const sizePill = document.createElement('div');
  sizePill.className = 'kaalon-size-pill';
  sizePill.hidden = true;
  overlay.appendChild(sizePill);

  const dirs: ResizeHandleDir[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  for (const dir of dirs) {
    const h = document.createElement('div');
    h.className = `kaalon-resize-handle is-${dir}`;
    h.dataset.handleDir = dir;
    h.title = 'Drag to resize width / height';
    h.addEventListener('pointerdown', (startEv) => {
      if (startEv.button !== 0) return;
      startEv.stopPropagation();
      startEv.preventDefault();

      const sx = startEv.clientX;
      const sy = startEv.clientY;
      const curScale = getFrameScale(frameEl);
      const liveFrameRect = frameEl.getBoundingClientRect();
      const parentEl = selectedEl.parentElement ?? frameEl;
      const pRect = parentEl.getBoundingClientRect();
      const elRect = selectedEl.getBoundingClientRect();
      const pStyle = getComputedStyle(parentEl);
      const pBorderL = parseFloat(pStyle.borderLeftWidth) || 0;
      const pBorderT = parseFloat(pStyle.borderTopWidth) || 0;

      const startW = elRect.width / curScale;
      const startH = elRect.height / curScale;
      const isFree = getComputedStyle(selectedEl).position === 'absolute';
      const startLeft = (elRect.left - pRect.left) / curScale - pBorderL;
      const startTop = (elRect.top - pRect.top) / curScale - pBorderT;
      const pOffsetFromFrameX = (pRect.left - liveFrameRect.left) / curScale + pBorderL;
      const pOffsetFromFrameY = (pRect.top - liveFrameRect.top) / curScale + pBorderT;

      const pBox = toFrameBox(pRect, liveFrameRect, curScale);
      const siblingBoxes: RectBox[] = [];
      for (const child of Array.from(parentEl.children)) {
        if (child === selectedEl || !(child instanceof HTMLElement)) continue;
        if (!child.hasAttribute('data-kaalon-id')) continue;
        siblingBoxes.push(toFrameBox(child.getBoundingClientRect(), liveFrameRect, curScale));
      }

      const parentWidthPx = Math.max(1, pBox.width - pBorderL * 2);
      const parentHeightPx = Math.max(1, pBox.height - pBorderT * 2);
      const parseConstraintPx = (raw: string, basisPx: number): number | null => {
        const s = raw.trim().toLowerCase();
        if (!s || s === 'none' || s === 'auto' || s === '0px') return null;
        if (s.endsWith('%')) {
          const pct = parseFloat(s);
          return Number.isFinite(pct) && pct > 0 ? (pct / 100) * basisPx : null;
        }
        if (s.endsWith('px')) {
          const px = parseFloat(s);
          return Number.isFinite(px) && px > 0 ? px : null;
        }
        return null;
      };

      const cs = getComputedStyle(selectedEl);
      const minW = Math.max(24, parseConstraintPx(cs.minWidth, parentWidthPx) ?? 24);
      const maxW = Math.max(minW, parseConstraintPx(cs.maxWidth, parentWidthPx) ?? Number.POSITIVE_INFINITY);
      const minH = Math.max(20, parseConstraintPx(cs.minHeight, parentHeightPx) ?? 20);
      const maxH = Math.max(minH, parseConstraintPx(cs.maxHeight, parentHeightPx) ?? Number.POSITIVE_INFINITY);

      const clampBounds = selectedEl.getAttribute('data-kaalon-clamp-bounds') === 'true';
      const keepAspect = selectedEl.getAttribute('data-kaalon-keep-aspect') === 'true';
      const aspectRatio = startW / Math.max(1, startH);
      const isScaleMode =
        selectedEl.getAttribute('data-kaalon-responsive') === 'scale' ||
        selectedEl.style.width.trim().endsWith('%');
      const hadDockClear = Boolean(
        selectedEl.style.right ||
          selectedEl.style.bottom ||
          (selectedEl.style.transform && selectedEl.style.transform.includes('-50%'))
      );

      let finalW = Math.round(startW);
      let finalH = Math.round(startH);
      let finalLeft = Math.round(startLeft);
      let finalTop = Math.round(startTop);
      let resized = false;

      const snapTargets = [pBox, ...siblingBoxes];
      const SNAP = 6;

      const onMove = (mv: PointerEvent) => {
        const dx = (mv.clientX - sx) / curScale;
        const dy = (mv.clientY - sy) / curScale;
        if (!resized && Math.hypot(dx, dy) < 2) return;
        if (!resized) {
          resized = true;
          if (isFree) {
            selectedEl.style.right = '';
            selectedEl.style.bottom = '';
            if (hadDockClear && selectedEl.style.transform.includes('-50%')) {
              selectedEl.style.transform = '';
            }
            selectedEl.style.left = `${Math.round(startLeft)}px`;
            selectedEl.style.top = `${Math.round(startTop)}px`;
          }
          document.body.classList.add('kaalon-pointer-dragging');
        }

        let w = startW;
        let hVal = startH;
        let leftVal = startLeft;
        let topVal = startTop;
        const resizeGuides: GuideLine[] = [];

        if (dir.includes('e')) {
          w = Math.min(maxW, Math.max(minW, startW + dx));
          if (!mv.altKey) {
            const rawRight = pOffsetFromFrameX + startLeft + w;
            let bestDiff = SNAP + 1;
            let snapLine: GuideLine | null = null;
            for (const t of snapTargets) {
              for (const edgeX of [t.left, t.cx, t.right]) {
                const diff = edgeX - rawRight;
                if (Math.abs(diff) < Math.abs(bestDiff)) {
                  bestDiff = diff;
                  snapLine = {
                    x1: edgeX,
                    y1: Math.min(pOffsetFromFrameY + topVal, t.top) - 10,
                    x2: edgeX,
                    y2: Math.max(pOffsetFromFrameY + topVal + hVal, t.bottom) + 10,
                    kind: edgeX === t.cx ? 'center' : 'edge',
                  };
                }
              }
            }
            if (Math.abs(bestDiff) <= SNAP && snapLine) {
              w = Math.min(maxW, Math.max(minW, w + bestDiff));
              resizeGuides.push(snapLine);
            }
          }
          if (clampBounds && isFree) {
            w = Math.min(w, Math.max(minW, parentWidthPx - startLeft));
          }
        }

        if (dir.includes('w')) {
          w = Math.min(maxW, Math.max(minW, startW - dx));
          if (isFree) {
            leftVal = startLeft + (startW - w);
            if (!mv.altKey) {
              const rawLeft = pOffsetFromFrameX + leftVal;
              let bestDiff = SNAP + 1;
              let snapLine: GuideLine | null = null;
              for (const t of snapTargets) {
                for (const edgeX of [t.left, t.cx, t.right]) {
                  const diff = edgeX - rawLeft;
                  if (Math.abs(diff) < Math.abs(bestDiff)) {
                    bestDiff = diff;
                    snapLine = {
                      x1: edgeX,
                      y1: Math.min(pOffsetFromFrameY + topVal, t.top) - 10,
                      x2: edgeX,
                      y2: Math.max(pOffsetFromFrameY + topVal + hVal, t.bottom) + 10,
                      kind: edgeX === t.cx ? 'center' : 'edge',
                    };
                  }
                }
              }
              if (Math.abs(bestDiff) <= SNAP && snapLine) {
                const candW = w - bestDiff;
                if (candW >= minW && candW <= maxW) {
                  w = candW;
                  leftVal = startLeft + (startW - w);
                  resizeGuides.push(snapLine);
                }
              }
            }
            if (clampBounds && leftVal < 0) {
              w = Math.min(maxW, Math.max(minW, startLeft + startW));
              leftVal = 0;
            }
          }
        }

        if (dir.includes('s')) {
          hVal = Math.min(maxH, Math.max(minH, startH + dy));
          if (!mv.altKey) {
            const rawBottom = pOffsetFromFrameY + startTop + hVal;
            let bestDiff = SNAP + 1;
            let snapLine: GuideLine | null = null;
            for (const t of snapTargets) {
              for (const edgeY of [t.top, t.cy, t.bottom]) {
                const diff = edgeY - rawBottom;
                if (Math.abs(diff) < Math.abs(bestDiff)) {
                  bestDiff = diff;
                  snapLine = {
                    x1: Math.min(pOffsetFromFrameX + leftVal, t.left) - 10,
                    y1: edgeY,
                    x2: Math.max(pOffsetFromFrameX + leftVal + w, t.right) + 10,
                    y2: edgeY,
                    kind: edgeY === t.cy ? 'center' : 'edge',
                  };
                }
              }
            }
            if (Math.abs(bestDiff) <= SNAP && snapLine) {
              hVal = Math.min(maxH, Math.max(minH, hVal + bestDiff));
              resizeGuides.push(snapLine);
            }
          }
          if (clampBounds && isFree) {
            hVal = Math.min(hVal, Math.max(minH, parentHeightPx - startTop));
          }
        }

        if (dir.includes('n')) {
          hVal = Math.min(maxH, Math.max(minH, startH - dy));
          if (isFree) {
            topVal = startTop + (startH - hVal);
            if (!mv.altKey) {
              const rawTop = pOffsetFromFrameY + topVal;
              let bestDiff = SNAP + 1;
              let snapLine: GuideLine | null = null;
              for (const t of snapTargets) {
                for (const edgeY of [t.top, t.cy, t.bottom]) {
                  const diff = edgeY - rawTop;
                  if (Math.abs(diff) < Math.abs(bestDiff)) {
                    bestDiff = diff;
                    snapLine = {
                      x1: Math.min(pOffsetFromFrameX + leftVal, t.left) - 10,
                      y1: edgeY,
                      x2: Math.max(pOffsetFromFrameX + leftVal + w, t.right) + 10,
                      y2: edgeY,
                      kind: edgeY === t.cy ? 'center' : 'edge',
                    };
                  }
                }
              }
              if (Math.abs(bestDiff) <= SNAP && snapLine) {
                const candH = hVal - bestDiff;
                if (candH >= minH && candH <= maxH) {
                  hVal = candH;
                  topVal = startTop + (startH - hVal);
                  resizeGuides.push(snapLine);
                }
              }
            }
            if (clampBounds && topVal < 0) {
              hVal = Math.min(maxH, Math.max(minH, startTop + startH));
              topVal = 0;
            }
          }
        }

        if ((keepAspect || mv.shiftKey) && dir.length === 2) {
          hVal = Math.min(maxH, Math.max(minH, w / aspectRatio));
          if (isFree && dir.includes('n')) topVal = startTop + (startH - hVal);
        }

        finalW = Math.round(w);
        finalH = Math.round(hVal);
        finalLeft = Math.round(leftVal);
        finalTop = Math.round(topVal);

        if (dir.includes('e') || dir.includes('w')) {
          selectedEl.style.width = `${finalW}px`;
        }
        if (dir.includes('n') || dir.includes('s')) {
          selectedEl.style.height = `${finalH}px`;
        }
        if (isFree && dir.includes('w')) selectedEl.style.left = `${finalLeft}px`;
        if (isFree && dir.includes('n')) selectedEl.style.top = `${finalTop}px`;

        const latestFrameRect = frameEl.getBoundingClientRect();
        const liveBox = toFrameBox(selectedEl.getBoundingClientRect(), latestFrameRect, curScale);
        overlay.style.left = `${liveBox.left.toFixed(1)}px`;
        overlay.style.top = `${liveBox.top.toFixed(1)}px`;
        overlay.style.width = `${liveBox.width.toFixed(1)}px`;
        overlay.style.height = `${liveBox.height.toFixed(1)}px`;
        sizePill.textContent = `${finalW} × ${finalH}px`;
        sizePill.hidden = false;

        const measureGuides = collectNearestEdgeDistances(liveBox, pBox, siblingBoxes);
        renderGuidesOverlay(frameEl, [...resizeGuides, ...measureGuides]);
      };

      const finish = (commit: boolean) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        document.body.classList.remove('kaalon-pointer-dragging');
        sizePill.hidden = true;
        clearSmartGuidesLayer(frameEl);
        if (!resized) return;
        markJustDragged();
        if (commit) {
          const patch: Record<string, string> = {};
          if (dir.includes('e') || dir.includes('w')) {
            patch.width =
              isScaleMode && parentWidthPx > 1
                ? `${((finalW / parentWidthPx) * 100).toFixed(2)}%`
                : `${finalW}px`;
          }
          if (dir.includes('n') || dir.includes('s')) patch.height = `${finalH}px`;
          if (isFree && dir.includes('w')) {
            patch.left =
              isScaleMode && parentWidthPx > 1
                ? `${((finalLeft / parentWidthPx) * 100).toFixed(2)}%`
                : `${finalLeft}px`;
            if (hadDockClear) {
              patch.right = '';
              patch.transform = '';
            }
          }
          if (isFree && dir.includes('n')) {
            patch.top = `${finalTop}px`;
            if (hadDockClear) {
              patch.bottom = '';
              patch.transform = '';
            }
          }
          store.updateNodeStyles(nodeId, store.getState().viewportMode, patch);
        }
      };

      const onUp = () => finish(true);
      const onCancel = () => finish(false);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });
    overlay.appendChild(h);
  }

  frameEl.appendChild(overlay);
}

/** Computes nearest horizontal and vertical edge distances from `box` to `container`. */
export function computeNearestEdgeMeasurements(box: RectBox, container: RectBox): GuideLine[] {
  const lines: GuideLine[] = [];
  const dLeft = Math.round(box.left - container.left);
  const dRight = Math.round(container.right - box.right);
  const pickRight = dRight > 0 && (dLeft <= 0 || dRight <= dLeft);
  if (pickRight) {
    lines.push({
      x1: box.right,
      y1: box.cy,
      x2: container.right,
      y2: box.cy,
      kind: 'measure',
      label: `${dRight}px`,
    });
  } else if (dLeft > 0) {
    lines.push({
      x1: container.left,
      y1: box.cy,
      x2: box.left,
      y2: box.cy,
      kind: 'measure',
      label: `${dLeft}px`,
    });
  }

  const dTop = Math.round(box.top - container.top);
  const dBottom = Math.round(container.bottom - box.bottom);
  const pickBottom = dBottom > 0 && (dTop <= 0 || dBottom < dTop);
  if (pickBottom) {
    lines.push({
      x1: box.cx,
      y1: box.bottom,
      x2: box.cx,
      y2: container.bottom,
      kind: 'measure',
      label: `${dBottom}px`,
    });
  } else if (dTop > 0) {
    lines.push({
      x1: box.cx,
      y1: container.top,
      x2: box.cx,
      y2: box.top,
      kind: 'measure',
      label: `${dTop}px`,
    });
  }
  return lines;
}

/** Renders live dashed edge measurement lines, endpoint rings, and px pills for a selected element. */
export function renderSelectionDistanceGuides(selectedEl: HTMLElement, frameEl: HTMLElement): void {
  if (!selectedEl.isConnected || !frameEl.contains(selectedEl)) {
    clearSmartGuidesLayer(frameEl);
    return;
  }
  const scale = getFrameScale(frameEl);
  const frameRect = frameEl.getBoundingClientRect();
  const box = toFrameBox(selectedEl.getBoundingClientRect(), frameRect, scale);
  const parentEl = selectedEl.parentElement && frameEl.contains(selectedEl.parentElement)
    ? selectedEl.parentElement
    : frameEl;
  let containerBox = toFrameBox(parentEl.getBoundingClientRect(), frameRect, scale);
  if (
    Math.abs(containerBox.left - box.left) < 1 &&
    Math.abs(containerBox.right - box.right) < 1
  ) {
    containerBox = toFrameBox(frameRect, frameRect, scale);
  }
  const guides = computeNearestEdgeMeasurements(box, containerBox);
  if (guides.length === 0) {
    clearSmartGuidesLayer(frameEl);
    return;
  }
  renderGuidesOverlay(frameEl, guides);
}
