import { detectBackendStack, formatBackendLabel } from '../core/backendAdapters';
import {
  BLOCK_CATEGORIES,
  BLOCK_DEFINITIONS,
  CONTAINER_TAGS,
  createBlockNode,
  SECTION_CATEGORIES,
  SECTION_DEFINITIONS,
} from '../core/blocks';
import { loadSavedBrandAssets, sanitizeSvgMarkup } from '../core/brandLibrary';
import { getEditionCapabilities } from '../core/edition';
import { recordGuideActivity } from '../core/guideRecommendations';
import { createNodeId } from '../core/id';
import { compileProjectToFiles } from '../core/htmlCodec';
import { parseVideoEmbedUrl, readFileAsDataUrl } from '../core/mediaTools';
import type { KaalonStore } from '../core/state';
import type { CanvasNode } from '../core/types';
import {
  attachPointerDraggable,
  readCanvasDragData,
  wasJustPointerDragged,
} from './dragDrop';
import { showBlockInfoPopover } from './elementsGuideView';
import { createIcon, type IconName } from './icons';
import { openInsertPlacementPrompt } from './insertPrompt';
import { createElementVectorGlyph, createSectionVectorSvg } from './sectionVectors';

function countSubtreeNodes(node: CanvasNode): number {
  let count = node.children.length;
  for (const c of node.children) count += countSubtreeNodes(c);
  return count;
}

function formatByteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function createLeftPanel(
  store: KaalonStore,
  callbacks?: {
    onOpenGuide?: (id?: string) => void;
    onNotify?: (msg: string) => void;
    onInspectFile?: (filePath: string) => void;
    onOpenPageEdit?: (pageId: string) => void;
  }
): HTMLElement {
  const aside = document.createElement('aside');
  aside.className = 'left-panel';

  const header = document.createElement('div');
  header.className = 'left-panel-header';
  const headerTitle = document.createElement('span');
  headerTitle.className = 'left-panel-title';
  headerTitle.textContent = 'Blocks & Sections';
  const headerActions = document.createElement('div');
  headerActions.className = 'drawer-header-actions';
  const reDockBtn = document.createElement('button');
  reDockBtn.type = 'button';
  reDockBtn.className = 'drawer-header-btn drawer-redock-btn';
  reDockBtn.title = 'Snap Drawer back to edge';
  reDockBtn.ariaLabel = 'Snap Drawer back to edge';
  reDockBtn.hidden = true;
  reDockBtn.appendChild(createIcon('dock', 13));
  const collapseBtn = document.createElement('button');
  collapseBtn.type = 'button';
  collapseBtn.className = 'left-panel-close drawer-header-btn';
  collapseBtn.title = 'Collapse Drawer';
  collapseBtn.ariaLabel = 'Collapse Drawer';
  collapseBtn.appendChild(createIcon('close', 13));
  collapseBtn.addEventListener('click', () => store.toggleLeftPanel(false));
  headerActions.append(reDockBtn, collapseBtn);
  header.append(headerTitle, headerActions);

  const body = document.createElement('div');
  body.className = 'panel-body';
  aside.append(header, body);

  let sectionQuery = '';
  let elementQuery = '';
  let blockMode: 'sections' | 'elements' = 'sections';
  let activeSectionCat = 'All';
  let activeElementCat = 'All';
  let sectionVisibleLimit = 48;
  let elementVisibleLimit = 48;
  let sectionScrollTop = 0;
  let elementScrollTop = 0;
  let lastRenderedTab: 'blocks' | 'layers' | 'media' | 'files' | null = null;
  let layerQuery = '';
  let fileQuery = '';
  let mediaQuery = '';
  let mediaKindFilter: 'all' | 'image' | 'video' | 'embed' = 'all';
  let editingPageId: string | null = null;
  const collapsedLayerIds = new Set<string>();
  const collapsedFileGroups = new Set<string>();

  function renderBlocks(): void {
    const stickyTop = document.createElement('div');
    stickyTop.className = 'blocks-sticky-controls';

    const saveCurrentScroll = () => {
      if (blockMode === 'sections') sectionScrollTop = body.scrollTop;
      else elementScrollTop = body.scrollTop;
    };

    const subSeg = document.createElement('div');
    subSeg.className = 'segmented sub-seg';
    const secBtn = document.createElement('button');
    secBtn.type = 'button';
    secBtn.className = 'seg-btn' + (blockMode === 'sections' ? ' active' : '');
    secBtn.textContent = 'Sections';
    secBtn.addEventListener('click', () => {
      if (blockMode === 'sections') return;
      saveCurrentScroll();
      blockMode = 'sections';
      renderBlocksFromScratch();
      requestAnimationFrame(() => {
        body.scrollTop = sectionScrollTop;
      });
    });

    const elBtn = document.createElement('button');
    elBtn.type = 'button';
    elBtn.className = 'seg-btn' + (blockMode === 'elements' ? ' active' : '');
    elBtn.textContent = 'Elements';
    elBtn.addEventListener('click', () => {
      if (blockMode === 'elements') return;
      saveCurrentScroll();
      blockMode = 'elements';
      renderBlocksFromScratch();
      requestAnimationFrame(() => {
        body.scrollTop = elementScrollTop;
      });
    });
    subSeg.append(secBtn, elBtn);

    const catList = blockMode === 'sections' ? SECTION_CATEGORIES : BLOCK_CATEGORIES;
    const currentCat = blockMode === 'sections' ? activeSectionCat : activeElementCat;
    const activeQuery = () => (blockMode === 'sections' ? sectionQuery : elementQuery);

    const catSelect = document.createElement('select');
    catSelect.className = 'prop-select blocks-cat-select';
    catSelect.ariaLabel = 'Filter category';
    const allOpt = document.createElement('option');
    allOpt.value = 'All';
    allOpt.textContent = 'All Categories';
    catSelect.appendChild(allOpt);
    for (const c of catList) {
      const cnt =
        blockMode === 'sections'
          ? SECTION_DEFINITIONS.filter((s) => s.category === c).length
          : BLOCK_DEFINITIONS.filter((b) => b.category === c).length;
      if (cnt === 0) continue;
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      if (currentCat === c) opt.selected = true;
      catSelect.appendChild(opt);
    }
    catSelect.addEventListener('change', () => {
      if (blockMode === 'sections') {
        activeSectionCat = catSelect.value;
        sectionScrollTop = 0;
      } else {
        activeElementCat = catSelect.value;
        elementScrollTop = 0;
      }
      recordGuideActivity({ category: catSelect.value });
      renderBlocksFromScratch();
    });

    const searchWrap = document.createElement('div');
    searchWrap.className = 'block-search-wrap';
    searchWrap.appendChild(createIcon('search', 14));
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.ariaLabel = 'Filter blocks';
    searchInput.className = 'block-search-input';
    searchInput.placeholder =
      blockMode === 'sections' ? 'Search sections...' : 'Search elements...';
    searchInput.value = activeQuery();
    const searchCountBadge = document.createElement('span');
    searchCountBadge.className = 'block-search-count';
    searchCountBadge.hidden = !activeQuery().trim();
    let searchLogTimer: number | undefined;
    searchInput.addEventListener('input', () => {
      if (blockMode === 'sections') {
        sectionQuery = searchInput.value;
      } else {
        elementQuery = searchInput.value;
      }
      if (searchLogTimer) window.clearTimeout(searchLogTimer);
      const snapshotVal = searchInput.value;
      if (snapshotVal.trim().length >= 2) {
        searchLogTimer = window.setTimeout(() => {
          recordGuideActivity({ searchTerm: snapshotVal });
        }, 450);
      }
      renderBlocksOnly();
    });
    searchWrap.append(searchInput, searchCountBadge);

    stickyTop.append(subSeg, searchWrap, catSelect);
    const blocksListMount = document.createElement('div');
    body.append(stickyTop, blocksListMount);

    function renderBlocksFromScratch(): void {
      body.replaceChildren();
      renderBlocks();
    }

    function renderBlocksOnly(): void {
      blocksListMount.replaceChildren();
      const q = activeQuery().trim().toLowerCase();
      let renderedCount = 0;
      let totalMatching = 0;

      if (blockMode === 'sections') {
        const catsToRender =
          activeSectionCat === 'All'
            ? SECTION_CATEGORIES
            : SECTION_CATEGORIES.filter((c) => c === activeSectionCat);
        const showCap = !q && activeSectionCat === 'All' ? sectionVisibleLimit : Infinity;
        for (const cat of catsToRender) {
          const sections = SECTION_DEFINITIONS.filter(
            (s) =>
              s.category === cat &&
              (!q ||
                s.label.toLowerCase().includes(q) ||
                s.summary.toLowerCase().includes(q))
          );
          if (sections.length === 0) continue;
          totalMatching += sections.length;
          if (renderedCount >= showCap) continue;

          const slice = sections.slice(0, showCap - renderedCount);
          const catLbl = document.createElement('div');
          catLbl.className = 'section-label';
          catLbl.textContent = cat;
          blocksListMount.appendChild(catLbl);

          for (const sec of slice) {
            renderedCount++;
            const card = document.createElement('div');
            card.className = 'section-card';
            card.dataset.blockId = sec.id;
            card.title = `Drag onto canvas or click to choose placement for ${sec.label}`;

            const vectorThumb = document.createElement('div');
            vectorThumb.className = 'sec-vector-thumb';
            vectorThumb.appendChild(createSectionVectorSvg(sec.id));
            const meta = document.createElement('div');
            meta.className = 'section-card-meta';
            const titleRow = document.createElement('div');
            titleRow.className = 'block-title-info-row';
            const title = document.createElement('div');
            title.className = 'section-card-title';
            title.textContent = sec.label;

            const infoBtn = document.createElement('button');
            infoBtn.type = 'button';
            infoBtn.className = 'block-info-btn';
            infoBtn.title = `Inspect guide for ${sec.label}`;
            infoBtn.ariaLabel = `Info for ${sec.label}`;
            infoBtn.appendChild(createIcon('info-circle', 13));
            infoBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
            infoBtn.addEventListener('click', (ev) => {
              ev.stopPropagation();
              showBlockInfoPopover(
                sec.id,
                infoBtn,
                store,
                (id) => callbacks?.onOpenGuide?.(id),
                (msg) => callbacks?.onNotify?.(msg)
              );
            });

            titleRow.append(title, infoBtn);
            const desc = document.createElement('div');
            desc.className = 'section-card-desc';
            desc.textContent = sec.summary;
            meta.append(titleRow, desc);
            card.append(vectorThumb, meta);

            attachPointerDraggable(card, {
              store,
              getPayload: () => ({ kind: 'block', blockId: sec.id }),
              getLabel: () => sec.label,
            });
            card.addEventListener('click', () => {
              if (wasJustPointerDragged()) return;
              recordGuideActivity({ blockId: sec.id, category: sec.category });
              openInsertPlacementPrompt({
                blockId: sec.id,
                label: sec.label,
                isSection: true,
                store,
                onNotify: callbacks?.onNotify,
              });
            });
            blocksListMount.appendChild(card);
          }
        }
        searchCountBadge.hidden = !q;
        if (q) searchCountBadge.textContent = `${totalMatching} found`;
        if (renderedCount < totalMatching) {
          const moreRow = document.createElement('div');
          moreRow.className = 'blocks-show-more-row';
          const moreBtn = document.createElement('button');
          moreBtn.type = 'button';
          moreBtn.className = 'tb-btn';
          moreBtn.textContent = 'Show More';
          moreBtn.addEventListener('click', () => {
            sectionVisibleLimit += 48;
            renderBlocksOnly();
          });
          const allBtn = document.createElement('button');
          allBtn.type = 'button';
          allBtn.className = 'tb-btn tb-btn-primary';
          allBtn.textContent = 'Show All';
          allBtn.addEventListener('click', () => {
            sectionVisibleLimit = totalMatching + 50;
            renderBlocksOnly();
          });
          moreRow.append(moreBtn, allBtn);
          blocksListMount.appendChild(moreRow);
        }
        return;
      }

      const elCatsToRender =
        activeElementCat === 'All'
          ? BLOCK_CATEGORIES
          : BLOCK_CATEGORIES.filter((c) => c === activeElementCat);
      const showElCap = !q && activeElementCat === 'All' ? elementVisibleLimit : Infinity;
      for (const cat of elCatsToRender) {
        const items = BLOCK_DEFINITIONS.filter(
          (b) =>
            b.category === cat &&
            (!q || b.label.toLowerCase().includes(q) || b.tag.toLowerCase().includes(q))
        );
        if (items.length === 0) continue;
        totalMatching += items.length;
        if (renderedCount >= showElCap) continue;

        const slice = items.slice(0, showElCap - renderedCount);
        const label = document.createElement('div');
        label.className = 'section-label';
        label.textContent = cat;
        blocksListMount.appendChild(label);

        const grid = document.createElement('div');
        grid.className = 'blocks-grid';
        for (const block of slice) {
          renderedCount++;
          const item = document.createElement('div');
          item.className = 'block-tile';
          item.dataset.blockId = block.id;
          item.title = `Drag onto canvas or click to choose placement for ${block.label}`;

          const iconWrap = document.createElement('span');
          iconWrap.className = 'block-tile-icon';
          iconWrap.appendChild(createElementVectorGlyph(block.id, block.category, block.tag));

          const nameSpan = document.createElement('span');
          nameSpan.className = 'block-tile-label';
          nameSpan.textContent = block.label;

          const infoBtn = document.createElement('button');
          infoBtn.type = 'button';
          infoBtn.className = 'block-info-btn tile-info-corner';
          infoBtn.title = `Inspect guide for ${block.label}`;
          infoBtn.ariaLabel = `Info for ${block.label}`;
          infoBtn.appendChild(createIcon('info-circle', 12));
          infoBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
          infoBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            showBlockInfoPopover(
              block.id,
              infoBtn,
              store,
              (id) => callbacks?.onOpenGuide?.(id),
              (msg) => callbacks?.onNotify?.(msg)
            );
          });

          item.append(iconWrap, nameSpan, infoBtn);

          attachPointerDraggable(item, {
            store,
            getPayload: () => ({ kind: 'block', blockId: block.id }),
            getLabel: () => block.label,
          });

          item.addEventListener('click', () => {
            if (wasJustPointerDragged()) return;
            recordGuideActivity({ blockId: block.id, category: block.category });
            openInsertPlacementPrompt({
              blockId: block.id,
              label: block.label,
              isSection: false,
              store,
              onNotify: callbacks?.onNotify,
            });
          });

          grid.appendChild(item);
        }
        blocksListMount.appendChild(grid);
      }
      searchCountBadge.hidden = !q;
      if (q) searchCountBadge.textContent = `${totalMatching} found`;
      if (renderedCount < totalMatching) {
        const moreRow = document.createElement('div');
        moreRow.className = 'blocks-show-more-row';
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'tb-btn';
        moreBtn.textContent = 'Show More';
        moreBtn.addEventListener('click', () => {
          elementVisibleLimit += 48;
          renderBlocksOnly();
        });
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.className = 'tb-btn tb-btn-primary';
        allBtn.textContent = 'Show All';
        allBtn.addEventListener('click', () => {
          elementVisibleLimit = totalMatching + 50;
          renderBlocksOnly();
        });
        moreRow.append(moreBtn, allBtn);
        blocksListMount.appendChild(moreRow);
      }
    }

    renderBlocksOnly();
  }

  function tagToLayerIcon(node: CanvasNode): IconName {
    if (node.customCode) return 'custom-code';
    switch (node.tag) {
      case 'section':
        return 'section';
      case 'header':
      case 'nav':
        return 'header';
      case 'footer':
        return 'footer';
      case 'h1':
      case 'h2':
        return 'heading';
      case 'h3':
        return 'h3';
      case 'p':
        return 'paragraph';
      case 'a':
        return 'link';
      case 'button':
        return 'button';
      case 'img':
        return 'image';
      case 'video':
        return 'video';
      case 'form':
        return 'form';
      case 'input':
        return 'input';
      case 'textarea':
        return 'textarea';
      case 'select':
        return 'select';
      case 'ul':
      case 'ol':
        return 'list';
      case 'hr':
        return 'divider';
      default:
        return 'container';
    }
  }

  function collectParentLayerIds(node: CanvasNode, acc: string[]): void {
    if (node.children.length > 0) {
      acc.push(node.id);
      for (const child of node.children) collectParentLayerIds(child, acc);
    }
  }

  function layerMatchesFilter(node: CanvasNode, q: string): boolean {
    if (!q) return true;
    const hay = `${node.label || ''} ${node.tag}`.toLowerCase();
    if (hay.includes(q)) return true;
    return node.children.some((c) => layerMatchesFilter(c, q));
  }

  function renderLayers(): void {
    const toolbar = document.createElement('div');
    toolbar.className = 'layers-toolbar';

    const searchWrap = document.createElement('div');
    searchWrap.className = 'block-search-wrap';
    searchWrap.appendChild(createIcon('search', 13));
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.ariaLabel = 'Filter layers';
    searchInput.className = 'block-search-input';
    searchInput.placeholder = 'Filter layers...';
    searchInput.value = layerQuery;
    searchWrap.appendChild(searchInput);

    const actions = document.createElement('div');
    actions.className = 'layers-toolbar-btns';
    const expandAllBtn = document.createElement('button');
    expandAllBtn.type = 'button';
    expandAllBtn.className = 'layers-tool-btn';
    expandAllBtn.textContent = 'Expand All';
    expandAllBtn.addEventListener('click', () => {
      collapsedLayerIds.clear();
      renderLayersTreeOnly();
    });

    const collapseAllBtn = document.createElement('button');
    collapseAllBtn.type = 'button';
    collapseAllBtn.className = 'layers-tool-btn';
    collapseAllBtn.textContent = 'Collapse';
    collapseAllBtn.addEventListener('click', () => {
      const page = store.getActivePage();
      const ids: string[] = [];
      collectParentLayerIds(page.root, ids);
      for (const id of ids) {
        if (id !== page.root.id) collapsedLayerIds.add(id);
      }
      renderLayersTreeOnly();
    });

    actions.append(expandAllBtn, collapseAllBtn);
    toolbar.append(searchWrap, actions);

    const treeMount = document.createElement('div');
    treeMount.className = 'layers-tree-mount';
    body.append(toolbar, treeMount);

    function renderLayersTreeOnly(): void {
      treeMount.replaceChildren();
      const st = store.getState();
      const page = store.getActivePage();
      const q = layerQuery.trim().toLowerCase();
      renderLayerNode(treeMount, page.root, 0, st.selectedNodeId, q);
    }

    function renderLayerNode(
      mount: HTMLElement,
      node: CanvasNode,
      depth: number,
      selectedId: string | null,
      q: string
    ): void {
      if (q && !layerMatchesFilter(node, q)) return;

      const isHidden = node.attrs['data-kaalon-hidden'] === 'true';
      const isLocked = node.attrs['data-kaalon-locked'] === 'true';
      const hasChildren = node.children.length > 0;
      const isCollapsed = hasChildren && collapsedLayerIds.has(node.id) && !q;

      const row = document.createElement('div');
      const isSelected =
        node.id === selectedId || store.getState().selectedNodeIds.includes(node.id);
      row.className =
        'layer-row' +
        (isSelected ? ' selected' : '') +
        (isHidden ? ' is-node-hidden' : '') +
        (isLocked ? ' is-node-locked' : '');
      row.dataset.layerId = node.id;
      const cappedDepth = Math.min(depth, 5);
      row.style.setProperty('--layer-depth', String(cappedDepth));
      row.style.paddingLeft = `${8 + cappedDepth * 11}px`;

      if (hasChildren) {
        const chevBtn = document.createElement('button');
        chevBtn.type = 'button';
        chevBtn.className = 'layer-chevron-btn';
        chevBtn.title = isCollapsed ? 'Expand layer' : 'Collapse layer';
        chevBtn.ariaLabel = isCollapsed ? 'Expand layer' : 'Collapse layer';
        chevBtn.appendChild(createIcon(isCollapsed ? 'chevron-right' : 'chevron-down', 11));
        chevBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        chevBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (collapsedLayerIds.has(node.id)) collapsedLayerIds.delete(node.id);
          else collapsedLayerIds.add(node.id);
          renderLayersTreeOnly();
        });
        row.appendChild(chevBtn);
      } else {
        const spacer = document.createElement('span');
        spacer.className = 'layer-chevron-spacer';
        row.appendChild(spacer);
      }

      const typeIcon = document.createElement('span');
      typeIcon.className = 'layer-type-icon';
      typeIcon.appendChild(createIcon(tagToLayerIcon(node), 13));

      const name = document.createElement('span');
      name.className = 'layer-name';
      name.textContent = node.label || node.tag;

      if (depth > 0) {
        name.title = `${node.label || node.tag} (double-click to rename)`;
        name.addEventListener('dblclick', (ev) => {
          ev.stopPropagation();
          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'layer-rename-input';
          input.value = node.label || node.tag;
          let finished = false;
          const finish = (save: boolean) => {
            if (finished) return;
            finished = true;
            if (save && input.value.trim()) {
              store.renameNode(node.id, input.value);
            } else {
              renderLayersTreeOnly();
            }
          };
          input.addEventListener('keydown', (ke) => {
            if (ke.key === 'Enter') finish(true);
            if (ke.key === 'Escape') finish(false);
          });
          input.addEventListener('blur', () => finish(true));
          name.replaceWith(input);
          input.focus();
          input.select();
        });
      }

      const tag = document.createElement('span');
      tag.className = 'layer-tag';
      tag.textContent = node.customCode ? 'code' : node.tag;

      row.append(typeIcon, name, tag);

      if (depth > 0) {
        const rowActions = document.createElement('div');
        rowActions.className = 'layer-actions';

        const visBtn = document.createElement('button');
        visBtn.type = 'button';
        visBtn.className = 'layer-action-btn' + (isHidden ? ' active' : '');
        visBtn.title = isHidden ? 'Show in canvas' : 'Hide in canvas';
        visBtn.ariaLabel = visBtn.title;
        visBtn.appendChild(createIcon(isHidden ? 'eye-off' : 'eye', 12));
        visBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        visBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.toggleNodeHidden(node.id);
        });

        const lockBtn = document.createElement('button');
        lockBtn.type = 'button';
        lockBtn.className = 'layer-action-btn' + (isLocked ? ' active' : '');
        lockBtn.title = isLocked ? 'Unlock layer' : 'Lock layer';
        lockBtn.ariaLabel = lockBtn.title;
        lockBtn.appendChild(createIcon(isLocked ? 'lock' : 'unlock', 12));
        lockBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        lockBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.toggleNodeLocked(node.id);
        });

        const dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.className = 'layer-action-btn';
        dupBtn.title = 'Duplicate layer';
        dupBtn.ariaLabel = 'Duplicate layer';
        dupBtn.appendChild(createIcon('copy', 12));
        dupBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        dupBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.duplicateNode(node.id);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'layer-action-btn danger';
        delBtn.title = 'Delete layer';
        delBtn.ariaLabel = 'Delete layer';
        delBtn.appendChild(createIcon('trash', 12));
        delBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        delBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.removeNode(node.id);
        });

        rowActions.append(visBtn, lockBtn, dupBtn, delBtn);
        row.appendChild(rowActions);
      }

      row.addEventListener('mousedown', (ev) => {
        if (ev.shiftKey) {
          ev.preventDefault();
          window.getSelection()?.removeAllRanges();
        }
      });

      row.addEventListener('click', (ev) => {
        if (ev.shiftKey) {
          window.getSelection()?.removeAllRanges();
        }
        if (wasJustPointerDragged()) return;
        store.selectNode(node.id, ev.shiftKey);
      });

      if (depth > 0 && !isLocked) {
        attachPointerDraggable(row, {
          store,
          getPayload: () => ({ kind: 'node', nodeId: node.id }),
          getLabel: () => node.label || node.tag,
        });
      }

      row.addEventListener('dragover', (e) => {
        if (CONTAINER_TAGS.has(node.tag)) {
          e.preventDefault();
        }
      });

      row.addEventListener('drop', (e) => {
        if (!CONTAINER_TAGS.has(node.tag) || !e.dataTransfer) return;
        e.preventDefault();
        const payload = readCanvasDragData(e.dataTransfer);
        if (!payload) return;
        if (payload.kind === 'block') {
          const created = createBlockNode(payload.blockId);
          if (created) store.insertNode(created, node.id);
        } else if (payload.nodeId !== node.id) {
          store.moveNode(payload.nodeId, node.id);
        }
      });

      mount.appendChild(row);
      if (!isCollapsed) {
        for (const child of node.children) {
          renderLayerNode(mount, child, depth + 1, selectedId, q);
        }
      }
    }

    searchInput.addEventListener('input', () => {
      layerQuery = searchInput.value;
      renderLayersTreeOnly();
    });

    renderLayersTreeOnly();
  }

  function renderFiles(): void {
    const st = store.getState();
    const caps = getEditionCapabilities();

    const pagesHeader = document.createElement('div');
    pagesHeader.className = 'section-label';
    pagesHeader.textContent = `Pages (${st.project.pages.length})`;
    body.appendChild(pagesHeader);

    const addRow = document.createElement('div');
    addRow.className = 'inline-add-row';
    const pageInput = document.createElement('input');
    pageInput.type = 'text';
    pageInput.ariaLabel = 'New page name or folder path';
    pageInput.className = 'mini-input';
    pageInput.placeholder = 'Page name or folder/slug (e.g. blog/post)';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tb-btn';
    addBtn.textContent = 'Add';
    const handleAdd = () => {
      const raw = pageInput.value.trim();
      if (!raw) return;
      if (st.project.pages.length >= caps.maxPages) {
        callbacks?.onNotify?.(
          `Web Studio supports up to ${caps.maxPages} pages. Use Kaalon Desktop for unlimited enterprise multi-page apps.`
        );
        return;
      }
      if (raw.includes('/')) {
        const lastSeg = raw.split('/').filter(Boolean).pop() || 'Page';
        const niceName = lastSeg.replace(/\.html?$/i, '').replace(/[-_]+/g, ' ');
        store.addPage(niceName.charAt(0).toUpperCase() + niceName.slice(1), raw);
      } else {
        store.addPage(raw);
      }
      pageInput.value = '';
    };
    addBtn.addEventListener('click', handleAdd);
    pageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
    addRow.append(pageInput, addBtn);
    body.appendChild(addRow);

    const groupedByFolder = new Map<string, typeof st.project.pages>();
    for (const page of st.project.pages) {
      const slashIdx = page.filename.lastIndexOf('/');
      const folder = slashIdx !== -1 ? `/${page.filename.slice(0, slashIdx)}` : '/';
      const list = groupedByFolder.get(folder) ?? [];
      list.push(page);
      groupedByFolder.set(folder, list);
    }

    for (const [folderPath, folderPages] of groupedByFolder.entries()) {
      if (groupedByFolder.size > 1 || folderPath !== '/') {
        const folderHead = document.createElement('div');
        folderHead.className = 'folder-tree-head';
        folderHead.appendChild(createIcon('files', 12));
        const folderLabel = document.createElement('span');
        folderLabel.textContent = folderPath === '/' ? 'Root (/)' : `Folder ${folderPath}/`;
        folderHead.appendChild(folderLabel);
        body.appendChild(folderHead);
      }

      for (const page of folderPages) {
        const isActive = page.id === st.activePageId;
        const card = document.createElement('div');
        card.className = 'page-card-row' + (isActive ? ' active' : '');
        card.dataset.pageId = page.id;

        const top = document.createElement('div');
        top.className = 'page-card-top';
        top.appendChild(createIcon('files', 13));

        const titleWrap = document.createElement('div');
        titleWrap.className = 'page-card-info';
        const title = document.createElement('span');
        title.className = 'page-card-name';
        title.textContent = page.name;
        const meta = document.createElement('span');
        meta.className = 'page-card-meta';
        const hRole = st.project.sharedRegions?.header;
        const fRole = st.project.sharedRegions?.footer;
        const pageBadges: string[] = [];
        if (hRole && (hRole.sourcePageId === page.id || hRole.scope === 'all' || hRole.pageIds.includes(page.id))) {
          pageBadges.push(hRole.sourcePageId === page.id ? 'H:Master' : hRole.locked ? 'H:Locked' : 'H:Sync');
        }
        if (fRole && (fRole.sourcePageId === page.id || fRole.scope === 'all' || fRole.pageIds.includes(page.id))) {
          pageBadges.push(fRole.sourcePageId === page.id ? 'F:Master' : fRole.locked ? 'F:Locked' : 'F:Sync');
        }
        if (page.access && page.access.visibility !== 'public') {
          pageBadges.push(page.access.visibility.toUpperCase());
        }
        if (page.access?.expiresAt) {
          pageBadges.push('EXP');
        }
        if (page.access?.customUrl?.trim()) {
          pageBadges.push(page.access.customUrl.trim());
        }
        meta.textContent =
          `/${page.filename} (${countSubtreeNodes(page.root)} nodes)` +
          (pageBadges.length > 0 ? ` [${pageBadges.join(', ')}]` : '');
        titleWrap.append(title, meta);

        const actWrap = document.createElement('div');
        actWrap.className = 'page-card-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'layers-tool-btn';
        editBtn.textContent = editingPageId === page.id ? 'Done' : 'Edit';
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (callbacks?.onOpenPageEdit) {
            editingPageId = null;
            callbacks.onOpenPageEdit(page.id);
            return;
          }
          editingPageId = editingPageId === page.id ? null : page.id;
          renderFilesOnly();
        });

        const dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.className = 'layer-action-btn';
        dupBtn.style.display = 'inline-flex';
        dupBtn.title = 'Duplicate page';
        dupBtn.appendChild(createIcon('copy', 12));
        dupBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (st.project.pages.length >= caps.maxPages) {
            callbacks?.onNotify?.(`Web edition limit (${caps.maxPages} pages) reached.`);
            return;
          }
          store.duplicatePage(page.id);
        });

        actWrap.append(editBtn, dupBtn);

        if (st.project.pages.length > 1) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'layer-action-btn danger';
          del.style.display = 'inline-flex';
          del.title = 'Delete page';
          del.appendChild(createIcon('trash', 12));
          del.addEventListener('click', (e) => {
            e.stopPropagation();
            if (editingPageId === page.id) editingPageId = null;
            store.deletePage(page.id);
          });
          actWrap.appendChild(del);
        }

        top.append(titleWrap, actWrap);
        top.addEventListener('click', () => store.setActivePage(page.id));
        card.appendChild(top);

        if (editingPageId === page.id) {
          const editBox = document.createElement('div');
          editBox.className = 'page-edit-inline';
          const nmIn = document.createElement('input');
          nmIn.type = 'text';
          nmIn.className = 'mini-input';
          nmIn.value = page.name;
          nmIn.placeholder = 'Page label';
          const fnIn = document.createElement('input');
          fnIn.type = 'text';
          fnIn.className = 'mini-input';
          fnIn.value = page.filename;
          fnIn.placeholder = 'folder/page.html';
          const ttlIn = document.createElement('input');
          ttlIn.type = 'text';
          ttlIn.className = 'mini-input';
          ttlIn.value = page.title;
          ttlIn.placeholder = 'HTML <title>';
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'tb-btn tb-btn-primary';
          saveBtn.textContent = 'Save Page Info';
          saveBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            store.renamePage(page.id, nmIn.value, fnIn.value, ttlIn.value);
            editingPageId = null;
            callbacks?.onNotify?.('Updated page metadata');
          });
          editBox.append(nmIn, fnIn, ttlIn, saveBtn);
          card.appendChild(editBox);
        }

        body.appendChild(card);
      }
    }

    const regions = st.project.sharedRegions ?? {};
    const sharedSummary = document.createElement('div');
    sharedSummary.className = 'backend-meta-box';
    const shTitle = document.createElement('div');
    shTitle.style.fontWeight = '600';
    shTitle.style.fontSize = '11px';
    shTitle.textContent = 'Shared Header & Footer';
    sharedSummary.appendChild(shTitle);

    const activeRoles = (['header', 'footer'] as const).filter((r) => Boolean(regions[r]));
    if (activeRoles.length === 0) {
      const noneTxt = document.createElement('div');
      noneTxt.style.fontSize = '11px';
      noneTxt.style.color = 'var(--text-secondary)';
      noneTxt.style.marginTop = '4px';
      noneTxt.textContent =
        'Select any header, footer, or section on canvas and enable Shared Header & Footer in the Inspector.';
      sharedSummary.appendChild(noneTxt);
    } else {
      for (const role of activeRoles) {
        const cfg = regions[role]!;
        const srcPage = st.project.pages.find((p) => p.id === cfg.sourcePageId);
        const row = document.createElement('div');
        row.className = 'shared-summary-row';
        const info = document.createElement('span');
        info.textContent = `${role.toUpperCase()}: ${srcPage?.name ?? 'Master'} -> ${
          cfg.scope === 'all' ? 'All Pages' : `${cfg.pageIds.length} Pages`
        }`;
        const acts = document.createElement('div');
        acts.className = 'shared-summary-acts';
        const lockBtn = document.createElement('button');
        lockBtn.type = 'button';
        lockBtn.className = 'layers-tool-btn';
        lockBtn.textContent = cfg.locked ? 'Locked' : 'Unlocked';
        lockBtn.addEventListener('click', () => store.updateSharedRegion(role, { locked: !cfg.locked }));
        const stopBtn = document.createElement('button');
        stopBtn.type = 'button';
        stopBtn.className = 'layers-tool-btn';
        stopBtn.textContent = 'Stop';
        stopBtn.addEventListener('click', () => store.clearSharedRegion(role));
        acts.append(lockBtn, stopBtn);
        row.append(info, acts);
        sharedSummary.appendChild(row);
      }
    }
    body.appendChild(sharedSummary);

    const filesHeader = document.createElement('div');
    filesHeader.className = 'section-label';
    const compiled = compileProjectToFiles(st.project);
    const allPaths = Object.keys(compiled).sort();
    filesHeader.textContent = `Project Files (${allPaths.length})`;
    body.appendChild(filesHeader);

    const searchWrap = document.createElement('div');
    searchWrap.className = 'block-search-wrap';
    searchWrap.style.marginBottom = '8px';
    searchWrap.appendChild(createIcon('search', 13));
    const fileFilterInput = document.createElement('input');
    fileFilterInput.type = 'text';
    fileFilterInput.className = 'block-search-input';
    fileFilterInput.ariaLabel = 'Filter project files';
    fileFilterInput.placeholder = 'Filter compiled files...';
    fileFilterInput.value = fileQuery;
    searchWrap.appendChild(fileFilterInput);
    body.appendChild(searchWrap);

    const filesTreeMount = document.createElement('div');
    filesTreeMount.className = 'project-files-mount';
    body.appendChild(filesTreeMount);

    function renderFilesListOnly(): void {
      filesTreeMount.replaceChildren();
      const q = fileQuery.trim().toLowerCase();
      const filteredPaths = allPaths.filter((p) => !q || p.toLowerCase().includes(q));

      const buckets: { id: string; label: string; paths: string[] }[] = [
        { id: 'pages', label: 'Pages (.html)', paths: [] },
        { id: 'code', label: 'Styles & Scripts', paths: [] },
        { id: 'assets', label: 'Assets & Media', paths: [] },
        { id: 'config', label: 'Config & Backend', paths: [] },
      ];

      for (const p of filteredPaths) {
        if (p.endsWith('.html')) buckets[0].paths.push(p);
        else if (p.endsWith('.css') || p.endsWith('.js') || p.endsWith('.ts')) buckets[1].paths.push(p);
        else if (p.startsWith('assets/') || p.endsWith('.svg') || p.endsWith('.png')) buckets[2].paths.push(p);
        else buckets[3].paths.push(p);
      }

      for (const b of buckets) {
        if (b.paths.length === 0) continue;
        const collapsed = collapsedFileGroups.has(b.id) && !q;
        const grpHead = document.createElement('button');
        grpHead.type = 'button';
        grpHead.className = 'files-group-header';
        grpHead.appendChild(createIcon(collapsed ? 'chevron-right' : 'chevron-down', 11));
        const lbl = document.createElement('span');
        lbl.textContent = b.label;
        const cnt = document.createElement('span');
        cnt.className = 'files-group-count';
        cnt.textContent = String(b.paths.length);
        grpHead.append(lbl, cnt);
        grpHead.addEventListener('click', () => {
          if (collapsedFileGroups.has(b.id)) collapsedFileGroups.delete(b.id);
          else collapsedFileGroups.add(b.id);
          renderFilesListOnly();
        });
        filesTreeMount.appendChild(grpHead);

        if (!collapsed) {
          for (const filePath of b.paths) {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'file-row file-tree-item';
            row.dataset.filePath = filePath;
            row.title = `Inspect ${filePath} in Code panel`;
            const iconName: IconName = filePath.endsWith('.html')
              ? 'files'
              : filePath.endsWith('.css') || filePath.endsWith('.js')
                ? 'code'
                : filePath.endsWith('.svg') || filePath.startsWith('assets/')
                  ? 'image'
                  : 'package';
            const left = document.createElement('span');
            left.className = 'file-tree-left';
            left.appendChild(createIcon(iconName, 12));
            const pathSpan = document.createElement('span');
            pathSpan.className = 'file-tree-path';
            pathSpan.textContent = filePath;
            left.appendChild(pathSpan);

            const sizeSpan = document.createElement('span');
            sizeSpan.className = 'file-row-meta';
            sizeSpan.textContent = formatByteSize(compiled[filePath] ?? '');
            row.append(left, sizeSpan);
            row.addEventListener('click', () => {
              callbacks?.onInspectFile?.(filePath);
            });
            filesTreeMount.appendChild(row);
          }
        }
      }
    }

    function renderFilesOnly(): void {
      render();
    }

    fileFilterInput.addEventListener('input', () => {
      fileQuery = fileFilterInput.value;
      renderFilesListOnly();
    });

    renderFilesListOnly();

    const detected = detectBackendStack(compiled);
    const totalBytes = Object.values(compiled).reduce(
      (sum, content) => sum + new TextEncoder().encode(content).length,
      0
    );
    const backendBox = document.createElement('div');
    backendBox.className = 'backend-meta-box';
    const title = document.createElement('div');
    title.style.fontWeight = '600';
    title.textContent = `Stack: ${formatBackendLabel(detected.kind, detected.framework)}`;
    const desc = document.createElement('div');
    desc.style.color = 'var(--text-secondary)';
    desc.style.marginTop = '4px';
    desc.style.fontSize = '11px';
    desc.textContent = `Bundle size: ${(totalBytes / 1024).toFixed(1)} KB | Mode: ${
      caps.edition === 'desktop'
        ? 'Desktop (Full Disk Sync & Host)'
        : `Web (${caps.maxPages} pages max)`
    }`;
    backendBox.append(title, desc);
    body.appendChild(backendBox);
  }

  function renderMedia(): void {
    const st = store.getState();

    const uploadHead = document.createElement('div');
    uploadHead.className = 'section-label';
    uploadHead.textContent = 'Upload Local Media';

    const imgInput = document.createElement('input');
    imgInput.type = 'file';
    imgInput.accept = 'image/*';
    imgInput.hidden = true;
    imgInput.addEventListener('change', async () => {
      const file = imgInput.files?.[0];
      imgInput.value = '';
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-');
        store.setProjectFile(`assets/${safeName}`, dataUrl);
        store.addMediaLibraryItem({
          name: file.name,
          kind: 'image',
          src: dataUrl,
          alt: file.name,
          folder: 'assets',
          sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        });
        const node = createBlockNode('image');
        if (node) {
          node.attrs.src = dataUrl;
          node.attrs.alt = file.name;
          node.label = file.name;
          store.insertNode(node);
        }
        callbacks?.onNotify?.(`Uploaded & inserted ${file.name}`);
      } catch (err) {
        callbacks?.onNotify?.(err instanceof Error ? err.message : 'Image upload failed');
      }
    });

    const vidInput = document.createElement('input');
    vidInput.type = 'file';
    vidInput.accept = 'video/mp4,video/webm,video/ogg';
    vidInput.hidden = true;
    vidInput.addEventListener('change', async () => {
      const file = vidInput.files?.[0];
      vidInput.value = '';
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file, 8 * 1024 * 1024);
        store.addMediaLibraryItem({
          name: file.name,
          kind: 'video',
          src: dataUrl,
          folder: 'videos',
          sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        });
        const node = createBlockNode('video');
        if (node) {
          node.attrs.src = dataUrl;
          node.label = file.name;
          store.insertNode(node);
        }
        callbacks?.onNotify?.(`Uploaded & inserted video ${file.name}`);
      } catch (err) {
        callbacks?.onNotify?.(err instanceof Error ? err.message : 'Video upload failed');
      }
    });

    const uploadSection = document.createElement('div');
    uploadSection.className = 'media-panel-section';
    const btnGrid = document.createElement('div');
    btnGrid.className = 'media-action-row';

    const imgBtn = document.createElement('button');
    imgBtn.type = 'button';
    imgBtn.className = 'tb-btn';
    imgBtn.appendChild(createIcon('image', 13));
    imgBtn.append(' Upload Image');
    imgBtn.addEventListener('click', () => imgInput.click());

    const vidBtn = document.createElement('button');
    vidBtn.type = 'button';
    vidBtn.className = 'tb-btn';
    vidBtn.appendChild(createIcon('video', 13));
    vidBtn.append(' Upload Video');
    vidBtn.addEventListener('click', () => vidInput.click());

    btnGrid.append(imgBtn, vidBtn);

    const urlHead = document.createElement('div');
    urlHead.className = 'section-label';
    urlHead.style.margin = '2px 0 0';
    urlHead.textContent = 'Embed Video / Stream URL';

    const urlForm = document.createElement('form');
    urlForm.className = 'media-url-form';
    const urlInput = document.createElement('input');
    urlInput.type = 'url';
    urlInput.className = 'mini-input';
    urlInput.placeholder = 'https://... (.mp4, YouTube, Vimeo)';
    const urlBtn = document.createElement('button');
    urlBtn.type = 'submit';
    urlBtn.className = 'tb-btn tb-btn-primary';
    urlBtn.textContent = 'Embed';
    urlForm.append(urlInput, urlBtn);
    uploadSection.append(btnGrid, urlHead, urlForm);

    urlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const parsed = parseVideoEmbedUrl(urlInput.value);
      if (!parsed) {
        callbacks?.onNotify?.('Enter a valid https:// YouTube, Vimeo, or video file URL');
        return;
      }
      store.addMediaLibraryItem({
        name: parsed.label,
        kind: parsed.kind === 'iframe' ? 'embed' : 'video',
        src: parsed.src,
        folder: 'embeds',
      });
      const node = createBlockNode(parsed.kind === 'iframe' ? 'youtube-player' : 'video');
      if (node) {
        node.attrs.src = parsed.src;
        node.label = parsed.label;
        store.insertNode(node);
        urlInput.value = '';
        callbacks?.onNotify?.(`Embedded ${parsed.label}`);
      }
    });

    const mediaLibHead = document.createElement('div');
    mediaLibHead.className = 'section-label';
    mediaLibHead.textContent = 'Media Library';

    const libSearch = document.createElement('input');
    libSearch.type = 'search';
    libSearch.className = 'search-input';
    libSearch.placeholder = 'Search saved media & assets...';
    libSearch.value = mediaQuery;
    libSearch.addEventListener('input', () => {
      mediaQuery = libSearch.value;
      render();
    });

    const libFilterRow = document.createElement('div');
    libFilterRow.className = 'segmented';
    libFilterRow.style.margin = '6px 0 8px';
    for (const fk of [
      { id: 'all', label: 'All' },
      { id: 'image', label: 'Images' },
      { id: 'video', label: 'Video' },
      { id: 'embed', label: 'Embed' },
    ] as const) {
      const fb = document.createElement('button');
      fb.type = 'button';
      fb.className = 'seg-btn' + (mediaKindFilter === fk.id ? ' active' : '');
      fb.textContent = fk.label;
      fb.addEventListener('click', () => {
        mediaKindFilter = fk.id;
        render();
      });
      libFilterRow.appendChild(fb);
    }

    const mediaListWrap = document.createElement('div');
    mediaListWrap.className = 'project-files-list';
    const q = mediaQuery.trim().toLowerCase();
    const libItems = (st.project.mediaLibrary ?? []).filter((item) => {
      if (mediaKindFilter !== 'all' && item.kind !== mediaKindFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !(item.folder || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (libItems.length === 0) {
      const emptyLib = document.createElement('div');
      emptyLib.className = 'inspector-empty';
      emptyLib.textContent = 'Uploaded images, videos, and embedded URLs are indexed here.';
      mediaListWrap.appendChild(emptyLib);
    } else {
      for (const item of libItems) {
        const row = document.createElement('div');
        row.className = 'media-lib-card';
        row.dataset.mediaId = item.id;
        row.title = `Insert ${item.name}`;

        const thumb = document.createElement('div');
        thumb.className = 'media-lib-thumb';
        if (item.kind === 'image' && item.src) {
          const im = document.createElement('img');
          im.src = item.src;
          im.alt = item.alt || item.name;
          thumb.appendChild(im);
        } else {
          thumb.appendChild(createIcon(item.kind === 'image' ? 'image' : 'video', 14));
        }

        const infoCol = document.createElement('div');
        infoCol.className = 'media-lib-info';
        const nameEl = document.createElement('span');
        nameEl.className = 'media-lib-name';
        nameEl.textContent = item.name;
        const kindBadge = document.createElement('span');
        kindBadge.className = 'media-lib-meta';
        kindBadge.textContent = item.sizeLabel ? `${item.kind} | ${item.sizeLabel}` : item.kind;
        infoCol.append(nameEl, kindBadge);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'layer-action-btn danger';
        delBtn.style.display = 'inline-flex';
        delBtn.title = 'Remove from library';
        delBtn.appendChild(createIcon('trash', 11));
        delBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.removeMediaLibraryItem(item.id);
        });
        row.addEventListener('click', () => {
          const blk = item.kind === 'image' ? 'image' : item.kind === 'embed' ? 'youtube-player' : 'video';
          const node = createBlockNode(blk);
          if (node) {
            node.attrs.src = item.src;
            if (item.alt) node.attrs.alt = item.alt;
            node.label = item.name;
            store.insertNode(node);
            callbacks?.onNotify?.(`Inserted ${item.name} from Media Library`);
          }
        });
        row.append(thumb, infoCol, delBtn);
        mediaListWrap.appendChild(row);
      }
    }

    const brandHead = document.createElement('div');
    brandHead.className = 'section-label';
    brandHead.textContent = 'Brand Studio Library';
    body.append(uploadHead, imgInput, vidInput, uploadSection, mediaLibHead, libSearch, libFilterRow, mediaListWrap, brandHead);

    const openBrandBtn = document.createElement('button');
    openBrandBtn.type = 'button';
    openBrandBtn.className = 'tb-btn';
    openBrandBtn.style.width = '100%';
    openBrandBtn.style.justifyContent = 'center';
    openBrandBtn.style.marginBottom = '8px';
    openBrandBtn.appendChild(createIcon('pen-tool', 13));
    openBrandBtn.append(' Open Brand & Icon Studio');
    openBrandBtn.addEventListener('click', () => store.setStudioView('brand'));
    body.appendChild(openBrandBtn);

    const seenBrand = new Set<string>();
    const brandItems = [...(st.project.brandAssets ?? []), ...loadSavedBrandAssets()].filter((a) => {
      if (seenBrand.has(a.id)) return false;
      seenBrand.add(a.id);
      return true;
    });
    if (brandItems.length === 0) {
      const noBrand = document.createElement('div');
      noBrand.className = 'inspector-empty';
      noBrand.textContent = 'Saved Brand Studio vectors appear here.';
      body.appendChild(noBrand);
    } else {
      for (const bItem of brandItems.slice(0, 12)) {
        const bRow = document.createElement('div');
        bRow.className = 'file-row';
        const thumb = document.createElement('span');
        thumb.className = 'left-brand-thumb';
        const svgDoc = new DOMParser().parseFromString(sanitizeSvgMarkup(bItem.svg), 'image/svg+xml');
        if (svgDoc.documentElement && svgDoc.documentElement.nodeName.toLowerCase() === 'svg') {
          thumb.appendChild(document.importNode(svgDoc.documentElement, true));
        }
        const nm = document.createElement('span');
        nm.className = 'layer-name';
        nm.textContent = bItem.name;
        const ins = document.createElement('button');
        ins.type = 'button';
        ins.className = 'tb-btn';
        ins.textContent = 'Insert';
        ins.addEventListener('click', () => {
          store.insertNode({
            id: createNodeId('logo'),
            tag: 'div',
            label: bItem.name,
            attrs: { 'data-kaalon-custom-code': 'true' },
            customCode: { html: sanitizeSvgMarkup(bItem.svg), css: '', js: '' },
            styles: { desktop: { display: 'inline-flex', padding: '8px' } },
            children: [],
          });
          callbacks?.onNotify?.(`Inserted ${bItem.name}`);
        });
        bRow.append(thumb, nm, ins);
        body.appendChild(bRow);
      }
    }

    const libHead = document.createElement('div');
    libHead.className = 'section-label';
    libHead.textContent = 'Project Media Assets';

    body.append(libHead);

    const assetEntries = Object.entries(st.project.files).filter(([p]) =>
      /\.(png|jpe?g|webp|gif|svg)$/i.test(p) || p.startsWith('assets/')
    );
    if (assetEntries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inspector-empty';
      empty.textContent = 'Uploaded images appear here for quick re-use across pages.';
      body.appendChild(empty);
    } else {
      for (const [assetPath, srcVal] of assetEntries) {
        const row = document.createElement('div');
        row.className = 'file-row';
        const nm = document.createElement('span');
        nm.className = 'layer-name';
        nm.textContent = assetPath;
        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = 'tb-btn';
        useBtn.textContent = 'Insert';
        useBtn.addEventListener('click', () => {
          const node = createBlockNode('image');
          if (node) {
            node.attrs.src = srcVal;
            node.label = assetPath;
            store.insertNode(node);
            callbacks?.onNotify?.(`Inserted ${assetPath}`);
          }
        });
        row.append(nm, useBtn);
        body.appendChild(row);
      }
    }
  }

  const tabTitles: Record<'blocks' | 'layers' | 'media' | 'files', string> = {
    blocks: 'Blocks & Sections',
    layers: 'Page Layers',
    media: 'Media & Embeds',
    files: 'Pages & Files',
  };

  const render = () => {
    const st = store.getState();
    headerTitle.textContent = tabTitles[st.leftTab];
    if (st.leftTab === 'blocks' && lastRenderedTab === 'blocks' && body.childElementCount > 0) {
      return;
    }
    if (lastRenderedTab === 'blocks' && st.leftTab !== 'blocks') {
      if (blockMode === 'sections') sectionScrollTop = body.scrollTop;
      else elementScrollTop = body.scrollTop;
    }
    const prevScroll = st.leftTab === lastRenderedTab ? body.scrollTop : 0;
    lastRenderedTab = st.leftTab;
    body.replaceChildren();
    if (st.leftTab === 'blocks') {
      renderBlocks();
      body.scrollTop = blockMode === 'sections' ? sectionScrollTop : elementScrollTop;
      return;
    } else if (st.leftTab === 'layers') {
      renderLayers();
    } else if (st.leftTab === 'media') {
      renderMedia();
    } else {
      renderFiles();
    }
    body.scrollTop = prevScroll;
  };

  render();
  store.subscribe(render);
  return aside;
}
