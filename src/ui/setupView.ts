import { loadSavedBrandAssets, sanitizeSvgMarkup } from '../core/brandLibrary';
import { CERTIFIED_TEMPLATES, type CertifiedTemplateMeta } from '../core/certifiedTemplates';
import type { KaalonStore } from '../core/state';
import {
  applySetupAnswersToExistingProject,
  applyTemplateWizardAnswers,
  type TemplateWizardAnswers,
  WIZARD_FEATURE_OPTIONS,
  type WizardAuthMode,
  type WizardDatabaseProvider,
  type WizardFeatureId,
} from '../core/templateWizard';
import type { BackendKind } from '../core/types';
import { getActiveSiteId, saveSiteProject } from '../core/workspaceRegistry';
import { createIcon } from './icons';

export interface SetupViewController {
  element: HTMLElement;
  open: (templateId?: string) => void;
  refresh: () => void;
}

const DEFAULT_SVG_LOGO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" fill="none"><rect x="10" y="8" width="11" height="48" rx="5.5" fill="#f8fafc"/><path d="M26 31L46 10H54L34 32L54 54H46L26 33Z" fill="#3b82f6"/></svg>';

export function createSetupView(
  store: KaalonStore,
  callbacks: {
    onComplete: () => void;
    onBack: () => void;
    onOpenBrandStudio: () => void;
    onNotify: (msg: string) => void;
  }
): SetupViewController {
  const root = document.createElement('section');
  root.className = 'setup-view';

  let step = 1;
  let targetMode: 'active' | string = 'active';
  let answers: TemplateWizardAnswers = buildDefaultsFromProject();

  function buildDefaultsFromProject(tpl?: CertifiedTemplateMeta): TemplateWizardAnswers {
    const cur = store.getState().project;
    const deps = cur.manifest.dependencies;
    const primaryBackend = deps?.customBackends?.[0];
    return {
      siteName: tpl ? `${tpl.name} Custom` : cur.manifest.name || 'My Site',
      tagline: tpl ? tpl.summary : 'Site built with Kaalon.',
      heroHeadline: tpl ? `Build with ${tpl.name}` : cur.manifest.name || 'Build and publish faster',
      ctaLabel: 'Get Started',
      contactEmail: 'hello@example.com',
      accentColor: tpl?.accent || '#3b82f6',
      surfacePalette: 'obsidian',
      headerStyle: 'bar',
      features: ['email-form'],
      hostingTarget: 'static',
      domain: 'example.com',
      language: 'en',
      currency: 'USD',
      faviconSvg: cur.files['favicon.svg'] || DEFAULT_SVG_LOGO,
      brandLogoSvg: DEFAULT_SVG_LOGO,
      lockSharedHeaderFooter: Boolean(cur.sharedRegions?.header?.locked || cur.sharedRegions?.footer?.locked),
      authMode: 'none',
      databaseProvider: deps?.cloudflare?.d1Database
        ? 'cloudflare-d1'
        : (primaryBackend?.database as WizardDatabaseProvider) || 'none',
      cloudflareEnabled: Boolean(deps?.cloudflare?.projectName || deps?.cloudflare?.turnstileSiteKey),
      turnstileSiteKey: deps?.cloudflare?.turnstileSiteKey || '',
      llmEndpoint: primaryBackend?.baseUrl || '/api',
      paymentsEnabled: false,
      backendTarget: cur.manifest.backend?.kind || 'static',
    };
  }

  function makeField(
    label: string,
    value: string,
    placeholder: string,
    onChange: (val: string) => void,
    type = 'text'
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'setup-field';
    const lbl = document.createElement('label');
    lbl.className = 'setup-field-label';
    lbl.textContent = label;
    const inp = document.createElement('input');
    inp.type = type;
    inp.className = 'prop-input';
    inp.value = value;
    inp.placeholder = placeholder;
    inp.addEventListener('input', () => onChange(inp.value));
    wrap.append(lbl, inp);
    return wrap;
  }

  function makeSelectField(
    label: string,
    value: string,
    options: { value: string; label: string }[],
    onChange: (val: string) => void
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'setup-field';
    const lbl = document.createElement('label');
    lbl.className = 'setup-field-label';
    lbl.textContent = label;
    const sel = document.createElement('select');
    sel.className = 'prop-select';
    for (const o of options) {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      if (o.value === value) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => onChange(sel.value));
    wrap.append(lbl, sel);
    return wrap;
  }

  function makeCheckboxRow(label: string, desc: string, checked: boolean, onToggle: (v: boolean) => void): HTMLElement {
    const row = document.createElement('label');
    row.className = 'setup-toggle-card' + (checked ? ' active' : '');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = checked;
    chk.addEventListener('change', () => {
      row.classList.toggle('active', chk.checked);
      onToggle(chk.checked);
    });
    const textCol = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'setup-toggle-title';
    title.textContent = label;
    const sub = document.createElement('div');
    sub.className = 'setup-toggle-desc';
    sub.textContent = desc;
    textCol.append(title, sub);
    row.append(chk, textCol);
    return row;
  }

  function render(): void {
    const container = document.createElement('div');
    container.className = 'setup-container';

    // Top Header
    const head = document.createElement('header');
    head.className = 'setup-header';
    const headLeft = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'setup-title';
    h1.textContent = 'Website Setup & Template Customizer';
    const subtitle = document.createElement('p');
    subtitle.className = 'setup-subtitle';
    subtitle.textContent =
      'Configure site branding, favicon, shared headers and footers, authentication, database connectors, Cloudflare edge routing, and BYOK endpoints before entering the editor.';
    headLeft.append(h1, subtitle);

    const headRight = document.createElement('div');
    headRight.className = 'setup-header-actions';
    const backDash = document.createElement('button');
    backDash.type = 'button';
    backDash.className = 'tb-btn';
    backDash.textContent = 'Back to Workspace';
    backDash.addEventListener('click', () => callbacks.onBack());
    headRight.appendChild(backDash);
    head.append(headLeft, headRight);

    // Stepper
    const steps: [number, string][] = [
      [1, '1. Foundation & Brand'],
      [2, '2. Layout, Locale & Favicon'],
      [3, '3. Auth & Database'],
      [4, '4. Cloudflare, Payments & AI'],
      [5, '5. Review & Apply'],
    ];
    const stepper = document.createElement('nav');
    stepper.className = 'setup-stepper';
    stepper.ariaLabel = 'Setup steps';
    for (const [n, title] of steps) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'setup-step-btn' + (step === n ? ' active' : step > n ? ' done' : '');
      btn.textContent = title;
      btn.addEventListener('click', () => {
        step = n;
        render();
      });
      stepper.appendChild(btn);
    }

    // Body Card
    const card = document.createElement('div');
    card.className = 'setup-card';

    if (step === 1) {
      const secTitle = document.createElement('h2');
      secTitle.className = 'setup-card-title';
      secTitle.textContent = 'Choose Foundation & Brand Identity';

      const sourceField = makeSelectField(
        'Starting Point',
        targetMode,
        [
          { value: 'active', label: `Current Active Project (${store.getState().project.manifest.name})` },
          ...CERTIFIED_TEMPLATES.map((t) => ({ value: t.id, label: `Template: ${t.name} (${t.category})` })),
        ],
        (val) => {
          targetMode = val;
          const tpl = CERTIFIED_TEMPLATES.find((t) => t.id === val);
          answers = buildDefaultsFromProject(tpl);
          render();
        }
      );

      const grid = document.createElement('div');
      grid.className = 'setup-grid-2';
      grid.append(
        makeField('Website / Brand Name', answers.siteName, 'Acme Platform', (v) => (answers.siteName = v)),
        makeField('Primary Domain', answers.domain || '', 'example.com', (v) => (answers.domain = v)),
        makeField('Main Hero Headline', answers.heroHeadline, 'Ship production tools', (v) => (answers.heroHeadline = v)),
        makeField('Primary CTA Button Label', answers.ctaLabel, 'Get Started', (v) => (answers.ctaLabel = v)),
        makeField('Short Description / Tagline', answers.tagline, 'Clear value statement', (v) => (answers.tagline = v)),
        makeField('Contact / Support Email', answers.contactEmail, 'support@example.com', (v) => (answers.contactEmail = v), 'email'),
        makeField('Primary Accent Hex Color', answers.accentColor, '#3b82f6', (v) => (answers.accentColor = v)),
        makeSelectField(
          'Surface Theme',
          answers.surfacePalette,
          [
            { value: 'obsidian', label: 'Obsidian Dark (#08080a)' },
            { value: 'graphite', label: 'Graphite Slate (#16181d)' },
            { value: 'light', label: 'Crisp Light (#ffffff)' },
          ],
          (v) => (answers.surfacePalette = v as TemplateWizardAnswers['surfacePalette'])
        )
      );
      card.append(secTitle, sourceField, grid);
    } else if (step === 2) {
      const secTitle = document.createElement('h2');
      secTitle.className = 'setup-card-title';
      secTitle.textContent = 'Brand Mark, Favicon, Locale & Shared Regions';

      const brandRow = document.createElement('div');
      brandRow.className = 'setup-brand-preview-row';
      const previewBox = document.createElement('div');
      previewBox.className = 'setup-svg-preview';
      previewBox.innerHTML = sanitizeSvgMarkup(answers.faviconSvg || DEFAULT_SVG_LOGO);

      const brandBtns = document.createElement('div');
      brandBtns.className = 'setup-brand-actions';

      const uploadLabel = document.createElement('label');
      uploadLabel.className = 'tb-btn';
      uploadLabel.appendChild(createIcon('cloud-upload', 14));
      const uTxt = document.createElement('span');
      uTxt.textContent = 'Upload SVG Logo / Favicon';
      uploadLabel.appendChild(uTxt);
      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = '.svg,image/svg+xml';
      fileIn.hidden = true;
      fileIn.addEventListener('change', () => {
        const f = fileIn.files?.[0];
        if (!f) return;
        f.text().then((txt) => {
          const clean = sanitizeSvgMarkup(txt);
          answers.faviconSvg = clean;
          answers.brandLogoSvg = clean;
          previewBox.innerHTML = clean;
          callbacks.onNotify(`Loaded vector mark: ${f.name}`);
        });
      });
      uploadLabel.appendChild(fileIn);

      const studioBtn = document.createElement('button');
      studioBtn.type = 'button';
      studioBtn.className = 'tb-btn';
      studioBtn.appendChild(createIcon('pen-tool', 14));
      studioBtn.append(' Open Brand Studio');
      studioBtn.addEventListener('click', () => callbacks.onOpenBrandStudio());

      const savedAssets = loadSavedBrandAssets();
      brandBtns.append(uploadLabel, studioBtn);
      if (savedAssets.length > 0) {
        const pickSel = makeSelectField(
          'Saved Brand Library',
          '',
          [{ value: '', label: 'Select saved vector...' }, ...savedAssets.map((a) => ({ value: a.id, label: a.name }))],
          (id) => {
            const found = savedAssets.find((a) => a.id === id);
            if (!found) return;
            answers.faviconSvg = found.svg;
            answers.brandLogoSvg = found.svg;
            previewBox.innerHTML = found.svg;
          }
        );
        brandBtns.appendChild(pickSel);
      }

      brandRow.append(previewBox, brandBtns);

      const grid = document.createElement('div');
      grid.className = 'setup-grid-2';
      grid.append(
        makeSelectField(
          'Navigation Bar Style',
          answers.headerStyle,
          [
            { value: 'bar', label: 'Standard Top Bar' },
            { value: 'centered', label: 'Centered Logo & Nav' },
            { value: 'sidebar', label: 'Dashboard / App Nav' },
          ],
          (v) => (answers.headerStyle = v as TemplateWizardAnswers['headerStyle'])
        ),
        makeSelectField(
          'Default Language',
          answers.language || 'en',
          [
            { value: 'en', label: 'English (en)' },
            { value: 'es', label: 'Spanish (es)' },
            { value: 'fr', label: 'French (fr)' },
            { value: 'de', label: 'German (de)' },
            { value: 'ja', label: 'Japanese (ja)' },
          ],
          (v) => (answers.language = v)
        ),
        makeSelectField(
          'Default Currency',
          answers.currency || 'USD',
          [
            { value: 'USD', label: 'USD ($)' },
            { value: 'EUR', label: 'EUR (€)' },
            { value: 'GBP', label: 'GBP (£)' },
            { value: 'PHP', label: 'PHP (₱)' },
            { value: 'JPY', label: 'JPY (¥)' },
          ],
          (v) => (answers.currency = v)
        )
      );

      const lockRow = makeCheckboxRow(
        'Lock Shared Header & Footer Across All Pages',
        'Synchronize edits to header and footer navigation automatically across every page in the project.',
        Boolean(answers.lockSharedHeaderFooter),
        (v) => (answers.lockSharedHeaderFooter = v)
      );

      card.append(secTitle, brandRow, grid, lockRow);
    } else if (step === 3) {
      const secTitle = document.createElement('h2');
      secTitle.className = 'setup-card-title';
      secTitle.textContent = 'Authentication, Database & Modules';

      const grid = document.createElement('div');
      grid.className = 'setup-grid-2';
      grid.append(
        makeSelectField(
          'Authentication Mode',
          answers.authMode || 'none',
          [
            { value: 'none', label: 'Public / No Auth Required' },
            { value: 'email-password', label: 'Email + Password (JWT Session)' },
            { value: 'oauth-magic', label: 'OAuth / Magic Link Sign-In' },
            { value: 'members-only', label: 'Protected Members Portal' },
          ],
          (v) => (answers.authMode = v as WizardAuthMode)
        ),
        makeSelectField(
          'Database Connector',
          answers.databaseProvider || 'none',
          [
            { value: 'none', label: 'Client State Only (None)' },
            { value: 'cloudflare-d1', label: 'Cloudflare D1 (SQLite Edge)' },
            { value: 'postgres', label: 'PostgreSQL / Neon / RDS' },
            { value: 'supabase', label: 'Supabase (Postgres + Auth)' },
            { value: 'firebase', label: 'Firebase Firestore' },
            { value: 'mysql', label: 'MySQL / PlanetScale' },
            { value: 'mongodb', label: 'MongoDB Atlas' },
            { value: 'sqlite', label: 'Local SQLite / Turso' },
          ],
          (v) => (answers.databaseProvider = v as WizardDatabaseProvider)
        ),
        makeSelectField(
          'Backend Runtime Target',
          answers.backendTarget || 'static',
          [
            { value: 'static', label: 'Static HTML/CSS/JS' },
            { value: 'node-ts', label: 'Node.js / Express / TypeScript' },
            { value: 'php', label: 'PHP' },
            { value: 'laravel', label: 'Laravel (PHP)' },
            { value: 'ruby', label: 'Ruby / Rails / Sinatra' },
            { value: 'python', label: 'Python / FastAPI' },
            { value: 'go', label: 'Go' },
            { value: 'rust', label: 'Rust' },
          ],
          (v) => {
            answers.backendTarget = v as BackendKind;
            answers.hostingTarget = v === 'node-ts' ? 'node' : 'static';
          }
        )
      );

      const modTitle = document.createElement('div');
      modTitle.className = 'section-label';
      modTitle.style.marginTop = '12px';
      modTitle.textContent = 'Starter Sections & Logic Modules';

      const featGrid = document.createElement('div');
      featGrid.className = 'setup-grid-2';
      const activeSet = new Set<WizardFeatureId>(answers.features);
      for (const opt of WIZARD_FEATURE_OPTIONS) {
        featGrid.appendChild(
          makeCheckboxRow(opt.label, opt.desc, activeSet.has(opt.id), (checked) => {
            if (checked) activeSet.add(opt.id);
            else activeSet.delete(opt.id);
            answers.features = Array.from(activeSet);
          })
        );
      }

      card.append(secTitle, grid, modTitle, featGrid);
    } else if (step === 4) {
      const secTitle = document.createElement('h2');
      secTitle.className = 'setup-card-title';
      secTitle.textContent = 'Cloudflare Edge, Payments & BYOK API';

      const cfToggle = makeCheckboxRow(
        'Enable Cloudflare Workers, Pages & Edge Security Headers',
        'Pre-configures wrangler.jsonc, _headers (CSP + HSTS), and Turnstile verification hooks.',
        Boolean(answers.cloudflareEnabled),
        (v) => (answers.cloudflareEnabled = v)
      );
      const payToggle = makeCheckboxRow(
        'Include Checkout, Wallet, Currency & Coupon Sections',
        'Adds responsive payment and promo logic with client Luhn check and tokenized session calls.',
        Boolean(answers.paymentsEnabled),
        (v) => (answers.paymentsEnabled = v)
      );

      const grid = document.createElement('div');
      grid.className = 'setup-grid-2';
      grid.append(
        makeField(
          'Cloudflare Turnstile Public Site Key',
          answers.turnstileSiteKey || '',
          '1x00000000000000000000AA (optional)',
          (v) => (answers.turnstileSiteKey = v)
        ),
        makeField(
          'API / BYOK Proxy Base Route',
          answers.llmEndpoint || '/api',
          '/api or https://api.example.com',
          (v) => (answers.llmEndpoint = v)
        )
      );

      card.append(secTitle, cfToggle, payToggle, grid);
    } else {
      const secTitle = document.createElement('h2');
      secTitle.className = 'setup-card-title';
      secTitle.textContent = 'Configuration Summary';

      const rows: [string, string][] = [
        ['Foundation', targetMode === 'active' ? 'Current Active Project' : `Template: ${targetMode}`],
        ['Site Name', answers.siteName],
        ['Domain', answers.domain || 'Not set'],
        ['Theme & Accent', `${answers.surfacePalette} / ${answers.accentColor}`],
        ['Language & Currency', `${answers.language || 'en'} / ${answers.currency || 'USD'}`],
        ['Shared Header & Footer', answers.lockSharedHeaderFooter ? 'Locked across all pages' : 'Per page'],
        ['Auth & Database', `${answers.authMode || 'none'} / ${answers.databaseProvider || 'none'}`],
        ['Cloudflare Edge', answers.cloudflareEnabled ? 'Enabled' : 'Disabled'],
        ['Backend Runtime', answers.backendTarget || 'static'],
        ['Modules Selected', `${answers.features.length} starter modules`],
      ];

      const summaryList = document.createElement('div');
      summaryList.className = 'setup-summary-grid';
      for (const [k, v] of rows) {
        const cell = document.createElement('div');
        cell.className = 'setup-summary-item';
        const kEl = document.createElement('div');
        kEl.className = 'setup-summary-key';
        kEl.textContent = k;
        const vEl = document.createElement('div');
        vEl.className = 'setup-summary-val';
        vEl.textContent = v;
        cell.append(kEl, vEl);
        summaryList.appendChild(cell);
      }

      card.append(secTitle, summaryList);
    }

    // Nav Bar
    const navBar = document.createElement('div');
    navBar.className = 'setup-nav-bar';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'tb-btn';
    prevBtn.textContent = step === 1 ? 'Cancel' : 'Previous';
    prevBtn.addEventListener('click', () => {
      if (step === 1) {
        callbacks.onBack();
      } else {
        step -= 1;
        render();
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'tb-btn tb-btn-primary';
    nextBtn.textContent = step < 5 ? 'Continue' : 'Apply Configuration & Open Studio';
    nextBtn.addEventListener('click', () => {
      if (step < 5) {
        step += 1;
        render();
        return;
      }
      const tpl = CERTIFIED_TEMPLATES.find((t) => t.id === targetMode);
      const built = tpl
        ? applyTemplateWizardAnswers(tpl, answers)
        : applySetupAnswersToExistingProject(store.getState().project, answers);
      store.loadProject(built);
      saveSiteProject(built, tpl ? null : getActiveSiteId());
      store.setStudioView('editor');
      callbacks.onNotify(`Applied setup configuration for "${built.manifest.name}"`);
      callbacks.onComplete();
    });

    const skipTpl = CERTIFIED_TEMPLATES.find((t) => t.id === targetMode);
    if (skipTpl) {
      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'tb-btn';
      skipBtn.textContent = 'Skip Q&A & Load Template';
      skipBtn.addEventListener('click', () => {
        const built = skipTpl.build();
        store.loadProject(built);
        saveSiteProject(built, null);
        store.setStudioView('editor');
        callbacks.onNotify(`Created new site from "${built.manifest.name}"`);
        callbacks.onComplete();
      });
      navBar.append(prevBtn, skipBtn, nextBtn);
    } else {
      navBar.append(prevBtn, nextBtn);
    }
    container.append(head, stepper, card, navBar);
    root.replaceChildren(container);
  }

  function open(templateId?: string): void {
    step = 1;
    targetMode = templateId || 'active';
    const tpl = CERTIFIED_TEMPLATES.find((t) => t.id === targetMode);
    answers = buildDefaultsFromProject(tpl);
    store.setStudioView('setup');
    render();
  }

  function refresh(): void {
    render();
  }

  render();
  return { element: root, open, refresh };
}
