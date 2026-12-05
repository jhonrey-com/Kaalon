import { BLOCK_DEFINITIONS, CONTAINER_TAGS, createBlockNode, SECTION_CATEGORIES, SECTION_DEFINITIONS } from '../core/blocks';
import { getBlockDoc, WORKFLOW_GUIDES } from '../core/elementDocs';
import { getRecommendedGuideBlocks, recordGuideActivity } from '../core/guideRecommendations';
import { compileNodesHtml } from '../core/htmlCodec';
import type { KaalonStore } from '../core/state';
import { createElementVectorGlyph, createSectionVectorSvg } from './sectionVectors';

let activePopover: HTMLElement | null = null;

export function closeBlockInfoPopover(): void {
  if (activePopover) {
    activePopover.remove();
    activePopover = null;
  }
}

export function showBlockInfoPopover(
  id: string,
  anchorEl: HTMLElement,
  store: KaalonStore,
  onOpenGuide: (focusId: string) => void,
  onNotify: (msg: string) => void
): void {
  closeBlockInfoPopover();
  const doc = getBlockDoc(id);
  if (!doc) return;

  const pop = document.createElement('div');
  pop.className = 'block-info-popover';

  const head = document.createElement('div');
  head.className = 'info-pop-head';
  const title = document.createElement('strong');
  title.textContent = doc.title;
  const tagBadge = document.createElement('span');
  tagBadge.className = 'template-badge';
  tagBadge.textContent = `<${doc.tag}>`;
  head.append(title, tagBadge);

  const over = document.createElement('p');
  over.className = 'info-pop-copy';
  over.textContent = doc.overview;

  const propsTitle = document.createElement('div');
  propsTitle.className = 'section-label';
  propsTitle.textContent = 'Key Properties';
  const ul = document.createElement('ul');
  ul.className = 'info-pop-list';
  for (const kp of doc.keyProperties) {
    const li = document.createElement('li');
    li.textContent = kp;
    ul.appendChild(li);
  }

  const logicTitle = document.createElement('div');
  logicTitle.className = 'section-label';
  logicTitle.textContent = 'Visual Logic & Usage';
  const logicP = document.createElement('p');
  logicP.className = 'info-pop-copy';
  logicP.textContent = doc.logicRecipe;

  const btnRow = document.createElement('div');
  btnRow.className = 'info-pop-actions';

  const insertBtn = document.createElement('button');
  insertBtn.type = 'button';
  insertBtn.className = 'tb-btn tb-btn-primary';
  insertBtn.textContent = 'Insert into Page';
  insertBtn.addEventListener('click', () => {
    const node = createBlockNode(id);
    if (node) {
      const sel = store.getSelectedNode();
      const parentId = doc.kind === 'element' && sel && CONTAINER_TAGS.has(sel.tag) ? sel.id : undefined;
      store.insertNode(node, parentId);
      onNotify(`Inserted ${doc.title}`);
    }
    closeBlockInfoPopover();
  });

  const guideBtn = document.createElement('button');
  guideBtn.type = 'button';
  guideBtn.className = 'tb-btn';
  guideBtn.textContent = 'Open Full Guide';
  guideBtn.addEventListener('click', () => {
    closeBlockInfoPopover();
    onOpenGuide(id);
  });

  btnRow.append(insertBtn, guideBtn);
  pop.append(head, over, propsTitle, ul, logicTitle, logicP, btnRow);

  document.body.appendChild(pop);
  const aRect = anchorEl.getBoundingClientRect();
  const pRect = pop.getBoundingClientRect();
  const left = Math.max(12, Math.min(aRect.right + 10, window.innerWidth - pRect.width - 12));
  const top = Math.max(54, Math.min(aRect.top - 10, window.innerHeight - pRect.height - 12));
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
  activePopover = pop;

  const onOutside = (ev: MouseEvent) => {
    const t = ev.target as Node | null;
    if (t && (pop.contains(t) || anchorEl.contains(t))) return;
    closeBlockInfoPopover();
    document.removeEventListener('mousedown', onOutside);
  };
  window.setTimeout(() => document.addEventListener('mousedown', onOutside), 10);
}

export interface ElementsGuideController {
  element: HTMLElement;
  focusBlock: (id?: string) => void;
  refresh: () => void;
}

export function createElementsGuideView(
  store: KaalonStore,
  onNotify: (msg: string) => void
): ElementsGuideController {
  const root = document.createElement('section');
  root.className = 'guide-page-view';

  let kindFilter: 'recommended' | 'all' | 'section' | 'element' | 'workflows' = 'recommended';
  let catFilter = 'All';
  let query = '';
  let focusedId: string | null = null;
  const expandedSnippetIds = new Set<string>();

  const allIds = [
    ...SECTION_DEFINITIONS.map((s) => s.id),
    ...BLOCK_DEFINITIONS.map((b) => b.id),
  ];

  const TOPIC_CARDS: { title: string; summary: string; kind: 'section' | 'element' | 'workflows'; cat: string }[] = [
    { title: 'Page Layout & Headers', summary: 'Headers, footers, split grids, containers, and responsive sections.', kind: 'section', cat: 'Navigation' },
    { title: 'Hero & Feature Showcase', summary: 'Hero stages, product highlights, testimonials, and pricing blocks.', kind: 'section', cat: 'Hero' },
    { title: 'Forms, Auth & Billing', summary: 'Inputs, signup flows, passcode gates, wallets, and coupons.', kind: 'element', cat: 'Forms & Input' },
    { title: 'API, SQL & Cloud Connectors', summary: 'REST, GraphQL, Supabase, Firebase, Cloudflare, and webhook elements.', kind: 'element', cat: 'API & Database' },
    { title: 'Interactive & Hover Cards', summary: 'Hover boxes, tabs, accordions, dialogs, and toast notifications.', kind: 'element', cat: 'Interactive' },
    { title: 'Workflow & Architecture Recipes', summary: 'Step-by-step patterns linking pages, logic, cookies, and domains.', kind: 'workflows', cat: 'All' },
  ];

  function buildDocCard(id: string, reasonBadge?: string): HTMLElement | null {
    const doc = getBlockDoc(id);
    if (!doc) return null;

    const card = document.createElement('article');
    card.className = 'guide-card' + (focusedId === doc.id ? ' is-highlighted' : '');

    if (doc.kind === 'section') {
      const thumb = document.createElement('div');
      thumb.className = 'sec-vector-thumb';
      thumb.appendChild(createSectionVectorSvg(doc.id));
      card.appendChild(thumb);
    } else {
      const elThumb = document.createElement('div');
      elThumb.className = 'guide-el-thumb';
      elThumb.appendChild(createElementVectorGlyph(doc.id, doc.category, doc.tag));
      card.appendChild(elThumb);
    }

    const top = document.createElement('div');
    top.className = 'template-meta-row';
    const title = document.createElement('strong');
    title.textContent = doc.title;
    const badge = document.createElement('span');
    badge.className = 'template-badge';
    badge.textContent = `${doc.category} — <${doc.tag}>`;
    top.append(title, badge);

    if (reasonBadge) {
      const reasonEl = document.createElement('div');
      reasonEl.className = 'guide-reason-pill';
      reasonEl.textContent = reasonBadge;
      card.appendChild(reasonEl);
    }

    const over = document.createElement('p');
    over.className = 'guide-card-copy';
    over.textContent = doc.overview;

    const metaBox = document.createElement('div');
    metaBox.className = 'guide-meta-box';
    const kp = document.createElement('div');
    kp.textContent = `Key properties: ${doc.keyProperties.join(' / ')}`;
    const lr = document.createElement('div');
    lr.textContent = `Visual Logic pairing: ${doc.logicRecipe}`;
    const uc = document.createElement('div');
    uc.textContent = `Recommended usage: ${doc.useCase}`;
    metaBox.append(kp, lr, uc);

    const snippetPre = document.createElement('pre');
    snippetPre.className = 'ent-code-preview';
    snippetPre.hidden = !expandedSnippetIds.has(doc.id);
    if (!snippetPre.hidden) {
      const sample = createBlockNode(doc.id);
      snippetPre.textContent = sample ? compileNodesHtml([sample]) : `<${doc.tag}></${doc.tag}>`;
    }

    const actRow = document.createElement('div');
    actRow.className = 'guide-card-actions';

    const snippetBtn = document.createElement('button');
    snippetBtn.type = 'button';
    snippetBtn.className = 'tb-btn tb-btn-primary';
    snippetBtn.textContent = expandedSnippetIds.has(doc.id) ? 'Hide HTML Example' : 'View Usage & HTML';
    snippetBtn.addEventListener('click', () => {
      recordGuideActivity({ blockId: doc.id, category: doc.category });
      if (expandedSnippetIds.has(doc.id)) {
        expandedSnippetIds.delete(doc.id);
        snippetPre.hidden = true;
        snippetBtn.textContent = 'View Usage & HTML';
      } else {
        expandedSnippetIds.add(doc.id);
        const sample = createBlockNode(doc.id);
        snippetPre.textContent = sample ? compileNodesHtml([sample]) : `<${doc.tag}></${doc.tag}>`;
        snippetPre.hidden = false;
        snippetBtn.textContent = 'Hide HTML Example';
      }
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tb-btn';
    copyBtn.textContent = 'Copy HTML';
    copyBtn.addEventListener('click', () => {
      const sample = createBlockNode(doc.id);
      const html = sample ? compileNodesHtml([sample]) : `<${doc.tag}></${doc.tag}>`;
      navigator.clipboard?.writeText(html).catch(() => {});
      onNotify(`Copied HTML snippet for ${doc.title}`);
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn';
    addBtn.textContent = 'Add to Active Page';
    addBtn.addEventListener('click', () => {
      recordGuideActivity({ blockId: doc.id, category: doc.category });
      const node = createBlockNode(doc.id);
      if (node) {
        store.insertNode(node);
        onNotify(`Added ${doc.title} to active page`);
      }
    });

    actRow.append(snippetBtn, copyBtn, addBtn);
    card.append(top, over, metaBox, snippetPre, actRow);
    return card;
  }

  function render(): void {
    const container = document.createElement('div');
    container.className = 'dashboard-container';

    const header = document.createElement('div');
    header.className = 'dash-header';
    const titleCol = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'dash-title';
    h1.textContent = 'Components & Usage Guide';
    const sub = document.createElement('p');
    sub.className = 'dash-subtitle';
    sub.textContent =
      'Personalized component recommendations from your recent searches and active page structure. Search or pick a topic to inspect usage notes and clean HTML snippets.';
    titleCol.append(h1, sub);

    const headerRight = document.createElement('div');
    headerRight.className = 'topbar-group';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'prop-input guide-search-input';
    searchInput.placeholder = 'Search guide (e.g. auth, hero, form, accordion, hover)...';
    searchInput.value = query;
    let searchTimer: number | undefined;
    searchInput.addEventListener('input', () => {
      query = searchInput.value;
      focusedId = null;
      if (query.trim() && kindFilter === 'recommended') {
        kindFilter = 'all';
      }
      if (searchTimer) window.clearTimeout(searchTimer);
      const val = query;
      if (val.trim().length >= 2) {
        searchTimer = window.setTimeout(() => recordGuideActivity({ searchTerm: val }), 450);
      }
      renderGridOnly();
    });

    const backEditorBtn = document.createElement('button');
    backEditorBtn.type = 'button';
    backEditorBtn.className = 'tb-btn';
    backEditorBtn.textContent = 'Back to Editor';
    backEditorBtn.addEventListener('click', () => store.setStudioView('editor'));

    headerRight.append(searchInput, backEditorBtn);
    header.append(titleCol, headerRight);

    const controlsRow = document.createElement('div');
    controlsRow.className = 'guide-filters-bar';

    const kindSeg = document.createElement('div');
    kindSeg.className = 'segmented';
    for (const k of [
      { id: 'recommended', label: 'Recommended & Topics' },
      { id: 'section', label: 'Sections Catalog' },
      { id: 'element', label: 'Elements Catalog' },
      { id: 'workflows', label: 'Workflow Recipes' },
      { id: 'all', label: 'All Results' },
    ] as const) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn' + (kindFilter === k.id ? ' active' : '');
      b.textContent = k.label;
      b.addEventListener('click', () => {
        kindFilter = k.id;
        focusedId = null;
        render();
      });
      kindSeg.appendChild(b);
    }

    const catSel = document.createElement('select');
    catSel.className = 'tb-select';
    for (const c of [
      'All',
      ...SECTION_CATEGORIES,
      'Layout',
      'Typography',
      'Forms & Input',
      'Interactive',
      'API & Database',
      'Commerce',
      'Auth & Security',
      'Media',
      'Code',
    ]) {
      const o = document.createElement('option');
      o.value = c;
      o.textContent = c === 'All' ? 'All Categories' : c;
      if (catFilter === c) o.selected = true;
      catSel.appendChild(o);
    }
    catSel.addEventListener('change', () => {
      catFilter = catSel.value;
      if (catFilter !== 'All' && kindFilter === 'recommended') {
        kindFilter = 'all';
      }
      focusedId = null;
      recordGuideActivity({ category: catFilter });
      renderGridOnly();
    });

    controlsRow.append(kindSeg, catSel);

    const contentMount = document.createElement('div');

    function renderGridOnly(): void {
      contentMount.replaceChildren();
      const q = query.trim().toLowerCase();

      if (kindFilter === 'recommended' && !q && !focusedId && catFilter === 'All') {
        const recHead = document.createElement('div');
        recHead.className = 'section-label';
        recHead.textContent = 'Recommended for Your Project & Recent Activity';
        contentMount.appendChild(recHead);

        const recGrid = document.createElement('div');
        recGrid.className = 'guide-cards-grid';
        const recs = getRecommendedGuideBlocks(store.getState().project, 8);
        for (const r of recs) {
          const card = buildDocCard(r.id, r.reason);
          if (card) recGrid.appendChild(card);
        }
        contentMount.appendChild(recGrid);

        const topicsHead = document.createElement('div');
        topicsHead.className = 'section-label';
        topicsHead.style.marginTop = '20px';
        topicsHead.textContent = 'Browse Documentation Topics';
        contentMount.appendChild(topicsHead);

        const topicsGrid = document.createElement('div');
        topicsGrid.className = 'guide-cards-grid';
        for (const tc of TOPIC_CARDS) {
          const tCard = document.createElement('article');
          tCard.className = 'guide-card';
          const tTitle = document.createElement('strong');
          tTitle.textContent = tc.title;
          const tCopy = document.createElement('p');
          tCopy.className = 'guide-card-copy';
          tCopy.textContent = tc.summary;
          const openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'tb-btn';
          openBtn.textContent = 'Explore Topic';
          openBtn.addEventListener('click', () => {
            kindFilter = tc.kind;
            catFilter = tc.cat;
            recordGuideActivity({ category: tc.cat });
            render();
          });
          tCard.append(tTitle, tCopy, openBtn);
          topicsGrid.appendChild(tCard);
        }
        contentMount.appendChild(topicsGrid);
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'guide-cards-grid';

      if (kindFilter === 'workflows') {
        for (const wg of WORKFLOW_GUIDES) {
          if (
            q &&
            !wg.title.toLowerCase().includes(q) &&
            !wg.summary.toLowerCase().includes(q) &&
            !wg.steps.some((s) => s.toLowerCase().includes(q))
          ) {
            continue;
          }
          const card = document.createElement('article');
          card.className = 'guide-card';
          const top = document.createElement('div');
          top.className = 'template-meta-row';
          const title = document.createElement('strong');
          title.textContent = wg.title;
          const badge = document.createElement('span');
          badge.className = 'template-badge';
          badge.textContent = wg.category;
          top.append(title, badge);
          const summary = document.createElement('p');
          summary.className = 'guide-card-copy';
          summary.textContent = wg.summary;
          const stepsList = document.createElement('ol');
          stepsList.className = 'info-pop-list';
          for (const stp of wg.steps) {
            const li = document.createElement('li');
            li.textContent = stp;
            stepsList.appendChild(li);
          }
          card.append(top, summary, stepsList);
          grid.appendChild(card);
        }
        contentMount.appendChild(grid);
        return;
      }

      const MATCH_LIMIT = 48;
      let rendered = 0;
      for (const id of allIds) {
        if (rendered >= MATCH_LIMIT && !focusedId) break;
        const doc = getBlockDoc(id);
        if (!doc) continue;
        if (focusedId && doc.id !== focusedId && !q) continue;
        if (kindFilter !== 'all' && kindFilter !== 'recommended' && doc.kind !== kindFilter) continue;
        if (catFilter !== 'All' && doc.category !== catFilter) continue;
        if (
          q &&
          !doc.title.toLowerCase().includes(q) &&
          !doc.category.toLowerCase().includes(q) &&
          !doc.overview.toLowerCase().includes(q) &&
          !doc.tag.toLowerCase().includes(q)
        ) {
          continue;
        }
        const card = buildDocCard(doc.id);
        if (card) {
          grid.appendChild(card);
          rendered += 1;
        }
      }

      if (focusedId) {
        const clearFocusBtn = document.createElement('button');
        clearFocusBtn.type = 'button';
        clearFocusBtn.className = 'tb-btn';
        clearFocusBtn.style.marginBottom = '12px';
        clearFocusBtn.textContent = 'Return to Recommended Guide';
        clearFocusBtn.addEventListener('click', () => {
          focusedId = null;
          kindFilter = 'recommended';
          catFilter = 'All';
          render();
        });
        contentMount.appendChild(clearFocusBtn);
      }

      contentMount.appendChild(grid);
    }

    renderGridOnly();
    container.append(header, controlsRow, contentMount);
    root.replaceChildren(container);
  }

  render();

  return {
    element: root,
    focusBlock: (id?: string) => {
      focusedId = id ?? null;
      if (id) {
        recordGuideActivity({ blockId: id });
        kindFilter = 'all';
      } else {
        kindFilter = 'recommended';
      }
      catFilter = 'All';
      render();
    },
    refresh: () => {
      if (store.getState().studioView !== 'guide') return;
      render();
    },
  };
}
