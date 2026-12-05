import { createBlockNode } from '../core/blocks';
import { extractPrimaryFontName, sanitizeFontFamilyName } from '../core/fonts';
import { ANIMATION_PRESETS } from '../core/htmlCodec';
import { detectEdition } from '../core/io';
import { parseVideoEmbedUrl, readFileAsDataUrl } from '../core/mediaTools';
import type { KaalonStore } from '../core/state';
import type {
  CanvasNode,
  DeviceFormKind,
  DeviceOsKind,
  NodeBindingSource,
  NodeBindingTarget,
  NodeBindingTrigger,
  SharedRegionRole,
  ViewportMode,
} from '../core/types';
import { createFontPicker } from './fontPicker';
import { getFrameScale } from './freeRoam';
import { createIcon, type IconName } from './icons';
import type { MediaIconOpenOptions } from './mediaIconModal';

function collectAnchorIds(node: CanvasNode, out: string[]): void {
  if (node.attrs.id) out.push(node.attrs.id);
  for (const child of node.children) collectAnchorIds(child, out);
}

let fieldUid = 0;

function nextFieldId(prefix: string): string {
  fieldUid += 1;
  return `kaalon-${prefix}-${fieldUid}`;
}

function buildFieldLabel(id: string | undefined, labelText: string, icon?: IconName): HTMLLabelElement {
  const label = document.createElement('label');
  if (id) label.htmlFor = id;
  label.className = 'prop-field-label';
  if (icon) label.appendChild(createIcon(icon, 11));
  const txt = document.createElement('span');
  txt.textContent = labelText;
  label.appendChild(txt);
  return label;
}

function createField(
  labelText: string,
  value: string,
  placeholder: string,
  onCommit: (val: string) => void,
  multiline = false,
  icon?: IconName
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'prop-field';
  const id = nextFieldId('fld');
  const label = buildFieldLabel(id, labelText, icon);

  if (multiline) {
    const area = document.createElement('textarea');
    area.id = id;
    area.name = id;
    area.rows = 2;
    area.className = 'prop-textarea';
    area.dataset.fieldKey = labelText;
    area.value = value;
    area.placeholder = placeholder;
    area.addEventListener('change', () => onCommit(area.value));
    wrap.append(label, area);
  } else {
    const input = document.createElement('input');
    input.id = id;
    input.name = id;
    input.type = 'text';
    input.className = 'prop-input';
    input.dataset.fieldKey = labelText;
    input.value = value;
    input.placeholder = placeholder;
    input.addEventListener('change', () => onCommit(input.value));
    wrap.append(label, input);
  }
  return wrap;
}

function createColorField(
  labelText: string,
  value: string,
  placeholder: string,
  onCommit: (val: string) => void,
  icon: IconName = 'pen-tool'
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'prop-field';
  const id = nextFieldId('clr');
  const label = buildFieldLabel(id, labelText, icon);

  const row = document.createElement('div');
  row.className = 'color-input-row';

  const swatch = document.createElement('input');
  swatch.type = 'color';
  swatch.ariaLabel = `${labelText} color picker`;
  swatch.className = 'color-swatch';
  swatch.value = /^#[0-9a-fA-F]{6}$/.test(value)
    ? value
    : /^#[0-9a-fA-F]{6}$/.test(placeholder)
      ? placeholder
      : '#14161d';

  const text = document.createElement('input');
  text.id = id;
  text.name = id;
  text.type = 'text';
  text.className = 'prop-input';
  text.value = value;
  text.placeholder = placeholder;

  swatch.addEventListener('input', () => {
    text.value = swatch.value;
    onCommit(swatch.value);
  });
  text.addEventListener('change', () => onCommit(text.value));

  row.append(swatch, text);
  wrap.append(label, row);
  return wrap;
}

function createSelectField(
  labelText: string,
  value: string,
  options: string[],
  onCommit: (val: string) => void,
  icon?: IconName
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'prop-field';
  const id = nextFieldId('sel');
  const label = buildFieldLabel(id, labelText, icon);
  const select = document.createElement('select');
  select.id = id;
  select.name = id;
  select.className = 'prop-select';
  for (const opt of options) {
    const o = document.createElement('option');
    o.value = opt;
    o.textContent = opt || '(inherit)';
    if (opt === value) o.selected = true;
    select.appendChild(o);
  }
  select.addEventListener('change', () => onCommit(select.value));
  wrap.append(label, select);
  return wrap;
}

function createIconToggleGroup(
  labelText: string,
  value: string,
  items: { value: string; icon?: IconName; text?: string; title: string }[],
  onCommit: (val: string) => void
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'prop-field';
  const label = document.createElement('label');
  label.textContent = labelText;

  const group = document.createElement('div');
  group.className = 'icon-toggle-group';
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-toggle-btn' + (value === item.value ? ' active' : '');
    btn.title = item.title;
    if (item.icon) btn.appendChild(createIcon(item.icon, 13));
    if (item.text) {
      const s = document.createElement('span');
      s.textContent = item.text;
      btn.appendChild(s);
    }
    btn.addEventListener('click', () => {
      onCommit(value === item.value ? '' : item.value);
    });
    group.appendChild(btn);
  }

  wrap.append(label, group);
  return wrap;
}

function createCollapsibleSection(
  title: string,
  icon: IconName,
  defaultOpen: boolean,
  onToggle?: (open: boolean) => void
): { root: HTMLElement; content: HTMLElement } {
  const details = document.createElement('details');
  details.className = 'inspector-section';
  details.open = defaultOpen;

  const summary = document.createElement('summary');
  summary.className = 'inspector-section-head';
  summary.appendChild(createIcon(icon, 14));
  const span = document.createElement('span');
  span.textContent = title;
  summary.appendChild(span);

  const content = document.createElement('div');
  content.className = 'inspector-section-body';

  details.addEventListener('toggle', () => onToggle?.(details.open));
  details.append(summary, content);
  return { root: details, content };
}

export function createInspector(
  store: KaalonStore,
  onNotify?: (msg: string) => void,
  onOpenMediaIconModal?: (opts?: MediaIconOpenOptions) => void
): HTMLElement {
  const aside = document.createElement('aside');
  aside.className = 'right-panel';

  const header = document.createElement('div');
  header.className = 'inspector-header';
  const title = document.createElement('span');
  title.className = 'inspector-header-title';
  title.textContent = 'Inspector';
  const vpBadge = document.createElement('span');
  vpBadge.className = 'vp-badge';
  const headerActions = document.createElement('div');
  headerActions.className = 'drawer-header-actions';
  const reDockBtn = document.createElement('button');
  reDockBtn.type = 'button';
  reDockBtn.className = 'drawer-header-btn drawer-redock-btn';
  reDockBtn.title = 'Snap Inspector back to edge';
  reDockBtn.ariaLabel = 'Snap Inspector back to edge';
  reDockBtn.hidden = true;
  reDockBtn.appendChild(createIcon('dock', 13));
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'drawer-header-btn';
  closeBtn.title = 'Hide Inspector';
  closeBtn.ariaLabel = 'Hide Inspector';
  closeBtn.appendChild(createIcon('close', 13));
  closeBtn.addEventListener('click', () => store.toggleInspector(false));
  headerActions.append(reDockBtn, closeBtn);
  header.append(title, vpBadge, headerActions);

  const body = document.createElement('div');
  body.className = 'panel-body';
  aside.append(header, body);

  const SECTIONS_STORAGE_KEY = 'kaalon.inspector.sections.v1';
  const defaultSections: Record<string, boolean> = {
    element: true,
    group: true,
    mobileMenu: true,
    shared: true,
    props: false,
    layout: true,
    spacing: false,
    typography: false,
    surface: false,
    motion: false,
    visibility: false,
    code: false,
    endpoint: false,
  };
  let savedSections: Record<string, boolean> = {};
  try {
    const raw = sessionStorage.getItem(SECTIONS_STORAGE_KEY);
    if (raw) savedSections = JSON.parse(raw) as Record<string, boolean>;
  } catch {
    // Ignore storage errors
  }
  const openSections: Record<string, boolean> = { ...defaultSections, ...savedSections };
  const setSectionOpen = (key: string, open: boolean) => {
    openSections[key] = open;
    try {
      sessionStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(openSections));
    } catch {
      // Ignore storage errors
    }
  };

  let lastSelectedNodeId: string | null = null;
  let lastFocusedFieldKey: string | null = null;

  body.addEventListener('focusin', (e) => {
    const fk = (e.target as HTMLElement | null)?.dataset?.fieldKey;
    if (fk) lastFocusedFieldKey = fk;
  });
  body.addEventListener('focusout', (e) => {
    const next = e.relatedTarget as Node | null;
    if (!next || !body.contains(next)) {
      lastFocusedFieldKey = null;
    }
  });

  const renderMultiSelectInspector = (selectedNodes: CanvasNode[], vp: ViewportMode) => {
    const ids = selectedNodes.map((n) => n.id);
    const multiSec = createCollapsibleSection(`Multi-Selection (${selectedNodes.length})`, 'layers', true);

    const pills = document.createElement('div');
    pills.className = 'prop-pills-row';
    for (const n of selectedNodes.slice(0, 8)) {
      const chip = document.createElement('span');
      chip.className = 'vp-badge';
      chip.textContent = n.label || n.tag;
      pills.appendChild(chip);
    }
    if (selectedNodes.length > 8) {
      const more = document.createElement('span');
      more.className = 'vp-badge';
      more.textContent = `+${selectedNodes.length - 8} more`;
      pills.appendChild(more);
    }

    const actionGrid = document.createElement('div');
    actionGrid.className = 'prop-actions-grid';

    const groupBtn = document.createElement('button');
    groupBtn.type = 'button';
    groupBtn.className = 'tb-btn tb-btn-primary';
    groupBtn.textContent = 'Group (Ctrl+G)';
    groupBtn.addEventListener('click', () => {
      const gid = store.groupSelectedNodes();
      if (gid) onNotify?.(`Grouped ${selectedNodes.length} elements`);
    });

    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'tb-btn';
    dupBtn.textContent = 'Duplicate All';
    dupBtn.addEventListener('click', () => {
      store.duplicateNodesBatch(ids);
      onNotify?.(`Duplicated ${selectedNodes.length} elements`);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'tb-btn';
    delBtn.textContent = 'Delete All';
    delBtn.addEventListener('click', () => {
      store.removeNodesBatch(ids);
      onNotify?.(`Deleted ${selectedNodes.length} elements`);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'tb-btn';
    clearBtn.textContent = 'Clear Selection';
    clearBtn.addEventListener('click', () => store.selectNode(null));

    actionGrid.append(groupBtn, dupBtn, delBtn, clearBtn);
    multiSec.content.append(pills, actionGrid);
    body.appendChild(multiSec.root);

    const sharedTypo = createCollapsibleSection('Shared Typography', 'typography', openSections.typography, (o) =>
      setSectionOpen('typography', o)
    );
    const fontWrap = document.createElement('div');
    fontWrap.className = 'prop-field';
    fontWrap.appendChild(buildFieldLabel(undefined, 'Batch Font Family', 'typography'));
    fontWrap.appendChild(
      createFontPicker({
        value: '',
        placeholder: 'Apply font to all selected...',
        allowInherit: true,
        ariaLabel: 'Batch Font Family',
        onChange: (fam, cssVal) => {
          store.updateNodesStyleBatch(ids, vp, 'font-family', fam ? cssVal : '');
          onNotify?.(fam ? `Applied ${fam} to ${ids.length} elements` : 'Reset font on selected');
        },
      })
    );
    const typoGrid = document.createElement('div');
    typoGrid.className = 'prop-grid';
    typoGrid.append(
      createField('Font Size', '', '16px', (v) => store.updateNodesStyleBatch(ids, vp, 'font-size', v)),
      createField('Weight', '', '500', (v) => store.updateNodesStyleBatch(ids, vp, 'font-weight', v))
    );
    sharedTypo.content.append(
      fontWrap,
      typoGrid,
      createIconToggleGroup(
        'Align All',
        '',
        [
          { value: 'left', icon: 'align-left', title: 'Align Left' },
          { value: 'center', icon: 'align-center', title: 'Align Center' },
          { value: 'right', icon: 'align-right', title: 'Align Right' },
        ],
        (v) => store.updateNodesStyleBatch(ids, vp, 'text-align', v)
      ),
      createColorField('Text Color', '', '#f8fafc', (v) => store.updateNodesStyleBatch(ids, vp, 'color', v))
    );
    body.appendChild(sharedTypo.root);

    const sharedSurf = createCollapsibleSection('Shared Spacing & Surface', 'surface', openSections.surface, (o) =>
      setSectionOpen('surface', o)
    );
    const surfGrid = document.createElement('div');
    surfGrid.className = 'prop-grid';
    surfGrid.append(
      createField('Padding', '', '16px', (v) => store.updateNodesStyleBatch(ids, vp, 'padding', v)),
      createField('Margin', '', '0px', (v) => store.updateNodesStyleBatch(ids, vp, 'margin', v)),
      createField('Radius', '', '8px', (v) => store.updateNodesStyleBatch(ids, vp, 'border-radius', v)),
      createField('Opacity', '', '1', (v) => store.updateNodesStyleBatch(ids, vp, 'opacity', v))
    );
    sharedSurf.content.append(
      surfGrid,
      createColorField('Background', '', '#12151d', (v) => store.updateNodesStyleBatch(ids, vp, 'background', v)),
      createField('Border', '', '1px solid #202431', (v) => store.updateNodesStyleBatch(ids, vp, 'border', v))
    );
    body.appendChild(sharedSurf.root);
  };

  const render = () => {
    const st = store.getState();
    vpBadge.textContent = st.viewportMode;
    const selectedNodes = store.getSelectedNodes();
    if (selectedNodes.length > 1) {
      lastSelectedNodeId = null;
      lastFocusedFieldKey = null;
      body.replaceChildren();
      renderMultiSelectInspector(selectedNodes, st.viewportMode);
      return;
    }

    const node = store.getSelectedNode();
    const sameNode = Boolean(node && node.id === lastSelectedNodeId);
    const prevScroll = sameNode ? body.scrollTop : 0;
    const focusKeyToRestore = sameNode ? lastFocusedFieldKey : null;
    if (!sameNode) lastFocusedFieldKey = null;
    lastSelectedNodeId = node?.id ?? null;
    body.replaceChildren();

    if (!node) {
      const empty = document.createElement('div');
      empty.className = 'inspector-empty';
      empty.textContent =
        'Select an element on the canvas or Shift+Click multiple elements to edit and group. Your open Inspector sections stay ready.';
      body.appendChild(empty);

      const themeSec = document.createElement('div');
      themeSec.className = 'inspector-empty-theme-card';
      const themeHead = document.createElement('div');
      themeHead.className = 'section-label';
      themeHead.textContent = 'Site & Studio Appearance';
      themeSec.appendChild(themeHead);

      themeSec.appendChild(
        createField(
          'Website Name',
          st.project.manifest.name || '',
          'Untitled Site',
          (v) => {
            store.setProjectName(v);
            onNotify?.(`Website renamed to "${v.trim() || 'Untitled Site'}"`);
          }
        )
      );

      themeSec.appendChild(
        createSelectField(
          'Website Theme Mode',
          st.project.colorTheme?.defaultSiteTheme ?? 'dark',
          ['dark', 'light', 'auto'],
          (v) => {
            const nextMode = v === 'light' || v === 'auto' ? v : 'dark';
            store.setSiteThemeMode(nextMode);
            onNotify?.(`Website theme set to ${nextMode}`);
          }
        )
      );

      themeSec.appendChild(
        createSelectField(
          'Studio UI Theme',
          st.theme,
          ['obsidian', 'light'],
          (v) => {
            store.setTheme(v === 'light' ? 'light' : 'obsidian');
          }
        )
      );

      const addToggleBtn = document.createElement('button');
      addToggleBtn.type = 'button';
      addToggleBtn.className = 'tb-btn inspector-theme-add-btn';
      addToggleBtn.append(createIcon('contrast', 13));
      const addToggleLbl = document.createElement('span');
      addToggleLbl.textContent = 'Add Theme Toggle Button';
      addToggleBtn.appendChild(addToggleLbl);
      addToggleBtn.addEventListener('click', () => {
        const created = createBlockNode('theme-toggle');
        if (!created) return;
        const page = store.getActivePage();
        store.insertFreeRoamNode(created, page.root.id, 48, 48, 170);
        onNotify?.('Inserted Theme Toggle button');
      });
      themeSec.appendChild(addToggleBtn);
      body.appendChild(themeSec);
      return;
    }

    const vp = st.viewportMode;
    const styles = node.styles[vp] ?? {};

    // 0. Dedicated Group Container Inspector
    if (node.attrs['data-kaalon-group'] === 'true') {
      const grpSec = createCollapsibleSection(
        `Group Properties (${node.children.length})`,
        'layers',
        openSections.group,
        (o) => setSectionOpen('group', o)
      );
      const curLayout = node.attrs['data-kaalon-group-layout'] ?? 'column';
      const layoutSel = createSelectField(
        'Group Layout',
        curLayout,
        ['column', 'row', 'grid-2', 'grid-3'],
        (val) => {
          store.updateNodeAttr(node.id, 'data-kaalon-group-layout', val);
          if (val === 'grid-2' || val === 'grid-3') {
            store.updateNodeStyle(node.id, vp, 'display', 'grid');
            store.updateNodeStyle(
              node.id,
              vp,
              'grid-template-columns',
              val === 'grid-2' ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))'
            );
          } else {
            store.updateNodeStyle(node.id, vp, 'display', 'flex');
            store.updateNodeStyle(node.id, vp, 'flex-direction', val === 'row' ? 'row' : 'column');
            store.updateNodeStyle(node.id, vp, 'grid-template-columns', '');
          }
        },
        'layout'
      );
      const grpGrid = document.createElement('div');
      grpGrid.className = 'prop-grid';
      grpGrid.append(
        createField('Gap', styles.gap ?? '', '12px', (v) => store.updateNodeStyle(node.id, vp, 'gap', v)),
        createSelectField('Wrap', styles['flex-wrap'] ?? '', ['', 'nowrap', 'wrap'], (v) =>
          store.updateNodeStyle(node.id, vp, 'flex-wrap', v)
        ),
        createSelectField(
          'Align',
          styles['align-items'] ?? '',
          ['', 'stretch', 'flex-start', 'center', 'flex-end'],
          (v) => store.updateNodeStyle(node.id, vp, 'align-items', v)
        ),
        createSelectField(
          'Justify',
          styles['justify-content'] ?? '',
          ['', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around'],
          (v) => store.updateNodeStyle(node.id, vp, 'justify-content', v)
        )
      );
      const ungroupBtn = document.createElement('button');
      ungroupBtn.type = 'button';
      ungroupBtn.className = 'tb-btn';
      ungroupBtn.textContent = 'Ungroup Elements (Ctrl+Shift+G)';
      ungroupBtn.addEventListener('click', () => {
        if (store.ungroupNode(node.id)) onNotify?.('Ungrouped elements');
      });
      grpSec.content.append(layoutSel, grpGrid, ungroupBtn);
      body.appendChild(grpSec.root);
    }

    // 1. Element & Content
    const elSec = createCollapsibleSection(`Element (${node.tag})`, 'blocks', openSections.element, (o) => {
      setSectionOpen('element', o);
    });
    if (node.children.length === 0 && !node.customCode && node.text !== undefined) {
      const useMultiline =
        node.text.length > 28 ||
        node.tag === 'p' ||
        node.tag === 'h1' ||
        node.tag === 'h2' ||
        node.tag === 'blockquote';
      elSec.content.appendChild(
        createField(
          'Text',
          node.text,
          'Element text',
          (v) => store.updateNodeText(node.id, v),
          useMultiline
        )
      );
    }
    elSec.content.appendChild(
      createField('Class', node.attrs.class ?? '', 'e.g. hero-card', (v) =>
        store.updateNodeAttr(node.id, 'class', v)
      )
    );
    elSec.content.appendChild(
      createField('Anchor ID (#id)', node.attrs.id ?? '', 'e.g. pricing', (v) =>
        store.updateNodeAttr(node.id, 'id', v.replace(/^#/, '').trim())
      )
    );
    if (node.tag === 'a' || node.tag === 'button') {
      const linkTargets: string[] = [''];
      for (const p of st.project.pages) linkTargets.push(p.filename);
      const anchors: string[] = [];
      for (const p of st.project.pages) collectAnchorIds(p.root, anchors);
      for (const aid of anchors) linkTargets.push(`#${aid}`);

      elSec.content.appendChild(
        createSelectField('Page / Anchor Picker', node.attrs.href ?? '', linkTargets, (v) =>
          store.updateNodeAttr(node.id, 'href', v)
        )
      );
      if (node.tag === 'a') {
        elSec.content.appendChild(
          createField('Href URL', node.attrs.href ?? '', 'https://... or page.html', (v) =>
            store.updateNodeAttr(node.id, 'href', v)
          )
        );
      }
    }
    if (node.tag === 'img' || node.tag === 'video' || node.tag === 'audio' || node.tag === 'iframe') {
      elSec.content.appendChild(
        createField('Media / Video URL', node.attrs.src ?? '', 'https://youtube.com/... or .mp4', (v) => {
          if (node.tag === 'video' || node.tag === 'iframe') {
            const parsed = parseVideoEmbedUrl(v);
            store.updateNodeAttr(node.id, 'src', parsed ? parsed.src : v);
          } else {
            store.updateNodeAttr(node.id, 'src', v);
          }
        })
      );
    }
    if (node.tag === 'img') {
      const upWrap = document.createElement('div');
      upWrap.className = 'prop-field';
      const upInput = document.createElement('input');
      upInput.type = 'file';
      upInput.accept = 'image/*,.svg';
      upInput.hidden = true;
      upInput.addEventListener('change', async () => {
        const f = upInput.files?.[0];
        upInput.value = '';
        if (!f) return;
        const url = await readFileAsDataUrl(f);
        store.updateNodeAttr(node.id, 'src', url);
      });
      const imgBtnRow = document.createElement('div');
      imgBtnRow.className = 'prop-actions-grid';
      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'tb-btn';
      upBtn.textContent = 'Upload File...';
      upBtn.addEventListener('click', () => upInput.click());

      const studioImgBtn = document.createElement('button');
      studioImgBtn.type = 'button';
      studioImgBtn.className = 'tb-btn';
      studioImgBtn.textContent = 'Paste / Icon Studio';
      studioImgBtn.addEventListener('click', () => {
        onOpenMediaIconModal?.({ targetNodeId: node.id, mode: 'replace', initialTab: 'image' });
      });
      imgBtnRow.append(upBtn, studioImgBtn);
      upWrap.append(upInput, imgBtnRow);
      elSec.content.appendChild(upWrap);

      elSec.content.appendChild(
        createSelectField(
          'Object Fit',
          styles['object-fit'] ?? '',
          ['', 'cover', 'contain', 'fill', 'scale-down', 'none'],
          (v) => store.updateNodeStyle(node.id, vp, 'object-fit', v),
          'image'
        )
      );

      elSec.content.appendChild(
        createField('Alt Text', node.attrs.alt ?? '', 'Describe image', (v) =>
          store.updateNodeAttr(node.id, 'alt', v)
        )
      );
    }
    if (node.tag === 'input' || node.tag === 'textarea') {
      elSec.content.appendChild(
        createField('Placeholder', node.attrs.placeholder ?? '', 'Placeholder', (v) =>
          store.updateNodeAttr(node.id, 'placeholder', v)
        )
      );
    }
    if (node.tag !== 'body' || node.children.length >= 0) {
      const quickMediaRow = document.createElement('div');
      quickMediaRow.className = 'prop-actions-grid';

      const insertMediaBtn = document.createElement('button');
      insertMediaBtn.type = 'button';
      insertMediaBtn.className = 'tb-btn';
      insertMediaBtn.textContent = '+ Insert Icon / Image';
      insertMediaBtn.addEventListener('click', () => {
        onOpenMediaIconModal?.({ targetNodeId: node.id, mode: 'insert', initialTab: 'icons' });
      });
      quickMediaRow.appendChild(insertMediaBtn);

      if (node.tag !== 'body') {
        const saveCmpBtn = document.createElement('button');
        saveCmpBtn.type = 'button';
        saveCmpBtn.className = 'tb-btn';
        saveCmpBtn.textContent = 'Save Component';
        saveCmpBtn.addEventListener('click', () => {
          const cmp = store.saveReusableComponent(node.label || node.tag, 'Custom', '', node);
          onNotify?.(`Saved reusable component "${cmp.name}"`);
        });
        quickMediaRow.appendChild(saveCmpBtn);
      }

      elSec.content.appendChild(quickMediaRow);
    }
    body.appendChild(elSec.root);

    // 1b. Mobile Header Menu Customizer (Headers & Nav bars)
    if (node.tag === 'header' || node.tag === 'nav') {
      const mobSec = createCollapsibleSection(
        'Mobile Header Menu',
        'mobile',
        openSections.mobileMenu,
        (o) => setSectionOpen('mobileMenu', o)
      );
      const mobMode = node.attrs['data-kaalon-mobile-menu'] ?? 'off';
      mobSec.content.appendChild(
        createSelectField(
          'Mobile Menu Style',
          mobMode,
          ['off', 'dropdown', 'drawer-left', 'drawer-right', 'drawer-top', 'drawer-bottom', 'fullscreen'],
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-menu', v === 'off' ? '' : v),
          'mobile'
        )
      );
      const mobGrid = document.createElement('div');
      mobGrid.className = 'prop-grid';
      mobGrid.append(
        createSelectField(
          'Collapse Breakpoint (px)',
          node.attrs['data-kaalon-mobile-bp'] ?? '768',
          ['640', '768', '900', '1024'],
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-bp', v)
        ),
        createSelectField(
          'Button Icon Style',
          node.attrs['data-kaalon-mobile-icon'] ?? 'hamburger',
          ['hamburger', 'two-line', 'dots', 'text'],
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-icon', v)
        ),
        createField('Button Label', node.attrs['data-kaalon-mobile-label'] ?? 'Menu', 'Menu', (v) =>
          store.updateNodeAttr(node.id, 'data-kaalon-mobile-label', v)
        ),
        createSelectField(
          'Backdrop Style',
          node.attrs['data-kaalon-mobile-backdrop'] ?? 'dim',
          ['dim', 'blur', 'none'],
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-backdrop', v)
        )
      );
      mobSec.content.append(
        mobGrid,
        createColorField(
          'Menu Surface Color',
          node.attrs['data-kaalon-mobile-bg'] ?? '',
          '#0a0b0f',
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-bg', v)
        ),
        createColorField(
          'Menu Text Color',
          node.attrs['data-kaalon-mobile-ink'] ?? '',
          '#f8fafc',
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-mobile-ink', v)
        )
      );
      const autoCloseLbl = document.createElement('label');
      autoCloseLbl.className = 'prop-checkbox-row';
      const autoChk = document.createElement('input');
      autoChk.type = 'checkbox';
      autoChk.checked = node.attrs['data-kaalon-mobile-autoclose'] !== 'false';
      autoChk.addEventListener('change', () => {
        store.updateNodeAttr(node.id, 'data-kaalon-mobile-autoclose', autoChk.checked ? 'true' : 'false');
      });
      autoCloseLbl.append(autoChk, document.createTextNode('Close menu automatically when link is clicked'));
      mobSec.content.appendChild(autoCloseLbl);
      body.appendChild(mobSec.root);
    }

    // 1c. Button, Scroll & Custom Attributes
    const propsSec = createCollapsibleSection(
      'Button & Custom Properties',
      'toggle-switch',
      openSections.props,
      (o) => {
        setSectionOpen('props', o);
      }
    );
    if (node.tag === 'button' || node.tag === 'a') {
      const btnGrid = document.createElement('div');
      btnGrid.className = 'prop-grid';
      btnGrid.append(
        createSelectField(
          'Button Variant',
          node.attrs['data-kaalon-btn-variant'] ?? '',
          ['', 'solid', 'outline', 'ghost', 'pill'],
          (v) => store.updateNodeAttr(node.id, 'data-kaalon-btn-variant', v)
        ),
        createSelectField(
          node.tag === 'button' ? 'Button Type' : 'Link Target',
          node.tag === 'button' ? node.attrs.type ?? 'button' : node.attrs.target ?? '',
          node.tag === 'button' ? ['button', 'submit', 'reset'] : ['', '_blank', '_self'],
          (v) => {
            if (node.tag === 'button') {
              store.updateNodeAttr(node.id, 'type', v);
            } else {
              store.updateNodeAttr(node.id, 'target', v);
              store.updateNodeAttr(node.id, 'rel', v === '_blank' ? 'noopener noreferrer' : '');
            }
          }
        )
      );
      propsSec.content.appendChild(btnGrid);
      propsSec.content.appendChild(
        createSelectField(
          'Disabled State',
          node.attrs.disabled !== undefined ? 'disabled' : '',
          ['', 'disabled'],
          (v) => store.updateNodeAttr(node.id, 'disabled', v ? 'true' : '')
        )
      );

      const themeToggleRow = document.createElement('label');
      themeToggleRow.className = 'logic-adv-switch-row';
      const themeToggleLbl = document.createElement('span');
      themeToggleLbl.textContent = 'Acts as Website Theme Switch';
      const themeToggleSw = document.createElement('input');
      themeToggleSw.type = 'checkbox';
      themeToggleSw.className = 'k-switch';
      themeToggleSw.checked = node.attrs['data-kaalon-theme-toggle'] === 'true';
      themeToggleSw.addEventListener('change', () =>
        store.updateNodeAttr(node.id, 'data-kaalon-theme-toggle', themeToggleSw.checked ? 'true' : '')
      );
      themeToggleRow.append(themeToggleLbl, themeToggleSw);
      propsSec.content.appendChild(themeToggleRow);
    }

    propsSec.content.appendChild(
      createField('ARIA Label', node.attrs['aria-label'] ?? '', 'Accessible label', (v) =>
        store.updateNodeAttr(node.id, 'aria-label', v)
      )
    );

    const scrollGrid = document.createElement('div');
    scrollGrid.className = 'prop-grid';
    scrollGrid.append(
      createSelectField(
        'Overflow Y',
        styles['overflow-y'] ?? '',
        ['', 'auto', 'scroll', 'hidden', 'visible'],
        (v) => store.updateNodeStyle(node.id, vp, 'overflow-y', v)
      ),
      createSelectField(
        'Scroll Snap Align',
        styles['scroll-snap-align'] ?? '',
        ['', 'start', 'center', 'end'],
        (v) => store.updateNodeStyle(node.id, vp, 'scroll-snap-align', v)
      ),
      createSelectField(
        'Custom Scrollbar',
        node.attrs['data-kaalon-scrollbar'] ?? '',
        ['', 'minimal', 'hidden'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-scrollbar', v)
      ),
      createSelectField(
        'Scroll Progress Hook',
        node.attrs['data-kaalon-scroll-progress'] ?? '',
        ['', 'true'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-scroll-progress', v)
      )
    );
    propsSec.content.appendChild(scrollGrid);

    const attrHead = document.createElement('div');
    attrHead.className = 'section-label';
    attrHead.textContent = 'Custom HTML Attributes';
    propsSec.content.appendChild(attrHead);

    const customAttrList = document.createElement('div');
    customAttrList.className = 'deps-items-list';
    const reservedAttrs = new Set([
      'class',
      'id',
      'href',
      'src',
      'alt',
      'placeholder',
      'type',
      'target',
      'rel',
      'disabled',
      'aria-label',
      'data-kaalon-btn-variant',
      'data-kaalon-scrollbar',
      'data-kaalon-scroll-progress',
      'data-kaalon-3d',
      'data-kaalon-hover',
      'data-kaalon-tooltip',
      'data-kaalon-hidden',
      'data-kaalon-locked',
      'data-kaalon-free',
      'data-kaalon-free-auto-w',
      'data-kaalon-dock',
      'data-kaalon-axis-lock',
      'data-kaalon-clamp-bounds',
      'data-kaalon-keep-aspect',
      'data-kaalon-responsive',
    ]);
    for (const [k, v] of Object.entries(node.attrs)) {
      if (reservedAttrs.has(k)) continue;
      const row = document.createElement('div');
      row.className = 'file-row';
      const txt = document.createElement('span');
      txt.className = 'layer-name';
      txt.textContent = `${k}="${v}"`;
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'file-del-btn';
      rmBtn.title = 'Remove attribute';
      rmBtn.ariaLabel = 'Remove attribute';
      rmBtn.appendChild(createIcon('close', 12));
      rmBtn.addEventListener('click', () => store.updateNodeAttr(node.id, k, ''));
      row.append(txt, rmBtn);
      customAttrList.appendChild(row);
    }

    const addAttrRow = document.createElement('div');
    addAttrRow.className = 'inline-add-row';
    const kIn = document.createElement('input');
    kIn.type = 'text';
    kIn.className = 'mini-input';
    kIn.placeholder = 'data-role';
    const vIn = document.createElement('input');
    vIn.type = 'text';
    vIn.className = 'mini-input';
    vIn.placeholder = 'value';
    const addAttrBtn = document.createElement('button');
    addAttrBtn.type = 'button';
    addAttrBtn.className = 'tb-btn';
    addAttrBtn.textContent = 'Add';
    addAttrBtn.addEventListener('click', () => {
      const cleanK = kIn.value.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cleanK || cleanK.toLowerCase().startsWith('on')) return;
      store.updateNodeAttr(node.id, cleanK, vIn.value.trim() || 'true');
      kIn.value = '';
      vIn.value = '';
    });
    addAttrRow.append(kIn, vIn, addAttrBtn);
    propsSec.content.append(customAttrList, addAttrRow);
    body.appendChild(propsSec.root);

    // 2. Position, Docking & Responsive
    const layoutSec = createCollapsibleSection('Position, Docking & Responsive', 'layout', openSections.layout, (o) => {
      setSectionOpen('layout', o);
    });

    const measureNodeRelBox = (): {
      left: number;
      right: number;
      top: number;
      bottom: number;
      w: number;
      h: number;
      parentW: number;
      parentH: number;
    } | null => {
      const frameEl = document.querySelector<HTMLElement>('.canvas-frame');
      const liveEl = frameEl?.querySelector<HTMLElement>(`[data-kaalon-id="${CSS.escape(node.id)}"]`);
      if (!frameEl || !liveEl) return null;
      const scale = getFrameScale(frameEl);
      const elR = liveEl.getBoundingClientRect();
      const parentEl = liveEl.parentElement ?? frameEl;
      const pR = parentEl.getBoundingClientRect();
      const left = Math.round((elR.left - pR.left) / scale);
      const top = Math.round((elR.top - pR.top) / scale);
      const w = Math.max(1, Math.round(elR.width / scale));
      const h = Math.max(1, Math.round(elR.height / scale));
      const parentW = Math.max(1, Math.round(pR.width / scale));
      const parentH = Math.max(1, Math.round(pR.height / scale));
      return {
        left,
        right: Math.round((pR.right - elR.right) / scale),
        top,
        bottom: Math.round((pR.bottom - elR.bottom) / scale),
        w,
        h,
        parentW,
        parentH,
      };
    };

    const dockHead = document.createElement('div');
    dockHead.className = 'section-label';
    dockHead.textContent = '3×3 Anchor Pin & Coordinates';

    const dockRow = document.createElement('div');
    dockRow.className = 'dock-panel-row';

    const dockMatrix = document.createElement('div');
    dockMatrix.className = 'dock-matrix';
    const currentDock = node.attrs['data-kaalon-dock'] ?? 'tl';
    const DOCK_PINS: { id: string; hAlign: 'l' | 'c' | 'r'; vAlign: 't' | 'm' | 'b'; title: string }[] = [
      { id: 'tl', hAlign: 'l', vAlign: 't', title: 'Anchor Top-Left' },
      { id: 'tc', hAlign: 'c', vAlign: 't', title: 'Anchor Top-Center' },
      { id: 'tr', hAlign: 'r', vAlign: 't', title: 'Anchor Top-Right' },
      { id: 'ml', hAlign: 'l', vAlign: 'm', title: 'Anchor Middle-Left' },
      { id: 'mc', hAlign: 'c', vAlign: 'm', title: 'Anchor Center' },
      { id: 'mr', hAlign: 'r', vAlign: 'm', title: 'Anchor Middle-Right' },
      { id: 'bl', hAlign: 'l', vAlign: 'b', title: 'Anchor Bottom-Left' },
      { id: 'bc', hAlign: 'c', vAlign: 'b', title: 'Anchor Bottom-Center' },
      { id: 'br', hAlign: 'r', vAlign: 'b', title: 'Anchor Bottom-Right' },
    ];
    for (const dp of DOCK_PINS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-cell' + (currentDock === dp.id ? ' active' : '');
      btn.title = dp.title;
      btn.ariaLabel = dp.title;
      btn.addEventListener('click', () => {
        const box = measureNodeRelBox();
        const isScale = node.attrs['data-kaalon-responsive'] === 'scale';
        const fmtX = (px: number) =>
          isScale && box ? `${((px / box.parentW) * 100).toFixed(2)}%` : `${px}px`;
        const fmtY = (px: number) =>
          isScale && box ? `${((px / box.parentH) * 100).toFixed(2)}%` : `${px}px`;
        const patch: {
          left?: string;
          right?: string;
          top?: string;
          bottom?: string;
          transform?: string;
        } = {};
        if (dp.hAlign === 'l') {
          patch.left = box ? fmtX(box.left) : (styles.left || '0px');
          patch.right = '';
        } else if (dp.hAlign === 'c') {
          patch.left = '50%';
          patch.right = '';
        } else {
          patch.right = box ? fmtX(box.right) : (styles.right || '0px');
          patch.left = '';
        }
        if (dp.vAlign === 't') {
          patch.top = box ? fmtY(box.top) : (styles.top || '0px');
          patch.bottom = '';
        } else if (dp.vAlign === 'm') {
          patch.top = '50%';
          patch.bottom = '';
        } else {
          patch.bottom = box ? fmtY(box.bottom) : (styles.bottom || '0px');
          patch.top = '';
        }
        const tx = dp.hAlign === 'c' ? '-50%' : '';
        const ty = dp.vAlign === 'm' ? '-50%' : '';
        patch.transform =
          tx && ty ? 'translate(-50%, -50%)' : tx ? 'translateX(-50%)' : ty ? 'translateY(-50%)' : '';
        store.updateNodeAttr(node.id, 'data-kaalon-dock', dp.id);
        store.commitFreeRoamResponsivePosition(node.id, patch);
      });
      dockMatrix.appendChild(btn);
    }

    const useRightAnchor = currentDock.endsWith('r') && !styles.left && Boolean(styles.right);
    const useBottomAnchor = currentDock.startsWith('b') && !styles.top && Boolean(styles.bottom);
    const liveBox = measureNodeRelBox();

    const coordSide = document.createElement('div');
    coordSide.className = 'dock-side-controls';
    const xyGrid = document.createElement('div');
    xyGrid.className = 'prop-grid';
    xyGrid.append(
      createField(
        useRightAnchor ? 'X (Right)' : 'X',
        useRightAnchor ? (styles.right ?? '') : (styles.left ?? (liveBox ? `${liveBox.left}px` : '')),
        '0px / 10%',
        (v) =>
          store.commitFreeRoamResponsivePosition(
            node.id,
            useRightAnchor ? { right: v || '0px', left: '' } : { left: v || '0px', right: '' }
          ),
        false
      ),
      createField(
        useBottomAnchor ? 'Y (Bottom)' : 'Y',
        useBottomAnchor ? (styles.bottom ?? '') : (styles.top ?? (liveBox ? `${liveBox.top}px` : '')),
        '0px / 10%',
        (v) =>
          store.commitFreeRoamResponsivePosition(
            node.id,
            useBottomAnchor ? { bottom: v || '0px', top: '' } : { top: v || '0px', bottom: '' }
          ),
        false
      ),
      createField(
        'W',
        styles.width ?? (liveBox ? `${liveBox.w}px` : ''),
        'auto / 40%',
        (v) => {
          store.updateNodeAttr(node.id, 'data-kaalon-free-auto-w', '');
          store.updateNodeStyle(node.id, vp, 'width', v);
        },
        false
      ),
      createField(
        'H',
        styles.height ?? '',
        'auto / 240px',
        (v) => store.updateNodeStyle(node.id, vp, 'height', v),
        false
      ),
      createField('Z-Index', styles['z-index'] ?? '', 'auto', (v) =>
        store.updateNodeStyle(node.id, vp, 'z-index', v)
      )
    );
    coordSide.appendChild(xyGrid);
    dockRow.append(dockMatrix, coordSide);

    const respMode = node.attrs['data-kaalon-responsive'] ?? '';
    const respBar = createSelectField(
      'Responsive Behavior',
      respMode,
      ['', 'scale', 'fixed', 'stretch', 'hug'],
      (mode) => {
        store.updateNodeAttr(node.id, 'data-kaalon-responsive', mode);
        const box = measureNodeRelBox();
        if (mode === 'scale') {
          if (box) {
            store.commitFreeRoamResponsivePosition(
              node.id,
              {
                left: `${((box.left / box.parentW) * 100).toFixed(2)}%`,
                top: `${((box.top / box.parentH) * 100).toFixed(2)}%`,
                width: `${((box.w / box.parentW) * 100).toFixed(2)}%`,
                right: '',
                bottom: '',
              },
              true
            );
          }
        } else if (mode === 'fixed') {
          if (box) {
            store.commitFreeRoamResponsivePosition(
              node.id,
              {
                left: `${box.left}px`,
                top: `${box.top}px`,
                width: `${box.w}px`,
                right: '',
                bottom: '',
              },
              false
            );
          }
        } else if (mode === 'stretch') {
          store.commitFreeRoamResponsivePosition(
            node.id,
            { left: '0px', right: '0px', width: '100%' },
            false
          );
        } else if (mode === 'hug') {
          store.commitFreeRoamResponsivePosition(
            node.id,
            { width: 'fit-content', height: 'auto' },
            false
          );
        }
      }
    );

    const boundsHead = document.createElement('div');
    boundsHead.className = 'section-label';
    boundsHead.textContent = 'Restrictions & Bounds';

    const minMaxGrid = document.createElement('div');
    minMaxGrid.className = 'prop-grid';
    minMaxGrid.append(
      createField('Min W', styles['min-width'] ?? '', 'none / 120px', (v) =>
        store.updateNodeStyle(node.id, vp, 'min-width', v)
      ),
      createField('Max W', styles['max-width'] ?? '', 'none / 680px', (v) =>
        store.updateNodeStyle(node.id, vp, 'max-width', v)
      ),
      createField('Min H', styles['min-height'] ?? '', 'none / 44px', (v) =>
        store.updateNodeStyle(node.id, vp, 'min-height', v)
      ),
      createField('Max H', styles['max-height'] ?? '', 'none / 480px', (v) =>
        store.updateNodeStyle(node.id, vp, 'max-height', v)
      )
    );

    const axisLockBar = createIconToggleGroup(
      'Drag Axis Lock',
      node.attrs['data-kaalon-axis-lock'] ?? '',
      [
        { value: '', text: 'Free', title: 'Drag in X and Y' },
        { value: 'x', text: 'X Only', title: 'Restrict drag horizontally' },
        { value: 'y', text: 'Y Only', title: 'Restrict drag vertically' },
      ],
      (v) => store.updateNodeAttr(node.id, 'data-kaalon-axis-lock', v)
    );

    const addConstraintSwitch = (labelTxt: string, attrKey: string) => {
      const row = document.createElement('label');
      row.className = 'logic-adv-switch-row';
      const s = document.createElement('span');
      s.textContent = labelTxt;
      const sw = document.createElement('input');
      sw.type = 'checkbox';
      sw.className = 'k-switch';
      sw.checked = node.attrs[attrKey] === 'true';
      sw.addEventListener('change', () =>
        store.updateNodeAttr(node.id, attrKey, sw.checked ? 'true' : '')
      );
      row.append(s, sw);
      return row;
    };

    const switchesCol = document.createElement('div');
    switchesCol.style.display = 'flex';
    switchesCol.style.flexDirection = 'column';
    switchesCol.style.gap = '6px';
    switchesCol.append(
      addConstraintSwitch('Keep Inside Parent Bounds', 'data-kaalon-clamp-bounds'),
      addConstraintSwitch('Keep Aspect Ratio on Resize', 'data-kaalon-keep-aspect'),
      addConstraintSwitch('Lock Position & Size', 'data-kaalon-locked')
    );

    const adaptHead = document.createElement('div');
    adaptHead.className = 'section-label';
    adaptHead.textContent = 'Adaptive Device Controls';

    const visCfg = node.visibility ?? {};
    const devVisRow = document.createElement('div');
    devVisRow.className = 'icon-toggle-group';
    const devBtns: { key: 'hideOnDesktop' | 'hideOnTablet' | 'hideOnMobile'; label: string }[] = [
      { key: 'hideOnDesktop', label: 'Desktop' },
      { key: 'hideOnTablet', label: 'Tablet' },
      { key: 'hideOnMobile', label: 'Mobile' },
    ];
    for (const d of devBtns) {
      const hiddenOnBp = Boolean(visCfg[d.key]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'icon-toggle-btn' + (!hiddenOnBp ? ' active' : '');
      btn.title = hiddenOnBp ? `Hidden on ${d.label} (click to show)` : `Visible on ${d.label} (click to hide)`;
      btn.textContent = hiddenOnBp ? `${d.label} Off` : d.label;
      btn.addEventListener('click', () =>
        store.updateNodeVisibility(node.id, { [d.key]: !hiddenOnBp })
      );
      devVisRow.appendChild(btn);
    }

    layoutSec.content.append(
      dockHead,
      dockRow,
      respBar,
      boundsHead,
      minMaxGrid,
      axisLockBar,
      switchesCol,
      adaptHead,
      devVisRow
    );

    if (vp === 'tablet' || vp === 'mobile') {
      const resetVpBtn = document.createElement('button');
      resetVpBtn.type = 'button';
      resetVpBtn.className = 'tb-btn';
      resetVpBtn.style.width = '100%';
      resetVpBtn.style.justifyContent = 'center';
      resetVpBtn.style.marginTop = '6px';
      resetVpBtn.textContent = `Reset ${vp} Overrides`;
      resetVpBtn.addEventListener('click', () => {
        store.resetNodeViewportOverrides(node.id, vp);
        onNotify?.(`Cleared ${vp} overrides`);
      });
      layoutSec.content.appendChild(resetVpBtn);
    }

    const innerFlowDetails = createCollapsibleSection('Inner Container Flow (Children)', 'grid-2', false);
    innerFlowDetails.content.append(
      createIconToggleGroup(
        'Display',
        styles.display ?? '',
        [
          { value: 'block', text: 'Block', title: 'Block' },
          { value: 'flex', text: 'Flex', title: 'Flexbox' },
          { value: 'grid', text: 'Grid', title: 'CSS Grid' },
          { value: 'none', text: 'Hide', title: 'Display None' },
        ],
        (v) => store.updateNodeStyle(node.id, vp, 'display', v)
      ),
      createIconToggleGroup(
        'Direction',
        styles['flex-direction'] ?? '',
        [
          { value: 'row', icon: 'dir-row', title: 'Row' },
          { value: 'column', icon: 'dir-col', title: 'Column' },
        ],
        (v) => store.updateNodeStyle(node.id, vp, 'flex-direction', v)
      )
    );
    const innerFlowGrid = document.createElement('div');
    innerFlowGrid.className = 'prop-grid';
    innerFlowGrid.append(
      createSelectField(
        'Align Items',
        styles['align-items'] ?? '',
        ['', 'stretch', 'flex-start', 'center', 'flex-end'],
        (v) => store.updateNodeStyle(node.id, vp, 'align-items', v)
      ),
      createSelectField(
        'Justify',
        styles['justify-content'] ?? '',
        ['', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around'],
        (v) => store.updateNodeStyle(node.id, vp, 'justify-content', v)
      ),
      createField('Gap', styles.gap ?? '', '16px', (v) =>
        store.updateNodeStyle(node.id, vp, 'gap', v)
      ),
      createField('Grid Cols', styles['grid-template-columns'] ?? '', '1fr 1fr', (v) =>
        store.updateNodeStyle(node.id, vp, 'grid-template-columns', v)
      )
    );
    innerFlowDetails.content.appendChild(innerFlowGrid);
    layoutSec.content.appendChild(innerFlowDetails.root);

    body.appendChild(layoutSec.root);

    // 3. Size & Spacing (Box Model)
    const spaceSec = createCollapsibleSection('Size & Detailed Spacing', 'spacing', openSections.spacing, (o) => {
      setSectionOpen('spacing', o);
    });
    const spaceGrid = document.createElement('div');
    spaceGrid.className = 'prop-grid';
    spaceGrid.append(
      createField('Width', styles.width ?? '', '100%', (v) =>
        store.updateNodeStyle(node.id, vp, 'width', v), false, 'spacing'
      ),
      createField('Max Width', styles['max-width'] ?? '', '1120px', (v) =>
        store.updateNodeStyle(node.id, vp, 'max-width', v), false, 'spacing'
      ),
      createField('Height', styles.height ?? '', 'auto', (v) =>
        store.updateNodeStyle(node.id, vp, 'height', v), false, 'spacing'
      ),
      createField('Min Height', styles['min-height'] ?? '', '0', (v) =>
        store.updateNodeStyle(node.id, vp, 'min-height', v), false, 'spacing'
      ),
      createField('Padding All', styles.padding ?? '', '24px', (v) =>
        store.updateNodeStyle(node.id, vp, 'padding', v), false, 'layout'
      ),
      createField('Margin All', styles.margin ?? '', '0 auto', (v) =>
        store.updateNodeStyle(node.id, vp, 'margin', v), false, 'layout'
      ),
      createField('Row Gap', styles['row-gap'] ?? '', '12px', (v) =>
        store.updateNodeStyle(node.id, vp, 'row-gap', v)
      ),
      createField('Col Gap', styles['column-gap'] ?? '', '12px', (v) =>
        store.updateNodeStyle(node.id, vp, 'column-gap', v)
      )
    );
    const padEdges = document.createElement('div');
    padEdges.className = 'prop-grid-4';
    padEdges.append(
      createField('Pad Top', styles['padding-top'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'padding-top', v)),
      createField('Pad Right', styles['padding-right'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'padding-right', v)),
      createField('Pad Bottom', styles['padding-bottom'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'padding-bottom', v)),
      createField('Pad Left', styles['padding-left'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'padding-left', v))
    );
    const marEdges = document.createElement('div');
    marEdges.className = 'prop-grid-4';
    marEdges.append(
      createField('Mar Top', styles['margin-top'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'margin-top', v)),
      createField('Mar Right', styles['margin-right'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'margin-right', v)),
      createField('Mar Bottom', styles['margin-bottom'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'margin-bottom', v)),
      createField('Mar Left', styles['margin-left'] ?? '', '0px', (v) => store.updateNodeStyle(node.id, vp, 'margin-left', v))
    );
    spaceSec.content.append(spaceGrid, padEdges, marEdges);
    body.appendChild(spaceSec.root);

    // 4. Typography
    const typoSec = createCollapsibleSection('Typography', 'typography', openSections.typography, (o) => {
      setSectionOpen('typography', o);
    });
    const siteDefaultFont = st.project.typography?.defaultFont || 'System UI';
    const currentFontRaw = styles['font-family'] ?? '';

    const fontFieldWrap = document.createElement('div');
    fontFieldWrap.className = 'prop-field';
    const fontLbl = buildFieldLabel(undefined, 'Font Family (Open-Source & Google)', 'typography');
    const fontPicker = createFontPicker({
      value: currentFontRaw,
      placeholder: `Inherit (${siteDefaultFont})`,
      allowInherit: true,
      ariaLabel: 'Element Font Family',
      onChange: (fam, cssVal) => {
        store.updateNodeStyle(node.id, vp, 'font-family', fam ? cssVal : '');
        if (fam) onNotify?.(`Font set to ${fam}`);
      },
    });
    const fontActRow = document.createElement('div');
    fontActRow.className = 'prop-actions-grid';
    const makeDefaultFontBtn = document.createElement('button');
    makeDefaultFontBtn.type = 'button';
    makeDefaultFontBtn.className = 'tb-btn';
    makeDefaultFontBtn.textContent = 'Set as Site Default';
    makeDefaultFontBtn.title = 'Apply this font across your whole website by default';
    makeDefaultFontBtn.addEventListener('click', () => {
      const chosen = extractPrimaryFontName(currentFontRaw) || siteDefaultFont;
      const clean = sanitizeFontFamilyName(chosen);
      if (!clean) return;
      store.setSiteTypography({ defaultFont: clean });
      onNotify?.(`Site default font set to ${clean}`);
    });
    const resetFontBtn = document.createElement('button');
    resetFontBtn.type = 'button';
    resetFontBtn.className = 'tb-btn';
    resetFontBtn.textContent = 'Reset Font';
    resetFontBtn.disabled = !currentFontRaw;
    resetFontBtn.addEventListener('click', () => {
      store.updateNodeStyle(node.id, vp, 'font-family', '');
      onNotify?.(`Reset to site default (${siteDefaultFont})`);
    });
    fontActRow.append(makeDefaultFontBtn, resetFontBtn);
    fontFieldWrap.append(fontLbl, fontPicker, fontActRow);
    typoSec.content.appendChild(fontFieldWrap);

    typoSec.content.appendChild(
      createIconToggleGroup(
        'Text Align',
        styles['text-align'] ?? '',
        [
          { value: 'left', icon: 'align-left', title: 'Align Left' },
          { value: 'center', icon: 'align-center', title: 'Align Center' },
          { value: 'right', icon: 'align-right', title: 'Align Right' },
          { value: 'justify', icon: 'align-justify', title: 'Justify' },
        ],
        (v) => store.updateNodeStyle(node.id, vp, 'text-align', v)
      )
    );
    const typoGrid = document.createElement('div');
    typoGrid.className = 'prop-grid';
    typoGrid.append(
      createField('Font Size', styles['font-size'] ?? '', '16px', (v) =>
        store.updateNodeStyle(node.id, vp, 'font-size', v), false, 'typography'
      ),
      createField('Weight', styles['font-weight'] ?? '', '500', (v) =>
        store.updateNodeStyle(node.id, vp, 'font-weight', v), false, 'typography'
      ),
      createField('Line Height', styles['line-height'] ?? '', '1.5', (v) =>
        store.updateNodeStyle(node.id, vp, 'line-height', v)
      ),
      createField('Tracking', styles['letter-spacing'] ?? '', '-0.01em', (v) =>
        store.updateNodeStyle(node.id, vp, 'letter-spacing', v)
      ),
      createSelectField(
        'Style',
        styles['font-style'] ?? '',
        ['', 'normal', 'italic'],
        (v) => store.updateNodeStyle(node.id, vp, 'font-style', v)
      ),
      createSelectField(
        'Transform',
        styles['text-transform'] ?? '',
        ['', 'none', 'uppercase', 'lowercase', 'capitalize'],
        (v) => store.updateNodeStyle(node.id, vp, 'text-transform', v)
      ),
      createSelectField(
        'Decoration',
        styles['text-decoration'] ?? '',
        ['', 'none', 'underline', 'line-through'],
        (v) => store.updateNodeStyle(node.id, vp, 'text-decoration', v)
      )
    );
    typoSec.content.appendChild(typoGrid);
    typoSec.content.appendChild(
      createColorField('Text Color', styles.color ?? '', '#f3f4f6', (v) =>
        store.updateNodeStyle(node.id, vp, 'color', v), 'typography'
      )
    );
    body.appendChild(typoSec.root);

    // 5. Surface, Liquid Glass, Shadows & Feather Effects
    const surfSec = createCollapsibleSection('Surface, Liquid Glass & Feather', 'surface', openSections.surface, (o) => {
      setSectionOpen('surface', o);
    });
    surfSec.content.appendChild(
      createColorField('Background', styles.background ?? '', '#14161d', (v) =>
        store.updateNodeStyle(node.id, vp, 'background', v), 'surface'
      )
    );
    const surfGrid = document.createElement('div');
    surfGrid.className = 'prop-grid';
    surfGrid.append(
      createField('Border', styles.border ?? '', '1px solid #21232b', (v) =>
        store.updateNodeStyle(node.id, vp, 'border', v), false, 'surface'
      ),
      createField('Radius All', styles['border-radius'] ?? '', '6px', (v) =>
        store.updateNodeStyle(node.id, vp, 'border-radius', v), false, 'surface'
      ),
      createSelectField(
        'Corner Smoothness',
        node.attrs['data-kaalon-corner'] ?? '',
        ['', 'standard', 'squircle', 'pill', 'sharp'],
        (v) => {
          store.updateNodeAttr(node.id, 'data-kaalon-corner', v);
          if (v === 'pill') store.updateNodeStyle(node.id, vp, 'border-radius', '999px');
          else if (v === 'sharp') store.updateNodeStyle(node.id, vp, 'border-radius', '0px');
          else if (v === 'squircle') store.updateNodeStyle(node.id, vp, 'border-radius', '16px');
        },
        'pen-tool'
      ),
      createSelectField(
        'Liquid Glass Effect',
        node.attrs['data-kaalon-glass'] ?? '',
        ['', 'subtle-frost', 'smoked-liquid', 'clear-specular', 'adaptive-pill'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-glass', v),
        'shadow'
      ),
      createSelectField(
        'Shadow Preset',
        node.attrs['data-kaalon-shadow'] ?? '',
        ['', 'soft', 'medium', 'deep', 'rim', 'inset'],
        (v) => {
          store.updateNodeAttr(node.id, 'data-kaalon-shadow', v);
          const shadowMap: Record<string, string> = {
            soft: '0 4px 16px rgba(0,0,0,0.22)',
            medium: '0 12px 32px rgba(0,0,0,0.34)',
            deep: '0 24px 56px rgba(0,0,0,0.52)',
            rim: '0 0 0 1px rgba(255,255,255,0.16), 0 10px 28px rgba(0,0,0,0.4)',
            inset: 'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -2px 8px rgba(0,0,0,0.35)',
          };
          store.updateNodeStyle(node.id, vp, 'box-shadow', shadowMap[v] ?? '');
        },
        'shadow'
      ),
      createSelectField(
        'Feather / Edge Fade',
        node.attrs['data-kaalon-feather'] ?? '',
        ['', 'fade-vertical', 'fade-horizontal', 'fade-radial', 'vignette'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-feather', v),
        'eye'
      ),
      createField('Opacity', styles.opacity ?? '', '1', (v) =>
        store.updateNodeStyle(node.id, vp, 'opacity', v)
      ),
      createField('Backdrop Filter', styles['backdrop-filter'] ?? '', 'blur(14px) saturate(140%)', (v) =>
        store.updateNodeStyle(node.id, vp, 'backdrop-filter', v)
      )
    );
    const cornerGrid = document.createElement('div');
    cornerGrid.className = 'prop-grid-4';
    cornerGrid.append(
      createField('TL Rad', styles['border-top-left-radius'] ?? '', '6px', (v) => store.updateNodeStyle(node.id, vp, 'border-top-left-radius', v)),
      createField('TR Rad', styles['border-top-right-radius'] ?? '', '6px', (v) => store.updateNodeStyle(node.id, vp, 'border-top-right-radius', v)),
      createField('BR Rad', styles['border-bottom-right-radius'] ?? '', '6px', (v) => store.updateNodeStyle(node.id, vp, 'border-bottom-right-radius', v)),
      createField('BL Rad', styles['border-bottom-left-radius'] ?? '', '6px', (v) => store.updateNodeStyle(node.id, vp, 'border-bottom-left-radius', v))
    );
    surfSec.content.append(
      surfGrid,
      cornerGrid,
      createField('Custom Box Shadow', styles['box-shadow'] ?? '', '0 8px 24px rgba(0,0,0,0.35)', (v) =>
        store.updateNodeStyle(node.id, vp, 'box-shadow', v), false, 'shadow'
      )
    );
    body.appendChild(surfSec.root);

    // 6. Motion & Animations
    const motionSec = createCollapsibleSection('Motion & Animations', 'motion', openSections.motion, (o) => {
      setSectionOpen('motion', o);
    });
    const motionGrid = document.createElement('div');
    motionGrid.className = 'prop-grid';
    motionGrid.append(
      createSelectField(
        'Animation',
        node.motion?.animation ?? '',
        ['', ...ANIMATION_PRESETS],
        (v) => store.updateNodeMotion(node.id, { animation: v }),
        'motion'
      ),
      createField('Duration', node.motion?.duration ?? '', '450ms', (v) =>
        store.updateNodeMotion(node.id, { duration: v }), false, 'motion'
      ),
      createField('Delay', node.motion?.delay ?? '', '0ms', (v) =>
        store.updateNodeMotion(node.id, { delay: v })
      ),
      createSelectField(
        'Iteration',
        node.motion?.iteration ?? '',
        ['', '1', '2', 'infinite'],
        (v) => store.updateNodeMotion(node.id, { iteration: v })
      )
    );
    motionSec.content.appendChild(motionGrid);
    motionSec.content.append(
      createSelectField(
        '3D Scroll Effect',
        node.attrs['data-kaalon-3d'] ?? '',
        ['', 'tilt', 'depth', 'lift'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-3d', v),
        'motion'
      ),
      createSelectField(
        'Hover Box Effect',
        node.attrs['data-kaalon-hover'] ?? '',
        ['', 'lift', 'scale', 'reveal', 'liquid-specular', 'rim-glow'],
        (v) => store.updateNodeAttr(node.id, 'data-kaalon-hover', v),
        'flash'
      ),
      createSelectField(
        'Easing Curve',
        node.motion?.easing ?? '',
        ['', 'ease', 'cubic-bezier(0.22, 1, 0.36, 1)', 'cubic-bezier(0.34, 1.56, 0.64, 1)', 'linear'],
        (v) => store.updateNodeMotion(node.id, { easing: v })
      ),
      createField('Hover Tooltip', node.attrs['data-kaalon-tooltip'] ?? '', 'Optional tip on hover', (v) =>
        store.updateNodeAttr(node.id, 'data-kaalon-tooltip', v), false, 'help'
      ),
      createField('Transition', node.motion?.transition ?? '', 'transform 160ms ease', (v) =>
        store.updateNodeMotion(node.id, { transition: v })
      ),
      createField('Transform', node.motion?.transform ?? '', 'translateY(0)', (v) =>
        store.updateNodeMotion(node.id, { transform: v })
      ),
      createField('Hover Transform', node.motion?.hoverTransform ?? '', 'translateY(-2px)', (v) =>
        store.updateNodeMotion(node.id, { hoverTransform: v })
      ),
      createField('Hover Background', node.motion?.hoverBg ?? '', '#2563eb', (v) =>
        store.updateNodeMotion(node.id, { hoverBg: v })
      )
    );
    body.appendChild(motionSec.root);

    // 6b. Visibility, Device, Geo & Locale Rules
    const vis = node.visibility ?? {};
    const hasVis = Boolean(
      vis.hideOnDesktop ||
        vis.hideOnTablet ||
        vis.hideOnMobile ||
        (vis.allowOs && vis.allowOs.length > 0) ||
        vis.deviceType ||
        vis.phoneModel ||
        vis.countriesAllow ||
        vis.countriesBlock ||
        vis.ipAllow ||
        vis.languagesAllow ||
        vis.currencyMatch ||
        vis.walletRequired ||
        vis.couponRequired
    );
    const visSec = createCollapsibleSection(
      'Visibility, Device & Geo Rules',
      'eye',
      hasVis || openSections.visibility,
      (o) => {
        setSectionOpen('visibility', o);
      }
    );

    const addVisSwitch = (labelTxt: string, checked: boolean, onSet: (val: boolean) => void) => {
      const row = document.createElement('label');
      row.className = 'logic-adv-switch-row';
      const s = document.createElement('span');
      s.textContent = labelTxt;
      const sw = document.createElement('input');
      sw.type = 'checkbox';
      sw.className = 'k-switch';
      sw.checked = checked;
      sw.addEventListener('change', () => onSet(sw.checked));
      row.append(s, sw);
      return row;
    };

    const bpBox = document.createElement('div');
    bpBox.style.display = 'flex';
    bpBox.style.flexDirection = 'column';
    bpBox.style.gap = '6px';
    bpBox.style.marginBottom = '8px';
    bpBox.append(
      addVisSwitch('Hide on Desktop (>= 1025px)', Boolean(vis.hideOnDesktop), (b) =>
        store.updateNodeVisibility(node.id, { hideOnDesktop: b })
      ),
      addVisSwitch('Hide on Tablet (768px - 1024px)', Boolean(vis.hideOnTablet), (b) =>
        store.updateNodeVisibility(node.id, { hideOnTablet: b })
      ),
      addVisSwitch('Hide on Mobile (<= 767px)', Boolean(vis.hideOnMobile), (b) =>
        store.updateNodeVisibility(node.id, { hideOnMobile: b })
      ),
      addVisSwitch('Require Connected Wallet State', Boolean(vis.walletRequired), (b) =>
        store.updateNodeVisibility(node.id, { walletRequired: b })
      )
    );

    const osLabel = buildFieldLabel(undefined, 'Allowed Visitor OS (blank = all)', 'shield');
    const osRow = document.createElement('div');
    osRow.className = 'shared-pages-checklist';
    osRow.style.marginBottom = '8px';
    const currentOs = new Set<DeviceOsKind>(vis.allowOs ?? []);
    for (const osOpt of [
      { id: 'android', label: 'Android Devices' },
      { id: 'ios', label: 'iOS / iPhone / iPad' },
      { id: 'windows', label: 'Windows' },
      { id: 'macos', label: 'macOS' },
      { id: 'linux', label: 'Linux' },
    ] as const) {
      const item = document.createElement('label');
      item.className = 'shared-page-check-item';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.className = 'k-checkbox';
      chk.checked = currentOs.has(osOpt.id);
      chk.addEventListener('change', () => {
        const next = new Set(currentOs);
        if (chk.checked) next.add(osOpt.id);
        else next.delete(osOpt.id);
        store.updateNodeVisibility(node.id, { allowOs: Array.from(next) });
      });
      const sp = document.createElement('span');
      sp.textContent = osOpt.label;
      item.append(chk, sp);
      osRow.appendChild(item);
    }

    const devGrid = document.createElement('div');
    devGrid.className = 'prop-grid';
    devGrid.append(
      createSelectField(
        'Device Class',
        vis.deviceType ?? 'all',
        ['all', 'phone', 'tablet', 'desktop'],
        (v) => store.updateNodeVisibility(node.id, { deviceType: v as DeviceFormKind }),
        'mobile'
      ),
      createField('Phone Model Filter', vis.phoneModel ?? '', 'iPhone, Pixel, Galaxy', (v) =>
        store.updateNodeVisibility(node.id, { phoneModel: v }), false, 'mobile'
      ),
      createField('Allow Countries', vis.countriesAllow ?? '', 'US, GB, PH', (v) =>
        store.updateNodeVisibility(node.id, { countriesAllow: v }), false, 'globe'
      ),
      createField('Block Countries', vis.countriesBlock ?? '', 'KP, IR', (v) =>
        store.updateNodeVisibility(node.id, { countriesBlock: v }), false, 'shield'
      ),
      createField('IP Allowlist', vis.ipAllow ?? '', '203.0.113.10', (v) =>
        store.updateNodeVisibility(node.id, { ipAllow: v }), false, 'lock'
      ),
      createField('Language Codes', vis.languagesAllow ?? '', 'en, es, ja', (v) =>
        store.updateNodeVisibility(node.id, { languagesAllow: v }), false, 'globe'
      ),
      createField('Currency Match', vis.currencyMatch ?? '', 'USD, EUR, PHP', (v) =>
        store.updateNodeVisibility(node.id, { currencyMatch: v }), false, 'cart'
      ),
      createField('Coupon Gate Code', vis.couponRequired ?? '', 'SAVE20', (v) =>
        store.updateNodeVisibility(node.id, { couponRequired: v }), false, 'badge'
      )
    );
    visSec.content.append(bpBox, osLabel, osRow, devGrid);
    body.appendChild(visSec.root);

    // 7. Custom Code
    const isCodeDefaultOpen = Boolean(node.customCode) || openSections.code;
    const codeSec = createCollapsibleSection('Custom Code', 'code', isCodeDefaultOpen, (o) => {
      setSectionOpen('code', o);
    });

    const htmlArea = document.createElement('textarea');
    htmlArea.className = 'code-mini-area';
    htmlArea.rows = 4;
    htmlArea.placeholder = '<div>Custom HTML</div>';
    htmlArea.value = node.customCode?.html ?? '';

    const cssArea = document.createElement('textarea');
    cssArea.className = 'code-mini-area';
    cssArea.rows = 3;
    cssArea.placeholder = '.widget { padding: 16px; }';
    cssArea.value = node.customCode?.css ?? '';

    const jsArea = document.createElement('textarea');
    jsArea.className = 'code-mini-area';
    jsArea.rows = 3;
    jsArea.placeholder = '// Custom JS for exported/hosted site';
    jsArea.value = node.customCode?.js ?? '';

    const applyCodeBtn = document.createElement('button');
    applyCodeBtn.type = 'button';
    applyCodeBtn.className = 'tb-btn';
    applyCodeBtn.style.width = '100%';
    applyCodeBtn.style.justifyContent = 'center';
    applyCodeBtn.textContent = 'Apply Node Code';
    applyCodeBtn.addEventListener('click', () => {
      store.updateNodeCustomCode(node.id, {
        html: htmlArea.value,
        css: cssArea.value,
        js: jsArea.value,
      });
    });

    const lHtml = document.createElement('label');
    lHtml.className = 'modal-label';
    lHtml.textContent = 'HTML';
    const lCss = document.createElement('label');
    lCss.className = 'modal-label';
    lCss.textContent = 'CSS';
    const lJs = document.createElement('label');
    lJs.className = 'modal-label';
    lJs.textContent = 'JavaScript';

    codeSec.content.append(lHtml, htmlArea, lCss, cssArea, lJs, jsArea, applyCodeBtn);
    body.appendChild(codeSec.root);

    // 8. API, Database & Endpoint Connector
    const hasBinding = Boolean(node.binding?.endpoint);
    const bindSec = createCollapsibleSection(
      'API, Database & Endpoint',
      'endpoint',
      hasBinding || openSections.endpoint,
      (o) => {
        setSectionOpen('endpoint', o);
      }
    );
    const b = node.binding ?? {};
    const saveBinding = (patch: Partial<typeof b>) => {
      store.updateNodeBinding(node.id, {
        ...b,
        ...patch,
      });
    };

    const epGridTop = document.createElement('div');
    epGridTop.className = 'prop-grid';
    epGridTop.append(
      createSelectField(
        'Source Type',
        b.source ?? 'rest',
        ['rest', 'supabase', 'firebase', 'graphql', 'websocket', 'php', 'laravel', 'ruby', 'local-db'],
        (v) => saveBinding({ source: v as NodeBindingSource, desktopOnly: v === 'local-db' })
      ),
      createSelectField(
        'Method',
        b.method ?? 'GET',
        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        (v) => saveBinding({ method: v as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' })
      )
    );
    bindSec.content.appendChild(epGridTop);

    bindSec.content.appendChild(
      createField(
        'Endpoint / Table / Channel URL',
        b.endpoint ?? '',
        b.source === 'supabase'
          ? 'https://PROJECT.supabase.co/rest/v1/items?select=*'
          : b.source === 'firebase'
            ? 'https://PROJECT.firebaseio.com/metrics.json'
            : '/api/data',
        (v) => saveBinding({ endpoint: v })
      )
    );

    const epGridTrig = document.createElement('div');
    epGridTrig.className = 'prop-grid';
    epGridTrig.append(
      createSelectField('Trigger', b.trigger ?? 'load', ['load', 'click', 'submit', 'interval'], (v) =>
        saveBinding({ trigger: v as NodeBindingTrigger })
      ),
      createSelectField(
        'Bind Target',
        b.bindTarget ?? 'text',
        ['text', 'html', 'value', 'src', 'href', 'list', 'attr'],
        (v) => saveBinding({ bindTarget: v as NodeBindingTarget })
      )
    );
    bindSec.content.appendChild(epGridTrig);

    if ((b.trigger ?? 'load') === 'interval') {
      bindSec.content.appendChild(
        createField('Poll Interval (ms)', b.intervalMs ? String(b.intervalMs) : '10000', '10000', (v) =>
          saveBinding({ intervalMs: Math.max(500, Number(v) || 10000) })
        )
      );
    }

    if ((b.bindTarget ?? 'text') === 'attr') {
      bindSec.content.appendChild(
        createField('Target Attribute', b.bindAttr ?? '', 'data-status', (v) =>
          saveBinding({ bindAttr: v })
        )
      );
    }

    const epGridMeta = document.createElement('div');
    epGridMeta.className = 'prop-grid';
    epGridMeta.append(
      createField('JSON Path', b.responsePath ?? '', 'data.title', (v) =>
        saveBinding({ responsePath: v })
      ),
      createField('Fallback Text', b.fallbackText ?? '', 'Unavailable', (v) =>
        saveBinding({ fallbackText: v })
      )
    );
    bindSec.content.appendChild(epGridMeta);

    bindSec.content.append(
      createField('Auth Header', b.authHeader ?? '', 'Bearer {{API_KEY}}', (v) =>
        saveBinding({ authHeader: v })
      ),
      createField('Loading Text', b.loadingText ?? '', 'Loading...', (v) =>
        saveBinding({ loadingText: v })
      ),
      createField('Request Body / GraphQL', b.bodyTemplate ?? '', '{"query":"{ status }"}', (v) =>
        saveBinding({ bodyTemplate: v }, ), true
      )
    );

    if (b.source === 'local-db' && detectEdition() === 'web') {
      const deskNote = document.createElement('div');
      deskNote.className = 'backend-meta-box';
      deskNote.textContent =
        'Desktop App: Local SQLite/Postgres queries execute inside Kaalon Desktop. Web preserves this connector metadata in exported projects.';
      bindSec.content.appendChild(deskNote);
    }

    const testRow = document.createElement('div');
    testRow.style.display = 'flex';
    testRow.style.gap = '6px';
    testRow.style.marginTop = '8px';
    const testBtn = document.createElement('button');
    testBtn.type = 'button';
    testBtn.className = 'tb-btn';
    testBtn.style.flex = '1';
    testBtn.style.justifyContent = 'center';
    testBtn.textContent = 'Test Connection';
    const clearEpBtn = document.createElement('button');
    clearEpBtn.type = 'button';
    clearEpBtn.className = 'tb-btn';
    clearEpBtn.textContent = 'Clear';
    clearEpBtn.addEventListener('click', () => store.updateNodeBinding(node.id, { endpoint: '' }));

    const testOut = document.createElement('pre');
    testOut.className = 'logic-info-example';
    testOut.hidden = true;
    testBtn.addEventListener('click', async () => {
      const ep = (node.binding?.endpoint ?? '').trim();
      if (!ep) {
        testOut.hidden = false;
        testOut.textContent = 'Enter an endpoint URL first.';
        return;
      }
      if (!/^https?:\/\//i.test(ep) && !ep.startsWith('/')) {
        testOut.hidden = false;
        testOut.textContent = 'Blocked: Only http://, https://, or relative /api paths can be tested.';
        return;
      }
      testOut.hidden = false;
      testOut.textContent = `Testing ${node.binding?.method ?? 'GET'} ${ep}...`;
      try {
        const res = await fetch(ep, {
          method: node.binding?.method ?? 'GET',
          headers: node.binding?.authHeader ? { Authorization: node.binding.authHeader } : undefined,
        });
        const txt = await res.text();
        testOut.textContent = `HTTP ${res.status} ${res.statusText}\n${txt.slice(0, 420)}`;
      } catch (err) {
        testOut.textContent = `Request failed: ${err instanceof Error ? err.message : 'Network/CORS blocked'}`;
      }
    });

    testRow.append(testBtn, clearEpBtn);
    bindSec.content.append(testRow, testOut);
    body.appendChild(bindSec.root);

    // 9. Shared Header & Footer Sync
    const isTopLevelRegion = st.project.pages.some((pg) =>
      pg.root.children.some((top) => top.id === node.id)
    );
    const sharedRoleAttr = node.attrs['data-kaalon-shared-role'] as SharedRegionRole | undefined;
    const isRegionEligible =
      node.tag === 'header' ||
      node.tag === 'footer' ||
      node.tag === 'nav' ||
      Boolean(sharedRoleAttr) ||
      (isTopLevelRegion && node.tag === 'section');

    if (isRegionEligible) {
      const sharedSec = createCollapsibleSection(
        'Shared Header & Footer',
        'layers',
        openSections.shared,
        (o) => {
          setSectionOpen('shared', o);
        }
      );

      const isInstance = node.attrs['data-kaalon-shared-instance'] === 'true';
      const activeRole: SharedRegionRole | undefined =
        sharedRoleAttr ?? (node.tag === 'footer' ? 'footer' : node.tag === 'header' || node.tag === 'nav' ? 'header' : undefined);
      const regions = st.project.sharedRegions ?? {};

      if (isInstance && sharedRoleAttr) {
        const cfg = regions[sharedRoleAttr];
        const srcPage = cfg ? st.project.pages.find((p) => p.id === cfg.sourcePageId) : undefined;
        const badge = document.createElement('div');
        badge.className = 'backend-meta-box';
        badge.textContent = `Synced ${sharedRoleAttr.toUpperCase()} from "${srcPage?.name ?? 'Master Page'}" (${cfg?.locked ? 'Locked' : 'Unlocked'}). Edit Master to update across pages.`;
        sharedSec.content.appendChild(badge);

        if (cfg && srcPage) {
          const jumpBtn = document.createElement('button');
          jumpBtn.type = 'button';
          jumpBtn.className = 'tb-btn tb-btn-primary';
          jumpBtn.style.width = '100%';
          jumpBtn.style.justifyContent = 'center';
          jumpBtn.style.marginTop = '8px';
          jumpBtn.textContent = `Edit Master on ${srcPage.name}`;
          jumpBtn.addEventListener('click', () => {
            store.setActivePage(srcPage.id);
            store.selectNode(cfg.sourceNodeId);
          });
          sharedSec.content.appendChild(jumpBtn);
        }
      } else {
        const matchedRole = (['header', 'footer'] as SharedRegionRole[]).find(
          (r) => regions[r]?.sourcePageId === st.activePageId && regions[r]?.sourceNodeId === node.id
        );

        if (matchedRole && regions[matchedRole]) {
          const cfg = regions[matchedRole]!;
          const status = document.createElement('div');
          status.className = 'backend-meta-box';
          status.textContent =
            cfg.scope === 'all'
              ? `Master ${matchedRole.toUpperCase()} synced universally across all ${st.project.pages.length} pages.`
              : `Master ${matchedRole.toUpperCase()} synced to ${cfg.scope} (${cfg.pageIds.length} target pages).`;
          sharedSec.content.appendChild(status);

          sharedSec.content.appendChild(
            createSelectField(
              'Apply To Pages',
              cfg.scope,
              ['all', 'selected'],
              (v) => store.updateSharedRegion(matchedRole, { scope: v as 'all' | 'selected' })
            )
          );

          if (cfg.scope === 'selected') {
            const pagesList = document.createElement('div');
            pagesList.className = 'shared-pages-checklist';
            for (const pg of st.project.pages) {
              if (pg.id === cfg.sourcePageId) continue;
              const lbl = document.createElement('label');
              lbl.className = 'shared-page-check-item';
              const chk = document.createElement('input');
              chk.type = 'checkbox';
              chk.className = 'k-checkbox';
              chk.checked = cfg.pageIds.includes(pg.id);
              chk.addEventListener('change', () => {
                const next = chk.checked
                  ? [...cfg.pageIds, pg.id]
                  : cfg.pageIds.filter((id) => id !== pg.id);
                store.updateSharedRegion(matchedRole, { pageIds: next });
              });
              const txt = document.createElement('span');
              txt.textContent = `${pg.name} (${pg.filename})`;
              lbl.append(chk, txt);
              pagesList.appendChild(lbl);
            }
            sharedSec.content.appendChild(pagesList);
          }

          const lockRow = document.createElement('label');
          lockRow.className = 'logic-adv-switch-row';
          lockRow.style.margin = '6px 0';
          const lockTxt = document.createElement('span');
          lockTxt.textContent = 'Lock synced instances on other pages';
          const lockSw = document.createElement('input');
          lockSw.type = 'checkbox';
          lockSw.className = 'k-switch';
          lockSw.checked = cfg.locked;
          lockSw.addEventListener('change', () =>
            store.updateSharedRegion(matchedRole, { locked: lockSw.checked })
          );
          lockRow.append(lockTxt, lockSw);
          sharedSec.content.appendChild(lockRow);

          const stopBtn = document.createElement('button');
          stopBtn.type = 'button';
          stopBtn.className = 'tb-btn';
          stopBtn.style.width = '100%';
          stopBtn.style.justifyContent = 'center';
          stopBtn.textContent = `Stop Syncing ${matchedRole}`;
          stopBtn.addEventListener('click', () => store.clearSharedRegion(matchedRole));
          sharedSec.content.appendChild(stopBtn);
        } else {
          const roleRow = document.createElement('div');
          roleRow.className = 'prop-grid';
          const setAsHeader = document.createElement('button');
          setAsHeader.type = 'button';
          setAsHeader.className = activeRole === 'header' ? 'tb-btn tb-btn-primary' : 'tb-btn';
          setAsHeader.textContent = 'Sync as Header';
          setAsHeader.addEventListener('click', () =>
            store.setSharedRegion('header', {
              sourcePageId: st.activePageId,
              sourceNodeId: node.id,
              scope: 'all',
              pageIds: [],
              locked: true,
            })
          );
          const setAsFooter = document.createElement('button');
          setAsFooter.type = 'button';
          setAsFooter.className = activeRole === 'footer' ? 'tb-btn tb-btn-primary' : 'tb-btn';
          setAsFooter.textContent = 'Sync as Footer';
          setAsFooter.addEventListener('click', () =>
            store.setSharedRegion('footer', {
              sourcePageId: st.activePageId,
              sourceNodeId: node.id,
              scope: 'all',
              pageIds: [],
              locked: true,
            })
          );
          roleRow.append(setAsHeader, setAsFooter);
          sharedSec.content.appendChild(roleRow);
        }
      }

      body.appendChild(sharedSec.root);
    }
    if (sameNode) {
      body.scrollTop = prevScroll;
      if (focusKeyToRestore) {
        const nextFocus = body.querySelector<HTMLElement>(`[data-field-key="${CSS.escape(focusKeyToRestore)}"]`);
        if (nextFocus) nextFocus.focus();
      }
    }
  };

  render();
  store.subscribe(render);
  return aside;
}
