import { compileProjectToFiles } from './htmlCodec';
import type { KaalonProject } from './types';

export interface VpsStatus {
  vpsMode: boolean;
  authenticated: boolean;
}

export async function probeVpsStatus(): Promise<VpsStatus> {
  if (typeof window === 'undefined' || !window.location.pathname.startsWith('/studio')) {
    return { vpsMode: false, authenticated: false };
  }
  try {
    const res = await fetch('/api/auth/status', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { vpsMode: false, authenticated: false };
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { vpsMode: false, authenticated: false };
    }
    const data = (await res.json()) as Partial<VpsStatus>;
    return {
      vpsMode: Boolean(data.vpsMode),
      authenticated: Boolean(data.authenticated),
    };
  } catch {
    return { vpsMode: false, authenticated: false };
  }
}

export async function loginVps(password: string): Promise<boolean> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return res.ok;
}

export async function loadVpsProject(): Promise<KaalonProject | null> {
  const res = await fetch('/api/project', {
    method: 'GET',
    credentials: 'same-origin',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { project?: KaalonProject | null };
  return data.project ?? null;
}

export async function saveVpsProject(project: KaalonProject): Promise<boolean> {
  const res = await fetch('/api/project', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project }),
  });
  return res.ok;
}

export async function publishVpsProject(project: KaalonProject): Promise<{ ok: boolean; count: number }> {
  await saveVpsProject(project);
  const files = compileProjectToFiles(project);
  const res = await fetch('/api/publish', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ files }),
  });
  if (!res.ok) return { ok: false, count: 0 };
  const data = (await res.json()) as { published?: number };
  return { ok: true, count: data.published ?? 0 };
}

export function createVpsLoginModal(onSuccess: () => void): {
  element: HTMLElement;
  open: () => void;
  close: () => void;
} {
  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal';
  modal.style.width = '380px';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const title = document.createElement('div');
  title.className = 'modal-title-wrap';
  title.textContent = 'Sign In to Kaalon Server';
  header.appendChild(title);

  const body = document.createElement('form');
  body.className = 'studio-modal-body';
  body.style.display = 'grid';
  body.style.gap = '12px';

  const desc = document.createElement('p');
  desc.style.margin = '0';
  desc.style.fontSize = '13px';
  desc.style.color = 'var(--text-secondary)';
  desc.textContent = 'Enter your server admin password (KAALON_ADMIN_PASSWORD) to edit and publish live.';

  const pwInput = document.createElement('input');
  pwInput.type = 'password';
  pwInput.className = 'prop-input';
  pwInput.placeholder = 'Admin password';
  pwInput.required = true;
  pwInput.style.height = '40px';

  const errText = document.createElement('div');
  errText.style.fontSize = '12px';
  errText.style.color = 'var(--danger)';
  errText.hidden = true;

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'tb-btn tb-btn-primary';
  submitBtn.style.height = '40px';
  submitBtn.style.justifyContent = 'center';
  submitBtn.textContent = 'Sign In';

  body.append(desc, pwInput, errText, submitBtn);
  body.addEventListener('submit', async (e) => {
    e.preventDefault();
    errText.hidden = true;
    submitBtn.disabled = true;
    const ok = await loginVps(pwInput.value);
    submitBtn.disabled = false;
    if (!ok) {
      errText.textContent = 'Invalid password or rate limit reached.';
      errText.hidden = false;
      return;
    }
    backdrop.hidden = true;
    onSuccess();
  });

  modal.append(header, body);
  backdrop.appendChild(modal);

  return {
    element: backdrop,
    open: () => {
      backdrop.hidden = false;
      pwInput.value = '';
      errText.hidden = true;
      setTimeout(() => pwInput.focus(), 20);
    },
    close: () => {
      backdrop.hidden = true;
    },
  };
}
