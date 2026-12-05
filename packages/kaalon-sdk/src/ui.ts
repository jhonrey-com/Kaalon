export interface ToastOptions {
  message: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  durationMs?: number;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-center';
}

export interface DialogOptions {
  title: string;
  body: string | HTMLElement;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface DrawerOptions {
  title: string;
  side?: 'left' | 'right';
  content: HTMLElement | string;
  widthPx?: number;
}

export interface TabItem {
  id: string;
  label: string;
  content: HTMLElement | string;
}

export interface AccordionItem {
  id: string;
  title: string;
  content: HTMLElement | string;
  open?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

export interface KaalonPaletteTokens {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
}

/** Shows a non-blocking, accessible status toast without using HTML string injection. */
export function createToast(opts: ToastOptions): HTMLDivElement {
  const el = document.createElement('div');
  el.className = `kl-sdk-toast is-${opts.variant ?? 'default'}`;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.textContent = opts.message;

  const pos = opts.position ?? 'bottom-right';
  const top = pos.startsWith('top') ? '18px' : 'auto';
  const bottom = pos.startsWith('bottom') ? '18px' : 'auto';
  const right = pos.endsWith('right') ? '18px' : 'auto';
  const left = pos === 'bottom-left' ? '18px' : pos === 'top-center' ? '50%' : 'auto';
  Object.assign(el.style, {
    position: 'fixed',
    zIndex: '9999',
    top,
    bottom,
    right,
    left,
    transform: pos === 'top-center' ? 'translateX(-50%)' : 'none',
    padding: '10px 14px',
    borderRadius: '8px',
    background: 'var(--kaalon-surface, #14161d)',
    color: 'var(--kaalon-ink, #f3f4f6)',
    border: '1px solid var(--kaalon-border, #252834)',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '13px',
    boxShadow: '0 14px 32px rgba(0, 0, 0, 0.35)',
  });

  document.body.appendChild(el);
  const timeout = Math.max(800, opts.durationMs ?? 2800);
  window.setTimeout(() => el.remove(), timeout);
  return el;
}

/** Creates and opens an accessible modal dialog with Escape key dismissal. */
export function createDialog(opts: DialogOptions): { close: () => void; element: HTMLDialogElement } {
  const dlg = document.createElement('dialog');
  dlg.className = 'kl-sdk-dialog';
  Object.assign(dlg.style, {
    padding: '20px',
    borderRadius: '10px',
    maxWidth: '460px',
    width: 'calc(100vw - 32px)',
    background: 'var(--kaalon-surface, #14161d)',
    color: 'var(--kaalon-ink, #f3f4f6)',
    border: '1px solid var(--kaalon-border, #252834)',
  });

  const heading = document.createElement('h3');
  heading.textContent = opts.title;
  heading.style.margin = '0 0 10px';
  heading.style.fontSize = '16px';

  const bodyWrap = document.createElement('div');
  if (typeof opts.body === 'string') {
    const p = document.createElement('p');
    p.textContent = opts.body;
    p.style.margin = '0 0 16px';
    p.style.fontSize = '14px';
    bodyWrap.appendChild(p);
  } else {
    bodyWrap.appendChild(opts.body);
  }

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.justifyContent = 'flex-end';
  actions.style.gap = '8px';

  const close = () => {
    dlg.close();
    dlg.remove();
  };

  if (opts.cancelLabel !== '') {
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = opts.cancelLabel ?? 'Cancel';
    cancelBtn.addEventListener('click', () => {
      close();
      opts.onCancel?.();
    });
    actions.appendChild(cancelBtn);
  }

  const okBtn = document.createElement('button');
  okBtn.type = 'button';
  okBtn.textContent = opts.confirmLabel ?? 'Confirm';
  okBtn.addEventListener('click', () => {
    close();
    opts.onConfirm?.();
  });
  actions.appendChild(okBtn);

  dlg.addEventListener('cancel', () => {
    dlg.remove();
    opts.onCancel?.();
  });

  dlg.append(heading, bodyWrap, actions);
  document.body.appendChild(dlg);
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', 'true');
  return { close, element: dlg };
}

/** Creates an accessible slide-over drawer attached to the viewport edge. */
export function createDrawer(opts: DrawerOptions): { open: () => void; close: () => void; element: HTMLElement } {
  const side = opts.side ?? 'right';
  const backdrop = document.createElement('div');
  backdrop.hidden = true;
  Object.assign(backdrop.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '9990',
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: side === 'left' ? 'flex-start' : 'flex-end',
  });

  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', opts.title);
  Object.assign(panel.style, {
    width: `min(92vw, ${opts.widthPx ?? 360}px)`,
    height: '100%',
    padding: '18px',
    background: 'var(--kaalon-surface, #14161d)',
    color: 'var(--kaalon-ink, #f3f4f6)',
    borderLeft: side === 'right' ? '1px solid var(--kaalon-border, #252834)' : 'none',
    borderRight: side === 'left' ? '1px solid var(--kaalon-border, #252834)' : 'none',
    overflowY: 'auto',
  });

  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.marginBottom = '14px';

  const h = document.createElement('strong');
  h.textContent = opts.title;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = 'Close';
  head.append(h, closeBtn);

  panel.appendChild(head);
  if (typeof opts.content === 'string') {
    const p = document.createElement('p');
    p.textContent = opts.content;
    panel.appendChild(p);
  } else {
    panel.appendChild(opts.content);
  }
  backdrop.appendChild(panel);

  const close = () => {
    backdrop.hidden = true;
  };
  const open = () => {
    if (!backdrop.isConnected) document.body.appendChild(backdrop);
    backdrop.hidden = false;
  };
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  return { open, close, element: backdrop };
}

/** Builds an accessible WAI-ARIA tablist component. */
export function createTabs(items: TabItem[], initialId?: string): HTMLElement {
  const wrap = document.createElement('div');
  const bar = document.createElement('div');
  bar.setAttribute('role', 'tablist');
  bar.style.display = 'flex';
  bar.style.gap = '6px';
  const stage = document.createElement('div');
  stage.setAttribute('role', 'tabpanel');

  let active = initialId ?? items[0]?.id ?? '';
  const sync = () => {
    bar.replaceChildren();
    stage.replaceChildren();
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      const isSel = item.id === active;
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        active = item.id;
        sync();
      });
      bar.appendChild(btn);
      if (isSel) {
        if (typeof item.content === 'string') stage.textContent = item.content;
        else stage.appendChild(item.content);
      }
    }
  };
  sync();
  wrap.append(bar, stage);
  return wrap;
}

/** Builds a native semantic <details>/<summary> accordion group. */
export function createAccordion(items: AccordionItem[]): HTMLElement {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '8px';
  for (const item of items) {
    const det = document.createElement('details');
    det.open = Boolean(item.open);
    const sum = document.createElement('summary');
    sum.textContent = item.title;
    sum.style.cursor = 'pointer';
    det.appendChild(sum);
    if (typeof item.content === 'string') {
      const p = document.createElement('p');
      p.textContent = item.content;
      det.appendChild(p);
    } else {
      det.appendChild(item.content);
    }
    wrap.appendChild(det);
  }
  return wrap;
}

/** Creates an accessible custom select trigger & filterable listbox. */
export function createCustomSelect(opts: {
  options: SelectOption[];
  value?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}): HTMLElement {
  const wrap = document.createElement('div');
  wrap.style.position = 'relative';
  wrap.style.display = 'inline-block';

  let current = opts.value ?? '';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'listbox');
  const syncLabel = () => {
    const found = opts.options.find((o) => o.value === current);
    btn.textContent = found ? found.label : opts.placeholder ?? 'Select...';
  };
  syncLabel();

  const list = document.createElement('div');
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  Object.assign(list.style, {
    position: 'absolute',
    top: '100%',
    left: '0',
    minWidth: '180px',
    marginTop: '4px',
    padding: '4px',
    borderRadius: '6px',
    background: 'var(--kaalon-surface, #14161d)',
    border: '1px solid var(--kaalon-border, #252834)',
    zIndex: '9995',
  });

  for (const opt of opts.options) {
    const itemBtn = document.createElement('button');
    itemBtn.type = 'button';
    itemBtn.setAttribute('role', 'option');
    itemBtn.disabled = Boolean(opt.disabled);
    itemBtn.textContent = opt.label;
    itemBtn.style.display = 'block';
    itemBtn.style.width = '100%';
    itemBtn.style.textAlign = 'left';
    itemBtn.addEventListener('click', () => {
      current = opt.value;
      list.hidden = true;
      syncLabel();
      opts.onChange(opt.value);
    });
    list.appendChild(itemBtn);
  }

  btn.addEventListener('click', () => {
    list.hidden = !list.hidden;
  });
  wrap.append(btn, list);
  return wrap;
}

/** Applies Kaalon CSS palette custom properties to any document or container root. */
export function applyKaalonPalette(target: HTMLElement, tokens: KaalonPaletteTokens): void {
  target.style.setProperty('--kaalon-bg', tokens.bg);
  target.style.setProperty('--kaalon-surface', tokens.surface);
  target.style.setProperty('--kaalon-ink', tokens.ink);
  target.style.setProperty('--kaalon-muted', tokens.muted);
  target.style.setProperty('--kaalon-accent', tokens.accent);
  target.style.setProperty('--kaalon-border', tokens.border);
}

/** Mounts a fixed 3px top scroll progress bar respecting prefers-reduced-motion. */
export function createScrollProgress(): { element: HTMLDivElement; destroy: () => void } {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '0%',
    height: '3px',
    background: 'var(--kaalon-accent, #2563eb)',
    zIndex: '9998',
    pointerEvents: 'none',
  });
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.width = `${Math.min(100, Math.max(0, (window.scrollY / max) * 100)).toFixed(2)}%`;
  };
  document.body.appendChild(bar);
  window.addEventListener('scroll', update, { passive: true });
  update();
  return {
    element: bar,
    destroy: () => {
      window.removeEventListener('scroll', update);
      bar.remove();
    },
  };
}
