export type DockSide = 'left' | 'right';

export interface DraggableDrawerOptions {
  panel: HTMLElement;
  handle: HTMLElement;
  workspace: HTMLElement;
  defaultSide: DockSide;
  otherPanel?: HTMLElement;
  onDockChange?: (side: DockSide | 'floating') => void;
}

export interface DraggableDrawerController {
  resetDock: () => void;
  setDockSide: (side: DockSide) => void;
}

const EDGE_SNAP_PX = 84;
const DRAG_THRESHOLD_PX = 6;

/**
 * Enables tearing a studio drawer off its left/right dock edge into a movable floating panel,
 * previewing edge snap zones, docking to either edge, and swapping sides if the sibling drawer occupies that edge.
 */
export function attachDraggableDrawer(opts: DraggableDrawerOptions): DraggableDrawerController {
  const { panel, handle, workspace, defaultSide, otherPanel, onDockChange } = opts;
  panel.dataset.dockSide = defaultSide;

  const getReDockBtn = () => panel.querySelector<HTMLButtonElement>('.drawer-redock-btn');

  const syncSiblingAfterDock = (side: DockSide) => {
    if (!otherPanel || otherPanel.classList.contains('is-floating-panel')) return;
    if (otherPanel.dataset.dockSide === side) {
      otherPanel.dataset.dockSide = side === 'left' ? 'right' : 'left';
    }
  };

  const setDockSide = (side: DockSide) => {
    syncSiblingAfterDock(side);
    panel.classList.remove('is-floating-panel', 'is-dragging-drawer');
    panel.style.left = '';
    panel.style.top = '';
    panel.style.width = '';
    panel.style.height = '';
    panel.dataset.dockSide = side;
    const redock = getReDockBtn();
    if (redock) redock.hidden = true;
    onDockChange?.(side);
  };

  const resetDock = () => setDockSide(defaultSide);

  panel.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.drawer-redock-btn')) {
      e.preventDefault();
      e.stopPropagation();
      resetDock();
    }
  });

  handle.addEventListener('dblclick', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, a, [role="button"]')) return;
    resetDock();
  });

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, a, [role="button"]')) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;
    let initLeft = 0;
    let initTop = 0;
    let initW = 292;
    let initH = 480;
    let hoverEdge: DockSide | null = null;
    let dropHint: HTMLDivElement | null = null;

    const removeDropHint = () => {
      if (dropHint) {
        dropHint.remove();
        dropHint = null;
      }
    };

    const ensureDropHint = (edge: DockSide) => {
      if (!dropHint) {
        dropHint = document.createElement('div');
        dropHint.className = 'kaalon-dock-drop-hint';
        workspace.appendChild(dropHint);
      }
      dropHint.dataset.edge = edge;
    };

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        const wsRect = workspace.getBoundingClientRect();
        const pRect = panel.getBoundingClientRect();
        initLeft = Math.max(8, pRect.left - wsRect.left);
        initTop = Math.max(8, pRect.top - wsRect.top);
        initW = Math.min(Math.max(268, Math.round(pRect.width)), Math.max(268, Math.round(wsRect.width - 16)));
        initH = Math.min(Math.max(280, Math.round(pRect.height)), Math.max(280, Math.round(wsRect.height - 24)));

        panel.classList.add('is-floating-panel', 'is-dragging-drawer');
        panel.style.left = `${Math.round(initLeft)}px`;
        panel.style.top = `${Math.round(initTop)}px`;
        panel.style.width = `${initW}px`;
        panel.style.height = `${initH}px`;
        const redock = getReDockBtn();
        if (redock) redock.hidden = false;
        document.body.classList.add('kaalon-pointer-dragging');
      }

      const wsRect = workspace.getBoundingClientRect();
      const maxLeft = Math.max(8, wsRect.width - initW - 8);
      const maxTop = Math.max(8, wsRect.height - initH - 8);
      const nextLeft = Math.max(8, Math.min(maxLeft, initLeft + dx));
      const nextTop = Math.max(8, Math.min(maxTop, initTop + dy));
      panel.style.left = `${Math.round(nextLeft)}px`;
      panel.style.top = `${Math.round(nextTop)}px`;

      if (ev.clientX - wsRect.left <= EDGE_SNAP_PX) {
        hoverEdge = 'left';
        ensureDropHint('left');
      } else if (wsRect.right - ev.clientX <= EDGE_SNAP_PX) {
        hoverEdge = 'right';
        ensureDropHint('right');
      } else {
        hoverEdge = null;
        removeDropHint();
      }
    };

    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      document.body.classList.remove('kaalon-pointer-dragging');
      panel.classList.remove('is-dragging-drawer');
      removeDropHint();

      if (!dragging) return;

      if (hoverEdge) {
        setDockSide(hoverEdge);
      } else {
        onDockChange?.('floating');
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  });

  return { resetDock, setDockSide };
}
