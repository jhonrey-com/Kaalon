import type { KaalonStore } from './state';
import type { StudioView } from './types';

export interface StudioRouteTarget {
  studioView: StudioView;
  pageFilename?: string;
  suiteTab?: string;
}

const VALID_VIEWS = new Set<StudioView>([
  'dashboard',
  'editor',
  'suite',
  'brand',
  'security',
  'ai',
  'guide',
  'setup',
  'settings',
  'server-panel',
]);

export function encodeStudioHash(target: StudioRouteTarget): string {
  if (target.studioView === 'editor') {
    const pagePart = target.pageFilename?.trim() || 'index.html';
    return `#/editor/${encodeURIComponent(pagePart)}`;
  }
  if (target.studioView === 'suite') {
    const tabPart = target.suiteTab?.trim() || 'tokens';
    return `#/suite/${encodeURIComponent(tabPart)}`;
  }
  return `#/${target.studioView}`;
}

export function parseStudioHash(hash: string): StudioRouteTarget | null {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return null;
  const [rawView, ...rest] = clean.split('/');
  const view = rawView as StudioView;
  if (!VALID_VIEWS.has(view)) return null;

  if (view === 'editor') {
    const rawPage = rest.join('/');
    return {
      studioView: 'editor',
      pageFilename: rawPage ? decodeURIComponent(rawPage) : undefined,
    };
  }
  if (view === 'suite') {
    const rawTab = rest[0];
    return {
      studioView: 'suite',
      suiteTab: rawTab ? decodeURIComponent(rawTab) : 'tokens',
    };
  }
  return { studioView: view };
}

export function initStudioHistoryRouter(
  store: KaalonStore,
  hooks: {
    getActiveSuiteTab: () => string;
    openSuiteTab: (tabId: string) => void;
  }
): { syncRoute: (push?: boolean) => void } {
  let applyingPopstate = false;
  let lastWrittenHash = '';

  const buildCurrentHash = (): string => {
    const st = store.getState();
    const activePage = store.getActivePage();
    return encodeStudioHash({
      studioView: st.studioView,
      pageFilename: activePage?.filename,
      suiteTab: hooks.getActiveSuiteTab(),
    });
  };

  const applyRouteTarget = (target: StudioRouteTarget) => {
    applyingPopstate = true;
    try {
      const st = store.getState();
      if (target.pageFilename) {
        const pg = st.project.pages.find(
          (p) => p.filename === target.pageFilename || p.id === target.pageFilename
        );
        if (pg && pg.id !== st.activePageId) {
          store.setActivePage(pg.id);
        }
      }
      if (target.studioView === 'suite' && target.suiteTab) {
        hooks.openSuiteTab(target.suiteTab);
      } else if (store.getState().studioView !== target.studioView) {
        store.setStudioView(target.studioView);
      }
      lastWrittenHash = buildCurrentHash();
    } finally {
      applyingPopstate = false;
    }
  };

  const syncRoute = (push = true) => {
    if (applyingPopstate || typeof window === 'undefined') return;
    const nextHash = buildCurrentHash();
    if (nextHash === lastWrittenHash) return;
    lastWrittenHash = nextHash;
    try {
      if (push) {
        window.history.pushState({ kaalonHash: nextHash }, '', nextHash);
      } else {
        window.history.replaceState({ kaalonHash: nextHash }, '', nextHash);
      }
    } catch {
      // Ignore restricted history state in sandboxed frames
    }
  };

  if (typeof window !== 'undefined') {
    const initial = parseStudioHash(window.location.hash);
    if (initial) {
      applyRouteTarget(initial);
    } else {
      syncRoute(false);
    }

    window.addEventListener('popstate', () => {
      const target = parseStudioHash(window.location.hash);
      if (target) {
        applyRouteTarget(target);
      }
    });
  }

  return { syncRoute };
}
