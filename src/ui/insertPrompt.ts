import { CONTAINER_TAGS, createBlockNode } from '../core/blocks';
import { findParentById, type KaalonStore } from '../core/state';

export function openInsertPlacementPrompt(opts: {
  blockId: string;
  label: string;
  isSection: boolean;
  store: KaalonStore;
  onNotify?: (msg: string) => void;
}): void {
  const { blockId, label, isSection, store, onNotify } = opts;
  const page = store.getActivePage();
  const selected = store.getSelectedNode();
  const hasBoardSelection = Boolean(selected && selected.id !== page.root.id);

  const existing = document.querySelector('.kaalon-insert-prompt-backdrop');
  existing?.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop kaalon-insert-prompt-backdrop';

  const modal = document.createElement('div');
  modal.className = 'studio-modal insert-prompt-modal';
  modal.role = 'dialog';
  modal.ariaModal = 'true';

  const head = document.createElement('div');
  head.className = 'studio-modal-header';
  const title = document.createElement('strong');
  title.textContent = `Place "${label}"`;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Cancel';
  head.append(title, closeBtn);

  const body = document.createElement('div');
  body.className = 'studio-modal-body insert-prompt-body';

  const desc = document.createElement('p');
  desc.className = 'insert-prompt-desc';
  desc.textContent = hasBoardSelection
    ? `Selected on board: "${selected!.label || `<${selected!.tag}>`}". Choose where to insert "${label}".`
    : `No element is currently selected on the board. Choose page placement or cancel to disregard.`;

  const actions = document.createElement('div');
  actions.className = 'insert-prompt-actions';

  const close = () => {
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  window.addEventListener('keydown', onKey);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  const commit = (mode: 'before' | 'inside' | 'after' | 'top' | 'bottom') => {
    const node = createBlockNode(blockId);
    if (!node) {
      close();
      return;
    }
    const freshPage = store.getActivePage();
    if (mode === 'top') {
      store.insertNode(node, freshPage.root.id, 0);
      onNotify?.(`Added "${label}" at top of page`);
      close();
      return;
    }
    if (mode === 'bottom') {
      store.insertNode(node, freshPage.root.id, freshPage.root.children.length);
      onNotify?.(`Added "${label}" at bottom of page`);
      close();
      return;
    }
    if (selected) {
      if (mode === 'inside' && CONTAINER_TAGS.has(selected.tag) && !selected.customCode) {
        store.insertNode(node, selected.id);
        onNotify?.(`Added "${label}" inside ${selected.label}`);
        close();
        return;
      }
      const parentInfo = findParentById(freshPage.root, selected.id);
      if (parentInfo) {
        const idx = mode === 'before' ? parentInfo.index : parentInfo.index + 1;
        store.insertNode(node, parentInfo.parent.id, idx);
        onNotify?.(`Added "${label}" ${mode} ${selected.label}`);
        close();
        return;
      }
    }
    store.insertNode(node, freshPage.root.id);
    onNotify?.(`Added "${label}" to page`);
    close();
  };

  const addChoice = (text: string, mode: 'before' | 'inside' | 'after' | 'top' | 'bottom', primary = false) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tb-btn' + (primary ? ' primary-btn' : '');
    btn.textContent = text;
    btn.addEventListener('click', () => commit(mode));
    actions.appendChild(btn);
  };

  if (hasBoardSelection && selected) {
    const selName = selected.label || `<${selected.tag}>`;
    addChoice(`Before ${selName}`, 'before');
    if (!isSection && CONTAINER_TAGS.has(selected.tag) && !selected.customCode) {
      addChoice(`Inside ${selName}`, 'inside', true);
    }
    addChoice(`After ${selName}`, 'after', isSection);
  }

  addChoice('Top of Page', 'top');
  addChoice('Bottom of Page', 'bottom', !hasBoardSelection);

  const discardBtn = document.createElement('button');
  discardBtn.type = 'button';
  discardBtn.className = 'tb-btn tb-flat';
  discardBtn.textContent = 'Disregard';
  discardBtn.addEventListener('click', close);
  actions.appendChild(discardBtn);

  body.append(desc, actions);
  modal.append(head, body);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
}
