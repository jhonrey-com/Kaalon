import type { KaalonStore } from '../core/state';
import { createIcon, type IconName } from './icons';

export interface StudioRailCallbacks {
  onToggleQuickInsert: () => void;
  onOpenTemplatesWizard: () => void;
  onOpenLogicStudio: () => void;
  onOpenDepsModal: () => void;
  onToggleTerminal: () => void;
  onOpenAiStudio?: () => void;
  onOpenSecurityModal?: () => void;
  onOpenEnterpriseModal?: () => void;
  onOpenServerPanel?: () => void;
  onOpenSettings?: () => void;
}

export function createStudioRail(store: KaalonStore, callbacks: StudioRailCallbacks): HTMLElement {
  const rail = document.createElement('nav');
  rail.className = 'studio-rail';
  rail.ariaLabel = 'Editor Tools';

  const tabItems: { id: 'blocks' | 'layers' | 'media' | 'files'; icon: IconName; label: string }[] = [
    { id: 'blocks', icon: 'blocks', label: 'Add Blocks & Sections' },
    { id: 'layers', icon: 'layers', label: 'Page Layers Tree' },
    { id: 'media', icon: 'media', label: 'Media & Video Embeds' },
    { id: 'files', icon: 'files', label: 'Pages & Project Files' },
  ];

  const tabBtns = new Map<'blocks' | 'layers' | 'media' | 'files', HTMLButtonElement>();
  for (const item of tabItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-btn';
    btn.title = item.label;
    btn.ariaLabel = item.label;
    btn.appendChild(createIcon(item.icon, 16));
    btn.addEventListener('click', () => {
      const st = store.getState();
      if (st.leftTab === item.id && st.leftPanelOpen) {
        store.toggleLeftPanel(false);
      } else {
        store.setLeftTab(item.id);
      }
    });
    tabBtns.set(item.id, btn);
    rail.appendChild(btn);
  }

  const sep = document.createElement('div');
  sep.className = 'rail-sep';
  rail.appendChild(sep);

  const actionItems: { icon: IconName; label: string; run: () => void }[] = [
    { icon: 'quick-insert', label: 'Immersive Quick-Insert (Ctrl+Shift+K)', run: callbacks.onToggleQuickInsert },
    { icon: 'code', label: 'Visual Logic Studio', run: callbacks.onOpenLogicStudio },
    { icon: 'package', label: 'Packages, Cloudflare & Custom DB', run: callbacks.onOpenDepsModal },
    { icon: 'terminal', label: 'Background Tasks & Terminal', run: callbacks.onToggleTerminal },
    ...(callbacks.onOpenAiStudio ? [{ icon: 'flash' as IconName, label: 'AI Studio (BYOK Controller)', run: callbacks.onOpenAiStudio }] : []),
    ...(callbacks.onOpenSecurityModal ? [{ icon: 'shield' as IconName, label: 'Security & Vulnerability Scanner', run: callbacks.onOpenSecurityModal }] : []),
    ...(callbacks.onOpenEnterpriseModal ? [{ icon: 'layers' as IconName, label: 'Site Suite (Tokens, Domains, Access, Right-Click)', run: callbacks.onOpenEnterpriseModal }] : []),
    ...(callbacks.onOpenServerPanel ? [{ icon: 'server' as IconName, label: 'Self-Hosted VPS Control Panel', run: callbacks.onOpenServerPanel }] : []),
  ];

  for (const act of actionItems) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-btn';
    btn.title = act.label;
    btn.ariaLabel = act.label;
    btn.appendChild(createIcon(act.icon, 16));
    btn.addEventListener('click', act.run);
    rail.appendChild(btn);
  }

  if (callbacks.onOpenSettings) {
    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'rail-btn rail-btn-bottom';
    settingsBtn.title = 'Settings & Custom .kaalon Key (Ctrl+,)';
    settingsBtn.ariaLabel = 'Settings & Custom .kaalon Key';
    settingsBtn.appendChild(createIcon('settings', 16));
    settingsBtn.addEventListener('click', () => callbacks.onOpenSettings?.());
    rail.appendChild(settingsBtn);
  }

  const sync = () => {
    const st = store.getState();
    for (const [id, btn] of tabBtns) {
      btn.classList.toggle('active', st.leftPanelOpen && st.leftTab === id);
    }
  };
  sync();
  store.subscribe(sync);

  return rail;
}
