import {
  extractPrimaryFontName,
  FONT_CATALOG,
  type FontCategory,
  type FontEntry,
  resolveFontCssValue,
  sanitizeFontFamilyName,
} from '../core/fonts';
import { createIcon } from './icons';

const CATEGORIES: ('All' | FontCategory)[] = [
  'All',
  'Sans-Serif',
  'Serif',
  'Display',
  'Monospace',
  'Handwriting',
  'System',
];

const PREVIEW_LINK_ATTR = 'data-kaalon-font-preview';
const loadedPreviewHosts = new Set<string>();

function ensurePreviewFontLoaded(family: string, provider?: FontEntry['provider'], fsSlug?: string): void {
  const clean = sanitizeFontFamilyName(family);
  if (!clean || provider === 'system') return;
  const key = `${provider ?? 'google'}:${clean}`;
  if (loadedPreviewHosts.has(key)) return;
  loadedPreviewHosts.add(key);

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.setAttribute(PREVIEW_LINK_ATTR, clean);
  if (provider === 'fontshare' && fsSlug) {
    link.href = `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(fsSlug)}@400,600&display=swap`;
  } else {
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(clean).replace(/%20/g, '+')}:wght@400;600;700&display=swap`;
  }
  document.head.appendChild(link);
}

export interface FontPickerOptions {
  value: string;
  placeholder?: string;
  allowInherit?: boolean;
  ariaLabel?: string;
  onChange: (familyName: string, cssValue: string) => void;
}

let closeActiveFontPicker: (() => void) | null = null;

export function createFontPicker(opts: FontPickerOptions): HTMLElement {
  let currentValue = opts.value;
  let activeCategory: 'All' | FontCategory = 'All';
  let isOpen = false;

  const root = document.createElement('div');
  root.className = 'font-picker-wrap';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'font-picker-trigger';
  trigger.ariaHasPopup = 'listbox';
  trigger.ariaExpanded = 'false';
  if (opts.ariaLabel) trigger.ariaLabel = opts.ariaLabel;

  const labelEl = document.createElement('span');
  labelEl.className = 'font-picker-label';
  const chevEl = document.createElement('span');
  chevEl.className = 'k-dropdown-chevron';
  chevEl.appendChild(createIcon('chevron-down', 11));
  trigger.append(labelEl, chevEl);
  root.appendChild(trigger);

  const menu = document.createElement('div');
  menu.className = 'font-picker-menu';
  menu.hidden = true;
  menu.setAttribute('role', 'listbox');

  const searchWrap = document.createElement('div');
  searchWrap.className = 'k-dropdown-search-wrap';
  searchWrap.appendChild(createIcon('search', 12));
  const searchIn = document.createElement('input');
  searchIn.type = 'text';
  searchIn.className = 'k-dropdown-search';
  searchIn.placeholder = 'Search 160+ fonts or type any Google Font...';
  searchWrap.appendChild(searchIn);

  const catBar = document.createElement('div');
  catBar.className = 'font-picker-cats';

  const listEl = document.createElement('div');
  listEl.className = 'font-picker-list';

  menu.append(searchWrap, catBar, listEl);

  function syncTrigger(): void {
    const primary = currentValue ? extractPrimaryFontName(currentValue) : '';
    if (primary) {
      labelEl.textContent = primary;
      labelEl.style.fontFamily = resolveFontCssValue(currentValue);
      labelEl.classList.remove('is-placeholder');
      const matched = FONT_CATALOG.find((f) => f.family.toLowerCase() === primary.toLowerCase());
      ensurePreviewFontLoaded(primary, matched?.provider, matched?.fontshareSlug);
    } else {
      labelEl.textContent = opts.placeholder ?? 'Default Font';
      labelEl.style.fontFamily = '';
      labelEl.classList.add('is-placeholder');
    }
  }

  function renderCategories(): void {
    catBar.replaceChildren();
    for (const c of CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'font-picker-cat-btn' + (activeCategory === c ? ' active' : '');
      btn.textContent = c;
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeCategory = c;
        renderCategories();
        renderList();
      });
      catBar.appendChild(btn);
    }
  }

  function renderList(): void {
    listEl.replaceChildren();
    const q = searchIn.value.trim();
    const ql = q.toLowerCase();
    const selectedPrimary = currentValue ? extractPrimaryFontName(currentValue).toLowerCase() : '';

    if (opts.allowInherit && !q) {
      const inh = document.createElement('button');
      inh.type = 'button';
      inh.className = 'font-picker-item is-inherit' + (!currentValue ? ' is-selected' : '');
      const title = document.createElement('span');
      title.textContent = opts.placeholder ?? 'Inherit Site Default';
      const tag = document.createElement('span');
      tag.className = 'font-picker-tag';
      tag.textContent = 'Default';
      inh.append(title, tag);
      inh.addEventListener('pointerdown', (e) => e.stopPropagation());
      inh.addEventListener('click', (e) => {
        e.stopPropagation();
        choose('', '');
      });
      listEl.appendChild(inh);
    }

    const filtered = FONT_CATALOG.filter((f) => {
      if (activeCategory !== 'All' && f.category !== activeCategory) return false;
      if (!ql) return true;
      return f.family.toLowerCase().includes(ql) || f.category.toLowerCase().includes(ql);
    });

    // Limit lazy Google Font head links cleanly for top visible items matching filter
    let previewBatch = 0;
    for (const entry of filtered) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className =
        'font-picker-item' + (selectedPrimary === entry.family.toLowerCase() ? ' is-selected' : '');
      if (previewBatch < 18) {
        ensurePreviewFontLoaded(entry.family, entry.provider, entry.fontshareSlug);
        previewBatch += 1;
      }

      const nameEl = document.createElement('span');
      nameEl.className = 'font-picker-item-name';
      nameEl.textContent = entry.family;
      nameEl.style.fontFamily = entry.cssValue;

      const meta = document.createElement('span');
      meta.className = 'font-picker-tag';
      meta.textContent = entry.provider === 'fontshare' ? `Fontshare · ${entry.category}` : entry.category;

      item.append(nameEl, meta);
      item.addEventListener('pointerdown', (e) => e.stopPropagation());
      item.addEventListener('mouseenter', () => {
        ensurePreviewFontLoaded(entry.family, entry.provider, entry.fontshareSlug);
      });
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        ensurePreviewFontLoaded(entry.family, entry.provider, entry.fontshareSlug);
        choose(entry.family, entry.cssValue);
      });
      listEl.appendChild(item);
    }

    const cleanCustom = sanitizeFontFamilyName(q);
    if (
      cleanCustom &&
      !FONT_CATALOG.some((f) => f.family.toLowerCase() === cleanCustom.toLowerCase())
    ) {
      const customBtn = document.createElement('button');
      customBtn.type = 'button';
      customBtn.className = 'font-picker-item is-custom-google';
      const lbl = document.createElement('span');
      lbl.textContent = `Use Google Font "${cleanCustom}"`;
      const tag = document.createElement('span');
      tag.className = 'font-picker-tag';
      tag.textContent = 'Google Fonts';
      customBtn.append(lbl, tag);
      customBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      customBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ensurePreviewFontLoaded(cleanCustom, 'google');
        choose(cleanCustom, resolveFontCssValue(cleanCustom));
      });
      listEl.appendChild(customBtn);
    } else if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'k-dropdown-empty';
      empty.textContent = 'No fonts matched';
      listEl.appendChild(empty);
    }
  }

  function choose(familyName: string, cssValue: string): void {
    currentValue = familyName;
    syncTrigger();
    closeMenu();
    opts.onChange(familyName, cssValue);
  }

  const onOutsidePointer = (e: PointerEvent) => {
    const t = e.target as Node | null;
    if (!t || root.contains(t) || menu.contains(t)) return;
    closeMenu();
  };

  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeMenu();
      trigger.focus();
    }
  };

  function positionMenu(): void {
    const rect = trigger.getBoundingClientRect();
    const width = Math.max(264, Math.min(340, rect.width + 64));
    menu.style.width = `${Math.round(width)}px`;
    menu.hidden = false;
    const mRect = menu.getBoundingClientRect();

    let top = rect.bottom + 4;
    if (top + mRect.height > window.innerHeight - 10 && rect.top - mRect.height - 4 >= 8) {
      top = rect.top - mRect.height - 4;
    }
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - mRect.width - 8));
    menu.style.top = `${Math.round(top)}px`;
    menu.style.left = `${Math.round(left)}px`;
  }

  function closeMenu(): void {
    if (!isOpen) return;
    isOpen = false;
    menu.hidden = true;
    menu.remove();
    trigger.ariaExpanded = 'false';
    root.classList.remove('is-open');
    document.removeEventListener('pointerdown', onOutsidePointer, true);
    window.removeEventListener('keydown', onEsc, true);
    if (closeActiveFontPicker === closeMenu) closeActiveFontPicker = null;
  }

  function openMenu(): void {
    if (isOpen) {
      closeMenu();
      return;
    }
    closeActiveFontPicker?.();
    isOpen = true;
    closeActiveFontPicker = closeMenu;
    searchIn.value = '';
    renderCategories();
    renderList();
    document.body.appendChild(menu);
    positionMenu();
    trigger.ariaExpanded = 'true';
    root.classList.add('is-open');
    document.addEventListener('pointerdown', onOutsidePointer, true);
    window.addEventListener('keydown', onEsc, true);
    window.setTimeout(() => searchIn.focus(), 0);
  }

  trigger.addEventListener('pointerdown', (e) => e.stopPropagation());
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openMenu();
  });
  searchIn.addEventListener('pointerdown', (e) => e.stopPropagation());
  searchIn.addEventListener('input', () => renderList());

  syncTrigger();
  return root;
}
