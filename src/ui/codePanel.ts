import { compilePageHtml, compileProjectScript, compileStylesheet } from '../core/htmlCodec';
import type { KaalonStore } from '../core/state';

export interface CodePanelController {
  element: HTMLElement;
  openFile: (filePath: string) => void;
}

export function createCodePanel(store: KaalonStore): CodePanelController {
  const panel = document.createElement('section');
  panel.className = 'code-panel';

  let activeTab: 'html' | 'css' | 'js' | 'manifest' | 'asset' = 'html';
  let inspectedFilePath = '';

  const header = document.createElement('div');
  header.className = 'code-panel-header';

  const tabsWrap = document.createElement('div');
  tabsWrap.className = 'code-tabs';
  const tabs: { id: 'html' | 'css' | 'js' | 'manifest'; label: string }[] = [
    { id: 'html', label: 'HTML' },
    { id: 'css', label: 'styles.css' },
    { id: 'js', label: 'app.js' },
    { id: 'manifest', label: '.kaalon' },
  ];

  const tabBtns = new Map<'html' | 'css' | 'js' | 'manifest', HTMLButtonElement>();
  for (const t of tabs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-tab';
    btn.textContent = t.label;
    btn.addEventListener('click', () => {
      activeTab = t.id;
      inspectedFilePath = '';
      render();
    });
    tabBtns.set(t.id, btn);
    tabsWrap.appendChild(btn);
  }

  const assetTabBadge = document.createElement('span');
  assetTabBadge.className = 'code-tab active';
  assetTabBadge.hidden = true;
  tabsWrap.appendChild(assetTabBadge);

  const rightActions = document.createElement('div');
  rightActions.className = 'topbar-group';

  const guideLabel = document.createElement('label');
  guideLabel.className = 'guide-toggle-label';
  const guideCheck = document.createElement('input');
  guideCheck.type = 'checkbox';
  guideCheck.className = 'k-switch';
  guideCheck.addEventListener('change', () => {
    store.setIncludeCodeGuides(guideCheck.checked);
  });
  const guideText = document.createElement('span');
  guideText.textContent = 'Code Guides';
  guideLabel.append(guideCheck, guideText);

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'tb-btn';
  applyBtn.textContent = 'Apply JS/CSS';

  const legendBar = document.createElement('div');
  legendBar.className = 'code-logic-legend';
  legendBar.hidden = true;

  const editor = document.createElement('textarea');
  editor.className = 'code-editor-area';
  editor.spellcheck = false;

  applyBtn.addEventListener('click', () => {
    if (activeTab === 'js') {
      store.updateCustomCode('js', editor.value);
    } else if (activeTab === 'css') {
      store.updateCustomCode('css', editor.value);
    }
  });

  rightActions.append(guideLabel, applyBtn);
  header.append(tabsWrap, rightActions);
  panel.append(header, legendBar, editor);

  const render = () => {
    const st = store.getState();
    const isSplit = st.workspaceMode === 'split';
    panel.classList.toggle('is-open', isSplit);
    if (!isSplit) return;

    guideCheck.checked = Boolean(st.project.manifest.includeCodeGuides);
    for (const [id, btn] of tabBtns) {
      btn.classList.toggle('active', activeTab === id);
    }
    assetTabBadge.hidden = activeTab !== 'asset' || !inspectedFilePath;
    assetTabBadge.textContent = inspectedFilePath;

    const groups = st.project.logicGroups ?? [];
    const stacks = st.project.logicStacks ?? [];
    if (activeTab === 'js' && (groups.length > 0 || stacks.length > 0)) {
      legendBar.replaceChildren();
      legendBar.hidden = false;
      const prefix = document.createElement('span');
      prefix.className = 'code-legend-label';
      prefix.textContent = 'Logic Groups:';
      legendBar.appendChild(prefix);
      for (const g of groups) {
        const chip = document.createElement('span');
        chip.className = 'code-legend-chip';
        const dot = document.createElement('span');
        dot.className = 'rail-swatch';
        dot.style.background = g.color;
        const txt = document.createElement('span');
        txt.textContent = g.name;
        chip.append(dot, txt);
        legendBar.appendChild(chip);
      }
      if (groups.length === 0) {
        const chip = document.createElement('span');
        chip.className = 'code-legend-chip';
        chip.textContent = `${stacks.length} active stack(s)`;
        legendBar.appendChild(chip);
      }
    } else {
      legendBar.hidden = true;
    }

    const page = store.getActivePage();
    if (activeTab === 'html') {
      editor.readOnly = true;
      applyBtn.hidden = true;
      editor.value = compilePageHtml(
        page,
        undefined,
        undefined,
        Boolean(st.project.manifest.includeCodeGuides)
      );
    } else if (activeTab === 'css') {
      editor.readOnly = false;
      applyBtn.hidden = false;
      editor.value = st.project.customCss || compileStylesheet(st.project);
    } else if (activeTab === 'js') {
      editor.readOnly = false;
      applyBtn.hidden = false;
      editor.value = compileProjectScript(st.project);
    } else if (activeTab === 'asset' && inspectedFilePath) {
      editor.readOnly = true;
      applyBtn.hidden = true;
      const targetPage = st.project.pages.find((p) => p.filename === inspectedFilePath);
      if (targetPage) {
        editor.value = compilePageHtml(
          targetPage,
          undefined,
          undefined,
          Boolean(st.project.manifest.includeCodeGuides)
        );
      } else {
        editor.value = st.project.files[inspectedFilePath] ?? '';
      }
    } else {
      editor.readOnly = true;
      applyBtn.hidden = true;
      editor.value = JSON.stringify(st.project.manifest, null, 2);
    }
  };

  function openFile(filePath: string): void {
    const clean = filePath.trim();
    if (clean === 'styles.css') {
      activeTab = 'css';
      inspectedFilePath = '';
    } else if (clean === 'app.js') {
      activeTab = 'js';
      inspectedFilePath = '';
    } else if (clean.endsWith('.html')) {
      const matchPage = store.getState().project.pages.find((p) => p.filename === clean);
      if (matchPage) store.setActivePage(matchPage.id);
      activeTab = 'html';
      inspectedFilePath = '';
    } else {
      activeTab = 'asset';
      inspectedFilePath = clean;
    }
    if (store.getState().workspaceMode !== 'split') {
      store.setWorkspaceMode('split');
    } else {
      render();
    }
  }

  render();
  store.subscribe(render);
  return { element: panel, openFile };
}
