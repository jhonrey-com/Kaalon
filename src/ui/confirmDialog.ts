export function showConfirmDialog(opts: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}): Promise<boolean> {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'palette-backdrop kaalon-confirm-backdrop';

    const modal = document.createElement('div');
    modal.className = 'studio-modal confirm-modal';
    modal.role = 'alertdialog';
    modal.ariaModal = 'true';

    const head = document.createElement('div');
    head.className = 'studio-modal-header';
    const titleEl = document.createElement('strong');
    titleEl.textContent = opts.title;
    head.appendChild(titleEl);

    const body = document.createElement('div');
    body.className = 'studio-modal-body confirm-modal-body';
    const msgEl = document.createElement('p');
    msgEl.className = 'confirm-modal-msg';
    msgEl.textContent = opts.message;

    const actions = document.createElement('div');
    actions.className = 'confirm-modal-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'tb-btn';
    cancelBtn.textContent = opts.cancelLabel ?? 'Cancel';

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'tb-btn ' + (opts.danger ? 'tb-btn-danger' : 'primary-btn');
    confirmBtn.textContent = opts.confirmLabel ?? 'Confirm';

    let settled = false;
    const finish = (accepted: boolean) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('keydown', onKey);
      backdrop.remove();
      resolve(accepted);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish(false);
      }
    };
    window.addEventListener('keydown', onKey);
    cancelBtn.addEventListener('click', () => finish(false));
    confirmBtn.addEventListener('click', () => finish(true));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) finish(false);
    });

    actions.append(cancelBtn, confirmBtn);
    body.append(msgEl, actions);
    modal.append(head, body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    cancelBtn.focus();
  });
}
