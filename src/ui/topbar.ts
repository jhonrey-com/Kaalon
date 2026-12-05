import {
  DEVICE_PRESETS,
  detectHostOs,
  formatOsLabel,
  resolvePresetDimensions,
  type SimulatedOsMode,
} from '../core/devicePresets';
import {
  detectEdition,
  exportProjectZip,
  exportSingleHtml,
  importDirectoryFiles,
  importHtmlFile,
  importKaalonEncryptedBytes,
  importZipFile,
  openFolderDesktop,
  readKaalonFileBytes,
  saveFolderDesktop,
} from '../core/io';
import { KaalonCryptoError } from '../core/kaalonCrypto';
import { loadSettings, subscribeSettings } from '../core/settings';
import type { KaalonStore } from '../core/state';
import type { CanvasZoom, StudioView, ViewportMode, WorkspaceMode } from '../core/types';
import { createKaalonLogo } from './brandLogo';
import { createIcon, type IconName } from './icons';

import type { DepsModalTab } from './depsModal';

export interface TopbarCallbacks {
  onNotify: (message: string) => void;
  onOpenPalette: () => void;
  onOpenExportKeyModal: () => void;
  onOpenUnlockKeyModal: (bytes: Uint8Array, filename: string) => void;
  onOpenServerModal: () => void;
  onOpenLogoStudio: () => void;
  onOpenLogicStudio: () => void;
  onOpenTemplatesModal: () => void;
  onToggleTerminal: () => void;
  onToggleQuickInsert?: () => void;
  onOpenDepsModal?: (tab?: DepsModalTab) => void;
  onOpenDocsModal: (section: 'course' | 'help') => void;
  onOpenAiStudio?: () => void;
  onOpenSecurityModal?: () => void;
  onOpenEnterpriseModal?: () => void;
  onPublishVps?: () => void;
  onOpenSettings?: () => void;
}

export function createTopbar(store: KaalonStore, callbacks: TopbarCallbacks): HTMLElement {
  const edition = detectEdition();
  const isTauriRuntime = typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);
  const bar = document.createElement(edition === 'desktop' ? 'div' : 'header');
  bar.className =
    edition === 'desktop' ? 'kaalon-desktop-header' : 'kaalon-topbar';

  const attachDesktopDrag = (el: HTMLElement) => {
    if (edition !== 'desktop') return;
    el.setAttribute('data-tauri-drag-region', '');
    el.addEventListener('dblclick', async (e) => {
      if (!isTauriRuntime) return;
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('button, input, select, a, .dropdown-menu')) {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        await getCurrentWindow().toggleMaximize();
      }
    });
  };

  // Left group: Kaalon Logo + Figma/Wix-style Workspace Menu + Project Name
  const leftGroup = document.createElement('div');
  leftGroup.className = 'topbar-group topbar-left';

  const brand = document.createElement('button');
  brand.type = 'button';
  brand.className = 'brand-mark brand-home-btn';
  const logoSvg = createKaalonLogo(24);
  brand.appendChild(logoSvg);

  const syncBrandTooltip = () => {
    const brandName = loadSettings().studioBrandName || 'Kaalon';
    const st = store.getState();
    const siteName = st.project.manifest.name || 'Untitled Site';
    const full = `${brandName} - ${siteName}`;
    brand.title = full;
    brand.ariaLabel = full;
  };
  syncBrandTooltip();
  subscribeSettings(syncBrandTooltip);

  const wsMenuBtn = document.createElement('button');
  wsMenuBtn.type = 'button';
  wsMenuBtn.className = 'tb-btn tb-workspace-menu-btn';
  wsMenuBtn.title = 'Open Kaalon Workspace Menu';
  const wsMenuBtnLabel = document.createElement('span');
  wsMenuBtnLabel.className = 'tb-ws-label';
  wsMenuBtnLabel.textContent = 'Menu';
  const wsMenuChevron = createIcon('chevron-down', 12);
  wsMenuBtn.append(wsMenuBtnLabel, wsMenuChevron);

  const workspaceMenu = document.createElement('div');
  workspaceMenu.className = 'dropdown-menu kaalon-workspace-menu';
  workspaceMenu.hidden = true;
  document.body.appendChild(workspaceMenu);

  const viewLabels: Record<StudioView, string> = {
    dashboard: 'Sites',
    setup: 'Setup Q&A',
    editor: 'Editor',
    brand: 'Brand Studio',
    guide: 'Guide',
    suite: 'Site Suite',
    security: 'Security',
    ai: 'AI Studio',
    settings: 'Settings',
    'server-panel': 'VPS Control Panel',
  };

  const wsMenuItems = new Map<StudioView, HTMLButtonElement>();
  const addWsSectionHead = (text: string) => {
    const h = document.createElement('div');
    h.className = 'kaalon-ctx-head';
    h.textContent = text;
    workspaceMenu.appendChild(h);
  };
  const addWsMenuView = (id: StudioView, label: string, icon: IconName) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dropdown-item';
    btn.appendChild(createIcon(icon, 13));
    const span = document.createElement('span');
    span.textContent = label;
    btn.appendChild(span);
    btn.addEventListener('click', () => {
      workspaceMenu.hidden = true;
      store.setStudioView(id);
    });
    wsMenuItems.set(id, btn);
    workspaceMenu.appendChild(btn);
  };
  const addWsMenuAction = (label: string, icon: IconName, onClick: () => void) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dropdown-item';
    btn.appendChild(createIcon(icon, 13));
    const span = document.createElement('span');
    span.textContent = label;
    btn.appendChild(span);
    btn.addEventListener('click', () => {
      workspaceMenu.hidden = true;
      onClick();
    });
    workspaceMenu.appendChild(btn);
  };

  addWsSectionHead('Studio Workspaces');
  addWsMenuView('dashboard', 'Sites Dashboard', 'globe');
  addWsMenuView('editor', 'Visual Page Editor', 'layout');
  addWsMenuView('brand', 'Brand & Vector Studio', 'pen-tool');
  addWsMenuView('guide', 'Components & Logic Guide', 'book');
  addWsMenuView('server-panel', 'VPS Control Panel', 'server');

  const wsSep = document.createElement('div');
  wsSep.className = 'dropdown-sep';
  workspaceMenu.appendChild(wsSep);
  addWsSectionHead('Tools & Configuration');
  if (callbacks.onOpenEnterpriseModal) {
    addWsMenuAction('Site Suite (Domains, Access, Right-Click)...', 'layers', () =>
      callbacks.onOpenEnterpriseModal?.()
    );
  }
  if (callbacks.onOpenSecurityModal) {
    addWsMenuAction('Security & Vulnerability Scanner...', 'shield', () => callbacks.onOpenSecurityModal?.());
  }
  if (callbacks.onOpenAiStudio) {
    addWsMenuAction('AI Studio & BYOK Controller...', 'flash', () => callbacks.onOpenAiStudio?.());
  }
  addWsMenuAction('Kaalon Academy Courses', 'book', () => callbacks.onOpenDocsModal('course'));
  addWsMenuAction('Help Center & FAQ', 'help', () => callbacks.onOpenDocsModal('help'));
  if (callbacks.onOpenSettings) {
    addWsMenuAction('Settings...', 'settings', () => callbacks.onOpenSettings?.());
  }

  brand.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = workspaceMenu.hidden;
    closeMenus();
    if (opening) positionMenuLeft(workspaceMenu, brand);
  });
  wsMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = workspaceMenu.hidden;
    closeMenus();
    if (opening) positionMenuLeft(workspaceMenu, wsMenuBtn);
  });

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'project-name-input tb-site-name-input';
  nameInput.ariaLabel = 'Website name';
  nameInput.title = 'Click to rename website';
  nameInput.placeholder = 'Untitled Site';
  nameInput.addEventListener('change', () => {
    store.setProjectName(nameInput.value);
    callbacks.onNotify(`Website renamed to "${nameInput.value.trim() || 'Untitled Site'}"`);
  });
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      nameInput.blur();
    }
  });

  const viewButtons = new Map<StudioView, HTMLButtonElement>();
  const toggleDrawerTab = (tab: 'blocks' | 'layers' | 'media' | 'files') => {
    const st = store.getState();
    if (st.leftPanelOpen && st.leftTab === tab) {
      store.toggleLeftPanel(false);
    } else {
      store.setLeftTab(tab);
    }
  };

  const editorToolsWrap = document.createElement('div');
  editorToolsWrap.className = 'topbar-tool-icons';

  const makeToolIconBtn = (icon: IconName, title: string, onClick: () => void) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tb-btn tb-icon-btn tb-flat tb-tool-icon';
    btn.title = title;
    btn.ariaLabel = title;
    btn.appendChild(createIcon(icon, 15));
    btn.addEventListener('click', onClick);
    return btn;
  };

  const addDrawerBtn = document.createElement('button');
  addDrawerBtn.type = 'button';
  addDrawerBtn.className = 'tb-btn tb-add-pill';
  addDrawerBtn.title = 'Add Elements & Sections';
  addDrawerBtn.ariaLabel = 'Add Elements & Sections';
  addDrawerBtn.appendChild(createIcon('plus', 14));
  const addDrawerLbl = document.createElement('span');
  addDrawerLbl.textContent = 'Add';
  addDrawerBtn.appendChild(addDrawerLbl);
  addDrawerBtn.addEventListener('click', () => toggleDrawerTab('blocks'));

  const pagesDrawerBtn = makeToolIconBtn('files', 'Pages & Project Files', () => toggleDrawerTab('files'));
  const layersDrawerBtn = makeToolIconBtn('layers', 'Page Layers Tree', () => toggleDrawerTab('layers'));
  const mediaDrawerBtn = makeToolIconBtn('grid-2', 'Media, Brand & Embeds', () => toggleDrawerTab('media'));
  const logicToolBtn = makeToolIconBtn('anchor-node', 'Visual Logic Studio', () =>
    callbacks.onOpenLogicStudio()
  );

  const sitePillBtn = document.createElement('button');
  sitePillBtn.type = 'button';
  sitePillBtn.className = 'tb-btn tb-flat tb-site-pill';
  sitePillBtn.title = 'Back to Sites Dashboard';
  const sitePillText = document.createElement('span');
  sitePillText.className = 'tb-site-pill-label';
  sitePillText.textContent = 'Sites';
  sitePillBtn.append(createIcon('globe', 13), sitePillText);
  sitePillBtn.addEventListener('click', () => store.setStudioView('dashboard'));

  editorToolsWrap.append(
    sitePillBtn,
    nameInput,
    addDrawerBtn,
    layersDrawerBtn,
    pagesDrawerBtn,
    mediaDrawerBtn,
    logicToolBtn
  );

  leftGroup.append(brand, editorToolsWrap, wsMenuBtn);

  if (edition === 'desktop') {
    const deskSeg = document.createElement('div');
    deskSeg.className = 'segmented view-seg view-seg-desktop';
    const deskViews: { id: StudioView; label: string; title: string }[] = [
      { id: 'editor', label: 'Editor', title: 'Visual Page Editor' },
      { id: 'brand', label: 'Brand', title: 'Vector Logo & Icon Studio' },
    ];
    for (const v of deskViews) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.title = v.title;
      btn.textContent = v.label;
      btn.addEventListener('click', () => store.setStudioView(v.id));
      viewButtons.set(v.id, btn);
      deskSeg.appendChild(btn);
    }
    const pageCrumb = document.createElement('span');
    pageCrumb.className = 'desktop-page-crumb';
    pageCrumb.dataset.kaalonPageCrumb = 'true';
    leftGroup.append(deskSeg, pageCrumb);
  } else {
    const viewBadge = document.createElement('span');
    viewBadge.className = 'web-view-pill';
    viewBadge.dataset.kaalonViewPill = 'true';
    leftGroup.append(viewBadge);
  }

  // Center group (Editor controls): Page Picker + Breakpoint Icons + View/Simulator Menu
  const centerGroup = document.createElement('div');
  centerGroup.className = 'topbar-group topbar-center';
  if (edition === 'desktop') {
    centerGroup.setAttribute('data-tauri-drag-region', '');
  }

  const pagePickerBtn = document.createElement('button');
  pagePickerBtn.type = 'button';
  pagePickerBtn.className = 'tb-btn tb-flat tb-page-picker';
  pagePickerBtn.title = 'Switch or create page';
  const pagePickerLabel = document.createElement('span');
  pagePickerLabel.className = 'tb-page-picker-label';
  pagePickerLabel.textContent = 'Home';
  pagePickerBtn.append(pagePickerLabel, createIcon('chevron-down', 12));

  const pagePickerMenu = document.createElement('div');
  pagePickerMenu.className = 'dropdown-menu tb-page-picker-menu';
  pagePickerMenu.hidden = true;
  document.body.appendChild(pagePickerMenu);

  const rebuildPagePickerMenu = () => {
    const st = store.getState();
    pagePickerMenu.replaceChildren();
    const head = document.createElement('div');
    head.className = 'kaalon-ctx-head';
    head.textContent = 'Site Pages';
    pagePickerMenu.appendChild(head);
    for (const p of st.project.pages) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item' + (p.id === st.activePageId ? ' is-selected-item' : '');
      b.textContent = `${p.name} (/${p.filename})`;
      b.addEventListener('click', () => {
        store.setActivePage(p.id);
        pagePickerMenu.hidden = true;
      });
      pagePickerMenu.appendChild(b);
    }
    const sep = document.createElement('div');
    sep.className = 'dropdown-sep';
    const addPg = document.createElement('button');
    addPg.type = 'button';
    addPg.className = 'dropdown-item';
    addPg.textContent = '+ New Page';
    addPg.addEventListener('click', () => {
      const nextNum = store.getState().project.pages.length + 1;
      store.addPage(`Page ${nextNum}`);
      pagePickerMenu.hidden = true;
    });
    pagePickerMenu.append(sep, addPg);
  };

  pagePickerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = pagePickerMenu.hidden;
    closeMenus();
    if (opening) {
      rebuildPagePickerMenu();
      positionMenuLeft(pagePickerMenu, pagePickerBtn);
    }
  });

  const vpSeg = document.createElement('div');
  vpSeg.className = 'segmented tb-vp-seg';
  const vpModes: { id: ViewportMode; icon: IconName; title: string }[] = [
    { id: 'desktop', icon: 'desktop', title: 'Desktop Viewport (1280px)' },
    { id: 'tablet', icon: 'tablet', title: 'Tablet Viewport (768px)' },
    { id: 'mobile', icon: 'mobile', title: 'Mobile Viewport (390px)' },
  ];
  const vpButtons = new Map<ViewportMode, HTMLButtonElement>();
  for (const v of vpModes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'seg-btn seg-icon-btn';
    btn.title = v.title;
    btn.ariaLabel = v.title;
    btn.appendChild(createIcon(v.icon, 14));
    btn.addEventListener('click', () => store.setViewportMode(v.id));
    vpButtons.set(v.id, btn);
    vpSeg.appendChild(btn);
  }

  const deviceOsMenu = document.createElement('div');
  deviceOsMenu.className = 'dropdown-menu device-os-menu';
  deviceOsMenu.hidden = true;
  document.body.appendChild(deviceOsMenu);

  const rebuildDeviceOsMenu = () => {
    const st = store.getState();
    const detected = detectHostOs();
    deviceOsMenu.replaceChildren();

    const addHead = (text: string) => {
      const h = document.createElement('div');
      h.className = 'kaalon-ctx-head';
      h.textContent = text;
      deviceOsMenu.appendChild(h);
    };

    const cats: Array<{ key: 'Desktop' | 'Tablet' | 'Phone'; label: string }> = [
      { key: 'Desktop', label: 'Desktop Viewports' },
      { key: 'Tablet', label: 'Tablet Viewports' },
      { key: 'Phone', label: 'Phone Viewports' },
    ];
    for (const c of cats) {
      addHead(c.label);
      const list = DEVICE_PRESETS.filter((p) => p.category === c.key);
      for (const p of list) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dropdown-item' + (st.devicePreset === p.id ? ' is-selected-item' : '');
        b.textContent = p.width > 0 ? `${p.label} (${p.width}×${p.height})` : p.label;
        b.addEventListener('click', () => {
          store.setDevicePreset(p.id);
          deviceOsMenu.hidden = true;
        });
        deviceOsMenu.appendChild(b);
      }
    }

    addHead('Custom Viewport Size');
    const customRow = document.createElement('div');
    customRow.className = 'device-os-custom-row';
    const wIn = document.createElement('input');
    wIn.type = 'number';
    wIn.min = '240';
    wIn.max = '3840';
    wIn.className = 'mini-input';
    wIn.value = String(st.customViewportWidth || 1280);
    wIn.ariaLabel = 'Custom width px';
    const xLbl = document.createElement('span');
    xLbl.textContent = '×';
    const hIn = document.createElement('input');
    hIn.type = 'number';
    hIn.min = '240';
    hIn.max = '2400';
    hIn.className = 'mini-input';
    hIn.value = String(st.customViewportHeight || 800);
    hIn.ariaLabel = 'Custom height px';
    const applyCustomBtn = document.createElement('button');
    applyCustomBtn.type = 'button';
    applyCustomBtn.className = 'tb-btn tb-btn-primary';
    applyCustomBtn.textContent = 'Set';
    applyCustomBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      store.setCustomViewportSize(Number(wIn.value) || 1280, Number(hIn.value) || 800);
      deviceOsMenu.hidden = true;
    });
    customRow.append(wIn, xLbl, hIn, applyCustomBtn);
    deviceOsMenu.appendChild(customRow);

    const s1 = document.createElement('div');
    s1.className = 'dropdown-sep';
    deviceOsMenu.appendChild(s1);
    addHead(`OS Simulation (Host: ${formatOsLabel(detected)})`);

    const osModes: { id: SimulatedOsMode; label: string }[] = [
      { id: 'auto', label: `Auto (Device / ${formatOsLabel(detected)})` },
      { id: 'windows', label: 'Windows' },
      { id: 'macos', label: 'macOS' },
      { id: 'ios', label: 'iOS' },
      { id: 'android', label: 'Android' },
      { id: 'linux', label: 'Linux' },
    ];
    for (const m of osModes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item' + (st.simulatedOs === m.id ? ' is-selected-item' : '');
      b.textContent = m.label;
      b.addEventListener('click', () => {
        store.setSimulatedOs(m.id);
        deviceOsMenu.hidden = true;
      });
      deviceOsMenu.appendChild(b);
    }

    const s2 = document.createElement('div');
    s2.className = 'dropdown-sep';
    deviceOsMenu.appendChild(s2);
    addHead('Environment & Accessibility');

    const orientBtn = document.createElement('button');
    orientBtn.type = 'button';
    orientBtn.className = 'dropdown-item';
    orientBtn.textContent = `Orientation: ${st.deviceOrientation === 'portrait' ? 'Portrait' : 'Landscape'}`;
    orientBtn.addEventListener('click', () => {
      store.toggleDeviceOrientation();
      rebuildDeviceOsMenu();
    });

    const schemeBtn = document.createElement('button');
    schemeBtn.type = 'button';
    schemeBtn.className = 'dropdown-item';
    schemeBtn.textContent = `Color Scheme: ${st.simColorScheme}`;
    schemeBtn.addEventListener('click', () => {
      const next =
        st.simColorScheme === 'inherit' ? 'light' : st.simColorScheme === 'light' ? 'dark' : 'inherit';
      store.setSimColorScheme(next);
      rebuildDeviceOsMenu();
    });

    const motionBtn = document.createElement('button');
    motionBtn.type = 'button';
    motionBtn.className = 'dropdown-item' + (st.simReducedMotion ? ' is-selected-item' : '');
    motionBtn.textContent = st.simReducedMotion ? 'Reduced Motion: On' : 'Reduced Motion: Off';
    motionBtn.addEventListener('click', () => {
      store.setSimReducedMotion(!st.simReducedMotion);
      rebuildDeviceOsMenu();
    });

    const touchBtn = document.createElement('button');
    touchBtn.type = 'button';
    touchBtn.className = 'dropdown-item' + (st.simTouchTargets ? ' is-selected-item' : '');
    touchBtn.textContent = st.simTouchTargets ? 'Touch Targets Overlay: On' : 'Touch Targets Overlay: Off';
    touchBtn.addEventListener('click', () => {
      store.setSimTouchTargets(!st.simTouchTargets);
      rebuildDeviceOsMenu();
    });

    const frameBtn = document.createElement('button');
    frameBtn.type = 'button';
    frameBtn.className = 'dropdown-item';
    frameBtn.textContent = st.showDeviceFrame ? 'Hide Device Frame Header' : 'Show Device Frame Header';
    frameBtn.addEventListener('click', () => {
      store.setShowDeviceFrame(!st.showDeviceFrame);
      deviceOsMenu.hidden = true;
    });

    const visBtn = document.createElement('button');
    visBtn.type = 'button';
    visBtn.className = 'dropdown-item';
    visBtn.textContent = st.previewVisibilityGates
      ? 'Disable Live OS/Device Hiding Preview'
      : 'Enable Live OS/Device Hiding Preview';
    visBtn.addEventListener('click', () => {
      store.setPreviewVisibilityGates(!st.previewVisibilityGates);
      deviceOsMenu.hidden = true;
    });

    deviceOsMenu.append(orientBtn, schemeBtn, motionBtn, touchBtn, frameBtn, visBtn);
  };

  const viewSimBtn = document.createElement('button');
  viewSimBtn.type = 'button';
  viewSimBtn.className = 'tb-btn tb-icon-btn tb-flat tb-view-more';
  viewSimBtn.title = 'Zoom, Workspace Mode & Device Simulator';
  viewSimBtn.ariaLabel = 'Canvas View Options';
  viewSimBtn.appendChild(createIcon('more-horiz', 14));

  const viewSimMenu = document.createElement('div');
  viewSimMenu.className = 'dropdown-menu tb-view-sim-menu';
  viewSimMenu.hidden = true;
  document.body.appendChild(viewSimMenu);

  const rebuildViewSimMenu = () => {
    const st = store.getState();
    viewSimMenu.replaceChildren();
    const mkHead = (t: string) => {
      const h = document.createElement('div');
      h.className = 'kaalon-ctx-head';
      h.textContent = t;
      viewSimMenu.appendChild(h);
    };
    mkHead('Canvas Scale');
    for (const z of [
      { v: 'fit' as CanvasZoom, l: 'Fit Viewport' },
      { v: 1 as CanvasZoom, l: '100%' },
      { v: 0.75 as CanvasZoom, l: '75%' },
      { v: 0.5 as CanvasZoom, l: '50%' },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item' + (st.canvasZoom === z.v ? ' is-selected-item' : '');
      b.textContent = z.l;
      b.addEventListener('click', () => {
        store.setCanvasZoom(z.v);
        viewSimMenu.hidden = true;
      });
      viewSimMenu.appendChild(b);
    }
    const s1 = document.createElement('div');
    s1.className = 'dropdown-sep';
    viewSimMenu.appendChild(s1);
    mkHead('Workspace Mode');
    for (const m of [
      { id: 'canvas' as WorkspaceMode, l: 'Design Canvas' },
      { id: 'split' as WorkspaceMode, l: 'Split Code View' },
      { id: 'full' as WorkspaceMode, l: 'Focus Canvas' },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item' + (st.workspaceMode === m.id ? ' is-selected-item' : '');
      b.textContent = m.l;
      b.addEventListener('click', () => {
        store.setWorkspaceMode(m.id);
        viewSimMenu.hidden = true;
      });
      viewSimMenu.appendChild(b);
    }
    const s2 = document.createElement('div');
    s2.className = 'dropdown-sep';
    viewSimMenu.appendChild(s2);
    const simTrigger = document.createElement('button');
    simTrigger.type = 'button';
    simTrigger.className = 'dropdown-item';
    simTrigger.textContent = 'Device & OS Simulator...';
    simTrigger.addEventListener('click', (ev) => {
      ev.stopPropagation();
      viewSimMenu.hidden = true;
      rebuildDeviceOsMenu();
      positionMenuLeft(deviceOsMenu, viewSimBtn);
    });
    viewSimMenu.appendChild(simTrigger);
  };

  viewSimBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = viewSimMenu.hidden;
    closeMenus();
    if (opening) {
      rebuildViewSimMenu();
      positionMenuLeft(viewSimMenu, viewSimBtn);
    }
  });

  const vpReadout = document.createElement('span');
  vpReadout.className = 'tb-vp-readout';
  vpReadout.title = 'Active Canvas Viewport Width';

  const capsuleSepA = document.createElement('span');
  capsuleSepA.className = 'tb-capsule-sep';
  const capsuleSepB = document.createElement('span');
  capsuleSepB.className = 'tb-capsule-sep';

  const centerCapsule = document.createElement('div');
  centerCapsule.className = 'kaalon-center-capsule';
  centerCapsule.append(pagePickerBtn, capsuleSepA, vpSeg, vpReadout, capsuleSepB, viewSimBtn);

  centerGroup.append(centerCapsule);

  // Right group: Undo/Redo, Inspector, Preview/Host, Publish, Import, Export, More (...), Native Window Controls
  const rightGroup = document.createElement('div');
  rightGroup.className = 'topbar-group topbar-right';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.className = 'tb-btn tb-icon-btn tb-flat';
  undoBtn.title = 'Undo (Ctrl+Z)';
  undoBtn.ariaLabel = 'Undo';
  undoBtn.appendChild(createIcon('undo', 14));
  undoBtn.addEventListener('click', () => store.undo());

  const redoBtn = document.createElement('button');
  redoBtn.type = 'button';
  redoBtn.className = 'tb-btn tb-icon-btn tb-flat';
  redoBtn.title = 'Redo (Ctrl+Y)';
  redoBtn.ariaLabel = 'Redo';
  redoBtn.appendChild(createIcon('redo', 14));
  redoBtn.addEventListener('click', () => store.redo());

  const themeToggleBtn = document.createElement('button');
  themeToggleBtn.type = 'button';
  themeToggleBtn.className = 'tb-btn tb-icon-btn tb-flat tb-theme-btn';
  themeToggleBtn.title = 'Switch Studio Theme';
  themeToggleBtn.ariaLabel = 'Switch Studio Theme';
  themeToggleBtn.addEventListener('click', () => {
    const next = store.getState().theme === 'obsidian' ? 'light' : 'obsidian';
    store.setTheme(next);
  });

  const inspectorBtn = document.createElement('button');
  inspectorBtn.type = 'button';
  inspectorBtn.className = 'tb-btn tb-icon-btn tb-flat tb-tool-icon';
  inspectorBtn.title = 'Toggle Inspector Panel';
  inspectorBtn.ariaLabel = 'Toggle Inspector';
  inspectorBtn.appendChild(createIcon('sliders', 15));
  inspectorBtn.addEventListener('click', () => store.toggleInspector());

  const serverBtn = document.createElement('button');
  serverBtn.type = 'button';
  serverBtn.className = 'tb-btn';
  serverBtn.title = edition === 'desktop' ? 'Localhost & Self-Host Server' : 'Preview Compiled Site';
  serverBtn.appendChild(createIcon(edition === 'desktop' ? 'server' : 'play', 14));
  const serverLabel = document.createElement('span');
  serverLabel.className = 'tb-label';
  serverLabel.textContent = edition === 'desktop' ? 'Host' : 'Preview';
  serverBtn.appendChild(serverLabel);
  serverBtn.addEventListener('click', () => callbacks.onOpenServerModal());

  const publishVpsBtn = document.createElement('button');
  publishVpsBtn.type = 'button';
  publishVpsBtn.className = 'tb-btn tb-btn-primary';
  publishVpsBtn.hidden = true;
  publishVpsBtn.title = 'Save & Publish Live to Server';
  publishVpsBtn.appendChild(createIcon('cloud-upload', 15));
  const pubLbl = document.createElement('span');
  pubLbl.className = 'tb-label';
  pubLbl.textContent = 'Publish';
  publishVpsBtn.appendChild(pubLbl);
  publishVpsBtn.addEventListener('click', () => callbacks.onPublishVps?.());

  bar.addEventListener('kaalon:vps-ready', (ev) => {
    const detail = (ev as CustomEvent<{ connected?: boolean }>).detail;
    publishVpsBtn.hidden = !detail?.connected;
  });

  // Hidden file inputs
  const kaalonKeyInput = document.createElement('input');
  kaalonKeyInput.type = 'file';
  kaalonKeyInput.accept = '.kaalon';
  kaalonKeyInput.hidden = true;
  kaalonKeyInput.addEventListener('change', async () => {
    const file = kaalonKeyInput.files?.[0];
    kaalonKeyInput.value = '';
    if (!file) return;
    const bytes = await readKaalonFileBytes(file);
    try {
      const project = await importKaalonEncryptedBytes(bytes);
      store.loadProject(project);
      callbacks.onNotify(`Imported ${file.name}`);
    } catch (err) {
      if (err instanceof KaalonCryptoError && err.code === 'KEY_REQUIRED') {
        callbacks.onOpenUnlockKeyModal(bytes, file.name);
      } else {
        callbacks.onNotify(err instanceof Error ? err.message : 'Failed to import .kaalon file');
      }
    }
  });

  const htmlInput = document.createElement('input');
  htmlInput.type = 'file';
  htmlInput.accept = '.html,.htm';
  htmlInput.hidden = true;
  htmlInput.addEventListener('change', async () => {
    const file = htmlInput.files?.[0];
    htmlInput.value = '';
    if (!file) return;
    const project = await importHtmlFile(file);
    store.loadProject(project);
    callbacks.onNotify(`Imported ${file.name}`);
  });

  const zipInput = document.createElement('input');
  zipInput.type = 'file';
  zipInput.accept = '.zip';
  zipInput.hidden = true;
  zipInput.addEventListener('change', async () => {
    const file = zipInput.files?.[0];
    zipInput.value = '';
    if (!file) return;
    const project = await importZipFile(file);
    store.loadProject(project);
    callbacks.onNotify(`Imported ${file.name}`);
  });

  const dirInput = document.createElement('input');
  dirInput.type = 'file';
  dirInput.setAttribute('webkitdirectory', '');
  dirInput.multiple = true;
  dirInput.hidden = true;
  dirInput.addEventListener('change', async () => {
    if (!dirInput.files || dirInput.files.length === 0) return;
    const project = await importDirectoryFiles(dirInput.files);
    dirInput.value = '';
    store.loadProject(project);
    callbacks.onNotify(`Imported folder (${project.pages.length} page(s))`);
  });

  // Import Dropdown
  const importWrap = document.createElement('div');
  importWrap.className = 'dropdown-wrap';
  const importBtn = document.createElement('button');
  importBtn.type = 'button';
  importBtn.className = 'tb-btn';
  importBtn.title = 'Import Project';
  importBtn.appendChild(createIcon('import', 14));
  const importLbl = document.createElement('span');
  importLbl.className = 'tb-label';
  importLbl.textContent = 'Import';
  importBtn.appendChild(importLbl);
  const importMenu = document.createElement('div');
  importMenu.className = 'dropdown-menu';
  importMenu.hidden = true;

  if (edition === 'desktop') {
    const openLocalBtn = document.createElement('button');
    openLocalBtn.type = 'button';
    openLocalBtn.className = 'dropdown-item';
    openLocalBtn.textContent = 'Open Local Folder...';
    openLocalBtn.addEventListener('click', async () => {
      importMenu.hidden = true;
      try {
        const res = await openFolderDesktop();
        if (res) {
          store.loadProject(res.project, res.dirPath);
          callbacks.onNotify(`Opened ${res.dirPath}`);
        }
      } catch (err) {
        callbacks.onNotify(`Open failed: ${String(err)}`);
      }
    });
    importMenu.appendChild(openLocalBtn);
  }

  const impKeyBtn = document.createElement('button');
  impKeyBtn.type = 'button';
  impKeyBtn.className = 'dropdown-item';
  impKeyBtn.textContent = 'Import .kaalon Key File...';
  impKeyBtn.addEventListener('click', () => {
    importMenu.hidden = true;
    kaalonKeyInput.click();
  });

  const impFolderBtn = document.createElement('button');
  impFolderBtn.type = 'button';
  impFolderBtn.className = 'dropdown-item';
  impFolderBtn.textContent = 'Import Folder...';
  impFolderBtn.addEventListener('click', () => {
    importMenu.hidden = true;
    dirInput.click();
  });

  const impZipBtn = document.createElement('button');
  impZipBtn.type = 'button';
  impZipBtn.className = 'dropdown-item';
  impZipBtn.textContent = 'Import .zip Archive...';
  impZipBtn.addEventListener('click', () => {
    importMenu.hidden = true;
    zipInput.click();
  });

  const impHtmlBtn = document.createElement('button');
  impHtmlBtn.type = 'button';
  impHtmlBtn.className = 'dropdown-item';
  impHtmlBtn.textContent = 'Import .html File...';
  impHtmlBtn.addEventListener('click', () => {
    importMenu.hidden = true;
    htmlInput.click();
  });

  importMenu.append(impKeyBtn, impFolderBtn, impZipBtn, impHtmlBtn);
  document.body.appendChild(importMenu);
  importWrap.append(importBtn);

  // Export Dropdown
  const exportWrap = document.createElement('div');
  exportWrap.className = 'dropdown-wrap';
  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'tb-btn tb-btn-primary';
  exportBtn.title = 'Export Project';
  exportBtn.appendChild(createIcon('export', 14));
  const exportLbl = document.createElement('span');
  exportLbl.className = 'tb-label';
  exportLbl.textContent = 'Export';
  exportBtn.appendChild(exportLbl);
  const exportMenu = document.createElement('div');
  exportMenu.className = 'dropdown-menu';
  exportMenu.hidden = true;

  if (edition === 'desktop') {
    const saveLocalBtn = document.createElement('button');
    saveLocalBtn.type = 'button';
    saveLocalBtn.className = 'dropdown-item';
    saveLocalBtn.textContent = 'Save to Local Folder...';
    saveLocalBtn.addEventListener('click', async () => {
      exportMenu.hidden = true;
      try {
        const st = store.getState();
        const res = await saveFolderDesktop(st.project, st.currentDirPath);
        if (res) {
          store.setCurrentDirPath(res.dirPath);
          callbacks.onNotify(`Saved ${res.writtenCount} files to ${res.dirPath}`);
        }
      } catch (err) {
        callbacks.onNotify(`Save failed: ${String(err)}`);
      }
    });
    exportMenu.appendChild(saveLocalBtn);
  }

  const expKeyBtn = document.createElement('button');
  expKeyBtn.type = 'button';
  expKeyBtn.className = 'dropdown-item';
  expKeyBtn.textContent = 'Export Encrypted .kaalon...';
  expKeyBtn.addEventListener('click', () => {
    exportMenu.hidden = true;
    callbacks.onOpenExportKeyModal();
  });

  const expZipBtn = document.createElement('button');
  expZipBtn.type = 'button';
  expZipBtn.className = 'dropdown-item';
  expZipBtn.textContent = 'Export Project (.zip — Recommended)';
  expZipBtn.addEventListener('click', async () => {
    exportMenu.hidden = true;
    await exportProjectZip(store.getState().project);
    callbacks.onNotify('Exported project .zip');
  });

  const expHtmlBtn = document.createElement('button');
  expHtmlBtn.type = 'button';
  expHtmlBtn.className = 'dropdown-item';
  expHtmlBtn.textContent = 'Standalone Single .html (Not Recommended)';
  expHtmlBtn.addEventListener('click', () => {
    exportMenu.hidden = true;
    const st = store.getState();
    exportSingleHtml(st.project, st.activePageId);
    callbacks.onNotify(
      'Exported standalone .html (inline CSS/JS). Use .zip or folder export for multi-page sites.'
    );
  });

  const guideRow = document.createElement('label');
  guideRow.className = 'dropdown-check-row';
  const guideChk = document.createElement('input');
  guideChk.type = 'checkbox';
  guideChk.className = 'k-switch';
  guideChk.addEventListener('change', () => {
    store.setIncludeCodeGuides(guideChk.checked);
  });
  const guideTxt = document.createElement('span');
  guideTxt.textContent = 'Include Code Guides';
  guideRow.append(guideChk, guideTxt);

  const expBackendBtn = document.createElement('button');
  expBackendBtn.type = 'button';
  expBackendBtn.className = 'dropdown-item';
  expBackendBtn.textContent = 'Export Backend (PHP, Laravel, Ruby...)';
  expBackendBtn.addEventListener('click', () => {
    exportMenu.hidden = true;
    callbacks.onOpenDepsModal?.('backend');
  });

  exportMenu.append(expKeyBtn, expZipBtn, expBackendBtn, expHtmlBtn, guideRow);
  document.body.appendChild(exportMenu);
  exportWrap.append(exportBtn);

  // More Tools Dropdown (keeps title bar clean and adaptive on smaller screens)
  const moreMenu = document.createElement('div');
  moreMenu.className = 'dropdown-menu';
  moreMenu.hidden = true;

  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'tb-btn tb-icon-btn tb-flat';
  moreBtn.title = 'More Studio Tools & Documentation';
  moreBtn.ariaLabel = 'More Tools';
  moreBtn.appendChild(createIcon('more-horiz', 15));

  const addMoreItem = (label: string, onClick: () => void): HTMLButtonElement => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dropdown-item';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      closeMenus();
      onClick();
    });
    moreMenu.appendChild(btn);
    return btn;
  };

  addMoreItem('Immersive Quick-Insert (Ctrl+Shift+K)', () => callbacks.onToggleQuickInsert?.());
  addMoreItem('Visual Logic Blocks...', () => callbacks.onOpenLogicStudio());
  addMoreItem('AI Studio & BYOK Controller...', () => callbacks.onOpenAiStudio?.());
  addMoreItem('Security & Vulnerability Scanner...', () => callbacks.onOpenSecurityModal?.());
  if (callbacks.onOpenEnterpriseModal) {
    addMoreItem('Site Suite (Tokens, Domains, Cookies)... (Ctrl+Shift+E)', () => callbacks.onOpenEnterpriseModal?.());
  }
  addMoreItem('Packages, Cloudflare & Custom DB...', () => callbacks.onOpenDepsModal?.());
  addMoreItem('Terminal & Background Tasks (Ctrl+`)', () => callbacks.onToggleTerminal());
  addMoreItem('Command Palette (Ctrl+K)', () => callbacks.onOpenPalette());

  const menuSep = document.createElement('div');
  menuSep.className = 'dropdown-sep';
  moreMenu.appendChild(menuSep);

  addMoreItem('Kaalon Academy (Course)', () => callbacks.onOpenDocsModal('course'));
  addMoreItem('Help Center & FAQ', () => callbacks.onOpenDocsModal('help'));
  if (callbacks.onOpenSettings) {
    addMoreItem('Settings & Custom Key... (Ctrl+,)', () => callbacks.onOpenSettings?.());
  }
  const themeMenuItem = addMoreItem('Switch Theme', () => {
    const next = store.getState().theme === 'obsidian' ? 'light' : 'obsidian';
    store.setTheme(next);
  });

  document.body.appendChild(moreMenu);

  function positionMenu(menu: HTMLElement, anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 6)}px`;
    menu.hidden = false;
    const mRect = menu.getBoundingClientRect();
    const desiredLeft = rect.right - mRect.width;
    const clampedLeft = Math.max(8, Math.min(desiredLeft, window.innerWidth - mRect.width - 8));
    menu.style.left = `${Math.round(clampedLeft)}px`;
  }

  function positionMenuLeft(menu: HTMLElement, anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    menu.style.top = `${Math.round(rect.bottom + 6)}px`;
    menu.hidden = false;
    const mRect = menu.getBoundingClientRect();
    const clampedLeft = Math.max(8, Math.min(rect.left, window.innerWidth - mRect.width - 8));
    menu.style.left = `${Math.round(clampedLeft)}px`;
  }

  importBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = importMenu.hidden;
    closeMenus();
    if (opening) positionMenu(importMenu, importBtn);
  });

  exportBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = exportMenu.hidden;
    closeMenus();
    if (opening) positionMenu(exportMenu, exportBtn);
  });

  moreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = moreMenu.hidden;
    closeMenus();
    if (opening) positionMenu(moreMenu, moreBtn);
  });

  const desktopFileMenu = document.createElement('div');
  desktopFileMenu.className = 'dropdown-menu';
  desktopFileMenu.hidden = true;
  document.body.appendChild(desktopFileMenu);

  const desktopHelpMenu = document.createElement('div');
  desktopHelpMenu.className = 'dropdown-menu';
  desktopHelpMenu.hidden = true;
  document.body.appendChild(desktopHelpMenu);

  const closeMenus = () => {
    importMenu.hidden = true;
    exportMenu.hidden = true;
    moreMenu.hidden = true;
    deviceOsMenu.hidden = true;
    workspaceMenu.hidden = true;
    pagePickerMenu.hidden = true;
    viewSimMenu.hidden = true;
    desktopFileMenu.hidden = true;
    desktopHelpMenu.hidden = true;
  };

  document.addEventListener('click', (e) => {
    const t = e.target as Node | null;
    if (
      t &&
      (importMenu.contains(t) ||
        exportMenu.contains(t) ||
        moreMenu.contains(t) ||
        deviceOsMenu.contains(t) ||
        workspaceMenu.contains(t) ||
        pagePickerMenu.contains(t) ||
        viewSimMenu.contains(t) ||
        desktopFileMenu.contains(t) ||
        desktopHelpMenu.contains(t))
    ) {
      return;
    }
    closeMenus();
  });
  window.addEventListener('resize', closeMenus);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenus();
  });

  const utilDivider = document.createElement('span');
  utilDivider.className = 'tb-divider';

  const backToEditorBtn = document.createElement('button');
  backToEditorBtn.type = 'button';
  backToEditorBtn.className = 'tb-btn tb-flat tb-back-editor-btn';
  backToEditorBtn.title = 'Return to Visual Page Editor';
  backToEditorBtn.appendChild(createIcon('layout', 14));
  const backEditorLbl = document.createElement('span');
  backEditorLbl.className = 'tb-label';
  backEditorLbl.textContent = 'Editor';
  backToEditorBtn.appendChild(backEditorLbl);
  backToEditorBtn.addEventListener('click', () => store.setStudioView('editor'));

  rightGroup.append(
    undoBtn,
    redoBtn,
    backToEditorBtn,
    themeToggleBtn,
    inspectorBtn,
    utilDivider,
    serverBtn,
    publishVpsBtn,
    importWrap,
    exportWrap,
    moreBtn,
    kaalonKeyInput,
    htmlInput,
    zipInput,
    dirInput
  );

  // Render either Native Desktop 2-row Header (OS Titlebar + Editor Command Bar) or Web Floating Topbar
  let desktopTitleEl: HTMLSpanElement | null = null;
  let desktopSubbarEl: HTMLDivElement | null = null;

  if (edition === 'desktop') {
    const winControls = document.createElement('div');
    winControls.className = 'native-win-controls';

    const minBtn = document.createElement('button');
    minBtn.type = 'button';
    minBtn.className = 'native-win-btn';
    minBtn.title = 'Minimize';
    minBtn.ariaLabel = 'Minimize window';
    minBtn.textContent = '\uE921';
    minBtn.addEventListener('click', async () => {
      if (!isTauriRuntime) return;
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().minimize();
    });

    const maxBtn = document.createElement('button');
    maxBtn.type = 'button';
    maxBtn.className = 'native-win-btn';
    maxBtn.title = 'Maximize / Restore';
    maxBtn.ariaLabel = 'Maximize or restore window';
    maxBtn.textContent = '\uE922';

    const syncMaxGlyph = async () => {
      if (!isTauriRuntime) return;
      try {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        const maximized = await getCurrentWindow().isMaximized();
        maxBtn.textContent = maximized ? '\uE923' : '\uE922';
      } catch {
        // Ignore non-Tauri preview
      }
    };

    maxBtn.addEventListener('click', async () => {
      if (!isTauriRuntime) return;
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().toggleMaximize();
      await syncMaxGlyph();
    });

    if (isTauriRuntime) {
      window.addEventListener('resize', () => {
        void syncMaxGlyph();
      });
      void syncMaxGlyph();
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'native-win-btn native-win-close';
    closeBtn.title = 'Close';
    closeBtn.ariaLabel = 'Close window';
    closeBtn.textContent = '\uE8BB';
    closeBtn.addEventListener('click', async () => {
      if (!isTauriRuntime) return;
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().close();
    });

    winControls.append(minBtn, maxBtn, closeBtn);

    // Build native File dropdown
    const addDesktopFileItem = (label: string, onClick: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item';
      b.textContent = label;
      b.addEventListener('click', () => {
        closeMenus();
        onClick();
      });
      desktopFileMenu.appendChild(b);
    };
    const addDesktopFileSep = () => {
      const s = document.createElement('div');
      s.className = 'dropdown-sep';
      desktopFileMenu.appendChild(s);
    };
    addDesktopFileItem('Open Local Folder...', async () => {
      try {
        const res = await openFolderDesktop();
        if (res) {
          store.loadProject(res.project, res.dirPath);
          callbacks.onNotify(`Opened ${res.dirPath}`);
        }
      } catch (err) {
        callbacks.onNotify(`Open failed: ${String(err)}`);
      }
    });
    addDesktopFileItem('Save to Local Folder...', async () => {
      try {
        const st = store.getState();
        const res = await saveFolderDesktop(st.project, st.currentDirPath);
        if (res) {
          store.setCurrentDirPath(res.dirPath);
          callbacks.onNotify(`Saved ${res.writtenCount} files to ${res.dirPath}`);
        }
      } catch (err) {
        callbacks.onNotify(`Save failed: ${String(err)}`);
      }
    });
    addDesktopFileItem('Rename Website...', () => {
      if (store.getState().studioView !== 'editor') store.setStudioView('editor');
      requestAnimationFrame(() => {
        nameInput.focus();
        nameInput.select();
      });
    });
    addDesktopFileSep();
    addDesktopFileItem('Import .kaalon Key File...', () => kaalonKeyInput.click());
    addDesktopFileItem('Import Folder...', () => dirInput.click());
    addDesktopFileItem('Import .zip Archive...', () => zipInput.click());
    addDesktopFileItem('Import .html File...', () => htmlInput.click());
    addDesktopFileSep();
    addDesktopFileItem('Export Encrypted .kaalon...', () => callbacks.onOpenExportKeyModal());
    addDesktopFileItem('Export Project (.zip)', async () => {
      await exportProjectZip(store.getState().project);
      callbacks.onNotify('Exported project .zip');
    });
    addDesktopFileItem('Export Backend (PHP, Laravel, Ruby...)', () => callbacks.onOpenDepsModal?.('backend'));
    addDesktopFileItem('Standalone Single .html', () => {
      const st = store.getState();
      exportSingleHtml(st.project, st.activePageId);
      callbacks.onNotify('Exported standalone .html');
    });

    // Build native Help dropdown
    const addDesktopHelpItem = (label: string, onClick: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dropdown-item';
      b.textContent = label;
      b.addEventListener('click', () => {
        closeMenus();
        onClick();
      });
      desktopHelpMenu.appendChild(b);
    };
    addDesktopHelpItem('Kaalon Academy (Course)', () => callbacks.onOpenDocsModal('course'));
    addDesktopHelpItem('Help Center & FAQ', () => callbacks.onOpenDocsModal('help'));
    if (callbacks.onOpenSettings) {
      const sep = document.createElement('div');
      sep.className = 'dropdown-sep';
      desktopHelpMenu.appendChild(sep);
      addDesktopHelpItem('Settings & Custom Key... (Ctrl+,)', () => callbacks.onOpenSettings?.());
    }

    const titlebar = document.createElement('header');
    titlebar.className = 'kaalon-desktop-titlebar';
    attachDesktopDrag(titlebar);

    const tbLeft = document.createElement('div');
    tbLeft.className = 'topbar-group desktop-titlebar-left';
    const desktopBrand = document.createElement('div');
    desktopBrand.className = 'desktop-brand-mark';
    desktopBrand.appendChild(createKaalonLogo(18));

    const menubar = document.createElement('nav');
    menubar.className = 'desktop-menubar';
    menubar.ariaLabel = 'Application Menu';

    const makeMenuBarItem = (label: string, menu: HTMLElement) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'desktop-menu-btn';
      b.textContent = label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = menu.hidden;
        closeMenus();
        if (opening) positionMenuLeft(menu, b);
      });
      return b;
    };
    menubar.append(
      makeMenuBarItem('File', desktopFileMenu),
      makeMenuBarItem('Workspace', workspaceMenu),
      makeMenuBarItem('Tools', moreMenu),
      makeMenuBarItem('Help', desktopHelpMenu)
    );
    tbLeft.append(desktopBrand, menubar);

    const tbCenter = document.createElement('div');
    tbCenter.className = 'desktop-titlebar-center';
    attachDesktopDrag(tbCenter);
    desktopTitleEl = document.createElement('span');
    desktopTitleEl.className = 'desktop-window-title';
    tbCenter.appendChild(desktopTitleEl);

    const tbRight = document.createElement('div');
    tbRight.className = 'topbar-group desktop-titlebar-right';
    tbRight.append(backToEditorBtn, themeToggleBtn, winControls);

    titlebar.append(tbLeft, tbCenter, tbRight);

    // Row 2: Editor Command Bar (only visible inside Visual Page Editor)
    desktopSubbarEl = document.createElement('div');
    desktopSubbarEl.className = 'kaalon-desktop-subbar';

    const subLeft = document.createElement('div');
    subLeft.className = 'topbar-group topbar-left';
    subLeft.append(editorToolsWrap);

    const subRight = document.createElement('div');
    subRight.className = 'topbar-group topbar-right';
    subRight.append(
      undoBtn,
      redoBtn,
      inspectorBtn,
      utilDivider,
      serverBtn,
      publishVpsBtn,
      exportWrap,
      kaalonKeyInput,
      htmlInput,
      zipInput,
      dirInput
    );

    desktopSubbarEl.append(subLeft, centerGroup, subRight);
    bar.append(titlebar, desktopSubbarEl);
  } else {
    bar.append(leftGroup, centerGroup, rightGroup);
  }

  const sync = () => {
    const st = store.getState();
    const isEditorView = st.studioView === 'editor';
    const isToolOrConfigView =
      !isEditorView && st.studioView !== 'dashboard' && st.studioView !== 'setup';
    if (document.activeElement !== nameInput) {
      nameInput.value = st.project.manifest.name;
    }
    guideChk.checked = Boolean(st.project.manifest.includeCodeGuides);
    centerGroup.hidden = !isEditorView;
    editorToolsWrap.hidden = !isEditorView;
    wsMenuBtn.hidden = isEditorView;
    nameInput.hidden = !isEditorView;
    if (desktopSubbarEl) {
      desktopSubbarEl.hidden = !isEditorView;
    }
    if (desktopTitleEl) {
      const brandLabel = loadSettings().studioBrandName || 'Kaalon';
      const siteLabel = st.project.manifest.name || 'Untitled Site';
      const viewTitle = viewLabels[st.studioView] || 'Studio';
      desktopTitleEl.textContent = isEditorView
        ? `${brandLabel} - ${siteLabel}`
        : `${brandLabel} - ${viewTitle}`;
    }
    undoBtn.hidden = !isEditorView;
    redoBtn.hidden = !isEditorView;
    backToEditorBtn.hidden = !isToolOrConfigView;
    inspectorBtn.hidden = !isEditorView;
    inspectorBtn.classList.toggle('active', st.inspectorOpen);
    addDrawerBtn.classList.toggle('active', st.leftPanelOpen && st.leftTab === 'blocks');
    pagesDrawerBtn.classList.toggle('active', st.leftPanelOpen && st.leftTab === 'files');
    layersDrawerBtn.classList.toggle('active', st.leftPanelOpen && st.leftTab === 'layers');
    mediaDrawerBtn.classList.toggle('active', st.leftPanelOpen && st.leftTab === 'media');
    utilDivider.hidden = !isEditorView;
    serverBtn.hidden = !isEditorView;
    importWrap.hidden = !isEditorView;
    exportWrap.hidden = !isEditorView;
    if (!isEditorView) publishVpsBtn.hidden = true;
    wsMenuBtnLabel.textContent = viewLabels[st.studioView] || 'Menu';
    for (const [k, btn] of wsMenuItems) {
      btn.classList.toggle('is-selected-item', st.studioView === k);
    }
    const activePage = st.project.pages.find((p) => p.id === st.activePageId) ?? st.project.pages[0];
    pagePickerLabel.textContent = activePage?.name || 'Home';
    const viewPill = leftGroup.querySelector<HTMLElement>('[data-kaalon-view-pill]');
    if (viewPill) {
      viewPill.hidden = true;
      viewPill.textContent = activePage ? `/${activePage.filename}` : 'index.html';
    }
    const pageCrumb = leftGroup.querySelector<HTMLElement>('[data-kaalon-page-crumb]');
    if (pageCrumb) {
      pageCrumb.hidden = true;
      pageCrumb.textContent = activePage ? `/${activePage.filename}` : '';
    }
    sitePillText.textContent = 'Sites';
    const dim = resolvePresetDimensions(
      st.devicePreset,
      st.deviceOrientation,
      st.customViewportWidth,
      st.customViewportHeight
    );
    const widthDisplay =
      dim.width > 0
        ? dim.width
        : st.viewportMode === 'mobile'
          ? 390
          : st.viewportMode === 'tablet'
            ? 768
            : 1280;
    vpReadout.textContent = `${widthDisplay}px`;

    themeToggleBtn.replaceChildren(createIcon(st.theme === 'obsidian' ? 'sun' : 'moon', 15));
    themeToggleBtn.title =
      st.theme === 'obsidian' ? 'Switch to Light Studio Theme' : 'Switch to Graphite Dark Theme';

    for (const [, btn] of viewButtons) {
      btn.hidden = true;
    }
    for (const [k, btn] of vpButtons) {
      btn.className = 'seg-btn seg-icon-btn' + (st.viewportMode === k ? ' active' : '');
    }
    syncBrandTooltip();
    undoBtn.disabled = !store.canUndo();
    redoBtn.disabled = !store.canRedo();
    undoBtn.title = 'Undo (Ctrl+Z)';
    redoBtn.title = 'Redo (Ctrl+Y / Ctrl+Shift+Z)';
    themeMenuItem.textContent =
      st.theme === 'obsidian' ? 'Switch to Light Studio Theme' : 'Switch to Graphite Dark Theme';
  };

  sync();
  store.subscribe(sync);
  return bar;
}
