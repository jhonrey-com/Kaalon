import {
  type KaalonSettings,
  loadSettings,
  type PreferredDrawerSide,
  saveSettings,
  type SiteThemePreference,
  type StudioDensity,
  type StudioProfileKind,
} from '../core/settings';
import type { KaalonStore } from '../core/state';
import type { WorkspaceMode } from '../core/types';
import { createKaalonLogo } from './brandLogo';
import { createIcon, type IconName } from './icons';

export interface OnboardingModalController {
  element: HTMLElement;
  open: () => void;
  close: () => void;
}

interface OnboardingDraft {
  studioProfile: StudioProfileKind;
  studioTheme: 'obsidian' | 'light';
  studioDensity: StudioDensity;
  studioAccentColor: string;
  defaultSiteTheme: SiteThemePreference;
  preferredDrawerSide: PreferredDrawerSide;
  workspaceMode: WorkspaceMode;
  showCanvasGrid: boolean;
  autoFixSafeDiagnostics: boolean;
}

export function createOnboardingModal(
  store: KaalonStore,
  callbacks: {
    onApplyPreferences: (settings: KaalonSettings, workspaceMode: WorkspaceMode) => void;
    onNotify: (msg: string) => void;
  }
): OnboardingModalController {
  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop kaalon-onboarding-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal kaalon-onboarding-modal';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createKaalonLogo(20));
  const titleText = document.createElement('span');
  titleText.textContent = 'Welcome to Kaalon Studio';
  titleWrap.appendChild(titleText);

  const stepMeta = document.createElement('span');
  stepMeta.className = 'onboarding-step-meta';

  const closeIconBtn = document.createElement('button');
  closeIconBtn.type = 'button';
  closeIconBtn.className = 'drawer-header-btn';
  closeIconBtn.title = 'Skip setup for now';
  closeIconBtn.ariaLabel = 'Skip setup for now';
  closeIconBtn.appendChild(createIcon('close', 14));

  const rightHead = document.createElement('div');
  rightHead.className = 'onboarding-head-right';
  rightHead.append(stepMeta, closeIconBtn);
  header.append(titleWrap, rightHead);

  const body = document.createElement('div');
  body.className = 'onboarding-body';

  const footer = document.createElement('div');
  footer.className = 'onboarding-footer';

  modal.append(header, body, footer);
  backdrop.appendChild(modal);

  let step: 1 | 2 | 3 = 1;
  let draft: OnboardingDraft = buildDraft();

  function buildDraft(): OnboardingDraft {
    const cur = loadSettings();
    const st = store.getState();
    return {
      studioProfile: cur.studioProfile,
      studioTheme: st.theme,
      studioDensity: cur.studioDensity,
      studioAccentColor: cur.studioAccentColor,
      defaultSiteTheme: cur.defaultSiteTheme,
      preferredDrawerSide: cur.preferredDrawerSide,
      workspaceMode: st.workspaceMode,
      showCanvasGrid: cur.showCanvasGrid,
      autoFixSafeDiagnostics: cur.autoFixSafeDiagnostics,
    };
  }

  function skipAndClose(): void {
    saveSettings({ onboardingCompleted: true });
    backdrop.hidden = true;
    callbacks.onNotify('Studio preferences ready anytime in Settings');
  }

  function applyAndClose(): void {
    store.setTheme(draft.studioTheme);
    store.setSiteThemeMode(draft.defaultSiteTheme);
    store.setWorkspaceMode(draft.workspaceMode);
    const saved = saveSettings({
      onboardingCompleted: true,
      studioProfile: draft.studioProfile,
      studioDensity: draft.studioDensity,
      studioAccentColor: draft.studioAccentColor,
      defaultSiteTheme: draft.defaultSiteTheme,
      preferredDrawerSide: draft.preferredDrawerSide,
      showCanvasGrid: draft.showCanvasGrid,
      autoFixSafeDiagnostics: draft.autoFixSafeDiagnostics,
    });
    backdrop.hidden = true;
    callbacks.onApplyPreferences(saved, draft.workspaceMode);
    callbacks.onNotify('Configured studio preferences');
  }

  function makeChoiceCard(opts: {
    icon: IconName;
    title: string;
    desc: string;
    active: boolean;
    onSelect: () => void;
  }): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'onboarding-choice-card' + (opts.active ? ' active' : '');
    const iconBox = document.createElement('span');
    iconBox.className = 'onboarding-choice-icon';
    iconBox.appendChild(createIcon(opts.icon, 16));
    const txt = document.createElement('div');
    txt.className = 'onboarding-choice-text';
    const t = document.createElement('strong');
    t.textContent = opts.title;
    const d = document.createElement('span');
    d.textContent = opts.desc;
    txt.append(t, d);
    btn.append(iconBox, txt);
    btn.addEventListener('click', opts.onSelect);
    return btn;
  }

  function render(): void {
    stepMeta.textContent = `Step ${step} of 3`;
    body.replaceChildren();

    const intro = document.createElement('div');
    intro.className = 'onboarding-intro';
    const h = document.createElement('h3');
    const p = document.createElement('p');
    intro.append(h, p);
    body.appendChild(intro);

    if (step === 1) {
      h.textContent = 'How do you plan to build in Kaalon?';
      p.textContent = 'Pick a starting workspace preset. Every tool, element, and code panel stays available regardless of what you choose.';

      const grid = document.createElement('div');
      grid.className = 'onboarding-card-grid';
      const profiles: {
        id: StudioProfileKind;
        icon: IconName;
        title: string;
        desc: string;
        mode: WorkspaceMode;
      }[] = [
        {
          id: 'starter',
          icon: 'globe',
          title: 'Starter & Personal Sites',
          desc: 'Clean visual layout with ready-made sections and direct publishing.',
          mode: 'canvas',
        },
        {
          id: 'creator',
          icon: 'pen-tool',
          title: 'Design & Brand Studio',
          desc: 'Free Roam positioning, typography controls, palettes, and vector branding.',
          mode: 'canvas',
        },
        {
          id: 'developer',
          icon: 'code',
          title: 'Full-Stack Web & Code',
          desc: 'Opens with split live HTML/CSS/JS panel alongside database and logic tools.',
          mode: 'split',
        },
        {
          id: 'enterprise',
          icon: 'server',
          title: 'Enterprise Platform & Teams',
          desc: 'Multi-page routing, access policies, security scanning, and VPS hosting.',
          mode: 'canvas',
        },
      ];
      for (const item of profiles) {
        grid.appendChild(
          makeChoiceCard({
            icon: item.icon,
            title: item.title,
            desc: item.desc,
            active: draft.studioProfile === item.id,
            onSelect: () => {
              draft.studioProfile = item.id;
              draft.workspaceMode = item.mode;
              render();
            },
          })
        );
      }
      body.appendChild(grid);
    } else if (step === 2) {
      h.textContent = 'Appearance & Website Defaults';
      p.textContent = 'Set the look of the Kaalon editor, interface density, accent tint, and default site theme.';

      const secTheme = document.createElement('div');
      secTheme.className = 'onboarding-group';
      const lblTheme = document.createElement('div');
      lblTheme.className = 'section-label';
      lblTheme.textContent = 'Studio Theme';
      const themeRow = document.createElement('div');
      themeRow.className = 'onboarding-card-grid';
      themeRow.append(
        makeChoiceCard({
          icon: 'moon',
          title: 'Obsidian Dark',
          desc: 'Low-glare graphite surfaces and 1px hairlines.',
          active: draft.studioTheme === 'obsidian',
          onSelect: () => {
            draft.studioTheme = 'obsidian';
            store.setTheme('obsidian');
            render();
          },
        }),
        makeChoiceCard({
          icon: 'sun',
          title: 'Studio Light',
          desc: 'Bright paper surface with high-contrast slate ink.',
          active: draft.studioTheme === 'light',
          onSelect: () => {
            draft.studioTheme = 'light';
            store.setTheme('light');
            render();
          },
        })
      );
      secTheme.append(lblTheme, themeRow);

      const secAccent = document.createElement('div');
      secAccent.className = 'onboarding-group';
      const lblAccent = document.createElement('div');
      lblAccent.className = 'section-label';
      lblAccent.textContent = 'Primary Accent Color';
      const swatchRow = document.createElement('div');
      swatchRow.className = 'settings-swatch-row';
      for (const hex of ['#2563eb', '#059669', '#d97706', '#e11d48', '#0ea5e9', '#4f46e5']) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'settings-swatch-btn' + (draft.studioAccentColor.toLowerCase() === hex ? ' active' : '');
        sw.style.background = hex;
        sw.ariaLabel = `Accent color ${hex}`;
        sw.addEventListener('click', () => {
          draft.studioAccentColor = hex;
          render();
        });
        swatchRow.appendChild(sw);
      }
      secAccent.append(lblAccent, swatchRow);

      const row2 = document.createElement('div');
      row2.className = 'onboarding-split-row';

      const densityCol = document.createElement('div');
      densityCol.className = 'onboarding-group';
      const lblDens = document.createElement('div');
      lblDens.className = 'section-label';
      lblDens.textContent = 'Control Spacing';
      const densSeg = document.createElement('div');
      densSeg.className = 'segmented';
      for (const d of [
        { id: 'comfortable' as StudioDensity, label: 'Comfortable' },
        { id: 'compact' as StudioDensity, label: 'Compact' },
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-btn' + (draft.studioDensity === d.id ? ' active' : '');
        b.textContent = d.label;
        b.addEventListener('click', () => {
          draft.studioDensity = d.id;
          render();
        });
        densSeg.appendChild(b);
      }
      densityCol.append(lblDens, densSeg);

      const siteThemeCol = document.createElement('div');
      siteThemeCol.className = 'onboarding-group';
      const lblSiteTheme = document.createElement('div');
      lblSiteTheme.className = 'section-label';
      lblSiteTheme.textContent = 'Default Website Theme';
      const siteSeg = document.createElement('div');
      siteSeg.className = 'segmented';
      for (const m of [
        { id: 'dark' as SiteThemePreference, label: 'Dark' },
        { id: 'light' as SiteThemePreference, label: 'Light' },
        { id: 'auto' as SiteThemePreference, label: 'System Auto' },
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-btn' + (draft.defaultSiteTheme === m.id ? ' active' : '');
        b.textContent = m.label;
        b.addEventListener('click', () => {
          draft.defaultSiteTheme = m.id;
          render();
        });
        siteSeg.appendChild(b);
      }
      siteThemeCol.append(lblSiteTheme, siteSeg);

      row2.append(densityCol, siteThemeCol);
      body.append(secTheme, secAccent, row2);
    } else {
      h.textContent = 'Layout & Workflow Behavior';
      p.textContent = 'Choose where primary menus dock and how the studio handles layout grids and diagnostics.';

      const secDock = document.createElement('div');
      secDock.className = 'onboarding-group';
      const lblDock = document.createElement('div');
      lblDock.className = 'section-label';
      lblDock.textContent = 'Primary Tools & Elements Drawer';
      const dockGrid = document.createElement('div');
      dockGrid.className = 'onboarding-card-grid';
      dockGrid.append(
        makeChoiceCard({
          icon: 'dock',
          title: 'Left Side Tools, Right Inspector',
          desc: 'Blocks and Layers on the left edge, element properties on the right.',
          active: draft.preferredDrawerSide === 'left',
          onSelect: () => {
            draft.preferredDrawerSide = 'left';
            render();
          },
        }),
        makeChoiceCard({
          icon: 'sliders',
          title: 'Swapped Side Dock',
          desc: 'Inspector anchored left with Blocks and Layers docked on the right edge.',
          active: draft.preferredDrawerSide === 'right',
          onSelect: () => {
            draft.preferredDrawerSide = 'right';
            render();
          },
        })
      );
      secDock.append(lblDock, dockGrid);

      const secWs = document.createElement('div');
      secWs.className = 'onboarding-group';
      const lblWs = document.createElement('div');
      lblWs.className = 'section-label';
      lblWs.textContent = 'Editor View Mode';
      const wsSeg = document.createElement('div');
      wsSeg.className = 'segmented';
      for (const w of [
        { id: 'canvas' as WorkspaceMode, label: 'Visual Canvas' },
        { id: 'split' as WorkspaceMode, label: 'Split Canvas + Code' },
        { id: 'full' as WorkspaceMode, label: 'Distraction-Free Board' },
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-btn' + (draft.workspaceMode === w.id ? ' active' : '');
        b.textContent = w.label;
        b.addEventListener('click', () => {
          draft.workspaceMode = w.id;
          render();
        });
        wsSeg.appendChild(b);
      }
      secWs.append(lblWs, wsSeg);

      const togglesWrap = document.createElement('div');
      togglesWrap.className = 'onboarding-toggles';
      const makeToggle = (labelTxt: string, checked: boolean, onChange: (v: boolean) => void) => {
        const row = document.createElement('label');
        row.className = 'logic-adv-switch-row';
        const span = document.createElement('span');
        span.textContent = labelTxt;
        const sw = document.createElement('input');
        sw.type = 'checkbox';
        sw.className = 'k-switch';
        sw.checked = checked;
        sw.addEventListener('change', () => onChange(sw.checked));
        row.append(span, sw);
        return row;
      };

      togglesWrap.append(
        makeToggle('Show subtle alignment dot grid behind the studio board', draft.showCanvasGrid, (v) => {
          draft.showCanvasGrid = v;
        }),
        makeToggle('Enable auto-fix prompt for safe code & accessibility warnings', draft.autoFixSafeDiagnostics, (v) => {
          draft.autoFixSafeDiagnostics = v;
        })
      );

      body.append(secDock, secWs, togglesWrap);
    }

    footer.replaceChildren();
    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'tb-btn tb-flat';
    skipBtn.textContent = 'Skip for Now';
    skipBtn.addEventListener('click', skipAndClose);

    const navRight = document.createElement('div');
    navRight.className = 'onboarding-footer-right';
    if (step > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'tb-btn';
      prevBtn.textContent = 'Back';
      prevBtn.addEventListener('click', () => {
        step = (step - 1) as 1 | 2;
        render();
      });
      navRight.appendChild(prevBtn);
    }
    if (step < 3) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'tb-btn tb-btn-primary';
      nextBtn.textContent = 'Next';
      nextBtn.addEventListener('click', () => {
        step = (step + 1) as 2 | 3;
        render();
      });
      navRight.appendChild(nextBtn);
    } else {
      const finishBtn = document.createElement('button');
      finishBtn.type = 'button';
      finishBtn.className = 'tb-btn tb-btn-primary';
      finishBtn.textContent = 'Apply & Enter Studio';
      finishBtn.addEventListener('click', applyAndClose);
      navRight.appendChild(finishBtn);
    }
    footer.append(skipBtn, navRight);
  }

  closeIconBtn.addEventListener('click', skipAndClose);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) skipAndClose();
  });

  return {
    element: backdrop,
    open: () => {
      draft = buildDraft();
      step = 1;
      render();
      backdrop.hidden = false;
    },
    close: () => {
      backdrop.hidden = true;
    },
  };
}
