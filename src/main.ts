import './styles/tokens.css';
import './styles/studio.css';
import { applyAllSafeDiagnosticFixes } from './core/diagnostics';
import { applySettingsToDocument, loadSettings, subscribeSettings } from './core/settings';
import { detectEdition, openFolderDesktop, saveFolderDesktop } from './core/io';
import { initStudioHistoryRouter } from './core/router';
import { KaalonStore } from './core/state';
import { BackgroundTaskRunner } from './core/taskRunner';
import {
  createVpsLoginModal,
  loadVpsProject,
  probeVpsStatus,
  publishVpsProject,
  saveVpsProject,
} from './core/vpsClient';
import { getActiveSiteId, saveSiteProject } from './core/workspaceRegistry';
import { createCanvasStage } from './ui/canvas';
import { createAiStudioPanel } from './ui/aiStudioPanel';
import { createCodePanel } from './ui/codePanel';
import { createCommandPalette } from './ui/commandPalette';
import { createStudioContextMenu } from './ui/contextMenu';
import { installStudioCustomSelects } from './ui/customSelect';
import { createDashboardView } from './ui/dashboardView';
import { createDepsModal } from './ui/depsModal';
import { createDocsModal } from './ui/docsModal';
import { attachDraggableDrawer, type DraggableDrawerController } from './ui/drawerDrag';
import { closeBlockInfoPopover, createElementsGuideView } from './ui/elementsGuideView';
import { createEnterpriseModal } from './ui/enterpriseModal';
import { createInspector } from './ui/inspector';
import { createKeyModal } from './ui/keyModal';
import { createLeftPanel } from './ui/leftPanel';
import { createLogicStudio } from './ui/logicStudio';
import { createLogoStudio } from './ui/logoStudio';
import { createMediaIconModal } from './ui/mediaIconModal';
import { createOnboardingModal } from './ui/onboardingModal';
import { createPageEditModal } from './ui/pageEditModal';
import { createQuickInsertOverlay } from './ui/quickInsertOverlay';
import { createSecurityModal } from './ui/securityModal';
import { createServerModal } from './ui/serverModal';
import { createSettingsModal } from './ui/settingsModal';
import { createSetupView } from './ui/setupView';
import { createStudioRail } from './ui/studioRail';
import { createTemplatesModal } from './ui/templatesModal';
import { createTerminalPanel } from './ui/terminalPanel';
import { createTopbar } from './ui/topbar';
import { createVpsPanelView } from './ui/vpsPanelView';

function mountStudio(): void {
  const root = document.getElementById('app');
  if (!root) return;

  applySettingsToDocument(loadSettings());
  const store = new KaalonStore();

  const shell = document.createElement('div');
  shell.className =
    'kaalon-shell kaalon-unified-shell' +
    (detectEdition() === 'desktop' ? ' is-desktop-edition' : '');

  const toast = document.createElement('div');
  toast.className = 'kaalon-toast';
  toast.hidden = true;
  let toastTimer: number | undefined;

  const notify = (message: string) => {
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  };

  const taskRunner = new BackgroundTaskRunner();
  const keyModal = createKeyModal(store, notify);
  const serverModal = createServerModal(store, notify);
  const vpsPanelView = createVpsPanelView(store, notify);
  let openOnboardingFn = () => {};
  const settingsModal = createSettingsModal(store, notify, () => openOnboardingFn());
  const aiStudioPanel = createAiStudioPanel(store, {
    onOpenSettingsAi: () => settingsModal.open('ai'),
    onNotify: notify,
  });
  const securityModal = createSecurityModal(store, notify);
  const logoStudio = createLogoStudio(store, notify);
  const logicStudio = createLogicStudio(store, notify);
  const docsModal = createDocsModal(notify);
  let onSuiteTabRouteSync: (() => void) | undefined;
  const enterpriseModal = createEnterpriseModal(store, notify, () => {
    onSuiteTabRouteSync?.();
  });
  const historyRouter = initStudioHistoryRouter(store, {
    getActiveSuiteTab: () => enterpriseModal.getActiveTab(),
    openSuiteTab: (tabId) => enterpriseModal.open(tabId as Parameters<typeof enterpriseModal.open>[0]),
  });
  onSuiteTabRouteSync = () => historyRouter.syncRoute(true);
  const pageEditModal = createPageEditModal(store, notify);
  const terminalPanel = createTerminalPanel(store, notify, taskRunner);
  const setupView = createSetupView(store, {
    onComplete: () => store.setStudioView('editor'),
    onBack: () => store.setStudioView('dashboard'),
    onOpenBrandStudio: () => logoStudio.open(),
    onNotify: notify,
  });
  const templatesModal = createTemplatesModal(store, notify, (tplId) => setupView.open(tplId));
  const depsModal = createDepsModal(store, notify);
  const elementsGuideView = createElementsGuideView(store, notify);
  const openGuideFor = (id?: string) => {
    elementsGuideView.focusBlock(id);
    store.setStudioView('guide');
  };
  const quickInsert = createQuickInsertOverlay(store, notify, (id) => openGuideFor(id));
  const dashboardView = createDashboardView(store, taskRunner, {
    onOpenTemplatesWizard: () => templatesModal.open(),
    onOpenSetupView: (tplId) => setupView.open(tplId),
    onOpenImportFolderOrKey: () => {
      store.setStudioView('editor');
      topbar.querySelector<HTMLButtonElement>('button[title="Import Project"]')?.click();
    },
    onOpenSettings: () => settingsModal.open(),
    onNotify: notify,
  });
  const palette = createCommandPalette(store, {
    onOpenLogoStudio: () => logoStudio.open(),
    onOpenLogicStudio: () => logicStudio.open(),
    onOpenServerModal: () => serverModal.open(),
    onOpenTemplatesModal: () => templatesModal.open(),
    onToggleTerminal: () => terminalPanel.toggle(),
    onToggleQuickInsert: () => quickInsert.toggle(),
    onOpenDepsModal: () => depsModal.open(),
    onOpenDocsModal: (sec) => docsModal.open(sec),
    onOpenEnterpriseModal: (tab) => enterpriseModal.open(tab),
    onOpenSettings: () => settingsModal.open(),
  });

  let vpsConnected = false;
  let vpsSaveTimer: number | undefined;

  const topbar = createTopbar(store, {
    onNotify: notify,
    onOpenPalette: () => palette.open(),
    onOpenExportKeyModal: () => keyModal.openExport(),
    onOpenUnlockKeyModal: (bytes, filename) => keyModal.openUnlock(bytes, filename),
    onOpenServerModal: () => serverModal.open(),
    onOpenLogoStudio: () => logoStudio.open(),
    onOpenLogicStudio: () => logicStudio.open(),
    onOpenTemplatesModal: () => templatesModal.open(),
    onToggleTerminal: () => terminalPanel.toggle(),
    onToggleQuickInsert: () => quickInsert.toggle(),
    onOpenDepsModal: (tab) => depsModal.open(tab),
    onOpenDocsModal: (sec) => docsModal.open(sec),
    onOpenAiStudio: () => aiStudioPanel.open(),
    onOpenSecurityModal: () => securityModal.open(),
    onOpenEnterpriseModal: () => enterpriseModal.open(),
    onOpenSettings: () => settingsModal.open(),
    onPublishVps: async () => {
      const res = await publishVpsProject(store.getState().project);
      if (res.ok) {
        notify(`Published ${res.count} file(s) live to /`);
      } else {
        notify('Publish failed — check server authentication');
      }
    },
  });

  const hydrateFromVps = async () => {
    const remote = await loadVpsProject();
    if (remote) {
      store.loadProject(remote);
    }
    vpsConnected = true;
    topbar.dispatchEvent(new CustomEvent('kaalon:vps-ready', { detail: { connected: true } }));
    notify('Connected to Kaalon Self-Hosted Server');
  };

  const vpsLoginModal = createVpsLoginModal(() => {
    void hydrateFromVps();
  });

  const workspace = document.createElement('div');
  workspace.className = 'kaalon-workspace';

  const studioRail = createStudioRail(store, {
    onToggleQuickInsert: () => quickInsert.toggle(),
    onOpenTemplatesWizard: () => templatesModal.open(),
    onOpenLogicStudio: () => logicStudio.open(),
    onOpenDepsModal: () => depsModal.open(),
    onToggleTerminal: () => terminalPanel.toggle(),
    onOpenAiStudio: () => aiStudioPanel.open(),
    onOpenSecurityModal: () => securityModal.open(),
    onOpenEnterpriseModal: () => enterpriseModal.open(),
    onOpenServerPanel: () => vpsPanelView.open(),
    onOpenSettings: () => settingsModal.open(),
  });
  const leftPanel = createLeftPanel(store, {
    onOpenGuide: (id) => openGuideFor(id),
    onNotify: notify,
    onInspectFile: (filePath) => codePanel.openFile(filePath),
    onOpenPageEdit: (pageId) => pageEditModal.open(pageId),
  });
  const centerStage = document.createElement('main');
  centerStage.className = 'center-stage';

  const canvasStage = createCanvasStage(store, {
    onOpenLogicStudio: (stackId) => logicStudio.open(stackId),
    onNotify: notify,
  });
  const codePanel = createCodePanel(store);
  const splitResizer = document.createElement('div');
  splitResizer.className = 'split-resizer';
  splitResizer.title = 'Drag to resize code panel';

  let splitHeight = 280;
  centerStage.style.setProperty('--split-code-h', `${splitHeight}px`);
  splitResizer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = splitHeight;
    const onMove = (ev: PointerEvent) => {
      const nextH = Math.max(160, Math.min(540, startH - (ev.clientY - startY)));
      splitHeight = nextH;
      centerStage.style.setProperty('--split-code-h', `${nextH}px`);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  centerStage.append(canvasStage, splitResizer, codePanel.element);

  const mediaIconModal = createMediaIconModal(store, notify);
  const inspector = createInspector(store, notify, (opts) => mediaIconModal.open(opts));
  workspace.append(studioRail, leftPanel, centerStage, inspector);

  const leftHeader = leftPanel.querySelector<HTMLElement>('.left-panel-header');
  const inspectorHeader = inspector.querySelector<HTMLElement>('.inspector-header');
  let leftDrawerCtrl: DraggableDrawerController | undefined;
  let rightDrawerCtrl: DraggableDrawerController | undefined;
  if (leftHeader) {
    leftDrawerCtrl = attachDraggableDrawer({
      panel: leftPanel,
      handle: leftHeader,
      workspace,
      defaultSide: 'left',
      otherPanel: inspector,
      onDockChange: () => window.dispatchEvent(new Event('resize')),
    });
  }
  if (inspectorHeader) {
    rightDrawerCtrl = attachDraggableDrawer({
      panel: inspector,
      handle: inspectorHeader,
      workspace,
      defaultSide: 'right',
      otherPanel: leftPanel,
      onDockChange: () => window.dispatchEvent(new Event('resize')),
    });
  }

  const onboardingModal = createOnboardingModal(store, {
    onApplyPreferences: (prefs) => {
      if (prefs.preferredDrawerSide === 'right') {
        leftDrawerCtrl?.setDockSide('right');
        rightDrawerCtrl?.setDockSide('left');
      } else {
        leftDrawerCtrl?.setDockSide('left');
        rightDrawerCtrl?.setDockSide('right');
      }
      if (prefs.autoFixSafeDiagnostics) {
        let fixed = 0;
        store.applyProjectMutator((draft) => {
          fixed = applyAllSafeDiagnosticFixes(draft);
        });
        if (fixed > 0) notify(`Auto-resolved ${fixed} safe diagnostic issue(s)`);
      }
      window.dispatchEvent(new Event('resize'));
    },
    onNotify: notify,
  });
  openOnboardingFn = () => onboardingModal.open();

  const customSelect = installStudioCustomSelects(shell);
  const contextMenu = createStudioContextMenu(shell, store, {
    onNotify: notify,
    onOpenQuickInsert: () => quickInsert.toggle(),
    onOpenLogicStudio: (stackId) => logicStudio.open(stackId),
    onOpenEnterpriseModal: (tab) => enterpriseModal.open(tab),
    onOpenSecurityModal: () => securityModal.open(),
    onToggleTerminal: () => terminalPanel.toggle(),
    onOpenSettings: () => settingsModal.open(),
    onOpenPageEdit: (pageId) => pageEditModal.open(pageId),
    onInspectFile: (filePath) => codePanel.openFile(filePath),
    onOpenGuide: (blockId) => openGuideFor(blockId),
    onOpenServerModal: () => serverModal.open(),
    onOpenExportKeyModal: () => keyModal.openExport(),
    onOpenLivePreview: () => serverModal.openLivePreview(),
    onOpenFolder: () => {
      void openFolderDesktop().then((res) => {
        if (!res) return;
        store.loadProject(res.project, res.dirPath);
        store.setStudioView('editor');
        notify(`Opened folder ${res.dirPath}`);
      });
    },
    onSaveFolder: () => {
      const st = store.getState();
      void saveFolderDesktop(st.project, st.currentDirPath).then((res) => {
        if (!res) return;
        store.setCurrentDirPath(res.dirPath);
        notify(`Saved ${res.writtenCount} file(s) to ${res.dirPath}`);
      });
    },
  });

  shell.append(
    topbar,
    dashboardView.element,
    setupView.element,
    workspace,
    logoStudio.element,
    elementsGuideView.element,
    palette.element,
    keyModal.element,
    serverModal.element,
    settingsModal.element,
    aiStudioPanel.element,
    securityModal.element,
    enterpriseModal.element,
    vpsPanelView.element,
    pageEditModal.element,
    mediaIconModal.element,
    logicStudio.element,
    templatesModal.element,
    depsModal.element,
    quickInsert.element,
    terminalPanel.element,
    docsModal.element,
    vpsLoginModal.element,
    onboardingModal.element,
    customSelect.element,
    contextMenu.element,
    toast
  );
  root.replaceChildren(shell);

  let registrySaveTimer: number | undefined;
  let livePreviewSyncTimer: number | undefined;
  let cachedBrandName = loadSettings().studioBrandName || 'Kaalon';
  let lastAppliedTheme = '';
  let lastAppliedRouteKey = '';

  const syncLayout = () => {
    const st = store.getState();
    if (lastAppliedTheme !== st.theme) {
      lastAppliedTheme = st.theme;
      document.documentElement.dataset.theme = st.theme;
    }
    dashboardView.element.hidden = st.studioView !== 'dashboard';
    setupView.element.hidden = st.studioView !== 'setup';
    workspace.hidden = st.studioView !== 'editor';
    shell.classList.toggle('is-editor-framed', st.studioView === 'editor');
    logoStudio.element.hidden = st.studioView !== 'brand';
    elementsGuideView.element.hidden = st.studioView !== 'guide';
    enterpriseModal.element.hidden = st.studioView !== 'suite';
    securityModal.element.hidden = st.studioView !== 'security';
    aiStudioPanel.element.hidden = st.studioView !== 'ai';
    settingsModal.element.hidden = st.studioView !== 'settings';
    vpsPanelView.element.hidden = st.studioView !== 'server-panel';

    if (st.studioView === 'dashboard') {
      dashboardView.refresh();
    } else if (st.studioView === 'setup') {
      setupView.refresh();
    } else if (st.studioView === 'guide') {
      elementsGuideView.refresh();
    } else if (st.studioView === 'suite') {
      enterpriseModal.refresh();
    } else if (st.studioView === 'security') {
      securityModal.refresh();
    } else if (st.studioView === 'ai') {
      aiStudioPanel.refresh();
    } else if (st.studioView === 'settings') {
      settingsModal.refresh();
    } else if (st.studioView === 'server-panel') {
      vpsPanelView.refresh();
    }

    workspace.classList.toggle('mode-full', st.workspaceMode === 'full');
    workspace.classList.toggle('left-collapsed', !st.leftPanelOpen);
    workspace.classList.toggle('right-collapsed', !st.inspectorOpen);
    const isSplit = st.workspaceMode === 'split';
    centerStage.classList.toggle('split-active', isSplit);
    centerStage.style.setProperty('--split-code-h', `${splitHeight}px`);

    if (typeof window !== 'undefined') {
      const fullTitle = `${cachedBrandName} - ${st.project.manifest.name || 'Untitled Site'}`;
      if (document.title !== fullTitle) {
        document.title = fullTitle;
        if (window.__TAURI_INTERNALS__) {
          void import('@tauri-apps/api/core').then(({ invoke }) =>
            invoke('set_native_titlebar_theme', { theme: st.theme }).catch(() => {})
          );
          void import('@tauri-apps/api/window').then(({ getCurrentWindow }) =>
            getCurrentWindow().setTitle(fullTitle).catch(() => {})
          );
        }
      }
    }
  };

  syncLayout();
  const initialPrefs = loadSettings();
  if (initialPrefs.preferredDrawerSide === 'right') {
    leftDrawerCtrl?.setDockSide('right');
    rightDrawerCtrl?.setDockSide('left');
  }
  if (
    typeof window !== 'undefined' &&
    !initialPrefs.onboardingCompleted &&
    !window.location.search.includes('skipOnboarding=1')
  ) {
    onboardingModal.open();
  }
  subscribeSettings(() => {
    cachedBrandName = loadSettings().studioBrandName || 'Kaalon';
    syncLayout();
  });
  store.subscribe(() => {
    syncLayout();
    const st = store.getState();
    const routeKey = `${st.studioView}|${st.activePageId}`;
    if (routeKey !== lastAppliedRouteKey) {
      lastAppliedRouteKey = routeKey;
      historyRouter.syncRoute(true);
    }
    if (livePreviewSyncTimer) window.clearTimeout(livePreviewSyncTimer);
    livePreviewSyncTimer = window.setTimeout(() => {
      void serverModal.syncIfRunning();
    }, 250);
    if (registrySaveTimer) window.clearTimeout(registrySaveTimer);
    registrySaveTimer = window.setTimeout(() => {
      saveSiteProject(store.getState().project, getActiveSiteId());
    }, 900);
    if (vpsConnected) {
      if (vpsSaveTimer) window.clearTimeout(vpsSaveTimer);
      vpsSaveTimer = window.setTimeout(() => {
        void saveVpsProject(store.getState().project);
        if (loadSettings().vpsAutoPublishOnEdit) {
          void publishVpsProject(store.getState().project);
        }
      }, 1200);
    }
  });

  if (typeof window !== 'undefined' && !window.__TAURI_INTERNALS__) {
    void probeVpsStatus().then((status) => {
      if (!status.vpsMode) return;
      if (status.authenticated) {
        void hydrateFromVps();
      } else if (store.getState().studioView !== 'server-panel') {
        vpsLoginModal.open();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement | null;
    const isInput =
      target?.tagName === 'INPUT' ||
      target?.tagName === 'TEXTAREA' ||
      target?.tagName === 'SELECT' ||
      target?.isContentEditable;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (e.shiftKey) quickInsert.toggle();
      else palette.open();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === '`') {
      e.preventDefault();
      terminalPanel.toggle();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === ',') {
      e.preventDefault();
      settingsModal.open();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      keyModal.openExport();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      logicStudio.open();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'g') {
      const selNode = store.getSelectedNode();
      if (!isInput && store.getState().studioView === 'editor' && selNode?.attrs['data-kaalon-group'] === 'true') {
        e.preventDefault();
        if (store.ungroupNode(selNode.id)) notify('Ungrouped elements');
        return;
      }
      e.preventDefault();
      openGuideFor();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'g') {
      if (!isInput && store.getState().studioView === 'editor') {
        e.preventDefault();
        const gid = store.groupSelectedNodes();
        if (gid) notify('Grouped selected elements');
        else notify('Shift+Click 2 or more elements to group');
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      enterpriseModal.open();
      return;
    }

    if (e.key === 'Escape') {
      closeBlockInfoPopover();
      palette.close();
      keyModal.close();
      serverModal.close();
      settingsModal.close();
      enterpriseModal.close();
      logicStudio.close();
      templatesModal.close();
      depsModal.close();
      quickInsert.close();
      terminalPanel.close();
      docsModal.close();
      onboardingModal.close();
      if (!isInput) store.selectNode(null);
      return;
    }

    if (isInput) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        if (store.redo()) notify('Redo');
      } else {
        if (store.undo()) notify('Undo');
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      if (store.redo()) notify('Redo');
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      const sel = store.getState().selectedNodeId;
      if (sel) {
        e.preventDefault();
        store.duplicateNode(sel);
        notify('Duplicated element');
      }
      return;
    }

    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const sel = store.getState().selectedNodeId;
      if (sel) {
        e.preventDefault();
        store.nudgeNode(sel, e.key === 'ArrowUp' ? -1 : 1);
      }
      return;
    }

    if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')
    ) {
      const sel = store.getState().selectedNodeId;
      if (sel && store.getState().studioView === 'editor') {
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        if (store.nudgeFreeNodePosition(sel, dx, dy)) {
          e.preventDefault();
          return;
        }
      }
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const sel = store.getState().selectedNodeId;
      const selNode = store.getSelectedNode();
      if (sel) {
        e.preventDefault();
        if (selNode?.attrs['data-kaalon-locked'] === 'true') {
          notify('Locked element — unlock or edit its Master in Inspector');
        } else {
          store.removeNode(sel);
        }
      }
      return;
    }
  });
}

try {
  mountStudio();
} catch (err) {
  const root = document.getElementById('app');
  if (root) {
    root.replaceChildren();
    const wrap = document.createElement('div');
    wrap.style.cssText =
      'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#16181d;color:#f1f3f7;font-family:Inter,system-ui,sans-serif;';
    const card = document.createElement('div');
    card.style.cssText =
      'max-width:480px;width:100%;padding:24px;border-radius:10px;border:1px solid #2e3342;background:#191c23;display:flex;flex-direction:column;gap:12px;';
    const h = document.createElement('h2');
    h.style.margin = '0';
    h.textContent = 'Kaalon Studio Recovery';
    const msg = document.createElement('p');
    msg.style.cssText = 'margin:0;font-size:13px;color:#a1a8b8;line-height:1.5;word-break:break-word;';
    msg.textContent = err instanceof Error ? err.message : String(err);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText =
      'align-self:flex-start;padding:8px 14px;border-radius:6px;border:none;background:#3b82f6;color:#fff;font-size:13px;font-weight:600;cursor:pointer;';
    btn.textContent = 'Reset Local Workspace & Reload';
    btn.addEventListener('click', () => {
      try {
        localStorage.removeItem('kaalon.studio.project.v1');
      } catch {
        // ignore
      }
      window.location.reload();
    });
    card.append(h, msg, btn);
    wrap.appendChild(card);
    root.appendChild(wrap);
  }
}
