import { CONTAINER_TAGS, createBlockNode, VOID_TAGS } from '../core/blocks';
import { getPaletteById, paletteToCssVars, resolvePagePalette } from '../core/colorPalettes';
import {
  formatOsLabel,
  getDevicePreset,
  isNodeHiddenForSimulation,
  resolveEffectiveOs,
  resolvePresetDimensions,
} from '../core/devicePresets';
import {
  applyAllSafeDiagnosticFixes,
  applyDiagnosticFix,
  type DiagnosticCategory,
  type StudioDiagnostic,
  validateProject,
} from '../core/diagnostics';
import { buildFontStylesheetUrls, resolveFontCssValue } from '../core/fonts';
import { createKaalonLandingProject } from '../core/kaalonLandingProject';
import { readFileAsDataUrl, sanitizeSvgCode } from '../core/mediaTools';
import { findParentById, type KaalonStore } from '../core/state';
import type { CanvasNode, KaalonProject, StyleMap, ViewportMode } from '../core/types';
import {
  autoScrollContainer,
  clearActiveDragPayload,
  commitCanvasDrop,
  FloatingDropIndicator,
  hasCanvasDragData,
  parseSanitizedSvg,
  readCanvasDragData,
  resolveCanvasDropTarget,
  wasJustPointerDragged,
} from './dragDrop';
import {
  attachAltHoverMeasure,
  attachFreeRoamBehavior,
  clearResizeOverlay,
  clearSmartGuidesLayer,
  getFrameScale,
  renderSelectionDistanceGuides,
  renderSelectionResizeHandles,
} from './freeRoam';
import { createIcon } from './icons';

function mergeStylesForViewport(node: CanvasNode, viewport: ViewportMode): StyleMap {
  if (viewport === 'desktop') return node.styles.desktop;
  if (viewport === 'tablet') {
    return { ...node.styles.desktop, ...(node.styles.tablet ?? {}) };
  }
  return {
    ...node.styles.desktop,
    ...(node.styles.tablet ?? {}),
    ...(node.styles.mobile ?? {}),
  };
}

function applySafeStyles(el: HTMLElement, styles: StyleMap): void {
  for (const [prop, value] of Object.entries(styles)) {
    if (value !== undefined && value !== '') {
      el.style.setProperty(prop, value);
    }
  }
}

function buildAncestorTrail(root: CanvasNode, targetId: string | null): CanvasNode[] {
  if (!targetId) return [root];
  const path: CanvasNode[] = [];
  const walk = (node: CanvasNode): boolean => {
    path.push(node);
    if (node.id === targetId) return true;
    for (const child of node.children) {
      if (walk(child)) return true;
    }
    path.pop();
    return false;
  };
  return walk(root) ? path : [root];
}

const INLINE_TEXT_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'span',
  'a',
  'button',
  'label',
  'li',
  'blockquote',
  'figcaption',
  'small',
  'strong',
  'em',
  'td',
  'th',
  'dt',
  'dd',
  'div',
]);

const SINGLE_LINE_INLINE_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'button', 'label', 'span', 'small', 'strong', 'em']);
const FORM_CONTROL_TAGS = new Set(['input', 'textarea', 'select']);

function findNodeByIdLocal(root: CanvasNode, id: string): CanvasNode | null {
  if (root.id === id) return root;
  for (const ch of root.children) {
    const hit = findNodeByIdLocal(ch, id);
    if (hit) return hit;
  }
  return null;
}

function findInlineTextTarget(node: CanvasNode): CanvasNode | null {
  const tag = node.tag.toLowerCase();
  if (VOID_TAGS.has(tag) || node.customCode) return null;
  if (node.children.length === 0 && (node.text !== undefined || INLINE_TEXT_TAGS.has(tag))) {
    return node;
  }
  const textKids = node.children.filter(
    (c) => !c.customCode && !VOID_TAGS.has(c.tag.toLowerCase()) && c.children.length === 0 && (c.text !== undefined || INLINE_TEXT_TAGS.has(c.tag.toLowerCase()))
  );
  if (textKids.length === 1) return textKids[0];
  return null;
}

export function createCanvasStage(
  store: KaalonStore,
  callbacks?: { onOpenLogicStudio?: (stackId?: string) => void; onNotify?: (msg: string) => void }
): HTMLElement {
  const stageWrap = document.createElement('div');
  stageWrap.className = 'canvas-stage-wrap';

  let boardDiagExpanded = false;
  let boardDiagFilter: 'all' | 'errors' | 'warnings' | DiagnosticCategory = 'all';
  const boardDiagWrap = document.createElement('div');
  boardDiagWrap.className = 'canvas-diag-strip-wrap';
  boardDiagWrap.hidden = true;

  const boardDiagBar = document.createElement('div');
  boardDiagBar.className = 'canvas-diag-strip';
  const boardDiagList = document.createElement('div');
  boardDiagList.className = 'canvas-diag-list';
  boardDiagList.setAttribute('aria-hidden', 'true');
  boardDiagWrap.append(boardDiagBar, boardDiagList);

  const scrollWrap = document.createElement('div');
  scrollWrap.className = 'canvas-viewport-scroll';

  const scaleShell = document.createElement('div');
  scaleShell.className = 'canvas-scale-shell';

  const frame = document.createElement('div');
  frame.className = 'canvas-frame';

  const deviceChrome = document.createElement('div');
  deviceChrome.className = 'canvas-device-chrome';
  deviceChrome.hidden = true;
  const deviceChromeLabel = document.createElement('span');
  deviceChromeLabel.className = 'canvas-device-label';
  const deviceChromeActions = document.createElement('div');
  deviceChromeActions.className = 'canvas-device-actions';
  const rotateBtn = document.createElement('button');
  rotateBtn.type = 'button';
  rotateBtn.className = 'tb-btn';
  rotateBtn.textContent = 'Rotate';
  rotateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    store.toggleDeviceOrientation();
  });
  const resetFluidBtn = document.createElement('button');
  resetFluidBtn.type = 'button';
  resetFluidBtn.className = 'tb-btn tb-flat';
  resetFluidBtn.textContent = 'Fluid';
  resetFluidBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    store.setDevicePreset('desktop-fluid');
  });
  deviceChromeActions.append(rotateBtn, resetFluidBtn);
  deviceChrome.append(deviceChromeLabel, deviceChromeActions);

  const rootMount = document.createElement('div');
  rootMount.className = 'canvas-root';
  rootMount.addEventListener('dblclick', (e) => {
    const rawTarget = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-kaalon-id]');
    if (!rawTarget || rawTarget.contentEditable === 'true') return;
    const nodeId = rawTarget.getAttribute('data-kaalon-id');
    const pageRoot = store.getActivePage().root;
    if (!nodeId || nodeId === pageRoot.id) return;
    const node = findNodeByIdLocal(pageRoot, nodeId);
    if (!node || node.attrs['data-kaalon-locked'] === 'true') return;
    const nodeTag = node.tag.toLowerCase();
    if (
      (nodeTag === 'input' || nodeTag === 'textarea') &&
      (rawTarget instanceof HTMLInputElement || rawTarget instanceof HTMLTextAreaElement)
    ) {
      e.stopPropagation();
      const editAttr = node.attrs.value !== undefined && node.attrs.value !== '' ? 'value' : 'placeholder';
      const prevVal = node.attrs[editAttr] ?? '';
      rawTarget.removeAttribute('readonly');
      rawTarget.classList.add('is-inline-editing');
      rawTarget.value = prevVal;
      rawTarget.focus();
      try {
        rawTarget.select();
      } catch {
        // Ignore selection fallback
      }
      let cancelled = false;
      const finishInput = () => {
        rawTarget.setAttribute('readonly', 'true');
        rawTarget.classList.remove('is-inline-editing');
        rawTarget.removeEventListener('blur', finishInput);
        rawTarget.removeEventListener('keydown', onInputKey);
        if (cancelled) {
          if (editAttr === 'value') rawTarget.value = prevVal;
          else rawTarget.value = node.attrs.value ?? '';
          return;
        }
        const nextVal = rawTarget.value;
        if (editAttr === 'placeholder') {
          rawTarget.value = node.attrs.value ?? '';
        }
        if (nextVal !== prevVal) {
          store.updateNodeAttr(node.id, editAttr, nextVal);
        }
      };
      const onInputKey = (ev: Event) => {
        const ke = ev as KeyboardEvent;
        if (ke.key === 'Escape') {
          ke.preventDefault();
          cancelled = true;
          rawTarget.blur();
        } else if (ke.key === 'Enter' && (nodeTag === 'input' || ke.ctrlKey || ke.metaKey)) {
          ke.preventDefault();
          rawTarget.blur();
        }
      };
      rawTarget.addEventListener('blur', finishInput);
      rawTarget.addEventListener('keydown', onInputKey);
      return;
    }
    const textNode = findInlineTextTarget(node);
    if (!textNode) return;
    const targetEl =
      textNode.id === node.id
        ? rawTarget
        : rawTarget.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(textNode.id)}"]`) ?? rawTarget;
    if (!targetEl || !targetEl.isConnected) return;
    e.stopPropagation();

    const prevText = textNode.text ?? targetEl.textContent ?? '';
    const targetTag = textNode.tag.toLowerCase();
    targetEl.classList.add('is-inline-editing');
    targetEl.contentEditable = 'true';
    targetEl.focus();
    try {
      if (targetEl.isConnected) {
        const range = document.createRange();
        range.selectNodeContents(targetEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    } catch {
      // Ignore range selection fallback
    }

    let cancelled = false;
    const finish = () => {
      targetEl.contentEditable = 'false';
      targetEl.classList.remove('is-inline-editing');
      targetEl.removeEventListener('blur', finish);
      targetEl.removeEventListener('keydown', onKeyDown);
      if (cancelled) {
        targetEl.textContent = prevText;
        return;
      }
      const nextText = targetEl.textContent ?? '';
      if (nextText !== (textNode.text ?? '')) {
        store.updateNodeText(textNode.id, nextText);
      }
    };
    const onKeyDown = (ke: KeyboardEvent) => {
      if (ke.key === 'Escape') {
        ke.preventDefault();
        cancelled = true;
        targetEl.blur();
      } else if (
        ke.key === 'Enter' &&
        (SINGLE_LINE_INLINE_TAGS.has(targetTag) || ke.ctrlKey || ke.metaKey)
      ) {
        ke.preventDefault();
        targetEl.blur();
      }
    };
    targetEl.addEventListener('blur', finish);
    targetEl.addEventListener('keydown', onKeyDown);
  });
  frame.append(deviceChrome, rootMount);
  scaleShell.appendChild(frame);
  scrollWrap.appendChild(scaleShell);

  // Bottom Status & Breadcrumb Bar
  const statusBar = document.createElement('div');
  statusBar.className = 'canvas-status-bar';
  const breadcrumbsEl = document.createElement('div');
  breadcrumbsEl.className = 'canvas-breadcrumbs';
  const statusRight = document.createElement('div');
  statusRight.className = 'canvas-status-right';

  const toggleLeftBtn = document.createElement('button');
  toggleLeftBtn.type = 'button';
  toggleLeftBtn.className = 'tb-btn tb-icon-btn tb-flat';
  toggleLeftBtn.title = 'Toggle Left Drawer';
  toggleLeftBtn.ariaLabel = 'Toggle Left Drawer';
  toggleLeftBtn.appendChild(createIcon('panel-left', 14));
  toggleLeftBtn.addEventListener('click', () => store.toggleLeftPanel());

  const toggleRightBtn = document.createElement('button');
  toggleRightBtn.type = 'button';
  toggleRightBtn.className = 'tb-btn tb-icon-btn tb-flat';
  toggleRightBtn.title = 'Toggle Inspector';
  toggleRightBtn.ariaLabel = 'Toggle Inspector';
  toggleRightBtn.appendChild(createIcon('panel-right', 14));
  toggleRightBtn.addEventListener('click', () => store.toggleInspector());

  let showOutlines = false;
  const outlineBtn = document.createElement('button');
  outlineBtn.type = 'button';
  outlineBtn.className = 'tb-btn tb-flat';
  outlineBtn.textContent = 'Guides: Off';
  outlineBtn.addEventListener('click', () => {
    showOutlines = !showOutlines;
    outlineBtn.textContent = showOutlines ? 'Guides: On' : 'Guides: Off';
    frame.classList.toggle('show-guides', showOutlines);
  });

  attachAltHoverMeasure(frame, store);

  const diagBtn = document.createElement('button');
  diagBtn.type = 'button';
  diagBtn.className = 'tb-btn tb-flat canvas-diag-btn';
  diagBtn.title = 'Inspect page, element, section, and logic diagnostics';
  diagBtn.textContent = '0 Issues';

  const diagPopover = document.createElement('div');
  diagPopover.className = 'studio-diagnostics-popover';
  diagPopover.hidden = true;

  diagBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    diagPopover.hidden = !diagPopover.hidden;
  });

  document.addEventListener('click', (e) => {
    const t = e.target as Node | null;
    if (t && (diagPopover.contains(t) || diagBtn.contains(t))) return;
    diagPopover.hidden = true;
  });

  const vpReadout = document.createElement('span');
  vpReadout.className = 'vp-readout';

  statusRight.append(toggleLeftBtn, toggleRightBtn, outlineBtn, diagBtn, vpReadout);
  statusBar.append(breadcrumbsEl, statusRight);

  const hoverPill = document.createElement('div');
  hoverPill.className = 'kaalon-hover-pill';
  hoverPill.hidden = true;

  const hideHoverPill = () => {
    hoverPill.hidden = true;
  };

  frame.addEventListener('mousemove', (e) => {
    if (
      document.body.classList.contains('kaalon-pointer-dragging') ||
      frame.querySelector('.is-inline-editing')
    ) {
      hideHoverPill();
      return;
    }
    const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>('.kaalon-node[data-kaalon-id]');
    const nodeId = hit?.dataset.kaalonId;
    const st = store.getState();
    const page = store.getActivePage();
    if (!hit || !nodeId || nodeId === page.root.id || nodeId === st.selectedNodeId) {
      hideHoverPill();
      return;
    }
    const node = findNodeByIdLocal(page.root, nodeId);
    const rect = hit.getBoundingClientRect();
    const stageRect = stageWrap.getBoundingClientRect();
    const scale = getFrameScale(frame);
    const w = Math.round(rect.width / scale);
    const h = Math.round(rect.height / scale);
    const label = node?.label || hit.tagName.toLowerCase();
    hoverPill.textContent = `${label}  ${w}×${h}`;
    const relLeft = rect.left - stageRect.left;
    const relTop = rect.top - stageRect.top;
    const clampedLeft = Math.max(8, Math.min(stageRect.width - 200, relLeft));
    const topPos = relTop >= 30 ? relTop - 24 : relTop + 6;
    hoverPill.style.left = `${Math.round(clampedLeft)}px`;
    hoverPill.style.top = `${Math.round(topPos)}px`;
    hoverPill.hidden = false;
  });

  frame.addEventListener('mouseleave', hideHoverPill);

  stageWrap.append(boardDiagWrap, scrollWrap, statusBar, diagPopover, hoverPill);

  const toolbar = document.createElement('div');
  toolbar.className = 'canvas-toolbar';
  toolbar.hidden = true;

  const tagLabel = document.createElement('span');
  tagLabel.style.fontFamily = 'var(--font-mono)';
  tagLabel.style.marginRight = '4px';

  const upBtn = document.createElement('button');
  upBtn.type = 'button';
  upBtn.title = 'Move Up';
  upBtn.appendChild(createIcon('up', 12));
  upBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const sel = store.getState().selectedNodeId;
    const node = store.getSelectedNode();
    if (sel && node?.attrs['data-kaalon-locked'] !== 'true') store.nudgeNode(sel, -1);
  });

  const downBtn = document.createElement('button');
  downBtn.type = 'button';
  downBtn.title = 'Move Down';
  downBtn.appendChild(createIcon('down', 12));
  downBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const sel = store.getState().selectedNodeId;
    const node = store.getSelectedNode();
    if (sel && node?.attrs['data-kaalon-locked'] !== 'true') store.nudgeNode(sel, 1);
  });

  const dupBtn = document.createElement('button');
  dupBtn.type = 'button';
  dupBtn.title = 'Duplicate';
  dupBtn.appendChild(createIcon('copy', 12));
  dupBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const sel = store.getState().selectedNodeId;
    if (sel) store.duplicateNode(sel);
  });

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.title = 'Delete';
  delBtn.appendChild(createIcon('trash', 12));
  delBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const sel = store.getState().selectedNodeId;
    const node = store.getSelectedNode();
    if (sel && node?.attrs['data-kaalon-locked'] !== 'true') store.removeNode(sel);
  });

  toolbar.append(tagLabel, upBtn, downBtn, dupBtn, delBtn);
  document.body.appendChild(toolbar);

  const dropIndicator = new FloatingDropIndicator();

  function clearDropIndicators(): void {
    dropIndicator.hide();
  }

  function computeDropZone(
    el: HTMLElement,
    node: CanvasNode,
    clientY: number
  ): 'before' | 'inside' | 'after' {
    const rect = el.getBoundingClientRect();
    const ratio = (clientY - rect.top) / Math.max(1, rect.height);
    if (CONTAINER_TAGS.has(node.tag) && !node.customCode && ratio > 0.25 && ratio < 0.75) {
      return 'inside';
    }
    return ratio < 0.5 ? 'before' : 'after';
  }

  let nodeDiagsMap = new Map<string, StudioDiagnostic[]>();

  function renderNode(node: CanvasNode, isRoot: boolean): HTMLElement {
    const st = store.getState();
    const tag = isRoot ? 'div' : node.tag.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'div';
    const el = document.createElement(tag);
    el.dataset.kaalonId = node.id;

    if (!isRoot) {
      el.classList.add('kaalon-node');
      const isPrimary = st.selectedNodeId === node.id;
      const isMulti = st.selectedNodeIds.includes(node.id);
      if (isPrimary) {
        el.classList.add('is-selected');
      } else if (isMulti) {
        el.classList.add('is-multi-selected');
      }
      if (node.attrs['data-kaalon-hidden'] === 'true') {
        el.classList.add('is-node-hidden');
      }
      if (node.attrs['data-kaalon-locked'] === 'true') {
        el.classList.add('is-node-locked');
      }
      const nodeDiags = nodeDiagsMap.get(node.id);
      if (nodeDiags && nodeDiags.length > 0) {
        const hasErr = nodeDiags.some((d) => d.severity === 'error');
        el.classList.add(hasErr ? 'has-diag-error' : 'has-diag-warning');
        el.dataset.diagTip = nodeDiags.map((d) => d.title).join(' | ');
        el.title = nodeDiags.map((d) => `${d.severity.toUpperCase()}: ${d.title}`).join('\n');
      }
      const preset = getDevicePreset(st.devicePreset);
      const effectiveOs = resolveEffectiveOs(st.simulatedOs, st.devicePreset);
      const simHidden = st.previewVisibilityGates
        ? isNodeHiddenForSimulation(node, {
            viewport: st.viewportMode,
            os: effectiveOs,
            form: preset.form,
            modelHint: preset.modelHint,
          })
        : false;
      if (simHidden) {
        el.classList.add('is-vp-hidden');
      }
    }

    for (const [k, v] of Object.entries(node.attrs)) {
      if (k.toLowerCase().startsWith('on')) continue;
      if (k === 'href' || k === 'action') continue;
      el.setAttribute(k, v);
    }

    if (tag === 'a') {
      el.addEventListener('click', (e) => e.preventDefault());
    }
    if (tag === 'form') {
      el.addEventListener('submit', (e) => e.preventDefault());
    }

    applySafeStyles(el, mergeStylesForViewport(node, st.viewportMode));

    if (node.motion?.transform) {
      el.style.transform = node.motion.transform;
    }
    if (node.motion?.transition) {
      el.style.transition = node.motion.transition;
    }

    if (node.customCode) {
      const sanitizedSvg = parseSanitizedSvg(node.customCode.html ?? '');
      if (sanitizedSvg) {
        const wStyle = el.style.width;
        const hStyle = el.style.height;
        if (wStyle && wStyle !== 'auto') sanitizedSvg.style.width = '100%';
        if (hStyle && hStyle !== 'auto') sanitizedSvg.style.height = '100%';
        el.appendChild(sanitizedSvg);
      } else {
        const box = document.createElement('div');
        box.className = 'custom-code-preview';
        const head = document.createElement('div');
        head.className = 'custom-code-preview-head';
        head.appendChild(createIcon('custom-code', 14));
        const label = document.createElement('span');
        label.textContent = node.label || 'Custom Code Block';
        head.appendChild(label);

        const snippet = document.createElement('pre');
        snippet.className = 'custom-code-preview-snippet';
        const rawHtml = (node.customCode.html ?? '').trim();
        snippet.textContent = rawHtml.slice(0, 260) || 'Empty custom code block';
        box.append(head, snippet);
        el.appendChild(box);
      }
    } else if (VOID_TAGS.has(tag)) {
      // void elements have no children
    } else if (node.children.length > 0) {
      if (node.text) {
        el.appendChild(document.createTextNode(node.text));
      }
      for (const child of node.children) {
        el.appendChild(renderNode(child, false));
      }
    } else if (node.text !== undefined) {
      el.textContent = node.text;
    }

    if (
      !isRoot &&
      (tag === 'header' || tag === 'nav') &&
      node.attrs['data-kaalon-mobile-menu'] &&
      node.attrs['data-kaalon-mobile-menu'] !== 'off' &&
      st.viewportMode === 'mobile'
    ) {
      const mobPill = document.createElement('span');
      mobPill.className = 'kaalon-studio-mob-trigger';
      mobPill.textContent = node.attrs['data-kaalon-mobile-label']?.trim() || 'Menu';
      el.appendChild(mobPill);
    }

    if (!isRoot) {
      const isLocked = node.attrs['data-kaalon-locked'] === 'true';
      if (FORM_CONTROL_TAGS.has(tag)) {
        el.classList.add('kaalon-canvas-input-guard');
        el.setAttribute('tabindex', '-1');
        if (tag === 'input' || tag === 'textarea') {
          el.setAttribute('readonly', 'true');
        }
        el.addEventListener('mousedown', (e) => {
          if (!el.classList.contains('is-inline-editing')) {
            e.preventDefault();
          }
        });
      }

      el.addEventListener('mousedown', (e) => {
        if (e.shiftKey && !el.classList.contains('is-inline-editing')) {
          e.preventDefault();
          window.getSelection()?.removeAllRanges();
        }
      });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.shiftKey) {
          window.getSelection()?.removeAllRanges();
        }
        if (wasJustPointerDragged()) return;
        if (el.classList.contains('is-inline-editing') || el.contentEditable === 'true' || el.querySelector('[contenteditable="true"], .is-inline-editing')) return;
        store.selectNode(node.id, e.shiftKey);
      });

      if (!isLocked) {
        attachFreeRoamBehavior(el, node.id, store, frame);
      }
    }

    el.addEventListener('dragover', (e) => {
      if (!hasCanvasDragData(e.dataTransfer)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const payload = readCanvasDragData(e.dataTransfer);
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = payload?.kind === 'node' ? 'move' : 'copy';
      }
      autoScrollContainer(scrollWrap, e.clientY);
      if (payload) {
        const resolved = resolveCanvasDropTarget(e.clientX, e.clientY, payload, store);
        if (resolved) {
          dropIndicator.show(resolved.visualEl, resolved.zone, resolved.hintLabel);
          return;
        }
      }
      if (isRoot) {
        dropIndicator.show(el, 'inside', 'Append to Page');
      } else {
        const zone = computeDropZone(el, node, e.clientY);
        dropIndicator.show(el, zone);
      }
    });

    el.addEventListener('dragleave', (e) => {
      if (e.target === rootMount) {
        clearDropIndicators();
      }
    });

    el.addEventListener('drop', (e) => {
      if (!hasCanvasDragData(e.dataTransfer)) return;
      e.preventDefault();
      e.stopPropagation();
      clearDropIndicators();

      const payload = readCanvasDragData(e.dataTransfer);
      clearActiveDragPayload();
      if (!payload) return;

      const resolved = resolveCanvasDropTarget(e.clientX, e.clientY, payload, store);
      if (resolved && commitCanvasDrop(resolved, payload, store)) {
        return;
      }

      const page = store.getActivePage();
      if (isRoot) {
        if (payload.kind === 'block') {
          const created = createBlockNode(payload.blockId);
          if (created) store.insertNode(created, page.root.id);
        } else {
          store.moveNode(payload.nodeId, page.root.id);
        }
        return;
      }

      const zone = computeDropZone(el, node, e.clientY);
      const parentInfo = findParentById(page.root, node.id);

      if (payload.kind === 'block') {
        const created = createBlockNode(payload.blockId);
        if (!created) return;
        if (zone === 'inside' && CONTAINER_TAGS.has(node.tag) && !node.customCode) {
          store.insertNode(created, node.id);
        } else if (parentInfo) {
          const idx = zone === 'before' ? parentInfo.index : parentInfo.index + 1;
          store.insertNode(created, parentInfo.parent.id, idx);
        }
      } else if (payload.nodeId !== node.id) {
        if (zone === 'inside' && CONTAINER_TAGS.has(node.tag) && !node.customCode) {
          store.moveNode(payload.nodeId, node.id);
        } else if (parentInfo) {
          const idx = zone === 'before' ? parentInfo.index : parentInfo.index + 1;
          store.moveNode(payload.nodeId, parentInfo.parent.id, idx);
        }
      }
    });

    return el;
  }

  function positionToolbar(): void {
    const st = store.getState();
    const selId = st.selectedNodeId;
    if (!selId || st.studioView !== 'editor' || document.activeElement?.closest('.is-inline-editing')) {
      toolbar.hidden = true;
      return;
    }
    const selEl = rootMount.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(selId)}"]`);
    const node = store.getSelectedNode();
    if (!selEl || !node || node.id === store.getActivePage().root.id) {
      toolbar.hidden = true;
      return;
    }
    const rect = selEl.getBoundingClientRect();
    const wrapRect = scrollWrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || rect.bottom < wrapRect.top || rect.top > wrapRect.bottom) {
      toolbar.hidden = true;
      return;
    }
    const isLocked = node.attrs['data-kaalon-locked'] === 'true';
    const sharedRole = node.attrs['data-kaalon-shared-role'];
    const isSharedMaster = node.attrs['data-kaalon-shared-master'] === 'true';
    const isSharedInstance = node.attrs['data-kaalon-shared-instance'] === 'true';
    const roleTag = sharedRole
      ? ` - ${isSharedMaster ? 'Master' : 'Synced'} ${sharedRole}`
      : isLocked
        ? ' - Locked'
        : '';
    tagLabel.textContent = (node.customCode ? '<code/>' : `<${node.tag}>`) + roleTag;
    upBtn.disabled = isLocked || isSharedInstance;
    downBtn.disabled = isLocked || isSharedInstance;
    delBtn.disabled = isLocked || isSharedInstance;
    toolbar.hidden = false;
    const tbW = Math.max(176, toolbar.offsetWidth || 176);
    const clampedTop = Math.max(wrapRect.top + 4, Math.min(wrapRect.bottom - 34, rect.top + 4));
    const clampedLeft = Math.max(wrapRect.left + 8, Math.min(wrapRect.right - tbW - 8, rect.right - tbW - 6));
    toolbar.style.top = `${Math.round(clampedTop)}px`;
    toolbar.style.left = `${Math.round(clampedLeft)}px`;
  }

  scrollWrap.addEventListener('click', (e) => {
    if (e.target === scrollWrap || e.target === frame || e.target === scaleShell) {
      store.selectNode(null);
    }
  });

  scrollWrap.addEventListener('dragover', (e) => {
    if (!hasCanvasDragData(e.dataTransfer)) return;
    e.preventDefault();
    autoScrollContainer(scrollWrap, e.clientY);
    dropIndicator.show(frame, 'inside');
  });

  scrollWrap.addEventListener('dragleave', (e) => {
    if (!scrollWrap.contains(e.relatedTarget as Node | null)) {
      clearDropIndicators();
    }
  });

  scrollWrap.addEventListener('drop', (e) => {
    if (!hasCanvasDragData(e.dataTransfer)) return;
    e.preventDefault();
    clearDropIndicators();
    const payload = readCanvasDragData(e.dataTransfer);
    clearActiveDragPayload();
    if (!payload) return;
    const page = store.getActivePage();
    if (payload.kind === 'block') {
      const created = createBlockNode(payload.blockId);
      if (created) store.insertNode(created, page.root.id);
    } else {
      store.moveNode(payload.nodeId, page.root.id);
    }
  });

  let lastScaleKey = '';
  let lastMorphTargetWidth = 0;
  let morphTimer: number | null = null;
  let scaleRaf = 0;

  const applyAdaptiveScale = () => {
    const st = store.getState();
    const preset = getDevicePreset(st.devicePreset);
    const effectiveOs = resolveEffectiveOs(st.simulatedOs, st.devicePreset);
    const dims = resolvePresetDimensions(
      st.devicePreset,
      st.deviceOrientation,
      st.customViewportWidth,
      st.customViewportHeight
    );
    const isDesktopFluid = st.viewportMode === 'desktop' && preset.id === 'desktop-fluid';
    scrollWrap.classList.toggle('is-desktop-fluid', isDesktopFluid);
    frame.classList.toggle('is-desktop-fluid', isDesktopFluid);
    const fluidWidth = Math.max(320, scrollWrap.clientWidth || 1280);
    const fluidHeight = Math.max(540, scrollWrap.clientHeight || 540);
    const targetWidth =
      isDesktopFluid
        ? fluidWidth
        : dims.width > 0
          ? dims.width
          : st.viewportMode === 'tablet'
            ? 768
            : 390;
    const minDeviceHeight = isDesktopFluid ? fluidHeight : dims.width > 0 ? dims.height : 540;

    if (lastMorphTargetWidth > 0 && lastMorphTargetWidth !== targetWidth) {
      frame.classList.add('is-viewport-morphing');
      scaleShell.classList.add('is-viewport-morphing');
      if (morphTimer !== null) window.clearTimeout(morphTimer);
      morphTimer = window.setTimeout(() => {
        morphTimer = null;
        frame.classList.remove('is-viewport-morphing');
        scaleShell.classList.remove('is-viewport-morphing');
        const curSt = store.getState();
        const curPage = store.getActivePage();
        clearResizeOverlay(frame);
        clearSmartGuidesLayer(frame);
        if (
          curSt.selectedNodeId &&
          curSt.selectedNodeIds.length <= 1 &&
          curSt.selectedNodeId !== curPage.root.id
        ) {
          const selEl = frame.querySelector<HTMLElement>(
            `[data-kaalon-id="${CSS.escape(curSt.selectedNodeId)}"]`
          );
          if (selEl) {
            renderSelectionResizeHandles(frame, selEl, curSt.selectedNodeId, store);
            renderSelectionDistanceGuides(selEl, frame);
          }
        }
        positionToolbar();
      }, 340);
    }
    lastMorphTargetWidth = targetWidth;

    frame.dataset.simOs = effectiveOs;
    frame.dataset.simForm = dims.form;
    frame.dataset.simScheme = st.simColorScheme;
    frame.classList.toggle('is-sim-reduced-motion', st.simReducedMotion);
    frame.classList.toggle('is-sim-touch-targets', st.simTouchTargets);

    const showChrome = st.showDeviceFrame && preset.id !== 'desktop-fluid';
    deviceChrome.hidden = !showChrome;
    if (showChrome) {
      rotateBtn.hidden = preset.form === 'desktop';
      const osTag =
        st.simulatedOs === 'auto'
          ? `${formatOsLabel(effectiveOs)} (Auto)`
          : formatOsLabel(effectiveOs);
      deviceChromeLabel.textContent = `${preset.label} | ${targetWidth}x${minDeviceHeight} | ${osTag}`;
    }

    const availWidth = isDesktopFluid
      ? Math.max(320, scrollWrap.clientWidth)
      : Math.max(240, scrollWrap.clientWidth - 40);
    const scale =
      st.canvasZoom === 'fit'
        ? isDesktopFluid
          ? 1
          : Math.min(1, Math.max(0.32, availWidth / targetWidth))
        : st.canvasZoom;
    frame.style.minHeight = `${minDeviceHeight}px`;
    const naturalHeight = Math.max(minDeviceHeight, frame.scrollHeight);
    const nextKey = `${targetWidth}:${scale.toFixed(4)}:${naturalHeight}:${st.viewportMode}:${st.devicePreset}:${st.deviceOrientation}:${effectiveOs}:${showChrome}:${st.simColorScheme}:${st.simReducedMotion}:${st.simTouchTargets}`;

    if (nextKey !== lastScaleKey) {
      lastScaleKey = nextKey;
      frame.style.width = `${targetWidth}px`;
      frame.style.transform = scale === 1 ? 'none' : `scale(${scale})`;
      frame.style.transformOrigin = 'top left';
      scaleShell.style.width = `${Math.round(targetWidth * scale)}px`;
      scaleShell.style.height = `${Math.round(naturalHeight * scale)}px`;

      vpReadout.textContent = `${preset.label} (${formatOsLabel(effectiveOs)}) ${targetWidth}px (${Math.round(scale * 100)}%)`;
    }
    positionToolbar();
  };

  const scheduleAdaptiveScale = () => {
    if (scaleRaf) return;
    scaleRaf = requestAnimationFrame(() => {
      scaleRaf = 0;
      applyAdaptiveScale();
    });
  };

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => scheduleAdaptiveScale());
    ro.observe(scrollWrap);
    ro.observe(frame);
  }

  scrollWrap.addEventListener('scroll', () => {
    positionToolbar();
    hideHoverPill();
  });
  window.addEventListener('resize', scheduleAdaptiveScale);

  let lastTypoKey = '';
  const syncStudioCanvasFonts = (project: KaalonProject) => {
    const urls = buildFontStylesheetUrls(project);
    const typo = project.typography;
    const nextTypoKey = `${urls.join('|')}::${typo?.headingFont ?? ''}::${typo?.monoFont ?? ''}`;
    if (nextTypoKey === lastTypoKey) return;
    lastTypoKey = nextTypoKey;

    const desiredUrls = new Set(urls);
    const existingLinks = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[data-kaalon-studio-font]'));
    for (const lnk of existingLinks) {
      const href = lnk.getAttribute('href') ?? '';
      if (!desiredUrls.has(href)) lnk.remove();
      else desiredUrls.delete(href);
    }
    for (const url of desiredUrls) {
      const lnk = document.createElement('link');
      lnk.rel = 'stylesheet';
      lnk.href = url;
      lnk.setAttribute('data-kaalon-studio-font', 'true');
      document.head.appendChild(lnk);
    }

    let styleEl = document.getElementById('kaalon-canvas-typo-style') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'kaalon-canvas-typo-style';
      document.head.appendChild(styleEl);
    }
    const parts: string[] = [];
    if (typo?.headingFont?.trim()) {
      parts.push(`.canvas-frame h1, .canvas-frame h2, .canvas-frame h3, .canvas-frame h4, .canvas-frame h5, .canvas-frame h6, .kaalon-pointer-ghost h1, .kaalon-pointer-ghost h2, .kaalon-pointer-ghost h3, .kaalon-pointer-ghost h4, .kaalon-pointer-ghost h5, .kaalon-pointer-ghost h6 { font-family: ${resolveFontCssValue(typo.headingFont)}; }`);
    }
    if (typo?.monoFont?.trim()) {
      parts.push(`.canvas-frame code, .canvas-frame pre, .canvas-frame kbd, .kaalon-pointer-ghost code, .kaalon-pointer-ghost pre, .kaalon-pointer-ghost kbd { font-family: ${resolveFontCssValue(typo.monoFont)}; }`);
    }
    styleEl.textContent = parts.join('\n');
  };

  let lastPaletteKey = '';
  let lastValidatedProject: KaalonProject | null = null;
  let lastDiagPageId = '';
  let lastRenderedProject: KaalonProject | null = null;
  let lastDomRenderKey = '';

  const renderMultiSelectBar = () => {
    rootMount.querySelectorAll('.canvas-multi-bar').forEach((n) => n.remove());
    const st = store.getState();
    if (st.selectedNodeIds.length <= 1) return;

    const bar = document.createElement('div');
    bar.className = 'canvas-multi-bar';
    const cnt = document.createElement('span');
    cnt.className = 'canvas-multi-bar-count';
    cnt.textContent = `${st.selectedNodeIds.length} elements selected`;

    const grpBtn = document.createElement('button');
    grpBtn.type = 'button';
    grpBtn.className = 'tb-btn tb-btn-primary';
    grpBtn.textContent = 'Group (Ctrl+G)';
    grpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gid = store.groupSelectedNodes();
      if (gid) callbacks?.onNotify?.('Grouped selected elements');
    });

    const dupAllBtn = document.createElement('button');
    dupAllBtn.type = 'button';
    dupAllBtn.className = 'tb-btn';
    dupAllBtn.textContent = 'Duplicate';
    dupAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.duplicateNodesBatch(st.selectedNodeIds);
    });

    const delAllBtn = document.createElement('button');
    delAllBtn.type = 'button';
    delAllBtn.className = 'tb-btn';
    delAllBtn.textContent = 'Delete';
    delAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.removeNodesBatch(st.selectedNodeIds);
    });

    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'tb-btn tb-flat';
    clrBtn.textContent = 'Clear';
    clrBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.selectNode(null);
    });

    bar.append(cnt, grpBtn, dupAllBtn, delAllBtn, clrBtn);
    rootMount.appendChild(bar);
  };

  const render = () => {
    const st = store.getState();
    const page = store.getActivePage();

    syncStudioCanvasFonts(st.project);
    const basePalette = resolvePagePalette(st.project, page);
    const siteThemePref = st.project.colorTheme?.defaultSiteTheme;
    const effectiveSiteMode =
      siteThemePref === 'auto'
        ? window.matchMedia?.('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'
        : siteThemePref;
    const activePalette =
      effectiveSiteMode && effectiveSiteMode !== basePalette.mode
        ? getPaletteById(effectiveSiteMode === 'light' ? 'swiss-paper' : 'obsidian-mono', st.project)
        : basePalette;
    const nextPaletteKey = `${page.id}:${activePalette.id}:${effectiveSiteMode ?? 'palette'}:${st.project.typography?.defaultFont ?? ''}:${JSON.stringify(activePalette.tokens)}`;
    if (nextPaletteKey !== lastPaletteKey) {
      lastPaletteKey = nextPaletteKey;
      const pVars = paletteToCssVars(activePalette);
      for (const [vk, vv] of Object.entries(pVars)) {
        frame.style.setProperty(vk, vv);
      }
      frame.dataset.kaalonSiteTheme = activePalette.mode;
      frame.style.background = activePalette.tokens.bg;
      frame.style.color = activePalette.tokens.ink;
      frame.style.fontFamily = st.project.typography?.defaultFont
        ? resolveFontCssValue(st.project.typography.defaultFont)
        : '';
    }

    frame.classList.remove('vp-tablet', 'vp-mobile');
    if (st.viewportMode === 'tablet') frame.classList.add('vp-tablet');
    if (st.viewportMode === 'mobile') frame.classList.add('vp-mobile');

    breadcrumbsEl.replaceChildren();
    const trail = buildAncestorTrail(page.root, st.selectedNodeId);
    trail.forEach((crumb, i) => {
      if (i > 0) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.textContent = '›';
        breadcrumbsEl.appendChild(sep);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crumb-btn' + (i === trail.length - 1 ? ' active' : '');
      btn.textContent = crumb.tag;
      btn.addEventListener('click', () =>
        store.selectNode(crumb.id === page.root.id ? null : crumb.id)
      );
      breadcrumbsEl.appendChild(btn);
    });

    const projectOrPageChanged = st.project !== lastValidatedProject || page.id !== lastDiagPageId;
    if (projectOrPageChanged) {
      lastValidatedProject = st.project;
      lastDiagPageId = page.id;
      const diagnostics = validateProject(st.project);
      nodeDiagsMap = new Map<string, StudioDiagnostic[]>();
      for (const d of diagnostics) {
        if (d.nodeId && (!d.pageId || d.pageId === page.id)) {
          const list = nodeDiagsMap.get(d.nodeId) ?? [];
          list.push(d);
          nodeDiagsMap.set(d.nodeId, list);
        }
      }

      const errCount = diagnostics.filter((d) => d.severity === 'error').length;
      const warnCount = diagnostics.filter((d) => d.severity === 'warning').length;
      const safeFixableDiags = diagnostics.filter((d) => Boolean(d.fixKind) && d.safeAuto === true);
      const dupDiags = diagnostics.filter((d) => d.fixKind === 'remove-duplicate-node');

      const CATEGORY_LABELS: Record<DiagnosticCategory, string> = {
        structure: 'Structure',
        'ui-ux': 'UI/UX',
        accessibility: 'A11y',
        links: 'Links',
        forms: 'Forms',
        media: 'Media',
        logic: 'Logic',
        routing: 'Routing',
      };

      const renderExpandedDiagList = () => {
        boardDiagList.replaceChildren();

        const filterBar = document.createElement('div');
        filterBar.className = 'canvas-diag-filters';

        const presentCats = Array.from(
          new Set(diagnostics.map((d) => d.category).filter((c): c is DiagnosticCategory => Boolean(c)))
        );
        const filterDefs: { id: 'all' | 'errors' | 'warnings' | DiagnosticCategory; label: string; count: number }[] = [
          { id: 'all', label: 'All', count: diagnostics.length },
          ...(errCount > 0 ? [{ id: 'errors' as const, label: 'Errors', count: errCount }] : []),
          ...(warnCount > 0 ? [{ id: 'warnings' as const, label: 'Warnings', count: warnCount }] : []),
          ...presentCats.map((cat) => ({
            id: cat,
            label: CATEGORY_LABELS[cat],
            count: diagnostics.filter((d) => d.category === cat).length,
          })),
        ];

        if (!filterDefs.some((f) => f.id === boardDiagFilter)) {
          boardDiagFilter = 'all';
        }

        for (const f of filterDefs) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'canvas-diag-filter-btn' + (boardDiagFilter === f.id ? ' active' : '');
          btn.textContent = `${f.label} (${f.count})`;
          btn.addEventListener('click', () => {
            boardDiagFilter = f.id;
            renderExpandedDiagList();
          });
          filterBar.appendChild(btn);
        }
        boardDiagList.appendChild(filterBar);

        const visibleDiags = diagnostics.filter((d) => {
          if (boardDiagFilter === 'all') return true;
          if (boardDiagFilter === 'errors') return d.severity === 'error';
          if (boardDiagFilter === 'warnings') return d.severity === 'warning';
          return d.category === boardDiagFilter;
        });

        for (const d of visibleDiags) {
          const item = document.createElement('div');
          item.className = `canvas-diag-item is-${d.severity}`;
          const badgeWrap = document.createElement('div');
          badgeWrap.className = 'canvas-diag-badges';
          const badge = document.createElement('span');
          badge.className = 'logic-diag-pill';
          badge.textContent = d.severity === 'error' ? 'ERR' : 'WARN';
          badgeWrap.appendChild(badge);
          if (d.category) {
            const catTag = document.createElement('span');
            catTag.className = 'canvas-diag-cat-tag';
            catTag.textContent = CATEGORY_LABELS[d.category];
            badgeWrap.appendChild(catTag);
          }

          const msgWrap = document.createElement('div');
          msgWrap.className = 'canvas-diag-msg';
          const tt = document.createElement('strong');
          tt.textContent = d.title;
          const ds = document.createElement('span');
          ds.textContent = d.message;
          msgWrap.append(tt, ds);
          if (d.fixPreview) {
            const prev = document.createElement('span');
            prev.className = 'canvas-diag-preview';
            prev.textContent = `Fix: ${d.fixPreview}`;
            msgWrap.appendChild(prev);
          }
          if (d.codeSnippet) {
            const snip = document.createElement('code');
            snip.className = 'canvas-diag-code';
            snip.textContent = d.codeSnippet;
            msgWrap.appendChild(snip);
          }

          const rowBtns = document.createElement('div');
          rowBtns.className = 'canvas-diag-actions';
          const goBtn = document.createElement('button');
          goBtn.type = 'button';
          goBtn.className = 'tb-btn tb-flat';
          goBtn.textContent = d.scope === 'logic' ? 'Open Logic' : 'Inspect';
          goBtn.addEventListener('click', () => {
            if (d.scope === 'logic') {
              callbacks?.onOpenLogicStudio?.(d.stackId);
              return;
            }
            if (d.pageId && d.pageId !== st.activePageId) store.setActivePage(d.pageId);
            if (d.nodeId) store.selectNode(d.nodeId);
          });
          rowBtns.appendChild(goBtn);

          if (d.fixKind) {
            const oneFixBtn = document.createElement('button');
            oneFixBtn.type = 'button';
            oneFixBtn.className = 'tb-btn tb-btn-primary';
            oneFixBtn.textContent = d.fixLabel || 'Fix';
            if (d.fixPreview) oneFixBtn.title = d.fixPreview;
            oneFixBtn.addEventListener('click', () => {
              store.applyProjectMutator((draft) => {
                applyDiagnosticFix(draft, d);
              });
              callbacks?.onNotify?.(`Applied: ${d.fixLabel || d.title} (Ctrl+Z to undo)`);
            });
            rowBtns.appendChild(oneFixBtn);
          }
          item.append(badgeWrap, msgWrap, rowBtns);
          boardDiagList.appendChild(item);
        }
      };

      boardDiagWrap.hidden = diagnostics.length === 0;
      if (diagnostics.length > 0) {
        boardDiagBar.replaceChildren();
        const summary = document.createElement('div');
        summary.className = 'canvas-diag-summary';
        summary.appendChild(createIcon(errCount > 0 ? 'shield' : 'info-circle', 13));
        const sumTxt = document.createElement('span');
        sumTxt.textContent = `${errCount} error(s), ${warnCount} warning(s)${safeFixableDiags.length > 0 ? `, ${safeFixableDiags.length} safe fix(es)` : ''}`;
        summary.appendChild(sumTxt);

        const actGroup = document.createElement('div');
        actGroup.className = 'canvas-diag-actions';

        if (safeFixableDiags.length > 0) {
          const fixAllBtn = document.createElement('button');
          fixAllBtn.type = 'button';
          fixAllBtn.className = 'tb-btn tb-btn-primary';
          fixAllBtn.textContent = `Auto-Fix Safe (${safeFixableDiags.length})`;
          fixAllBtn.title = 'Applies verified non-destructive fixes with regression check (Ctrl+Z to undo)';
          fixAllBtn.addEventListener('click', () => {
            let count = 0;
            store.applyProjectMutator((draft) => {
              count = applyAllSafeDiagnosticFixes(draft);
            });
            callbacks?.onNotify?.(
              count > 0
                ? `Resolved ${count} issue(s) safely (Ctrl+Z to undo)`
                : 'No safe auto-fixes could be applied cleanly'
            );
          });
          actGroup.appendChild(fixAllBtn);
        }

        if (dupDiags.length > 0) {
          const fixDupBtn = document.createElement('button');
          fixDupBtn.type = 'button';
          fixDupBtn.className = 'tb-btn';
          fixDupBtn.textContent = `Remove Duplicates (${dupDiags.length})`;
          fixDupBtn.addEventListener('click', () => {
            let count = 0;
            store.applyProjectMutator((draft) => {
              for (const d of dupDiags) {
                if (applyDiagnosticFix(draft, d)) count += 1;
              }
            });
            callbacks?.onNotify?.(`Removed ${count} duplicate landmark(s) (Ctrl+Z to undo)`);
          });
          actGroup.appendChild(fixDupBtn);
        }

        const expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'tb-btn tb-flat';
        expBtn.textContent = boardDiagExpanded ? 'Hide Details' : 'Details';
        expBtn.addEventListener('click', () => {
          boardDiagExpanded = !boardDiagExpanded;
          boardDiagWrap.classList.toggle('is-details-open', boardDiagExpanded);
          boardDiagList.classList.toggle('is-open', boardDiagExpanded);
          boardDiagList.setAttribute('aria-hidden', String(!boardDiagExpanded));
          expBtn.textContent = boardDiagExpanded ? 'Hide Details' : 'Details';
        });
        actGroup.appendChild(expBtn);

        boardDiagBar.append(summary, actGroup);
        renderExpandedDiagList();
        boardDiagWrap.classList.toggle('is-details-open', boardDiagExpanded);
        boardDiagList.classList.toggle('is-open', boardDiagExpanded);
        boardDiagList.setAttribute('aria-hidden', String(!boardDiagExpanded));
      }

      diagBtn.textContent =
        diagnostics.length === 0 ? '0 Issues' : `${errCount} Err / ${warnCount} Warn`;
      diagBtn.classList.toggle('has-errors', errCount > 0);
      diagBtn.classList.toggle('has-warnings', errCount === 0 && warnCount > 0);

      diagPopover.replaceChildren();
      const dHead = document.createElement('div');
      dHead.className = 'studio-diag-pop-head';
      dHead.textContent = `Studio Diagnostics (${diagnostics.length})`;
      diagPopover.appendChild(dHead);
      if (diagnostics.length === 0) {
        const okMsg = document.createElement('div');
        okMsg.className = 'logic-diag-ok';
        okMsg.textContent = 'No page, section, element, or logic errors detected.';
        diagPopover.appendChild(okMsg);
      } else {
        const list = document.createElement('div');
        list.className = 'logic-diag-list';
        for (const d of diagnostics) {
          const row = document.createElement('button');
          row.type = 'button';
          row.className = `logic-diag-row is-${d.severity}`;
          const pill = document.createElement('span');
          pill.className = 'logic-diag-pill';
          pill.textContent = d.scope.toUpperCase();
          const txt = document.createElement('span');
          txt.className = 'logic-diag-text';
          txt.textContent = d.title;
          row.title = d.message;
          row.append(pill, txt);
          row.addEventListener('click', () => {
            diagPopover.hidden = true;
            if (d.scope === 'logic') {
              callbacks?.onOpenLogicStudio?.(d.stackId);
              return;
            }
            if (d.pageId && d.pageId !== st.activePageId) {
              store.setActivePage(d.pageId);
            }
            if (d.nodeId) store.selectNode(d.nodeId);
          });
          list.appendChild(row);
        }
        diagPopover.appendChild(list);
      }
    }

    const structureKey = [
      st.activePageId,
      st.viewportMode,
      st.freeRoamMode ? '1' : '0',
      st.previewVisibilityGates ? '1' : '0',
      st.simulatedOs,
      st.devicePreset,
      st.simColorScheme,
    ].join('|');

    const needsDomRebuild =
      st.project !== lastRenderedProject ||
      structureKey !== lastDomRenderKey ||
      rootMount.childElementCount === 0;

    if (!needsDomRebuild) {
      rootMount
        .querySelectorAll<HTMLElement>('.kaalon-node.is-selected, .kaalon-node.is-multi-selected')
        .forEach((n) => n.classList.remove('is-selected', 'is-multi-selected'));
      if (st.selectedNodeId && st.selectedNodeId !== page.root.id) {
        const prim = rootMount.querySelector<HTMLElement>(
          `[data-kaalon-id="${CSS.escape(st.selectedNodeId)}"]`
        );
        prim?.classList.add('is-selected');
      }
      for (const mid of st.selectedNodeIds) {
        if (mid === st.selectedNodeId || mid === page.root.id) continue;
        const mEl = rootMount.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(mid)}"]`);
        mEl?.classList.add('is-multi-selected');
      }
      renderMultiSelectBar();
    } else {
      const prevScrollTop = scrollWrap.scrollTop;
      const prevScrollLeft = scrollWrap.scrollLeft;
      rootMount.replaceChildren();
      const rootEl = renderNode(page.root, true);

      if (page.root.children.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'canvas-empty';
        const msg = document.createElement('div');
        msg.textContent = 'Drag a section or element from the left panel onto this page.';
        const btnRow = document.createElement('div');
        btnRow.className = 'topbar-group';

        const starterBtn = document.createElement('button');
        starterBtn.type = 'button';
        starterBtn.className = 'tb-btn';
        starterBtn.textContent = 'Insert Starter Layout';
        starterBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          store.insertStarterWireframe();
        });

        const landingBtn = document.createElement('button');
        landingBtn.type = 'button';
        landingBtn.className = 'tb-btn tb-btn-primary';
        landingBtn.textContent = 'Load Kaalon Landing Template';
        landingBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          store.loadProject(createKaalonLandingProject());
        });

        btnRow.append(starterBtn, landingBtn);
        empty.append(msg, btnRow);
        rootEl.appendChild(empty);
      }

      rootMount.appendChild(rootEl);
      renderMultiSelectBar();
      scrollWrap.scrollTop = prevScrollTop;
      scrollWrap.scrollLeft = prevScrollLeft;
      lastRenderedProject = st.project;
      lastDomRenderKey = structureKey;
    }

    frame.classList.add('is-free-roam');
    hideHoverPill();

    clearResizeOverlay(frame);
    clearSmartGuidesLayer(frame);
    if (!st.selectedNodeId || st.selectedNodeId === page.root.id || st.selectedNodeIds.length > 1) {
      toolbar.hidden = true;
    }
    applyAdaptiveScale();
    if (st.selectedNodeId && st.selectedNodeIds.length <= 1 && st.selectedNodeId !== page.root.id) {
      const selNode = findNodeByIdLocal(page.root, st.selectedNodeId);
      if (selNode && selNode.attrs['data-kaalon-locked'] !== 'true') {
        const selEl = frame.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(selNode.id)}"]`);
        if (selEl) {
          renderSelectionResizeHandles(frame, selEl, selNode.id, store);
          renderSelectionDistanceGuides(selEl, frame);
        }
      }
    }
  };

  render();
  store.subscribe(render);

  // Move selected element freely with Arrow keys (Shift for 10px steps)
  window.addEventListener('keydown', (e) => {
    const st = store.getState();
    if (st.studioView !== 'editor' || e.ctrlKey || e.metaKey || e.altKey) return;
    const activeEl = document.activeElement as HTMLElement | null;
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT' ||
        activeEl.isContentEditable)
    ) {
      return;
    }
    if (document.querySelector('.palette-backdrop:not([hidden])')) return;

    const step = e.shiftKey ? 10 : 1;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;

    const sel = store.getSelectedNode();
    const page = store.getActivePage();
    if (!sel || sel.id === page.root.id || sel.attrs['data-kaalon-locked'] === 'true') return;
    e.preventDefault();
    store.nudgeNodePosition(sel.id, st.viewportMode, dx, dy);
  });

  // Allow pasting an image or <svg> directly onto the active canvas selection
  window.addEventListener('paste', async (e) => {
    const st = store.getState();
    if (st.studioView !== 'editor') return;
    const activeEl = document.activeElement as HTMLElement | null;
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT' ||
        activeEl.isContentEditable)
    ) {
      return;
    }
    // Skip if any modal backdrop is currently open
    if (document.querySelector('.palette-backdrop:not([hidden])')) return;

    const dt = e.clipboardData;
    if (!dt) return;
    const files = Array.from(dt.files ?? []);
    const imgFile = files.find((f) => f.type.startsWith('image/'));
    if (imgFile) {
      e.preventDefault();
      try {
        const dataUrl = await readFileAsDataUrl(imgFile);
        const node = createBlockNode('image')!;
        node.label = imgFile.name.replace(/\.[^.]+$/, '') || 'Pasted Image';
        node.attrs.src = dataUrl;
        node.attrs.alt = node.label;
        const sel = store.getSelectedNode();
        const page = store.getActivePage();
        const canHost = sel && !sel.customCode && !VOID_TAGS.has(sel.tag);
        if (canHost) {
          store.insertNode(node, sel.id);
        } else if (sel) {
          const parentInfo = findParentById(page.root, sel.id);
          store.insertNode(node, parentInfo?.parent.id ?? page.root.id, parentInfo ? parentInfo.index + 1 : undefined);
        } else {
          store.insertNode(node, page.root.id);
        }
        store.selectNode(node.id);
        callbacks?.onNotify?.('Pasted image onto canvas');
      } catch (err) {
        callbacks?.onNotify?.(err instanceof Error ? err.message : 'Unable to paste image');
      }
      return;
    }

    const txt = dt.getData('text/plain');
    const cleanSvg = txt ? sanitizeSvgCode(txt) : null;
    if (cleanSvg) {
      e.preventDefault();
      const node = createBlockNode('svg-box')!;
      node.tag = 'span';
      node.label = 'Pasted SVG';
      node.attrs['data-kaalon-icon'] = 'true';
      node.customCode = { html: cleanSvg };
      const sel = store.getSelectedNode();
      const page = store.getActivePage();
      const canHost = sel && !sel.customCode && !VOID_TAGS.has(sel.tag);
      if (canHost) {
        store.insertNode(node, sel.id);
      } else if (sel) {
        const parentInfo = findParentById(page.root, sel.id);
        store.insertNode(node, parentInfo?.parent.id ?? page.root.id, parentInfo ? parentInfo.index + 1 : undefined);
      } else {
        store.insertNode(node, page.root.id);
      }
      store.selectNode(node.id);
      callbacks?.onNotify?.('Pasted SVG icon onto canvas');
    }
  });

  return stageWrap;
}
