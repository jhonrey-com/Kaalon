import {
  BLOCK_DEFINITIONS,
  SECTION_CATEGORIES,
  SECTION_DEFINITIONS,
} from '../core/blocks';
import { searchCatalog, type SearchableCatalogItem } from '../core/fuzzySearch';
import type { KaalonStore } from '../core/state';
import { attachPointerDraggable, wasJustPointerDragged } from './dragDrop';
import { showBlockInfoPopover } from './elementsGuideView';
import { createIcon, type IconName } from './icons';
import { openInsertPlacementPrompt } from './insertPrompt';
import { createSectionVectorSvg } from './sectionVectors';

interface QuickItem extends SearchableCatalogItem {
  icon?: IconName;
  tag?: string;
}

export interface QuickInsertController {
  element: HTMLElement;
  toggle: () => void;
  open: () => void;
  close: () => void;
}

function buildUnifiedCatalog(): QuickItem[] {
  const secs: QuickItem[] = SECTION_DEFINITIONS.map((s) => ({
    id: s.id,
    label: s.label,
    category: s.category,
    summary: s.summary,
    kind: 'section',
  }));
  const elems: QuickItem[] = BLOCK_DEFINITIONS.map((b) => ({
    id: b.id,
    label: b.label,
    category: b.category,
    summary: `HTML <${b.tag}> element`,
    kind: 'element',
    icon: b.icon,
    tag: b.tag,
  }));
  return [...secs, ...elems];
}

export function createQuickInsertOverlay(
  store: KaalonStore,
  onNotify: (msg: string) => void,
  onOpenGuide?: (id: string) => void
): QuickInsertController {
  const catalog = buildUnifiedCatalog();
  let query = '';
  let activeCategory = 'All';

  const box = document.createElement('div');
  box.className = 'quick-insert-box';
  box.hidden = true;
  box.style.left = '310px';
  box.style.top = '66px';

  // Draggable Header Bar
  const head = document.createElement('div');
  head.className = 'quick-insert-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('quick-insert', 14));
  const titleSpan = document.createElement('span');
  titleSpan.textContent = 'Immersive Quick-Insert (Drag onto Canvas)';
  titleWrap.appendChild(titleSpan);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.style.height = '24px';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => close());
  head.append(titleWrap, closeBtn);

  // Pointer-drag repositioning of the floating box
  head.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const rect = box.getBoundingClientRect();
    const onMove = (mv: PointerEvent) => {
      const nx = Math.max(8, Math.min(window.innerWidth - rect.width - 8, rect.left + mv.clientX - startX));
      const ny = Math.max(52, Math.min(window.innerHeight - 120, rect.top + mv.clientY - startY));
      box.style.left = `${Math.round(nx)}px`;
      box.style.top = `${Math.round(ny)}px`;
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  // Search Input & Autocorrect Hint
  const searchRow = document.createElement('div');
  searchRow.className = 'quick-insert-search-row';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'quick-insert-input';
  searchInput.placeholder = 'Search dashboard, login, checkout, hero, button... (typo-tolerant)';
  searchRow.appendChild(searchInput);

  const hintBanner = document.createElement('div');
  hintBanner.className = 'quick-insert-hint';
  hintBanner.hidden = true;

  // Filter Pills
  const filterRow = document.createElement('div');
  filterRow.className = 'quick-insert-filters';
  const filterOptions = ['All', ...SECTION_CATEGORIES, 'Elements'];

  // Results Grid
  const resultsGrid = document.createElement('div');
  resultsGrid.className = 'quick-insert-results';

  box.append(head, searchRow, hintBanner, filterRow, resultsGrid);

  function renderResults(): void {
    filterRow.replaceChildren();
    for (const cat of filterOptions) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'quick-filter-pill' + (activeCategory === cat ? ' active' : '');
      pill.textContent = cat;
      pill.addEventListener('click', () => {
        activeCategory = cat;
        renderResults();
      });
      filterRow.appendChild(pill);
    }

    const { items, correctedQuery } = searchCatalog(catalog, query, activeCategory);
    if (correctedQuery) {
      hintBanner.hidden = false;
      hintBanner.textContent = `Showing matches for "${correctedQuery}"`;
    } else {
      hintBanner.hidden = true;
    }

    resultsGrid.replaceChildren();
    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inspector-empty';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'No matching sections or elements found.';
      resultsGrid.appendChild(empty);
      return;
    }

    for (const item of items.slice(0, 36)) {
      const card = document.createElement('div');
      card.className = 'quick-item-card';
      card.title = `Drag onto canvas or click to insert ${item.label}`;

      if (item.kind === 'section') {
        const preview = document.createElement('div');
        preview.className = 'sec-vector-thumb';
        preview.appendChild(createSectionVectorSvg(item.id));
        card.appendChild(preview);
      } else {
        const elemTop = document.createElement('div');
        elemTop.className = 'quick-elem-badge';
        elemTop.appendChild(createIcon(item.icon ?? 'blocks', 16));
        const tagTxt = document.createElement('span');
        tagTxt.textContent = `<${item.tag ?? 'div'}>`;
        elemTop.appendChild(tagTxt);
        card.appendChild(elemTop);
      }

      const name = document.createElement('div');
      name.className = 'section-card-title';
      name.textContent = item.label;
      const catRow = document.createElement('div');
      catRow.style.display = 'flex';
      catRow.style.alignItems = 'center';
      catRow.style.justifyContent = 'space-between';
      catRow.style.gap = '6px';
      const catTag = document.createElement('div');
      catTag.className = 'section-card-desc';
      catTag.textContent = item.category;

      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = 'block-info-btn';
      infoBtn.title = `Inspect details for ${item.label}`;
      infoBtn.ariaLabel = `Info for ${item.label}`;
      infoBtn.appendChild(createIcon('info-circle', 13));
      infoBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        showBlockInfoPopover(item.id, infoBtn, store, (id) => onOpenGuide?.(id), onNotify);
      });

      catRow.append(catTag, infoBtn);
      card.append(name, catRow);

      attachPointerDraggable(card, {
        store,
        getPayload: () => ({ kind: 'block', blockId: item.id }),
        getLabel: () => item.label,
        onDragStateChange: (active) => box.classList.toggle('is-passing-through', active),
        onDropCommitted: (lbl) => onNotify(`Dropped ${lbl}`),
      });

      card.addEventListener('click', () => {
        if (wasJustPointerDragged()) return;
        openInsertPlacementPrompt({
          blockId: item.id,
          label: item.label,
          isSection: item.kind === 'section',
          store,
          onNotify,
        });
      });

      resultsGrid.appendChild(card);
    }
  }

  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    renderResults();
  });

  window.addEventListener('dragend', () => {
    box.classList.remove('is-passing-through');
  });

  function open(): void {
    box.hidden = false;
    renderResults();
    setTimeout(() => searchInput.focus(), 20);
  }

  function close(): void {
    box.hidden = true;
    box.classList.remove('is-passing-through');
  }

  function toggle(): void {
    if (box.hidden) open();
    else close();
  }

  return { element: box, toggle, open, close };
}
