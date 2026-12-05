import { createIcon } from './icons';

export interface CustomSelectOption {
  value: string;
  label: string;
  meta?: string;
  group?: string;
  color?: string;
}

export interface CustomSelectConfig {
  value: string;
  options: CustomSelectOption[];
  prefix?: string;
  placeholder?: string;
  searchable?: boolean;
  allowCustomValue?: boolean;
  compact?: boolean;
  ariaLabel?: string;
  onChange: (value: string) => void;
}

/** Custom searchable/grouped dropdown button used inside Visual Logic Studio. */
export function createCustomSelect(config: CustomSelectConfig): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'k-dropdown' + (config.compact ? ' is-compact' : '');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'k-dropdown-trigger';
  if (config.ariaLabel) trigger.setAttribute('aria-label', config.ariaLabel);
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  let currentValue = config.value;
  let menuEl: HTMLElement | null = null;

  const renderTrigger = () => {
    trigger.replaceChildren();
    const match = config.options.find((o) => o.value === currentValue);
    if (match?.color) {
      const dot = document.createElement('span');
      dot.className = 'k-dropdown-dot';
      dot.style.background = match.color;
      trigger.appendChild(dot);
    }
    if (config.prefix) {
      const pre = document.createElement('span');
      pre.className = 'k-dropdown-prefix';
      pre.textContent = `${config.prefix}:`;
      trigger.appendChild(pre);
    }
    const valEl = document.createElement('span');
    valEl.className = 'k-dropdown-value' + (!match && !currentValue ? ' is-placeholder' : '');
    valEl.textContent = match ? match.label : currentValue || config.placeholder || 'Select...';
    trigger.appendChild(valEl);

    const chev = document.createElement('span');
    chev.className = 'k-dropdown-chevron';
    chev.appendChild(createIcon('chevron-down', 10));
    trigger.appendChild(chev);
  };

  const closeMenu = () => {
    if (menuEl) {
      menuEl.remove();
      menuEl = null;
    }
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', onDocDown);
    window.removeEventListener('resize', closeMenu);
    window.removeEventListener('keydown', onKeyDown);
  };

  const onDocDown = (e: MouseEvent) => {
    const t = e.target as Node | null;
    if (t && (wrap.contains(t) || menuEl?.contains(t))) return;
    closeMenu();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      trigger.focus();
    }
  };

  const openMenu = () => {
    closeMenu();
    const menu = document.createElement('div');
    menu.className = 'k-dropdown-menu';
    menu.style.zIndex = '2500';
    menuEl = menu;
    trigger.setAttribute('aria-expanded', 'true');

    let query = '';
    const list = document.createElement('div');
    list.className = 'k-dropdown-list';

    const renderOptions = () => {
      list.replaceChildren();
      const q = query.trim().toLowerCase();
      const filtered = config.options.filter(
        (o) =>
          !q ||
          o.label.toLowerCase().includes(q) ||
          o.value.toLowerCase().includes(q) ||
          (o.group && o.group.toLowerCase().includes(q)) ||
          (o.meta && o.meta.toLowerCase().includes(q))
      );

      if (config.allowCustomValue && q && !filtered.some((o) => o.value === query.trim())) {
        const useCustomBtn = document.createElement('button');
        useCustomBtn.type = 'button';
        useCustomBtn.className = 'k-dropdown-option';
        const lbl = document.createElement('span');
        lbl.className = 'k-dropdown-option-label';
        lbl.textContent = `Use "${query.trim()}"`;
        useCustomBtn.appendChild(lbl);
        useCustomBtn.addEventListener('click', () => {
          currentValue = query.trim();
          renderTrigger();
          closeMenu();
          config.onChange(currentValue);
        });
        list.appendChild(useCustomBtn);
      }

      if (filtered.length === 0 && list.children.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'k-dropdown-empty';
        empty.textContent = 'No matching options';
        list.appendChild(empty);
        return;
      }

      let lastGroup: string | undefined;
      for (const opt of filtered) {
        if (opt.group && opt.group !== lastGroup) {
          lastGroup = opt.group;
          const g = document.createElement('div');
          g.className = 'k-dropdown-group';
          g.textContent = opt.group;
          list.appendChild(g);
        }
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'k-dropdown-option' + (opt.value === currentValue ? ' is-selected' : '');
        if (opt.color) {
          const dot = document.createElement('span');
          dot.className = 'k-dropdown-dot';
          dot.style.background = opt.color;
          row.appendChild(dot);
        }
        const lbl = document.createElement('span');
        lbl.className = 'k-dropdown-option-label';
        lbl.textContent = opt.label;
        row.appendChild(lbl);
        if (opt.meta) {
          const meta = document.createElement('span');
          meta.className = 'k-dropdown-option-meta';
          meta.textContent = opt.meta;
          row.appendChild(meta);
        }
        row.addEventListener('click', () => {
          currentValue = opt.value;
          renderTrigger();
          closeMenu();
          config.onChange(opt.value);
        });
        list.appendChild(row);
      }
    };

    if (config.searchable || config.options.length >= 10) {
      const sWrap = document.createElement('div');
      sWrap.className = 'k-dropdown-search-wrap';
      sWrap.appendChild(createIcon('search', 12));
      const sIn = document.createElement('input');
      sIn.type = 'search';
      sIn.className = 'k-dropdown-search';
      sIn.placeholder = 'Search...';
      sIn.addEventListener('input', () => {
        query = sIn.value;
        renderOptions();
      });
      sWrap.appendChild(sIn);
      menu.appendChild(sWrap);
      requestAnimationFrame(() => sIn.focus());
    }

    renderOptions();
    menu.appendChild(list);
    document.body.appendChild(menu);

    const rect = trigger.getBoundingClientRect();
    const minW = Math.max(Math.round(rect.width), 200);
    menu.style.minWidth = `${minW}px`;
    const popW = Math.min(340, Math.max(menu.offsetWidth || minW, minW));
    const popH = Math.min(menu.offsetHeight || 260, 290);
    const below = window.innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popW - 8));
    const top =
      below < Math.min(popH, 160) && above > below
        ? Math.max(8, rect.top - popH - 4)
        : Math.min(window.innerHeight - popH - 8, rect.bottom + 4);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;

    document.addEventListener('mousedown', onDocDown);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('keydown', onKeyDown);
  };

  trigger.addEventListener('pointerdown', (e) => e.stopPropagation());
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menuEl) closeMenu();
    else openMenu();
  });

  renderTrigger();
  wrap.appendChild(trigger);
  return wrap;
}

export interface CustomSelectOptionEntry {
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

/** Filters select entries by label or optgroup name without mutating the source array. */
export function collectSelectEntries(
  options: CustomSelectOptionEntry[],
  query: string
): CustomSelectOptionEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return options.slice();
  return options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(q) ||
      (opt.group ? opt.group.toLowerCase().includes(q) : false)
  );
}

function extractSelectOptions(select: HTMLSelectElement): CustomSelectOptionEntry[] {
  const entries: CustomSelectOptionEntry[] = [];
  for (const child of Array.from(select.children)) {
    if (child instanceof HTMLOptGroupElement) {
      const groupName = child.label || '';
      const groupDisabled = child.disabled;
      for (const opt of Array.from(child.children)) {
        if (opt instanceof HTMLOptionElement) {
          entries.push({
            value: opt.value,
            label: opt.textContent?.trim() || opt.label || opt.value,
            group: groupName || undefined,
            disabled: groupDisabled || opt.disabled,
          });
        }
      }
    } else if (child instanceof HTMLOptionElement) {
      entries.push({
        value: child.value,
        label: child.textContent?.trim() || child.label || child.value,
        disabled: child.disabled,
      });
    }
  }
  return entries;
}

function isStudioSelect(el: Element | null, shell: HTMLElement): el is HTMLSelectElement {
  return Boolean(
    el instanceof HTMLSelectElement &&
      shell.contains(el) &&
      !el.disabled &&
      !el.multiple &&
      !el.closest('.canvas-root')
  );
}

/** Installs a unified custom dropdown listbox controller for Studio <select> elements. */
export function installStudioCustomSelects(shell: HTMLElement): {
  element: HTMLElement;
  close: () => void;
} {
  const popover = document.createElement('div');
  popover.className = 'kaalon-select-popover';
  popover.hidden = true;
  popover.setAttribute('role', 'listbox');

  let activeSelect: HTMLSelectElement | null = null;
  let activeButtons: HTMLButtonElement[] = [];
  let focusedIdx = -1;

  const setFocusedIndex = (nextIdx: number): void => {
    if (activeButtons.length === 0) {
      focusedIdx = -1;
      return;
    }
    const clamped = ((nextIdx % activeButtons.length) + activeButtons.length) % activeButtons.length;
    focusedIdx = clamped;
    activeButtons.forEach((btn, i) => {
      const isFoc = i === clamped;
      btn.classList.toggle('is-focused', isFoc);
      if (isFoc) btn.scrollIntoView({ block: 'nearest' });
    });
  };

  const close = (restoreFocus = false): void => {
    const prev = activeSelect;
    if (prev) {
      prev.classList.remove('is-select-open');
    }
    activeSelect = null;
    activeButtons = [];
    focusedIdx = -1;
    popover.hidden = true;
    popover.replaceChildren();
    if (restoreFocus && prev && document.contains(prev)) {
      prev.focus();
    }
  };

  const positionPopover = (select: HTMLSelectElement): void => {
    const rect = select.getBoundingClientRect();
    const minW = Math.max(Math.round(rect.width), 168);
    popover.style.minWidth = `${minW}px`;
    popover.style.maxWidth = `${Math.min(360, window.innerWidth - 16)}px`;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const belowSpace = vh - rect.bottom - 8;
    const aboveSpace = rect.top - 8;

    const measuredH = Math.min(popover.offsetHeight || 260, 320);
    const openUp = belowSpace < Math.min(measuredH, 180) && aboveSpace > belowSpace;
    const popW = popover.offsetWidth || minW;

    const left = Math.max(8, Math.min(rect.left, vw - popW - 8));
    const top = openUp ? Math.max(8, rect.top - measuredH - 4) : Math.min(vh - measuredH - 8, rect.bottom + 4);

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  };

  const commitValue = (val: string): void => {
    const target = activeSelect;
    if (!target) return;
    const changed = target.value !== val;
    target.value = val;
    close(true);
    if (changed) {
      target.dispatchEvent(new Event('input', { bubbles: true }));
      target.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const openForSelect = (select: HTMLSelectElement): void => {
    close(false);
    activeSelect = select;
    select.classList.add('is-select-open');

    const allOptions = extractSelectOptions(select);
    const hasSearch = allOptions.length >= 10;

    let searchInput: HTMLInputElement | null = null;
    if (hasSearch) {
      searchInput = document.createElement('input');
      searchInput.type = 'search';
      searchInput.className = 'kaalon-select-search';
      searchInput.placeholder = 'Filter options...';
      searchInput.setAttribute('aria-label', 'Filter options');
      popover.appendChild(searchInput);
    }

    const listEl = document.createElement('div');
    listEl.className = 'kaalon-select-list';
    popover.appendChild(listEl);

    const renderOptions = (query: string): void => {
      listEl.replaceChildren();
      activeButtons = [];
      focusedIdx = -1;

      const filtered = collectSelectEntries(allOptions, query);
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'kaalon-select-empty';
        empty.textContent = 'No matching options';
        listEl.appendChild(empty);
        return;
      }

      let lastGroup: string | undefined;
      for (const entry of filtered) {
        if (entry.group && entry.group !== lastGroup) {
          lastGroup = entry.group;
          const grpHead = document.createElement('div');
          grpHead.className = 'kaalon-select-group';
          grpHead.textContent = entry.group;
          listEl.appendChild(grpHead);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kaalon-select-opt';
        btn.setAttribute('role', 'option');
        const isSel = entry.value === select.value;
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        if (isSel) btn.classList.add('is-selected');
        if (entry.disabled) {
          btn.disabled = true;
          btn.classList.add('disabled');
        }

        const check = document.createElement('span');
        check.className = 'kaalon-select-check';
        check.textContent = isSel ? '\u2713' : '';

        const lbl = document.createElement('span');
        lbl.className = 'kaalon-select-label';
        lbl.textContent = entry.label;

        btn.append(check, lbl);

        if (!entry.disabled) {
          const btnIdx = activeButtons.length;
          activeButtons.push(btn);
          if (isSel) focusedIdx = btnIdx;
          btn.addEventListener('pointerenter', () => setFocusedIndex(btnIdx));
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            commitValue(entry.value);
          });
        }

        listEl.appendChild(btn);
      }

      if (focusedIdx >= 0) {
        setFocusedIndex(focusedIdx);
      } else if (activeButtons.length > 0) {
        setFocusedIndex(0);
      }
    };

    renderOptions('');
    popover.hidden = false;
    positionPopover(select);

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        renderOptions(searchInput!.value);
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedIndex(focusedIdx + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedIndex(focusedIdx - 1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setFocusedIndex(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          setFocusedIndex(activeButtons.length - 1);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (focusedIdx >= 0 && activeButtons[focusedIdx]) {
            activeButtons[focusedIdx].click();
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          close(true);
        }
      });
      requestAnimationFrame(() => searchInput?.focus());
    }
  };

  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const t = e.target as Element | null;
    if (t && popover.contains(t)) return;
    const sel = t?.closest('select') ?? null;
    if (isStudioSelect(sel, shell)) {
      e.preventDefault();
      sel.focus();
      if (activeSelect === sel && !popover.hidden) {
        close(false);
      } else {
        openForSelect(sel);
      }
      return;
    }
    if (!popover.hidden) {
      close(false);
    }
  });

  shell.addEventListener('keydown', (e) => {
    const t = e.target as Element | null;
    if (!isStudioSelect(t, shell)) return;

    if (popover.hidden || activeSelect !== t) {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openForSelect(t);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(focusedIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(focusedIdx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setFocusedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setFocusedIndex(activeButtons.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (focusedIdx >= 0 && activeButtons[focusedIdx]) {
        activeButtons[focusedIdx].click();
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      close(e.key === 'Escape');
    }
  });

  shell.addEventListener('contextmenu', () => close(false), true);
  window.addEventListener('resize', () => close(false));
  window.addEventListener('blur', () => close(false));

  return {
    element: popover,
    close: () => close(false),
  };
}
