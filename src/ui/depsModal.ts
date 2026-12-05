import { BACKEND_TARGETS, compileBackendBundle, type BackendExportTarget } from '../core/backendExporter';
import { detectEdition, exportBackendZip, saveBackendFolderDesktop } from '../core/io';
import { sanitizeCdnUrl } from '../core/kaalonUiBundle';
import type { KaalonStore } from '../core/state';
import type { ProjectDependencies } from '../core/types';
import { createIcon } from './icons';

export type DepsModalTab = 'packages' | 'connectors' | 'cloudflare' | 'backend' | 'install';

export interface DepsModalController {
  element: HTMLElement;
  open: (tab?: DepsModalTab) => void;
  close: () => void;
}

const PRESET_CDNS: { label: string; type: 'css' | 'js'; url: string }[] = [
  { label: 'Chart.js 4 (JS)', type: 'js', url: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js' },
  { label: 'Lucide Icons (JS)', type: 'js', url: 'https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js' },
  { label: 'HTMX 2 (JS)', type: 'js', url: 'https://unpkg.com/htmx.org@2.0.4/dist/htmx.min.js' },
  { label: 'Animate.css (CSS)', type: 'css', url: 'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css' },
];

export function createDepsModal(
  store: KaalonStore,
  onNotify: (msg: string) => void
): DepsModalController {
  const edition = detectEdition();
  let activeTab: DepsModalTab = 'packages';
  let activeBackendTarget: BackendExportTarget = 'laravel';
  let activeBackendFile = '';

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-xl';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('package', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Packages, @kaalon/ui, API Connectors & Deployment';
  titleWrap.appendChild(titleText);

  const tabsSeg = document.createElement('div');
  tabsSeg.className = 'segmented';

  const tabDefs: { id: DepsModalTab; label: string }[] = [
    { id: 'packages', label: 'Packages & @kaalon/ui' },
    { id: 'connectors', label: 'BYOK API Keys' },
    { id: 'cloudflare', label: 'Cloudflare & Custom DB' },
    { id: 'backend', label: 'Backend Frameworks' },
    { id: 'install', label: 'VPS & Install' },
  ];

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  closeBtn.addEventListener('click', () => close());

  const rightHead = document.createElement('div');
  rightHead.className = 'topbar-group';
  rightHead.append(tabsSeg, closeBtn);
  header.append(titleWrap, rightHead);

  const body = document.createElement('div');
  body.className = 'studio-modal-body';
  body.style.maxHeight = '70vh';
  body.style.overflowY = 'auto';

  modal.append(header, body);
  backdrop.appendChild(modal);

  const getDeps = (): ProjectDependencies => {
    const raw = store.getState().project.manifest.dependencies ?? {};
    return {
      includeKaalonUi: Boolean(raw.includeKaalonUi),
      cdnLinks: [...(raw.cdnLinks ?? [])],
      npmPackages: [...(raw.npmPackages ?? [])],
      connectors: [...(raw.connectors ?? [])],
      customBackends: [...(raw.customBackends ?? [])],
      cloudflare: raw.cloudflare ? { ...raw.cloudflare } : undefined,
    };
  };

  function render(): void {
    if (backdrop.hidden) return;
    tabsSeg.replaceChildren();
    for (const td of tabDefs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn' + (activeTab === td.id ? ' active' : '');
      b.textContent = td.label;
      b.addEventListener('click', () => {
        activeTab = td.id;
        render();
      });
      tabsSeg.appendChild(b);
    }

    body.replaceChildren();
    const deps = getDeps();

    if (activeTab === 'packages') {
      const uiCard = document.createElement('div');
      uiCard.className = 'backend-meta-box';
      uiCard.style.marginTop = '0';
      uiCard.style.display = 'flex';
      uiCard.style.alignItems = 'center';
      uiCard.style.justifyContent = 'space-between';
      uiCard.style.gap = '12px';

      const uiInfo = document.createElement('div');
      const uiTitle = document.createElement('div');
      uiTitle.style.fontWeight = '600';
      uiTitle.textContent = '@kaalon/ui Design & Runtime Package (MIT)';
      const uiDesc = document.createElement('div');
      uiDesc.style.fontSize = '12px';
      uiDesc.style.color = 'var(--text-secondary)';
      uiDesc.style.marginTop = '4px';
      uiDesc.textContent = 'Bundles kaalon-ui.css + kaalon-ui.js into exported sites and adds @kaalon/ui to generated package.json.';
      uiInfo.append(uiTitle, uiDesc);

      const uiSwitch = document.createElement('input');
      uiSwitch.type = 'checkbox';
      uiSwitch.className = 'k-switch';
      uiSwitch.checked = Boolean(deps.includeKaalonUi);
      uiSwitch.addEventListener('change', () => {
        deps.includeKaalonUi = uiSwitch.checked;
        store.updateDependencies(deps);
        onNotify(uiSwitch.checked ? 'Enabled @kaalon/ui bundle' : 'Removed @kaalon/ui bundle');
      });
      uiCard.append(uiInfo, uiSwitch);

      const presetLbl = document.createElement('div');
      presetLbl.className = 'section-label';
      presetLbl.textContent = 'Vetted Open-Source CDN Libraries';
      const presetRow = document.createElement('div');
      presetRow.style.display = 'flex';
      presetRow.style.flexWrap = 'wrap';
      presetRow.style.gap = '6px';
      for (const p of PRESET_CDNS) {
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'tb-btn';
        pb.textContent = `+ ${p.label}`;
        pb.addEventListener('click', () => {
          const list = deps.cdnLinks ?? [];
          if (!list.some((x) => x.url === p.url)) {
            list.push({ type: p.type, url: p.url });
            deps.cdnLinks = list;
            store.updateDependencies(deps);
            render();
            onNotify(`Added ${p.label}`);
          }
        });
        presetRow.appendChild(pb);
      }

      const cdnLbl = document.createElement('div');
      cdnLbl.className = 'section-label';
      cdnLbl.textContent = 'Custom Stylesheet / Script URLs (HTTPS)';
      const cdnForm = document.createElement('form');
      cdnForm.className = 'inline-add-row';
      const cdnType = document.createElement('select');
      cdnType.className = 'prop-select';
      cdnType.style.width = '84px';
      for (const t of ['js', 'css'] as const) {
        const o = document.createElement('option');
        o.value = t;
        o.textContent = t.toUpperCase();
        cdnType.appendChild(o);
      }
      const cdnInput = document.createElement('input');
      cdnInput.type = 'url';
      cdnInput.className = 'mini-input';
      cdnInput.placeholder = 'https://cdn.example.com/lib.min.js';
      const cdnAddBtn = document.createElement('button');
      cdnAddBtn.type = 'submit';
      cdnAddBtn.className = 'tb-btn tb-btn-primary';
      cdnAddBtn.textContent = 'Add CDN';
      cdnForm.append(cdnType, cdnInput, cdnAddBtn);
      cdnForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const safe = sanitizeCdnUrl(cdnInput.value);
        if (!safe) {
          onNotify('Only valid http:// or https:// CDN URLs are allowed');
          return;
        }
        deps.cdnLinks = [...(deps.cdnLinks ?? []), { type: cdnType.value as 'css' | 'js', url: safe }];
        store.updateDependencies(deps);
        cdnInput.value = '';
        render();
      });

      const cdnList = document.createElement('div');
      for (const [idx, item] of (deps.cdnLinks ?? []).entries()) {
        const row = document.createElement('div');
        row.className = 'file-row';
        const span = document.createElement('span');
        span.textContent = `[${item.type.toUpperCase()}] ${item.url}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'file-del-btn';
        del.textContent = '×';
        del.addEventListener('click', () => {
          deps.cdnLinks = (deps.cdnLinks ?? []).filter((_, i) => i !== idx);
          store.updateDependencies(deps);
          render();
        });
        row.append(span, del);
        cdnList.appendChild(row);
      }

      const npmLbl = document.createElement('div');
      npmLbl.className = 'section-label';
      npmLbl.textContent = 'npm Dependencies (Emits package.json)';
      const npmForm = document.createElement('form');
      npmForm.className = 'inline-add-row';
      const pkgName = document.createElement('input');
      pkgName.type = 'text';
      pkgName.className = 'mini-input';
      pkgName.placeholder = 'Package name (e.g. zod)';
      const pkgVer = document.createElement('input');
      pkgVer.type = 'text';
      pkgVer.className = 'mini-input';
      pkgVer.style.maxWidth = '110px';
      pkgVer.placeholder = '^3.24.0';
      const npmAdd = document.createElement('button');
      npmAdd.type = 'submit';
      npmAdd.className = 'tb-btn';
      npmAdd.textContent = 'Add npm';
      npmForm.append(pkgName, pkgVer, npmAdd);
      npmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!pkgName.value.trim()) return;
        deps.npmPackages = [
          ...(deps.npmPackages ?? []),
          { name: pkgName.value.trim(), version: pkgVer.value.trim() || 'latest' },
        ];
        store.updateDependencies(deps);
        render();
      });

      const npmList = document.createElement('div');
      for (const [idx, pkg] of (deps.npmPackages ?? []).entries()) {
        const row = document.createElement('div');
        row.className = 'file-row';
        const span = document.createElement('span');
        span.textContent = `${pkg.name}@${pkg.version}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'file-del-btn';
        del.textContent = '×';
        del.addEventListener('click', () => {
          deps.npmPackages = (deps.npmPackages ?? []).filter((_, i) => i !== idx);
          store.updateDependencies(deps);
          render();
        });
        row.append(span, del);
        npmList.appendChild(row);
      }

      body.append(uiCard, presetLbl, presetRow, cdnLbl, cdnForm, cdnList, npmLbl, npmForm, npmList);
      return;
    }

    if (activeTab === 'connectors') {
      const note = document.createElement('p');
      note.className = 'modal-desc';
      note.textContent =
        'Kaalon includes zero built-in AI or tracking services. Configure your own REST, database, or external LLM proxy endpoints here to generate connectors.js and .env.example without exposing secret API keys inside browser HTML.';

      const form = document.createElement('form');
      form.className = 'inline-add-row';
      const cName = document.createElement('input');
      cName.type = 'text';
      cName.className = 'mini-input';
      cName.placeholder = 'Connector name (e.g. llmProxy)';
      const cUrl = document.createElement('input');
      cUrl.type = 'text';
      cUrl.className = 'mini-input';
      cUrl.placeholder = '/api/llm-chat';
      const cEnv = document.createElement('input');
      cEnv.type = 'text';
      cEnv.className = 'mini-input';
      cEnv.placeholder = 'OPENAI_API_KEY';
      const addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.className = 'tb-btn tb-btn-primary';
      addBtn.textContent = 'Add Connector';
      form.append(cName, cUrl, cEnv, addBtn);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!cName.value.trim() || !cUrl.value.trim()) return;
        deps.connectors = [
          ...(deps.connectors ?? []),
          { name: cName.value.trim(), endpoint: cUrl.value.trim(), envKey: cEnv.value.trim() || 'API_KEY' },
        ];
        store.updateDependencies(deps);
        render();
        onNotify(`Added connector ${cName.value.trim()}`);
      });

      const list = document.createElement('div');
      for (const [idx, c] of (deps.connectors ?? []).entries()) {
        const row = document.createElement('div');
        row.className = 'file-row';
        const span = document.createElement('span');
        span.textContent = `${c.name} -> ${c.endpoint} (env: ${c.envKey})`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'file-del-btn';
        del.textContent = '×';
        del.addEventListener('click', () => {
          deps.connectors = (deps.connectors ?? []).filter((_, i) => i !== idx);
          store.updateDependencies(deps);
          render();
        });
        row.append(span, del);
        list.appendChild(row);
      }

      body.append(note, form, list);
      return;
    }

    if (activeTab === 'backend') {
      const intro = document.createElement('p');
      intro.className = 'modal-desc';
      intro.textContent =
        'Export your pages, shared headers/footers, CSS, and interactive JS into PHP 8, Laravel Blade, Ruby on Rails, Sinatra, FastAPI, Node Express, or Go net/http repositories.';
      body.appendChild(intro);

      const grid = document.createElement('div');
      grid.className = 'backend-export-grid';

      const leftList = document.createElement('div');
      leftList.className = 'backend-target-list';
      for (const spec of BACKEND_TARGETS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'backend-target-btn' + (activeBackendTarget === spec.id ? ' active' : '');
        const titleEl = document.createElement('strong');
        titleEl.textContent = spec.name;
        const subEl = document.createElement('span');
        subEl.className = 'backend-target-sub';
        subEl.textContent = spec.runtime;
        btn.append(titleEl, subEl);
        btn.addEventListener('click', () => {
          activeBackendTarget = spec.id;
          activeBackendFile = '';
          render();
        });
        leftList.appendChild(btn);
      }

      const rightPane = document.createElement('div');
      rightPane.className = 'backend-preview-pane';
      const currentSpec = BACKEND_TARGETS.find((t) => t.id === activeBackendTarget) ?? BACKEND_TARGETS[0];
      const bundle = compileBackendBundle(store.getState().project, activeBackendTarget);
      const bundlePaths = Object.keys(bundle);
      if (!activeBackendFile || !bundlePaths.includes(activeBackendFile)) {
        activeBackendFile = bundlePaths[0] ?? '';
      }

      const specNote = document.createElement('div');
      specNote.className = 'backend-meta-box';
      specNote.style.marginTop = '0';
      const specDesc = document.createElement('div');
      specDesc.style.fontSize = '12px';
      specDesc.textContent = currentSpec.summary;
      const devCmd = document.createElement('div');
      devCmd.style.fontFamily = 'var(--font-mono)';
      devCmd.style.fontSize = '11px';
      devCmd.style.color = '#93c5fd';
      devCmd.style.marginTop = '4px';
      devCmd.textContent =
        edition === 'desktop'
          ? `Local run command: ${currentSpec.devCommand}`
          : `Dev server (${currentSpec.devCommand}) runs natively in Kaalon Desktop or on your VPS.`;
      specNote.append(specDesc, devCmd);

      const fileTabs = document.createElement('div');
      fileTabs.className = 'backend-file-tabs';
      for (const p of bundlePaths) {
        const fb = document.createElement('button');
        fb.type = 'button';
        fb.className = 'blocks-cat-pill' + (activeBackendFile === p ? ' active' : '');
        fb.textContent = p;
        fb.addEventListener('click', () => {
          activeBackendFile = p;
          render();
        });
        fileTabs.appendChild(fb);
      }

      const codeBox = document.createElement('pre');
      codeBox.className = 'backend-code-box';
      codeBox.textContent = bundle[activeBackendFile] ?? '';

      const actRow = document.createElement('div');
      actRow.className = 'topbar-group';

      const zipBtn = document.createElement('button');
      zipBtn.type = 'button';
      zipBtn.className = 'tb-btn tb-btn-primary';
      zipBtn.textContent = `Download ${currentSpec.name} .zip`;
      zipBtn.addEventListener('click', async () => {
        await exportBackendZip(store.getState().project, activeBackendTarget);
        onNotify(`Exported ${currentSpec.name} project bundle (.zip)`);
      });

      const scaffoldBtn = document.createElement('button');
      scaffoldBtn.type = 'button';
      scaffoldBtn.className = 'tb-btn';
      scaffoldBtn.textContent = 'Scaffold into Project Files';
      scaffoldBtn.addEventListener('click', () => {
        store.applyBackendScaffold(bundle, { kind: currentSpec.kind, framework: currentSpec.name });
        onNotify(`Added ${bundlePaths.length} ${currentSpec.name} files into Project Files`);
      });

      actRow.append(zipBtn, scaffoldBtn);

      if (edition === 'desktop') {
        const diskBtn = document.createElement('button');
        diskBtn.type = 'button';
        diskBtn.className = 'tb-btn';
        diskBtn.textContent = 'Save Folder to Disk...';
        diskBtn.addEventListener('click', async () => {
          const res = await saveBackendFolderDesktop(store.getState().project, activeBackendTarget);
          if (res) {
            onNotify(`Saved ${res.writtenCount} ${currentSpec.name} files to ${res.dirPath}`);
          }
        });
        actRow.appendChild(diskBtn);
      }

      rightPane.append(specNote, fileTabs, codeBox, actRow);
      grid.append(leftList, rightPane);
      body.appendChild(grid);
      return;
    }

    if (activeTab === 'cloudflare') {
      const st = store.getState();
      const cf = {
        projectName:
          deps.cloudflare?.projectName ||
          st.project.manifest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        accountId: deps.cloudflare?.accountId || '',
        turnstileSiteKey: deps.cloudflare?.turnstileSiteKey || '',
        kvNamespace: deps.cloudflare?.kvNamespace || 'KAALON_KV',
        d1Database: deps.cloudflare?.d1Database || 'kaalon_db',
        r2Bucket: deps.cloudflare?.r2Bucket || 'kaalon-assets',
      };
      const primaryDb = deps.customBackends?.[0] ?? {
        name: 'Primary Database API',
        kind: 'postgres',
        baseUrl: '/api',
        database: 'postgres',
        envKey: 'DATABASE_URL',
      };

      const desc = document.createElement('p');
      desc.className = 'modal-desc';
      desc.textContent =
        'Configure Cloudflare Pages / Workers bindings (KV, D1, R2, Turnstile) and external SQL/NoSQL adapters, then generate ready-to-deploy config files inside your project.';
      body.appendChild(desc);

      const cfGrid = document.createElement('div');
      cfGrid.className = 'setup-grid-2';

      const makeInp = (lblText: string, val: string, placeholder: string, onSet: (v: string) => void) => {
        const w = document.createElement('div');
        w.className = 'prop-field';
        const l = document.createElement('label');
        l.textContent = lblText;
        const i = document.createElement('input');
        i.type = 'text';
        i.className = 'prop-input';
        i.value = val;
        i.placeholder = placeholder;
        i.addEventListener('input', () => onSet(i.value));
        w.append(l, i);
        return w;
      };

      cfGrid.append(
        makeInp('Cloudflare Project Name', cf.projectName, 'my-site', (v) => (cf.projectName = v)),
        makeInp('Turnstile Public Site Key', cf.turnstileSiteKey, '1x00000000000000000000AA', (v) => (cf.turnstileSiteKey = v)),
        makeInp('Workers KV Binding', cf.kvNamespace, 'KAALON_KV', (v) => (cf.kvNamespace = v)),
        makeInp('D1 SQLite Database Name', cf.d1Database, 'kaalon_db', (v) => (cf.d1Database = v)),
        makeInp('R2 Bucket Name', cf.r2Bucket, 'kaalon-assets', (v) => (cf.r2Bucket = v)),
        makeInp('Custom Backend Base URL', primaryDb.baseUrl, '/api', (v) => (primaryDb.baseUrl = v)),
        makeInp('Database Engine (postgres/mysql/mongodb/sqlite/d1)', primaryDb.database, 'postgres', (v) => (primaryDb.database = v)),
        makeInp('Server Env Var Key', primaryDb.envKey, 'DATABASE_URL', (v) => (primaryDb.envKey = v))
      );

      const wranglerJson = JSON.stringify(
        {
          name: cf.projectName || 'kaalon-site',
          compatibility_date: '2026-01-01',
          pages_build_output_dir: './dist',
          ...(cf.kvNamespace ? { kv_namespaces: [{ binding: cf.kvNamespace, id: 'REPLACE_WITH_KV_ID' }] } : {}),
          ...(cf.d1Database ? { d1_databases: [{ binding: 'DB', database_name: cf.d1Database, database_id: 'REPLACE_WITH_D1_ID' }] } : {}),
          ...(cf.r2Bucket ? { r2_buckets: [{ binding: 'ASSETS', bucket_name: cf.r2Bucket }] } : {}),
        },
        null,
        2
      );

      const previewBox = document.createElement('pre');
      previewBox.className = 'backend-code-box';
      previewBox.textContent = wranglerJson;

      const btnRow = document.createElement('div');
      btnRow.className = 'topbar-group';
      btnRow.style.marginTop = '10px';

      const saveCfBtn = document.createElement('button');
      saveCfBtn.type = 'button';
      saveCfBtn.className = 'tb-btn';
      saveCfBtn.textContent = 'Save Config to Project';
      saveCfBtn.addEventListener('click', () => {
        store.updateDependencies({
          ...deps,
          cloudflare: cf,
          customBackends: [primaryDb],
        });
        onNotify('Saved Cloudflare & Custom DB config cleanly');
      });

      const writeFilesBtn = document.createElement('button');
      writeFilesBtn.type = 'button';
      writeFilesBtn.className = 'tb-btn tb-btn-primary';
      writeFilesBtn.textContent = 'Write wrangler.jsonc, _headers & Functions';
      writeFilesBtn.addEventListener('click', () => {
        store.applyProjectMutator((draft) => {
          draft.manifest.dependencies = {
            ...(draft.manifest.dependencies ?? {}),
            cloudflare: cf,
            customBackends: [primaryDb],
          };
          draft.files['wrangler.jsonc'] = wranglerJson + '\n';
          draft.files['_headers'] =
            '/*\n  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n';
          draft.files['_redirects'] = '/home /index.html 200\n';
          draft.files['functions/api/[[path]].ts'] =
            `export async function onRequest(context: { request: Request }) {\n  return new Response(JSON.stringify({ ok: true, db: ${JSON.stringify(primaryDb.database)}, runtime: 'cloudflare-pages-functions' }), {\n    headers: { 'Content-Type': 'application/json' },\n  });\n}\n`;
        });
        onNotify('Added wrangler.jsonc, _headers, _redirects, and functions/api/[[path]].ts');
      });

      btnRow.append(saveCfBtn, writeFilesBtn);
      body.append(cfGrid, previewBox, btnRow);
      return;
    }

    // Install & Commercial / VPS Deploy Tab
    const commands: { title: string; cmd: string }[] = [
      { title: 'Ubuntu / Debian VPS Install (systemd service + auto credentials)', cmd: 'npm ci && npm run build:web && sudo bash deploy/install-vps.sh' },
      { title: 'Docker Compose Self-Hosted Server', cmd: 'KAALON_ADMIN_PASSWORD="strong-password" docker compose up -d --build' },
      { title: 'Install @kaalon/ui Design Package via npm', cmd: 'npm install @kaalon/ui' },
      { title: 'Windows / macOS / Linux Native Build', cmd: 'npm run tauri:build' },
    ];

    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent = 'Kaalon is MIT-licensed for personal, agency, and commercial deployments. Copy any setup command below or run it directly in the Integrated Terminal.';
    body.appendChild(desc);

    for (const item of commands) {
      const card = document.createElement('div');
      card.className = 'backend-meta-box';
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.marginBottom = '6px';
      const lbl = document.createElement('strong');
      lbl.textContent = item.title;
      const cp = document.createElement('button');
      cp.type = 'button';
      cp.className = 'tb-btn';
      cp.style.height = '24px';
      cp.textContent = 'Copy';
      cp.addEventListener('click', () => {
        navigator.clipboard?.writeText(item.cmd).catch(() => {});
        onNotify('Copied command');
      });
      row.append(lbl, cp);

      const pre = document.createElement('pre');
      pre.style.margin = '0';
      pre.style.fontFamily = 'var(--font-mono)';
      pre.style.fontSize = '12px';
      pre.style.color = 'var(--accent)';
      pre.style.whiteSpace = 'pre-wrap';
      pre.textContent = item.cmd;
      card.append(row, pre);
      body.appendChild(card);
    }
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  function open(tab?: DepsModalTab): void {
    if (tab) activeTab = tab;
    backdrop.hidden = false;
    render();
  }

  function close(): void {
    backdrop.hidden = true;
  }

  return { element: backdrop, open, close };
}
