import { CERTIFIED_TEMPLATES, type CertifiedTemplateMeta } from '../core/certifiedTemplates';
import type { KaalonStore } from '../core/state';
import {
  applyTemplateWizardAnswers,
  type TemplateWizardAnswers,
  WIZARD_FEATURE_OPTIONS,
  type WizardFeatureId,
} from '../core/templateWizard';
import { saveSiteProject } from '../core/workspaceRegistry';
import { createIcon } from './icons';

export interface TemplatesModalController {
  element: HTMLElement;
  open: () => void;
  close: () => void;
}

export function createTemplatesModal(
  store: KaalonStore,
  onNotify: (msg: string) => void,
  onOpenFullSetup?: (templateId?: string) => void
): TemplatesModalController {
  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-xl';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('template', 16));
  const titleEl = document.createElement('span');
  titleEl.textContent = 'Kaalon-Certified Website Templates & Q&A Customizer';
  titleWrap.appendChild(titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  header.append(titleWrap, closeBtn);

  const bodyMount = document.createElement('div');
  modal.append(header, bodyMount);
  backdrop.appendChild(modal);

  let selectedTemplate: CertifiedTemplateMeta | null = null;
  let activeCategory = 'All';
  let step = 1;
  let answers: TemplateWizardAnswers = defaultAnswers();

  function defaultAnswers(tpl?: CertifiedTemplateMeta): TemplateWizardAnswers {
    return {
      siteName: tpl ? `${tpl.name} Custom` : 'My Organization Site',
      tagline: 'Clear technical product positioning tailored directly through Kaalon.',
      heroHeadline: '',
      ctaLabel: 'Get Started',
      contactEmail: 'hello@organization.org',
      accentColor: tpl?.accent || '#2563eb',
      surfacePalette: 'light',
      headerStyle: 'bar',
      features: ['3d-scroll', 'email-form'],
      hostingTarget: 'static',
    };
  }

  function renderGallery(): void {
    const intro = document.createElement('p');
    intro.className = 'wizard-sub-copy';
    intro.textContent =
      'Start a new website from a multi-page starter, blog, forum, documentation, portfolio, commerce, or SaaS foundation, then customize it step by step with the Setup Q&A Wizard.';

    const cats = ['All', ...Array.from(new Set(CERTIFIED_TEMPLATES.map((t) => t.category)))];
    const catRow = document.createElement('div');
    catRow.className = 'segmented';
    catRow.style.flexWrap = 'wrap';
    catRow.style.marginBottom = '12px';
    for (const c of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn' + (activeCategory === c ? ' active' : '');
      btn.textContent = c;
      btn.addEventListener('click', () => {
        activeCategory = c;
        renderGallery();
      });
      catRow.appendChild(btn);
    }

    const grid = document.createElement('div');
    grid.className = 'templates-grid';

    const filtered =
      activeCategory === 'All'
        ? CERTIFIED_TEMPLATES
        : CERTIFIED_TEMPLATES.filter((t) => t.category === activeCategory);

    for (const tpl of filtered) {
      const card = document.createElement('div');
      card.className = 'template-card';

      const topRow = document.createElement('div');
      topRow.className = 'template-meta-row';

      const brandWrap = document.createElement('div');
      brandWrap.style.display = 'inline-flex';
      brandWrap.style.alignItems = 'center';
      brandWrap.style.gap = '10px';

      const logoHolder = document.createElement('div');
      logoHolder.style.display = 'inline-flex';
      const doc = new DOMParser().parseFromString(tpl.logoSvg, 'image/svg+xml');
      const svg = doc.querySelector('svg');
      if (svg) logoHolder.appendChild(document.importNode(svg, true));

      const nameEl = document.createElement('strong');
      nameEl.style.fontSize = '15px';
      nameEl.textContent = tpl.name;
      brandWrap.append(logoHolder, nameEl);

      const badge = document.createElement('span');
      badge.className = 'template-badge';
      badge.textContent = `${tpl.pagesCount} ${tpl.pagesCount === 1 ? 'Page' : 'Pages'}`;
      topRow.append(brandWrap, badge);

      const catEl = document.createElement('div');
      catEl.style.fontSize = '11px';
      catEl.style.fontFamily = 'var(--font-mono)';
      catEl.style.color = 'var(--text-muted)';
      catEl.textContent = tpl.category;

      const descEl = document.createElement('p');
      descEl.style.margin = '0';
      descEl.style.fontSize = '13px';
      descEl.style.color = 'var(--text-secondary)';
      descEl.style.lineHeight = '1.5';
      descEl.textContent = tpl.summary;

      const actionRow = document.createElement('div');
      actionRow.style.display = 'flex';
      actionRow.style.gap = '8px';
      actionRow.style.marginTop = 'auto';

      const customizeBtn = document.createElement('button');
      customizeBtn.type = 'button';
      customizeBtn.className = 'tb-btn tb-btn-primary';
      customizeBtn.style.flex = '1';
      customizeBtn.style.justifyContent = 'center';
      customizeBtn.style.height = '34px';
      customizeBtn.textContent = 'Customize (Q&A)';
      customizeBtn.addEventListener('click', () => {
        selectedTemplate = tpl;
        step = 1;
        answers = defaultAnswers(tpl);
        renderWizard();
      });

      const directBtn = document.createElement('button');
      directBtn.type = 'button';
      directBtn.className = 'tb-btn';
      directBtn.style.height = '34px';
      directBtn.textContent = 'Default';
      directBtn.title = 'Create new site directly with default template settings';
      directBtn.addEventListener('click', () => {
        const built = tpl.build();
        store.loadProject(built);
        saveSiteProject(built, null);
        store.setStudioView('editor');
        backdrop.hidden = true;
        onNotify(`Created new site from template: ${tpl.name} (${built.pages.length} page(s))`);
      });

      const fullSetupBtn = document.createElement('button');
      fullSetupBtn.type = 'button';
      fullSetupBtn.className = 'tb-btn';
      fullSetupBtn.style.height = '34px';
      fullSetupBtn.textContent = 'Setup Q&A';
      fullSetupBtn.title = 'Open dedicated Setup Q&A Wizard to configure this new site';
      fullSetupBtn.addEventListener('click', () => {
        backdrop.hidden = true;
        if (onOpenFullSetup) onOpenFullSetup(tpl.id);
      });

      actionRow.append(fullSetupBtn, customizeBtn, directBtn);
      card.append(topRow, catEl, descEl, actionRow);
      grid.appendChild(card);
    }

    bodyMount.replaceChildren(intro, catRow, grid);
  }

  function renderWizard(): void {
    if (!selectedTemplate) {
      renderGallery();
      return;
    }
    const tpl = selectedTemplate;

    const wrap = document.createElement('div');
    wrap.className = 'wizard-shell';

    const stepper = document.createElement('div');
    stepper.className = 'wizard-steps';
    for (const [n, lbl] of [
      [1, '1. Brand & Aesthetic'],
      [2, '2. Modules & Capabilities'],
      [3, '3. Content & Hosting'],
    ] as const) {
      const sEl = document.createElement('div');
      sEl.className = 'wizard-step-pill' + (step === n ? ' active' : step > n ? ' done' : '');
      sEl.textContent = lbl;
      stepper.appendChild(sEl);
    }

    const formBody = document.createElement('div');
    formBody.className = 'wizard-form-body';

    if (step === 1) {
      const q1 = document.createElement('div');
      q1.className = 'prop-grid';
      const fSite = fieldBox('What is your website or brand name?', answers.siteName, 'Organization Name', (v) => (answers.siteName = v));
      const fAccent = fieldBox('Primary accent color hex', answers.accentColor, '#2563eb', (v) => (answers.accentColor = v));
      q1.append(fSite, fAccent);

      const q2 = document.createElement('div');
      q2.className = 'prop-grid';
      const fTheme = selectBox(
        'Which base visual theme fits your site?',
        answers.surfacePalette,
        [
          { v: 'light', l: 'Clean Crisp Light (Pro Editorial / SaaS)' },
          { v: 'graphite', l: 'Graphite Slate Dark' },
          { v: 'obsidian', l: 'High-Contrast Obsidian Dark' },
        ],
        (v) => (answers.surfacePalette = v as 'light' | 'graphite' | 'obsidian')
      );
      const fHead = selectBox(
        'Preferred header navigation layout?',
        answers.headerStyle,
        [
          { v: 'bar', l: 'Standard Horizontal Bar' },
          { v: 'centered', l: 'Centered Logo + Links' },
          { v: 'sidebar', l: 'Application Sidebar' },
        ],
        (v) => (answers.headerStyle = v as 'bar' | 'centered' | 'sidebar')
      );
      q2.append(fTheme, fHead);
      formBody.append(q1, q2);
    } else if (step === 2) {
      const prompt = document.createElement('div');
      prompt.className = 'section-label';
      prompt.textContent = 'Select modules to assemble & wire automatically on your home page:';
      const featGrid = document.createElement('div');
      featGrid.className = 'wizard-features-grid';
      const activeSet = new Set<WizardFeatureId>(answers.features);

      for (const opt of WIZARD_FEATURE_OPTIONS) {
        const lbl = document.createElement('label');
        lbl.className = 'wizard-feature-tile' + (activeSet.has(opt.id) ? ' active' : '');
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'k-checkbox';
        chk.checked = activeSet.has(opt.id);
        chk.addEventListener('change', () => {
          if (chk.checked) activeSet.add(opt.id);
          else activeSet.delete(opt.id);
          answers.features = Array.from(activeSet);
          lbl.classList.toggle('active', chk.checked);
        });
        const txtCol = document.createElement('div');
        const st = document.createElement('strong');
        st.textContent = opt.label;
        const sm = document.createElement('span');
        sm.textContent = opt.desc;
        txtCol.append(st, sm);
        lbl.append(chk, txtCol);
        featGrid.appendChild(lbl);
      }
      formBody.append(prompt, featGrid);
    } else {
      const fHero = fieldBox('Main landing headline (leave blank to keep template default)', answers.heroHeadline, 'e.g. Build faster web infrastructure', (v) => (answers.heroHeadline = v));
      const fTag = fieldBox('Short intro description', answers.tagline, 'Clear one-sentence description', (v) => (answers.tagline = v));
      const row = document.createElement('div');
      row.className = 'prop-grid';
      const fCta = fieldBox('Primary button label', answers.ctaLabel, 'Get Started', (v) => (answers.ctaLabel = v));
      const fMail = fieldBox('Contact email', answers.contactEmail, 'hello@organization.org', (v) => (answers.contactEmail = v));
      row.append(fCta, fMail);
      const fHost = selectBox(
        'Where do you plan to deploy this site?',
        answers.hostingTarget,
        [
          { v: 'static', l: 'Static Export / GitHub Pages (.zip)' },
          { v: 'vps', l: 'Kaalon Self-Hosted VPS (Ubuntu + Caddy)' },
          { v: 'node', l: 'Node.js Express Backend' },
          { v: 'docker', l: 'Docker Container' },
        ],
        (v) => (answers.hostingTarget = v as TemplateWizardAnswers['hostingTarget'])
      );
      formBody.append(fHero, fTag, row, fHost);
    }

    const navBar = document.createElement('div');
    navBar.className = 'wizard-nav-bar';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'tb-btn';
    backBtn.textContent = step === 1 ? 'Back to Templates' : 'Previous';
    backBtn.addEventListener('click', () => {
      if (step === 1) {
        selectedTemplate = null;
        renderGallery();
      } else {
        step -= 1;
        renderWizard();
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'tb-btn tb-btn-primary';
    nextBtn.textContent = step === 3 ? `Build "${answers.siteName || tpl.name}"` : 'Next Step';
    nextBtn.addEventListener('click', () => {
      if (step < 3) {
        step += 1;
        renderWizard();
      } else {
        const customized = applyTemplateWizardAnswers(tpl, answers);
        store.loadProject(customized);
        saveSiteProject(customized, null);
        store.setStudioView('editor');
        backdrop.hidden = true;
        onNotify(`Built customized site: ${customized.manifest.name}`);
      }
    });

    navBar.append(backBtn, nextBtn);
    wrap.append(stepper, formBody, navBar);
    bodyMount.replaceChildren(wrap);
  }

  function fieldBox(label: string, value: string, placeholder: string, onChange: (v: string) => void): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'prop-field';
    const l = document.createElement('label');
    l.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'prop-input';
    inp.value = value;
    inp.placeholder = placeholder;
    inp.addEventListener('input', () => onChange(inp.value));
    wrap.append(l, inp);
    return wrap;
  }

  function selectBox(
    label: string,
    value: string,
    opts: { v: string; l: string }[],
    onChange: (v: string) => void
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'prop-field';
    const l = document.createElement('label');
    l.textContent = label;
    const sel = document.createElement('select');
    sel.className = 'prop-select';
    for (const o of opts) {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      if (o.v === value) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => onChange(sel.value));
    wrap.append(l, sel);
    return wrap;
  }

  renderGallery();

  closeBtn.addEventListener('click', () => {
    backdrop.hidden = true;
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });

  return {
    element: backdrop,
    open: () => {
      selectedTemplate = null;
      step = 1;
      renderGallery();
      backdrop.hidden = false;
    },
    close: () => {
      backdrop.hidden = true;
    },
  };
}
