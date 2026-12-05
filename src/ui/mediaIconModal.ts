import { createBlockNode } from '../core/blocks';
import {
  parseMediaCodeSnippet,
  readFileAsDataUrl,
  resolveIconifySlugUrl,
  sanitizeImageSrc,
  sanitizeSvgCode,
} from '../core/mediaTools';
import { findParentById, type KaalonStore } from '../core/state';
import type { CanvasNode } from '../core/types';
import { ALL_ICON_NAMES, createIcon, serializeIconSvg, type IconName } from './icons';

export type MediaIconTab = 'image' | 'icons' | 'iconify' | 'code' | 'library';

export interface MediaIconOpenOptions {
  targetNodeId?: string;
  mode?: 'insert' | 'replace';
  initialTab?: MediaIconTab;
}

export interface MediaIconModalController {
  element: HTMLElement;
  open: (opts?: MediaIconOpenOptions) => void;
  close: () => void;
}

const CURATED_ICONIFY_SLUGS = [
  'lucide:rocket',
  'lucide:sparkles',
  'lucide:shield-check',
  'lucide:bolt',
  'lucide:compass',
  'lucide:layers',
  'lucide:globe',
  'lucide:terminal',
  'lucide:database',
  'lucide:credit-card',
  'lucide:mail',
  'lucide:message-square',
  'lucide:arrow-up-right',
  'lucide:check-circle-2',
  'lucide:star',
  'lucide:bookmark',
  'tabler:layout-grid',
  'tabler:chart-bar',
  'tabler:palette',
  'tabler:lock',
  'ph:cube-bold',
  'ph:lightning-bold',
  'heroicons:academic-cap',
  'mdi:github',
];

function findNode(root: CanvasNode, id: string): CanvasNode | null {
  if (root.id === id) return root;
  for (const ch of root.children) {
    const f = findNode(ch, id);
    if (f) return f;
  }
  return null;
}

function renderSafeSvgInto(container: HTMLElement, rawSvg: string): void {
  container.replaceChildren();
  const clean = sanitizeSvgCode(rawSvg);
  if (!clean) {
    const msg = document.createElement('span');
    msg.className = 'ent-muted';
    msg.textContent = 'Invalid or empty SVG markup';
    container.appendChild(msg);
    return;
  }
  const doc = new DOMParser().parseFromString(clean, 'image/svg+xml');
  const root = doc.documentElement;
  if (root && root.nodeName.toLowerCase() === 'svg') {
    const imported = document.importNode(root, true);
    container.appendChild(imported);
  }
}

export function createMediaIconModal(
  store: KaalonStore,
  onNotify: (msg: string) => void
): MediaIconModalController {
  let activeTab: MediaIconTab = 'image';
  let targetNodeId: string | undefined;
  let mode: 'insert' | 'replace' = 'insert';

  let imgSrc = '';
  let imgAlt = '';
  let imgFit: 'cover' | 'contain' | 'fill' | 'none' = 'cover';
  let imgWidth = '100%';
  let saveToLibrary = true;

  let iconSearch = '';
  let iconSize = 24;
  let iconColor = '#f8fafc';

  let iconifySlug = 'lucide:rocket';
  let iconifySize = 28;
  let iconifyColor = '#3b82f6';

  let codeDraft = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2"/></svg>';

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal media-icon-modal';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('image', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Insert Image, Icon or SVG Code';
  titleWrap.appendChild(titleText);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => close());
  header.append(titleWrap, closeBtn);

  const tabBar = document.createElement('div');
  tabBar.className = 'ent-tab-bar';

  const body = document.createElement('div');
  body.className = 'studio-modal-body media-icon-body';

  modal.append(header, tabBar, body);
  backdrop.appendChild(modal);

  function commitImageSrc(src: string, alt: string, nameHint = 'Inserted Image'): void {
    const safe = sanitizeImageSrc(src);
    if (!safe) {
      onNotify('Enter a valid https:// image URL, local asset path, or paste/upload an image file');
      return;
    }

    if (saveToLibrary) {
      store.addMediaLibraryItem({
        name: alt.trim() || nameHint,
        kind: 'image',
        src: safe,
        alt: alt.trim() || undefined,
      });
    }

    const activeRoot = store.getActivePage().root;
    const selected = targetNodeId ? findNode(activeRoot, targetNodeId) : null;

    if (mode === 'replace' && selected && selected.tag === 'img') {
      store.updateNodeAttr(selected.id, 'src', safe);
      if (alt.trim()) store.updateNodeAttr(selected.id, 'alt', alt.trim());
      store.updateNodeStyle(selected.id, 'desktop', 'object-fit', imgFit);
      onNotify('Updated image source');
      close();
      return;
    }

    const node = createBlockNode('image')!;
    node.label = alt.trim() || nameHint;
    node.attrs.src = safe;
    node.attrs.alt = alt.trim() || nameHint;
    node.styles.desktop['object-fit'] = imgFit;
    if (imgWidth.trim()) node.styles.desktop.width = imgWidth.trim();

    insertIntoBestTarget(node);
    onNotify('Inserted image onto canvas');
    close();
  }

  function commitSvgMarkup(rawSvg: string, label: string, widthPx?: number): void {
    const clean = sanitizeSvgCode(rawSvg);
    if (!clean) {
      onNotify('Invalid SVG markup');
      return;
    }
    const node = createBlockNode('svg-box')!;
    node.tag = 'span';
    node.label = label;
    node.attrs['data-kaalon-icon'] = 'true';
    node.styles.desktop = {
      display: 'inline-flex',
      'align-items': 'center',
      'justify-content': 'center',
      width: widthPx ? `${widthPx}px` : 'auto',
      height: widthPx ? `${widthPx}px` : 'auto',
      color: 'inherit',
    };
    node.customCode = { html: clean };
    insertIntoBestTarget(node);
    onNotify(`Inserted ${label} onto canvas`);
    close();
  }

  function insertIntoBestTarget(newNode: CanvasNode): void {
    const page = store.getActivePage();
    if (!targetNodeId) {
      store.insertNode(newNode, page.root.id);
      store.selectNode(newNode.id);
      return;
    }
    const target = findNode(page.root, targetNodeId);
    if (!target) {
      store.insertNode(newNode, page.root.id);
      store.selectNode(newNode.id);
      return;
    }
    const canHostChildren =
      !target.customCode &&
      !['img', 'input', 'textarea', 'hr', 'video', 'audio', 'iframe'].includes(target.tag);
    if (canHostChildren) {
      store.insertNode(newNode, target.id);
    } else {
      const parent = findParentById(page.root, target.id);
      store.insertNode(newNode, parent?.parent.id ?? page.root.id, parent ? parent.index + 1 : undefined);
    }
    store.selectNode(newNode.id);
  }

  async function handleFileBlob(file: File): Promise<void> {
    try {
      const dataUrl = await readFileAsDataUrl(file);
      imgSrc = dataUrl;
      if (!imgAlt) imgAlt = file.name.replace(/\.[^.]+$/, '');
      activeTab = 'image';
      render();
      onNotify(`Loaded image "${file.name}"`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to read image file');
    }
  }

  async function pasteFromClipboard(): Promise<void> {
    try {
      if (navigator.clipboard && 'read' in navigator.clipboard) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const f = new File([blob], 'pasted-image.png', { type: imgType });
            await handleFileBlob(f);
            return;
          }
          if (item.types.includes('text/plain')) {
            const textBlob = await item.getType('text/plain');
            const text = await textBlob.text();
            const parsed = parseMediaCodeSnippet(text);
            if (parsed?.kind === 'svg') {
              codeDraft = parsed.html;
              activeTab = 'code';
              render();
              onNotify('Loaded pasted SVG code');
              return;
            }
            if (parsed && (parsed.kind === 'url' || parsed.kind === 'img' || parsed.kind === 'iconify')) {
              imgSrc = parsed.src;
              activeTab = 'image';
              render();
              onNotify('Loaded pasted image URL');
              return;
            }
          }
        }
      }
      onNotify('Press Ctrl+V directly inside this modal to paste a copied image, URL, or SVG code');
    } catch {
      onNotify('Press Ctrl+V inside the modal to paste a clipboard image or SVG');
    }
  }

  modal.addEventListener('paste', async (e) => {
    const dt = e.clipboardData;
    if (!dt) return;
    const files = Array.from(dt.files ?? []);
    const imgFile = files.find((f) => f.type.startsWith('image/'));
    if (imgFile) {
      e.preventDefault();
      await handleFileBlob(imgFile);
      return;
    }
    const text = dt.getData('text/plain');
    if (text && (activeTab === 'image' || activeTab === 'code')) {
      const parsed = parseMediaCodeSnippet(text);
      if (parsed?.kind === 'svg') {
        e.preventDefault();
        codeDraft = parsed.html;
        activeTab = 'code';
        render();
        onNotify('Parsed pasted SVG code');
      }
    }
  });

  function renderTabs(): void {
    tabBar.replaceChildren();
    const tabs: { id: MediaIconTab; label: string }[] = [
      { id: 'image', label: 'Image (URL / Paste / File)' },
      { id: 'icons', label: `Built-in Icons (${ALL_ICON_NAMES.length})` },
      { id: 'iconify', label: 'Open-Source Icon Sets' },
      { id: 'code', label: 'Paste SVG / HTML Code' },
      { id: 'library', label: 'Project Library' },
    ];
    for (const t of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ent-tab-btn' + (activeTab === t.id ? ' active' : '');
      b.textContent = t.label;
      b.addEventListener('click', () => {
        activeTab = t.id;
        render();
      });
      tabBar.appendChild(b);
    }
  }

  function renderImageTab(): void {
    const wrap = document.createElement('div');
    wrap.className = 'media-tab-stack';

    const urlRow = document.createElement('div');
    urlRow.className = 'prop-field';
    const urlLbl = document.createElement('label');
    urlLbl.textContent = 'Image URL or Data URI';
    const urlInput = document.createElement('input');
    urlInput.type = 'text';
    urlInput.className = 'prop-input';
    urlInput.placeholder = 'https://images.example.com/photo.jpg or data:image/...';
    urlInput.value = imgSrc;
    urlRow.append(urlLbl, urlInput);

    const dropzone = document.createElement('div');
    dropzone.className = 'media-paste-dropzone';
    const dzText = document.createElement('span');
    dzText.textContent = 'Drop an image file here, browse from computer, or press Ctrl+V to paste';
    const dzBtns = document.createElement('div');
    dzBtns.className = 'topbar-group';

    const pasteBtn = document.createElement('button');
    pasteBtn.type = 'button';
    pasteBtn.className = 'tb-btn';
    pasteBtn.textContent = 'Paste Clipboard Image';
    pasteBtn.addEventListener('click', () => void pasteFromClipboard());

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*,.svg';
    fileInput.hidden = true;
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files?.[0];
      fileInput.value = '';
      if (f) await handleFileBlob(f);
    });

    const uploadBtn = document.createElement('button');
    uploadBtn.type = 'button';
    uploadBtn.className = 'tb-btn';
    uploadBtn.textContent = 'Upload Local File...';
    uploadBtn.addEventListener('click', () => fileInput.click());

    dzBtns.append(pasteBtn, uploadBtn, fileInput);
    dropzone.append(dzText, dzBtns);

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-over');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-over'));
    dropzone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-over');
      const f = e.dataTransfer?.files?.[0];
      if (f) await handleFileBlob(f);
    });

    const previewBox = document.createElement('div');
    previewBox.className = 'media-preview-box';
    const updatePreview = (candidate: string) => {
      previewBox.replaceChildren();
      const safe = sanitizeImageSrc(candidate);
      if (!safe) {
        const ph = document.createElement('span');
        ph.className = 'ent-muted';
        ph.textContent = 'Image preview appears here once a valid URL or file is loaded';
        previewBox.appendChild(ph);
        return;
      }
      const im = document.createElement('img');
      im.src = safe;
      im.alt = imgAlt || 'Preview';
      im.style.objectFit = imgFit;
      previewBox.appendChild(im);
    };
    updatePreview(imgSrc);
    urlInput.addEventListener('input', () => {
      imgSrc = urlInput.value;
      updatePreview(imgSrc);
    });

    const optGrid = document.createElement('div');
    optGrid.className = 'prop-grid';

    const altField = document.createElement('div');
    altField.className = 'prop-field';
    const altLbl = document.createElement('label');
    altLbl.textContent = 'Alt Text';
    const altIn = document.createElement('input');
    altIn.type = 'text';
    altIn.className = 'prop-input';
    altIn.placeholder = 'Accessible image description';
    altIn.value = imgAlt;
    altIn.addEventListener('input', () => {
      imgAlt = altIn.value;
    });
    altField.append(altLbl, altIn);

    const widthField = document.createElement('div');
    widthField.className = 'prop-field';
    const wLbl = document.createElement('label');
    wLbl.textContent = 'Width';
    const wIn = document.createElement('input');
    wIn.type = 'text';
    wIn.className = 'prop-input';
    wIn.placeholder = '100% or 420px';
    wIn.value = imgWidth;
    wIn.addEventListener('input', () => {
      imgWidth = wIn.value;
    });
    widthField.append(wLbl, wIn);

    const fitField = document.createElement('div');
    fitField.className = 'prop-field';
    const fitLbl = document.createElement('label');
    fitLbl.textContent = 'Object Fit';
    const fitSel = document.createElement('select');
    fitSel.className = 'prop-input';
    for (const f of ['cover', 'contain', 'fill', 'none'] as const) {
      const o = document.createElement('option');
      o.value = f;
      o.textContent = f;
      o.selected = imgFit === f;
      fitSel.appendChild(o);
    }
    fitSel.addEventListener('change', () => {
      imgFit = fitSel.value as typeof imgFit;
      updatePreview(imgSrc);
    });
    fitField.append(fitLbl, fitSel);

    const libCheckWrap = document.createElement('label');
    libCheckWrap.className = 'media-check-row';
    const libChk = document.createElement('input');
    libChk.type = 'checkbox';
    libChk.checked = saveToLibrary;
    libChk.addEventListener('change', () => {
      saveToLibrary = libChk.checked;
    });
    const libTxt = document.createElement('span');
    libTxt.textContent = 'Save image to Project Media Library';
    libCheckWrap.append(libChk, libTxt);

    optGrid.append(altField, widthField, fitField);

    const footerRow = document.createElement('div');
    footerRow.className = 'media-footer-row';
    const insertBtn = document.createElement('button');
    insertBtn.type = 'button';
    insertBtn.className = 'tb-btn tb-btn-primary';
    insertBtn.textContent = mode === 'replace' ? 'Apply to Selected Image' : 'Insert Image onto Canvas';
    insertBtn.addEventListener('click', () => commitImageSrc(imgSrc, imgAlt));
    footerRow.append(libCheckWrap, insertBtn);

    wrap.append(urlRow, dropzone, previewBox, optGrid, footerRow);
    body.appendChild(wrap);
  }

  function renderIconsTab(): void {
    const wrap = document.createElement('div');
    wrap.className = 'media-tab-stack';

    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'media-controls-row';

    const searchIn = document.createElement('input');
    searchIn.type = 'text';
    searchIn.className = 'prop-input';
    searchIn.placeholder = `Search ${ALL_ICON_NAMES.length} built-in crisp vector icons...`;
    searchIn.value = iconSearch;

    const sizeIn = document.createElement('input');
    sizeIn.type = 'number';
    sizeIn.className = 'prop-input';
    sizeIn.style.width = '78px';
    sizeIn.min = '12';
    sizeIn.max = '128';
    sizeIn.value = String(iconSize);
    sizeIn.title = 'Icon size in pixels';
    sizeIn.addEventListener('change', () => {
      iconSize = Math.max(12, Math.min(128, Number(sizeIn.value) || 24));
    });

    const colorIn = document.createElement('input');
    colorIn.type = 'color';
    colorIn.className = 'prop-color-swatch';
    colorIn.value = iconColor;
    colorIn.title = 'Icon stroke color';
    colorIn.addEventListener('input', () => {
      iconColor = colorIn.value;
    });

    ctrlRow.append(searchIn, sizeIn, colorIn);

    const gridEl = document.createElement('div');
    gridEl.className = 'media-icon-grid';

    const fillGrid = () => {
      gridEl.replaceChildren();
      const q = iconSearch.trim().toLowerCase();
      const matches = ALL_ICON_NAMES.filter((name) => !q || name.toLowerCase().includes(q));
      for (const name of matches) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'media-icon-cell';
        cell.title = `Insert ${name} icon`;
        const svg = createIcon(name as IconName, 20);
        const lbl = document.createElement('span');
        lbl.textContent = name;
        cell.append(svg, lbl);
        cell.addEventListener('click', () => {
          const markup = serializeIconSvg(name as IconName, iconSize, iconColor);
          commitSvgMarkup(markup, `${name} Icon`, iconSize);
        });
        gridEl.appendChild(cell);
      }
      if (matches.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'ent-muted';
        empty.textContent = 'No built-in icons matched. Try Open-Source Icon Sets or Paste SVG.';
        gridEl.appendChild(empty);
      }
    };
    searchIn.addEventListener('input', () => {
      iconSearch = searchIn.value;
      fillGrid();
    });
    fillGrid();

    wrap.append(ctrlRow, gridEl);
    body.appendChild(wrap);
  }

  function renderIconifyTab(): void {
    const wrap = document.createElement('div');
    wrap.className = 'media-tab-stack';

    const hint = document.createElement('p');
    hint.className = 'ent-muted';
    hint.style.margin = '0';
    hint.textContent =
      'Insert any icon from Lucide, Tabler, Phosphor, Heroicons, or Material Design Icons using prefix:icon-name format.';

    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'media-controls-row';

    const slugIn = document.createElement('input');
    slugIn.type = 'text';
    slugIn.className = 'prop-input';
    slugIn.placeholder = 'e.g. lucide:rocket, tabler:bolt, ph:compass, mdi:home';
    slugIn.value = iconifySlug;

    const sizeIn = document.createElement('input');
    sizeIn.type = 'number';
    sizeIn.className = 'prop-input';
    sizeIn.style.width = '78px';
    sizeIn.min = '12';
    sizeIn.max = '128';
    sizeIn.value = String(iconifySize);
    sizeIn.addEventListener('change', () => {
      iconifySize = Math.max(12, Math.min(128, Number(sizeIn.value) || 28));
      refreshIconifyPreview();
    });

    const colorIn = document.createElement('input');
    colorIn.type = 'color';
    colorIn.className = 'prop-color-swatch';
    colorIn.value = iconifyColor;
    colorIn.addEventListener('input', () => {
      iconifyColor = colorIn.value;
      refreshIconifyPreview();
    });

    ctrlRow.append(slugIn, sizeIn, colorIn);

    const previewBox = document.createElement('div');
    previewBox.className = 'media-preview-box';
    previewBox.style.height = '112px';

    const refreshIconifyPreview = () => {
      previewBox.replaceChildren();
      const url = resolveIconifySlugUrl(iconifySlug, iconifyColor);
      if (!url) {
        const msg = document.createElement('span');
        msg.className = 'ent-muted';
        msg.textContent = 'Enter a valid prefix:name icon identifier';
        previewBox.appendChild(msg);
        return;
      }
      const im = document.createElement('img');
      im.src = url;
      im.alt = iconifySlug;
      im.style.width = `${iconifySize}px`;
      im.style.height = `${iconifySize}px`;
      previewBox.appendChild(im);
    };
    refreshIconifyPreview();

    slugIn.addEventListener('input', () => {
      iconifySlug = slugIn.value;
      refreshIconifyPreview();
    });

    const chips = document.createElement('div');
    chips.className = 'media-iconify-chips';
    for (const s of CURATED_ICONIFY_SLUGS) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tb-btn';
      chip.style.fontSize = '11px';
      chip.style.height = '26px';
      chip.textContent = s;
      chip.addEventListener('click', () => {
        iconifySlug = s;
        slugIn.value = s;
        refreshIconifyPreview();
      });
      chips.appendChild(chip);
    }

    const footerRow = document.createElement('div');
    footerRow.className = 'media-footer-row';
    const sp = document.createElement('span');
    sp.className = 'ent-muted';
    sp.textContent = 'Served cleanly via api.iconify.design SVG endpoint';
    const insertBtn = document.createElement('button');
    insertBtn.type = 'button';
    insertBtn.className = 'tb-btn tb-btn-primary';
    insertBtn.textContent = 'Insert Open-Source Icon';
    insertBtn.addEventListener('click', () => {
      const url = resolveIconifySlugUrl(iconifySlug, iconifyColor);
      if (!url) {
        onNotify('Enter a valid prefix:name icon slug (for example: lucide:rocket)');
        return;
      }
      imgWidth = `${iconifySize}px`;
      imgFit = 'contain';
      commitImageSrc(url, iconifySlug, iconifySlug);
    });
    footerRow.append(sp, insertBtn);

    wrap.append(hint, ctrlRow, previewBox, chips, footerRow);
    body.appendChild(wrap);
  }

  function renderCodeTab(): void {
    const wrap = document.createElement('div');
    wrap.className = 'media-tab-stack';

    const lbl = document.createElement('label');
    lbl.className = 'ent-muted';
    lbl.textContent = 'Paste raw <svg>...</svg> markup or an <img src="..."> HTML snippet (scripts and event handlers are stripped safely).';

    const ta = document.createElement('textarea');
    ta.className = 'media-code-textarea';
    ta.rows = 6;
    ta.placeholder = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>';
    ta.value = codeDraft;

    const previewBox = document.createElement('div');
    previewBox.className = 'media-preview-box';
    previewBox.style.height = '130px';

    const syncCodePreview = (raw: string) => {
      const parsed = parseMediaCodeSnippet(raw);
      previewBox.replaceChildren();
      if (!parsed) {
        const msg = document.createElement('span');
        msg.className = 'ent-muted';
        msg.textContent = 'Paste valid SVG markup or an image snippet to preview';
        previewBox.appendChild(msg);
        return;
      }
      if (parsed.kind === 'svg') {
        renderSafeSvgInto(previewBox, parsed.html);
      } else {
        const im = document.createElement('img');
        im.src = parsed.src;
        im.alt = parsed.kind === 'img' ? parsed.alt : 'Preview';
        previewBox.appendChild(im);
      }
    };
    syncCodePreview(codeDraft);

    ta.addEventListener('input', () => {
      codeDraft = ta.value;
      syncCodePreview(codeDraft);
    });

    const footerRow = document.createElement('div');
    footerRow.className = 'media-footer-row';
    const note = document.createElement('span');
    note.className = 'ent-muted';
    note.textContent = 'Renders crisply in editor canvas and exported HTML';
    const insertBtn = document.createElement('button');
    insertBtn.type = 'button';
    insertBtn.className = 'tb-btn tb-btn-primary';
    insertBtn.textContent = 'Insert Pasted Code';
    insertBtn.addEventListener('click', () => {
      const parsed = parseMediaCodeSnippet(codeDraft);
      if (!parsed) {
        onNotify('Paste valid <svg>...</svg> or <img src="..."> markup');
        return;
      }
      if (parsed.kind === 'svg') {
        commitSvgMarkup(parsed.html, 'Custom SVG');
      } else {
        commitImageSrc(parsed.src, parsed.kind === 'img' ? parsed.alt : 'Inserted Image');
      }
    });
    footerRow.append(note, insertBtn);

    wrap.append(lbl, ta, previewBox, footerRow);
    body.appendChild(wrap);
  }

  function renderLibraryTab(): void {
    const wrap = document.createElement('div');
    wrap.className = 'media-tab-stack';
    const project = store.getState().project;
    const media = project.mediaLibrary ?? [];
    const brandAssets = project.brandAssets ?? [];

    if (media.length === 0 && brandAssets.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'ent-muted';
      empty.textContent = 'No project images or Brand Studio assets yet. Insert an image or design a logo in Brand Studio to reuse it here.';
      wrap.appendChild(empty);
      body.appendChild(wrap);
      return;
    }

    if (brandAssets.length > 0) {
      const bTitle = document.createElement('strong');
      bTitle.textContent = `Brand Studio Vector Assets (${brandAssets.length})`;
      const bGrid = document.createElement('div');
      bGrid.className = 'media-icon-grid';
      for (const a of brandAssets) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'media-lib-card';
        const prev = document.createElement('div');
        prev.className = 'media-lib-thumb';
        renderSafeSvgInto(prev, a.svg);
        const nm = document.createElement('span');
        nm.textContent = a.name;
        card.append(prev, nm);
        card.addEventListener('click', () => commitSvgMarkup(a.svg, a.name));
        bGrid.appendChild(card);
      }
      wrap.append(bTitle, bGrid);
    }

    if (media.length > 0) {
      const mTitle = document.createElement('strong');
      mTitle.textContent = `Media Library (${media.length})`;
      const mGrid = document.createElement('div');
      mGrid.className = 'media-icon-grid';
      for (const m of media) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'media-lib-card';
        const im = document.createElement('img');
        im.src = sanitizeImageSrc(m.src) ?? '';
        im.alt = m.alt || m.name;
        im.className = 'media-lib-img';
        const nm = document.createElement('span');
        nm.textContent = m.name;
        card.append(im, nm);
        card.addEventListener('click', () => commitImageSrc(m.src, m.alt || m.name, m.name));
        mGrid.appendChild(card);
      }
      wrap.append(mTitle, mGrid);
    }

    body.appendChild(wrap);
  }

  function render(): void {
    if (backdrop.hidden) return;
    renderTabs();
    body.replaceChildren();
    if (activeTab === 'image') renderImageTab();
    else if (activeTab === 'icons') renderIconsTab();
    else if (activeTab === 'iconify') renderIconifyTab();
    else if (activeTab === 'code') renderCodeTab();
    else renderLibraryTab();
  }

  function open(opts?: MediaIconOpenOptions): void {
    targetNodeId = opts?.targetNodeId;
    mode = opts?.mode ?? 'insert';
    activeTab = opts?.initialTab ?? 'image';

    if (mode === 'replace' && targetNodeId) {
      const node = findNode(store.getActivePage().root, targetNodeId);
      if (node?.tag === 'img') {
        imgSrc = node.attrs.src ?? '';
        imgAlt = node.attrs.alt ?? '';
      }
    }

    backdrop.hidden = false;
    render();
  }

  function close(): void {
    backdrop.hidden = true;
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  window.addEventListener('keydown', (e) => {
    if (!backdrop.hidden && e.key === 'Escape') {
      close();
    }
  });

  return { element: backdrop, open, close };
}
