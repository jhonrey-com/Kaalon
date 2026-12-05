import {
  CONTAINER_TAGS,
  createBlockNode,
  getBlockDefinition,
  getSectionDefinition,
} from '../core/blocks';
import {
  DEVICE_PRESETS,
  detectHostOs,
  formatOsLabel,
  getDevicePreset,
  resolveEffectiveOs,
  type SimulatedOsMode,
} from '../core/devicePresets';
import { getEditionCapabilities } from '../core/edition';
import { detectEdition } from '../core/io';
import { loadSettings, saveSettings } from '../core/settings';
import type { KaalonStore } from '../core/state';
import type { CanvasZoom, WorkspaceMode } from '../core/types';
import type { EnterpriseModalTab } from './enterpriseModal';
import { createIcon, type IconName } from './icons';

export interface ContextMenuCallbacks {
  onNotify: (msg: string) => void;
  onOpenQuickInsert: () => void;
  onOpenLogicStudio: (stackId?: string) => void;
  onOpenEnterpriseModal: (tab?: EnterpriseModalTab) => void;
  onOpenSecurityModal: () => void;
  onToggleTerminal: () => void;
  onOpenSettings: () => void;
  onOpenPageEdit?: (pageId: string) => void;
  onInspectFile?: (filePath: string) => void;
  onOpenGuide?: (blockId: string) => void;
  onOpenServerModal?: () => void;
  onOpenExportKeyModal?: () => void;
  onOpenLivePreview?: () => void;
  onOpenFolder?: () => void;
  onSaveFolder?: () => void;
}

export function createStudioContextMenu(
  shell: HTMLElement,
  store: KaalonStore,
  callbacks: ContextMenuCallbacks
): { element: HTMLElement; close: () => void } {
  const edition = detectEdition();
  const caps = getEditionCapabilities();
  const menu = document.createElement('div');
  menu.className = 'kaalon-ctx-menu';
  menu.hidden = true;
  menu.role = 'menu';

  const close = () => {
    menu.hidden = true;
    menu.replaceChildren();
  };

  const makeBtn = (opts: {
    label: string;
    icon?: IconName;
    shortcut?: string;
    active?: boolean;
    danger?: boolean;
    disabled?: boolean;
    onClick: () => void;
  }): HTMLButtonElement => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'kaalon-ctx-item' +
      (opts.active ? ' is-active' : '') +
      (opts.danger ? ' is-danger' : '');
    btn.disabled = Boolean(opts.disabled);

    const left = document.createElement('span');
    left.className = 'kaalon-ctx-item-left';
    if (opts.icon) {
      left.appendChild(createIcon(opts.icon, 13));
    } else if (opts.active !== undefined) {
      const check = document.createElement('span');
      check.className = 'kaalon-ctx-check';
      check.textContent = opts.active ? '\u2713' : '';
      left.appendChild(check);
    }
    const lbl = document.createElement('span');
    lbl.textContent = opts.label;
    left.appendChild(lbl);
    btn.appendChild(left);

    if (opts.shortcut) {
      const sc = document.createElement('span');
      sc.className = 'kaalon-ctx-shortcut';
      sc.textContent = opts.shortcut;
      btn.appendChild(sc);
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      close();
      opts.onClick();
    });
    return btn;
  };

  const makeSep = () => {
    const s = document.createElement('div');
    s.className = 'kaalon-ctx-sep';
    return s;
  };

  const makeHead = (text: string) => {
    const h = document.createElement('div');
    h.className = 'kaalon-ctx-head';
    h.textContent = text;
    return h;
  };

  const makeSubmenu = (
    label: string,
    icon: IconName,
    populate: (panel: HTMLElement) => void
  ): HTMLElement => {
    const wrap = document.createElement('div');
    wrap.className = 'kaalon-ctx-subwrap';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'kaalon-ctx-item';
    const left = document.createElement('span');
    left.className = 'kaalon-ctx-item-left';
    left.appendChild(createIcon(icon, 13));
    const txt = document.createElement('span');
    txt.textContent = label;
    left.appendChild(txt);
    const arrow = document.createElement('span');
    arrow.className = 'kaalon-ctx-shortcut';
    arrow.textContent = '›';
    trigger.append(left, arrow);

    const sub = document.createElement('div');
    sub.className = 'kaalon-ctx-menu kaalon-ctx-submenu';
    sub.hidden = true;
    populate(sub);

    const openSub = () => {
      for (const other of menu.querySelectorAll<HTMLElement>('.kaalon-ctx-submenu')) {
        if (other !== sub) other.hidden = true;
      }
      sub.classList.remove('flip-left', 'flip-up');
      sub.hidden = false;
      const sRect = sub.getBoundingClientRect();
      if (sRect.right > window.innerWidth - 8) sub.classList.add('flip-left');
      if (sRect.bottom > window.innerHeight - 8) sub.classList.add('flip-up');
    };

    wrap.addEventListener('mouseenter', openSub);
    wrap.addEventListener('mouseleave', () => {
      sub.hidden = true;
    });
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sub.hidden) openSub();
      else sub.hidden = true;
    });

    wrap.append(trigger, sub);
    return wrap;
  };

  const placeAndShow = (clientX: number, clientY: number) => {
    menu.hidden = false;
    const rect = menu.getBoundingClientRect();
    const x = Math.max(8, Math.min(clientX, window.innerWidth - rect.width - 8));
    const y = Math.max(8, Math.min(clientY, window.innerHeight - rect.height - 8));
    menu.style.left = `${Math.round(x)}px`;
    menu.style.top = `${Math.round(y)}px`;
  };

  const populateInputFieldMenu = (field: HTMLInputElement | HTMLTextAreaElement) => {
    const start = field.selectionStart ?? 0;
    const end = field.selectionEnd ?? 0;
    const hasSel = end > start;
    const isReadonly = field.readOnly || field.disabled;

    menu.appendChild(makeHead('Text Field'));
    menu.append(
      makeBtn({
        label: 'Cut',
        shortcut: 'Ctrl+X',
        disabled: !hasSel || isReadonly,
        onClick: () => {
          const val = field.value.slice(start, end);
          void navigator.clipboard?.writeText(val).catch(() => {});
          field.setRangeText('', start, end, 'start');
          field.dispatchEvent(new Event('input', { bubbles: true }));
        },
      }),
      makeBtn({
        label: 'Copy',
        icon: 'copy',
        shortcut: 'Ctrl+C',
        disabled: !hasSel && !field.value,
        onClick: () => {
          const val = hasSel ? field.value.slice(start, end) : field.value;
          void navigator.clipboard?.writeText(val).catch(() => {});
          callbacks.onNotify('Copied to clipboard');
        },
      }),
      makeBtn({
        label: 'Paste',
        shortcut: 'Ctrl+V',
        disabled: isReadonly,
        onClick: async () => {
          try {
            const clip = await navigator.clipboard.readText();
            field.focus();
            field.setRangeText(clip, start, end, 'end');
            field.dispatchEvent(new Event('input', { bubbles: true }));
          } catch {
            callbacks.onNotify('Clipboard read blocked by browser');
          }
        },
      }),
      makeSep(),
      makeBtn({
        label: 'Select All',
        shortcut: 'Ctrl+A',
        disabled: !field.value,
        onClick: () => {
          field.focus();
          field.select();
        },
      }),
      makeBtn({
        label: 'Clear Value',
        danger: true,
        disabled: !field.value || isReadonly,
        onClick: () => {
          field.value = '';
          field.dispatchEvent(new Event('input', { bubbles: true }));
        },
      })
    );
  };

  shell.addEventListener('contextmenu', (e) => {
    const rawTarget = e.target as HTMLElement | null;
    if (!rawTarget) return;

    // Immediately replace any already-open dropdown with zero delay
    close();
    e.preventDefault();

    // 1. Custom menu for editable inputs / textareas (skip un-focused canvas input guards)
    const inputField = rawTarget.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    const isCanvasGuardedInput = Boolean(
      inputField?.classList.contains('kaalon-canvas-input-guard') &&
        !inputField.classList.contains('is-inline-editing')
    );
    if (inputField && !isCanvasGuardedInput) {
      populateInputFieldMenu(inputField);
      placeAndShow(e.clientX, e.clientY);
      return;
    }

    const st = store.getState();

    // 2. Pages & Files Left-Drawer Custom Menus
    const pageCard = rawTarget.closest<HTMLElement>('.page-card-row[data-page-id]');
    if (pageCard?.dataset.pageId) {
      const pid = pageCard.dataset.pageId;
      const targetPage = st.project.pages.find((p) => p.id === pid);
      if (targetPage) {
        menu.appendChild(makeHead(`Page: ${targetPage.name}`));
        menu.append(
          makeBtn({
            label: 'Open Page in Canvas',
            icon: 'files',
            active: st.activePageId === pid,
            onClick: () => store.setActivePage(pid),
          }),
          makeBtn({
            label: 'Edit Page & Route...',
            icon: 'settings',
            onClick: () => callbacks.onOpenPageEdit?.(pid),
          }),
          makeBtn({
            label: 'Duplicate Page',
            icon: 'copy',
            disabled: st.project.pages.length >= caps.maxPages,
            onClick: () => store.duplicatePage(pid),
          }),
          makeSep(),
          makeBtn({
            label: 'Site Suite (SEO & Access)',
            icon: 'layers',
            onClick: () => callbacks.onOpenEnterpriseModal('seo'),
          }),
          makeBtn({
            label: 'Delete Page',
            icon: 'trash',
            danger: true,
            disabled: st.project.pages.length <= 1,
            onClick: () => store.deletePage(pid),
          })
        );
        placeAndShow(e.clientX, e.clientY);
        return;
      }
    }

    const fileRow = rawTarget.closest<HTMLElement>('.file-row[data-file-path]');
    if (fileRow?.dataset.filePath) {
      const fPath = fileRow.dataset.filePath;
      menu.appendChild(makeHead(`File: ${fPath}`));
      menu.append(
        makeBtn({
          label: 'Inspect in Code Panel',
          icon: 'code',
          onClick: () => callbacks.onInspectFile?.(fPath),
        }),
        makeBtn({
          label: 'Copy File Path',
          icon: 'copy',
          onClick: () => {
            void navigator.clipboard?.writeText(fPath).catch(() => {});
            callbacks.onNotify(`Copied ${fPath}`);
          },
        }),
        makeSep(),
        makeBtn({
          label: 'Export Encrypted .kaalon',
          icon: 'export',
          shortcut: 'Ctrl+S',
          onClick: () => callbacks.onOpenExportKeyModal?.(),
        })
      );
      placeAndShow(e.clientX, e.clientY);
      return;
    }

    // 2b. Palette Section / Element Card Custom Menu
    const paletteCard = rawTarget.closest<HTMLElement>('.section-card[data-block-id], .block-tile[data-block-id]');
    if (paletteCard?.dataset.blockId) {
      const blkId = paletteCard.dataset.blockId;
      const secDef = getSectionDefinition(blkId);
      const blkDef = getBlockDefinition(blkId);
      const defLabel = secDef?.label ?? blkDef?.label ?? blkId;
      const kindLbl = secDef ? 'Section' : 'Element';
      const activePage = store.getActivePage();
      const selNode = store.getSelectedNode();
      const canInsertInside = Boolean(
        selNode &&
          selNode.id !== activePage.root.id &&
          (CONTAINER_TAGS.has(selNode.tag.toLowerCase()) || getBlockDefinition(selNode.id)?.canHaveChildren)
      );

      const insertPaletteBlock = (where: 'target' | 'top' | 'bottom') => {
        const created = createBlockNode(blkId);
        if (!created) return;
        if (where === 'top') {
          store.insertNode(created, activePage.root.id, 0);
        } else if (where === 'bottom') {
          store.insertNode(created, activePage.root.id);
        } else {
          store.insertNode(created, canInsertInside && selNode ? selNode.id : activePage.root.id);
        }
        callbacks.onNotify(`Inserted ${defLabel}`);
      };

      menu.appendChild(makeHead(`${kindLbl}: ${defLabel}`));
      menu.append(
        makeBtn({
          label: canInsertInside ? 'Insert Inside Selected' : 'Insert at Page Root',
          icon: secDef ? 'section' : 'blocks',
          onClick: () => insertPaletteBlock('target'),
        }),
        makeBtn({
          label: 'Insert at Top of Page',
          icon: 'up',
          onClick: () => insertPaletteBlock('top'),
        }),
        makeBtn({
          label: 'Insert at Bottom of Page',
          icon: 'down',
          onClick: () => insertPaletteBlock('bottom'),
        }),
        makeSep(),
        makeBtn({
          label: 'Copy Block ID',
          icon: 'copy',
          onClick: () => {
            void navigator.clipboard?.writeText(blkId).catch(() => {});
            callbacks.onNotify(`Copied ${blkId}`);
          },
        }),
        makeBtn({
          label: 'Open Guide & Docs',
          icon: 'book',
          onClick: () => callbacks.onOpenGuide?.(blkId),
        })
      );
      placeAndShow(e.clientX, e.clientY);
      return;
    }

    // 2c. Media Library Card Custom Menu
    const mediaCard = rawTarget.closest<HTMLElement>('.media-lib-card[data-media-id]');
    if (mediaCard?.dataset.mediaId) {
      const mid = mediaCard.dataset.mediaId;
      const item = (st.project.mediaLibrary ?? []).find((m) => m.id === mid);
      if (item) {
        const activePage = store.getActivePage();
        const selNode = store.getSelectedNode();
        const hasSelTarget = Boolean(selNode && selNode.id !== activePage.root.id);
        menu.appendChild(makeHead(`Media: ${item.name}`));
        menu.append(
          makeBtn({
            label: 'Insert on Canvas',
            icon: 'image',
            onClick: () => {
              const blk = item.kind === 'image' ? 'image' : item.kind === 'embed' ? 'youtube-player' : 'video';
              const node = createBlockNode(blk);
              if (!node) return;
              node.attrs.src = item.src;
              if (item.alt) node.attrs.alt = item.alt;
              node.label = item.name;
              store.insertNode(node);
              callbacks.onNotify(`Inserted ${item.name} from Media Library`);
            },
          }),
          makeBtn({
            label: 'Apply to Selected Element',
            icon: 'layers',
            disabled: !hasSelTarget,
            onClick: () => {
              if (!selNode) return;
              const tag = selNode.tag.toLowerCase();
              if (tag === 'img' || tag === 'video' || tag === 'iframe' || tag === 'audio' || tag === 'source') {
                store.updateNodeAttr(selNode.id, 'src', item.src);
                if (tag === 'img' && item.alt) store.updateNodeAttr(selNode.id, 'alt', item.alt);
              } else {
                const safeSrc = item.src.replace(/"/g, '%22');
                store.updateNodeStyles(selNode.id, st.viewportMode, {
                  'background-image': `url("${safeSrc}")`,
                  'background-size': 'cover',
                  'background-position': 'center',
                });
              }
              callbacks.onNotify(`Applied ${item.name} to selection`);
            },
          }),
          makeBtn({
            label: 'Copy Media URL',
            icon: 'copy',
            onClick: () => {
              void navigator.clipboard?.writeText(item.src).catch(() => {});
              callbacks.onNotify(`Copied media URL for ${item.name}`);
            },
          }),
          makeSep(),
          makeBtn({
            label: 'Remove from Library',
            icon: 'trash',
            danger: true,
            onClick: () => {
              store.removeMediaLibraryItem(item.id);
              callbacks.onNotify(`Removed ${item.name}`);
            },
          })
        );
        placeAndShow(e.clientX, e.clientY);
        return;
      }
    }

    // 2d. Logic Board Block & Stack Custom Menus
    const logicBlock = rawTarget.closest<HTMLElement>('.puzzle-block[data-stack-id][data-block-id]');
    if (logicBlock?.dataset.stackId && logicBlock.dataset.blockId) {
      const sid = logicBlock.dataset.stackId;
      const bid = logicBlock.dataset.blockId;
      menu.appendChild(makeHead('Logic Block'));
      menu.append(
        makeBtn({
          label: 'Move Block Up',
          icon: 'up',
          onClick: () => store.moveLogicBlock(sid, bid, -1),
        }),
        makeBtn({
          label: 'Move Block Down',
          icon: 'down',
          onClick: () => store.moveLogicBlock(sid, bid, 1),
        }),
        makeBtn({
          label: 'Duplicate Stack',
          icon: 'copy',
          onClick: () => store.duplicateLogicStack(sid),
        }),
        makeSep(),
        makeBtn({
          label: 'Delete Block',
          icon: 'trash',
          danger: true,
          onClick: () => store.removeLogicBlock(sid, bid),
        })
      );
      placeAndShow(e.clientX, e.clientY);
      return;
    }

    const logicStackEl = rawTarget.closest<HTMLElement>('.puzzle-stack-container[data-stack-id]');
    if (logicStackEl?.dataset.stackId) {
      const sid = logicStackEl.dataset.stackId;
      const stack = (st.project.logicStacks ?? []).find((s) => s.id === sid);
      if (stack) {
        const isEnabled = stack.enabled !== false;
        menu.appendChild(makeHead(`Logic Stack: ${stack.name}`));
        menu.append(
          makeBtn({
            label: isEnabled ? 'Disable Stack' : 'Enable Stack',
            icon: isEnabled ? 'eye-off' : 'eye',
            onClick: () => store.updateLogicStackMeta(sid, { enabled: !isEnabled }),
          }),
          makeBtn({
            label: 'Duplicate Stack',
            icon: 'copy',
            onClick: () => store.duplicateLogicStack(sid),
          }),
          makeSep(),
          makeBtn({
            label: 'Delete Stack',
            icon: 'trash',
            danger: true,
            onClick: () => store.removeLogicStack(sid),
          })
        );
        placeAndShow(e.clientX, e.clientY);
        return;
      }
    }

    // 3. Section Page Context Menus (Site Suite, Settings, Security, AI Studio, Brand Studio)
    if (st.studioView !== 'editor') {
      const viewTitles: Record<string, string> = {
        suite: 'Site Suite',
        settings: 'Settings',
        security: 'Security Scanner',
        ai: 'AI Studio',
        brand: 'Brand Vector Studio',
        dashboard: 'Dashboard',
        guide: 'Reference Guide',
        setup: 'Workspace Setup',
      };
      menu.appendChild(makeHead(viewTitles[st.studioView] || 'Studio View'));

      if (st.studioView === 'suite') {
        menu.append(
          makeBtn({
            label: 'Design Tokens & Palettes',
            icon: 'layers',
            onClick: () => callbacks.onOpenEnterpriseModal('tokens'),
          }),
          makeBtn({
            label: 'Visitor Right-Click Customizer',
            icon: 'layout',
            onClick: () => callbacks.onOpenEnterpriseModal('context-menu'),
          }),
          makeBtn({
            label: '.kaalon Protection & IP',
            icon: 'key',
            onClick: () => callbacks.onOpenEnterpriseModal('archive-protection'),
          }),
          makeBtn({
            label: 'SEO & Redirects',
            icon: 'globe',
            onClick: () => callbacks.onOpenEnterpriseModal('seo'),
          }),
          makeSep()
        );
      } else if (st.studioView === 'security') {
        menu.append(
          makeBtn({
            label: 'Open Security Settings',
            icon: 'settings',
            onClick: callbacks.onOpenSettings,
          }),
          makeBtn({
            label: 'Open Site Protection & IP',
            icon: 'key',
            onClick: () => callbacks.onOpenEnterpriseModal('archive-protection'),
          }),
          makeSep()
        );
      } else if (st.studioView === 'ai') {
        menu.append(
          makeBtn({
            label: 'New Chat Session',
            icon: 'flash',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:ai-action', { detail: { action: 'new-session' } })),
          }),
          makeBtn({
            label: 'Focus Prompt Input',
            icon: 'message',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:ai-action', { detail: { action: 'focus-prompt' } })),
          }),
          makeSep(),
          makeBtn({
            label: 'Configure AI Keys & Limits',
            icon: 'settings',
            onClick: callbacks.onOpenSettings,
          }),
          makeBtn({
            label: 'Open Security Scanner',
            icon: 'shield',
            onClick: callbacks.onOpenSecurityModal,
          }),
          makeSep()
        );
      } else if (st.studioView === 'brand') {
        menu.append(
          makeBtn({
            label: 'Add Rectangle',
            icon: 'shape-rect',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'add-rect' } })),
          }),
          makeBtn({
            label: 'Add Circle',
            icon: 'shape-ellipse',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'add-circle' } })),
          }),
          makeBtn({
            label: 'Add Text',
            icon: 'type-tool',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'add-text' } })),
          }),
          makeSep(),
          makeBtn({
            label: 'Undo Vector Action',
            icon: 'undo',
            shortcut: 'Ctrl+Z',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'undo' } })),
          }),
          makeBtn({
            label: 'Redo Vector Action',
            icon: 'redo',
            shortcut: 'Ctrl+Y',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'redo' } })),
          }),
          makeSep(),
          makeBtn({
            label: 'Export SVG',
            icon: 'export',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'export-svg' } })),
          }),
          makeBtn({
            label: 'Export PNG (2x)',
            icon: 'image',
            onClick: () => window.dispatchEvent(new CustomEvent('kaalon:brand-action', { detail: { action: 'export-png-2x' } })),
          }),
          makeSep()
        );
      } else if (st.studioView === 'settings') {
        menu.append(
          makeBtn({
            label: 'Open Site Suite',
            icon: 'layers',
            onClick: () => callbacks.onOpenEnterpriseModal(),
          }),
          makeBtn({
            label: 'Open Security Scanner',
            icon: 'shield',
            onClick: callbacks.onOpenSecurityModal,
          }),
          makeSep()
        );
      }

      menu.append(
        makeBtn({
          label: st.theme === 'obsidian' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
          icon: st.theme === 'obsidian' ? 'sun' : 'moon',
          onClick: () => store.setTheme(st.theme === 'obsidian' ? 'light' : 'obsidian'),
        }),
        makeBtn({
          label: 'Return to Canvas Editor',
          icon: 'layout',
          onClick: () => store.setStudioView('editor'),
        })
      );
      placeAndShow(e.clientX, e.clientY);
      return;
    }

    // 4. Canvas Element / Layer Row / Board Context Menu
    const nodeEl = rawTarget.closest<HTMLElement>('.kaalon-node[data-kaalon-id]');
    const layerRow = rawTarget.closest<HTMLElement>('.layer-row[data-layer-id]');
    const targetNodeId = nodeEl?.dataset.kaalonId || layerRow?.dataset.layerId;
    if (targetNodeId && targetNodeId !== st.selectedNodeId) {
      store.selectNode(targetNodeId);
    }

    const fresh = store.getState();
    const selectedNode = store.getSelectedNode();
    const page = store.getActivePage();
    const hasElement = Boolean(selectedNode && selectedNode.id !== page.root.id);
    const isLocked = selectedNode?.attrs['data-kaalon-locked'] === 'true';
    const isHiddenNode = selectedNode?.attrs['data-kaalon-hidden'] === 'true';
    const curPreset = getDevicePreset(fresh.devicePreset);
    const effectiveOs = resolveEffectiveOs(fresh.simulatedOs, fresh.devicePreset);
    const detectedOs = detectHostOs();
    const settings = loadSettings();

    if (hasElement && selectedNode) {
      menu.appendChild(makeHead(`${selectedNode.label || `<${selectedNode.tag}>`}`));
      if (!selectedNode.customCode && selectedNode.children.length === 0) {
        menu.appendChild(
          makeBtn({
            label: selectedNode.tag.toLowerCase() === 'input' ? 'Edit Placeholder / Value' : 'Edit Text Inline',
            icon: 'heading',
            shortcut: 'DblClick',
            disabled: isLocked,
            onClick: () => {
              const target = document.querySelector<HTMLElement>(
                `[data-kaalon-id="${CSS.escape(selectedNode.id)}"]`
              );
              target?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            },
          })
        );
      }
      menu.append(
        makeBtn({
          label: 'Duplicate',
          icon: 'copy',
          shortcut: 'Ctrl+D',
          onClick: () => store.duplicateNode(selectedNode.id),
        }),
        makeSubmenu('Arrange & Layer', 'layers', (sub) => {
          sub.append(
            makeBtn({
              label: 'Move Up',
              icon: 'up',
              disabled: isLocked,
              onClick: () => store.nudgeNode(selectedNode.id, -1),
            }),
            makeBtn({
              label: 'Move Down',
              icon: 'down',
              disabled: isLocked,
              onClick: () => store.nudgeNode(selectedNode.id, 1),
            }),
            makeSep(),
            makeBtn({
              label: isHiddenNode ? 'Show Element' : 'Hide Element',
              icon: isHiddenNode ? 'eye' : 'eye-off',
              onClick: () => store.toggleNodeHidden(selectedNode.id),
            }),
            makeBtn({
              label: isLocked ? 'Unlock Element' : 'Lock Element',
              icon: isLocked ? 'unlock' : 'lock',
              onClick: () => store.toggleNodeLocked(selectedNode.id),
            }),
            makeBtn({
              label: 'Save as Reusable Component',
              icon: 'layers',
              onClick: () => {
                const cmp = store.saveReusableComponent(selectedNode.label || selectedNode.tag, 'Custom', '', selectedNode);
                callbacks.onNotify(`Saved component "${cmp.name}"`);
              },
            })
          );
        }),
        makeBtn({
          label: 'Edit Visual Logic',
          icon: 'code',
          onClick: () => callbacks.onOpenLogicStudio(),
        }),
        makeBtn({
          label: 'Delete Element',
          icon: 'trash',
          shortcut: 'Del',
          danger: true,
          disabled: isLocked,
          onClick: () => store.removeNode(selectedNode.id),
        }),
        makeSep()
      );
    }

    menu.append(
      makeBtn({
        label: 'Undo',
        icon: 'undo',
        shortcut: 'Ctrl+Z',
        disabled: !store.canUndo(),
        onClick: () => store.undo(),
      }),
      makeBtn({
        label: 'Redo',
        icon: 'redo',
        shortcut: 'Ctrl+Y',
        disabled: !store.canRedo(),
        onClick: () => store.redo(),
      }),
      makeBtn({
        label: 'Quick Insert Element...',
        icon: 'quick-insert',
        shortcut: 'Ctrl+Shift+K',
        onClick: callbacks.onOpenQuickInsert,
      }),
      makeSep(),
      makeSubmenu(`Screen (${curPreset.label})`, 'desktop', (sub) => {
        for (const cat of ['Desktop', 'Tablet', 'Phone'] as const) {
          sub.appendChild(makeHead(cat));
          for (const p of DEVICE_PRESETS.filter((d) => d.category === cat)) {
            sub.appendChild(
              makeBtn({
                label: p.width > 0 ? `${p.label} (${p.width}×${p.height})` : `${p.label} (Fluid)`,
                active: fresh.devicePreset === p.id,
                onClick: () => store.setDevicePreset(p.id),
              })
            );
          }
        }
        sub.append(
          makeSep(),
          makeBtn({
            label: `Orientation: ${fresh.deviceOrientation === 'portrait' ? 'Portrait' : 'Landscape'}`,
            disabled: curPreset.form === 'desktop' && fresh.devicePreset !== 'custom',
            onClick: () => store.toggleDeviceOrientation(),
          }),
          makeBtn({
            label: `OS Simulation: ${formatOsLabel(effectiveOs)}`,
            onClick: () => {
              const list: SimulatedOsMode[] = ['auto', 'windows', 'macos', 'ios', 'android', 'linux'];
              store.setSimulatedOs(list[(list.indexOf(fresh.simulatedOs) + 1) % list.length]);
            },
          }),
          makeBtn({
            label: `Host OS: ${formatOsLabel(detectedOs)}`,
            disabled: true,
            onClick: () => {},
          })
        );
      }),
      makeSubmenu('Workspace & Tools', 'layout', (sub) => {
        for (const wm of [
          { id: 'canvas' as WorkspaceMode, label: 'Design Canvas' },
          { id: 'split' as WorkspaceMode, label: 'Split HTML/CSS/JS' },
          { id: 'full' as WorkspaceMode, label: 'Focus Stage' },
        ]) {
          sub.appendChild(
            makeBtn({
              label: wm.label,
              active: fresh.workspaceMode === wm.id,
              onClick: () => store.setWorkspaceMode(wm.id),
            })
          );
        }
        sub.append(makeSep());
        for (const z of [
          { v: 'fit' as CanvasZoom, l: 'Zoom: Auto-Fit' },
          { v: 1 as CanvasZoom, l: 'Zoom: 100%' },
          { v: 0.75 as CanvasZoom, l: 'Zoom: 75%' },
        ]) {
          sub.appendChild(
            makeBtn({
              label: z.l,
              active: fresh.canvasZoom === z.v,
              onClick: () => store.setCanvasZoom(z.v),
            })
          );
        }
        sub.append(
          makeSep(),
          makeBtn({
            label: fresh.theme === 'obsidian' ? 'Light Studio Theme' : 'Dark Studio Theme',
            icon: fresh.theme === 'obsidian' ? 'sun' : 'moon',
            onClick: () => store.setTheme(fresh.theme === 'obsidian' ? 'light' : 'obsidian'),
          }),
          makeBtn({
            label: settings.studioDensity === 'compact' ? 'Comfortable Density' : 'Compact Density',
            onClick: () => {
              const next = settings.studioDensity === 'compact' ? 'comfortable' : 'compact';
              saveSettings({ studioDensity: next });
              callbacks.onNotify(`Studio density: ${next}`);
            },
          })
        );
      }),
      makeSep()
    );

    if (edition === 'desktop') {
      menu.append(
        makeBtn({
          label: 'Site Suite',
          icon: 'layers',
          shortcut: 'Ctrl+Shift+E',
          onClick: () => callbacks.onOpenEnterpriseModal(),
        }),
        makeBtn({
          label: 'Host Server / Preview',
          icon: 'server',
          onClick: () => callbacks.onOpenServerModal?.(),
        }),
        makeBtn({
          label: 'Security Scanner',
          icon: 'shield',
          onClick: callbacks.onOpenSecurityModal,
        }),
        makeBtn({
          label: 'Settings',
          icon: 'settings',
          shortcut: 'Ctrl+,',
          onClick: callbacks.onOpenSettings,
        })
      );
    } else {
      menu.append(
        makeBtn({
          label: 'Live Preview',
          icon: 'play',
          onClick: () => callbacks.onOpenLivePreview?.(),
        }),
        makeBtn({
          label: 'Export .kaalon',
          icon: 'export',
          shortcut: 'Ctrl+S',
          onClick: () => callbacks.onOpenExportKeyModal?.(),
        }),
        makeBtn({
          label: 'Site Suite',
          icon: 'layers',
          shortcut: 'Ctrl+Shift+E',
          onClick: () => callbacks.onOpenEnterpriseModal(),
        }),
        makeBtn({
          label: 'Settings',
          icon: 'settings',
          shortcut: 'Ctrl+,',
          onClick: callbacks.onOpenSettings,
        })
      );
    }

    placeAndShow(e.clientX, e.clientY);
  });

  document.addEventListener('mousedown', (e) => {
    if (e.button === 2) return;
    const t = e.target as Node | null;
    if (t && menu.contains(t)) return;
    close();
  });
  window.addEventListener('resize', close);
  window.addEventListener('blur', close);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  return { element: menu, close };
}
