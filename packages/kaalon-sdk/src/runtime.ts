export interface OutboxMutation {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body: unknown;
  createdAt: string;
}

export interface ScopedContextAction {
  id: string;
  label: string;
  onSelect: (target: HTMLElement) => void;
}

/** Minimal observable key/value store with localStorage persistence. */
export class KaalonStateStore<T extends Record<string, unknown>> {
  private state: T;
  private listeners = new Set<(next: T) => void>();

  constructor(initial: T, private readonly storageKey?: string) {
    if (storageKey && typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          this.state = { ...initial, ...(JSON.parse(raw) as Partial<T>) };
          return;
        }
      } catch {
        // Ignore parse failures
      }
    }
    this.state = { ...initial };
  }

  get(): T {
    return this.state;
  }

  set(patch: Partial<T>): void {
    this.state = { ...this.state, ...patch };
    if (this.storageKey && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(this.storageKey, JSON.stringify(this.state));
      } catch {
        // Ignore storage quota errors
      }
    }
    for (const l of this.listeners) l(this.state);
  }

  subscribe(fn: (next: T) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

/** Binds JSON records from an endpoint cleanly onto textContent targets with offline fallback. */
export async function bindDataSource<T>(opts: {
  url: string;
  fallback: T;
  onData: (data: T) => void;
}): Promise<T> {
  try {
    const res = await fetch(opts.url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = (await res.json()) as T;
    opts.onData(parsed);
    return parsed;
  } catch {
    opts.onData(opts.fallback);
    return opts.fallback;
  }
}

/** Offline-first mutation outbox queuing failed writes and flushing when back online. */
export function createOfflineOutbox(
  storageKey = 'kaalon.sdk.outbox.v1',
  transport: (url: string, init: RequestInit) => Promise<Response> = fetch
) {
  let queue: OutboxMutation[] = [];

  const load = (): void => {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) queue = JSON.parse(raw) as OutboxMutation[];
    } catch {
      queue = [];
    }
  };
  const save = (): void => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(queue));
    } catch {
      // Ignore quota errors
    }
  };
  load();

  return {
    list: (): OutboxMutation[] => queue.slice(),
    enqueue: (endpoint: string, method: OutboxMutation['method'], body: unknown): OutboxMutation => {
      const item: OutboxMutation = {
        id: `mut_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        endpoint,
        method,
        body,
        createdAt: new Date().toISOString(),
      };
      queue.push(item);
      save();
      return item;
    },
    flush: async (): Promise<{ sent: number; remaining: number }> => {
      const pending = queue.slice();
      let sent = 0;
      const keep: OutboxMutation[] = [];
      for (const m of pending) {
        try {
          const res = await transport(m.endpoint, {
            method: m.method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(m.body),
          });
          if (!res.ok) keep.push(m);
          else sent += 1;
        } catch {
          keep.push(m);
        }
      }
      queue = keep;
      save();
      return { sent, remaining: queue.length };
    },
  };
}

/** Attaches a scoped right-click menu to matching DOM containers using synchronous replacement. */
export function applyScopedContextMenu(
  root: HTMLElement,
  selector: string,
  actions: ScopedContextAction[]
): () => void {
  const menu = document.createElement('div');
  menu.hidden = true;
  Object.assign(menu.style, {
    position: 'fixed',
    zIndex: '9999',
    minWidth: '170px',
    padding: '4px',
    borderRadius: '8px',
    background: 'var(--kaalon-surface, #14161d)',
    border: '1px solid var(--kaalon-border, #252834)',
  });
  document.body.appendChild(menu);

  const close = () => {
    menu.hidden = true;
    menu.replaceChildren();
  };

  const onContext = (e: MouseEvent) => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(selector);
    close();
    if (!target) return;
    e.preventDefault();
    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = act.label;
      btn.style.display = 'block';
      btn.style.width = '100%';
      btn.style.textAlign = 'left';
      btn.addEventListener('click', () => {
        close();
        act.onSelect(target);
      });
      menu.appendChild(btn);
    }
    menu.style.left = `${Math.max(8, Math.min(e.clientX, window.innerWidth - 190))}px`;
    menu.style.top = `${Math.max(8, Math.min(e.clientY, window.innerHeight - 180))}px`;
    menu.hidden = false;
  };

  root.addEventListener('contextmenu', onContext);
  document.addEventListener('mousedown', close);
  return () => {
    root.removeEventListener('contextmenu', onContext);
    document.removeEventListener('mousedown', close);
    menu.remove();
  };
}

/** Adds `.is-revealed` cleanly when elements enter the viewport, honoring prefers-reduced-motion. */
export function observeScrollReveal(selector = '[data-kaalon-reveal]'): () => void {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(selector));
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof IntersectionObserver === 'undefined') {
    for (const n of nodes) n.classList.add('is-revealed');
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    }
  });
  for (const n of nodes) io.observe(n);
  return () => io.disconnect();
}
