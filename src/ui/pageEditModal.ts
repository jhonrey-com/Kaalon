import { getAllColorPalettes, getPaletteById, resolvePagePalette } from '../core/colorPalettes';
import type { KaalonStore } from '../core/state';
import type { PageVisibilityMode } from '../core/types';
import { createIcon } from './icons';

export interface PageEditModalController {
  element: HTMLElement;
  open: (pageId: string) => void;
  close: () => void;
}

export function createPageEditModal(
  store: KaalonStore,
  onNotify?: (msg: string) => void
): PageEditModalController {
  let editingPageId: string | null = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-lg';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Edit Page Settings');
  modal.style.maxWidth = '640px';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('layout', 16));
  const titleEl = document.createElement('strong');
  titleEl.textContent = 'Page Settings & Theme';
  titleWrap.appendChild(titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn tb-flat';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => close());

  header.append(titleWrap, closeBtn);

  const body = document.createElement('div');
  body.className = 'studio-modal-body';
  body.style.display = 'flex';
  body.style.flexDirection = 'column';
  body.style.gap = '16px';
  body.style.maxHeight = '70vh';
  body.style.overflowY = 'auto';

  const footer = document.createElement('div');
  footer.className = 'studio-modal-header';
  footer.style.borderTop = '1px solid var(--border-default)';
  footer.style.borderBottom = 'none';

  modal.append(header, body, footer);
  backdrop.appendChild(modal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  const makeFieldBlock = (labelText: string, control: HTMLElement, hint?: string) => {
    const wrap = document.createElement('div');
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '6px';
    const lbl = document.createElement('label');
    lbl.className = 'section-label';
    lbl.style.padding = '0';
    lbl.style.margin = '0';
    lbl.textContent = labelText;
    wrap.append(lbl, control);
    if (hint) {
      const h = document.createElement('span');
      h.style.fontSize = '11px';
      h.style.color = 'var(--text-muted)';
      h.textContent = hint;
      wrap.appendChild(h);
    }
    return wrap;
  };

  function render(): void {
    const st = store.getState();
    const page = st.project.pages.find((p) => p.id === editingPageId);
    if (!page) return;

    titleEl.textContent = `Edit Page — ${page.name}`;
    body.replaceChildren();
    footer.replaceChildren();

    const nameIn = document.createElement('input');
    nameIn.type = 'text';
    nameIn.className = 'prop-input';
    nameIn.value = page.name;
    nameIn.placeholder = 'About Us';

    const routeHint = document.createElement('span');
    routeHint.style.fontSize = '11px';
    routeHint.style.fontFamily = 'var(--font-mono)';
    routeHint.style.color = 'var(--text-muted)';
    const updateRoutePreview = (raw: string) => {
      const clean = raw.trim().replace(/^\/+/, '') || 'index.html';
      routeHint.textContent = `Compiled route: /${clean.endsWith('.html') ? clean : `${clean}.html`}`;
    };

    const routeIn = document.createElement('input');
    routeIn.type = 'text';
    routeIn.className = 'prop-input';
    routeIn.value = page.filename;
    routeIn.placeholder = 'folder/page.html';
    updateRoutePreview(page.filename);
    routeIn.addEventListener('input', () => updateRoutePreview(routeIn.value));

    const titleIn = document.createElement('input');
    titleIn.type = 'text';
    titleIn.className = 'prop-input';
    titleIn.value = page.title;
    titleIn.placeholder = 'Browser Tab Title';

    const descIn = document.createElement('textarea');
    descIn.rows = 2;
    descIn.className = 'prop-textarea';
    descIn.value = page.seo?.description ?? '';
    descIn.placeholder = 'Concise summary for search engines and link previews.';

    const accessSel = document.createElement('select');
    accessSel.className = 'prop-select';
    for (const optDef of [
      { value: 'public', label: 'Public (Open & Searchable)' },
      { value: 'auth', label: 'Authenticated Users Only' },
      { value: 'private', label: 'Private Draft (Hidden)' },
      { value: 'passcode', label: 'Passcode Gate Protected' },
    ] as const) {
      const o = document.createElement('option');
      o.value = optDef.value;
      o.textContent = optDef.label;
      o.selected = (page.access?.visibility ?? 'public') === optDef.value;
      accessSel.appendChild(o);
    }

    const identityGrid = document.createElement('div');
    identityGrid.style.display = 'grid';
    identityGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';
    identityGrid.style.gap = '12px';
    const routeWrap = makeFieldBlock('Route & Folder Path', routeIn);
    routeWrap.appendChild(routeHint);
    identityGrid.append(makeFieldBlock('Page Label', nameIn), routeWrap);

    const metaGrid = document.createElement('div');
    metaGrid.style.display = 'grid';
    metaGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';
    metaGrid.style.gap = '12px';
    metaGrid.append(makeFieldBlock('Browser <title>', titleIn), makeFieldBlock('Page Visibility', accessSel));

    // Page-Specific Color Palette Override
    const globalPal = resolvePagePalette(st.project);
    const palSel = document.createElement('select');
    palSel.className = 'prop-select';
    const inheritOpt = document.createElement('option');
    inheritOpt.value = '';
    inheritOpt.textContent = `Inherit Site / Multi-Page Palette (${globalPal.name})`;
    inheritOpt.selected = !page.paletteId;
    palSel.appendChild(inheritOpt);
    for (const p of getAllColorPalettes(st.project)) {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = `${p.name} (${p.mode}${p.isCustom ? ', Custom' : ''})`;
      o.selected = page.paletteId === p.id;
      palSel.appendChild(o);
    }

    const swatchRow = document.createElement('div');
    swatchRow.style.display = 'flex';
    swatchRow.style.alignItems = 'center';
    swatchRow.style.gap = '8px';
    swatchRow.style.padding = '8px 10px';
    swatchRow.style.border = '1px solid var(--border-default)';
    swatchRow.style.borderRadius = '6px';
    swatchRow.style.background = 'var(--bg-surface)';

    const renderSwatches = (palId: string) => {
      const pal = palId
        ? getPaletteById(palId, st.project)
        : resolvePagePalette(st.project, { ...page, paletteId: undefined });
      swatchRow.replaceChildren();
      for (const [lbl, hex] of [
        ['BG', pal.tokens.bg],
        ['Surface', pal.tokens.surface],
        ['Ink', pal.tokens.ink],
        ['Accent', pal.tokens.accent],
      ] as const) {
        const chip = document.createElement('span');
        chip.style.display = 'inline-flex';
        chip.style.alignItems = 'center';
        chip.style.gap = '5px';
        chip.style.fontSize = '11px';
        chip.style.color = 'var(--text-secondary)';
        const dot = document.createElement('span');
        dot.style.width = '14px';
        dot.style.height = '14px';
        dot.style.borderRadius = '3px';
        dot.style.border = '1px solid var(--border-strong)';
        dot.style.background = hex;
        const txt = document.createElement('span');
        txt.textContent = lbl;
        chip.append(dot, txt);
        swatchRow.appendChild(chip);
      }
    };
    renderSwatches(palSel.value);
    palSel.addEventListener('change', () => renderSwatches(palSel.value));

    const palWrap = makeFieldBlock(
      'Page Color Theme',
      palSel,
      'Overrides global palette on this page cleanly inside styles.css.'
    );
    palWrap.appendChild(swatchRow);

    body.append(identityGrid, metaGrid, makeFieldBlock('SEO Meta Description', descIn), palWrap);

    const leftFoot = document.createElement('div');
    leftFoot.className = 'topbar-group';
    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'tb-btn';
    dupBtn.textContent = 'Duplicate Page';
    dupBtn.addEventListener('click', () => {
      const nextId = store.duplicatePage(page.id);
      if (nextId) {
        onNotify?.(`Duplicated "${page.name}"`);
        close();
      }
    });
    leftFoot.appendChild(dupBtn);

    const rightFoot = document.createElement('div');
    rightFoot.className = 'topbar-group';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'tb-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => close());

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save Page Settings';
    saveBtn.addEventListener('click', () => {
      store.updatePageSettings(page.id, {
        name: nameIn.value,
        filename: routeIn.value,
        title: titleIn.value,
        seoDescription: descIn.value,
        paletteId: palSel.value,
        visibility: accessSel.value as PageVisibilityMode,
      });
      onNotify?.(`Saved page settings for "${nameIn.value.trim() || page.name}"`);
      close();
    });

    rightFoot.append(cancelBtn, saveBtn);
    footer.append(leftFoot, rightFoot);
  }

  function open(pageId: string): void {
    editingPageId = pageId;
    backdrop.hidden = false;
    render();
  }

  function close(): void {
    editingPageId = null;
    backdrop.hidden = true;
  }

  return { element: backdrop, open, close };
}
