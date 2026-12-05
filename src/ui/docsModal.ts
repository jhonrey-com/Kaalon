import { detectEdition } from '../core/io';
import { createIcon } from './icons';

export type DocsSection = 'course' | 'help';

export interface DocsModalController {
  element: HTMLElement;
  open: (section: DocsSection) => void;
  close: () => void;
}

export function resolveDocsPublicUrl(sec: DocsSection): string {
  if (typeof window === 'undefined') return `./${sec}/index.html`;
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  const isTauriProto =
    origin.includes('tauri.localhost') || origin.startsWith('tauri:') || origin.startsWith('file:');
  if (isTauriProto) {
    return `./${sec}/index.html`;
  }
  if (origin.startsWith('http://') || origin.startsWith('https://')) {
    const rel = pathname.startsWith('/studio') ? `/${sec}/index.html` : `./${sec}/index.html`;
    return new URL(rel, window.location.href).href;
  }
  return `./${sec}/index.html`;
}

export function createDocsModal(onNotify?: (msg: string) => void): DocsModalController {
  let current: DocsSection = 'course';
  const edition = detectEdition();
  const isDesktop =
    edition === 'desktop' ||
    (typeof window !== 'undefined' && Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__));

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-xl';
  modal.style.height = '84vh';
  modal.style.display = 'flex';
  modal.style.flexDirection = 'column';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';

  const left = document.createElement('div');
  left.className = 'modal-title-wrap';
  left.appendChild(createIcon('book', 16));

  const seg = document.createElement('div');
  seg.className = 'segmented';

  const courseTab = document.createElement('button');
  courseTab.type = 'button';
  courseTab.className = 'seg-btn';
  courseTab.textContent = 'Kaalon Academy';

  const helpTab = document.createElement('button');
  helpTab.type = 'button';
  helpTab.className = 'seg-btn';
  helpTab.textContent = 'Help Center & FAQ';

  seg.append(courseTab, helpTab);
  left.appendChild(seg);

  const right = document.createElement('div');
  right.className = 'topbar-group';

  const popoutBtn = document.createElement('button');
  popoutBtn.type = 'button';
  popoutBtn.className = 'tb-btn';
  popoutBtn.textContent = isDesktop ? 'Open in Browser' : 'Open New Tab';
  popoutBtn.addEventListener('click', () => {
    void openExternally(current, true);
  });

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';

  right.append(popoutBtn, closeBtn);
  header.append(left, right);

  const frame = document.createElement('iframe');
  frame.className = 'docs-modal-frame';
  frame.title = 'Kaalon Documentation';

  modal.append(header, frame);
  backdrop.appendChild(modal);

  const getEmbeddedUrl = (sec: DocsSection) => {
    if (typeof window === 'undefined') return `./${sec}/index.html?embedded=1`;
    const rel = window.location.pathname.startsWith('/studio') ? `/${sec}/index.html?embedded=1` : `./${sec}/index.html?embedded=1`;
    return new URL(rel, window.location.href).href;
  };

  const loadFallbackModal = (sec: DocsSection) => {
    current = sec;
    courseTab.classList.toggle('active', sec === 'course');
    helpTab.classList.toggle('active', sec === 'help');
    frame.src = getEmbeddedUrl(sec);
    backdrop.hidden = false;
  };

  async function openExternally(sec: DocsSection, closeModalAfter = false): Promise<void> {
    current = sec;
    const publicUrl = resolveDocsPublicUrl(sec);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const isTauriAssetProto =
      origin.includes('tauri.localhost') || origin.startsWith('tauri:') || origin.startsWith('file:');

    if (isDesktop && isTauriAssetProto) {
      // Bundled offline asset protocol cannot be reached by OS external browser — open inside in-app modal reliably.
      loadFallbackModal(sec);
      return;
    }

    if (isDesktop) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('open_external_url', { url: publicUrl });
        if (closeModalAfter) close();
        onNotify?.(`Opened ${sec === 'course' ? 'Kaalon Academy' : 'Help Center'} in browser`);
        return;
      } catch {
        const a = document.createElement('a');
        a.href = publicUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (closeModalAfter) close();
        onNotify?.(`Opened ${sec === 'course' ? 'Kaalon Academy' : 'Help Center'} in browser`);
        return;
      }
    }
    const a = document.createElement('a');
    a.href = publicUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (closeModalAfter) close();
    onNotify?.(`Opened ${sec === 'course' ? 'Kaalon Academy' : 'Help Center'} in new tab`);
  }

  courseTab.addEventListener('click', () => loadFallbackModal('course'));
  helpTab.addEventListener('click', () => loadFallbackModal('help'));
  closeBtn.addEventListener('click', () => close());
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  function open(sec: DocsSection): void {
    void openExternally(sec);
  }

  function close(): void {
    backdrop.hidden = true;
    frame.src = 'about:blank';
  }

  return { element: backdrop, open, close };
}
