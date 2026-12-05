import { getEditionCapabilities } from '../core/edition';
import {
  type AdminModeScope,
  type AiProviderKind,
  type ArchiveLicense,
  grantAdminMode,
  isAdminModeActive,
  type KdfStrength,
  loadSettings,
  resetSettings,
  saveSettings,
  type SiteDeleteMode,
  type StudioDensity,
} from '../core/settings';
import type { KaalonStore } from '../core/state';
import { getActiveSiteId } from '../core/workspaceRegistry';
import { createIcon } from './icons';

export type SettingsTabId =
  | 'appearance'
  | 'archive'
  | 'commercial'
  | 'preview'
  | 'admin'
  | 'ai'
  | 'backup';

export interface SettingsModalController {
  element: HTMLElement;
  open: (tab?: SettingsTabId) => void;
  close: () => void;
  refresh: () => void;
}

export function createSettingsModal(
  store: KaalonStore,
  onNotify: (msg: string) => void,
  onOpenOnboarding?: () => void
): SettingsModalController {
  const pageView = document.createElement('section');
  pageView.className = 'studio-section-view settings-page-view';
  pageView.hidden = true;

  const shell = document.createElement('div');
  shell.className = 'studio-section-shell';

  const sidebar = document.createElement('aside');
  sidebar.className = 'studio-section-sidebar';

  const sideHead = document.createElement('div');
  sideHead.className = 'studio-section-side-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('settings', 16));
  const titleEl = document.createElement('span');
  titleEl.textContent = 'Settings';
  titleWrap.appendChild(titleEl);

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'tb-btn';
  backBtn.textContent = 'Back to Editor';
  backBtn.addEventListener('click', () => close());
  sideHead.append(titleWrap, backBtn);

  const navList = document.createElement('nav');
  navList.className = 'studio-section-nav';
  sidebar.append(sideHead, navList);

  const mainCol = document.createElement('div');
  mainCol.className = 'studio-section-main';

  const mainHeader = document.createElement('div');
  mainHeader.className = 'studio-section-main-head';
  const mainTitle = document.createElement('h2');
  mainTitle.className = 'studio-section-title';
  const mainDesc = document.createElement('p');
  mainDesc.className = 'studio-section-desc';
  mainHeader.append(mainTitle, mainDesc);

  const body = document.createElement('div');
  body.className = 'studio-section-content settings-modal-body';

  mainCol.append(mainHeader, body);
  shell.append(sidebar, mainCol);
  pageView.appendChild(shell);

  let activeTab: SettingsTabId = 'appearance';

  function close(): void {
    store.setStudioView('editor');
  }

  function makeInputRow(
    label: string,
    val: string,
    placeholder: string,
    onCommit: (v: string) => void,
    type = 'text'
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'prop-field';
    const l = document.createElement('label');
    l.textContent = label;
    const inp = document.createElement('input');
    inp.type = type;
    inp.className = 'prop-input';
    inp.value = val;
    inp.placeholder = placeholder;
    inp.addEventListener('change', () => onCommit(inp.value));
    wrap.append(l, inp);
    return wrap;
  }

  function makeSelectRow(
    label: string,
    val: string,
    options: { v: string; l: string }[],
    onCommit: (v: string) => void
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'prop-field';
    const l = document.createElement('label');
    l.textContent = label;
    const sel = document.createElement('select');
    sel.className = 'prop-select';
    for (const o of options) {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      if (o.v === val) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => onCommit(sel.value));
    wrap.append(l, sel);
    return wrap;
  }

  function makeToggleRow(label: string, checked: boolean, onCommit: (b: boolean) => void): HTMLElement {
    const row = document.createElement('label');
    row.className = 'dropdown-check-row settings-check-row';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'k-switch';
    chk.checked = checked;
    chk.addEventListener('change', () => onCommit(chk.checked));
    const span = document.createElement('span');
    span.textContent = label;
    row.append(chk, span);
    return row;
  }

  function render(): void {
    const cfg = loadSettings();
    const tabs: { id: SettingsTabId; group: string; label: string; desc: string }[] = [
      {
        id: 'appearance',
        group: 'Studio',
        label: 'Appearance & Studio',
        desc: 'Customize window title branding, accent color, theme, layout density, and site deletion behavior.',
      },
      {
        id: 'preview',
        group: 'Studio',
        label: 'Live Preview & Hosting',
        desc: 'Enable real-time preview reload across browser windows, local/LAN servers, self-hosted VPS, and deploy webhooks.',
      },
      {
        id: 'archive',
        group: 'Security & Archive',
        label: '.kaalon Key & Properties',
        desc: 'Configure encryption key prefixes, PBKDF2 iterations, author metadata, and custom .kaalon archive properties.',
      },
      {
        id: 'commercial',
        group: 'Security & Archive',
        label: 'Publishing & Export',
        desc: 'Set default domains, copyright footers, strict CSP HTML headers, and generated code comment defaults.',
      },
      {
        id: 'admin',
        group: 'Security & Archive',
        label: 'Admin Mode',
        desc: 'Manage temporary or permanent elevated permissions globally or scoped to the current site.',
      },
      {
        id: 'ai',
        group: 'Integrations & Backup',
        label: 'AI Control & Limits',
        desc: 'Connect personal BYOK endpoints and toggle exact capability locks for AI tools.',
      },
      {
        id: 'backup',
        group: 'Integrations & Backup',
        label: 'Backup & Reset',
        desc: 'Export local preferences as JSON or reset studio settings to defaults.',
      },
    ];

    const curDef = tabs.find((t) => t.id === activeTab) ?? tabs[0];
    mainTitle.textContent = curDef.label;
    mainDesc.textContent = curDef.desc;

    navList.replaceChildren();
    let lastGroup = '';
    for (const t of tabs) {
      if (t.group !== lastGroup) {
        lastGroup = t.group;
        const g = document.createElement('div');
        g.className = 'ent-nav-group-label';
        g.textContent = t.group;
        navList.appendChild(g);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-section-nav-btn' + (activeTab === t.id ? ' active' : '');
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        activeTab = t.id;
        render();
      });
      navList.appendChild(btn);
    }

    body.replaceChildren();

    if (activeTab === 'appearance') {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const grid = document.createElement('div');
      grid.className = 'prop-grid';
      grid.append(
        makeInputRow('Studio Workspace Title', cfg.studioBrandName, 'Kaalon', (v) => {
          saveSettings({ studioBrandName: v });
          onNotify('Updated studio workspace title');
        }),
        makeInputRow('Primary Accent Hex', cfg.studioAccentColor, '#2563eb', (v) => {
          saveSettings({ studioAccentColor: v });
          render();
          onNotify('Updated studio accent color');
        })
      );

      const swatchRow = document.createElement('div');
      swatchRow.className = 'settings-swatch-row';
      for (const hex of ['#2563eb', '#059669', '#d97706', '#e11d48', '#0f172a', '#4f46e5']) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'settings-swatch-btn' + (cfg.studioAccentColor.toLowerCase() === hex ? ' active' : '');
        sw.style.background = hex;
        sw.title = `Set accent color ${hex}`;
        sw.addEventListener('click', () => {
          saveSettings({ studioAccentColor: hex });
          render();
        });
        swatchRow.appendChild(sw);
      }

      const optsGrid = document.createElement('div');
      optsGrid.className = 'prop-grid';
      optsGrid.append(
        makeSelectRow(
          'UI Theme Mode',
          store.getState().theme,
          [
            { v: 'light', l: 'Clean Studio Light' },
            { v: 'obsidian', l: 'Graphite Studio Dark' },
          ],
          (v) => store.setTheme(v === 'obsidian' ? 'obsidian' : 'light')
        ),
        makeSelectRow(
          'Interface Density',
          cfg.studioDensity,
          [
            { v: 'comfortable', l: 'Comfortable Spacing' },
            { v: 'compact', l: 'Compact Workspace' },
          ],
          (v) => saveSettings({ studioDensity: v as StudioDensity })
        ),
        makeSelectRow(
          'Default Canvas Breakpoint',
          cfg.defaultViewport,
          [
            { v: 'desktop', l: 'Desktop (1280px)' },
            { v: 'tablet', l: 'Tablet (768px)' },
            { v: 'mobile', l: 'Mobile (390px)' },
          ],
          (v) => saveSettings({ defaultViewport: v as 'desktop' | 'tablet' | 'mobile' })
        ),
        makeSelectRow(
          'Site Deletion Behavior',
          cfg.siteDeleteMode,
          [
            { v: 'trash', l: 'Move deleted sites to Trash (Recoverable)' },
            { v: 'permanent', l: 'Delete sites permanently (Ask confirmation)' },
          ],
          (v) => {
            saveSettings({ siteDeleteMode: (v === 'permanent' ? 'permanent' : 'trash') as SiteDeleteMode });
            onNotify('Updated site deletion preference');
          }
        )
      );

      const gridToggle = makeToggleRow('Show Studio Canvas Alignment Dot Grid', cfg.showCanvasGrid, (b) =>
        saveSettings({ showCanvasGrid: b })
      );

      card.append(grid, swatchRow, optsGrid, gridToggle);

      if (onOpenOnboarding) {
        const wizardBtn = document.createElement('button');
        wizardBtn.type = 'button';
        wizardBtn.className = 'tb-btn';
        wizardBtn.textContent = 'Run Studio Setup Wizard';
        wizardBtn.addEventListener('click', () => {
          close();
          onOpenOnboarding();
        });
        card.appendChild(wizardBtn);
      }

      body.appendChild(card);
    } else if (activeTab === 'archive') {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const desc = document.createElement('p');
      desc.className = 'modal-desc';
      desc.textContent =
        'Customize how .kaalon project archives are sealed, encrypted, and stamped with metadata. All exports retain the portable .kaalon file extension.';

      const grid = document.createElement('div');
      grid.className = 'prop-grid';
      grid.append(
        makeInputRow('Custom Key Prefix (2–8 uppercase chars)', cfg.keyPrefix, 'KLN or ACME', (v) => {
          saveSettings({ keyPrefix: v });
          render();
          onNotify('Updated custom .kaalon key prefix');
        }),
        makeSelectRow(
          'Encryption KDF Iterations (PBKDF2-SHA256)',
          cfg.kdfStrength,
          [
            { v: 'standard', l: 'Standard (150,000 iterations)' },
            { v: 'enterprise', l: 'Recommended (250,000 iterations)' },
            {
              v: 'ultra',
              l: getEditionCapabilities().ultraKdfEncryption
                ? 'High-Assurance (310,000)'
                : 'High-Assurance 310,000 (Kaalon Desktop)',
            },
          ],
          (v) => {
            if (v === 'ultra' && !getEditionCapabilities().ultraKdfEncryption) {
              onNotify('310k PBKDF2 unlocks natively in Kaalon Desktop; using 250k in Web.');
              saveSettings({ kdfStrength: 'enterprise' });
              render();
              return;
            }
            saveSettings({ kdfStrength: v as KdfStrength });
          }
        ),
        makeInputRow('Default Archive Author', cfg.archiveAuthor, 'Author Name', (v) =>
          saveSettings({ archiveAuthor: v })
        ),
        makeInputRow('Organization / Team', cfg.archiveOrganization, 'Studio / Org', (v) =>
          saveSettings({ archiveOrganization: v })
        ),
        makeSelectRow(
          'Default Archive License',
          cfg.archiveLicense,
          [
            { v: 'MIT', l: 'MIT Open Source' },
            { v: 'Apache-2.0', l: 'Apache 2.0' },
            { v: 'Commercial', l: 'Commercial License' },
            { v: 'Proprietary', l: 'Proprietary / Internal' },
          ],
          (v) => saveSettings({ archiveLicense: v as ArchiveLicense })
        ),
        makeInputRow('Archive Release Tag', cfg.archiveVersionTag, '1.0.0', (v) =>
          saveSettings({ archiveVersionTag: v })
        )
      );

      const defPass = makeInputRow(
        'Default Local Archive Passphrase (optional)',
        cfg.defaultPassphrase,
        'Leave empty to choose or generate per export',
        (v) => saveSettings({ defaultPassphrase: v }),
        'password'
      );

      const customHead = document.createElement('div');
      customHead.className = 'section-label';
      customHead.textContent = 'Custom .kaalon Archive Properties';

      const propsList = document.createElement('div');
      propsList.className = 'deps-items-list';
      for (const [k, v] of Object.entries(cfg.customProperties)) {
        const row = document.createElement('div');
        row.className = 'file-row';
        const span = document.createElement('span');
        span.textContent = `${k} = ${v}`;
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'file-del-btn';
        rm.textContent = '×';
        rm.addEventListener('click', () => {
          const next = { ...cfg.customProperties };
          delete next[k];
          saveSettings({ customProperties: next });
          render();
        });
        row.append(span, rm);
        propsList.appendChild(row);
      }

      const addRow = document.createElement('div');
      addRow.className = 'inline-add-row';
      const kIn = document.createElement('input');
      kIn.className = 'mini-input';
      kIn.placeholder = 'Property key (e.g. client_id)';
      const vIn = document.createElement('input');
      vIn.className = 'mini-input';
      vIn.placeholder = 'Value (e.g. SITE-402)';
      const addPropBtn = document.createElement('button');
      addPropBtn.type = 'button';
      addPropBtn.className = 'tb-btn';
      addPropBtn.textContent = 'Add Property';
      addPropBtn.addEventListener('click', () => {
        if (!kIn.value.trim()) return;
        saveSettings({
          customProperties: { ...cfg.customProperties, [kIn.value.trim()]: vIn.value.trim() },
        });
        render();
      });
      addRow.append(kIn, vIn, addPropBtn);

      card.append(desc, grid, defPass, customHead, propsList, addRow);
      body.appendChild(card);
    } else if (activeTab === 'commercial') {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const grid = document.createElement('div');
      grid.className = 'prop-grid';
      grid.append(
        makeInputRow('Default Primary Domain', cfg.defaultDomain, 'app.yourdomain.com', (v) =>
          saveSettings({ defaultDomain: v })
        ),
        makeInputRow('Default Copyright Notice', cfg.customCopyright, '© 2026 Organization', (v) =>
          saveSettings({ customCopyright: v })
        )
      );

      const t1 = makeToggleRow(
        'Emit Strict Content-Security-Policy (CSP) <meta> tag on HTML Export',
        cfg.strictCspExport,
        (b) => saveSettings({ strictCspExport: b })
      );
      const t2 = makeToggleRow(
        'Include Kaalon Generator Meta Tag in Exported Pages',
        cfg.includeGeneratorMeta,
        (b) => saveSettings({ includeGeneratorMeta: b })
      );
      const t3 = makeToggleRow(
        'Enable Educational Code Guides on New Exports by Default',
        cfg.defaultCodeGuides,
        (b) => {
          saveSettings({ defaultCodeGuides: b });
          store.setIncludeCodeGuides(b);
        }
      );

      card.append(grid, t1, t2, t3);
      body.appendChild(card);
    } else if (activeTab === 'preview') {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const t1 = makeToggleRow(
        'Sync open Live Preview windows & Desktop host server automatically on every change',
        cfg.livePreviewAutoSync,
        (b) => saveSettings({ livePreviewAutoSync: b })
      );
      const t2 = makeToggleRow(
        'Auto-publish updates live when connected to Self-Hosted VPS mode',
        cfg.vpsAutoPublishOnEdit,
        (b) => saveSettings({ vpsAutoPublishOnEdit: b })
      );
      const hookRow = makeInputRow(
        'Optional Hosting / Deploy Webhook URL (HTTPS POST)',
        cfg.hostingWebhookUrl,
        'https://hooks.yourdomain.com/deploy',
        (v) => {
          saveSettings({ hostingWebhookUrl: v.trim() });
          onNotify('Saved deploy webhook preference');
        },
        'url'
      );
      card.append(t1, t2, hookRow);
      body.appendChild(card);
    } else if (activeTab === 'admin') {
      const siteId = getActiveSiteId();
      const siteName = store.getState().project.manifest.name || 'Current Website';
      const status = isAdminModeActive(cfg, siteId);

      const statusCard = document.createElement('div');
      statusCard.className = 'ent-card';
      const stHead = document.createElement('strong');
      stHead.textContent = `Current Status: ${status.label}`;
      const stDesc = document.createElement('div');
      stDesc.style.fontSize = '12px';
      stDesc.style.color = 'var(--text-secondary)';
      stDesc.style.marginTop = '4px';
      stDesc.textContent =
        'Admin Mode unlocks terminal presets, destructive cleanup, security overrides, and server configuration for a timed window or permanently.';
      statusCard.append(stHead, stDesc);

      const globalHead = document.createElement('div');
      globalHead.className = 'section-label';
      globalHead.textContent = 'Global Studio Admin Mode';
      const globalRow = document.createElement('div');
      globalRow.className = 'topbar-group';
      const addAdminBtn = (label: string, mode: AdminModeScope, mins = 30, targetSite?: string | null) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = mode === 'off' ? 'tb-btn' : 'tb-btn tb-btn-primary';
        b.textContent = label;
        b.addEventListener('click', () => {
          const next = grantAdminMode(mode, mins, targetSite);
          onNotify(`Updated Admin Mode: ${isAdminModeActive(next, siteId).label}`);
          render();
        });
        return b;
      };
      globalRow.append(
        addAdminBtn('Enable 15 min', 'timed', 15),
        addAdminBtn('Enable 1 hour', 'timed', 60),
        addAdminBtn('Enable 4 hours', 'timed', 240),
        addAdminBtn('Enable Forever', 'forever'),
        addAdminBtn('Turn Off Global', 'off')
      );

      const siteHead = document.createElement('div');
      siteHead.className = 'section-label';
      siteHead.textContent = `Per-Website Admin Override (${siteName})`;
      const siteRow = document.createElement('div');
      siteRow.className = 'topbar-group';
      if (siteId) {
        siteRow.append(
          addAdminBtn('Allow Site (30 min)', 'timed', 30, siteId),
          addAdminBtn('Allow Site Forever', 'forever', 0, siteId),
          addAdminBtn('Clear Site Override', 'off', 0, siteId)
        );
      } else {
        const note = document.createElement('span');
        note.style.fontSize = '12px';
        note.style.color = 'var(--text-secondary)';
        note.textContent = 'Save or open a website from Sites Dashboard to grant site-specific Admin Mode.';
        siteRow.appendChild(note);
      }

      body.append(statusCard, globalHead, globalRow, siteHead, siteRow);
    } else if (activeTab === 'ai') {
      const ai = cfg.aiPermissions;
      const updateAi = (patch: Partial<typeof ai>) => {
        saveSettings({ aiPermissions: { ...loadSettings().aiPermissions, ...patch } });
      };

      const card = document.createElement('div');
      card.className = 'ent-card';
      const info = document.createElement('p');
      info.className = 'modal-desc';
      info.textContent =
        'Connect your own AI endpoint key (stored locally under the storage key name below). By default, Full Control allows AI assistants to manage canvas, styles, logic, backend, security, and terminal tools unless locked below.';

      const provGrid = document.createElement('div');
      provGrid.className = 'prop-grid';
      provGrid.append(
        makeSelectRow(
          'AI Provider Protocol (BYOK)',
          ai.provider,
          [
            { v: 'openai-compat', l: 'OpenAI-Compatible API' },
            { v: 'openrouter', l: 'OpenRouter' },
            { v: 'anthropic', l: 'Anthropic Messages' },
            { v: 'gemini', l: 'Google Gemini API' },
            { v: 'ollama', l: 'Local Ollama (127.0.0.1:11434)' },
            { v: 'custom', l: 'Custom Proxy Endpoint' },
          ],
          (v) => updateAi({ provider: v as AiProviderKind })
        ),
        makeInputRow('Model ID', ai.model, 'gpt-4o-mini', (v) => updateAi({ model: v })),
        makeInputRow('API Endpoint URL', ai.endpoint, 'https://api.openai.com/v1/chat/completions', (v) =>
          updateAi({ endpoint: v })
        ),
        makeInputRow('Browser Key Storage Name', ai.apiKeyStorageKey, 'kaalon_byok_llm_key', (v) =>
          updateAi({ apiKeyStorageKey: v.trim() || 'kaalon_byok_llm_key' })
        )
      );

      const permHead = document.createElement('div');
      permHead.className = 'section-label';
      permHead.textContent = 'AI Capabilities & Restrictions';

      const masterFull = makeToggleRow(
        'Allow Full Control Over Kaalon Studio (all tools unlocked unless individually locked below)',
        ai.fullControl,
        (b) => {
          updateAi({
            fullControl: b,
            ...(b
              ? {
                  allowCanvasEdits: true,
                  allowStyleEdits: true,
                  allowPageMutations: true,
                  allowLogicMutations: true,
                  allowCodeInjection: true,
                  allowBackendScaffold: true,
                  allowSecurityChanges: true,
                  allowTerminalCommands: true,
                  allowDeleteActions: true,
                  allowBrandStudioEdits: true,
                }
              : {}),
          });
          render();
        }
      );

      const permList: { key: keyof typeof ai; label: string }[] = [
        { key: 'enabled', label: 'Enable AI Assistant Inside Studio' },
        { key: 'requireConfirmation', label: 'Require Manual Approval Before Executing AI Actions' },
        { key: 'allowCanvasEdits', label: 'Lock/Allow: Insert, Move & Edit Canvas Elements' },
        { key: 'allowStyleEdits', label: 'Lock/Allow: Layout, Liquid Glass, Shadows & Spacing Styles' },
        { key: 'allowPageMutations', label: 'Lock/Allow: Add, Duplicate, Delete Pages & Shared Headers' },
        { key: 'allowLogicMutations', label: 'Lock/Allow: Create & Modify Visual Logic Blocks' },
        { key: 'allowCodeInjection', label: 'Lock/Allow: Custom HTML, CSS & JS Code Edits' },
        { key: 'allowBackendScaffold', label: 'Lock/Allow: Generate PHP, Laravel, Ruby & Cloudflare Backends' },
        { key: 'allowSecurityChanges', label: 'Lock/Allow: Modify Security Headers, Auth & Visibility Gates' },
        { key: 'allowTerminalCommands', label: 'Lock/Allow: Queue Terminal & No-Code Automation Tasks' },
        { key: 'allowBrandStudioEdits', label: 'Lock/Allow: Edit & Save Brand Studio Vector Assets' },
        { key: 'allowDeleteActions', label: 'Lock/Allow: Delete Elements, Stacks or Brand Designs' },
      ];

      const rulesBox = makeInputRow(
        'Custom AI Safety / Style Instructions',
        ai.customRules,
        'e.g. Never remove header nav links; use #2563eb primary CTA.',
        (v) => updateAi({ customRules: v })
      );

      card.append(info, provGrid, permHead, masterFull);
      for (const p of permList) {
        card.appendChild(
          makeToggleRow(p.label, Boolean(ai[p.key]), (b) => {
            updateAi({
              [p.key]: b,
              ...(p.key !== 'enabled' && p.key !== 'requireConfirmation' && !b ? { fullControl: false } : {}),
            } as Partial<typeof ai>);
            render();
          })
        );
      }
      card.appendChild(rulesBox);
      body.appendChild(card);
    } else {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const expBtn = document.createElement('button');
      expBtn.type = 'button';
      expBtn.className = 'tb-btn';
      expBtn.textContent = 'Export Preferences JSON';
      expBtn.addEventListener('click', () => {
        const safeCopy = { ...loadSettings(), defaultPassphrase: '' };
        const blob = new Blob([JSON.stringify(safeCopy, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kaalon-settings.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        onNotify('Exported settings JSON (default passphrase omitted)');
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'tb-btn';
      resetBtn.style.color = 'var(--danger)';
      resetBtn.textContent = 'Reset All Studio Settings to Defaults';
      resetBtn.addEventListener('click', () => {
        resetSettings();
        render();
        onNotify('Reset studio preferences to defaults');
      });

      const row = document.createElement('div');
      row.className = 'topbar-group';
      row.append(expBtn, resetBtn);
      card.appendChild(row);
      body.appendChild(card);
    }
  }

  return {
    element: pageView,
    open: (tab = 'appearance') => {
      activeTab = tab;
      render();
      store.setStudioView('settings');
    },
    close,
    refresh: () => {
      if (store.getState().studioView !== 'settings') return;
      render();
    },
  };
}
