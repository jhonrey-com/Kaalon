import {
  compileLogicStacksWithSegments,
  getLogicBlockDescription,
  getLogicSpec,
  LOGIC_BLOCK_SPECS,
  LOGIC_CATEGORIES,
  LOGIC_GROUP_COLORS,
  LOGIC_STACK_CATEGORIES,
  type LogicBlockSpec,
  type LogicFieldSpec,
  REPORTER_SNIPPETS,
} from '../core/logicCompiler';
import {
  applyDiagnosticFix,
  validateProject,
  type StudioDiagnostic,
} from '../core/diagnostics';
import {
  analyzeLogicFixes,
  applyAllSafeLogicFixes,
  applyLogicFix,
} from '../core/logicCorrector';
import { getEditionCapabilities } from '../core/edition';
import { detectEdition } from '../core/io';
import type { KaalonStore } from '../core/state';
import type {
  CanvasNode,
  LogicBlock,
  LogicBlockAdvanced,
  LogicBlockCategory,
  LogicErrorPolicy,
  LogicGroup,
  LogicStack,
  LogicStackCategory,
} from '../core/types';
import { createCustomSelect, type CustomSelectOption } from './customSelect';
import {
  autoScrollContainer,
  FloatingDropIndicator,
  markJustDragged,
  wasJustPointerDragged,
  type DropZone,
} from './dragDrop';
import { createIcon, type IconName } from './icons';

const SVG_NS = 'http://www.w3.org/2000/svg';

const CATEGORY_ICON_MAP: Record<LogicBlockCategory, IconName> = {
  Event: 'flash',
  Control: 'layers',
  View: 'layout',
  Variable: 'toggle-switch',
  List: 'list',
  Operator: 'sigma',
  Network: 'globe',
  Database: 'server',
  Cloud: 'cloud-upload',
  Data: 'table',
  Device: 'desktop',
  Commerce: 'cart',
  Auth: 'shield',
  Media: 'video',
  Cloudflare: 'cloud-upload',
  Security: 'shield',
  'AI & LLM': 'flash',
  Platform: 'package',
  Source: 'code',
};

export interface LogicStudioController {
  element: HTMLElement;
  open: (focusStackId?: string) => void;
  close: () => void;
}

function collectPageTargets(node: CanvasNode, pageName: string, out: CustomSelectOption[]): void {
  if (node.tag !== 'body') {
    out.push({
      value: node.id,
      label: node.label || node.tag,
      meta: `[${pageName}] <${node.tag}>`,
      group: pageName,
    });
  }
  for (const child of node.children) {
    collectPageTargets(child, pageName, out);
  }
}

function createVectorHatDomeSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 180 18');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('puzzle-hat-svg');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M0 18 L0 13.5 C22 0 92 0 120 10 L176 10 Q180 10 180 14 L180 18 Z');
  path.setAttribute('fill', 'var(--block-bg)');

  const highlight = document.createElementNS(SVG_NS, 'path');
  highlight.setAttribute('d', 'M1 13.2 C22 0.8 91 0.8 119 10.4 L177.5 10.4');
  highlight.setAttribute('fill', 'none');
  highlight.setAttribute('stroke', 'rgba(255,255,255,0.34)');
  highlight.setAttribute('stroke-width', '1.2');

  svg.append(path, highlight);
  return svg;
}

function createVectorTopNotchSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 36 6');
  svg.setAttribute('width', '36');
  svg.setAttribute('height', '6');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('puzzle-top-notch-svg');

  const cutout = document.createElementNS(SVG_NS, 'path');
  cutout.setAttribute('d', 'M4 0 H9 L12.5 5 H23.5 L27 0 H32');
  cutout.setAttribute('fill', 'var(--bg-canvas-backdrop)');
  cutout.setAttribute('stroke', 'rgba(0,0,0,0.22)');
  cutout.setAttribute('stroke-width', '1');

  svg.appendChild(cutout);
  return svg;
}

function createVectorInterlockTabSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 36 8');
  svg.setAttribute('width', '36');
  svg.setAttribute('height', '8');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('puzzle-tab-svg');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M7 0 H29 V2.5 L23.5 7.5 H12.5 L7 2.5 Z');
  path.setAttribute('fill', 'var(--block-bg)');

  const shade = document.createElementNS(SVG_NS, 'path');
  shade.setAttribute('d', 'M7.5 2.5 L12.5 7.3 H23.5 L28.5 2.5');
  shade.setAttribute('fill', 'none');
  shade.setAttribute('stroke', 'rgba(0,0,0,0.26)');
  shade.setAttribute('stroke-width', '1');

  svg.append(path, shade);
  return svg;
}

function createVectorNotchGlyph(shape: 'hat' | 'stack' | 'c-block'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 18 14');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '14');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('puzzle-palette-svg');

  const path = document.createElementNS(SVG_NS, 'path');
  if (shape === 'hat') {
    path.setAttribute('d', 'M1 6 C3.5 1 11 1 14 4.5 H17 V11 H7.5 L6 13 H3.5 L2 11 H1 Z');
  } else if (shape === 'c-block') {
    path.setAttribute(
      'd',
      'M1 2 H3 L4.5 4 H7.5 L9 2 H17 V5 H6 V9 H17 V12 H9 L7.5 13.5 H4.5 L3 12 H1 Z'
    );
  } else {
    path.setAttribute('d', 'M1 2 H3 L4.5 4 H7.5 L9 2 H17 V10.5 H9 L7.5 12.5 H4.5 L3 10.5 H1 Z');
  }
  path.setAttribute('fill', 'rgba(255,255,255,0.92)');
  svg.appendChild(path);
  return svg;
}

type LogicDragPayload =
  | { kind: 'new-block'; spec: LogicBlockSpec }
  | { kind: 'move-block'; stackId: string; blockId: string; label: string }
  | { kind: 'move-stack'; stackId: string; label: string }
  | { kind: 'reporter'; expr: string; label: string };

interface ResolvedLogicTarget {
  kind: 'place' | 'trash' | 'reorder-stack';
  stackId: string;
  targetStackId?: string;
  position?: 'before' | 'after';
  parentBlockId?: string;
  index?: number;
  zone: DropZone;
  visualEl: HTMLElement;
  hintLabel: string;
}

export function createLogicStudio(
  store: KaalonStore,
  onNotify: (msg: string) => void
): LogicStudioController {
  const edition = detectEdition();
  const caps = getEditionCapabilities(edition);
  const GRID_STEP = 16;
  let selectedStackId: string | null = null;
  const selectedStackIds = new Set<string>();
  let selectedBlockRef: { stackId: string; blockId: string } | null = null;
  let activeRightTab: 'block' | 'code' | 'checker' = 'code';
  let activeParentCBlockId: string | null = null;
  let activeCategory: LogicBlockCategory | 'All' = 'All';
  let activeGroupFilter: string = 'all';
  let paletteSearchQuery = '';
  let showGroupCreator = false;
  let highlightBlockId: string | null = null;
  const collapsedStackIds = new Set<string>();
  const dropIndicator = new FloatingDropIndicator();

  // Spatial Figma-like board state
  let viewMode: 'board' | 'list' = 'board';
  let boardTool: 'select' | 'hand' = 'select';
  let panX = 48;
  let panY = 48;
  let zoom = 0.92;
  let snapToGrid = true;
  let showWires = true;
  let showDataFlows = true;
  let leftCollapsed = false;
  let rightCollapsed = false;
  let spacePanning = false;
  let hasAutoFittedOnOpen = false;
  let focusedStackId: string | null = null;
  let savedBoardViewport: { panX: number; panY: number; zoom: number } | null = null;

  const snapCoord = (v: number): number =>
    snapToGrid ? Math.round(v / GRID_STEP) * GRID_STEP : Math.round(v);

  let boardWorldEl: HTMLDivElement | null = null;
  let boardFramesEl: HTMLDivElement | null = null;
  let boardWiresSvg: SVGSVGElement | null = null;
  let boardMarqueeEl: HTMLDivElement | null = null;
  let zoomReadoutBtn: HTMLButtonElement | null = null;
  const boardCardMap = new Map<string, HTMLElement>();
  const boardStackMap = new Map<string, LogicStack>();
  let activeGroupsSnapshot: LogicGroup[] = [];
  let wirePreviewPath: SVGPathElement | null = null;

  // Singleton hover info popover for logic palette blocks
  const infoPopover = document.createElement('div');
  infoPopover.className = 'logic-info-popover';
  infoPopover.hidden = true;
  let infoHideTimer: number | undefined;

  const scheduleHideInfo = () => {
    if (infoHideTimer) window.clearTimeout(infoHideTimer);
    infoHideTimer = window.setTimeout(() => {
      infoPopover.hidden = true;
    }, 150);
  };

  const cancelHideInfo = () => {
    if (infoHideTimer) window.clearTimeout(infoHideTimer);
  };

  infoPopover.addEventListener('pointerenter', cancelHideInfo);
  infoPopover.addEventListener('pointerleave', scheduleHideInfo);
  document.body.appendChild(infoPopover);

  function showLogicInfoPopover(spec: LogicBlockSpec, anchor: HTMLElement): void {
    cancelHideInfo();
    const catMeta = LOGIC_CATEGORIES.find((c) => c.id === spec.category);
    infoPopover.replaceChildren();

    const head = document.createElement('div');
    head.className = 'logic-info-head';
    const dot = document.createElement('span');
    dot.className = 'rail-swatch';
    dot.style.background = catMeta?.color ?? '#2563eb';
    const title = document.createElement('strong');
    title.textContent = spec.label;
    const catPill = document.createElement('span');
    catPill.className = 'logic-info-cat';
    catPill.textContent = `${spec.category} (${spec.shape})`;
    head.append(dot, title, catPill);

    const runtimeBadge = document.createElement('div');
    runtimeBadge.className = 'logic-info-runtime';
    runtimeBadge.textContent = spec.desktopOnly
      ? 'Desktop Runtime (Web exports schema config)'
      : 'Web & Desktop Supported';

    const desc = document.createElement('p');
    desc.className = 'logic-info-desc';
    desc.textContent = getLogicBlockDescription(spec);

    infoPopover.append(head, runtimeBadge, desc);

    if (spec.fields.length > 0) {
      const fTitle = document.createElement('div');
      fTitle.className = 'logic-info-sub';
      fTitle.textContent = 'Parameters';
      const fList = document.createElement('ul');
      fList.className = 'logic-info-fields';
      for (const f of spec.fields) {
        const li = document.createElement('li');
        li.textContent = `${f.label || f.key}: ${f.placeholder}`;
        fList.appendChild(li);
      }
      infoPopover.append(fTitle, fList);
    }

    if (spec.example) {
      const exTitle = document.createElement('div');
      exTitle.className = 'logic-info-sub';
      exTitle.textContent = 'Usage Example';
      const exCode = document.createElement('code');
      exCode.className = 'logic-info-example';
      exCode.textContent = spec.example;
      infoPopover.append(exTitle, exCode);
    }

    infoPopover.hidden = false;
    const ar = anchor.getBoundingClientRect();
    const pr = infoPopover.getBoundingClientRect();
    const top = Math.max(12, Math.min(ar.top - 8, window.innerHeight - pr.height - 12));
    const left = Math.min(ar.right + 10, window.innerWidth - pr.width - 12);
    infoPopover.style.top = `${Math.round(top)}px`;
    infoPopover.style.left = `${Math.round(Math.max(12, left))}px`;
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-xl logic-studio-modal';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('code', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Visual Logic Blocks';
  const diagHeadBadge = document.createElement('button');
  diagHeadBadge.type = 'button';
  diagHeadBadge.className = 'logic-diag-summary';
  diagHeadBadge.title = 'Open Logic Checker tab';
  diagHeadBadge.addEventListener('click', () => {
    activeRightTab = 'checker';
    renderRightPane();
  });
  titleWrap.append(titleText, diagHeadBadge);

  const headRight = document.createElement('div');
  headRight.className = 'topbar-group';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.className = 'tb-btn tb-icon-btn';
  undoBtn.title = 'Undo Logic Change (Ctrl+Z)';
  undoBtn.ariaLabel = 'Undo Logic Change';
  undoBtn.appendChild(createIcon('undo', 13));
  undoBtn.addEventListener('click', () => {
    if (store.undo()) onNotify('Undo');
  });

  const redoBtn = document.createElement('button');
  redoBtn.type = 'button';
  redoBtn.className = 'tb-btn tb-icon-btn';
  redoBtn.title = 'Redo Logic Change (Ctrl+Y)';
  redoBtn.ariaLabel = 'Redo Logic Change';
  redoBtn.appendChild(createIcon('redo', 13));
  redoBtn.addEventListener('click', () => {
    if (store.redo()) onNotify('Redo');
  });

  const newGroupBtn = document.createElement('button');
  newGroupBtn.type = 'button';
  newGroupBtn.className = 'tb-btn';
  newGroupBtn.textContent = '+ Logic Group';
  newGroupBtn.addEventListener('click', () => {
    showGroupCreator = !showGroupCreator;
    renderPalette();
  });

  const demoBtn = document.createElement('button');
  demoBtn.type = 'button';
  demoBtn.className = 'tb-btn';
  demoBtn.textContent = 'Load Demo Stack';
  demoBtn.addEventListener('click', () => {
    const grpId = store.addLogicGroup('Card Deck Logic', 'UI & Motion', '#2563eb');
    const id = store.addLogicStack(
      'Shuffle Deck',
      'event-define',
      { fnName: 'Shuffle' },
      { groupId: grpId, category: 'UI & Motion', color: '#2563eb' }
    );
    selectedStackId = id;
    store.insertLogicBlockAt(id, 'list-create', { listName: 'deck', items: 'A, K, Q, J' });
    store.insertLogicBlockAt(id, 'control-repeat', { times: '52' });
    const stacks = store.getState().project.logicStacks ?? [];
    const current = stacks.find((s) => s.id === id);
    const repBlock = current?.blocks.find((b) => b.kind === 'control-repeat');
    if (repBlock) {
      store.insertLogicBlockAt(
        id,
        'action-set-var',
        { name: 'random', expr: 'random(0, lengthOf(deck))' },
        repBlock.id
      );
      store.insertLogicBlockAt(
        id,
        'list-add',
        { value: 'getAt(deck, random)', listName: 'shuffled' },
        repBlock.id
      );
      store.insertLogicBlockAt(
        id,
        'list-delete-at',
        { index: 'random', listName: 'deck' },
        repBlock.id
      );
    }
    render();
  });

  const toggleLeftBtn = document.createElement('button');
  toggleLeftBtn.type = 'button';
  toggleLeftBtn.className = 'tb-btn';
  toggleLeftBtn.textContent = 'Palette';
  toggleLeftBtn.title = 'Toggle block palette';
  toggleLeftBtn.addEventListener('click', () => {
    leftCollapsed = !leftCollapsed;
    grid.classList.toggle('is-left-collapsed', leftCollapsed);
    toggleLeftBtn.classList.toggle('active', !leftCollapsed);
  });
  toggleLeftBtn.classList.add('active');

  const toggleRightBtn = document.createElement('button');
  toggleRightBtn.type = 'button';
  toggleRightBtn.className = 'tb-btn';
  toggleRightBtn.textContent = 'Inspector';
  toggleRightBtn.title = 'Toggle block inspector, output JS, and checker';
  toggleRightBtn.addEventListener('click', () => {
    rightCollapsed = !rightCollapsed;
    grid.classList.toggle('is-right-collapsed', rightCollapsed);
    toggleRightBtn.classList.toggle('active', !rightCollapsed);
  });
  toggleRightBtn.classList.add('active');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => close());
  headRight.append(undoBtn, redoBtn, newGroupBtn, demoBtn, toggleLeftBtn, toggleRightBtn, closeBtn);
  header.append(titleWrap, headRight);

  const webNotice = document.createElement('div');
  webNotice.className = 'logic-web-notice';
  webNotice.textContent = `Web Studio supports up to ${caps.maxLogicStacks} logic stacks. Pan, zoom, drag stacks anywhere on the board, wire triggers, and snap interlocking blocks in place. Desktop unlocks unlimited stacks and local runtime automation.`;
  webNotice.hidden = edition === 'desktop';

  const grid = document.createElement('div');
  grid.className = 'logic-studio-grid';

  const railCol = document.createElement('div');
  railCol.className = 'logic-cat-rail';

  const paletteCol = document.createElement('div');
  paletteCol.className = 'logic-col-palette';
  const paletteTop = document.createElement('div');
  paletteTop.className = 'logic-palette-top';
  const paletteSearchWrap = document.createElement('div');
  paletteSearchWrap.className = 'block-search-wrap';
  paletteSearchWrap.appendChild(createIcon('search', 13));
  const paletteSearchInput = document.createElement('input');
  paletteSearchInput.type = 'text';
  paletteSearchInput.className = 'block-search-input';
  paletteSearchInput.ariaLabel = 'Filter logic blocks';
  paletteSearchInput.placeholder = 'Search logic blocks...';
  const paletteSearchClear = document.createElement('button');
  paletteSearchClear.type = 'button';
  paletteSearchClear.className = 'logic-search-clear';
  paletteSearchClear.textContent = '×';
  paletteSearchClear.title = 'Clear search';
  paletteSearchClear.hidden = true;
  paletteSearchClear.addEventListener('click', () => {
    paletteSearchQuery = '';
    paletteSearchInput.value = '';
    paletteSearchClear.hidden = true;
    renderPaletteItemsOnly();
    paletteSearchInput.focus();
  });
  paletteSearchInput.addEventListener('input', () => {
    paletteSearchQuery = paletteSearchInput.value;
    paletteSearchClear.hidden = !paletteSearchQuery.trim();
    renderPaletteItemsOnly();
  });
  paletteSearchWrap.append(paletteSearchInput, paletteSearchClear);
  const paletteGroupBox = document.createElement('div');
  paletteGroupBox.className = 'logic-palette-groups';
  paletteTop.append(paletteSearchWrap, paletteGroupBox);

  const paletteItemsMount = document.createElement('div');
  paletteItemsMount.className = 'logic-palette-items';
  paletteCol.append(paletteTop, paletteItemsMount);

  const workspaceShell = document.createElement('div');
  workspaceShell.className = 'logic-workspace-shell';

  const workspaceToolbar = document.createElement('div');
  workspaceToolbar.className = 'logic-workspace-toolbar';

  const workspaceCol = document.createElement('div');
  workspaceCol.className = 'logic-col-workspace';

  const trashZone = document.createElement('div');
  trashZone.className = 'logic-trash-zone';
  trashZone.setAttribute('aria-hidden', 'true');
  trashZone.appendChild(createIcon('trash', 18));
  const trashLabel = document.createElement('span');
  trashLabel.className = 'logic-trash-label';
  trashLabel.textContent = 'Drop here to delete block';
  trashZone.appendChild(trashLabel);

  const boardMinimapEl = document.createElement('div');
  boardMinimapEl.className = 'logic-board-minimap';
  boardMinimapEl.title = 'Click or drag to pan the logic board';

  workspaceShell.append(workspaceToolbar, workspaceCol, trashZone, boardMinimapEl);

  const codeCol = document.createElement('div');
  codeCol.className = 'logic-col-code';

  grid.append(railCol, paletteCol, workspaceShell, codeCol);
  modal.append(header, webNotice, grid);
  backdrop.appendChild(modal);

  function addStackWithLimitCheck(
    name: string,
    kind: LogicBlockSpec['kind'],
    params: Record<string, string>,
    meta?: { groupId?: string; category?: LogicStackCategory; color?: string; boardX?: number; boardY?: number }
  ): string | null {
    const count = (store.getState().project.logicStacks ?? []).length;
    if (count >= caps.maxLogicStacks) {
      onNotify(`Web edition supports up to ${caps.maxLogicStacks} logic stacks. Open Kaalon Desktop for unlimited stacks.`);
      return null;
    }
    return store.addLogicStack(name, kind, params, meta);
  }

  function addSpecToWorkspace(
    spec: LogicBlockSpec,
    targetStackId?: string,
    dropPos?: { boardX: number; boardY: number }
  ): void {
    const grpId = activeGroupFilter !== 'all' && activeGroupFilter !== 'ungrouped' ? activeGroupFilter : undefined;
    const grp = grpId ? (store.getState().project.logicGroups ?? []).find((g) => g.id === grpId) : undefined;
    if (spec.shape === 'hat') {
      const id = addStackWithLimitCheck(spec.label, spec.kind, spec.defaultParams, {
        groupId: grp?.id,
        category: grp?.category ?? 'Custom',
        color: grp?.color,
        boardX: dropPos?.boardX,
        boardY: dropPos?.boardY,
      });
      if (id) {
        selectedStackId = id;
        selectedStackIds.clear();
        selectedStackIds.add(id);
        activeParentCBlockId = null;
      }
      return;
    }

    const stacks = store.getState().project.logicStacks ?? [];
    let resolvedId = targetStackId ?? selectedStackId;
    if (!resolvedId || !stacks.some((s) => s.id === resolvedId)) {
      resolvedId =
        stacks.length > 0
          ? stacks[0].id
          : addStackWithLimitCheck('On page load', 'event-load', {}, {
              groupId: grp?.id,
              category: grp?.category ?? 'Custom',
              color: grp?.color,
            });
      if (!resolvedId) return;
      selectedStackId = resolvedId;
    }
    store.insertLogicBlockAt(
      resolvedId,
      spec.kind,
      spec.defaultParams,
      activeParentCBlockId ?? undefined
    );
  }

  function resolveLogicDropTarget(
    clientX: number,
    clientY: number,
    payload: LogicDragPayload,
    draggedIds?: Set<string>
  ): ResolvedLogicTarget | null {
    if (payload.kind === 'reporter') return null;

    const stack = document.elementsFromPoint(clientX, clientY);
    for (const raw of stack) {
      const el = raw as HTMLElement;
      if (
        el.classList.contains('kaalon-pointer-ghost') ||
        el.classList.contains('kaalon-drop-line') ||
        el.classList.contains('kaalon-drop-box')
      ) {
        continue;
      }

      const isDeletingDrag = payload.kind === 'move-block' || payload.kind === 'move-stack';
      if (isDeletingDrag && (el.closest('.logic-trash-zone') || el.closest('.logic-col-palette') || el.closest('.logic-cat-rail'))) {
        if (payload.kind === 'move-stack') {
          return {
            kind: 'trash',
            stackId: payload.stackId,
            zone: 'inside',
            visualEl: el.closest<HTMLElement>('.logic-col-palette') ?? trashZone,
            hintLabel: `Drop to delete stack "${payload.label}"`,
          };
        }
        const count = draggedIds?.size ?? 1;
        return {
          kind: 'trash',
          stackId: payload.stackId,
          zone: 'inside',
          visualEl: el.closest<HTMLElement>('.logic-col-palette') ?? trashZone,
          hintLabel: count > 1 ? `Drop to delete ${count} connected blocks` : 'Drop to delete block',
        };
      }

      if (payload.kind === 'move-stack') {
        if (viewMode === 'board') {
          // On the spatial board, stacks drag freely to any (x, y) unless hovering trash
          continue;
        }
        const stackCard = el.closest<HTMLElement>('.puzzle-stack-container[data-stack-id]');
        if (stackCard && stackCard.dataset.stackId && stackCard.dataset.stackId !== payload.stackId) {
          const rect = stackCard.getBoundingClientRect();
          const position: 'before' | 'after' = clientY < rect.top + rect.height / 2 ? 'before' : 'after';
          return {
            kind: 'reorder-stack',
            stackId: payload.stackId,
            targetStackId: stackCard.dataset.stackId,
            position,
            zone: position,
            visualEl: stackCard,
            hintLabel: position === 'before' ? 'Move stack above' : 'Move stack below',
          };
        }
        continue;
      }

      if (payload.kind === 'new-block' && payload.spec.shape === 'hat') {
        if (workspaceCol.contains(el) || el === workspaceCol) {
          const stackEl = viewMode === 'list' ? el.closest<HTMLElement>('.puzzle-stack-container[data-stack-id]') : null;
          const targetEl = stackEl ?? workspaceCol;
          return {
            kind: 'place',
            stackId: stackEl?.dataset.stackId ?? '__new__',
            zone: 'inside',
            visualEl: targetEl,
            hintLabel: `New trigger: ${payload.spec.label}`,
          };
        }
        continue;
      }

      const mouth = el.closest<HTMLElement>('.puzzle-cblock-mouth[data-cblock-id]');
      if (mouth && mouth.dataset.cblockId && mouth.dataset.stackId) {
        if (payload.kind === 'move-block' && (draggedIds?.has(mouth.dataset.cblockId) || payload.blockId === mouth.dataset.cblockId)) {
          continue;
        }
        return {
          kind: 'place',
          stackId: mouth.dataset.stackId,
          parentBlockId: mouth.dataset.cblockId,
          zone: 'inside',
          visualEl: mouth,
          hintLabel: 'Nest inside block',
        };
      }

      const blockEl = el.closest<HTMLElement>('.puzzle-block[data-block-id]');
      if (blockEl && blockEl.dataset.blockId && blockEl.dataset.stackId) {
        if (payload.kind === 'move-block' && (draggedIds?.has(blockEl.dataset.blockId) || payload.blockId === blockEl.dataset.blockId)) {
          continue;
        }
        const rect = blockEl.getBoundingClientRect();
        const zone: DropZone = clientY < rect.top + rect.height / 2 ? 'before' : 'after';
        const baseIdx = Number(blockEl.dataset.blockIndex ?? '0');
        return {
          kind: 'place',
          stackId: blockEl.dataset.stackId,
          parentBlockId: blockEl.dataset.parentId || undefined,
          index: zone === 'before' ? baseIdx : baseIdx + 1,
          zone,
          visualEl: blockEl,
          hintLabel: zone === 'before' ? 'Snap above block' : 'Snap below block',
        };
      }

      const stackCard = el.closest<HTMLElement>('.puzzle-stack-container[data-stack-id]');
      if (stackCard && stackCard.dataset.stackId) {
        return {
          kind: 'place',
          stackId: stackCard.dataset.stackId,
          zone: 'inside',
          visualEl: stackCard,
          hintLabel: 'Append to stack',
        };
      }

      if (el === workspaceCol) {
        const stacks = store.getState().project.logicStacks ?? [];
        const fallbackId = selectedStackId ?? stacks[0]?.id ?? '';
        if (!fallbackId) return null;
        return {
          kind: 'place',
          stackId: fallbackId,
          zone: 'inside',
          visualEl: workspaceCol,
          hintLabel: 'Append to active stack',
        };
      }
    }
    return null;
  }

  function commitLogicDrop(
    payload: LogicDragPayload,
    resolved: ResolvedLogicTarget,
    upEv?: PointerEvent
  ): boolean {
    if (resolved.kind === 'trash' && payload.kind === 'move-stack') {
      store.removeLogicStack(payload.stackId);
      onNotify(`Deleted logic stack "${payload.label}" (Ctrl+Z to undo)`);
      return true;
    }
    if (resolved.kind === 'reorder-stack' && payload.kind === 'move-stack' && resolved.targetStackId) {
      const ok = store.reorderLogicStack(payload.stackId, resolved.targetStackId, resolved.position ?? 'after');
      if (ok) selectedStackId = payload.stackId;
      return ok;
    }
    if (resolved.kind === 'trash' && payload.kind === 'move-block') {
      const removed = store.removeLogicBlockSlice(payload.stackId, payload.blockId, true);
      if (removed > 0) {
        onNotify(`Deleted ${removed} ${removed === 1 ? 'block' : 'connected blocks'} (Ctrl+Z to undo)`);
      }
      return removed > 0;
    }

    if (payload.kind === 'new-block') {
      if (payload.spec.shape === 'hat') {
        let dropPos: { boardX: number; boardY: number } | undefined;
        if (viewMode === 'board' && upEv) {
          const vpRect = workspaceCol.getBoundingClientRect();
          dropPos = {
            boardX: snapCoord((upEv.clientX - vpRect.left - panX) / zoom - 180),
            boardY: snapCoord((upEv.clientY - vpRect.top - panY) / zoom - 36),
          };
        }
        addSpecToWorkspace(payload.spec, undefined, dropPos);
        return true;
      }
      store.insertLogicBlockAt(
        resolved.stackId,
        payload.spec.kind,
        payload.spec.defaultParams,
        resolved.parentBlockId,
        resolved.index
      );
      selectedStackId = resolved.stackId;
      return true;
    }

    if (payload.kind === 'move-block') {
      const ok = store.relocateLogicBlockSlice(
        payload.stackId,
        payload.blockId,
        resolved.stackId,
        resolved.parentBlockId,
        resolved.index,
        true
      );
      if (ok) selectedStackId = resolved.stackId;
      return ok;
    }

    return false;
  }

  function attachLogicPointerDrag(el: HTMLElement, payload: LogicDragPayload, labelText: string): void {
    el.draggable = false;
    el.addEventListener('pointerdown', (startEv) => {
      if (startEv.button !== 0) return;
      const hit = startEv.target as HTMLElement | null;
      const interactive = hit?.closest(
        'button, input, textarea, select, .k-dropdown, .k-dropdown-menu, .puzzle-chip, .logic-mini-btn, .logic-adv-btn, .logic-palette-info-btn, .logic-board-port'
      );
      if (interactive && interactive !== el) {
        return;
      }
      if (payload.kind === 'move-block' || payload.kind === 'move-stack') {
        startEv.stopPropagation();
      }

      const sx = startEv.clientX;
      const sy = startEv.clientY;
      let dragging = false;
      let ghost: HTMLDivElement | null = null;
      let ghostStatus: HTMLSpanElement | null = null;
      let dropPlaceholder: HTMLDivElement | null = null;
      let lastPlaceholderKey = '';
      let lastResolved: ResolvedLogicTarget | null = null;
      let lastReporterTarget: HTMLInputElement | null = null;
      let ghostX = sx;
      let ghostY = sy;
      let targetGhostX = sx;
      let targetGhostY = sy;
      let ghostRafId: number | null = null;

      const stepLogicGhost = () => {
        if (!ghost) {
          ghostRafId = null;
          return;
        }
        ghostX += (targetGhostX - ghostX) * 0.42;
        ghostY += (targetGhostY - ghostY) * 0.42;
        ghost.style.transform = `translate3d(${ghostX.toFixed(1)}px, ${ghostY.toFixed(1)}px, 0)`;
        if (Math.abs(targetGhostX - ghostX) > 0.3 || Math.abs(targetGhostY - ghostY) > 0.3) {
          ghostRafId = requestAnimationFrame(stepLogicGhost);
        } else {
          ghostX = targetGhostX;
          ghostY = targetGhostY;
          ghost.style.transform = `translate3d(${ghostX.toFixed(1)}px, ${ghostY.toFixed(1)}px, 0)`;
          ghostRafId = null;
        }
      };

      const removeDropPlaceholder = () => {
        if (dropPlaceholder && dropPlaceholder.parentNode) {
          dropPlaceholder.remove();
        }
        lastPlaceholderKey = '';
      };

      const resolveDraggedBlockCat = (): string => {
        if (payload.kind === 'new-block') {
          return payload.spec.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        }
        if (payload.kind === 'move-block') {
          const matchedCat = Array.from(el.classList).find((c) => c.startsWith('puzzle-cat-'));
          if (matchedCat) return matchedCat.slice('puzzle-cat-'.length);
        }
        return 'control';
      };

      const syncDropPlaceholder = (resolved: ResolvedLogicTarget | null) => {
        const canPreviewInStack =
          resolved &&
          resolved.kind === 'place' &&
          payload.kind !== 'move-stack' &&
          !(payload.kind === 'new-block' && payload.spec.shape === 'hat') &&
          resolved.stackId !== '__new__' &&
          resolved.visualEl !== workspaceCol;

        if (!canPreviewInStack || !resolved) {
          removeDropPlaceholder();
          return;
        }
        const key = `${resolved.stackId}:${resolved.parentBlockId ?? ''}:${resolved.index ?? ''}:${resolved.zone}`;
        if (key === lastPlaceholderKey && dropPlaceholder?.isConnected) {
          return;
        }
        lastPlaceholderKey = key;

        if (!dropPlaceholder) {
          const catSlug = resolveDraggedBlockCat();
          dropPlaceholder = document.createElement('div');
          dropPlaceholder.className = `puzzle-block puzzle-drop-placeholder puzzle-cat-${catSlug}`;
          const grip = document.createElement('span');
          grip.className = 'puzzle-drag-grip';
          grip.appendChild(createIcon('grip', 12));
          const lbl = document.createElement('span');
          lbl.className = 'puzzle-label';
          lbl.textContent = labelText;
          dropPlaceholder.append(grip, lbl, createVectorInterlockTabSvg());
        }

        const targetStackEl = workspaceCol.querySelector<HTMLElement>(
          `.puzzle-stack-container[data-stack-id="${CSS.escape(resolved.stackId)}"]`
        );
        if (!targetStackEl) {
          removeDropPlaceholder();
          return;
        }

        if (resolved.visualEl.classList.contains('puzzle-cblock-mouth')) {
          resolved.visualEl.appendChild(dropPlaceholder);
        } else if (resolved.visualEl.classList.contains('puzzle-block') && resolved.visualEl.parentNode) {
          if (resolved.zone === 'before') {
            resolved.visualEl.parentNode.insertBefore(dropPlaceholder, resolved.visualEl);
          } else {
            resolved.visualEl.parentNode.insertBefore(dropPlaceholder, resolved.visualEl.nextSibling);
          }
        } else {
          const chain = targetStackEl.querySelector<HTMLElement>('.puzzle-chain');
          if (chain) chain.appendChild(dropPlaceholder);
          else removeDropPlaceholder();
        }
      };

      // Connected stack-tail collection: dragged block plus all connected siblings below it
      const siblingEls: HTMLElement[] =
        payload.kind === 'move-stack' && el.closest('.puzzle-stack-container')
          ? [el.closest('.puzzle-stack-container') as HTMLElement]
          : [el];
      const draggedIds = new Set<string>();
      if (payload.kind === 'move-block') {
        if (payload.blockId) draggedIds.add(payload.blockId);
        let sib = el.nextElementSibling as HTMLElement | null;
        while (sib) {
          if (sib.classList.contains('puzzle-block') && sib.dataset.blockId) {
            siblingEls.push(sib);
            draggedIds.add(sib.dataset.blockId);
          }
          sib = sib.nextElementSibling as HTMLElement | null;
        }
      }

      // Free board-position tracking when dragging a stack hat in Spatial Board mode
      const boardStackCard =
        viewMode === 'board' && payload.kind === 'move-stack'
          ? (el.closest('.puzzle-stack-container.is-board-node') as HTMLElement | null)
          : null;
      const boardStartLeft = boardStackCard ? parseFloat(boardStackCard.style.left || '0') || 0 : 0;
      const boardStartTop = boardStackCard ? parseFloat(boardStackCard.style.top || '0') || 0 : 0;
      let movedOnBoard = false;

      const onMove = (mv: PointerEvent) => {
        if (!dragging) {
          if (Math.hypot(mv.clientX - sx, mv.clientY - sy) < 6) return;
          dragging = true;
          if (boardStackCard) {
            boardStackCard.classList.add('is-moving-node');
          } else {
            for (const nodeEl of siblingEls) {
              nodeEl.classList.add('is-dragging');
            }
          }
          document.body.classList.add('kaalon-pointer-dragging');
          if (payload.kind === 'move-stack') {
            trashLabel.textContent = `Drop here or onto left palette to delete "${payload.label}"`;
            trashZone.classList.add('is-active');
          } else if (payload.kind === 'move-block') {
            trashLabel.textContent =
              siblingEls.length > 1
                ? `Drop here or left palette to delete ${siblingEls.length} connected blocks`
                : 'Drop here or left palette to delete block';
            trashZone.classList.add('is-active');
          }
          if (!boardStackCard) {
            ghost = document.createElement('div');
            if (payload.kind === 'new-block' || payload.kind === 'move-block') {
              const catSlug = resolveDraggedBlockCat();
              ghost.className = `kaalon-pointer-ghost is-logic-block-ghost puzzle-block puzzle-cat-${catSlug}`;
              const iconEl = createIcon(
                payload.kind === 'new-block' ? CATEGORY_ICON_MAP[payload.spec.category] : 'grip',
                13
              );
              const t = document.createElement('span');
              t.className = 'puzzle-label';
              t.textContent =
                siblingEls.length > 1 ? `${labelText} (+${siblingEls.length - 1})` : labelText;
              ghost.append(iconEl, t, createVectorInterlockTabSvg());
            } else {
              ghost.className = 'kaalon-pointer-ghost';
              const t = document.createElement('span');
              t.textContent =
                payload.kind === 'move-stack' ? `${labelText} (entire stack)` : labelText;
              ghostStatus = document.createElement('span');
              ghostStatus.className = 'kaalon-ghost-status';
              ghostStatus.textContent =
                payload.kind === 'reporter' ? 'Drop into white input' : 'Move onto stack';
              ghost.append(t, ghostStatus);
            }
            ghostX = mv.clientX + 12;
            ghostY = mv.clientY + 10;
            targetGhostX = ghostX;
            targetGhostY = ghostY;
            ghost.style.transform = `translate3d(${ghostX.toFixed(1)}px, ${ghostY.toFixed(1)}px, 0)`;
            document.body.appendChild(ghost);
          }
        }

        if (ghost) {
          targetGhostX = mv.clientX + 12;
          targetGhostY = mv.clientY + 10;
          if (ghostRafId === null) {
            ghostRafId = requestAnimationFrame(stepLogicGhost);
          }
        }

        if (viewMode === 'list') {
          autoScrollContainer(workspaceCol, mv.clientY);
        }

        if (payload.kind === 'reporter') {
          lastReporterTarget?.classList.remove('is-reporter-target');
          const under = document.elementsFromPoint(mv.clientX, mv.clientY);
          const inp = under.find((n) =>
            (n as HTMLElement).matches?.('.puzzle-wide-input, .puzzle-rect-input')
          ) as HTMLInputElement | undefined;
          lastReporterTarget = inp ?? null;
          if (inp) {
            inp.classList.add('is-reporter-target');
            dropIndicator.show(inp, 'inside', `Insert ${payload.expr}`);
            if (ghostStatus) {
              ghostStatus.textContent = 'Drop to insert expression';
              ghostStatus.classList.add('is-ready');
            }
          } else {
            dropIndicator.hide();
            if (ghostStatus) {
              ghostStatus.textContent = 'Drop into expression slot';
              ghostStatus.classList.remove('is-ready');
            }
          }
          return;
        }

        lastResolved = resolveLogicDropTarget(mv.clientX, mv.clientY, payload, draggedIds);
        const isTrash = lastResolved?.kind === 'trash';
        trashZone.classList.toggle('is-hover', Boolean(isTrash));
        paletteCol.classList.toggle(
          'is-trash-target',
          Boolean(isTrash && lastResolved?.visualEl === paletteCol)
        );

        if (boardStackCard) {
          boardStackCard.classList.toggle('is-dragging', Boolean(isTrash));
          if (!isTrash) {
            const nextX = snapCoord(boardStartLeft + (mv.clientX - sx) / zoom);
            const nextY = snapCoord(boardStartTop + (mv.clientY - sy) / zoom);
            boardStackCard.style.left = `${nextX}px`;
            boardStackCard.style.top = `${nextY}px`;
            movedOnBoard = true;
            updateBoardWiresAndMinimap();
          }
          return;
        }

        syncDropPlaceholder(isTrash ? null : lastResolved);
        const usingPlaceholder = Boolean(dropPlaceholder?.isConnected);
        if (ghost) {
          ghost.classList.toggle('is-hidden-in-board', usingPlaceholder && !isTrash);
        }

        if (lastResolved && !isTrash && !usingPlaceholder) {
          dropIndicator.show(lastResolved.visualEl, lastResolved.zone, lastResolved.hintLabel);
          if (ghostStatus) {
            ghostStatus.textContent = lastResolved.hintLabel;
            ghostStatus.classList.add('is-ready');
            ghostStatus.classList.remove('is-danger');
          }
        } else if (isTrash && lastResolved) {
          dropIndicator.hide();
          if (ghostStatus) {
            ghostStatus.textContent = lastResolved.hintLabel;
            ghostStatus.classList.remove('is-ready');
            ghostStatus.classList.add('is-danger');
          }
        } else {
          dropIndicator.hide();
          if (ghostStatus) {
            ghostStatus.textContent = 'Move onto workspace stack';
            ghostStatus.classList.remove('is-ready', 'is-danger');
          }
        }
      };

      const finish = (dropped: boolean, upEv?: PointerEvent) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (ghostRafId !== null) {
          cancelAnimationFrame(ghostRafId);
          ghostRafId = null;
        }
        removeDropPlaceholder();
        if (!dragging) return;

        for (const nodeEl of siblingEls) {
          nodeEl.classList.remove('is-dragging');
        }
        boardStackCard?.classList.remove('is-moving-node', 'is-dragging');
        trashZone.classList.remove('is-active', 'is-hover');
        paletteCol.classList.remove('is-trash-target');
        document.body.classList.remove('kaalon-pointer-dragging');
        lastReporterTarget?.classList.remove('is-reporter-target');
        dropIndicator.hide();
        ghost?.remove();
        ghost = null;
        markJustDragged();

        if (!dropped || !upEv) {
          if (boardStackCard) {
            boardStackCard.style.left = `${boardStartLeft}px`;
            boardStackCard.style.top = `${boardStartTop}px`;
            updateBoardWiresAndMinimap();
          }
          return;
        }

        if (payload.kind === 'reporter' && lastReporterTarget) {
          lastReporterTarget.value = payload.expr;
          lastReporterTarget.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }

        const finalTarget =
          resolveLogicDropTarget(upEv.clientX, upEv.clientY, payload, draggedIds) ?? lastResolved;
        if (finalTarget) {
          commitLogicDrop(payload, finalTarget, upEv);
        } else if (boardStackCard && movedOnBoard && payload.kind === 'move-stack') {
          const finalX = parseFloat(boardStackCard.style.left || '0') || 0;
          const finalY = parseFloat(boardStackCard.style.top || '0') || 0;
          if (finalX !== boardStartLeft || finalY !== boardStartTop) {
            store.setLogicStackPosition(payload.stackId, finalX, finalY);
          }
        } else if (
          payload.kind === 'new-block' &&
          workspaceCol.contains(document.elementFromPoint(upEv.clientX, upEv.clientY))
        ) {
          const vpRect = workspaceCol.getBoundingClientRect();
          const dropPos =
            viewMode === 'board'
              ? {
                  boardX: snapCoord((upEv.clientX - vpRect.left - panX) / zoom - 180),
                  boardY: snapCoord((upEv.clientY - vpRect.top - panY) / zoom - 36),
                }
              : undefined;
          addSpecToWorkspace(payload.spec, undefined, dropPos);
        }
      };

      const onUp = (ev: PointerEvent) => finish(true, ev);
      const onCancel = () => finish(false);

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });
  }

  function buildFieldControl(
    field: LogicFieldSpec,
    currentVal: string,
    targets: CustomSelectOption[],
    hasFieldError: boolean,
    onChange: (val: string) => void
  ): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'puzzle-field-wrap';

    if (field.label && field.shape !== 'chip' && field.shape !== 'wide') {
      const lbl = document.createElement('span');
      lbl.className = 'puzzle-connector-text';
      lbl.textContent = field.label;
      wrap.appendChild(lbl);
    }

    if (field.isTarget) {
      const dd = createCustomSelect({
        value: currentVal,
        prefix: field.chipPrefix ?? 'Element',
        placeholder: 'Select element...',
        options: targets,
        searchable: true,
        allowCustomValue: true,
        compact: true,
        ariaLabel: field.label,
        onChange,
      });
      if (hasFieldError && !currentVal.trim()) {
        dd.classList.add('is-invalid-target');
      }
      wrap.appendChild(dd);
      return wrap;
    }

    if (field.shape === 'chip') {
      const chip = document.createElement('span');
      chip.className = 'puzzle-chip';
      if (field.chipPrefix) {
        const prefix = document.createElement('span');
        prefix.className = 'puzzle-chip-prefix';
        prefix.textContent = `${field.chipPrefix} :`;
        chip.appendChild(prefix);
      }
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'puzzle-chip-input';
      inp.placeholder = field.placeholder;
      inp.value = currentVal;
      inp.size = Math.max(5, Math.min(18, (currentVal || field.placeholder).length + 1));
      inp.addEventListener('pointerdown', (e) => e.stopPropagation());
      inp.addEventListener('click', (e) => e.stopPropagation());
      inp.addEventListener('change', () => onChange(inp.value));
      chip.appendChild(inp);
      wrap.appendChild(chip);
      return wrap;
    }

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className =
      field.shape === 'pill'
        ? 'puzzle-pill-input'
        : field.shape === 'wide'
          ? 'puzzle-wide-input'
          : 'puzzle-rect-input';
    inp.placeholder = field.placeholder;
    inp.value = currentVal;
    inp.addEventListener('pointerdown', (e) => e.stopPropagation());
    inp.addEventListener('click', (e) => e.stopPropagation());
    inp.addEventListener('change', () => onChange(inp.value));

    wrap.appendChild(inp);
    return wrap;
  }

  function renderBlockPiece(
    stack: LogicStack,
    block: LogicBlock,
    indexInParent: number,
    parentBlockId: string | undefined,
    targets: CustomSelectOption[],
    diagsByBlock: Map<string, StudioDiagnostic[]>
  ): HTMLElement {
    const spec = getLogicSpec(block.kind);
    const cat = (spec?.category ?? 'View').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const isCBlock = spec?.shape === 'c-block';
    const blockDiags = diagsByBlock.get(block.id) ?? [];
    const isSelectedBlock =
      selectedBlockRef?.stackId === stack.id && selectedBlockRef?.blockId === block.id;
    const adv = block.advanced;

    const wrap = document.createElement('div');
    wrap.className =
      `puzzle-block puzzle-cat-${cat} ${isCBlock ? 'puzzle-cblock' : 'puzzle-stack-block'}` +
      (blockDiags.some((d) => d.severity === 'error') ? ' has-logic-error' : '') +
      (highlightBlockId === block.id ? ' is-diag-highlight' : '') +
      (isSelectedBlock ? ' is-adv-selected' : '') +
      (adv?.disabled ? ' is-block-bypassed' : '');
    wrap.dataset.blockId = block.id;
    wrap.dataset.stackId = stack.id;
    wrap.dataset.blockIndex = String(indexInParent);
    if (parentBlockId) wrap.dataset.parentId = parentBlockId;

    wrap.addEventListener('click', (e) => {
      const hit = e.target as HTMLElement | null;
      if (hit?.closest('button, input, textarea, select, .k-dropdown, .k-dropdown-menu, .puzzle-chip')) return;
      if (wasJustPointerDragged()) return;
      e.stopPropagation();
      selectedStackId = stack.id;
      selectedBlockRef = { stackId: stack.id, blockId: block.id };
      activeRightTab = 'block';
      renderWorkspace();
      renderRightPane();
    });

    wrap.appendChild(createVectorTopNotchSvg());

    const headRow = document.createElement('div');
    headRow.className = 'puzzle-head';

    const grip = document.createElement('span');
    grip.className = 'puzzle-drag-grip';
    grip.title = 'Drag block to reorder or nest';
    grip.appendChild(createIcon('grip', 12));
    headRow.appendChild(grip);

    const label = document.createElement('span');
    label.className = 'puzzle-label';
    label.textContent = spec?.label ?? block.kind;
    headRow.appendChild(label);

    const fieldsWrap = document.createElement('div');
    fieldsWrap.className = 'puzzle-fields';
    const hasErr = blockDiags.length > 0;
    for (const field of spec?.fields ?? []) {
      fieldsWrap.appendChild(
        buildFieldControl(field, block.params[field.key] ?? '', targets, hasErr, (next) => {
          store.updateLogicBlockParams(stack.id, block.id, { [field.key]: next });
        })
      );
    }
    headRow.appendChild(fieldsWrap);

    if (blockDiags.length > 0) {
      const errBadge = document.createElement('span');
      errBadge.className =
        'puzzle-error-badge ' +
        (blockDiags.some((d) => d.severity === 'error') ? 'is-error' : 'is-warning');
      errBadge.textContent = '!';
      errBadge.title = blockDiags.map((d) => `${d.title}: ${d.message}`).join('\n');
      headRow.appendChild(errBadge);
    }

    const actions = document.createElement('div');
    actions.className = 'puzzle-actions';

    if (adv && (adv.disabled || adv.delayMs || adv.retryCount || adv.guardExpr || adv.runOnce)) {
      const advTag = document.createElement('span');
      advTag.className = 'puzzle-adv-pill';
      const flags: string[] = [];
      if (adv.disabled) flags.push('OFF');
      if (adv.delayMs) flags.push(`${adv.delayMs}ms`);
      if (adv.retryCount) flags.push(`R${adv.retryCount}`);
      if (adv.guardExpr) flags.push('IF');
      if (adv.runOnce) flags.push('1x');
      advTag.textContent = flags.join(' ');
      actions.appendChild(advTag);
    }

    const advBtn = document.createElement('button');
    advBtn.type = 'button';
    advBtn.className = 'logic-mini-btn logic-adv-btn' + (isSelectedBlock ? ' active' : '');
    advBtn.title = 'Advanced block properties';
    advBtn.ariaLabel = 'Advanced block properties';
    advBtn.appendChild(createIcon('toggle-switch', 11));
    advBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedStackId = stack.id;
      selectedBlockRef = isSelectedBlock ? null : { stackId: stack.id, blockId: block.id };
      if (selectedBlockRef) activeRightTab = 'block';
      renderWorkspace();
      renderRightPane();
    });
    actions.appendChild(advBtn);

    if (isCBlock) {
      const nestBtn = document.createElement('button');
      nestBtn.type = 'button';
      nestBtn.className =
        'logic-mini-btn' + (activeParentCBlockId === block.id ? ' active' : '');
      nestBtn.textContent = activeParentCBlockId === block.id ? 'Nesting' : '+ Inside';
      nestBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedStackId = stack.id;
        activeParentCBlockId = activeParentCBlockId === block.id ? null : block.id;
        renderWorkspace();
      });
      actions.appendChild(nestBtn);
    }

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'logic-mini-btn';
    upBtn.title = 'Move up';
    upBtn.ariaLabel = 'Move block up';
    upBtn.appendChild(createIcon('up', 11));
    upBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.moveLogicBlock(stack.id, block.id, -1);
    });

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'logic-mini-btn';
    downBtn.title = 'Move down';
    downBtn.ariaLabel = 'Move block down';
    downBtn.appendChild(createIcon('down', 11));
    downBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.moveLogicBlock(stack.id, block.id, 1);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'logic-mini-btn is-danger';
    delBtn.title = 'Delete block';
    delBtn.ariaLabel = 'Delete block';
    delBtn.appendChild(createIcon('trash', 11));
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeParentCBlockId === block.id) activeParentCBlockId = null;
      store.removeLogicBlock(stack.id, block.id);
    });

    actions.append(upBtn, downBtn, delBtn);
    headRow.appendChild(actions);
    wrap.appendChild(headRow);

    if (isCBlock) {
      const mouthRow = document.createElement('div');
      mouthRow.className = 'puzzle-cblock-body';

      const spine = document.createElement('div');
      spine.className = 'puzzle-cblock-spine';

      const mouth = document.createElement('div');
      mouth.className = 'puzzle-cblock-mouth';
      mouth.dataset.cblockId = block.id;
      mouth.dataset.stackId = stack.id;
      const innerTab = createVectorInterlockTabSvg();
      innerTab.classList.add('puzzle-cblock-inner-tab');
      mouth.appendChild(innerTab);

      const children = block.children ?? [];
      if (children.length === 0) {
        const emptySlot = document.createElement('div');
        emptySlot.className = 'puzzle-cblock-empty';
        emptySlot.textContent = 'Drop blocks inside loop or branch';
        mouth.appendChild(emptySlot);
      } else {
        children.forEach((child, idx) => {
          mouth.appendChild(renderBlockPiece(stack, child, idx, block.id, targets, diagsByBlock));
        });
      }

      mouthRow.append(spine, mouth);
      const foot = document.createElement('div');
      foot.className = 'puzzle-cblock-foot';
      foot.appendChild(createVectorInterlockTabSvg());
      wrap.append(mouthRow, foot);
    } else {
      wrap.appendChild(createVectorInterlockTabSvg());
    }

    attachLogicPointerDrag(
      wrap,
      { kind: 'move-block', stackId: stack.id, blockId: block.id, label: spec?.label ?? block.kind },
      spec?.label ?? block.kind
    );

    return wrap;
  }

  function renderPaletteGroups(): void {
    paletteGroupBox.replaceChildren();
    const st = store.getState();
    const groups = st.project.logicGroups ?? [];
    const stacks = st.project.logicStacks ?? [];

    paletteGroupBox.hidden = groups.length === 0 && !showGroupCreator;
    if (paletteGroupBox.hidden) return;

    const head = document.createElement('div');
    head.className = 'logic-group-bar-head';
    const lbl = document.createElement('span');
    lbl.className = 'section-label';
    lbl.style.margin = '0';
    lbl.textContent = `Groups (${groups.length})`;
    const toggleAdd = document.createElement('button');
    toggleAdd.type = 'button';
    toggleAdd.className = 'layers-tool-btn';
    toggleAdd.style.flex = '0 0 auto';
    toggleAdd.textContent = showGroupCreator ? 'Cancel' : '+ New';
    toggleAdd.addEventListener('click', () => {
      showGroupCreator = !showGroupCreator;
      renderPaletteGroups();
    });
    head.append(lbl, toggleAdd);
    paletteGroupBox.appendChild(head);

    if (showGroupCreator) {
      const form = document.createElement('div');
      form.className = 'logic-group-creator';

      const nameIn = document.createElement('input');
      nameIn.type = 'text';
      nameIn.className = 'mini-input';
      nameIn.placeholder = 'Group name (e.g. Auth Flows)';

      let pickedColor = LOGIC_GROUP_COLORS[0].hex;
      let pickedCat: LogicStackCategory = 'Custom';
      let pickedParent = '';

      const catSelect = createCustomSelect({
        value: pickedCat,
        options: LOGIC_STACK_CATEGORIES.map((c) => ({ value: c, label: c })),
        compact: true,
        ariaLabel: 'Group category',
        onChange: (v) => {
          pickedCat = v as LogicStackCategory;
        },
      });

      const parentSelect = createCustomSelect({
        value: pickedParent,
        placeholder: 'Top-level group',
        options: [
          { value: '', label: 'Top-level group' },
          ...groups.map((g) => ({ value: g.id, label: g.name, color: g.color })),
        ],
        compact: true,
        ariaLabel: 'Parent group',
        onChange: (v) => {
          pickedParent = v;
        },
      });

      const swatches = document.createElement('div');
      swatches.className = 'logic-color-dots';
      for (const c of LOGIC_GROUP_COLORS) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'logic-color-dot' + (c.hex === pickedColor ? ' active' : '');
        dot.style.background = c.hex;
        dot.title = c.name;
        dot.addEventListener('click', () => {
          pickedColor = c.hex;
          swatches.querySelectorAll('.logic-color-dot').forEach((d) => d.classList.remove('active'));
          dot.classList.add('active');
        });
        swatches.appendChild(dot);
      }

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'tb-btn tb-btn-primary';
      saveBtn.textContent = 'Create Group';
      saveBtn.addEventListener('click', () => {
        if (!nameIn.value.trim()) return;
        const id = store.addLogicGroup(nameIn.value, pickedCat, pickedColor, pickedParent || undefined);
        activeGroupFilter = id;
        showGroupCreator = false;
        render();
      });

      form.append(nameIn, catSelect, parentSelect, swatches, saveBtn);
      paletteGroupBox.appendChild(form);
    }

    const chips = document.createElement('div');
    chips.className = 'logic-group-filter-chips';

    const makeFilterChip = (id: string, text: string, color?: string) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'logic-group-chip' + (activeGroupFilter === id ? ' active' : '');
      if (color) {
        const d = document.createElement('span');
        d.className = 'rail-swatch';
        d.style.background = color;
        btn.appendChild(d);
      }
      const sp = document.createElement('span');
      sp.textContent = text;
      btn.appendChild(sp);
      btn.addEventListener('click', () => {
        activeGroupFilter = id;
        render();
      });
      return btn;
    };

    chips.appendChild(makeFilterChip('all', `All (${stacks.length})`));
    for (const grp of groups) {
      const memberCount = stacks.filter((s) => s.groupId === grp.id).length;
      chips.appendChild(makeFilterChip(grp.id, `${grp.name} (${memberCount})`, grp.color));
    }
    paletteGroupBox.appendChild(chips);
  }

  function renderPaletteItemsOnly(): void {
    paletteItemsMount.replaceChildren();
    const q = paletteSearchQuery.trim().toLowerCase();
    const visibleCats =
      activeCategory === 'All'
        ? LOGIC_CATEGORIES
        : LOGIC_CATEGORIES.filter((c) => c.id === activeCategory);

    if (q) {
      const totalHits = visibleCats.reduce(
        (acc, cat) =>
          acc +
          LOGIC_BLOCK_SPECS.filter(
            (s) =>
              s.category === cat.id &&
              (s.label.toLowerCase().includes(q) || s.kind.toLowerCase().includes(q))
          ).length,
        0
      );
      const searchMeta = document.createElement('div');
      searchMeta.className = 'logic-palette-search-meta';
      searchMeta.textContent = `${totalHits} matching block${totalHits === 1 ? '' : 's'}`;
      paletteItemsMount.appendChild(searchMeta);
    }

    for (const cat of visibleCats) {
      const matchingSpecs = LOGIC_BLOCK_SPECS.filter(
        (s) =>
          s.category === cat.id &&
          (!q || s.label.toLowerCase().includes(q) || s.kind.toLowerCase().includes(q))
      );
      if (matchingSpecs.length === 0) continue;

      const lbl = document.createElement('div');
      lbl.className = 'logic-palette-cat-head';
      const sw = document.createElement('span');
      sw.className = 'rail-swatch';
      sw.style.background = cat.color;
      const catName = document.createElement('span');
      catName.textContent = cat.id;
      const catCnt = document.createElement('span');
      catCnt.className = 'logic-palette-cat-count';
      catCnt.textContent = String(matchingSpecs.length);
      lbl.append(sw, catName, catCnt);
      paletteItemsMount.appendChild(lbl);

      for (const spec of matchingSpecs) {
        const row = document.createElement('div');
        row.className = 'puzzle-palette-row';

        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `puzzle-palette-item puzzle-cat-${cat.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')} ${
          spec.shape === 'hat' ? 'is-hat' : spec.shape === 'c-block' ? 'is-cblock' : ''
        }`;
        pill.appendChild(createVectorNotchGlyph(spec.shape));
        const txt = document.createElement('span');
        txt.className = 'puzzle-palette-item-text';
        txt.textContent = spec.label;
        pill.appendChild(txt);
        attachLogicPointerDrag(pill, { kind: 'new-block', spec }, spec.label);
        pill.addEventListener('click', () => {
          if (wasJustPointerDragged()) return;
          addSpecToWorkspace(spec);
        });

        const infoBtn = document.createElement('button');
        infoBtn.type = 'button';
        infoBtn.className = 'logic-palette-info-btn';
        infoBtn.title = `Inspect guide for ${spec.label}`;
        infoBtn.ariaLabel = `Info for ${spec.label}`;
        infoBtn.appendChild(createIcon('info-circle', 12));
        infoBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        infoBtn.addEventListener('pointerenter', () => showLogicInfoPopover(spec, infoBtn));
        infoBtn.addEventListener('pointerleave', scheduleHideInfo);
        infoBtn.addEventListener('focus', () => showLogicInfoPopover(spec, infoBtn));
        infoBtn.addEventListener('blur', scheduleHideInfo);
        infoBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          showLogicInfoPopover(spec, infoBtn);
        });

        row.append(pill, infoBtn);
        paletteItemsMount.appendChild(row);
      }
    }

    if (activeCategory === 'All' || activeCategory === 'Operator') {
      const matchingReps = REPORTER_SNIPPETS.filter(
        (r) => !q || r.label.toLowerCase().includes(q) || r.expr.toLowerCase().includes(q)
      );
      if (matchingReps.length > 0) {
        const opLbl = document.createElement('div');
        opLbl.className = 'section-label';
        opLbl.textContent = 'Reporters (Drag into Inputs)';
        paletteItemsMount.appendChild(opLbl);
        for (const rep of matchingReps) {
          const chip = document.createElement('div');
          chip.className = 'puzzle-reporter-chip';
          chip.textContent = rep.label;
          chip.title = `Drag into a white expression input (${rep.expr})`;
          attachLogicPointerDrag(
            chip,
            { kind: 'reporter', expr: rep.expr, label: rep.label },
            rep.label
          );
          paletteItemsMount.appendChild(chip);
        }
      }
    }
  }

  const RAIL_GROUPS: { title: string; ids: LogicBlockCategory[] }[] = [
    { title: 'Core', ids: ['Event', 'Control', 'View', 'Variable', 'List', 'Operator'] },
    { title: 'Data & App', ids: ['Network', 'Database', 'Cloud', 'Data', 'Auth', 'Commerce', 'Media'] },
    { title: 'Platform & Code', ids: ['Cloudflare', 'Security', 'AI & LLM', 'Device', 'Platform', 'Source'] },
  ];

  function renderPalette(): void {
    railCol.replaceChildren();
    const coreHead = document.createElement('div');
    coreHead.className = 'logic-rail-group-label';
    coreHead.textContent = 'Library';
    railCol.appendChild(coreHead);

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'rail-btn' + (activeCategory === 'All' ? ' active' : '');
    const allDot = document.createElement('span');
    allDot.className = 'rail-swatch';
    allDot.style.background = 'var(--accent)';
    allBtn.appendChild(allDot);
    allBtn.appendChild(createIcon('blocks', 13));
    const allTxt = document.createElement('span');
    allTxt.className = 'rail-btn-label';
    allTxt.textContent = 'All Blocks';
    const allCnt = document.createElement('span');
    allCnt.className = 'rail-cat-count';
    allCnt.textContent = String(LOGIC_BLOCK_SPECS.length);
    allBtn.append(allTxt, allCnt);
    allBtn.addEventListener('click', () => {
      activeCategory = 'All';
      renderPalette();
    });
    railCol.appendChild(allBtn);

    const catMap = new Map(LOGIC_CATEGORIES.map((c) => [c.id, c]));
    const placed = new Set<LogicBlockCategory>();

    const appendCatBtn = (catId: LogicBlockCategory) => {
      const cat = catMap.get(catId);
      if (!cat) return;
      placed.add(catId);
      const cnt = LOGIC_BLOCK_SPECS.filter((s) => s.category === cat.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-btn' + (activeCategory === cat.id ? ' active' : '');
      const dot = document.createElement('span');
      dot.className = 'rail-swatch';
      dot.style.background = cat.color;
      const icon = createIcon(CATEGORY_ICON_MAP[cat.id] ?? 'code', 13);
      const lbl = document.createElement('span');
      lbl.className = 'rail-btn-label';
      lbl.textContent = cat.id;
      const countEl = document.createElement('span');
      countEl.className = 'rail-cat-count';
      countEl.textContent = String(cnt);
      btn.append(dot, icon, lbl, countEl);
      btn.addEventListener('click', () => {
        activeCategory = cat.id;
        renderPalette();
      });
      railCol.appendChild(btn);
    };

    for (const grp of RAIL_GROUPS) {
      const grpLbl = document.createElement('div');
      grpLbl.className = 'logic-rail-group-label';
      grpLbl.textContent = grp.title;
      railCol.appendChild(grpLbl);
      for (const id of grp.ids) appendCatBtn(id);
    }

    for (const cat of LOGIC_CATEGORIES) {
      if (!placed.has(cat.id)) appendCatBtn(cat.id);
    }

    renderPaletteGroups();
    renderPaletteItemsOnly();
  }

  interface BoardEdge {
    fromId: string;
    toId: string;
    kind: 'parent' | 'call' | 'flow';
    label: string;
  }

  function wouldCreateParentCycle(
    candidateParentId: string,
    childId: string,
    allStacks: LogicStack[]
  ): boolean {
    if (candidateParentId === childId) return true;
    const byId = new Map(allStacks.map((s) => [s.id, s]));
    const visited = new Set<string>([childId]);
    let cur: string | undefined = candidateParentId;
    while (cur) {
      if (visited.has(cur)) return true;
      visited.add(cur);
      cur = byId.get(cur)?.parentStackId;
    }
    return false;
  }

  function walkLogicBlocks(blocks: LogicBlock[], visit: (b: LogicBlock) => void): void {
    for (const b of blocks) {
      visit(b);
      if (b.children?.length) walkLogicBlocks(b.children, visit);
    }
  }

  function collectBoardEdges(visibleStacks: LogicStack[]): BoardEdge[] {
    const edges: BoardEdge[] = [];
    const visibleSet = new Set(visibleStacks.map((s) => s.id));

    for (const s of visibleStacks) {
      if (s.parentStackId && visibleSet.has(s.parentStackId) && s.parentStackId !== s.id) {
        edges.push({ fromId: s.parentStackId, toId: s.id, kind: 'parent', label: 'child' });
      }
    }

    const fnDefs = new Map<string, string>();
    const msgListeners = new Map<string, string[]>();
    for (const s of visibleStacks) {
      if (s.event.kind === 'event-define') {
        const fn = (s.event.params.fnName ?? '').trim().toLowerCase();
        if (fn) fnDefs.set(fn, s.id);
      } else if (s.event.kind === 'event-custom') {
        const ev = (s.event.params.eventName ?? s.event.params.event ?? s.event.params.message ?? '').trim().toLowerCase();
        if (ev) {
          const arr = msgListeners.get(ev) ?? [];
          arr.push(s.id);
          msgListeners.set(ev, arr);
        }
      }
    }

    for (const s of visibleStacks) {
      walkLogicBlocks(s.blocks, (b) => {
        if (b.kind === 'action-call-fn') {
          const fn = (b.params.fnName ?? '').trim().toLowerCase();
          const target = fn ? fnDefs.get(fn) : undefined;
          if (target && target !== s.id) {
            edges.push({ fromId: s.id, toId: target, kind: 'call', label: `call ${fn}` });
          }
        } else if (b.kind === 'action-dispatch-event') {
          const ev = (b.params.eventName ?? b.params.event ?? b.params.message ?? '').trim().toLowerCase();
          for (const listener of msgListeners.get(ev) ?? []) {
            if (listener !== s.id) {
              edges.push({ fromId: s.id, toId: listener, kind: 'call', label: `emit ${ev}` });
            }
          }
        }
      });
    }

    if (showDataFlows) {
      const writersByKey = new Map<string, Set<string>>();
      const readersByKey = new Map<string, Set<string>>();
      const addKey = (map: Map<string, Set<string>>, key: string, sid: string) => {
        const clean = key.trim();
        if (!clean || clean === 'selector' || clean.length < 2) return;
        let set = map.get(clean);
        if (!set) {
          set = new Set<string>();
          map.set(clean, set);
        }
        set.add(sid);
      };

      for (const s of visibleStacks) {
        const evTarget = s.event.params.target ?? s.event.params.selector ?? '';
        if (evTarget) addKey(readersByKey, evTarget, s.id);
        walkLogicBlocks(s.blocks, (b) => {
          if (b.kind === 'action-set-var' || b.kind === 'action-inc-var') {
            addKey(writersByKey, b.params.name ?? b.params.varName ?? '', s.id);
          }
          if (
            b.kind === 'action-set-text' ||
            b.kind === 'action-add-class' ||
            b.kind === 'action-remove-class' ||
            b.kind === 'action-toggle-class' ||
            b.kind === 'action-set-visible' ||
            b.kind === 'action-set-style'
          ) {
            addKey(writersByKey, b.params.target ?? '', s.id);
          }
          if (b.params.expr) {
            for (const [varName] of writersByKey) {
              if (b.params.expr.includes(varName)) addKey(readersByKey, varName, s.id);
            }
          }
          if (b.params.target && (b.kind.startsWith('cond-') || b.kind.startsWith('data-'))) {
            addKey(readersByKey, b.params.target, s.id);
          }
        });
      }

      const flowSeen = new Set<string>();
      for (const [key, writers] of writersByKey) {
        const readers = readersByKey.get(key);
        if (!readers) continue;
        for (const w of writers) {
          for (const r of readers) {
            if (w === r) continue;
            const pairKey = `${w}->${r}`;
            if (flowSeen.has(pairKey)) continue;
            flowSeen.add(pairKey);
            edges.push({ fromId: w, toId: r, kind: 'flow', label: key.slice(0, 18) });
          }
        }
      }
    }

    return edges;
  }

  let minimapWorldBounds = { minX: 0, minY: 0, width: 1200, height: 800 };

  function updateMinimapViewportOnly(): void {
    if (!boardMinimapEl || viewMode !== 'board') return;
    const vpBox = boardMinimapEl.querySelector<HTMLElement>('.logic-minimap-viewport');
    if (!vpBox) return;
    const mw = boardMinimapEl.clientWidth || 168;
    const mh = boardMinimapEl.clientHeight || 108;
    const scale = Math.min(mw / minimapWorldBounds.width, mh / minimapWorldBounds.height);
    const offsetX = (mw - minimapWorldBounds.width * scale) / 2;
    const offsetY = (mh - minimapWorldBounds.height * scale) / 2;

    const vw = workspaceCol.clientWidth || 720;
    const vh = workspaceCol.clientHeight || 540;
    const worldLeft = -panX / zoom;
    const worldTop = -panY / zoom;
    const worldW = vw / zoom;
    const worldH = vh / zoom;

    vpBox.style.left = `${Math.round(offsetX + (worldLeft - minimapWorldBounds.minX) * scale)}px`;
    vpBox.style.top = `${Math.round(offsetY + (worldTop - minimapWorldBounds.minY) * scale)}px`;
    vpBox.style.width = `${Math.max(12, Math.round(worldW * scale))}px`;
    vpBox.style.height = `${Math.max(10, Math.round(worldH * scale))}px`;
  }

  function applyBoardTransform(): void {
    if (boardWorldEl) {
      boardWorldEl.style.transform = `translate3d(${Math.round(panX)}px, ${Math.round(panY)}px, 0) scale(${zoom})`;
    }
    if (viewMode === 'board') {
      workspaceCol.style.backgroundPosition = `${Math.round(panX)}px ${Math.round(panY)}px`;
      const step = Math.max(10, Math.round(20 * zoom));
      workspaceCol.style.backgroundSize = `${step}px ${step}px`;
    } else {
      workspaceCol.style.backgroundPosition = '';
      workspaceCol.style.backgroundSize = '';
    }
    if (zoomReadoutBtn) {
      zoomReadoutBtn.textContent = `${Math.round(zoom * 100)}%`;
    }
    updateMinimapViewportOnly();
  }

  function makeWirePathD(x1: number, y1: number, x2: number, y2: number): string {
    const dx = Math.max(64, Math.abs(x2 - x1) * 0.48);
    return `M ${Math.round(x1)} ${Math.round(y1)} C ${Math.round(x1 + dx)} ${Math.round(y1)}, ${Math.round(x2 - dx)} ${Math.round(y2)}, ${Math.round(x2)} ${Math.round(y2)}`;
  }

  function updateBoardWiresAndMinimap(): void {
    if (viewMode !== 'board') return;

    const nodeRects = new Map<string, { x: number; y: number; w: number; h: number }>();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const [sid, card] of boardCardMap) {
      const x = parseFloat(card.style.left || '0') || 0;
      const y = parseFloat(card.style.top || '0') || 0;
      const w = card.offsetWidth || 396;
      const h = card.offsetHeight || 240;
      nodeRects.set(sid, { x, y, w, h });
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
    }

    if (boardFramesEl) {
      boardFramesEl.querySelectorAll<HTMLElement>('.logic-board-group-frame[data-group-id]').forEach((frame) => {
        const gid = frame.dataset.groupId ?? '';
        const members = [...boardStackMap.values()].filter((s) => s.groupId === gid);
        let gx1 = Infinity;
        let gy1 = Infinity;
        let gx2 = -Infinity;
        let gy2 = -Infinity;
        for (const m of members) {
          const r = nodeRects.get(m.id);
          if (!r) continue;
          gx1 = Math.min(gx1, r.x);
          gy1 = Math.min(gy1, r.y);
          gx2 = Math.max(gx2, r.x + r.w);
          gy2 = Math.max(gy2, r.y + r.h);
        }
        if (Number.isFinite(gx1)) {
          frame.style.display = '';
          frame.style.left = `${Math.round(gx1 - 24)}px`;
          frame.style.top = `${Math.round(gy1 - 48)}px`;
          frame.style.width = `${Math.round(gx2 - gx1 + 48)}px`;
          frame.style.height = `${Math.round(gy2 - gy1 + 72)}px`;
          minX = Math.min(minX, gx1 - 24);
          minY = Math.min(minY, gy1 - 48);
          maxX = Math.max(maxX, gx2 + 24);
          maxY = Math.max(maxY, gy2 + 24);
        } else {
          frame.style.display = 'none';
        }
      });
    }

    if (boardWiresSvg) {
      const activePreview = wirePreviewPath;
      boardWiresSvg.replaceChildren();
      const defs = document.createElementNS(SVG_NS, 'defs');
      const addMarker = (id: string, color: string) => {
        const m = document.createElementNS(SVG_NS, 'marker');
        m.setAttribute('id', id);
        m.setAttribute('viewBox', '0 0 10 10');
        m.setAttribute('refX', '8');
        m.setAttribute('refY', '5');
        m.setAttribute('markerWidth', '6');
        m.setAttribute('markerHeight', '6');
        m.setAttribute('orient', 'auto-start-reverse');
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', 'M 0 1 L 10 5 L 0 9 z');
        p.setAttribute('fill', color);
        m.appendChild(p);
        defs.appendChild(m);
      };
      addMarker('logic-arrow-parent', '#3b82f6');
      addMarker('logic-arrow-call', '#10b981');
      addMarker('logic-arrow-flow', '#94a3b8');
      boardWiresSvg.appendChild(defs);

      if (showWires) {
        const visibleStacks = [...boardStackMap.values()];
        const edges = collectBoardEdges(visibleStacks);
        for (const edge of edges) {
          const fromR = nodeRects.get(edge.fromId);
          const toR = nodeRects.get(edge.toId);
          if (!fromR || !toR) continue;

          const x1 = fromR.x + fromR.w;
          const y1 = fromR.y + 62;
          const x2 = toR.x;
          const y2 = toR.y + 62;
          const path = document.createElementNS(SVG_NS, 'path');
          path.setAttribute('d', makeWirePathD(x1, y1, x2, y2));
          path.setAttribute('fill', 'none');

          if (edge.kind === 'parent') {
            path.setAttribute('stroke', '#3b82f6');
            path.setAttribute('stroke-width', '2.2');
            path.setAttribute('marker-end', 'url(#logic-arrow-parent)');
          } else if (edge.kind === 'call') {
            path.setAttribute('stroke', '#10b981');
            path.setAttribute('stroke-width', '1.9');
            path.setAttribute('stroke-dasharray', '6 4');
            path.setAttribute('marker-end', 'url(#logic-arrow-call)');
          } else {
            path.setAttribute('stroke', 'rgba(148, 163, 184, 0.72)');
            path.setAttribute('stroke-width', '1.4');
            path.setAttribute('stroke-dasharray', '3 4');
            path.setAttribute('marker-end', 'url(#logic-arrow-flow)');
          }
          boardWiresSvg.appendChild(path);

          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const pillG = document.createElementNS(SVG_NS, 'g');
          pillG.classList.add('logic-board-wire-pill');
          const pillBg = document.createElementNS(SVG_NS, 'rect');
          const pillText = edge.kind === 'parent' ? 'child ×' : edge.label;
          const pw = Math.max(46, pillText.length * 6.4 + 14);
          pillBg.setAttribute('x', String(Math.round(mx - pw / 2)));
          pillBg.setAttribute('y', String(Math.round(my - 10)));
          pillBg.setAttribute('width', String(Math.round(pw)));
          pillBg.setAttribute('height', '20');
          pillBg.setAttribute('rx', '10');
          pillBg.setAttribute('fill', '#0f172a');
          pillBg.setAttribute(
            'stroke',
            edge.kind === 'parent' ? '#3b82f6' : edge.kind === 'call' ? '#10b981' : '#64748b'
          );
          pillBg.setAttribute('stroke-width', '1');
          const txt = document.createElementNS(SVG_NS, 'text');
          txt.setAttribute('x', String(Math.round(mx)));
          txt.setAttribute('y', String(Math.round(my + 3.5)));
          txt.setAttribute('text-anchor', 'middle');
          txt.setAttribute('font-size', '10');
          txt.setAttribute('font-family', 'ui-monospace, monospace');
          txt.setAttribute('fill', '#e2e8f0');
          txt.textContent = pillText;
          pillG.append(pillBg, txt);

          pillG.addEventListener('pointerdown', (ev) => ev.stopPropagation());
          pillG.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (edge.kind === 'parent') {
              store.updateLogicStackMeta(edge.toId, { parentStackId: undefined });
              onNotify('Disconnected child stack link');
            } else {
              focusStackOnBoard(edge.toId);
            }
          });
          boardWiresSvg.appendChild(pillG);
        }
      }
      if (activePreview) boardWiresSvg.appendChild(activePreview);
    }

    if (!Number.isFinite(minX)) {
      minX = 0;
      minY = 0;
      maxX = 1200;
      maxY = 800;
    } else {
      minX -= 120;
      minY -= 120;
      maxX += 120;
      maxY += 120;
    }
    minimapWorldBounds = {
      minX,
      minY,
      width: Math.max(800, maxX - minX),
      height: Math.max(520, maxY - minY),
    };

    boardMinimapEl.replaceChildren();
    const mw = boardMinimapEl.clientWidth || 168;
    const mh = boardMinimapEl.clientHeight || 108;
    const scale = Math.min(mw / minimapWorldBounds.width, mh / minimapWorldBounds.height);
    const offsetX = (mw - minimapWorldBounds.width * scale) / 2;
    const offsetY = (mh - minimapWorldBounds.height * scale) / 2;

    for (const [sid, r] of nodeRects) {
      const stk = boardStackMap.get(sid);
      const grp = stk?.groupId ? activeGroupsSnapshot.find((g) => g.id === stk.groupId) : undefined;
      const dot = document.createElement('div');
      dot.className = 'logic-minimap-node' + (sid === selectedStackId ? ' is-selected' : '');
      dot.style.left = `${Math.round(offsetX + (r.x - minimapWorldBounds.minX) * scale)}px`;
      dot.style.top = `${Math.round(offsetY + (r.y - minimapWorldBounds.minY) * scale)}px`;
      dot.style.width = `${Math.max(8, Math.round(r.w * scale))}px`;
      dot.style.height = `${Math.max(6, Math.round(r.h * scale))}px`;
      dot.style.background = stk?.color ?? grp?.color ?? '#3b82f6';
      boardMinimapEl.appendChild(dot);
    }

    const vpBox = document.createElement('div');
    vpBox.className = 'logic-minimap-viewport';
    boardMinimapEl.appendChild(vpBox);
    updateMinimapViewportOnly();
  }

  function fitBoardToStacks(): void {
    if (viewMode !== 'board') return;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const card of boardCardMap.values()) {
      const x = parseFloat(card.style.left || '0') || 0;
      const y = parseFloat(card.style.top || '0') || 0;
      const w = card.offsetWidth || 396;
      const h = card.offsetHeight || 240;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + w);
      maxY = Math.max(maxY, y + h);
    }

    if (!Number.isFinite(minX)) {
      panX = 48;
      panY = 48;
      zoom = 0.92;
      applyBoardTransform();
      return;
    }

    const vw = workspaceCol.clientWidth || 760;
    const vh = workspaceCol.clientHeight || 560;
    const spanW = Math.max(360, maxX - minX);
    const spanH = Math.max(240, maxY - minY);
    zoom = Math.max(0.36, Math.min(1.0, Math.min((vw - 96) / spanW, (vh - 96) / spanH)));
    panX = Math.round((vw - spanW * zoom) / 2 - minX * zoom);
    panY = Math.round((vh - spanH * zoom) / 2 - minY * zoom);
    applyBoardTransform();
  }

  function enterFocusStack(stackId: string): void {
    if (!focusedStackId) {
      savedBoardViewport = { panX, panY, zoom };
    }
    focusedStackId = stackId;
    selectedStackId = stackId;
    selectedStackIds.clear();
    selectedStackIds.add(stackId);
    viewMode = 'board';
    renderWorkspace();
    window.requestAnimationFrame(() => {
      const card = boardCardMap.get(stackId);
      const vw = workspaceCol.clientWidth || 760;
      const vh = workspaceCol.clientHeight || 560;
      if (card) {
        const x = parseFloat(card.style.left || '0') || 0;
        const y = parseFloat(card.style.top || '0') || 0;
        const w = card.offsetWidth || 396;
        const h = card.offsetHeight || 240;
        zoom = 1;
        panX = Math.round(vw / 2 - (x + w / 2));
        panY = Math.round(Math.max(24, vh / 2 - h / 2) - y);
        applyBoardTransform();
      }
    });
  }

  function exitFocusStack(): void {
    if (!focusedStackId) return;
    focusedStackId = null;
    if (savedBoardViewport) {
      panX = savedBoardViewport.panX;
      panY = savedBoardViewport.panY;
      zoom = savedBoardViewport.zoom;
      savedBoardViewport = null;
    }
    renderWorkspace();
  }

  function focusStackOnBoard(stackId: string, blockId?: string): void {
    selectedStackId = stackId;
    selectedStackIds.clear();
    selectedStackIds.add(stackId);
    const card = boardCardMap.get(stackId);
    if (!card || viewMode !== 'board') return;
    const x = parseFloat(card.style.left || '0') || 0;
    const y = parseFloat(card.style.top || '0') || 0;
    const w = card.offsetWidth || 396;
    const h = card.offsetHeight || 240;
    const vw = workspaceCol.clientWidth || 760;
    const vh = workspaceCol.clientHeight || 560;
    zoom = Math.max(zoom, 0.85);
    panX = Math.round(vw / 2 - (x + w / 2) * zoom);
    panY = Math.round(vh / 2 - (y + h / 2) * zoom);
    applyBoardTransform();
    workspaceCol.querySelectorAll('.puzzle-stack-container').forEach((c) => {
      c.classList.toggle('is-selected', (c as HTMLElement).dataset.stackId === stackId);
    });
    if (blockId) {
      highlightBlockId = blockId;
    }
  }

  function autoLayoutBoard(): void {
    const visibleStacks = [...boardStackMap.values()];
    if (visibleStacks.length === 0) return;

    const edges = collectBoardEdges(visibleStacks).filter((e) => e.kind === 'parent' || e.kind === 'call');
    const incoming = new Map<string, string[]>();
    for (const e of edges) {
      const arr = incoming.get(e.toId) ?? [];
      arr.push(e.fromId);
      incoming.set(e.toId, arr);
    }

    const depthCache = new Map<string, number>();
    const getDepth = (id: string, visiting = new Set<string>()): number => {
      if (depthCache.has(id)) return depthCache.get(id)!;
      if (visiting.has(id)) return 0;
      visiting.add(id);
      let maxPrev = -1;
      for (const src of incoming.get(id) ?? []) {
        maxPrev = Math.max(maxPrev, getDepth(src, visiting));
      }
      const d = Math.min(5, maxPrev + 1);
      depthCache.set(id, d);
      return d;
    };
    for (const s of visibleStacks) getDepth(s.id);

    const groupsOrder: (string | undefined)[] = [
      ...activeGroupsSnapshot.map((g) => g.id),
      undefined,
    ];
    const seenGroup = new Set<string>();
    const positions: Record<string, { x: number; y: number }> = {};
    let groupTopY = 64;

    for (const gid of groupsOrder) {
      const gk = gid ?? '__ungrouped__';
      if (seenGroup.has(gk)) continue;
      seenGroup.add(gk);

      const members = visibleStacks.filter((s) => (gid ? s.groupId === gid : !s.groupId || !activeGroupsSnapshot.some((g) => g.id === s.groupId)));
      if (members.length === 0) continue;

      const byDepth = new Map<number, LogicStack[]>();
      for (const m of members) {
        const d = depthCache.get(m.id) ?? 0;
        const arr = byDepth.get(d) ?? [];
        arr.push(m);
        byDepth.set(d, arr);
      }

      let maxGroupBottom = groupTopY;
      const depths = [...byDepth.keys()].sort((a, b) => a - b);
      depths.forEach((d, colIdx) => {
        let curY = groupTopY;
        const x = snapCoord(64 + colIdx * 464);
        for (const m of byDepth.get(d) ?? []) {
          positions[m.id] = { x, y: snapCoord(curY) };
          const measuredH = boardCardMap.get(m.id)?.offsetHeight || (190 + m.blocks.length * 52);
          curY += measuredH + 48;
          maxGroupBottom = Math.max(maxGroupBottom, curY);
        }
      });

      groupTopY = snapCoord(maxGroupBottom + 72);
    }

    store.setLogicStackPositionsBatch(positions);
    onNotify('Arranged stacks across spatial board');
    window.requestAnimationFrame(() => fitBoardToStacks());
  }

  function attachFreeStackDrag(
    handle: HTMLElement,
    _card: HTMLElement,
    stackId: string
  ): void {
    handle.addEventListener('pointerdown', (startEv) => {
      if (startEv.button !== 0 || viewMode !== 'board') return;
      const hit = startEv.target as HTMLElement | null;
      if (hit?.closest('button, input, select, textarea, .k-dropdown, .k-dropdown-menu, .puzzle-chip')) return;
      startEv.stopPropagation();

      if (!selectedStackIds.has(stackId)) {
        if (!startEv.shiftKey) selectedStackIds.clear();
        selectedStackIds.add(stackId);
      }
      selectedStackId = stackId;
      workspaceCol.querySelectorAll('.puzzle-stack-container').forEach((c) => {
        const sid = (c as HTMLElement).dataset.stackId ?? '';
        c.classList.toggle('is-selected', selectedStackIds.has(sid));
      });

      const movingIds = selectedStackIds.size > 1 ? [...selectedStackIds] : [stackId];
      const starts = new Map<string, { el: HTMLElement; x: number; y: number }>();
      for (const id of movingIds) {
        const c = boardCardMap.get(id);
        if (!c) continue;
        starts.set(id, {
          el: c,
          x: parseFloat(c.style.left || '0') || 0,
          y: parseFloat(c.style.top || '0') || 0,
        });
      }

      const sx = startEv.clientX;
      const sy = startEv.clientY;
      let moved = false;

      const onMove = (mv: PointerEvent) => {
        const dist = Math.hypot(mv.clientX - sx, mv.clientY - sy);
        if (!moved && dist < 4) return;
        if (!moved) {
          moved = true;
          for (const item of starts.values()) item.el.classList.add('is-moving-node');
        }
        const dxWorld = (mv.clientX - sx) / zoom;
        const dyWorld = (mv.clientY - sy) / zoom;
        for (const item of starts.values()) {
          item.el.style.left = `${snapCoord(item.x + dxWorld)}px`;
          item.el.style.top = `${snapCoord(item.y + dyWorld)}px`;
        }
        updateBoardWiresAndMinimap();
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        for (const item of starts.values()) item.el.classList.remove('is-moving-node');
        if (!moved) return;

        const batch: Record<string, { x: number; y: number }> = {};
        let changed = false;
        for (const [id, item] of starts) {
          const fx = parseFloat(item.el.style.left || '0') || 0;
          const fy = parseFloat(item.el.style.top || '0') || 0;
          if (fx !== item.x || fy !== item.y) changed = true;
          batch[id] = { x: fx, y: fy };
        }
        if (changed) {
          if (starts.size === 1) {
            const only = Object.entries(batch)[0];
            store.setLogicStackPosition(only[0], only[1].x, only[1].y);
          } else {
            store.setLogicStackPositionsBatch(batch);
          }
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  function attachGroupFrameDrag(handle: HTMLElement, grpId: string): void {
    handle.addEventListener('pointerdown', (startEv) => {
      if (startEv.button !== 0 || viewMode !== 'board') return;
      const hit = startEv.target as HTMLElement | null;
      if (hit?.closest('button, input, select')) return;
      startEv.stopPropagation();

      const members = [...boardStackMap.values()].filter((s) => s.groupId === grpId);
      const starts = new Map<string, { el: HTMLElement; x: number; y: number }>();
      for (const m of members) {
        const c = boardCardMap.get(m.id);
        if (!c) continue;
        starts.set(m.id, {
          el: c,
          x: parseFloat(c.style.left || '0') || 0,
          y: parseFloat(c.style.top || '0') || 0,
        });
      }
      if (starts.size === 0) return;

      const sx = startEv.clientX;
      const sy = startEv.clientY;
      let moved = false;

      const onMove = (mv: PointerEvent) => {
        if (!moved && Math.hypot(mv.clientX - sx, mv.clientY - sy) < 4) return;
        moved = true;
        const dxWorld = (mv.clientX - sx) / zoom;
        const dyWorld = (mv.clientY - sy) / zoom;
        for (const item of starts.values()) {
          item.el.style.left = `${snapCoord(item.x + dxWorld)}px`;
          item.el.style.top = `${snapCoord(item.y + dyWorld)}px`;
        }
        updateBoardWiresAndMinimap();
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (!moved) return;
        const batch: Record<string, { x: number; y: number }> = {};
        for (const [id, item] of starts) {
          batch[id] = {
            x: parseFloat(item.el.style.left || '0') || 0,
            y: parseFloat(item.el.style.top || '0') || 0,
          };
        }
        store.setLogicStackPositionsBatch(batch);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  function attachWirePortDrag(outPort: HTMLElement, sourceStackId: string): void {
    outPort.addEventListener('pointerdown', (startEv) => {
      if (startEv.button !== 0 || viewMode !== 'board') return;
      startEv.stopPropagation();

      const card = boardCardMap.get(sourceStackId);
      if (!card || !boardWiresSvg) return;
      const startX = (parseFloat(card.style.left || '0') || 0) + (card.offsetWidth || 396);
      const startY = (parseFloat(card.style.top || '0') || 0) + 62;

      wirePreviewPath = document.createElementNS(SVG_NS, 'path');
      wirePreviewPath.setAttribute('fill', 'none');
      wirePreviewPath.setAttribute('stroke', '#3b82f6');
      wirePreviewPath.setAttribute('stroke-width', '2.5');
      wirePreviewPath.setAttribute('stroke-dasharray', '5 3');
      boardWiresSvg.appendChild(wirePreviewPath);

      let hoveredTargetId: string | null = null;

      const onMove = (mv: PointerEvent) => {
        const vpRect = workspaceCol.getBoundingClientRect();
        const endX = (mv.clientX - vpRect.left - panX) / zoom;
        const endY = (mv.clientY - vpRect.top - panY) / zoom;
        wirePreviewPath?.setAttribute('d', makeWirePathD(startX, startY, endX, endY));

        workspaceCol.querySelectorAll('.logic-board-port.is-port-target').forEach((p) => p.classList.remove('is-port-target'));
        const hitEl = document.elementFromPoint(mv.clientX, mv.clientY) as HTMLElement | null;
        const targetCard = hitEl?.closest<HTMLElement>('.puzzle-stack-container.is-board-node[data-stack-id]');
        hoveredTargetId =
          targetCard?.dataset.stackId && targetCard.dataset.stackId !== sourceStackId
            ? targetCard.dataset.stackId
            : null;
        if (hoveredTargetId) {
          targetCard?.querySelector('.logic-board-port.is-in')?.classList.add('is-port-target');
        }
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        workspaceCol.querySelectorAll('.logic-board-port.is-port-target').forEach((p) => p.classList.remove('is-port-target'));
        wirePreviewPath?.remove();
        wirePreviewPath = null;

        if (!hoveredTargetId) return;
        const allStacks = store.getState().project.logicStacks ?? [];
        if (wouldCreateParentCycle(sourceStackId, hoveredTargetId, allStacks)) {
          onNotify('Cannot create a circular stack connection');
          return;
        }
        store.updateLogicStackMeta(hoveredTargetId, { parentStackId: sourceStackId });
        onNotify('Connected stacks on board');
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  function renderStackCard(
    stack: LogicStack,
    groups: LogicGroup[],
    allStacks: LogicStack[],
    targets: CustomSelectOption[],
    diagsByBlock: Map<string, StudioDiagnostic[]>,
    options?: { isBoardNode?: boolean; fallbackIdx?: number }
  ): HTMLElement {
    const isBoardNode = Boolean(options?.isBoardNode);
    const grp = stack.groupId ? groups.find((g) => g.id === stack.groupId) : undefined;
    const accentColor = stack.color ?? grp?.color ?? '#2563eb';
    const isDisabled = stack.enabled === false;
    const isSelected = stack.id === selectedStackId || selectedStackIds.has(stack.id);

    const stackCard = document.createElement('div');
    stackCard.className =
      'puzzle-stack-container' +
      (isBoardNode ? ' is-board-node' : '') +
      (isSelected ? ' is-selected' : '') +
      (isDisabled ? ' is-stack-disabled' : '');
    stackCard.dataset.stackId = stack.id;

    if (isBoardNode) {
      const idx = options?.fallbackIdx ?? 0;
      const bx = stack.boardX ?? 64 + (idx % 3) * 448;
      const by = stack.boardY ?? 64 + Math.floor(idx / 3) * 320;
      stackCard.style.left = `${Math.round(bx)}px`;
      stackCard.style.top = `${Math.round(by)}px`;

      const inPort = document.createElement('button');
      inPort.type = 'button';
      inPort.className = 'logic-board-port is-in' + (stack.parentStackId ? ' is-connected' : '');
      inPort.title = stack.parentStackId
        ? 'Connected child input (click to unlink parent)'
        : 'Drop a wire here to link under parent stack';
      inPort.addEventListener('pointerdown', (e) => e.stopPropagation());
      inPort.addEventListener('click', (e) => {
        e.stopPropagation();
        if (stack.parentStackId) {
          store.updateLogicStackMeta(stack.id, { parentStackId: undefined });
          onNotify('Unlinked stack parent');
        }
      });

      const outPort = document.createElement('button');
      outPort.type = 'button';
      outPort.className = 'logic-board-port is-out';
      outPort.title = 'Drag to connect as parent of another stack';
      attachWirePortDrag(outPort, stack.id);

      stackCard.append(inPort, outPort);
    }

    // Select stack in place without re-rendering so dropdown triggers never lose DOM focus/open state
    stackCard.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, input, select, .k-dropdown, .k-dropdown-menu, .puzzle-chip')) return;
      if (e.shiftKey && isBoardNode) {
        if (selectedStackIds.has(stack.id)) selectedStackIds.delete(stack.id);
        else selectedStackIds.add(stack.id);
      } else {
        selectedStackIds.clear();
        selectedStackIds.add(stack.id);
      }
      selectedStackId = stack.id;
      workspaceCol.querySelectorAll('.puzzle-stack-container').forEach((card) => {
        const sid = (card as HTMLElement).dataset.stackId ?? '';
        card.classList.toggle('is-selected', sid === selectedStackId || selectedStackIds.has(sid));
      });
    });

    // 2-Row Structured Stack Header: Primary row + 3-column metadata strip
    const evSpec = getLogicSpec(stack.event.kind);
    const isCollapsed = collapsedStackIds.has(stack.id);
    const metaBar = document.createElement('div');
    metaBar.className = 'logic-stack-meta-bar';
    if (isBoardNode) {
      attachFreeStackDrag(metaBar, stackCard, stack.id);
    }

    const primaryRow = document.createElement('div');
    primaryRow.className = 'logic-stack-head-primary';

    const collapseBtn = document.createElement('button');
    collapseBtn.type = 'button';
    collapseBtn.className = 'layer-chevron-btn';
    collapseBtn.title = isCollapsed ? 'Expand stack' : 'Collapse stack';
    collapseBtn.ariaLabel = collapseBtn.title;
    collapseBtn.appendChild(createIcon(isCollapsed ? 'chevron-right' : 'chevron-down', 12));
    collapseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (collapsedStackIds.has(stack.id)) collapsedStackIds.delete(stack.id);
      else collapsedStackIds.add(stack.id);
      renderWorkspace();
    });

    const colorBtn = document.createElement('button');
    colorBtn.type = 'button';
    colorBtn.className = 'logic-stack-color-btn';
    colorBtn.style.background = accentColor;
    colorBtn.title = 'Cycle stack color in workspace & app.js';
    colorBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = LOGIC_GROUP_COLORS.findIndex((c) => c.hex.toLowerCase() === accentColor.toLowerCase());
      const nextColor = LOGIC_GROUP_COLORS[(idx + 1) % LOGIC_GROUP_COLORS.length].hex;
      store.updateLogicStackMeta(stack.id, { color: nextColor });
    });

    const nameIn = document.createElement('input');
    nameIn.type = 'text';
    nameIn.className = 'logic-stack-name-input';
    nameIn.value = stack.name;
    nameIn.ariaLabel = 'Stack name';
    nameIn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedStackId = stack.id;
      selectedStackIds.clear();
      selectedStackIds.add(stack.id);
      workspaceCol.querySelectorAll('.puzzle-stack-container.is-selected').forEach((el) => el.classList.remove('is-selected'));
      const ownCard = nameIn.closest('.puzzle-stack-container');
      if (ownCard) ownCard.classList.add('is-selected');
    });
    nameIn.addEventListener('change', () => {
      store.updateLogicStackMeta(stack.id, { name: nameIn.value });
    });

    const enableBtn = document.createElement('button');
    enableBtn.type = 'button';
    enableBtn.className = 'layers-tool-btn logic-stack-action' + (isDisabled ? ' is-paused' : ' is-active');
    enableBtn.textContent = isDisabled ? 'Paused' : 'Active';
    enableBtn.title = isDisabled ? 'Enable logic stack' : 'Pause logic stack';
    enableBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.updateLogicStackMeta(stack.id, { enabled: isDisabled });
    });

    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'layer-action-btn';
    dupBtn.style.display = 'inline-flex';
    dupBtn.title = 'Duplicate stack';
    dupBtn.appendChild(createIcon('copy', 12));
    dupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const copyId = store.duplicateLogicStack(stack.id);
      if (copyId) selectedStackId = copyId;
    });

    const delStackBtn = document.createElement('button');
    delStackBtn.type = 'button';
    delStackBtn.className = 'layer-action-btn danger';
    delStackBtn.style.display = 'inline-flex';
    delStackBtn.title = 'Remove stack';
    delStackBtn.appendChild(createIcon('trash', 12));
    delStackBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.removeLogicStack(stack.id);
    });

    const isFocused = focusedStackId === stack.id;
    const focusBtn = document.createElement('button');
    focusBtn.type = 'button';
    focusBtn.className = 'layers-tool-btn logic-focus-btn' + (isFocused ? ' active' : '');
    focusBtn.textContent = isFocused ? 'Exit Focus' : 'Focus';
    focusBtn.title = isFocused ? 'Return to full board (Esc)' : 'Focus and edit only this stack at 100%';
    focusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (focusedStackId === stack.id) exitFocusStack();
      else enterFocusStack(stack.id);
    });

    primaryRow.addEventListener('dblclick', (e) => {
      const hit = e.target as HTMLElement | null;
      if (hit?.closest('button, input, select')) return;
      e.stopPropagation();
      if (focusedStackId === stack.id) exitFocusStack();
      else enterFocusStack(stack.id);
    });

    primaryRow.append(collapseBtn, colorBtn, nameIn, focusBtn, enableBtn, dupBtn, delStackBtn);

    const metaRow = document.createElement('div');
    metaRow.className = 'logic-stack-head-meta';

    const catSel = createCustomSelect({
      value: stack.category ?? 'Custom',
      options: LOGIC_STACK_CATEGORIES.map((c) => ({ value: c, label: c })),
      compact: true,
      ariaLabel: 'Stack category',
      onChange: (val) => store.updateLogicStackMeta(stack.id, { category: val as LogicStackCategory }),
    });

    const grpSel = createCustomSelect({
      value: stack.groupId ?? '',
      placeholder: 'No group',
      options: [
        { value: '', label: 'Ungrouped' },
        ...groups.map((g) => ({ value: g.id, label: g.name, color: g.color })),
      ],
      compact: true,
      ariaLabel: 'Assign to group',
      onChange: (val) => store.updateLogicStackMeta(stack.id, { groupId: val || undefined }),
    });

    const parentOptions = allStacks
      .filter((s) => s.id !== stack.id)
      .map((s) => ({ value: s.id, label: `Child of ${s.name}` }));
    const parentSel = createCustomSelect({
      value: stack.parentStackId ?? '',
      placeholder: 'Root stack',
      options: [{ value: '', label: 'Root stack' }, ...parentOptions],
      compact: true,
      ariaLabel: 'Parent stack',
      onChange: (val) => store.updateLogicStackMeta(stack.id, { parentStackId: val || undefined }),
    });

    metaRow.append(catSel, grpSel, parentSel);
    metaBar.append(primaryRow, metaRow);
    stackCard.appendChild(metaBar);

    if (isCollapsed) {
      const summaryRow = document.createElement('div');
      summaryRow.className = 'logic-stack-collapsed-bar';
      summaryRow.textContent = `${evSpec?.label ?? stack.event.kind} (${stack.blocks.length} block${stack.blocks.length === 1 ? '' : 's'})`;
      summaryRow.addEventListener('click', () => {
        collapsedStackIds.delete(stack.id);
        renderWorkspace();
      });
      stackCard.appendChild(summaryRow);
      return stackCard;
    }

    const evDiags = diagsByBlock.get(stack.event.id) ?? [];
    const hat = document.createElement('div');
    hat.className =
      'puzzle-block puzzle-hat puzzle-cat-event' +
      (evDiags.some((d) => d.severity === 'error') ? ' has-logic-error' : '') +
      (highlightBlockId === stack.event.id ? ' is-diag-highlight' : '');
    hat.dataset.blockId = stack.event.id;
    hat.dataset.stackId = stack.id;
    hat.appendChild(createVectorHatDomeSvg());

    const hatHead = document.createElement('div');
    hatHead.className = 'puzzle-head';
    const hatIcon = createIcon('flash', 13);
    const hatTitle = document.createElement('span');
    hatTitle.className = 'puzzle-label';
    hatTitle.textContent = evSpec?.label ?? stack.event.kind;
    hatHead.append(hatIcon, hatTitle);

    for (const field of evSpec?.fields ?? []) {
      hatHead.appendChild(
        buildFieldControl(
          field,
          stack.event.params[field.key] ?? '',
          targets,
          evDiags.length > 0,
          (val) => store.updateLogicStackEvent(stack.id, { [field.key]: val })
        )
      );
    }

    if (evDiags.length > 0) {
      const errBadge = document.createElement('span');
      errBadge.className = 'puzzle-error-badge is-error';
      errBadge.textContent = '!';
      errBadge.title = evDiags.map((d) => `${d.title}: ${d.message}`).join('\n');
      hatHead.appendChild(errBadge);
    }

    hat.appendChild(hatHead);
    hat.appendChild(createVectorInterlockTabSvg());
    attachLogicPointerDrag(
      hat,
      { kind: 'move-stack', stackId: stack.id, label: stack.name || evSpec?.label || stack.id },
      stack.name || evSpec?.label || stack.id
    );
    stackCard.appendChild(hat);

    const chain = document.createElement('div');
    chain.className = 'puzzle-chain';
    if (stack.blocks.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'puzzle-empty-hint';
      hint.textContent = 'Drag or click blocks from the left palette to snap below this trigger';
      chain.appendChild(hint);
    } else {
      stack.blocks.forEach((blk, idx) => {
        chain.appendChild(renderBlockPiece(stack, blk, idx, undefined, targets, diagsByBlock));
      });
    }
    stackCard.appendChild(chain);

    const childStacks = !isBoardNode ? allStacks.filter((s) => s.parentStackId === stack.id) : [];
    if (childStacks.length > 0) {
      const childWrap = document.createElement('div');
      childWrap.className = 'logic-child-stacks';
      for (const ch of childStacks) {
        childWrap.appendChild(renderStackCard(ch, groups, allStacks, targets, diagsByBlock));
      }
      stackCard.appendChild(childWrap);
    }

    return stackCard;
  }

  function renderWorkspaceToolbar(filteredStacks: LogicStack[], groups: LogicGroup[]): void {
    workspaceToolbar.replaceChildren();
    const leftInfo = document.createElement('div');
    leftInfo.className = 'logic-ws-toolbar-info';
    const activeGrp =
      activeGroupFilter !== 'all' ? groups.find((g) => g.id === activeGroupFilter) : undefined;
    const focusedStack = focusedStackId ? filteredStacks.find((s) => s.id === focusedStackId) : undefined;
    const scopeTitle = document.createElement('strong');
    scopeTitle.textContent = focusedStack
      ? `Focused: ${focusedStack.name}`
      : activeGrp
        ? activeGrp.name
        : 'All Logic Stacks';
    const countSpan = document.createElement('span');
    countSpan.className = 'logic-ws-toolbar-count';
    countSpan.textContent = `${filteredStacks.length} stack${filteredStacks.length === 1 ? '' : 's'}`;

    const modeSeg = document.createElement('div');
    modeSeg.className = 'logic-board-seg';
    const makeModeBtn = (mode: 'board' | 'list', text: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'logic-board-seg-btn' + (viewMode === mode ? ' active' : '');
      b.textContent = text;
      b.addEventListener('click', () => {
        if (viewMode === mode) return;
        viewMode = mode;
        renderWorkspace();
      });
      return b;
    };
    modeSeg.append(makeModeBtn('board', 'Board'), makeModeBtn('list', 'List'));

    leftInfo.append(scopeTitle, countSpan, modeSeg);

    if (focusedStackId) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'layers-tool-btn active';
      backBtn.textContent = 'Back to All Stacks';
      backBtn.title = 'Exit single-stack focus mode (Esc)';
      backBtn.addEventListener('click', () => exitFocusStack());
      leftInfo.appendChild(backBtn);
    }

    const rightActs = document.createElement('div');
    rightActs.className = 'logic-ws-toolbar-actions';

    if (viewMode === 'board') {
      const toolSeg = document.createElement('div');
      toolSeg.className = 'logic-board-seg';
      const makeToolBtn = (tool: 'select' | 'hand', text: string, shortcut: string) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'logic-board-seg-btn' + (boardTool === tool ? ' active' : '');
        b.textContent = text;
        b.title = `${text} tool (${shortcut})`;
        b.addEventListener('click', () => {
          boardTool = tool;
          workspaceCol.classList.toggle('is-hand-mode', boardTool === 'hand' || spacePanning);
          renderWorkspaceToolbar(filteredStacks, groups);
        });
        return b;
      };
      toolSeg.append(makeToolBtn('select', 'Select', 'V'), makeToolBtn('hand', 'Hand', 'H'));
      rightActs.appendChild(toolSeg);

      const layoutBtn = document.createElement('button');
      layoutBtn.type = 'button';
      layoutBtn.className = 'layers-tool-btn';
      layoutBtn.textContent = 'Auto Layout';
      layoutBtn.title = 'Arrange connected stacks into columns by group and flow';
      layoutBtn.addEventListener('click', () => autoLayoutBoard());

      const fitBtn = document.createElement('button');
      fitBtn.type = 'button';
      fitBtn.className = 'layers-tool-btn';
      fitBtn.textContent = 'Fit All';
      fitBtn.title = 'Fit all logic stacks into view (0)';
      fitBtn.addEventListener('click', () => fitBoardToStacks());

      const zoomOutBtn = document.createElement('button');
      zoomOutBtn.type = 'button';
      zoomOutBtn.className = 'layers-tool-btn';
      zoomOutBtn.textContent = '-';
      zoomOutBtn.title = 'Zoom out';
      zoomOutBtn.addEventListener('click', () => {
        zoom = Math.max(0.25, Math.round((zoom - 0.12) * 100) / 100);
        applyBoardTransform();
      });

      zoomReadoutBtn = document.createElement('button');
      zoomReadoutBtn.type = 'button';
      zoomReadoutBtn.className = 'layers-tool-btn logic-zoom-readout';
      zoomReadoutBtn.textContent = `${Math.round(zoom * 100)}%`;
      zoomReadoutBtn.title = 'Reset zoom to 100%';
      zoomReadoutBtn.addEventListener('click', () => {
        zoom = 1;
        applyBoardTransform();
      });

      const zoomInBtn = document.createElement('button');
      zoomInBtn.type = 'button';
      zoomInBtn.className = 'layers-tool-btn';
      zoomInBtn.textContent = '+';
      zoomInBtn.title = 'Zoom in';
      zoomInBtn.addEventListener('click', () => {
        zoom = Math.min(1.75, Math.round((zoom + 0.12) * 100) / 100);
        applyBoardTransform();
      });

      const gridBtn = document.createElement('button');
      gridBtn.type = 'button';
      gridBtn.className = 'layers-tool-btn' + (snapToGrid ? ' active' : '');
      gridBtn.textContent = 'Grid';
      gridBtn.title = 'Toggle 16px spatial grid snap';
      gridBtn.addEventListener('click', () => {
        snapToGrid = !snapToGrid;
        renderWorkspaceToolbar(filteredStacks, groups);
      });

      const wiresBtn = document.createElement('button');
      wiresBtn.type = 'button';
      wiresBtn.className = 'layers-tool-btn' + (showWires ? ' active' : '');
      wiresBtn.textContent = 'Wires';
      wiresBtn.title = 'Toggle connection wires between stacks';
      wiresBtn.addEventListener('click', () => {
        showWires = !showWires;
        updateBoardWiresAndMinimap();
        renderWorkspaceToolbar(filteredStacks, groups);
      });

      rightActs.append(layoutBtn, fitBtn, zoomOutBtn, zoomReadoutBtn, zoomInBtn, gridBtn, wiresBtn);
    }

    if (filteredStacks.length > 0) {
      const allCollapsed = filteredStacks.every((s) => collapsedStackIds.has(s.id));
      const collapseAllBtn = document.createElement('button');
      collapseAllBtn.type = 'button';
      collapseAllBtn.className = 'layers-tool-btn';
      collapseAllBtn.textContent = allCollapsed ? 'Expand All' : 'Collapse All';
      collapseAllBtn.addEventListener('click', () => {
        if (allCollapsed) {
          for (const s of filteredStacks) collapsedStackIds.delete(s.id);
        } else {
          for (const s of filteredStacks) collapsedStackIds.add(s.id);
        }
        renderWorkspace();
      });
      rightActs.appendChild(collapseAllBtn);
    }

    const addTrigBtn = document.createElement('button');
    addTrigBtn.type = 'button';
    addTrigBtn.className = 'tb-btn tb-btn-primary';
    addTrigBtn.textContent = '+ New Trigger';
    addTrigBtn.addEventListener('click', () => {
      const grp = activeGroupFilter !== 'all' ? groups.find((g) => g.id === activeGroupFilter) : undefined;
      const vpW = workspaceCol.clientWidth || 720;
      const vpH = workspaceCol.clientHeight || 520;
      const centerPos =
        viewMode === 'board'
          ? {
              boardX: snapCoord((vpW / 2 - panX) / zoom - 190 + (filteredStacks.length % 3) * 28),
              boardY: snapCoord((vpH / 2 - panY) / zoom - 120 + (filteredStacks.length % 3) * 24),
            }
          : {};
      const id = addStackWithLimitCheck(
        `Trigger ${filteredStacks.length + 1}`,
        'event-load',
        {},
        grp
          ? { groupId: grp.id, category: grp.category, color: grp.color, ...centerPos }
          : { category: 'Custom', ...centerPos }
      );
      if (id) {
        selectedStackId = id;
        selectedStackIds.clear();
        selectedStackIds.add(id);
      }
    });
    rightActs.appendChild(addTrigBtn);

    workspaceToolbar.append(leftInfo, rightActs);
  }

  function renderWorkspace(): void {
    const st = store.getState();
    const stacks = st.project.logicStacks ?? [];
    const groups = st.project.logicGroups ?? [];
    activeGroupsSnapshot = groups;
    const diags = validateProject(st.project).filter((d) => d.scope === 'logic');
    const diagsByBlock = new Map<string, StudioDiagnostic[]>();
    for (const d of diags) {
      if (!d.blockId) continue;
      const arr = diagsByBlock.get(d.blockId) ?? [];
      arr.push(d);
      diagsByBlock.set(d.blockId, arr);
    }

    const targets: CustomSelectOption[] = [];
    for (const p of st.project.pages) {
      collectPageTargets(p.root, p.name, targets);
    }

    workspaceCol.replaceChildren();
    boardCardMap.clear();
    boardStackMap.clear();
    boardWorldEl = null;
    boardFramesEl = null;
    boardWiresSvg = null;
    boardMarqueeEl = null;

    const baseStacks =
      activeGroupFilter === 'all'
        ? stacks
        : stacks.filter((s) => s.groupId === activeGroupFilter);

    if (focusedStackId && !baseStacks.some((s) => s.id === focusedStackId)) {
      focusedStackId = null;
    }

    const filteredStacks = focusedStackId
      ? baseStacks.filter((s) => s.id === focusedStackId)
      : baseStacks;

    workspaceCol.classList.toggle('logic-board-viewport', viewMode === 'board');
    workspaceCol.classList.toggle('is-focused-stack', viewMode === 'board' && Boolean(focusedStackId));
    workspaceCol.classList.toggle('is-hand-mode', viewMode === 'board' && (boardTool === 'hand' || spacePanning));
    boardMinimapEl.hidden = viewMode !== 'board' || filteredStacks.length === 0 || Boolean(focusedStackId);

    renderWorkspaceToolbar(filteredStacks, groups);

    if (viewMode === 'board') {
      const world = document.createElement('div');
      world.className = 'logic-board-world';
      const framesLayer = document.createElement('div');
      framesLayer.className = 'logic-board-frames';
      const wiresSvg = document.createElementNS(SVG_NS, 'svg');
      wiresSvg.classList.add('logic-board-wires');
      wiresSvg.setAttribute('aria-hidden', 'true');
      const nodesLayer = document.createElement('div');
      nodesLayer.className = 'logic-board-nodes';

      const visibleGroups = focusedStackId
        ? []
        : activeGroupFilter === 'all'
          ? groups
          : groups.filter((g) => g.id === activeGroupFilter);

      for (const grp of visibleGroups) {
        const members = filteredStacks.filter((s) => s.groupId === grp.id);
        if (members.length === 0) continue;

        const frame = document.createElement('div');
        frame.className = 'logic-board-group-frame';
        frame.dataset.groupId = grp.id;
        frame.style.borderColor = `${grp.color}66`;
        frame.style.background = `${grp.color}12`;

        const fHead = document.createElement('div');
        fHead.className = 'logic-board-group-frame-head';
        const dot = document.createElement('span');
        dot.className = 'rail-swatch';
        dot.style.background = grp.color;
        const fTitle = document.createElement('span');
        fTitle.className = 'logic-group-panel-title';
        fTitle.textContent = grp.name;
        const catPill = document.createElement('span');
        catPill.className = 'logic-group-cat-pill';
        catPill.textContent = grp.category;
        const addGrpBtn = document.createElement('button');
        addGrpBtn.type = 'button';
        addGrpBtn.className = 'layers-tool-btn';
        addGrpBtn.textContent = '+ Stack';
        addGrpBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const fLeft = parseFloat(frame.style.left || '64') || 64;
          const fTop = parseFloat(frame.style.top || '64') || 64;
          const fW = parseFloat(frame.style.width || '420') || 420;
          const id = addStackWithLimitCheck(`${grp.name} Trigger`, 'event-load', {}, {
            groupId: grp.id,
            category: grp.category,
            color: grp.color,
            boardX: snapCoord(fLeft + fW + 40),
            boardY: snapCoord(fTop + 48),
          });
          if (id) selectedStackId = id;
        });
        fHead.append(dot, fTitle, catPill, addGrpBtn);
        attachGroupFrameDrag(fHead, grp.id);
        frame.appendChild(fHead);
        framesLayer.appendChild(frame);
      }

      filteredStacks.forEach((stk, idx) => {
        const card = renderStackCard(stk, groups, stacks, targets, diagsByBlock, {
          isBoardNode: true,
          fallbackIdx: idx,
        });
        boardCardMap.set(stk.id, card);
        boardStackMap.set(stk.id, stk);
        nodesLayer.appendChild(card);
      });

      const marquee = document.createElement('div');
      marquee.className = 'logic-board-marquee';
      marquee.hidden = true;

      world.append(framesLayer, wiresSvg, nodesLayer);
      workspaceCol.append(world, marquee);

      boardWorldEl = world;
      boardFramesEl = framesLayer;
      boardWiresSvg = wiresSvg;
      boardMarqueeEl = marquee;

      if (filteredStacks.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'canvas-empty logic-board-empty';
        empty.textContent =
          'Drag any Event Hat block onto this spatial board or click + New Trigger to start wiring flows.';
        workspaceCol.appendChild(empty);
      }

      applyBoardTransform();
      window.requestAnimationFrame(() => updateBoardWiresAndMinimap());
      return;
    }

    if (filteredStacks.length === 0 && groups.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'canvas-empty';
      empty.textContent =
        'Drag or click an Event Hat block (or click Load Demo Stack) to assemble interlocking logic.';
      workspaceCol.appendChild(empty);
      return;
    }

    const renderGroupPanel = (grp: LogicGroup, depth: number): HTMLElement => {
      const panel = document.createElement('div');
      panel.className = 'logic-group-panel';
      if (depth > 0) panel.style.marginLeft = '14px';

      const grpHead = document.createElement('div');
      grpHead.className = 'logic-group-panel-head';

      const chev = document.createElement('button');
      chev.type = 'button';
      chev.className = 'layer-chevron-btn';
      chev.appendChild(createIcon(grp.collapsed ? 'chevron-right' : 'chevron-down', 12));
      chev.addEventListener('click', () =>
        store.updateLogicGroup(grp.id, { collapsed: !grp.collapsed })
      );

      const dot = document.createElement('span');
      dot.className = 'rail-swatch';
      dot.style.background = grp.color;

      const title = document.createElement('span');
      title.className = 'logic-group-panel-title';
      title.textContent = grp.name;

      const catTag = document.createElement('span');
      catTag.className = 'logic-group-cat-pill';
      catTag.textContent = grp.category;

      const addInGrpBtn = document.createElement('button');
      addInGrpBtn.type = 'button';
      addInGrpBtn.className = 'layers-tool-btn';
      addInGrpBtn.style.flex = '0 0 auto';
      addInGrpBtn.textContent = '+ Stack';
      addInGrpBtn.addEventListener('click', () => {
        const id = addStackWithLimitCheck(`${grp.name} Trigger`, 'event-load', {}, {
          groupId: grp.id,
          category: grp.category,
          color: grp.color,
        });
        if (id) selectedStackId = id;
      });

      const delGrp = document.createElement('button');
      delGrp.type = 'button';
      delGrp.className = 'layer-action-btn danger';
      delGrp.style.display = 'inline-flex';
      delGrp.title = 'Delete group (stacks remain ungrouped)';
      delGrp.appendChild(createIcon('trash', 12));
      delGrp.addEventListener('click', () => {
        if (activeGroupFilter === grp.id) activeGroupFilter = 'all';
        store.removeLogicGroup(grp.id);
      });

      grpHead.append(chev, dot, title, catTag, addInGrpBtn, delGrp);
      panel.appendChild(grpHead);

      if (!grp.collapsed) {
        const body = document.createElement('div');
        body.className = 'logic-group-panel-body';
        const members = stacks.filter((s) => s.groupId === grp.id && !s.parentStackId);
        for (const s of members) {
          body.appendChild(renderStackCard(s, groups, stacks, targets, diagsByBlock));
        }
        const subGroups = groups.filter((g) => g.parentGroupId === grp.id);
        for (const sg of subGroups) {
          body.appendChild(renderGroupPanel(sg, depth + 1));
        }
        if (members.length === 0 && subGroups.length === 0) {
          const emptyGrp = document.createElement('div');
          emptyGrp.className = 'puzzle-empty-hint';
          emptyGrp.textContent = 'No stacks assigned yet. Click + Stack or assign via a stack dropdown.';
          body.appendChild(emptyGrp);
        }
        panel.appendChild(body);
      }

      return panel;
    };

    if (activeGroupFilter === 'all') {
      const topGroups = groups.filter((g) => !g.parentGroupId);
      for (const grp of topGroups) {
        workspaceCol.appendChild(renderGroupPanel(grp, 0));
      }
      const ungrouped = stacks.filter((s) => (!s.groupId || !groups.some((g) => g.id === s.groupId)) && !s.parentStackId);
      for (const s of ungrouped) {
        workspaceCol.appendChild(renderStackCard(s, groups, stacks, targets, diagsByBlock));
      }
    } else {
      const targetGrp = groups.find((g) => g.id === activeGroupFilter);
      if (targetGrp) {
        workspaceCol.appendChild(renderGroupPanel(targetGrp, 0));
      } else {
        for (const s of filteredStacks) {
          workspaceCol.appendChild(renderStackCard(s, groups, stacks, targets, diagsByBlock));
        }
      }
    }
  }

  // Board Viewport Pan, Wheel Zoom, Marquee Selection & Minimap Navigation
  workspaceCol.addEventListener(
    'wheel',
    (e) => {
      if (viewMode !== 'board') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.k-dropdown-menu')) return;
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        const vpRect = workspaceCol.getBoundingClientRect();
        const cursorX = e.clientX - vpRect.left;
        const cursorY = e.clientY - vpRect.top;
        const clamped = Math.max(-90, Math.min(90, e.deltaY));
        const factor = Math.exp(-clamped * 0.0022);
        const nextZoom = Math.max(0.25, Math.min(1.8, Math.round(zoom * factor * 100) / 100));
        if (nextZoom !== zoom) {
          const worldX = (cursorX - panX) / zoom;
          const worldY = (cursorY - panY) / zoom;
          zoom = nextZoom;
          panX = cursorX - worldX * zoom;
          panY = cursorY - worldY * zoom;
          applyBoardTransform();
        }
      } else {
        const panScale = e.deltaMode === 1 ? 18 : 0.72;
        panX -= e.deltaX * panScale;
        panY -= e.deltaY * panScale;
        applyBoardTransform();
      }
    },
    { passive: false }
  );

  workspaceCol.addEventListener('pointerdown', (e) => {
    if (viewMode !== 'board') return;
    const hit = e.target as HTMLElement | null;
    if (
      hit?.closest(
        '.puzzle-stack-container, .logic-board-group-frame-head, .logic-board-wire-pill, button, input, select, textarea, .k-dropdown, .k-dropdown-menu'
      )
    ) {
      return;
    }

    const usePan = boardTool === 'hand' || spacePanning || e.button === 1 || (e.button === 0 && e.altKey);
    if (usePan) {
      e.preventDefault();
      workspaceCol.classList.add('is-panning');
      const startX = e.clientX;
      const startY = e.clientY;
      const basePanX = panX;
      const basePanY = panY;

      const onMove = (mv: PointerEvent) => {
        panX = basePanX + (mv.clientX - startX);
        panY = basePanY + (mv.clientY - startY);
        applyBoardTransform();
      };
      const onUp = () => {
        workspaceCol.classList.remove('is-panning');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      return;
    }

    if (e.button !== 0 || !boardMarqueeEl) return;
    const vpRect = workspaceCol.getBoundingClientRect();
    const sx = e.clientX - vpRect.left;
    const sy = e.clientY - vpRect.top;
    if (!e.shiftKey) {
      selectedStackIds.clear();
      workspaceCol.querySelectorAll('.puzzle-stack-container.is-selected').forEach((c) => c.classList.remove('is-selected'));
    }

    const onMove = (mv: PointerEvent) => {
      if (!boardMarqueeEl) return;
      const cx = mv.clientX - vpRect.left;
      const cy = mv.clientY - vpRect.top;
      const left = Math.min(sx, cx);
      const top = Math.min(sy, cy);
      const w = Math.abs(cx - sx);
      const h = Math.abs(cy - sy);
      if (w < 6 && h < 6) return;

      boardMarqueeEl.hidden = false;
      boardMarqueeEl.style.left = `${Math.round(left)}px`;
      boardMarqueeEl.style.top = `${Math.round(top)}px`;
      boardMarqueeEl.style.width = `${Math.round(w)}px`;
      boardMarqueeEl.style.height = `${Math.round(h)}px`;

      const wx1 = (left - panX) / zoom;
      const wy1 = (top - panY) / zoom;
      const wx2 = (left + w - panX) / zoom;
      const wy2 = (top + h - panY) / zoom;

      selectedStackIds.clear();
      for (const [sid, card] of boardCardMap) {
        const cx1 = parseFloat(card.style.left || '0') || 0;
        const cy1 = parseFloat(card.style.top || '0') || 0;
        const cx2 = cx1 + (card.offsetWidth || 396);
        const cy2 = cy1 + (card.offsetHeight || 240);
        const intersects = !(cx2 < wx1 || cx1 > wx2 || cy2 < wy1 || cy1 > wy2);
        if (intersects) selectedStackIds.add(sid);
        card.classList.toggle('is-selected', intersects);
      }
      if (selectedStackIds.size > 0) {
        selectedStackId = [...selectedStackIds][0];
      }
    };

    const onUp = () => {
      if (boardMarqueeEl) boardMarqueeEl.hidden = true;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });

  boardMinimapEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || viewMode !== 'board') return;
    e.stopPropagation();

    const jumpToPointer = (ev: PointerEvent) => {
      const rect = boardMinimapEl.getBoundingClientRect();
      const mw = rect.width || 168;
      const mh = rect.height || 108;
      const scale = Math.min(mw / minimapWorldBounds.width, mh / minimapWorldBounds.height);
      const offsetX = (mw - minimapWorldBounds.width * scale) / 2;
      const offsetY = (mh - minimapWorldBounds.height * scale) / 2;
      const worldX = minimapWorldBounds.minX + (ev.clientX - rect.left - offsetX) / scale;
      const worldY = minimapWorldBounds.minY + (ev.clientY - rect.top - offsetY) / scale;
      const vw = workspaceCol.clientWidth || 720;
      const vh = workspaceCol.clientHeight || 540;
      panX = vw / 2 - worldX * zoom;
      panY = vh / 2 - worldY * zoom;
      applyBoardTransform();
    };

    jumpToPointer(e);
    const onMove = (mv: PointerEvent) => jumpToPointer(mv);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });

  function findBlockInTree(blocks: LogicBlock[], blockId: string): LogicBlock | null {
    for (const b of blocks) {
      if (b.id === blockId) return b;
      if (b.children) {
        const inner = findBlockInTree(b.children, blockId);
        if (inner) return inner;
      }
    }
    return null;
  }

  function renderRightPane(): void {
    const st = store.getState();
    const stacks = st.project.logicStacks ?? [];
    const groups = st.project.logicGroups ?? [];
    const diags = validateProject(st.project).filter((d) => d.scope === 'logic');
    const autoFixes = analyzeLogicFixes(st.project, st.activePageId);

    const errCount = diags.filter((d) => d.severity === 'error').length;
    const warnCount = diags.filter((d) => d.severity === 'warning').length;
    const totalDiagCount = diags.length;

    diagHeadBadge.textContent =
      totalDiagCount === 0
        ? '0 Issues'
        : `${errCount} Err, ${warnCount} Warn`;
    diagHeadBadge.classList.toggle('has-errors', errCount > 0);
    diagHeadBadge.classList.toggle('has-warnings', errCount === 0 && warnCount > 0);

    codeCol.replaceChildren();

    const activeSelStack = selectedBlockRef
      ? stacks.find((s) => s.id === selectedBlockRef?.stackId)
      : undefined;
    const activeSelBlock =
      activeSelStack && selectedBlockRef
        ? findBlockInTree(activeSelStack.blocks, selectedBlockRef.blockId)
        : null;

    const tabBar = document.createElement('div');
    tabBar.className = 'logic-right-tabs';
    const makeRightTab = (
      id: 'block' | 'code' | 'checker',
      labelText: string,
      badge?: { text: string; tone: 'accent' | 'error' | 'warn' | 'ok' }
    ) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'logic-right-tab' + (activeRightTab === id ? ' active' : '');
      const sp = document.createElement('span');
      sp.textContent = labelText;
      btn.appendChild(sp);
      if (badge) {
        const b = document.createElement('span');
        b.className = `logic-right-tab-badge is-${badge.tone}`;
        b.textContent = badge.text;
        btn.appendChild(b);
      }
      btn.addEventListener('click', () => {
        activeRightTab = id;
        renderRightPane();
      });
      return btn;
    };

    tabBar.append(
      makeRightTab(
        'block',
        'Block',
        activeSelBlock ? { text: '1', tone: 'accent' } : undefined
      ),
      makeRightTab('code', 'Output JS'),
      makeRightTab(
        'checker',
        'Checker',
        totalDiagCount > 0
          ? { text: String(totalDiagCount), tone: errCount > 0 ? 'error' : 'warn' }
          : undefined
      )
    );
    codeCol.appendChild(tabBar);

    const rightBody = document.createElement('div');
    rightBody.className = 'logic-right-body';
    codeCol.appendChild(rightBody);

    if (activeRightTab === 'block') {
      if (!activeSelStack || !activeSelBlock) {
        const empty = document.createElement('div');
        empty.className = 'logic-right-empty';
        empty.appendChild(createIcon('toggle-switch', 18));
        const ttl = document.createElement('strong');
        ttl.textContent = 'No Block Selected';
        const desc = document.createElement('p');
        desc.textContent =
          'Click any block in the workspace to configure delay, retries, guard expressions, error handling, or view its quick reference.';
        empty.append(ttl, desc);
        rightBody.appendChild(empty);
        return;
      }

      const selSpec = getLogicSpec(activeSelBlock.kind);
      const selCat = selSpec
        ? LOGIC_CATEGORIES.find((c) => c.id === selSpec.category)
        : undefined;
      const adv = activeSelBlock.advanced ?? {};

      const selHeader = document.createElement('div');
      selHeader.className = 'logic-inspector-head';
      const sw = document.createElement('span');
      sw.className = 'rail-swatch';
      sw.style.background = selCat?.color ?? '#2563eb';
      const infoWrap = document.createElement('div');
      infoWrap.className = 'logic-inspector-head-info';
      const blkName = document.createElement('strong');
      blkName.textContent = selSpec?.label ?? activeSelBlock.kind;
      const stkName = document.createElement('span');
      stkName.textContent = `${selSpec?.category ?? 'Block'} in "${activeSelStack.name}"`;
      infoWrap.append(blkName, stkName);
      const clearSelBtn = document.createElement('button');
      clearSelBtn.type = 'button';
      clearSelBtn.className = 'layers-tool-btn';
      clearSelBtn.style.flex = '0 0 auto';
      clearSelBtn.textContent = 'Done';
      clearSelBtn.addEventListener('click', () => {
        selectedBlockRef = null;
        renderWorkspace();
        renderRightPane();
      });
      selHeader.append(sw, infoWrap, clearSelBtn);
      rightBody.appendChild(selHeader);

      const advBody = document.createElement('div');
      advBody.className = 'logic-adv-panel-body';

      const patchAdv = (patch: Partial<LogicBlockAdvanced>) => {
        store.updateLogicBlockAdvanced(activeSelStack.id, activeSelBlock.id, patch);
      };

      const switchRow = (lblText: string, checked: boolean, onSet: (v: boolean) => void) => {
        const row = document.createElement('label');
        row.className = 'logic-adv-switch-row';
        const sp = document.createElement('span');
        sp.textContent = lblText;
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'k-switch';
        chk.checked = checked;
        chk.addEventListener('change', () => onSet(chk.checked));
        row.append(sp, chk);
        return row;
      };

      const fieldRow = (
        lblText: string,
        val: string,
        placeholder: string,
        type: 'text' | 'number',
        onSet: (v: string) => void
      ) => {
        const wrap = document.createElement('div');
        wrap.className = 'logic-adv-field';
        const l = document.createElement('label');
        l.textContent = lblText;
        const inp = document.createElement('input');
        inp.type = type;
        inp.className = 'mini-input';
        inp.placeholder = placeholder;
        inp.value = val;
        inp.addEventListener('change', () => onSet(inp.value));
        wrap.append(l, inp);
        return wrap;
      };

      const togglesSec = document.createElement('div');
      togglesSec.className = 'logic-inspector-section';
      const togglesLbl = document.createElement('div');
      togglesLbl.className = 'section-label';
      togglesLbl.textContent = 'Execution';
      togglesSec.append(
        togglesLbl,
        switchRow('Bypass block', Boolean(adv.disabled), (v) => patchAdv({ disabled: v })),
        switchRow('Run once per visit', Boolean(adv.runOnce), (v) => patchAdv({ runOnce: v })),
        switchRow('Async execution wrapper', Boolean(adv.asyncMode), (v) => patchAdv({ asyncMode: v }))
      );

      const timingSec = document.createElement('div');
      timingSec.className = 'logic-inspector-section';
      const timingLbl = document.createElement('div');
      timingLbl.className = 'section-label';
      timingLbl.textContent = 'Timing & Error Handling';
      const grid2 = document.createElement('div');
      grid2.className = 'logic-adv-grid';
      grid2.append(
        fieldRow('Delay (ms)', adv.delayMs ? String(adv.delayMs) : '', '0', 'number', (v) =>
          patchAdv({ delayMs: Math.max(0, Number(v) || 0) || undefined })
        ),
        fieldRow('Retries (0-5)', adv.retryCount ? String(adv.retryCount) : '', '0', 'number', (v) =>
          patchAdv({ retryCount: Math.max(0, Math.min(5, Number(v) || 0)) || undefined })
        )
      );

      const errWrap = document.createElement('div');
      errWrap.className = 'logic-adv-field';
      const errLbl = document.createElement('label');
      errLbl.textContent = 'Error Policy';
      const errSel = createCustomSelect({
        value: adv.errorPolicy ?? 'continue',
        compact: true,
        ariaLabel: 'Block error policy',
        options: [
          { value: 'continue', label: 'Ignore / Continue' },
          { value: 'log', label: 'Log to Console' },
          { value: 'toast', label: 'Show Notice Toast' },
          { value: 'throw', label: 'Rethrow Error' },
        ],
        onChange: (v) => patchAdv({ errorPolicy: v as LogicErrorPolicy }),
      });
      errWrap.append(errLbl, errSel);
      timingSec.append(timingLbl, grid2, errWrap);

      const guardSec = document.createElement('div');
      guardSec.className = 'logic-inspector-section';
      const guardLbl = document.createElement('div');
      guardLbl.className = 'section-label';
      guardLbl.textContent = 'Conditions & Output';
      guardSec.append(
        guardLbl,
        fieldRow('Guard Expression', adv.guardExpr ?? '', 'state.isReady', 'text', (v) =>
          patchAdv({ guardExpr: v })
        ),
        fieldRow('Save Result Var', adv.resultVar ?? '', 'lastResult', 'text', (v) =>
          patchAdv({ resultVar: v })
        ),
        fieldRow('Developer Note', adv.note ?? '', 'Explain why this block runs', 'text', (v) =>
          patchAdv({ note: v })
        )
      );

      advBody.append(togglesSec, timingSec, guardSec);
      if (selSpec) {
        const refSec = document.createElement('div');
        refSec.className = 'logic-inspector-section';
        const refLbl = document.createElement('div');
        refLbl.className = 'section-label';
        refLbl.textContent = 'Reference';
        const refText = document.createElement('p');
        refText.className = 'logic-info-desc';
        refText.textContent = getLogicBlockDescription(selSpec);
        refSec.append(refLbl, refText);
        advBody.appendChild(refSec);
      }

      rightBody.appendChild(advBody);
      return;
    }

    if (activeRightTab === 'code') {
      const codeHeader = document.createElement('div');
      codeHeader.className = 'logic-code-header';

      const guidesLabel = document.createElement('label');
      guidesLabel.className = 'guide-toggle-label';
      const guidesCheckbox = document.createElement('input');
      guidesCheckbox.type = 'checkbox';
      guidesCheckbox.className = 'k-switch';
      guidesCheckbox.checked = Boolean(st.project.manifest.includeCodeGuides);
      guidesCheckbox.addEventListener('change', () => {
        store.setIncludeCodeGuides(guidesCheckbox.checked);
      });
      const guidesText = document.createElement('span');
      guidesText.textContent = 'Code Guides';
      guidesLabel.append(guidesCheckbox, guidesText);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'layers-tool-btn';
      copyBtn.style.flex = '0 0 auto';
      copyBtn.textContent = 'Copy JS';
      const { code, segments } = compileLogicStacksWithSegments(
        stacks,
        groups,
        Boolean(st.project.manifest.includeCodeGuides)
      );
      copyBtn.addEventListener('click', () => {
        if (code) {
          void navigator.clipboard?.writeText(code);
          onNotify('Copied generated app.js logic');
        }
      });
      codeHeader.append(guidesLabel, copyBtn);
      rightBody.appendChild(codeHeader);

      const segScroll = document.createElement('div');
      segScroll.className = 'logic-js-segments';
      if (segments.length === 0) {
        const pre = document.createElement('pre');
        pre.className = 'logic-code-preview';
        pre.textContent = '// Add an active logic stack to generate app.js.';
        segScroll.appendChild(pre);
      } else {
        for (const seg of segments) {
          if (seg.stackId) {
            const card = document.createElement('div');
            card.className = 'logic-js-seg-card';

            const segHead = document.createElement('div');
            segHead.className = 'logic-js-seg-head';
            const dot = document.createElement('span');
            dot.className = 'rail-swatch';
            dot.style.background = seg.color ?? '#2563eb';
            const lbl = document.createElement('span');
            lbl.textContent = seg.groupName
              ? `${seg.groupName} / ${seg.stackName}`
              : seg.stackName ?? 'Stack';
            segHead.append(dot, lbl);
            if (seg.category) {
              const cat = document.createElement('span');
              cat.className = 'logic-js-seg-cat';
              cat.textContent = seg.category;
              segHead.appendChild(cat);
            }

            const body = document.createElement('div');
            body.className = 'logic-js-seg-body';
            const bar = document.createElement('span');
            bar.className = 'logic-js-gutter';
            bar.style.background = seg.color ?? '#2563eb';
            const pre = document.createElement('pre');
            pre.className = 'logic-js-seg-code';
            pre.textContent = seg.code;
            body.append(bar, pre);

            card.append(segHead, body);
            segScroll.appendChild(card);
          } else {
            const pre = document.createElement('pre');
            pre.className = 'logic-js-setup-code';
            pre.textContent = seg.code;
            segScroll.appendChild(pre);
          }
        }
      }
      rightBody.appendChild(segScroll);
      return;
    }

    // Tab 3: Unified Smart Logic Checker
    const safeDiagCount = diags.filter((d) => Boolean(d.fixKind) && d.safeAuto === true).length;
    const extraFixCount = autoFixes.filter((f) => f.safeAuto && f.code === 'empty-stack-body').length;
    const totalSafeFixes = safeDiagCount + extraFixCount;

    const checkerHead = document.createElement('div');
    checkerHead.className = 'logic-diag-head-row';
    const checkerSummary = document.createElement('span');
    checkerSummary.className = 'logic-checker-summary';
    checkerSummary.textContent =
      diags.length === 0 ? 'All logic checks passed' : `${errCount} error(s), ${warnCount} warning(s)`;

    const autoFixAllBtn = document.createElement('button');
    autoFixAllBtn.type = 'button';
    autoFixAllBtn.className = 'tb-btn tb-btn-primary';
    autoFixAllBtn.textContent = totalSafeFixes > 0 ? `Auto-Fix Safe (${totalSafeFixes})` : 'Auto-Fix Safe';
    autoFixAllBtn.disabled = totalSafeFixes === 0;
    autoFixAllBtn.addEventListener('click', () => {
      let applied = 0;
      const activeId = store.getState().activePageId;
      store.applyProjectMutator((draft) => {
        const safeLogicDiags = validateProject(draft).filter(
          (d) => d.scope === 'logic' && Boolean(d.fixKind) && d.safeAuto === true
        );
        for (const d of safeLogicDiags) {
          if (applyDiagnosticFix(draft, d)) applied += 1;
        }
        applied += applyAllSafeLogicFixes(draft, activeId);
      });
      onNotify(
        applied > 0
          ? `Applied ${applied} automatic logic ${applied === 1 ? 'fix' : 'fixes'} (Ctrl+Z to undo)`
          : 'No automatic logic fixes needed'
      );
    });
    checkerHead.append(checkerSummary, autoFixAllBtn);
    rightBody.appendChild(checkerHead);

    if (diags.length === 0 && autoFixes.length === 0) {
      const ok = document.createElement('div');
      ok.className = 'logic-diag-ok';
      ok.textContent = 'All logic triggers, selectors, targets, expressions, and control containers are valid.';
      rightBody.appendChild(ok);
      return;
    }

    const checkerList = document.createElement('div');
    checkerList.className = 'logic-checker-list';

    const locateBlock = (stackId?: string, blockId?: string) => {
      if (stackId) {
        selectedStackId = stackId;
        selectedStackIds.clear();
        selectedStackIds.add(stackId);
        collapsedStackIds.delete(stackId);
      }
      highlightBlockId = blockId ?? null;
      renderWorkspace();
      if (viewMode === 'board' && stackId) {
        window.requestAnimationFrame(() => focusStackOnBoard(stackId, blockId));
        return;
      }
      const selector = blockId
        ? `[data-block-id="${CSS.escape(blockId)}"]`
        : stackId
          ? `.puzzle-stack-container[data-stack-id="${CSS.escape(stackId)}"]`
          : '';
      if (selector) {
        workspaceCol
          .querySelector<HTMLElement>(selector)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    for (const d of diags) {
      const card = document.createElement('div');
      card.className = `logic-checker-card is-${d.severity}`;

      const top = document.createElement('div');
      top.className = 'logic-checker-card-top';
      const badge = document.createElement('span');
      badge.className = 'logic-diag-pill';
      badge.textContent = d.severity === 'error' ? 'ERR' : 'WARN';
      const ttl = document.createElement('strong');
      ttl.textContent = d.title;
      top.append(badge, ttl);

      const msg = document.createElement('p');
      msg.className = 'logic-checker-card-msg';
      msg.textContent = d.message;

      card.append(top, msg);

      if (d.fixPreview) {
        const prev = document.createElement('div');
        prev.className = 'logic-checker-card-preview';
        prev.textContent = `Fix: ${d.fixPreview}`;
        card.appendChild(prev);
      }

      const acts = document.createElement('div');
      acts.className = 'logic-checker-card-actions';
      const locateBtn = document.createElement('button');
      locateBtn.type = 'button';
      locateBtn.className = 'layers-tool-btn';
      locateBtn.textContent = 'Locate';
      locateBtn.addEventListener('click', () => locateBlock(d.stackId, d.blockId));
      acts.appendChild(locateBtn);

      if (d.fixKind) {
        const fixBtn = document.createElement('button');
        fixBtn.type = 'button';
        fixBtn.className = 'tb-btn tb-btn-primary';
        fixBtn.textContent = d.fixLabel || 'Fix';
        fixBtn.addEventListener('click', () => {
          store.applyProjectMutator((draft) => {
            applyDiagnosticFix(draft, d);
          });
          onNotify(`Applied: ${d.fixLabel || d.title} (Ctrl+Z to undo)`);
        });
        acts.appendChild(fixBtn);
      }

      card.appendChild(acts);
      checkerList.appendChild(card);
    }

    // Surface extra corrector helper for empty stack starter insertion
    for (const fx of autoFixes.filter((f) => f.code === 'empty-stack-body')) {
      const card = document.createElement('div');
      card.className = 'logic-checker-card is-warning';
      const top = document.createElement('div');
      top.className = 'logic-checker-card-top';
      const badge = document.createElement('span');
      badge.className = 'logic-diag-pill';
      badge.textContent = 'TIP';
      const ttl = document.createElement('strong');
      ttl.textContent = fx.message;
      top.append(badge, ttl);
      const acts = document.createElement('div');
      acts.className = 'logic-checker-card-actions';
      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'layers-tool-btn';
      fixBtn.textContent = fx.fixLabel;
      fixBtn.addEventListener('click', () => {
        const activeId = store.getState().activePageId;
        let didFix = false;
        store.applyProjectMutator((draft) => {
          didFix = applyLogicFix(draft, fx.id, activeId);
        });
        if (didFix) onNotify(`${fx.fixLabel} (Ctrl+Z to undo)`);
      });
      acts.appendChild(fixBtn);
      card.append(top, acts);
      checkerList.appendChild(card);
    }

    rightBody.appendChild(checkerList);
  }

  function render(): void {
    if (backdrop.hidden) return;
    const st = store.getState();
    const stacks = st.project.logicStacks ?? [];
    undoBtn.disabled = !store.canUndo();
    redoBtn.disabled = !store.canRedo();

    if (stacks.length > 0 && (!selectedStackId || !stacks.some((s) => s.id === selectedStackId))) {
      selectedStackId = stacks[0].id;
    }

    renderPalette();
    renderWorkspace();
    renderRightPane();
  }

  store.subscribe(render);

  window.addEventListener(
    'keydown',
    (e) => {
      if (backdrop.hidden) return;
      if (e.key === 'Escape') {
        if (!infoPopover.hidden) {
          infoPopover.hidden = true;
          return;
        }
        if (focusedStackId) {
          e.preventDefault();
          exitFocusStack();
          return;
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTextEdit =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTextEdit) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.shiftKey) {
          if (store.redo()) onNotify('Redo');
        } else {
          if (store.undo()) onNotify('Undo');
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (store.redo()) onNotify('Redo');
        return;
      }

      if (viewMode === 'board' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const lower = e.key.toLowerCase();
        if (e.code === 'Space') {
          e.preventDefault();
          if (!spacePanning) {
            spacePanning = true;
            workspaceCol.classList.add('is-hand-mode');
          }
          return;
        }
        if (lower === 'v') {
          boardTool = 'select';
          workspaceCol.classList.toggle('is-hand-mode', spacePanning);
          renderWorkspace();
          return;
        }
        if (lower === 'h') {
          boardTool = 'hand';
          workspaceCol.classList.add('is-hand-mode');
          renderWorkspace();
          return;
        }
        if (lower === '0') {
          fitBoardToStacks();
          return;
        }
        if (e.key === '+' || e.key === '=') {
          zoom = Math.min(1.75, Math.round((zoom + 0.12) * 100) / 100);
          applyBoardTransform();
          return;
        }
        if (e.key === '-') {
          zoom = Math.max(0.25, Math.round((zoom - 0.12) * 100) / 100);
          applyBoardTransform();
        }
      }
    },
    true
  );

  window.addEventListener(
    'keyup',
    (e) => {
      if (e.code === 'Space' && spacePanning) {
        spacePanning = false;
        workspaceCol.classList.toggle('is-hand-mode', boardTool === 'hand');
      }
    },
    true
  );

  function open(focusStackId?: string): void {
    if (focusStackId) {
      selectedStackId = focusStackId;
      selectedStackIds.clear();
      selectedStackIds.add(focusStackId);
    }
    backdrop.hidden = false;
    render();
    if (viewMode === 'board') {
      window.requestAnimationFrame(() => {
        if (focusStackId && boardCardMap.has(focusStackId)) {
          focusStackOnBoard(focusStackId);
        } else if (!hasAutoFittedOnOpen && boardCardMap.size > 0) {
          hasAutoFittedOnOpen = true;
          fitBoardToStacks();
        }
      });
    }
  }

  function close(): void {
    infoPopover.hidden = true;
    spacePanning = false;
    dropIndicator.hide();
    trashZone.classList.remove('is-active', 'is-hover');
    backdrop.hidden = true;
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  return { element: backdrop, open, close };
}
