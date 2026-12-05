import { BLOCK_DEFINITIONS, CONTAINER_TAGS, createBlockNode, SECTION_DEFINITIONS } from '../core/blocks';
import { exportProjectZip, exportSingleHtml } from '../core/io';
import { createKaalonLandingProject } from '../core/kaalonLandingProject';
import type { KaalonStore } from '../core/state';
import type { EnterpriseModalTab } from './enterpriseModal';

interface PaletteAction {
  label: string;
  hint: string;
  run: () => void;
}

export function createCommandPalette(
  store: KaalonStore,
  extras?: {
    onOpenLogoStudio?: () => void;
    onOpenLogicStudio?: () => void;
    onOpenServerModal?: () => void;
    onOpenTemplatesModal?: () => void;
    onToggleTerminal?: () => void;
    onToggleQuickInsert?: () => void;
    onOpenDepsModal?: () => void;
    onOpenDocsModal?: (section: 'course' | 'help') => void;
    onOpenEnterpriseModal?: (tab?: EnterpriseModalTab) => void;
    onOpenSettings?: () => void;
  }
): {
  element: HTMLElement;
  open: () => void;
  close: () => void;
} {
  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'palette-modal';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'palette-input';
  input.placeholder = 'Search sections, blocks, tools, or actions...';

  const list = document.createElement('div');
  list.className = 'palette-list';

  modal.append(input, list);
  backdrop.appendChild(modal);

  function buildActions(): PaletteAction[] {
    const actions: PaletteAction[] = [];

    if (extras?.onOpenLogoStudio) {
      actions.push({
        label: 'Open Vector Icon & Logo Studio',
        hint: 'Studio',
        run: extras.onOpenLogoStudio,
      });
    }
    if (extras?.onOpenLogicStudio) {
      actions.push({
        label: 'Open Visual Logic Blocks',
        hint: 'Studio',
        run: extras.onOpenLogicStudio,
      });
    }
    if (extras?.onOpenServerModal) {
      actions.push({
        label: 'Open Localhost / Wi-Fi LAN Preview Host',
        hint: 'Host',
        run: extras.onOpenServerModal,
      });
    }
    if (extras?.onToggleTerminal) {
      actions.push({
        label: 'Toggle Integrated Terminal',
        hint: 'Shell',
        run: extras.onToggleTerminal,
      });
    }
    if (extras?.onToggleQuickInsert) {
      actions.push({
        label: 'Toggle Immersive Quick-Insert Search Overlay',
        hint: 'Ctrl+Shift+K',
        run: extras.onToggleQuickInsert,
      });
    }
    if (extras?.onOpenDepsModal) {
      actions.push({
        label: 'Open Packages, @kaalon/ui & BYOK Connectors',
        hint: 'Dependencies',
        run: extras.onOpenDepsModal,
      });
    }
    if (extras?.onOpenEnterpriseModal) {
      const openEnt = extras.onOpenEnterpriseModal;
      actions.push(
        { label: 'Site Suite: Global Design Tokens', hint: 'Ctrl+Shift+E', run: () => openEnt('tokens') },
        { label: 'Site Suite: Reusable Components & Sync', hint: 'Components', run: () => openEnt('components') },
        { label: 'Site Suite: SEO, Sitemap & Redirects', hint: 'SEO', run: () => openEnt('seo') },
        { label: 'Site Suite: Headless CMS Collections', hint: 'CMS JSON', run: () => openEnt('cms') },
        { label: 'Site Suite: Access, Cookies & Tracking', hint: 'Access', run: () => openEnt('access') },
        { label: 'Site Suite: Domains & Subdomains', hint: 'Domains', run: () => openEnt('domains') },
        { label: 'Site Suite: Visitor Right-Click Menu', hint: 'Context Menu', run: () => openEnt('context-menu') },
        { label: 'Site Suite: Snapshots & Readiness Audit', hint: 'Audit', run: () => openEnt('audit') }
      );
    }
    if (extras?.onOpenSettings) {
      actions.push({
        label: 'Open Settings & Custom .kaalon Key',
        hint: 'Ctrl+,',
        run: extras.onOpenSettings,
      });
    }

    actions.push({
      label: 'Load Kaalon Landing Page Template',
      hint: 'Template',
      run: () => store.loadProject(createKaalonLandingProject()),
    });

    for (const sec of SECTION_DEFINITIONS) {
      actions.push({
        label: `Insert Section: ${sec.label}`,
        hint: 'Section',
        run: () => {
          const node = createBlockNode(sec.id);
          if (node) store.insertNode(node);
        },
      });
    }

    for (const block of BLOCK_DEFINITIONS) {
      actions.push({
        label: `Insert Element: ${block.label}`,
        hint: `<${block.tag}>`,
        run: () => {
          const node = createBlockNode(block.id);
          if (!node) return;
          const sel = store.getSelectedNode();
          const parentId = sel && CONTAINER_TAGS.has(sel.tag) ? sel.id : undefined;
          store.insertNode(node, parentId);
        },
      });
    }

    for (const page of store.getState().project.pages) {
      actions.push({
        label: `Switch to page: ${page.name}`,
        hint: page.filename,
        run: () => store.setActivePage(page.id),
      });
    }

    actions.push(
      { label: 'View: Workspace Dashboard (Sites)', hint: 'View', run: () => store.setStudioView('dashboard') },
      { label: 'View: Visual Page Editor', hint: 'View', run: () => store.setStudioView('editor') },
      { label: 'View: Full-Page Brand & Logo Studio', hint: 'View', run: () => store.setStudioView('brand') },
      { label: 'View: Components Reference Guide', hint: 'View', run: () => store.setStudioView('guide') },
      { label: 'Workspace: Canvas', hint: 'Mode', run: () => store.setWorkspaceMode('canvas') },
      { label: 'Workspace: Split Code', hint: 'Mode', run: () => store.setWorkspaceMode('split') },
      { label: 'Workspace: Full Canvas', hint: 'Mode', run: () => store.setWorkspaceMode('full') },
      { label: 'Viewport: Desktop', hint: '100%', run: () => store.setViewportMode('desktop') },
      { label: 'Viewport: Tablet', hint: '768px', run: () => store.setViewportMode('tablet') },
      { label: 'Viewport: Mobile', hint: '390px', run: () => store.setViewportMode('mobile') },
      {
        label: 'Toggle Code Guides (Learning Comments)',
        hint: 'Code',
        run: () => store.setIncludeCodeGuides(!store.getState().project.manifest.includeCodeGuides),
      },
      {
        label: 'Toggle Theme (Obsidian / Light)',
        hint: 'Theme',
        run: () => store.setTheme(store.getState().theme === 'obsidian' ? 'light' : 'obsidian'),
      },
      {
        label: 'Export Project (.zip)',
        hint: 'Export',
        run: () => {
          void exportProjectZip(store.getState().project);
        },
      },
      {
        label: 'Export Standalone Page (.html)',
        hint: 'Export',
        run: () => exportSingleHtml(store.getState().project, store.getState().activePageId),
      },
      {
        label: 'Open Kaalon Academy (Course)',
        hint: 'Docs',
        run: () => (extras?.onOpenDocsModal ? extras.onOpenDocsModal('course') : window.open('./course/index.html', '_blank', 'noopener')),
      },
      {
        label: 'Open Help Center & FAQ',
        hint: 'Docs',
        run: () => (extras?.onOpenDocsModal ? extras.onOpenDocsModal('help') : window.open('./help/index.html', '_blank', 'noopener')),
      }
    );

    return actions;
  }

  function renderList(): void {
    const q = input.value.trim().toLowerCase();
    const matches = buildActions().filter(
      (a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
    list.replaceChildren();
    for (const action of matches.slice(0, 14)) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'palette-item';
      const label = document.createElement('span');
      label.textContent = action.label;
      const hint = document.createElement('span');
      hint.className = 'palette-hint';
      hint.textContent = action.hint;
      item.append(label, hint);
      item.addEventListener('click', () => {
        close();
        action.run();
      });
      list.appendChild(item);
    }
  }

  function open(): void {
    backdrop.hidden = false;
    input.value = '';
    renderList();
    input.focus();
  }

  function close(): void {
    backdrop.hidden = true;
  }

  input.addEventListener('input', renderList);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter') {
      const first = list.querySelector<HTMLButtonElement>('.palette-item');
      first?.click();
    }
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  return { element: backdrop, open, close };
}
