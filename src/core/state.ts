import { createBlockNode, createNodeId, createSectionNode } from './blocks';
import { deleteStoredCustomPalette, saveStoredCustomPalette } from './colorPalettes';
import { sanitizeFontFamilyName, sanitizeFontStylesheetUrl } from './fonts';
import {
  getDevicePreset,
  resolvePresetDimensions,
  type DevicePresetId,
  type SimulatedOsMode,
} from './devicePresets';
import type {
  BrandDesignAsset,
  CanvasNode,
  CanvasZoom,
  CmsCollection,
  CookiePolicyConfig,
  CrmInfraConfig,
  CustomColorPaletteEntry,
  DesignTokenMap,
  DomainNetworkConfig,
  KaalonPage,
  KaalonProject,
  KaalonProtectionConfig,
  LogicBlock,
  LogicBlockAdvanced,
  LogicBlockKind,
  LogicGroup,
  LogicStack,
  LogicStackCategory,
  MediaLibraryItem,
  NodeBinding,
  NodeCustomCode,
  NodeMotion,
  NodeVisibilityRules,
  PageAccessConfig,
  PageSeoMeta,
  ProjectDependencies,
  ProjectSnapshot,
  ReusableComponent,
  SharedRegionConfig,
  SharedRegionRole,
  SharedRegionScope,
  SiteContextMenuConfig,
  SiteSeoConfig,
  SiteTrackingConfig,
  SiteTypographyConfig,
  SiteUiChromeConfig,
  StudioView,
  ThemeMode,
  ViewportMode,
  WorkspaceMode,
  PageVisibilityMode,
} from './types';

const STORAGE_KEY = 'kaalon.studio.project.v1';
const THEME_KEY = 'kaalon.studio.theme.v1';
const MAX_HISTORY = 100;

export function sanitizePageFilename(raw: string): string {
  const normalized = raw
    .replace(/\\/g, '/')
    .trim()
    .replace(/\.html?$/i, '');
  const parts = normalized
    .split('/')
    .map((seg) =>
      seg
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
    )
    .filter((seg) => Boolean(seg) && seg !== '.' && seg !== '..');
  if (parts.length === 0) return 'page.html';
  return `${parts.join('/')}.html`;
}

export function createEmptyPage(name = 'Home', filename = 'index.html'): KaalonPage {
  return {
    id: createNodeId('page'),
    name,
    filename,
    title: name === 'Home' ? 'Untitled Site' : name,
    root: {
      id: createNodeId('body'),
      tag: 'body',
      label: 'Body',
      attrs: {},
      styles: {
        desktop: {
          'min-height': '100%',
          display: 'flex',
          'flex-direction': 'column',
          background: '#0b0c10',
          color: '#f3f4f6',
        },
      },
      children: [],
    },
  };
}

export function createEmptyProject(name = 'Untitled Site'): KaalonProject {
  const now = new Date().toISOString();
  return {
    manifest: {
      schemaVersion: 1,
      name,
      createdAt: now,
      updatedAt: now,
      includeCodeGuides: false,
      backend: { kind: 'static' },
    },
    pages: [createEmptyPage('Home', 'index.html')],
    customCss: '',
    customJs: '// Kaalon project script\n',
    logicStacks: [],
    logicGroups: [],
    sharedRegions: {},
    brandAssets: [],
    designTokens: {},
    components: [],
    collections: [],
    mediaLibrary: [],
    snapshots: [],
    files: {},
  };
}

export function createStarterWireframeNodes(): CanvasNode[] {
  const header = createSectionNode('navbar-pro') ?? createBlockNode('header');
  const section = createBlockNode('section');
  const container = createBlockNode('container');
  const heading = createBlockNode('heading');
  const paragraph = createBlockNode('paragraph');
  const button = createBlockNode('button');
  const footer = createSectionNode('footer-columns') ?? createBlockNode('footer');

  if (!header || !section || !container || !heading || !paragraph || !button || !footer) {
    return [];
  }

  heading.text = 'Start building your page';
  paragraph.text = 'Drag blocks from the left panel or edit properties in the right inspector.';
  container.children.push(heading, paragraph, button);
  section.children.push(container);
  return [header, section, footer];
}

function normalizeNode(raw: unknown): CanvasNode {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<CanvasNode>;
  const tag = typeof obj.tag === 'string' && obj.tag.trim() ? obj.tag.trim() : 'div';
  const rawStyles = (obj.styles && typeof obj.styles === 'object' ? obj.styles : {}) as Partial<CanvasNode['styles']>;
  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : createNodeId(tag),
    tag,
    label: typeof obj.label === 'string' && obj.label ? obj.label : tag,
    text: typeof obj.text === 'string' ? obj.text : undefined,
    attrs: obj.attrs && typeof obj.attrs === 'object' && !Array.isArray(obj.attrs) ? obj.attrs : {},
    styles: {
      desktop:
        rawStyles.desktop && typeof rawStyles.desktop === 'object' ? rawStyles.desktop : {},
      tablet: rawStyles.tablet && typeof rawStyles.tablet === 'object' ? rawStyles.tablet : undefined,
      mobile: rawStyles.mobile && typeof rawStyles.mobile === 'object' ? rawStyles.mobile : undefined,
    },
    binding: obj.binding && typeof obj.binding === 'object' ? obj.binding : undefined,
    customCode: obj.customCode && typeof obj.customCode === 'object' ? obj.customCode : undefined,
    motion: obj.motion && typeof obj.motion === 'object' ? obj.motion : undefined,
    visibility: obj.visibility && typeof obj.visibility === 'object' ? obj.visibility : undefined,
    children: Array.isArray(obj.children) ? obj.children.map(normalizeNode) : [],
  };
}

export function normalizeProject(raw: unknown): KaalonProject {
  if (!raw || typeof raw !== 'object') return createEmptyProject();
  const obj = raw as Partial<KaalonProject>;
  const now = new Date().toISOString();
  const rawManifest = (obj.manifest && typeof obj.manifest === 'object' ? obj.manifest : {}) as Partial<KaalonProject['manifest']>;
  const pagesRaw = Array.isArray(obj.pages) && obj.pages.length > 0 ? obj.pages : [createEmptyPage()];
  const pages: KaalonPage[] = pagesRaw.map((p, idx) => {
    const pageObj = (p && typeof p === 'object' ? p : {}) as Partial<KaalonPage>;
    const root = normalizeNode(pageObj.root ?? createEmptyPage().root);
    root.tag = 'body';
    return {
      id: typeof pageObj.id === 'string' && pageObj.id ? pageObj.id : createNodeId('page'),
      name: typeof pageObj.name === 'string' && pageObj.name ? pageObj.name : idx === 0 ? 'Home' : `Page ${idx + 1}`,
      filename:
        typeof pageObj.filename === 'string' && pageObj.filename
          ? sanitizePageFilename(pageObj.filename)
          : idx === 0
            ? 'index.html'
            : `page-${idx + 1}.html`,
      title: typeof pageObj.title === 'string' ? pageObj.title : 'Untitled Site',
      paletteId: typeof pageObj.paletteId === 'string' && pageObj.paletteId.trim() ? pageObj.paletteId.trim() : undefined,
      seo: pageObj.seo && typeof pageObj.seo === 'object' ? structuredClone(pageObj.seo) : undefined,
      access: pageObj.access && typeof pageObj.access === 'object' ? structuredClone(pageObj.access) : undefined,
      root,
    };
  });

  return {
    manifest: {
      schemaVersion: 1,
      name: typeof rawManifest.name === 'string' && rawManifest.name.trim() ? rawManifest.name : 'Untitled Site',
      createdAt: typeof rawManifest.createdAt === 'string' ? rawManifest.createdAt : now,
      updatedAt: typeof rawManifest.updatedAt === 'string' ? rawManifest.updatedAt : now,
      includeCodeGuides: Boolean(rawManifest.includeCodeGuides),
      dependencies: rawManifest.dependencies && typeof rawManifest.dependencies === 'object' ? rawManifest.dependencies : undefined,
      backend:
        rawManifest.backend && typeof rawManifest.backend === 'object'
          ? { kind: rawManifest.backend.kind ?? 'static', framework: rawManifest.backend.framework }
          : { kind: 'static' },
    },
    pages,
    customCss: typeof obj.customCss === 'string' ? obj.customCss : '',
    customJs: typeof obj.customJs === 'string' ? obj.customJs : '',
    logicStacks: Array.isArray(obj.logicStacks) ? obj.logicStacks : [],
    logicGroups: Array.isArray(obj.logicGroups) ? obj.logicGroups : [],
    sharedRegions:
      obj.sharedRegions && typeof obj.sharedRegions === 'object' && !Array.isArray(obj.sharedRegions)
        ? structuredClone(obj.sharedRegions)
        : {},
    brandAssets: Array.isArray(obj.brandAssets) ? structuredClone(obj.brandAssets) : [],
    designTokens:
      obj.designTokens && typeof obj.designTokens === 'object' && !Array.isArray(obj.designTokens)
        ? structuredClone(obj.designTokens)
        : {},
    components: Array.isArray(obj.components) ? structuredClone(obj.components) : [],
    collections: Array.isArray(obj.collections) ? structuredClone(obj.collections) : [],
    seo: obj.seo && typeof obj.seo === 'object' ? structuredClone(obj.seo) : undefined,
    tracking: obj.tracking && typeof obj.tracking === 'object' ? structuredClone(obj.tracking) : undefined,
    cookiePolicy: obj.cookiePolicy && typeof obj.cookiePolicy === 'object' ? structuredClone(obj.cookiePolicy) : undefined,
    mediaLibrary: Array.isArray(obj.mediaLibrary) ? structuredClone(obj.mediaLibrary) : [],
    domains: obj.domains && typeof obj.domains === 'object' ? structuredClone(obj.domains) : undefined,
    siteContextMenu:
      obj.siteContextMenu && typeof obj.siteContextMenu === 'object'
        ? structuredClone(obj.siteContextMenu)
        : undefined,
    uiChrome:
      obj.uiChrome && typeof obj.uiChrome === 'object'
        ? structuredClone(obj.uiChrome)
        : undefined,
    colorTheme:
      obj.colorTheme && typeof obj.colorTheme === 'object'
        ? structuredClone(obj.colorTheme)
        : undefined,
    typography:
      obj.typography && typeof obj.typography === 'object'
        ? structuredClone(obj.typography)
        : undefined,
    protection:
      obj.protection && typeof obj.protection === 'object'
        ? structuredClone(obj.protection)
        : undefined,
    snapshots: Array.isArray(obj.snapshots) ? structuredClone(obj.snapshots) : [],
    files: obj.files && typeof obj.files === 'object' && !Array.isArray(obj.files) ? obj.files : {},
  };
}

function cloneProject(project: KaalonProject): KaalonProject {
  return structuredClone(project);
}

export function findNodeById(root: CanvasNode, id: string): CanvasNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

export function findParentById(
  root: CanvasNode,
  targetId: string
): { parent: CanvasNode; index: number } | null {
  for (let i = 0; i < root.children.length; i++) {
    if (root.children[i].id === targetId) {
      return { parent: root, index: i };
    }
    const nested = findParentById(root.children[i], targetId);
    if (nested) return nested;
  }
  return null;
}

function isDescendant(root: CanvasNode, targetId: string): boolean {
  if (root.id === targetId) return true;
  return root.children.some((c) => isDescendant(c, targetId));
}

function cloneNodeWithNewIds(node: CanvasNode): CanvasNode {
  return {
    ...structuredClone(node),
    id: createNodeId(node.tag),
    children: node.children.map(cloneNodeWithNewIds),
  };
}

function hasAnyFreeRoamNode(node: CanvasNode): boolean {
  if (
    node.attrs['data-kaalon-free'] === 'true' ||
    node.styles.desktop.position === 'absolute' ||
    node.styles.tablet?.position === 'absolute' ||
    node.styles.mobile?.position === 'absolute'
  ) {
    return true;
  }
  return node.children.some(hasAnyFreeRoamNode);
}

function resetFreeRoamTree(node: CanvasNode): boolean {
  let changed = false;
  const hadFreeAttr = node.attrs['data-kaalon-free'] === 'true';
  const hasAbsolute =
    node.styles.desktop.position === 'absolute' ||
    node.styles.tablet?.position === 'absolute' ||
    node.styles.mobile?.position === 'absolute';

  if (hadFreeAttr || hasAbsolute) {
    const hadAutoWidth = node.attrs['data-kaalon-free-auto-w'] === 'true';
    delete node.attrs['data-kaalon-free'];
    delete node.attrs['data-kaalon-free-auto-w'];
    for (const bucket of [node.styles.desktop, node.styles.tablet, node.styles.mobile]) {
      if (!bucket) continue;
      if (hadFreeAttr || bucket.position === 'absolute') {
        delete bucket.position;
        delete bucket.left;
        delete bucket.top;
        delete bucket.right;
        delete bucket.bottom;
        if (hadFreeAttr && bucket.margin === '0') {
          delete bucket.margin;
        }
        if (hadAutoWidth) {
          delete bucket.width;
        }
      }
    }
    changed = true;
  }

  for (const child of node.children) {
    if (resetFreeRoamTree(child)) {
      changed = true;
    }
  }
  return changed;
}

export interface StudioState {
  project: KaalonProject;
  activePageId: string;
  selectedNodeId: string | null;
  selectedNodeIds: string[];
  studioView: StudioView;
  workspaceMode: WorkspaceMode;
  viewportMode: ViewportMode;
  devicePreset: DevicePresetId;
  simulatedOs: SimulatedOsMode;
  deviceOrientation: 'portrait' | 'landscape';
  showDeviceFrame: boolean;
  previewVisibilityGates: boolean;
  customViewportWidth: number;
  customViewportHeight: number;
  simColorScheme: 'inherit' | 'light' | 'dark';
  simReducedMotion: boolean;
  simTouchTargets: boolean;
  canvasZoom: CanvasZoom;
  theme: ThemeMode;
  leftTab: 'blocks' | 'layers' | 'media' | 'files';
  leftPanelOpen: boolean;
  inspectorOpen: boolean;
  freeRoamMode: boolean;
  currentDirPath: string | null;
}

type Listener = (state: StudioState) => void;

export class KaalonStore {
  private state: StudioState;
  private undoStack: KaalonProject[] = [];
  private redoStack: KaalonProject[] = [];
  private listeners = new Set<Listener>();
  private persistTimer: number | null = null;

  constructor(initialProject?: KaalonProject) {
    const loaded = initialProject ? normalizeProject(initialProject) : this.loadFromStorage() ?? createEmptyProject();
    const savedTheme = this.loadTheme();
    this.state = {
      project: loaded,
      activePageId: loaded.pages[0]?.id ?? '',
      selectedNodeId: null,
      selectedNodeIds: [],
      studioView: 'editor',
      workspaceMode: 'canvas',
      viewportMode: 'desktop',
      devicePreset: 'desktop-fluid',
      simulatedOs: 'auto',
      deviceOrientation: 'portrait',
      showDeviceFrame: true,
      previewVisibilityGates: true,
      customViewportWidth: 1280,
      customViewportHeight: 800,
      simColorScheme: 'inherit',
      simReducedMotion: false,
      simTouchTargets: false,
      canvasZoom: 'fit',
      theme: savedTheme,
      leftTab: 'blocks',
      leftPanelOpen: false,
      inspectorOpen: false,
      freeRoamMode: true,
      currentDirPath: null,
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', () => {
        if (this.persistTimer !== null) {
          window.clearTimeout(this.persistTimer);
          this.persistTimer = null;
          this.flushPersist();
        }
      });
    }
  }

  private loadTheme(): ThemeMode {
    try {
      const t = localStorage.getItem(THEME_KEY);
      if (t === 'light' || t === 'obsidian') return t;
    } catch {
      // Ignore storage errors
    }
    return 'obsidian';
  }

  private loadFromStorage(): KaalonProject | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && Array.isArray((parsed as KaalonProject).pages)) {
        return normalizeProject(parsed);
      }
    } catch {
      return null;
    }
    return null;
  }

  private flushPersist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state.project));
    } catch {
      // Ignore quota errors
    }
  }

  private persist(): void {
    if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
      if (this.persistTimer !== null) {
        window.clearTimeout(this.persistTimer);
      }
      this.persistTimer = window.setTimeout(() => {
        this.persistTimer = null;
        this.flushPersist();
      }, 200);
      return;
    }
    this.flushPersist();
  }

  getState(): StudioState {
    return this.state;
  }

  getActivePage(): KaalonPage {
    return (
      this.state.project.pages.find((p) => p.id === this.state.activePageId) ??
      this.state.project.pages[0]
    );
  }

  getSelectedNode(): CanvasNode | null {
    if (!this.state.selectedNodeId) return null;
    return findNodeById(this.getActivePage().root, this.state.selectedNodeId);
  }

  getSelectedNodes(): CanvasNode[] {
    const root = this.getActivePage().root;
    const out: CanvasNode[] = [];
    for (const id of this.state.selectedNodeIds) {
      const found = findNodeById(root, id);
      if (found) out.push(found);
    }
    if (out.length === 0 && this.state.selectedNodeId) {
      const single = findNodeById(root, this.state.selectedNodeId);
      if (single) out.push(single);
    }
    return out;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private commitProjectMutation(
    mutator: (draft: KaalonProject) => void,
    statePatch?: Partial<StudioState>
  ): void {
    this.undoStack.push(cloneProject(this.state.project));
    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift();
    }
    this.redoStack = [];

    const draft = cloneProject(this.state.project);
    mutator(draft);
    syncSharedRegionsInDraft(draft);
    draft.manifest.updatedAt = new Date().toISOString();
    this.state = { ...this.state, ...(statePatch ?? {}), project: draft };
    this.persist();
    this.emit();
  }

  undo(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.redoStack.push(cloneProject(this.state.project));
    const pageExists = prev.pages.some((p) => p.id === this.state.activePageId);
    const activePageId = pageExists ? this.state.activePageId : (prev.pages[0]?.id ?? '');
    this.state = {
      ...this.state,
      project: prev,
      activePageId,
      selectedNodeId: null,
      selectedNodeIds: [],
    };
    this.persist();
    this.emit();
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push(cloneProject(this.state.project));
    const pageExists = next.pages.some((p) => p.id === this.state.activePageId);
    const activePageId = pageExists ? this.state.activePageId : (next.pages[0]?.id ?? '');
    this.state = {
      ...this.state,
      project: next,
      activePageId,
      selectedNodeId: null,
      selectedNodeIds: [],
    };
    this.persist();
    this.emit();
    return true;
  }

  setWorkspaceMode(workspaceMode: WorkspaceMode): void {
    this.state = { ...this.state, workspaceMode };
    this.emit();
  }

  setStudioView(studioView: StudioView): void {
    this.state = { ...this.state, studioView };
    this.emit();
  }

  setViewportMode(viewportMode: ViewportMode): void {
    const curPreset = getDevicePreset(this.state.devicePreset);
    const nextPreset: DevicePresetId =
      curPreset.viewport === viewportMode
        ? this.state.devicePreset
        : viewportMode === 'desktop'
          ? 'desktop-fluid'
          : viewportMode === 'tablet'
            ? 'ipad-mini'
            : 'iphone-16-pro';
    this.state = { ...this.state, viewportMode, devicePreset: nextPreset };
    this.emit();
  }

  setDevicePreset(devicePreset: DevicePresetId): void {
    const resolved = resolvePresetDimensions(
      devicePreset,
      this.state.deviceOrientation,
      this.state.customViewportWidth,
      this.state.customViewportHeight
    );
    const def = getDevicePreset(devicePreset);
    this.state = {
      ...this.state,
      devicePreset,
      viewportMode: devicePreset === 'custom' ? resolved.viewport : def.viewport,
    };
    this.emit();
  }

  setCustomViewportSize(width: number, height: number): void {
    const w = Math.max(280, Math.min(3840, Math.round(width || 1280)));
    const h = Math.max(360, Math.min(2400, Math.round(height || 800)));
    const resolved = resolvePresetDimensions('custom', this.state.deviceOrientation, w, h);
    this.state = {
      ...this.state,
      devicePreset: 'custom',
      customViewportWidth: w,
      customViewportHeight: h,
      viewportMode: resolved.viewport,
    };
    this.emit();
  }

  setSimColorScheme(simColorScheme: 'inherit' | 'light' | 'dark'): void {
    this.state = { ...this.state, simColorScheme };
    this.emit();
  }

  setSimReducedMotion(simReducedMotion: boolean): void {
    this.state = { ...this.state, simReducedMotion };
    this.emit();
  }

  setSimTouchTargets(simTouchTargets: boolean): void {
    this.state = { ...this.state, simTouchTargets };
    this.emit();
  }

  setSimulatedOs(simulatedOs: SimulatedOsMode): void {
    this.state = { ...this.state, simulatedOs };
    this.emit();
  }

  toggleDeviceOrientation(): void {
    const deviceOrientation =
      this.state.deviceOrientation === 'portrait' ? 'landscape' : 'portrait';
    this.state = { ...this.state, deviceOrientation };
    this.emit();
  }

  setShowDeviceFrame(showDeviceFrame: boolean): void {
    this.state = { ...this.state, showDeviceFrame };
    this.emit();
  }

  setPreviewVisibilityGates(previewVisibilityGates: boolean): void {
    this.state = { ...this.state, previewVisibilityGates };
    this.emit();
  }

  toggleNodeViewportHidden(nodeId: string, viewport: ViewportMode): void {
    this.commitProjectMutation((draft) => {
      for (const page of draft.pages) {
        const node = findNodeById(page.root, nodeId);
        if (!node) continue;
        const vis = { ...(node.visibility ?? {}) };
        if (viewport === 'desktop') vis.hideOnDesktop = !vis.hideOnDesktop;
        else if (viewport === 'tablet') vis.hideOnTablet = !vis.hideOnTablet;
        else vis.hideOnMobile = !vis.hideOnMobile;
        node.visibility = vis;
      }
    });
  }

  setCanvasZoom(canvasZoom: CanvasZoom): void {
    this.state = { ...this.state, canvasZoom };
    this.emit();
  }

  toggleLeftPanel(force?: boolean): void {
    const leftPanelOpen = typeof force === 'boolean' ? force : !this.state.leftPanelOpen;
    this.state = { ...this.state, leftPanelOpen };
    this.emit();
  }

  toggleInspector(force?: boolean): void {
    const inspectorOpen = typeof force === 'boolean' ? force : !this.state.inspectorOpen;
    this.state = { ...this.state, inspectorOpen };
    this.emit();
  }

  setFreeRoamMode(enabled: boolean): void {
    if (this.state.freeRoamMode === enabled) return;
    if (!enabled && this.state.project.pages.some((p) => hasAnyFreeRoamNode(p.root))) {
      this.commitProjectMutation(
        (draft) => {
          for (const page of draft.pages) {
            resetFreeRoamTree(page.root);
          }
        },
        { freeRoamMode: false }
      );
      return;
    }
    this.state = { ...this.state, freeRoamMode: enabled };
    this.emit();
  }

  toggleFreeRoamMode(): void {
    this.setFreeRoamMode(!this.state.freeRoamMode);
  }

  private applyFreeRoamStyles(
    parentNode: CanvasNode | null,
    node: CanvasNode,
    vp: ViewportMode,
    leftPx: number,
    topPx: number,
    widthPx?: number
  ): void {
    const x = Math.round(leftPx);
    const y = Math.round(topPx);
    if (parentNode) {
      const pStyles = parentNode.styles.desktop;
      if (!pStyles.position || pStyles.position === 'static') {
        pStyles.position = 'relative';
      }
    }
    const bucket = vp === 'desktop' ? node.styles.desktop : (node.styles[vp] ??= {});
    bucket.position = 'absolute';
    bucket.left = `${x}px`;
    bucket.top = `${y}px`;
    bucket.margin = '0';
    if (widthPx !== undefined && widthPx > 0 && !bucket.width && !node.styles.desktop.width) {
      bucket.width = `${Math.round(widthPx)}px`;
      node.attrs['data-kaalon-free-auto-w'] = 'true';
    }
    node.attrs['data-kaalon-free'] = 'true';
  }

  commitFreeRoamPosition(nodeId: string, leftPx: number, topPx: number, widthPx?: number): void {
    const vp = this.state.viewportMode;
    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const info = findParentById(page.root, nodeId);
        const node = info ? info.parent.children[info.index] : findNodeById(page.root, nodeId);
        if (!node) return;
        this.applyFreeRoamStyles(info?.parent ?? null, node, vp, leftPx, topPx, widthPx);
      },
      { selectedNodeId: nodeId, selectedNodeIds: [nodeId] }
    );
  }

  insertFreeRoamNode(
    node: CanvasNode,
    parentId: string | undefined,
    leftPx: number,
    topPx: number,
    widthPx?: number
  ): void {
    const vp = this.state.viewportMode;
    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const target = parentId ? findNodeById(page.root, parentId) ?? page.root : page.root;
        target.children.push(node);
        this.applyFreeRoamStyles(target, node, vp, leftPx, topPx, widthPx);
      },
      { selectedNodeId: node.id, selectedNodeIds: [node.id] }
    );
  }

  moveAndPositionFreeRoamNode(
    nodeId: string,
    targetParentId: string,
    leftPx: number,
    topPx: number,
    widthPx?: number
  ): boolean {
    const activePage = this.getActivePage();
    if (nodeId === activePage.root.id) return false;
    const activeNode = findNodeById(activePage.root, nodeId);
    if (!activeNode || isDescendant(activeNode, targetParentId)) return false;

    const vp = this.state.viewportMode;
    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const origin = findParentById(page.root, nodeId);
        if (!origin) return;
        const [removed] = origin.parent.children.splice(origin.index, 1);
        const destParent = findNodeById(page.root, targetParentId) ?? page.root;
        destParent.children.push(removed);
        this.applyFreeRoamStyles(destParent, removed, vp, leftPx, topPx, widthPx);
      },
      { selectedNodeId: nodeId, selectedNodeIds: [nodeId] }
    );
    return true;
  }

  /**
   * Moves an existing node into a structured Grid/Flex layout container and clears
   * any Free Roam absolute coordinates on that node so it participates in layout tracks.
   */
  moveNodeIntoLayout(nodeId: string, targetParentId: string, targetIndex?: number): boolean {
    const activePage = this.getActivePage();
    if (nodeId === activePage.root.id) return false;
    const activeNode = findNodeById(activePage.root, nodeId);
    if (!activeNode || isDescendant(activeNode, targetParentId)) return false;

    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const origin = findParentById(page.root, nodeId);
        if (!origin) return;
        const [removed] = origin.parent.children.splice(origin.index, 1);
        const destParent = findNodeById(page.root, targetParentId) ?? page.root;
        let idx =
          targetIndex === undefined
            ? destParent.children.length
            : Math.max(0, Math.min(targetIndex, destParent.children.length));
        if (origin.parent.id === destParent.id && origin.index < idx) {
          idx = Math.max(0, idx - 1);
        }
        destParent.children.splice(idx, 0, removed);

        const hadFreeAttr = removed.attrs['data-kaalon-free'] === 'true';
        const hadAutoWidth = removed.attrs['data-kaalon-free-auto-w'] === 'true';
        delete removed.attrs['data-kaalon-free'];
        delete removed.attrs['data-kaalon-free-auto-w'];
        for (const bucket of [removed.styles.desktop, removed.styles.tablet, removed.styles.mobile]) {
          if (!bucket) continue;
          if (hadFreeAttr || bucket.position === 'absolute') {
            delete bucket.position;
            delete bucket.left;
            delete bucket.top;
            delete bucket.right;
            delete bucket.bottom;
            if (hadFreeAttr && bucket.margin === '0') {
              delete bucket.margin;
            }
            if (hadAutoWidth) {
              delete bucket.width;
            }
          }
        }
      },
      { selectedNodeId: nodeId, selectedNodeIds: [nodeId] }
    );
    return true;
  }

  commitFreeRoamResponsivePosition(
    nodeId: string,
    patch: {
      left?: string;
      right?: string;
      top?: string;
      bottom?: string;
      width?: string;
      height?: string;
      transform?: string;
    },
    autoWidth = false
  ): void {
    const vp = this.state.viewportMode;
    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const info = findParentById(page.root, nodeId);
        const node = info ? info.parent.children[info.index] : findNodeById(page.root, nodeId);
        if (!node) return;
        if (info?.parent) {
          const pStyles = info.parent.styles.desktop;
          if (!pStyles.position || pStyles.position === 'static') {
            pStyles.position = 'relative';
          }
        }
        const bucket = vp === 'desktop' ? node.styles.desktop : (node.styles[vp] ??= {});
        bucket.position = 'absolute';
        bucket.margin = '0';
        const keys: (keyof typeof patch)[] = ['left', 'right', 'top', 'bottom', 'width', 'height', 'transform'];
        for (const k of keys) {
          const val = patch[k];
          if (val === undefined) continue;
          if (val.trim() === '') delete bucket[k];
          else bucket[k] = val.trim();
        }
        node.attrs['data-kaalon-free'] = 'true';
        if (autoWidth && patch.width && patch.width.trim() !== '') {
          node.attrs['data-kaalon-free-auto-w'] = 'true';
        } else if (patch.width !== undefined && !autoWidth) {
          delete node.attrs['data-kaalon-free-auto-w'];
        }
      },
      { selectedNodeId: nodeId, selectedNodeIds: [nodeId] }
    );
  }

  resetNodeViewportOverrides(nodeId: string, vp: 'tablet' | 'mobile'): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      delete node.styles[vp];
    });
  }

  nudgeFreeNodePosition(nodeId: string, dx: number, dy: number): boolean {
    const page = this.getActivePage();
    const node = findNodeById(page.root, nodeId);
    if (!node) return false;
    const vp = this.state.viewportMode;
    const merged =
      vp === 'desktop'
        ? node.styles.desktop
        : vp === 'tablet'
          ? { ...node.styles.desktop, ...(node.styles.tablet ?? {}) }
          : { ...node.styles.desktop, ...(node.styles.tablet ?? {}), ...(node.styles.mobile ?? {}) };
    if (node.attrs['data-kaalon-free'] !== 'true' && merged.position !== 'absolute') {
      return false;
    }
    const curX = Number.parseFloat(merged.left ?? '0') || 0;
    const curY = Number.parseFloat(merged.top ?? '0') || 0;
    this.commitFreeRoamPosition(nodeId, curX + dx, curY + dy);
    return true;
  }

  setLeftTab(leftTab: 'blocks' | 'layers' | 'media' | 'files'): void {
    this.state = { ...this.state, leftTab, leftPanelOpen: true };
    this.emit();
  }

  setTheme(theme: ThemeMode): void {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
    this.state = { ...this.state, theme };
    this.emit();
  }

  setCurrentDirPath(dirPath: string | null): void {
    this.state = { ...this.state, currentDirPath: dirPath };
    this.emit();
  }

  selectNode(nodeId: string | null, additive = false): void {
    const rootId = this.getActivePage().root.id;
    if (additive && nodeId) {
      if (nodeId === rootId) return;
      const cur = new Set(this.state.selectedNodeIds);
      if (this.state.selectedNodeId && this.state.selectedNodeId !== rootId) {
        cur.add(this.state.selectedNodeId);
      }
      if (cur.has(nodeId)) {
        cur.delete(nodeId);
      } else {
        cur.add(nodeId);
      }
      const nextIds = Array.from(cur);
      const primary = nextIds.includes(nodeId)
        ? nodeId
        : (nextIds[nextIds.length - 1] ?? null);
      this.state = { ...this.state, selectedNodeId: primary, selectedNodeIds: nextIds };
      this.emit();
      return;
    }
    const nextIds = nodeId && nodeId !== rootId ? [nodeId] : [];
    if (
      this.state.selectedNodeId === nodeId &&
      this.state.selectedNodeIds.length === nextIds.length &&
      this.state.selectedNodeIds[0] === nextIds[0]
    ) {
      return;
    }
    this.state = { ...this.state, selectedNodeId: nodeId, selectedNodeIds: nextIds };
    this.emit();
  }

  setActivePage(pageId: string): void {
    if (!this.state.project.pages.some((p) => p.id === pageId)) return;
    this.state = { ...this.state, activePageId: pageId, selectedNodeId: null, selectedNodeIds: [] };
    this.emit();
  }

  setProjectName(name: string): void {
    const clean = name.trim() || 'Untitled Site';
    this.commitProjectMutation((draft) => {
      draft.manifest.name = clean;
    });
  }

  loadProject(project: KaalonProject, dirPath: string | null = null): void {
    const clean = normalizeProject(project);
    this.undoStack = [];
    this.redoStack = [];
    this.state = {
      ...this.state,
      project: clean,
      activePageId: clean.pages[0]?.id ?? '',
      selectedNodeId: null,
      selectedNodeIds: [],
      currentDirPath: dirPath,
    };
    this.persist();
    this.emit();
  }

  updateDependencies(deps: ProjectDependencies): void {
    this.commitProjectMutation((draft) => {
      draft.manifest.dependencies = structuredClone(deps);
    });
  }

  addPage(name: string, customFilename?: string): void {
    const cleanName = name.trim().slice(0, 60) || 'Page';
    const baseFilename = sanitizePageFilename(customFilename?.trim() ? customFilename : cleanName);
    const baseStem = baseFilename.replace(/\.html$/i, '');
    let filename = baseFilename;
    let n = 1;
    while (this.state.project.pages.some((p) => p.filename === filename)) {
      n += 1;
      filename = `${baseStem}-${n}.html`;
    }
    const page = createEmptyPage(cleanName, filename);
    this.commitProjectMutation((draft) => {
      draft.pages.push(page);
    });
    this.state = { ...this.state, activePageId: page.id, selectedNodeId: null, selectedNodeIds: [] };
    this.emit();
  }

  deletePage(pageId: string): void {
    if (this.state.project.pages.length <= 1) return;
    this.commitProjectMutation((draft) => {
      draft.pages = draft.pages.filter((p) => p.id !== pageId);
    });
    if (this.state.activePageId === pageId) {
      this.state = {
        ...this.state,
        activePageId: this.state.project.pages[0]?.id ?? '',
        selectedNodeId: null,
        selectedNodeIds: [],
      };
      this.emit();
    }
  }

  renamePage(pageId: string, name: string, filename?: string, title?: string): void {
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (!page) return;
      page.name = cleanName;
      if (title !== undefined) {
        page.title = title.trim().slice(0, 120) || cleanName;
      }
      if (filename !== undefined && filename.trim()) {
        const sanitized = sanitizePageFilename(filename);
        const stem = sanitized.replace(/\.html$/i, '');
        let candidate = sanitized;
        let idx = 2;
        while (draft.pages.some((p) => p.id !== pageId && p.filename === candidate)) {
          candidate = `${stem}-${idx}.html`;
          idx += 1;
        }
        page.filename = candidate;
      }
    });
  }

  duplicatePage(pageId: string): string | null {
    const src = this.state.project.pages.find((p) => p.id === pageId);
    if (!src) return null;
    const baseSlug = src.filename.replace(/\.html?$/i, '') || 'page';
    let candidate = `${baseSlug}-copy.html`;
    let n = 2;
    while (this.state.project.pages.some((p) => p.filename === candidate)) {
      candidate = `${baseSlug}-copy-${n}.html`;
      n += 1;
    }
    const newId = createNodeId('page');
      const copy: KaalonPage = {
      id: newId,
      name: `${src.name} Copy`,
      filename: candidate,
      title: `${src.title} Copy`,
      paletteId: src.paletteId,
      seo: src.seo ? structuredClone(src.seo) : undefined,
      access: src.access ? structuredClone(src.access) : undefined,
      root: cloneNodeWithNewIds(src.root),
    };
    this.commitProjectMutation((draft) => {
      const srcIdx = draft.pages.findIndex((p) => p.id === pageId);
      draft.pages.splice(srcIdx >= 0 ? srcIdx + 1 : draft.pages.length, 0, copy);
    });
    this.state = { ...this.state, activePageId: newId, selectedNodeId: null, selectedNodeIds: [] };
    this.emit();
    return newId;
  }

  insertStarterWireframe(): void {
    const nodes = createStarterWireframeNodes();
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      page.root.children.push(...nodes);
    });
  }

  insertNode(node: CanvasNode, parentId?: string, index?: number): void {
    this.commitProjectMutation(
      (draft) => {
        const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
        const target = parentId ? findNodeById(page.root, parentId) ?? page.root : page.root;
        const insertAt =
          index === undefined ? target.children.length : Math.max(0, Math.min(index, target.children.length));
        target.children.splice(insertAt, 0, node);
      },
      { selectedNodeId: node.id, selectedNodeIds: [node.id] }
    );
  }

  moveNode(nodeId: string, targetParentId: string, targetIndex?: number): boolean {
    const activePage = this.getActivePage();
    if (nodeId === activePage.root.id) return false;
    const node = findNodeById(activePage.root, nodeId);
    if (!node || isDescendant(node, targetParentId)) return false;

    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const origin = findParentById(page.root, nodeId);
      if (!origin) return;
      const [removed] = origin.parent.children.splice(origin.index, 1);
      const destParent = findNodeById(page.root, targetParentId) ?? page.root;
      let idx =
        targetIndex === undefined
          ? destParent.children.length
          : Math.max(0, Math.min(targetIndex, destParent.children.length));
      if (origin.parent.id === destParent.id && origin.index < idx) {
        idx = Math.max(0, idx - 1);
      }
      destParent.children.splice(idx, 0, removed);
    });
    return true;
  }

  nudgeNode(nodeId: string, delta: -1 | 1): void {
    const activePage = this.getActivePage();
    const info = findParentById(activePage.root, nodeId);
    if (!info) return;
    const nextIndex = info.index + delta;
    if (nextIndex < 0 || nextIndex >= info.parent.children.length) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const dInfo = findParentById(page.root, nodeId);
      if (!dInfo) return;
      const [item] = dInfo.parent.children.splice(dInfo.index, 1);
      dInfo.parent.children.splice(nextIndex, 0, item);
    });
  }

  removeNode(nodeId: string): void {
    const activePage = this.getActivePage();
    if (nodeId === activePage.root.id) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const info = findParentById(page.root, nodeId);
      if (info) {
        info.parent.children.splice(info.index, 1);
      }
    });
    if (this.state.selectedNodeId === nodeId || this.state.selectedNodeIds.includes(nodeId)) {
      const remaining = this.state.selectedNodeIds.filter((id) => id !== nodeId);
      this.state = {
        ...this.state,
        selectedNodeId: this.state.selectedNodeId === nodeId ? (remaining[remaining.length - 1] ?? null) : this.state.selectedNodeId,
        selectedNodeIds: remaining,
      };
      this.emit();
    }
  }

  duplicateNode(nodeId: string): void {
    const activePage = this.getActivePage();
    if (nodeId === activePage.root.id) return;
    let newId: string | null = null;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const info = findParentById(page.root, nodeId);
      if (!info) return;
      const copy = cloneNodeWithNewIds(info.parent.children[info.index]);
      newId = copy.id;
      info.parent.children.splice(info.index + 1, 0, copy);
    });
    if (newId) {
      this.state = { ...this.state, selectedNodeId: newId, selectedNodeIds: [newId] };
      this.emit();
    }
  }

  groupSelectedNodes(): string | null {
    const activePage = this.getActivePage();
    const rootId = activePage.root.id;
    const rawIds = Array.from(
      new Set(
        (this.state.selectedNodeIds.length > 0
          ? this.state.selectedNodeIds
          : this.state.selectedNodeId
            ? [this.state.selectedNodeId]
            : []
        ).filter((id) => id !== rootId)
      )
    );
    if (rawIds.length < 2) return null;

    // Exclude nodes whose ancestor is already in the selection
    const selectedSet = new Set(rawIds);
    const topIds = rawIds.filter((id) => {
      let cur = findParentById(activePage.root, id)?.parent;
      while (cur) {
        if (selectedSet.has(cur.id)) return false;
        cur = findParentById(activePage.root, cur.id)?.parent;
      }
      return true;
    });
    if (topIds.length < 2) return null;

    const firstInfo = findParentById(activePage.root, topIds[0]);
    if (!firstInfo) return null;

    let groupId: string | null = null;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const anchorInfo = findParentById(page.root, topIds[0]);
      if (!anchorInfo) return;
      const hostParentId = anchorInfo.parent.id;
      const targetIdx = anchorInfo.index;

      const collected: CanvasNode[] = [];
      for (const id of topIds) {
        const info = findParentById(page.root, id);
        if (!info) continue;
        const [removed] = info.parent.children.splice(info.index, 1);
        if (removed) collected.push(removed);
      }
      if (collected.length < 2) return;

      const groupNode = createBlockNode('container')!;
      groupNode.label = 'Group';
      groupNode.attrs['data-kaalon-group'] = 'true';
      groupNode.attrs['data-kaalon-group-layout'] = 'column';
      groupNode.styles.desktop = {
        display: 'flex',
        'flex-direction': 'column',
        gap: '12px',
        padding: '0px',
      };
      groupNode.children = collected;
      groupId = groupNode.id;

      const hostParent = findNodeById(page.root, hostParentId) ?? page.root;
      const clampedIdx = Math.max(0, Math.min(targetIdx, hostParent.children.length));
      hostParent.children.splice(clampedIdx, 0, groupNode);
    });

    if (groupId) {
      this.state = { ...this.state, selectedNodeId: groupId, selectedNodeIds: [groupId] };
      this.emit();
    }
    return groupId;
  }

  ungroupNode(groupId: string): boolean {
    const activePage = this.getActivePage();
    if (groupId === activePage.root.id) return false;
    const grp = findNodeById(activePage.root, groupId);
    if (!grp || grp.children.length === 0) return false;

    const childIds = grp.children.map((c) => c.id);
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const info = findParentById(page.root, groupId);
      if (!info) return;
      const node = info.parent.children[info.index];
      if (!node) return;
      info.parent.children.splice(info.index, 1, ...node.children);
    });

    this.state = {
      ...this.state,
      selectedNodeId: childIds[0] ?? null,
      selectedNodeIds: childIds,
    };
    this.emit();
    return true;
  }

  updateNodesStyleBatch(nodeIds: string[], viewport: ViewportMode, prop: string, value: string): void {
    const ids = Array.from(new Set(nodeIds));
    if (ids.length === 0) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      for (const id of ids) {
        const node = findNodeById(page.root, id);
        if (!node) continue;
        const bucket = node.styles[viewport] ?? (node.styles[viewport] = {});
        if (value.trim() === '') delete bucket[prop];
        else bucket[prop] = value.trim();
      }
    });
  }

  duplicateNodesBatch(nodeIds: string[]): void {
    const activePage = this.getActivePage();
    const valid = nodeIds.filter((id) => id !== activePage.root.id);
    if (valid.length === 0) return;
    const createdIds: string[] = [];
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      for (const id of valid) {
        const info = findParentById(page.root, id);
        if (!info) continue;
        const copy = cloneNodeWithNewIds(info.parent.children[info.index]);
        createdIds.push(copy.id);
        info.parent.children.splice(info.index + 1, 0, copy);
      }
    });
    if (createdIds.length > 0) {
      this.state = {
        ...this.state,
        selectedNodeId: createdIds[createdIds.length - 1],
        selectedNodeIds: createdIds,
      };
      this.emit();
    }
  }

  removeNodesBatch(nodeIds: string[]): void {
    const activePage = this.getActivePage();
    const valid = nodeIds.filter((id) => id !== activePage.root.id);
    if (valid.length === 0) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      for (const id of valid) {
        const info = findParentById(page.root, id);
        if (info) info.parent.children.splice(info.index, 1);
      }
    });
    this.state = { ...this.state, selectedNodeId: null, selectedNodeIds: [] };
    this.emit();
  }

  updateNodeText(nodeId: string, text: string): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (node) node.text = text;
    });
  }

  updateNodeStyle(nodeId: string, viewport: ViewportMode, prop: string, value: string): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      const bucket = node.styles[viewport] ?? (node.styles[viewport] = {});
      if (value.trim() === '') {
        delete bucket[prop];
      } else {
        bucket[prop] = value.trim();
      }
    });
  }

  updateNodeStyles(nodeId: string, viewport: ViewportMode, patch: Record<string, string>): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      const bucket = node.styles[viewport] ?? (node.styles[viewport] = {});
      for (const [prop, value] of Object.entries(patch)) {
        if (value.trim() === '') delete bucket[prop];
        else bucket[prop] = value.trim();
      }
    });
  }

  nudgeNodePosition(nodeId: string, viewport: ViewportMode, dx: number, dy: number): void {
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node || node.id === page.root.id) return;
      const bucket = node.styles[viewport] ?? (node.styles[viewport] = {});
      const basePos = bucket.position ?? node.styles.desktop.position;
      if (!basePos || basePos === 'static') {
        bucket.position = this.state.freeRoamMode || node.attrs['data-kaalon-free'] === 'true' ? 'absolute' : 'relative';
      }
      const curLeft = parseFloat(bucket.left ?? node.styles.desktop.left ?? '0') || 0;
      const curTop = parseFloat(bucket.top ?? node.styles.desktop.top ?? '0') || 0;
      bucket.left = `${Math.round(curLeft + dx)}px`;
      bucket.top = `${Math.round(curTop + dy)}px`;
    });
  }

  updateNodeAttr(nodeId: string, key: string, value: string): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      if (value.trim() === '') {
        delete node.attrs[key];
      } else {
        node.attrs[key] = value;
      }
    });
  }

  renameNode(nodeId: string, label: string): void {
    const clean = label.trim().slice(0, 80);
    if (!clean) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      node.label = clean;
    });
  }

  toggleNodeHidden(nodeId: string): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      if (node.attrs['data-kaalon-hidden'] === 'true') {
        delete node.attrs['data-kaalon-hidden'];
      } else {
        node.attrs['data-kaalon-hidden'] = 'true';
      }
    });
  }

  toggleNodeLocked(nodeId: string): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      if (node.attrs['data-kaalon-locked'] === 'true') {
        delete node.attrs['data-kaalon-locked'];
      } else {
        node.attrs['data-kaalon-locked'] = 'true';
      }
    });
  }

  setSharedRegion(role: SharedRegionRole, cfg: Omit<SharedRegionConfig, 'role'>): void {
    this.commitProjectMutation((draft) => {
      draft.sharedRegions = draft.sharedRegions ?? {};
      draft.sharedRegions[role] = {
        role,
        sourcePageId: cfg.sourcePageId,
        sourceNodeId: cfg.sourceNodeId,
        scope: cfg.scope,
        pageIds: [...new Set(cfg.pageIds)],
        locked: cfg.locked,
      };
    });
  }

  updateSharedRegion(
    role: SharedRegionRole,
    patch: Partial<Pick<SharedRegionConfig, 'scope' | 'pageIds' | 'locked'>>
  ): void {
    this.commitProjectMutation((draft) => {
      const existing = draft.sharedRegions?.[role];
      if (!existing) return;
      if (patch.scope !== undefined) existing.scope = patch.scope as SharedRegionScope;
      if (patch.pageIds !== undefined) existing.pageIds = [...new Set(patch.pageIds)];
      if (patch.locked !== undefined) existing.locked = patch.locked;
    });
  }

  clearSharedRegion(role: SharedRegionRole): void {
    this.commitProjectMutation((draft) => {
      const cfg = draft.sharedRegions?.[role];
      if (draft.sharedRegions) {
        delete draft.sharedRegions[role];
      }
      for (const p of draft.pages) {
        if (cfg?.sourcePageId === p.id) {
          const master = findNodeById(p.root, cfg.sourceNodeId);
          if (master) {
            delete master.attrs['data-kaalon-shared-role'];
            delete master.attrs['data-kaalon-shared-master'];
          }
        }
        stripSharedRoleMarkers(p.root, role);
      }
    });
  }

  updateNodeBinding(nodeId: string, binding: NodeBinding): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      const endpoint = binding.endpoint?.trim() ?? '';
      if (!endpoint) {
        delete node.binding;
        return;
      }
      const clean: NodeBinding = {
        method: binding.method ?? 'GET',
        endpoint,
      };
      if (binding.source) clean.source = binding.source;
      if (binding.responsePath?.trim()) clean.responsePath = binding.responsePath.trim();
      if (binding.bindTarget) clean.bindTarget = binding.bindTarget;
      if (binding.bindAttr?.trim()) clean.bindAttr = binding.bindAttr.trim();
      if (binding.trigger) clean.trigger = binding.trigger;
      if (binding.intervalMs && Number.isFinite(binding.intervalMs) && binding.intervalMs >= 500) {
        clean.intervalMs = Math.round(binding.intervalMs);
      }
      if (binding.authHeader?.trim()) clean.authHeader = binding.authHeader.trim();
      if (binding.headersJson?.trim()) clean.headersJson = binding.headersJson.trim();
      if (binding.bodyTemplate?.trim()) clean.bodyTemplate = binding.bodyTemplate;
      if (binding.fallbackText?.trim()) clean.fallbackText = binding.fallbackText.trim();
      if (binding.loadingText?.trim()) clean.loadingText = binding.loadingText.trim();
      if (binding.desktopOnly) clean.desktopOnly = true;
      node.binding = clean;
    });
  }

  updateNodeMotion(nodeId: string, motion: Partial<NodeMotion>): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      const merged: NodeMotion = { ...(node.motion ?? {}), ...motion };
      for (const [k, v] of Object.entries(merged)) {
        if (!v || v.trim() === '') {
          delete merged[k as keyof NodeMotion];
        }
      }
      if (Object.keys(merged).length === 0) {
        delete node.motion;
      } else {
        node.motion = merged;
      }
    });
  }

  updateNodeCustomCode(nodeId: string, code: Partial<NodeCustomCode>): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      node.customCode = { ...(node.customCode ?? {}), ...code };
    });
  }

  updateCustomCode(kind: 'css' | 'js', code: string): void {
    this.commitProjectMutation((draft) => {
      if (kind === 'css') draft.customCss = code;
      else draft.customJs = code;
    });
  }

  setIncludeCodeGuides(enabled: boolean): void {
    this.commitProjectMutation((draft) => {
      draft.manifest.includeCodeGuides = enabled;
    });
  }

  setSiteFavicon(svgContent: string): void {
    this.commitProjectMutation((draft) => {
      draft.files['favicon.svg'] = svgContent;
    });
  }

  addLogicGroup(
    name: string,
    category: LogicStackCategory = 'Custom',
    color = '#2563eb',
    parentGroupId?: string
  ): string {
    const id = createNodeId('lgrp');
    const group: LogicGroup = {
      id,
      name: name.trim().slice(0, 60) || 'Logic Group',
      category,
      color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#2563eb',
      parentGroupId: parentGroupId || undefined,
    };
    this.commitProjectMutation((draft) => {
      draft.logicGroups = [...(draft.logicGroups ?? []), group];
    });
    return id;
  }

  updateLogicGroup(groupId: string, patch: Partial<Omit<LogicGroup, 'id'>>): void {
    this.commitProjectMutation((draft) => {
      const grp = (draft.logicGroups ?? []).find((g) => g.id === groupId);
      if (!grp) return;
      if (patch.name !== undefined) {
        grp.name = patch.name.trim().slice(0, 60) || grp.name;
      }
      if (patch.category !== undefined) grp.category = patch.category;
      if (patch.color !== undefined && /^#[0-9a-fA-F]{6}$/.test(patch.color)) {
        grp.color = patch.color;
      }
      if ('parentGroupId' in patch) {
        grp.parentGroupId =
          patch.parentGroupId && patch.parentGroupId !== groupId ? patch.parentGroupId : undefined;
      }
      if (patch.collapsed !== undefined) grp.collapsed = patch.collapsed;
    });
  }

  removeLogicGroup(groupId: string): void {
    this.commitProjectMutation((draft) => {
      draft.logicGroups = (draft.logicGroups ?? [])
        .filter((g) => g.id !== groupId)
        .map((g) => (g.parentGroupId === groupId ? { ...g, parentGroupId: undefined } : g));
      draft.logicStacks = (draft.logicStacks ?? []).map((s) =>
        s.groupId === groupId ? { ...s, groupId: undefined } : s
      );
    });
  }

  addLogicStack(
    name: string,
    eventKind: LogicBlockKind,
    params: Record<string, string> = {},
    meta?: Partial<Pick<LogicStack, 'groupId' | 'category' | 'color' | 'parentStackId' | 'boardX' | 'boardY'>>
  ): string {
    const id = createNodeId('lstack');
    const existingCount = (this.state.project.logicStacks ?? []).length;
    const defaultCol = existingCount % 3;
    const defaultRow = Math.floor(existingCount / 3);
    const defaultX = 64 + defaultCol * 448;
    const defaultY = 64 + defaultRow * 320;
    const boardX =
      meta?.boardX !== undefined && Number.isFinite(meta.boardX) ? Math.round(meta.boardX) : defaultX;
    const boardY =
      meta?.boardY !== undefined && Number.isFinite(meta.boardY) ? Math.round(meta.boardY) : defaultY;
    const stack: LogicStack = {
      id,
      name: name.trim() || 'Event Stack',
      groupId: meta?.groupId || undefined,
      category: meta?.category || 'Custom',
      color: meta?.color,
      parentStackId: meta?.parentStackId || undefined,
      boardX,
      boardY,
      enabled: true,
      event: { id: createNodeId('ev'), kind: eventKind, params: { ...params } },
      blocks: [],
    };
    this.commitProjectMutation((draft) => {
      draft.logicStacks = [...(draft.logicStacks ?? []), stack];
    });
    return id;
  }

  updateLogicStackMeta(
    stackId: string,
    patch: Partial<Pick<LogicStack, 'name' | 'groupId' | 'category' | 'color' | 'parentStackId' | 'boardX' | 'boardY' | 'enabled'>>
  ): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      if (patch.name !== undefined) stack.name = patch.name.trim().slice(0, 60) || stack.name;
      if ('groupId' in patch) stack.groupId = patch.groupId || undefined;
      if (patch.category !== undefined) stack.category = patch.category;
      if ('color' in patch) {
        stack.color = patch.color && /^#[0-9a-fA-F]{6}$/.test(patch.color) ? patch.color : undefined;
      }
      if ('parentStackId' in patch) {
        stack.parentStackId =
          patch.parentStackId && patch.parentStackId !== stackId ? patch.parentStackId : undefined;
      }
      if (patch.boardX !== undefined && Number.isFinite(patch.boardX)) {
        stack.boardX = Math.round(patch.boardX);
      }
      if (patch.boardY !== undefined && Number.isFinite(patch.boardY)) {
        stack.boardY = Math.round(patch.boardY);
      }
      if (patch.enabled !== undefined) stack.enabled = patch.enabled;
    });
  }

  setLogicStackPosition(stackId: string, x: number, y: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      stack.boardX = Math.round(x);
      stack.boardY = Math.round(y);
    });
  }

  setLogicStackPositionsBatch(positions: Record<string, { x: number; y: number }>): void {
    this.commitProjectMutation((draft) => {
      const stacks = draft.logicStacks ?? [];
      for (const stack of stacks) {
        const pos = positions[stack.id];
        if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) continue;
        stack.boardX = Math.round(pos.x);
        stack.boardY = Math.round(pos.y);
      }
    });
  }

  duplicateLogicStack(stackId: string): string | null {
    const src = (this.state.project.logicStacks ?? []).find((s) => s.id === stackId);
    if (!src) return null;
    const newId = createNodeId('lstack');
    const cloneBlk = (b: LogicBlock): LogicBlock => ({
      id: createNodeId('lblk'),
      kind: b.kind,
      params: { ...b.params },
      children: b.children ? b.children.map(cloneBlk) : undefined,
    });
    const copy: LogicStack = {
      ...structuredClone(src),
      id: newId,
      name: `${src.name} Copy`,
      boardX: (src.boardX ?? 64) + 440,
      boardY: (src.boardY ?? 64) + 32,
      event: { ...cloneBlk(src.event), id: createNodeId('ev') },
      blocks: src.blocks.map(cloneBlk),
    };
    this.commitProjectMutation((draft) => {
      const stacks = draft.logicStacks ?? [];
      const idx = stacks.findIndex((s) => s.id === stackId);
      stacks.splice(idx >= 0 ? idx + 1 : stacks.length, 0, copy);
      draft.logicStacks = stacks;
    });
    return newId;
  }

  removeLogicStack(stackId: string): void {
    this.commitProjectMutation((draft) => {
      draft.logicStacks = (draft.logicStacks ?? [])
        .filter((s) => s.id !== stackId)
        .map((s) => (s.parentStackId === stackId ? { ...s, parentStackId: undefined } : s));
    });
  }

  updateLogicStackEvent(stackId: string, params: Record<string, string>): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (stack) {
        stack.event.params = { ...stack.event.params, ...params };
      }
    });
  }

  addLogicBlock(
    stackId: string,
    kind: LogicBlockKind,
    defaultParams: Record<string, string>,
    parentBlockId?: string
  ): void {
    this.insertLogicBlockAt(stackId, kind, defaultParams, parentBlockId);
  }

  insertLogicBlockAt(
    stackId: string,
    kind: LogicBlockKind,
    defaultParams: Record<string, string>,
    parentBlockId?: string,
    index?: number
  ): void {
    const block: LogicBlock = {
      id: createNodeId('lblk'),
      kind,
      params: { ...defaultParams },
      children: kind.startsWith('control-') ? [] : undefined,
    };
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      if (parentBlockId) {
        const parent = findLogicBlock(stack.blocks, parentBlockId);
        if (parent) {
          parent.children = parent.children ?? [];
          const at =
            index === undefined
              ? parent.children.length
              : Math.max(0, Math.min(index, parent.children.length));
          parent.children.splice(at, 0, block);
          return;
        }
      }
      const at =
        index === undefined ? stack.blocks.length : Math.max(0, Math.min(index, stack.blocks.length));
      stack.blocks.splice(at, 0, block);
    });
  }

  relocateLogicBlock(
    sourceStackId: string,
    blockId: string,
    targetStackId: string,
    targetParentBlockId?: string,
    targetIndex?: number
  ): boolean {
    return this.relocateLogicBlockSlice(
      sourceStackId,
      blockId,
      targetStackId,
      targetParentBlockId,
      targetIndex,
      false
    );
  }

  relocateLogicBlockSlice(
    sourceStackId: string,
    blockId: string,
    targetStackId: string,
    targetParentBlockId?: string,
    targetIndex?: number,
    includeFollowing = true
  ): boolean {
    if (blockId === targetParentBlockId) return false;
    const stacks = this.state.project.logicStacks ?? [];
    const srcStack = stacks.find((s) => s.id === sourceStackId);
    if (!srcStack) return false;
    const srcOrigin = findLogicParentList(srcStack.blocks, blockId);
    if (!srcOrigin) return false;
    const slicePreview = includeFollowing
      ? srcOrigin.list.slice(srcOrigin.index)
      : [srcOrigin.list[srcOrigin.index]];
    if (
      targetParentBlockId &&
      slicePreview.some((blk) => hasLogicDescendant(blk, targetParentBlockId))
    ) {
      return false;
    }

    let moved = false;
    this.commitProjectMutation((draft) => {
      const dStacks = draft.logicStacks ?? [];
      const dSrc = dStacks.find((s) => s.id === sourceStackId);
      const dDst = dStacks.find((s) => s.id === targetStackId);
      if (!dSrc || !dDst) return;

      const origin = findLogicParentList(dSrc.blocks, blockId);
      if (!origin) return;
      const destList = targetParentBlockId
        ? (() => {
            const p = findLogicBlock(dDst.blocks, targetParentBlockId);
            if (!p) return null;
            p.children = p.children ?? [];
            return p.children;
          })()
        : dDst.blocks;
      if (!destList) return;

      const removeCount = includeFollowing ? origin.list.length - origin.index : 1;
      const removed = origin.list.splice(origin.index, removeCount);
      let idx =
        targetIndex === undefined
          ? destList.length
          : Math.max(0, Math.min(targetIndex, destList.length));
      if (origin.list === destList && origin.index < idx) {
        idx = Math.max(0, idx - removed.length);
      }
      destList.splice(idx, 0, ...removed);
      moved = true;
    });
    return moved;
  }

  removeLogicBlockSlice(stackId: string, blockId: string, includeFollowing = true): number {
    let removedCount = 0;
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      const origin = findLogicParentList(stack.blocks, blockId);
      if (!origin) return;
      const count = includeFollowing ? origin.list.length - origin.index : 1;
      const deleted = origin.list.splice(origin.index, count);
      removedCount = deleted.length;
    });
    return removedCount;
  }

  updateLogicBlockAdvanced(
    stackId: string,
    blockId: string,
    patch: Partial<LogicBlockAdvanced>
  ): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      const blk = findLogicBlock(stack.blocks, blockId);
      if (!blk) return;
      const next: LogicBlockAdvanced = { ...(blk.advanced ?? {}), ...patch };
      if (!next.disabled) delete next.disabled;
      if (!next.note?.trim()) delete next.note;
      if (!next.delayMs || next.delayMs <= 0) delete next.delayMs;
      if (!next.debounceMs || next.debounceMs <= 0) delete next.debounceMs;
      if (!next.retryCount || next.retryCount <= 0) delete next.retryCount;
      if (!next.errorPolicy || next.errorPolicy === 'continue') delete next.errorPolicy;
      if (!next.runOnce) delete next.runOnce;
      if (!next.guardExpr?.trim()) delete next.guardExpr;
      if (!next.resultVar?.trim()) delete next.resultVar;
      if (!next.asyncMode) delete next.asyncMode;
      if (Object.keys(next).length === 0) {
        delete blk.advanced;
      } else {
        blk.advanced = next;
      }
    });
  }

  updateLogicBlockParams(stackId: string, blockId: string, params: Record<string, string>): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      const blk = findLogicBlock(stack.blocks, blockId);
      if (blk) {
        blk.params = { ...blk.params, ...params };
      }
    });
  }

  removeLogicBlock(stackId: string, blockId: string): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      stack.blocks = removeLogicBlockRecursive(stack.blocks, blockId);
    });
  }

  moveLogicBlock(stackId: string, blockId: string, delta: -1 | 1): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (!stack) return;
      moveLogicBlockRecursive(stack.blocks, blockId, delta);
    });
  }

  setProjectFile(relPath: string, content: string): void {
    const clean = relPath.trim().replace(/^\/+/, '');
    if (!clean || clean.includes('..')) return;
    this.commitProjectMutation((draft) => {
      draft.files[clean] = content;
    });
  }

  applyBackendScaffold(
    files: Record<string, string>,
    backend: KaalonProject['manifest']['backend']
  ): void {
    this.commitProjectMutation((draft) => {
      draft.manifest.backend = { ...backend };
      for (const [k, v] of Object.entries(files)) {
        const clean = k.trim().replace(/^\/+/, '');
        if (!clean || clean.includes('..')) continue;
        draft.files[clean] = v;
      }
    });
  }

  updateNodeVisibility(nodeId: string, patch: Partial<NodeVisibilityRules>): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === this.state.activePageId) ?? draft.pages[0];
      const node = findNodeById(page.root, nodeId);
      if (!node) return;
      const merged: NodeVisibilityRules = { ...(node.visibility ?? {}), ...patch };
      for (const [k, v] of Object.entries(merged)) {
        if (
          v === undefined ||
          v === false ||
          v === '' ||
          v === 'all' ||
          (Array.isArray(v) && v.length === 0)
        ) {
          delete merged[k as keyof NodeVisibilityRules];
        }
      }
      if (Object.keys(merged).length === 0) {
        delete node.visibility;
      } else {
        node.visibility = merged;
      }
    });
  }

  saveBrandAsset(asset: BrandDesignAsset): void {
    this.commitProjectMutation((draft) => {
      const list = [...(draft.brandAssets ?? [])];
      const idx = list.findIndex((a) => a.id === asset.id);
      if (idx >= 0) {
        list[idx] = { ...asset };
      } else {
        list.unshift({ ...asset });
      }
      draft.brandAssets = list;
    });
  }

  removeBrandAsset(assetId: string): void {
    this.commitProjectMutation((draft) => {
      draft.brandAssets = (draft.brandAssets ?? []).filter((a) => a.id !== assetId);
    });
  }

  reorderLogicStack(
    sourceStackId: string,
    targetStackId: string,
    position: 'before' | 'after' = 'after'
  ): boolean {
    if (sourceStackId === targetStackId) return false;
    let moved = false;
    this.commitProjectMutation((draft) => {
      const stacks = draft.logicStacks ?? [];
      const srcIdx = stacks.findIndex((s) => s.id === sourceStackId);
      const dstIdxRaw = stacks.findIndex((s) => s.id === targetStackId);
      if (srcIdx === -1 || dstIdxRaw === -1) return;
      const [item] = stacks.splice(srcIdx, 1);
      const dstIdx = stacks.findIndex((s) => s.id === targetStackId);
      if (dstIdx === -1) {
        stacks.push(item);
      } else {
        const dstStack = stacks[dstIdx];
        item.groupId = dstStack.groupId;
        stacks.splice(position === 'before' ? dstIdx : dstIdx + 1, 0, item);
      }
      draft.logicStacks = stacks;
      moved = true;
    });
    return moved;
  }

  moveLogicStackToGroup(stackId: string, groupId?: string): void {
    this.commitProjectMutation((draft) => {
      const stack = (draft.logicStacks ?? []).find((s) => s.id === stackId);
      if (stack) {
        stack.groupId = groupId || undefined;
      }
    });
  }

  applyProjectMutator(mutator: (draft: KaalonProject) => void): void {
    this.commitProjectMutation(mutator);
  }

  setDesignTokens(tokens: DesignTokenMap): void {
    this.commitProjectMutation((draft) => {
      draft.designTokens = { ...tokens };
    });
  }

  saveReusableComponent(
    name: string,
    category: string,
    description: string,
    node: CanvasNode
  ): ReusableComponent {
    const cleanNode = cloneNodeWithNewIds(node);
    delete cleanNode.attrs['data-kaalon-component'];
    const comp: ReusableComponent = {
      id: createNodeId('cmp'),
      name: name.trim() || node.label || 'Component',
      category: category.trim() || 'General',
      description: description.trim(),
      rootNode: cleanNode,
      updatedAt: new Date().toISOString(),
    };
    this.commitProjectMutation((draft) => {
      const list = [...(draft.components ?? [])];
      list.unshift(comp);
      draft.components = list;
    });
    return comp;
  }

  deleteReusableComponent(componentId: string): void {
    this.commitProjectMutation((draft) => {
      draft.components = (draft.components ?? []).filter((c) => c.id !== componentId);
    });
  }

  insertReusableComponent(componentId: string, parentId?: string): CanvasNode | null {
    const comp = (this.state.project.components ?? []).find((c) => c.id === componentId);
    if (!comp) return null;
    const instance = cloneNodeWithNewIds(comp.rootNode);
    instance.attrs['data-kaalon-component'] = comp.id;
    instance.label = comp.name;
    this.insertNode(instance, parentId);
    return instance;
  }

  syncReusableComponentInstances(componentId: string): number {
    const comp = (this.state.project.components ?? []).find((c) => c.id === componentId);
    if (!comp) return 0;
    let updatedCount = 0;
    const replaceMatching = (list: CanvasNode[]): CanvasNode[] =>
      list.map((child) => {
        if (child.attrs['data-kaalon-component'] === componentId) {
          updatedCount += 1;
          const synced = cloneNodeWithNewIds(comp.rootNode);
          synced.attrs['data-kaalon-component'] = componentId;
          synced.label = comp.name;
          return synced;
        }
        return child.children.length > 0
          ? { ...child, children: replaceMatching(child.children) }
          : child;
      });

    this.commitProjectMutation((draft) => {
      draft.pages = draft.pages.map((p) => ({
        ...p,
        root: {
          ...p.root,
          children: replaceMatching(p.root.children),
        },
      }));
    });
    return updatedCount;
  }

  upsertCmsCollection(collection: CmsCollection): void {
    this.commitProjectMutation((draft) => {
      const list = [...(draft.collections ?? [])];
      const idx = list.findIndex((c) => c.id === collection.id);
      const cleanSlug =
        collection.slug
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '') || 'items';
      const normalized: CmsCollection = {
        ...structuredClone(collection),
        slug: cleanSlug,
      };
      if (idx >= 0) list[idx] = normalized;
      else list.push(normalized);
      draft.collections = list;
    });
  }

  deleteCmsCollection(collectionId: string): void {
    this.commitProjectMutation((draft) => {
      draft.collections = (draft.collections ?? []).filter((c) => c.id !== collectionId);
    });
  }

  setSiteSeo(seo: SiteSeoConfig): void {
    this.commitProjectMutation((draft) => {
      draft.seo = structuredClone(seo);
    });
  }

  setPageSeo(pageId: string, seo: PageSeoMeta): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (page) {
        page.seo = { ...(page.seo ?? {}), ...seo };
      }
    });
  }

  createSnapshot(label: string): ProjectSnapshot {
    const base = cloneProject(this.state.project);
    const snapshotsList = [...(base.snapshots ?? [])];
    delete base.snapshots;
    const nodeCount = base.pages.reduce((sum, p) => sum + countCanvasNodes(p.root), 0);
    const snap: ProjectSnapshot = {
      id: createNodeId('snap'),
      label: label.trim() || `Snapshot ${snapshotsList.length + 1}`,
      createdAt: new Date().toISOString(),
      pageCount: base.pages.length,
      nodeCount,
      projectJson: JSON.stringify(base),
    };
    this.commitProjectMutation((draft) => {
      draft.snapshots = [snap, ...(draft.snapshots ?? [])].slice(0, 25);
    });
    return snap;
  }

  restoreSnapshot(snapshotId: string): boolean {
    const snap = (this.state.project.snapshots ?? []).find((s) => s.id === snapshotId);
    if (!snap) return false;
    let parsed: KaalonProject;
    try {
      parsed = normalizeProject(JSON.parse(snap.projectJson));
    } catch {
      return false;
    }
    this.createSnapshot(`Auto backup before restore (${snap.label})`);
    const latestSnaps = [...(this.state.project.snapshots ?? [])];
    this.commitProjectMutation((draft) => {
      draft.manifest = parsed.manifest;
      draft.pages = parsed.pages;
      draft.customCss = parsed.customCss;
      draft.customJs = parsed.customJs;
      draft.logicStacks = parsed.logicStacks;
      draft.logicGroups = parsed.logicGroups;
      draft.sharedRegions = parsed.sharedRegions;
      draft.brandAssets = parsed.brandAssets;
      draft.designTokens = parsed.designTokens;
      draft.components = parsed.components;
      draft.collections = parsed.collections;
      draft.seo = parsed.seo;
      draft.files = parsed.files;
      draft.snapshots = latestSnaps;
    });
    const nextPageId = parsed.pages[0]?.id ?? '';
    this.state = { ...this.state, activePageId: nextPageId, selectedNodeId: null, selectedNodeIds: [] };
    this.persist();
    this.emit();
    return true;
  }

  deleteSnapshot(snapshotId: string): void {
    this.commitProjectMutation((draft) => {
      draft.snapshots = (draft.snapshots ?? []).filter((s) => s.id !== snapshotId);
    });
  }

  setPageAccess(pageId: string, access: PageAccessConfig): void {
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (!page) return;
      page.access = {
        visibility: access.visibility,
        allowedRoles: access.allowedRoles?.map((r) => r.trim()).filter(Boolean),
        passcode: access.passcode?.trim() || undefined,
        loginPath: access.loginPath?.trim() || undefined,
        expiresAt: access.expiresAt?.trim() || undefined,
        customUrl: access.customUrl?.trim() || undefined,
        redirectOnDeny: access.redirectOnDeny?.trim() || undefined,
      };
    });
  }

  setTrackingConfig(tracking: SiteTrackingConfig): void {
    this.commitProjectMutation((draft) => {
      draft.tracking = structuredClone(tracking);
    });
  }

  setCookiePolicy(policy: CookiePolicyConfig): void {
    this.commitProjectMutation((draft) => {
      draft.cookiePolicy = structuredClone(policy);
    });
  }

  setCrmInfraConfig(cfg: CrmInfraConfig): void {
    this.commitProjectMutation((draft) => {
      draft.crmInfra = structuredClone(cfg);
    });
  }

  addMediaLibraryItem(item: Omit<MediaLibraryItem, 'id' | 'addedAt'>): void {
    const cleanSrc = item.src.trim();
    if (!cleanSrc) return;
    this.commitProjectMutation((draft) => {
      const list = [...(draft.mediaLibrary ?? [])];
      const existing = list.find((m) => m.src === cleanSrc);
      if (existing) {
        existing.name = item.name.trim() || existing.name;
        existing.kind = item.kind;
        existing.alt = item.alt;
        existing.folder = item.folder;
      } else {
        list.unshift({
          id: createNodeId('media'),
          name: item.name.trim() || 'Asset',
          kind: item.kind,
          src: cleanSrc,
          alt: item.alt?.trim() || undefined,
          folder: item.folder?.trim() || undefined,
          sizeLabel: item.sizeLabel,
          addedAt: new Date().toISOString(),
        });
      }
      draft.mediaLibrary = list;
    });
  }

  removeMediaLibraryItem(id: string): void {
    this.commitProjectMutation((draft) => {
      draft.mediaLibrary = (draft.mediaLibrary ?? []).filter((m) => m.id !== id);
    });
  }

  setDomainNetwork(domains: DomainNetworkConfig): void {
    this.commitProjectMutation((draft) => {
      draft.domains = {
        primaryDomain: domains.primaryDomain.trim().toLowerCase(),
        apexRedirectWww: Boolean(domains.apexRedirectWww),
        enforceHttps: Boolean(domains.enforceHttps),
        hstsMaxAgeDays: Math.max(0, Math.min(730, Number(domains.hstsMaxAgeDays) || 0)),
        linkedDomains: domains.linkedDomains.map((d) => d.trim().toLowerCase()).filter(Boolean),
        subdomains: (domains.subdomains ?? []).map((s) => ({
          ...s,
          subdomain: s.subdomain.trim().toLowerCase(),
          targetPath: s.targetPath.trim() || '/',
        })),
        edgeProvider: domains.edgeProvider,
      };
    });
  }

  setSiteContextMenu(cfg: SiteContextMenuConfig): void {
    this.commitProjectMutation((draft) => {
      draft.siteContextMenu = {
        mode: cfg.mode,
        theme: cfg.theme,
        restrictImagesOnly: Boolean(cfg.restrictImagesOnly),
        blockCopyPaste: Boolean(cfg.blockCopyPaste),
        blockTextSelection: Boolean(cfg.blockTextSelection),
        blockDevToolsShortcuts: Boolean(cfg.blockDevToolsShortcuts),
        customNotice: cfg.customNotice?.trim() || undefined,
        customStyle: cfg.customStyle ? structuredClone(cfg.customStyle) : undefined,
        customCss: cfg.customCss?.trim() || undefined,
        customJs: cfg.customJs?.trim() || undefined,
        rules: (cfg.rules ?? []).map((r) => ({
          ...structuredClone(r),
          name: r.name.trim() || 'Scoped Rule',
          sectionSelector: r.sectionSelector?.trim() || undefined,
          pageIds: r.pageIds ? Array.from(new Set(r.pageIds)) : undefined,
          customNotice: r.customNotice?.trim() || undefined,
          customCss: r.customCss?.trim() || undefined,
          customJs: r.customJs?.trim() || undefined,
          items: (r.items ?? []).map((it) => ({
            ...it,
            label: it.label.trim() || 'Menu Item',
            value: it.value?.trim() || undefined,
            shortcutHint: it.shortcutHint?.trim() || undefined,
            sublabel: it.sublabel?.trim() || undefined,
            logicStackId: it.logicStackId?.trim() || undefined,
            webhookUrl: it.webhookUrl?.trim() || undefined,
            customJs: it.customJs?.trim() || undefined,
          })),
        })),
        items: (cfg.items ?? []).map((it) => ({
          id: it.id,
          label: it.label.trim() || 'Menu Item',
          action: it.action,
          value: it.value?.trim() || undefined,
          shortcutHint: it.shortcutHint?.trim() || undefined,
          icon: it.icon?.trim() || undefined,
          sublabel: it.sublabel?.trim() || undefined,
          logicStackId: it.logicStackId?.trim() || undefined,
          webhookUrl: it.webhookUrl?.trim() || undefined,
          customJs: it.customJs?.trim() || undefined,
          dividerAfter: Boolean(it.dividerAfter),
        })),
      };
    });
  }

  setProtectionConfig(cfg: KaalonProtectionConfig): void {
    this.commitProjectMutation((draft) => {
      draft.protection = {
        ...structuredClone(cfg),
        copyrightHolder: cfg.copyrightHolder.trim(),
        copyrightYear: cfg.copyrightYear.trim() || String(new Date().getFullYear()),
        customLicenseName: cfg.customLicenseName?.trim() || undefined,
        watermarkId: cfg.watermarkId?.trim() || undefined,
        domainLock: cfg.domainLock?.trim() || undefined,
        expiresAt: cfg.expiresAt?.trim() || undefined,
        thirdPartyNotices: (cfg.thirdPartyNotices ?? [])
          .filter((n) => n.name.trim())
          .map((n) => ({
            id: n.id,
            name: n.name.trim(),
            license: n.license.trim() || 'MIT',
            url: n.url?.trim() || undefined,
            scope: n.scope?.trim() || undefined,
          })),
      };
    });
  }

  setUiChrome(chrome: SiteUiChromeConfig): void {
    this.commitProjectMutation((draft) => {
      draft.uiChrome = structuredClone(chrome);
    });
  }

  setGlobalPalette(paletteId: string, customOverrides?: Record<string, string>): void {
    this.commitProjectMutation((draft) => {
      const prev = draft.colorTheme ?? {};
      draft.colorTheme = {
        ...prev,
        globalPaletteId: paletteId.trim() || 'obsidian-mono',
        ...(customOverrides !== undefined ? { customOverrides: { ...customOverrides } } : {}),
      };
    });
  }

  setSiteThemeMode(mode: 'dark' | 'light' | 'auto'): void {
    this.commitProjectMutation((draft) => {
      const prev = draft.colorTheme ?? {};
      draft.colorTheme = {
        ...prev,
        defaultSiteTheme: mode,
      };
    });
  }

  setPagePalette(pageId: string, paletteId?: string): void {
    this.commitProjectMutation((draft) => {
      const pg = draft.pages.find((p) => p.id === pageId);
      if (!pg) return;
      if (!paletteId || !paletteId.trim()) {
        delete pg.paletteId;
      } else {
        pg.paletteId = paletteId.trim();
      }
    });
  }

  upsertMultiPagePaletteRule(rule: { id?: string; label: string; paletteId: string; pageIds: string[] }): void {
    this.commitProjectMutation((draft) => {
      const prev = draft.colorTheme ?? {};
      const rules = [...(prev.multiPageRules ?? [])];
      const nextRule = {
        id: rule.id?.trim() || createNodeId('mpr'),
        label: rule.label.trim().slice(0, 60) || 'Theme Group',
        paletteId: rule.paletteId.trim() || 'obsidian-mono',
        pageIds: Array.from(new Set(rule.pageIds)),
      };
      const idx = rules.findIndex((r) => r.id === nextRule.id);
      if (idx >= 0) rules[idx] = nextRule;
      else rules.push(nextRule);
      draft.colorTheme = { ...prev, multiPageRules: rules };
    });
  }

  removeMultiPagePaletteRule(ruleId: string): void {
    this.commitProjectMutation((draft) => {
      if (!draft.colorTheme?.multiPageRules) return;
      draft.colorTheme.multiPageRules = draft.colorTheme.multiPageRules.filter((r) => r.id !== ruleId);
    });
  }

  upsertCustomPalette(palette: CustomColorPaletteEntry): void {
    const cleanId = palette.id.trim() || createNodeId('pal');
    const cleanEntry: CustomColorPaletteEntry = {
      ...structuredClone(palette),
      id: cleanId,
      name: palette.name.trim().slice(0, 48) || 'Custom Palette',
      summary: palette.summary.trim().slice(0, 140) || 'User custom color theme',
    };
    saveStoredCustomPalette(cleanEntry);
    this.commitProjectMutation((draft) => {
      const prev = draft.colorTheme ?? {};
      const list = [...(prev.customPalettes ?? [])].filter((p) => p.id !== cleanId);
      list.push(cleanEntry);
      draft.colorTheme = { ...prev, customPalettes: list };
    });
  }

  removeCustomPalette(paletteId: string): void {
    deleteStoredCustomPalette(paletteId);
    this.commitProjectMutation((draft) => {
      if (!draft.colorTheme?.customPalettes) return;
      draft.colorTheme.customPalettes = draft.colorTheme.customPalettes.filter((p) => p.id !== paletteId);
      if (draft.colorTheme.globalPaletteId === paletteId) {
        draft.colorTheme.globalPaletteId = 'obsidian-mono';
      }
    });
  }

  updatePageSettings(
    pageId: string,
    patch: {
      name: string;
      filename?: string;
      title?: string;
      seoDescription?: string;
      paletteId?: string;
      visibility?: PageVisibilityMode;
    }
  ): void {
    const cleanName = patch.name.trim().slice(0, 60);
    if (!cleanName) return;
    this.commitProjectMutation((draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (!page) return;
      page.name = cleanName;
      if (patch.title !== undefined) {
        page.title = patch.title.trim().slice(0, 120) || cleanName;
      }
      if (patch.filename !== undefined && patch.filename.trim()) {
        const sanitized = sanitizePageFilename(patch.filename);
        const stem = sanitized.replace(/\.html$/i, '');
        let candidate = sanitized;
        let idx = 2;
        while (draft.pages.some((p) => p.id !== pageId && p.filename === candidate)) {
          candidate = `${stem}-${idx}.html`;
          idx += 1;
        }
        page.filename = candidate;
      }
      if (patch.seoDescription !== undefined) {
        page.seo = { ...(page.seo ?? {}), description: patch.seoDescription.trim().slice(0, 300) };
      }
      if (patch.paletteId !== undefined) {
        if (patch.paletteId.trim()) page.paletteId = patch.paletteId.trim();
        else delete page.paletteId;
      }
      if (patch.visibility !== undefined) {
        page.access = {
          ...(page.access ?? { visibility: 'public' }),
          visibility: patch.visibility,
        };
      }
    });
  }

  setSiteTypography(patch: Partial<SiteTypographyConfig>): void {
    this.commitProjectMutation((draft) => {
      const current: SiteTypographyConfig = draft.typography
        ? structuredClone(draft.typography)
        : { defaultFont: 'Inter', headingFont: '', monoFont: 'JetBrains Mono', provider: 'google', customFontUrls: [] };

      if (patch.defaultFont !== undefined) {
        const clean = sanitizeFontFamilyName(patch.defaultFont);
        current.defaultFont = clean || 'Inter';
      }
      if (patch.headingFont !== undefined) {
        current.headingFont = sanitizeFontFamilyName(patch.headingFont);
      }
      if (patch.monoFont !== undefined) {
        current.monoFont = sanitizeFontFamilyName(patch.monoFont);
      }
      if (patch.provider === 'google' || patch.provider === 'bunny') {
        current.provider = patch.provider;
      }
      if (patch.customFontUrls !== undefined) {
        current.customFontUrls = patch.customFontUrls
          .map((u) => sanitizeFontStylesheetUrl(u))
          .filter((u): u is string => Boolean(u));
      }

      draft.typography = current;
    });
  }
}

function countCanvasNodes(node: CanvasNode): number {
  return 1 + node.children.reduce((acc, c) => acc + countCanvasNodes(c), 0);
}

function findLogicBlock(blocks: LogicBlock[], id: string): LogicBlock | null {
  for (const b of blocks) {
    if (b.id === id) return b;
    if (b.children) {
      const found = findLogicBlock(b.children, id);
      if (found) return found;
    }
  }
  return null;
}

function hasLogicDescendant(root: LogicBlock, id: string): boolean {
  if (root.id === id) return true;
  return (root.children ?? []).some((c) => hasLogicDescendant(c, id));
}

function findLogicParentList(
  blocks: LogicBlock[],
  id: string
): { list: LogicBlock[]; index: number } | null {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx !== -1) return { list: blocks, index: idx };
  for (const b of blocks) {
    if (b.children) {
      const nested = findLogicParentList(b.children, id);
      if (nested) return nested;
    }
  }
  return null;
}

function removeLogicBlockRecursive(blocks: LogicBlock[], id: string): LogicBlock[] {
  return blocks
    .filter((b) => b.id !== id)
    .map((b) => (b.children ? { ...b, children: removeLogicBlockRecursive(b.children, id) } : b));
}

function moveLogicBlockRecursive(blocks: LogicBlock[], id: string, delta: -1 | 1): boolean {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const next = idx + delta;
    if (next >= 0 && next < blocks.length) {
      const [item] = blocks.splice(idx, 1);
      blocks.splice(next, 0, item);
    }
    return true;
  }
  for (const b of blocks) {
    if (b.children && moveLogicBlockRecursive(b.children, id, delta)) return true;
  }
  return false;
}

function cloneNodeWithPrefix(node: CanvasNode, prefix: string): CanvasNode {
  return {
    ...structuredClone(node),
    id: `${prefix}--${node.id}`,
    children: node.children.map((c) => cloneNodeWithPrefix(c, prefix)),
  };
}

function stripSharedRoleMarkers(root: CanvasNode, role: SharedRegionRole): void {
  root.children = root.children.filter(
    (c) =>
      !(
        c.attrs['data-kaalon-shared-role'] === role &&
        c.attrs['data-kaalon-shared-instance'] === 'true'
      )
  );
  for (const child of root.children) {
    if (
      child.attrs['data-kaalon-shared-role'] === role &&
      child.attrs['data-kaalon-shared-master'] === 'true'
    ) {
      delete child.attrs['data-kaalon-shared-role'];
      delete child.attrs['data-kaalon-shared-master'];
    }
  }
}

function syncSharedRegionsInDraft(draft: KaalonProject): void {
  const regions = draft.sharedRegions;
  if (!regions) return;

  const roles: SharedRegionRole[] = ['header', 'footer'];
  for (const role of roles) {
    const cfg = regions[role];
    if (!cfg) continue;

    const srcPage = draft.pages.find((p) => p.id === cfg.sourcePageId);
    const master = srcPage ? findNodeById(srcPage.root, cfg.sourceNodeId) : null;
    if (!srcPage || !master) {
      delete regions[role];
      for (const page of draft.pages) {
        stripSharedRoleMarkers(page.root, role);
      }
      continue;
    }

    master.attrs['data-kaalon-shared-role'] = role;
    master.attrs['data-kaalon-shared-master'] = 'true';
    delete master.attrs['data-kaalon-shared-instance'];
    delete master.attrs['data-kaalon-shared-origin'];

    const targetIds = new Set(
      cfg.scope === 'all'
        ? draft.pages.filter((p) => p.id !== cfg.sourcePageId).map((p) => p.id)
        : cfg.pageIds.filter((id) => id !== cfg.sourcePageId)
    );

    for (const page of draft.pages) {
      if (page.id === cfg.sourcePageId) continue;

      const existingIdx = page.root.children.findIndex(
        (c) =>
          c.attrs['data-kaalon-shared-role'] === role &&
          c.attrs['data-kaalon-shared-instance'] === 'true'
      );

      if (!targetIds.has(page.id)) {
        if (existingIdx !== -1) {
          page.root.children.splice(existingIdx, 1);
        }
        continue;
      }

      const cloned = cloneNodeWithPrefix(master, `shared-${role}-${page.id}`);
      delete cloned.attrs['data-kaalon-shared-master'];
      cloned.attrs['data-kaalon-shared-role'] = role;
      cloned.attrs['data-kaalon-shared-instance'] = 'true';
      cloned.attrs['data-kaalon-shared-origin'] = master.id;
      if (cfg.locked) {
        cloned.attrs['data-kaalon-locked'] = 'true';
      } else {
        delete cloned.attrs['data-kaalon-locked'];
      }

      if (existingIdx !== -1) {
        page.root.children.splice(existingIdx, 1, cloned);
      } else if (role === 'header') {
        page.root.children.unshift(cloned);
      } else {
        page.root.children.push(cloned);
      }
    }
  }
}
