import {
  COLOR_PALETTES,
  getAllColorPalettes,
  getPaletteById,
  resolvePagePalette,
  type ColorPaletteDefinition,
} from '../core/colorPalettes';
import { DEFAULT_SITE_TYPOGRAPHY, sanitizeFontStylesheetUrl } from '../core/fonts';
import {
  AI_CRAWLER_AGENTS,
  auditEnterpriseReadiness,
  autoFixEnterpriseReadiness,
  buildBoundCollectionSection,
  compileCaddyfile,
  compileDesignTokensCss,
  compileDomainCorsHeaders,
  compileDomainManifestJson,
  compileNginxDomainsConf,
  compileRedirectsFile,
  compileRobotsTxt,
  compileSiteContextMenuRuntime,
  compileTdmRepJson,
  compileThirdPartyNoticesTxt,
  compileUiChromeCss,
  createMockCollection,
  DEFAULT_COOKIE_POLICY,
  DEFAULT_DESIGN_TOKENS,
  DEFAULT_DOMAIN_NETWORK,
  DEFAULT_PROTECTION_CONFIG,
  DEFAULT_SITE_CONTEXT_MENU,
  DEFAULT_SITE_SEO,
  DEFAULT_TRACKING_CONFIG,
  DEFAULT_UI_CHROME,
  DESIGN_TOKEN_PRESETS,
  MOCK_DATASET_TEMPLATES,
  sanitizeTokenName,
  UI_CHROME_PRESETS,
} from '../core/enterpriseSuite';
import { compileCrmInfraBundle, defaultCrmInfraConfig, sanitizeSqlIdent } from '../core/crmInfra';
import type { KaalonStore } from '../core/state';
import type {
  CmsCollection,
  CmsSourceMode,
  CookiePolicyConfig,
  CrmCustomFieldType,
  CrmInfraConfig,
  DesignTokenMap,
  DomainNetworkConfig,
  KaalonLicenseType,
  KaalonProtectionConfig,
  PageAccessConfig,
  PageSeoMeta,
  PageVisibilityMode,
  SiteContextMenuAction,
  SiteContextMenuConfig,
  SiteContextMenuRule,
  SiteRedirectRule,
  SiteSeoConfig,
  SiteTrackingConfig,
  SiteUiChromeConfig,
  SubdomainRoute,
} from '../core/types';
import { createFontPicker } from './fontPicker';
import { createIcon } from './icons';

export type EnterpriseModalTab =
  | 'tokens'
  | 'ui-chrome'
  | 'components'
  | 'seo'
  | 'cms'
  | 'access'
  | 'domains'
  | 'crm-infra'
  | 'context-menu'
  | 'archive-protection'
  | 'audit';

export interface EnterpriseModalController {
  element: HTMLElement;
  open: (tab?: EnterpriseModalTab) => void;
  close: () => void;
  refresh: () => void;
  getActiveTab: () => EnterpriseModalTab;
}

export function createEnterpriseModal(
  store: KaalonStore,
  onNotify: (msg: string) => void,
  onTabChange?: (tab: EnterpriseModalTab) => void
): EnterpriseModalController {
  let activeTab: EnterpriseModalTab = 'tokens';
  let activeCmsId: string | null = null;
  let selectedMockTemplateId: (typeof MOCK_DATASET_TEMPLATES)[number]['id'] = MOCK_DATASET_TEMPLATES[0].id;

  const pageView = document.createElement('section');
  pageView.className = 'studio-section-view site-suite-view';
  pageView.hidden = true;

  const shell = document.createElement('div');
  shell.className = 'studio-section-shell';

  const sidebar = document.createElement('aside');
  sidebar.className = 'studio-section-sidebar';

  const sideHead = document.createElement('div');
  sideHead.className = 'studio-section-side-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('layers', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Site Suite';
  titleWrap.appendChild(titleText);

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'tb-btn';
  backBtn.textContent = 'Back to Editor';
  backBtn.addEventListener('click', () => close());
  sideHead.append(titleWrap, backBtn);

  const navList = document.createElement('nav');
  navList.className = 'studio-section-nav';

  const tabDefs: { id: EnterpriseModalTab; group: string; label: string; desc: string }[] = [
    { id: 'tokens', group: 'Design & UI', label: 'Design Tokens', desc: 'Global CSS variables, palette presets, and typography tokens.' },
    { id: 'ui-chrome', group: 'Design & UI', label: 'UI Chrome', desc: 'Custom designed scrollbars, dialog modals, toasts, and text selection.' },
    { id: 'components', group: 'Design & UI', label: 'Components', desc: 'Reusable component definitions synced across every page.' },
    { id: 'seo', group: 'Content & SEO', label: 'SEO & Redirects', desc: 'Meta descriptions, JSON-LD, sitemap.xml, robots.txt, and HTTP redirect rules.' },
    { id: 'cms', group: 'Content & SEO', label: 'CMS & Mock Data', desc: 'Structured datasets, mock seeders, and connected DB endpoints.' },
    { id: 'access', group: 'Access & Protection', label: 'Access & Privacy', desc: 'Per-page auth, passcodes, expiration dates, cookies, and tracking.' },
    { id: 'context-menu', group: 'Access & Protection', label: 'Visitor Right-Click', desc: 'Scoped right-click menus by page, group, auth, or section with logic connectors and custom code.' },
    { id: 'archive-protection', group: 'Access & Protection', label: '.kaalon Protection & IP', desc: 'Copyright licensing, commercial rights, AI crawler blocking, domain locks, and 3rd-party notices.' },
    { id: 'domains', group: 'Infrastructure & Audit', label: 'Domains & Subdomains', desc: 'Apex/www binding, subdomain routes, Nginx/Caddy configs, and CORS.' },
    { id: 'crm-infra', group: 'Infrastructure & Audit', label: 'CRM Infrastructure', desc: 'Multi-tenant PostgreSQL/MySQL RLS, SAML/SCIM sync, SLA cron worker, custom object migrations, and transactional mail router.' },
    { id: 'audit', group: 'Infrastructure & Audit', label: 'Snapshots & Audit', desc: 'Save restore checkpoints and audit accessibility or SEO readiness.' },
  ];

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
  body.className = 'studio-section-content enterprise-modal-body';

  mainCol.append(mainHeader, body);
  shell.append(sidebar, mainCol);
  pageView.appendChild(shell);

  function makeField(labelText: string, control: HTMLElement): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'ent-field';
    const lbl = document.createElement('label');
    lbl.className = 'ent-field-label';
    lbl.textContent = labelText;
    wrap.append(lbl, control);
    return wrap;
  }

  function renderTabs(): void {
    navList.replaceChildren();
    const activeDef = tabDefs.find((t) => t.id === activeTab) ?? tabDefs[0];
    mainTitle.textContent = activeDef.label;
    mainDesc.textContent = activeDef.desc;
    let lastGroup = '';
    for (const td of tabDefs) {
      if (td.group !== lastGroup) {
        lastGroup = td.group;
        const gHead = document.createElement('div');
        gHead.className = 'ent-nav-group-label';
        gHead.textContent = td.group;
        navList.appendChild(gHead);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'studio-section-nav-btn' + (activeTab === td.id ? ' active' : '');
      btn.textContent = td.label;
      btn.addEventListener('click', () => {
        activeTab = td.id;
        renderTabs();
        renderBody();
        onTabChange?.(td.id);
      });
      navList.appendChild(btn);
    }
  }

  function renderTokensTab(): void {
    const project = store.getState().project;
    const activeGlobalPalette = resolvePagePalette(project);

    // 1. Curated Color Palettes (Global & Multi-Page)
    const paletteCard = document.createElement('div');
    paletteCard.className = 'ent-card';
    const palTitle = document.createElement('strong');
    palTitle.textContent = `Global Color Palettes (${COLOR_PALETTES.length} Presets) — Active: ${activeGlobalPalette.name}`;
    const palSub = document.createElement('p');
    palSub.className = 'ent-muted';
    palSub.style.margin = '4px 0 10px';
    palSub.textContent = 'Select a global preset across all pages, or assign multi-page rules below. Individual pages can also override in Page Edit.';

    const allPalettes = getAllColorPalettes(project);
    const palGrid = document.createElement('div');
    palGrid.style.display = 'grid';
    palGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(185px, 1fr))';
    palGrid.style.gap = '8px';

    for (const p of allPalettes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tb-btn';
      btn.style.display = 'flex';
      btn.style.flexDirection = 'column';
      btn.style.alignItems = 'flex-start';
      btn.style.gap = '6px';
      btn.style.padding = '8px 10px';
      btn.style.height = 'auto';
      if (p.id === activeGlobalPalette.id) {
        btn.style.borderColor = 'var(--accent)';
        btn.style.background = 'var(--bg-surface-hover)';
      }

      const sw = document.createElement('div');
      sw.style.display = 'flex';
      sw.style.gap = '4px';
      sw.style.width = '100%';
      sw.style.alignItems = 'center';
      for (const hex of [p.tokens.bg, p.tokens.surface2, p.tokens.ink, p.tokens.accent]) {
        const dot = document.createElement('span');
        dot.style.width = '14px';
        dot.style.height = '14px';
        dot.style.borderRadius = '3px';
        dot.style.border = '1px solid var(--border-strong)';
        dot.style.background = hex;
        sw.appendChild(dot);
      }
      if (p.isCustom) {
        const rmPal = document.createElement('span');
        rmPal.textContent = '×';
        rmPal.title = 'Delete custom palette';
        rmPal.style.marginLeft = 'auto';
        rmPal.style.fontWeight = '700';
        rmPal.style.padding = '0 4px';
        rmPal.style.cursor = 'pointer';
        rmPal.addEventListener('click', (ev) => {
          ev.stopPropagation();
          store.removeCustomPalette(p.id);
          onNotify(`Deleted custom palette "${p.name}"`);
          renderBody();
        });
        sw.appendChild(rmPal);
      }

      const lblRow = document.createElement('div');
      lblRow.style.display = 'flex';
      lblRow.style.justifyContent = 'space-between';
      lblRow.style.width = '100%';
      lblRow.style.fontSize = '12px';
      const nm = document.createElement('strong');
      nm.textContent = p.name;
      const md = document.createElement('span');
      md.style.fontSize = '10.5px';
      md.style.color = 'var(--text-muted)';
      md.textContent = p.isCustom ? `${p.mode} (Custom)` : p.mode;
      lblRow.append(nm, md);

      btn.append(sw, lblRow);
      btn.title = p.summary;
      btn.addEventListener('click', () => {
        store.setGlobalPalette(p.id);
        onNotify(`Applied "${p.name}" palette globally`);
        renderBody();
      });
      palGrid.appendChild(btn);
    }

    // Create Custom Color Palette Builder
    const customPalSec = document.createElement('div');
    customPalSec.className = 'pal-custom-creator';
    const customPalTitle = document.createElement('strong');
    customPalTitle.style.fontSize = '12.5px';
    customPalTitle.textContent = 'Create Custom Color Palette Preset';

    const customPalDraft: ColorPaletteDefinition = {
      id: `custom-${Date.now().toString(36)}`,
      name: '',
      mode: 'dark',
      summary: 'User-defined custom color theme',
      isCustom: true,
      tokens: {
        bg: '#06070a',
        surface: '#0d0f14',
        surface2: '#151822',
        ink: '#f8fafc',
        muted: '#94a3b8',
        border: '#232838',
        accent: '#3b82f6',
        accentInk: '#ffffff',
        radius: '8px',
      },
    };

    const customMetaRow = document.createElement('div');
    customMetaRow.className = 'ent-inline-form';
    const customNameIn = document.createElement('input');
    customNameIn.type = 'text';
    customNameIn.className = 'prop-input';
    customNameIn.placeholder = 'Palette name (e.g. Graphite Studio)';
    const customModeSel = document.createElement('select');
    customModeSel.className = 'prop-select';
    for (const m of ['dark', 'light'] as const) {
      const o = document.createElement('option');
      o.value = m;
      o.textContent = `Mode: ${m}`;
      customModeSel.appendChild(o);
    }
    customModeSel.addEventListener('change', () => {
      customPalDraft.mode = customModeSel.value as 'dark' | 'light';
    });
    const saveCustomPalBtn = document.createElement('button');
    saveCustomPalBtn.type = 'button';
    saveCustomPalBtn.className = 'tb-btn tb-btn-primary';
    saveCustomPalBtn.textContent = 'Save & Apply Custom Palette';
    saveCustomPalBtn.addEventListener('click', () => {
      const nm = customNameIn.value.trim();
      if (!nm) {
        onNotify('Enter a name for your custom color palette');
        return;
      }
      customPalDraft.name = nm;
      customPalDraft.id =
        nm.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') +
        `-${Date.now().toString(36).slice(-4)}`;
      store.upsertCustomPalette(customPalDraft);
      store.setGlobalPalette(customPalDraft.id);
      onNotify(`Saved and applied custom palette "${nm}"`);
      renderBody();
    });
    customMetaRow.append(customNameIn, customModeSel, saveCustomPalBtn);

    const pickGrid = document.createElement('div');
    pickGrid.className = 'pal-color-pick-grid';
    const colorSlots: { key: keyof ColorPaletteDefinition['tokens']; label: string }[] = [
      { key: 'bg', label: 'Background' },
      { key: 'surface', label: 'Surface' },
      { key: 'surface2', label: 'Elevated Card' },
      { key: 'ink', label: 'Primary Ink' },
      { key: 'muted', label: 'Muted Ink' },
      { key: 'accent', label: 'Accent Color' },
      { key: 'border', label: 'Border Line' },
    ];
    for (const slot of colorSlots) {
      const item = document.createElement('label');
      item.className = 'pal-color-pick-item';
      const lbl = document.createElement('span');
      lbl.textContent = slot.label;
      const colIn = document.createElement('input');
      colIn.type = 'color';
      colIn.className = 'prop-color-swatch';
      colIn.value = customPalDraft.tokens[slot.key];
      colIn.addEventListener('input', () => {
        customPalDraft.tokens[slot.key] = colIn.value;
      });
      item.append(lbl, colIn);
      pickGrid.appendChild(item);
    }
    customPalSec.append(customPalTitle, customMetaRow, pickGrid);

    // Multi-Page Theme Rules
    const mpSection = document.createElement('div');
    mpSection.style.marginTop = '14px';
    mpSection.style.paddingTop = '12px';
    mpSection.style.borderTop = '1px solid var(--border-default)';
    const mpTitle = document.createElement('strong');
    mpTitle.style.fontSize = '12.5px';
    mpTitle.textContent = 'Multi-Page Theme Rules (Assign a Palette to Specific Pages)';

    const mpControls = document.createElement('div');
    mpControls.style.display = 'flex';
    mpControls.style.flexWrap = 'wrap';
    mpControls.style.gap = '8px';
    mpControls.style.margin = '8px 0';

    const mpRuleLbl = document.createElement('input');
    mpRuleLbl.type = 'text';
    mpRuleLbl.className = 'prop-input';
    mpRuleLbl.style.maxWidth = '160px';
    mpRuleLbl.placeholder = 'Rule name (e.g. Reader Pages)';

    const mpPalSel = document.createElement('select');
    mpPalSel.className = 'prop-select';
    mpPalSel.style.maxWidth = '190px';
    for (const p of allPalettes) {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = `${p.name} (${p.mode})`;
      mpPalSel.appendChild(o);
    }

    const mpPageChecks = new Set<string>();
    const mpPageWrap = document.createElement('div');
    mpPageWrap.style.display = 'flex';
    mpPageWrap.style.flexWrap = 'wrap';
    mpPageWrap.style.gap = '8px';
    for (const pg of project.pages) {
      const lbl = document.createElement('label');
      lbl.className = 'ent-check-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', () => {
        if (cb.checked) mpPageChecks.add(pg.id);
        else mpPageChecks.delete(pg.id);
      });
      const txt = document.createElement('span');
      txt.textContent = pg.name;
      lbl.append(cb, txt);
      mpPageWrap.appendChild(lbl);
    }

    const mpAddBtn = document.createElement('button');
    mpAddBtn.type = 'button';
    mpAddBtn.className = 'tb-btn tb-btn-primary';
    mpAddBtn.textContent = 'Apply Multi-Page Theme';
    mpAddBtn.addEventListener('click', () => {
      if (mpPageChecks.size === 0) {
        onNotify('Select at least one page for the multi-page theme rule.');
        return;
      }
      const chosen = getPaletteById(mpPalSel.value);
      store.upsertMultiPagePaletteRule({
        label: mpRuleLbl.value.trim() || chosen.name,
        paletteId: chosen.id,
        pageIds: Array.from(mpPageChecks),
      });
      onNotify(`Applied "${chosen.name}" to ${mpPageChecks.size} page(s)`);
      renderBody();
    });

    mpControls.append(mpRuleLbl, mpPalSel, mpAddBtn);
    mpSection.append(mpTitle, mpControls, mpPageWrap);

    const existingRules = project.colorTheme?.multiPageRules ?? [];
    if (existingRules.length > 0) {
      const rulesList = document.createElement('div');
      rulesList.style.display = 'flex';
      rulesList.style.flexDirection = 'column';
      rulesList.style.gap = '6px';
      rulesList.style.marginTop = '8px';
      for (const r of existingRules) {
        const row = document.createElement('div');
        row.className = 'ent-row-between';
        const pInfo = getPaletteById(r.paletteId);
        const pageNames = r.pageIds
          .map((pid) => project.pages.find((pg) => pg.id === pid)?.name ?? pid)
          .join(', ');
        const sp = document.createElement('span');
        sp.style.fontSize = '12px';
        sp.textContent = `${r.label} (${pInfo.name}) -> ${pageNames}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'tb-btn';
        del.textContent = 'Remove';
        del.addEventListener('click', () => {
          store.removeMultiPagePaletteRule(r.id);
          renderBody();
        });
        row.append(sp, del);
        rulesList.appendChild(row);
      }
      mpSection.appendChild(rulesList);
    }

    paletteCard.append(palTitle, palSub, palGrid, customPalSec, mpSection);

    // 1b. Site Default Typography (Open-Source & Google Fonts)
    const typo = project.typography ?? { ...DEFAULT_SITE_TYPOGRAPHY };
    const typoCard = document.createElement('div');
    typoCard.className = 'ent-card';
    const typoTitle = document.createElement('strong');
    typoTitle.textContent = 'Default Website Typography (Open-Source & Google Fonts)';
    const typoSub = document.createElement('p');
    typoSub.className = 'ent-muted';
    typoSub.style.margin = '4px 0 10px';
    typoSub.textContent =
      'Set site-wide default body, heading, and monospace fonts. Every element can also override its font individually in the Inspector.';

    const typoGrid = document.createElement('div');
    typoGrid.className = 'prop-grid';
    typoGrid.style.gap = '10px';

    const makeFontCol = (labelText: string, val: string, placeholder: string, allowInh: boolean, onSet: (fam: string) => void) => {
      const f = document.createElement('div');
      f.className = 'prop-field';
      const l = document.createElement('label');
      l.textContent = labelText;
      const pk = createFontPicker({
        value: val,
        placeholder,
        allowInherit: allowInh,
        ariaLabel: labelText,
        onChange: (fam) => onSet(fam),
      });
      f.append(l, pk);
      return f;
    };

    const provWrap = document.createElement('div');
    provWrap.className = 'prop-field';
    const provLbl = document.createElement('label');
    provLbl.textContent = 'Font CDN Provider';
    const provSel = document.createElement('select');
    provSel.className = 'prop-select';
    for (const opt of [
      { value: 'google', label: 'Google Fonts CDN' },
      { value: 'bunny', label: 'Bunny Fonts (Privacy Mirror)' },
    ]) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      o.selected = (typo.provider ?? 'google') === opt.value;
      provSel.appendChild(o);
    }
    provSel.addEventListener('change', () => {
      store.setSiteTypography({ provider: provSel.value as 'google' | 'bunny' });
      onNotify(`Font CDN set to ${provSel.value === 'bunny' ? 'Bunny Fonts' : 'Google Fonts'}`);
    });
    provWrap.append(provLbl, provSel);

    typoGrid.append(
      makeFontCol('Default Body Font', typo.defaultFont || 'Inter', 'Inter', false, (fam) => {
        store.setSiteTypography({ defaultFont: fam || 'Inter' });
        onNotify(`Default site font set to ${fam || 'Inter'}`);
      }),
      makeFontCol('Default Heading Font (H1-H6)', typo.headingFont || '', 'Inherit Body Font', true, (fam) => {
        store.setSiteTypography({ headingFont: fam });
        onNotify(fam ? `Heading font set to ${fam}` : 'Headings now inherit body font');
      }),
      makeFontCol('Default Monospace Font', typo.monoFont || 'JetBrains Mono', 'JetBrains Mono', true, (fam) => {
        store.setSiteTypography({ monoFont: fam });
        onNotify(fam ? `Monospace font set to ${fam}` : 'Monospace reset');
      }),
      provWrap
    );

    const customFontRow = document.createElement('div');
    customFontRow.className = 'ent-toolbar-row';
    customFontRow.style.marginTop = '10px';
    const customUrlIn = document.createElement('input');
    customUrlIn.type = 'text';
    customUrlIn.className = 'prop-input';
    customUrlIn.placeholder = 'Optional custom https:// font CSS URL (Google Fonts, Fontshare, self-hosted @font-face)';
    const addFontUrlBtn = document.createElement('button');
    addFontUrlBtn.type = 'button';
    addFontUrlBtn.className = 'tb-btn';
    addFontUrlBtn.textContent = '+ Add Font URL';
    addFontUrlBtn.addEventListener('click', () => {
      const clean = sanitizeFontStylesheetUrl(customUrlIn.value);
      if (!clean) {
        onNotify('Enter a valid https:// stylesheet URL');
        return;
      }
      const next = Array.from(new Set([...(typo.customFontUrls ?? []), clean]));
      store.setSiteTypography({ customFontUrls: next });
      customUrlIn.value = '';
      onNotify('Added custom font stylesheet URL');
      renderBody();
    });
    customFontRow.append(customUrlIn, addFontUrlBtn);

    const customUrlList = document.createElement('div');
    customUrlList.style.display = 'flex';
    customUrlList.style.flexDirection = 'column';
    customUrlList.style.gap = '4px';
    customUrlList.style.marginTop = '6px';
    for (const u of typo.customFontUrls ?? []) {
      const row = document.createElement('div');
      row.className = 'ent-row-between';
      const code = document.createElement('code');
      code.style.fontSize = '11px';
      code.textContent = u;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'tb-btn';
      rm.textContent = 'Remove';
      rm.addEventListener('click', () => {
        const next = (typo.customFontUrls ?? []).filter((item) => item !== u);
        store.setSiteTypography({ customFontUrls: next });
        renderBody();
      });
      row.append(code, rm);
      customUrlList.appendChild(row);
    }

    typoCard.append(typoTitle, typoSub, typoGrid, customFontRow);
    if ((typo.customFontUrls ?? []).length > 0) typoCard.appendChild(customUrlList);

    const draftTokens: DesignTokenMap = {
      ...DEFAULT_DESIGN_TOKENS,
      ...(project.designTokens ?? {}),
    };

    const presetRow = document.createElement('div');
    presetRow.className = 'ent-toolbar-row';
    const presetLabel = document.createElement('span');
    presetLabel.className = 'ent-sub-label';
    presetLabel.textContent = 'Theme Presets:';
    presetRow.appendChild(presetLabel);

    for (const preset of DESIGN_TOKEN_PRESETS) {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'tb-btn';
      pBtn.textContent = preset.label;
      pBtn.addEventListener('click', () => {
        store.setDesignTokens(preset.tokens);
        onNotify(`Applied ${preset.label} design tokens`);
        renderBody();
      });
      presetRow.appendChild(pBtn);
    }

    const tokenGrid = document.createElement('div');
    tokenGrid.className = 'ent-tokens-grid';

    const previewBox = document.createElement('pre');
    previewBox.className = 'ent-code-preview';

    const syncPreview = () => {
      previewBox.textContent = compileDesignTokensCss(draftTokens) || '/* No tokens defined */';
    };

    const rebuildRows = () => {
      tokenGrid.replaceChildren();
      for (const [k, v] of Object.entries(draftTokens)) {
        const row = document.createElement('div');
        row.className = 'ent-token-row';

        const nameBadge = document.createElement('code');
        nameBadge.className = 'ent-token-name';
        nameBadge.textContent = k;

        const valInput = document.createElement('input');
        valInput.type = 'text';
        valInput.className = 'prop-input';
        valInput.value = v;
        valInput.addEventListener('input', () => {
          draftTokens[k] = valInput.value;
          syncPreview();
        });

        row.append(nameBadge, valInput);
        if (/^#[0-9a-f]{6}$/i.test(v.trim())) {
          const swatch = document.createElement('input');
          swatch.type = 'color';
          swatch.className = 'ent-color-swatch';
          swatch.value = v.trim();
          swatch.addEventListener('input', () => {
            valInput.value = swatch.value;
            draftTokens[k] = swatch.value;
            syncPreview();
          });
          row.appendChild(swatch);
        }

        if (!(k in DEFAULT_DESIGN_TOKENS)) {
          const rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'tb-btn';
          rmBtn.textContent = 'Remove';
          rmBtn.addEventListener('click', () => {
            delete draftTokens[k];
            rebuildRows();
            syncPreview();
          });
          row.appendChild(rmBtn);
        }
        tokenGrid.appendChild(row);
      }
      syncPreview();
    };
    rebuildRows();

    const addForm = document.createElement('form');
    addForm.className = 'ent-inline-form';
    const newName = document.createElement('input');
    newName.type = 'text';
    newName.className = 'prop-input';
    newName.placeholder = '--custom-token';
    const newVal = document.createElement('input');
    newVal.type = 'text';
    newVal.className = 'prop-input';
    newVal.placeholder = '#3b82f6 or 14px';
    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'tb-btn';
    addBtn.textContent = 'Add Token';
    addForm.append(newName, newVal, addBtn);
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawName = newName.value.startsWith('--') ? newName.value : `--${newName.value}`;
      const cleanName = sanitizeTokenName(rawName);
      if (!cleanName || !newVal.value.trim()) {
        onNotify('Enter a valid CSS token name (--example) and value');
        return;
      }
      draftTokens[cleanName] = newVal.value.trim();
      newName.value = '';
      newVal.value = '';
      rebuildRows();
    });

    const saveRow = document.createElement('div');
    saveRow.className = 'ent-actions-end';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn primary-btn';
    saveBtn.textContent = 'Save Global Design Tokens';
    saveBtn.addEventListener('click', () => {
      store.setDesignTokens(draftTokens);
      onNotify('Saved global design tokens to styles.css');
      renderBody();
    });
    saveRow.appendChild(saveBtn);

    body.append(paletteCard, typoCard, presetRow, tokenGrid, addForm, previewBox, saveRow);
  }

  function renderComponentsTab(): void {
    const project = store.getState().project;
    const selected = store.getSelectedNode();
    const list = project.components ?? [];

    const createBox = document.createElement('div');
    createBox.className = 'ent-card';
    const createHead = document.createElement('strong');
    createHead.textContent = selected
      ? `Create Reusable Component from "${selected.label || selected.tag}"`
      : 'Select an element on the canvas first to save it as a reusable component.';
    createBox.appendChild(createHead);

    if (selected && selected.tag !== 'body') {
      const form = document.createElement('form');
      form.className = 'ent-inline-form';
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'prop-input';
      nameInput.placeholder = 'Component name';
      nameInput.value = selected.label || selected.tag;
      const catInput = document.createElement('input');
      catInput.type = 'text';
      catInput.className = 'prop-input';
      catInput.placeholder = 'Category (e.g. Cards, CTA)';
      catInput.value = 'General';
      const saveBtn = document.createElement('button');
      saveBtn.type = 'submit';
      saveBtn.className = 'tb-btn primary-btn';
      saveBtn.textContent = 'Save Component';
      form.append(nameInput, catInput, saveBtn);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        store.saveReusableComponent(nameInput.value, catInput.value, '', selected);
        onNotify(`Saved component "${nameInput.value.trim() || selected.label}"`);
        renderBody();
      });
      createBox.appendChild(form);
    }

    const listWrap = document.createElement('div');
    listWrap.className = 'ent-list-grid';
    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No saved components yet. Select any section, card, or form in the Editor and save it here to reuse and sync across pages.';
      listWrap.appendChild(empty);
    } else {
      for (const cmp of list) {
        const card = document.createElement('div');
        card.className = 'ent-card';

        const metaRow = document.createElement('div');
        metaRow.className = 'ent-row-between';
        const title = document.createElement('strong');
        title.textContent = cmp.name;
        const cat = document.createElement('span');
        cat.className = 'sec-auto-tag';
        cat.textContent = `${cmp.category} (<${cmp.rootNode.tag}>)`;
        metaRow.append(title, cat);

        const btnRow = document.createElement('div');
        btnRow.className = 'ent-toolbar-row';

        const insBtn = document.createElement('button');
        insBtn.type = 'button';
        insBtn.className = 'tb-btn primary-btn';
        insBtn.textContent = 'Insert on Active Page';
        insBtn.addEventListener('click', () => {
          store.insertReusableComponent(cmp.id);
          onNotify(`Inserted "${cmp.name}" instance`);
        });

        const syncBtn = document.createElement('button');
        syncBtn.type = 'button';
        syncBtn.className = 'tb-btn';
        syncBtn.textContent = 'Sync All Instances';
        syncBtn.addEventListener('click', () => {
          const count = store.syncReusableComponentInstances(cmp.id);
          onNotify(`Synced ${count} instance(s) of "${cmp.name}" across project pages`);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          store.deleteReusableComponent(cmp.id);
          renderBody();
        });

        btnRow.append(insBtn, syncBtn, delBtn);
        card.append(metaRow, btnRow);
        listWrap.appendChild(card);
      }
    }

    body.append(createBox, listWrap);
  }

  function renderSeoTab(): void {
    const project = store.getState().project;
    const activePage = store.getActivePage();
    const siteSeo: SiteSeoConfig = {
      ...DEFAULT_SITE_SEO,
      ...(project.seo ?? {}),
      redirects: [...(project.seo?.redirects ?? [])],
    };
    const pageSeo: PageSeoMeta = { ...(activePage.seo ?? {}) };

    const siteCard = document.createElement('div');
    siteCard.className = 'ent-card';
    const siteHead = document.createElement('strong');
    siteHead.textContent = 'Site-Wide SEO, Sitemap & Robots';
    siteCard.appendChild(siteHead);

    const siteGrid = document.createElement('div');
    siteGrid.className = 'ent-form-grid';

    const makeLabeledInput = (lbl: string, val: string, placeholder: string, onChange: (v: string) => void) => {
      const wrap = document.createElement('label');
      wrap.className = 'prop-field';
      const sp = document.createElement('span');
      sp.className = 'prop-label';
      sp.textContent = lbl;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'prop-input';
      inp.value = val;
      inp.placeholder = placeholder;
      inp.addEventListener('input', () => onChange(inp.value));
      wrap.append(sp, inp);
      return wrap;
    };

    siteGrid.append(
      makeLabeledInput('Production Base URL', siteSeo.baseUrl, 'https://example.com', (v) => {
        siteSeo.baseUrl = v;
        syncSerpPreview();
      }),
      makeLabeledInput('Site Brand Name (og:site_name)', siteSeo.siteName ?? '', project.manifest.name, (v) => {
        siteSeo.siteName = v;
        syncSerpPreview();
      }),
      makeLabeledInput('Title Template (%page% / %site%)', siteSeo.titleTemplate ?? '%page%', '%page% | %site%', (v) => {
        siteSeo.titleTemplate = v;
        syncSerpPreview();
      }),
      makeLabeledInput('Default Meta Description', siteSeo.defaultDescription ?? '', 'Fallback description when a page omits one', (v) => {
        siteSeo.defaultDescription = v;
        syncSerpPreview();
      }),
      makeLabeledInput('Default OpenGraph Image URL', siteSeo.defaultOgImage, 'https://example.com/og.png', (v) => {
        siteSeo.defaultOgImage = v;
      }),
      makeLabeledInput('X / Twitter Handle', siteSeo.twitterHandle, '@kaalonhq', (v) => {
        siteSeo.twitterHandle = v;
      }),
      makeLabeledInput('OpenGraph Locale', siteSeo.locale ?? 'en_US', 'en_US', (v) => {
        siteSeo.locale = v;
      }),
      makeLabeledInput('Browser Theme Color', siteSeo.themeColor ?? '#0b0d12', '#0b0d12', (v) => {
        siteSeo.themeColor = v;
      }),
      makeLabeledInput('Google Verification Token', siteSeo.googleVerification ?? '', 'google-site-verification content', (v) => {
        siteSeo.googleVerification = v;
      }),
      makeLabeledInput('Bing Verification Token', siteSeo.bingVerification ?? '', 'msvalidate.01 content', (v) => {
        siteSeo.bingVerification = v;
      })
    );

    const makeSelectField = (lbl: string, curVal: string, opts: [string, string][], onChange: (v: string) => void) => {
      const w = document.createElement('label');
      w.className = 'prop-field';
      const s = document.createElement('span');
      s.className = 'prop-label';
      s.textContent = lbl;
      const sel = document.createElement('select');
      sel.className = 'prop-select';
      for (const [val, text] of opts) {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = text;
        o.selected = curVal === val;
        sel.appendChild(o);
      }
      sel.addEventListener('change', () => onChange(sel.value));
      w.append(s, sel);
      return w;
    };

    siteGrid.append(
      makeSelectField(
        'Twitter Card Format',
        siteSeo.twitterCard ?? 'summary_large_image',
        [
          ['summary_large_image', 'Summary with Large Image'],
          ['summary', 'Compact Summary Card'],
        ],
        (v) => {
          siteSeo.twitterCard = v as SiteSeoConfig['twitterCard'];
        }
      ),
      makeSelectField(
        'Sitemap Change Frequency',
        siteSeo.sitemapChangeFreq ?? 'weekly',
        [
          ['daily', 'Daily'],
          ['weekly', 'Weekly'],
          ['monthly', 'Monthly'],
        ],
        (v) => {
          siteSeo.sitemapChangeFreq = v as SiteSeoConfig['sitemapChangeFreq'];
        }
      ),
      makeLabeledInput('Sitemap Priority (0.1 - 1.0)', siteSeo.sitemapPriority ?? '0.8', '0.8', (v) => {
        siteSeo.sitemapPriority = v;
      })
    );

    const robotsWrap = document.createElement('label');
    robotsWrap.className = 'prop-field';
    const robotsLabel = document.createElement('span');
    robotsLabel.className = 'prop-label';
    robotsLabel.textContent = 'robots.txt Mode';
    const robotsSel = document.createElement('select');
    robotsSel.className = 'prop-select';
    for (const [val, text] of [
      ['allow', 'Allow all crawlers (Index + Sitemap)'],
      ['disallow', 'Disallow all (Staging / Private)'],
      ['custom', 'Custom robots.txt'],
    ]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      opt.selected = siteSeo.robotsMode === val;
      robotsSel.appendChild(opt);
    }
    robotsSel.addEventListener('change', () => {
      siteSeo.robotsMode = robotsSel.value as SiteSeoConfig['robotsMode'];
      customRobots.hidden = siteSeo.robotsMode !== 'custom';
    });
    robotsWrap.append(robotsLabel, robotsSel);
    siteGrid.appendChild(robotsWrap);

    const customRobots = document.createElement('textarea');
    customRobots.className = 'prop-input';
    customRobots.rows = 3;
    customRobots.placeholder = 'User-agent: *\nAllow: /';
    customRobots.value = siteSeo.customRobotsTxt;
    customRobots.hidden = siteSeo.robotsMode !== 'custom';
    customRobots.addEventListener('input', () => {
      siteSeo.customRobotsTxt = customRobots.value;
    });

    siteCard.append(siteGrid, customRobots);

    // Search Result Preview (SERP) + Active Page SEO Card
    const pageCard = document.createElement('div');
    pageCard.className = 'ent-card';
    const pageHead = document.createElement('strong');
    pageHead.textContent = `Active Page SEO (${activePage.name} — ${activePage.filename})`;
    pageCard.appendChild(pageHead);

    const serpBox = document.createElement('div');
    serpBox.className = 'seo-serp-preview';
    const serpUrl = document.createElement('div');
    serpUrl.className = 'seo-serp-url';
    const serpTitle = document.createElement('div');
    serpTitle.className = 'seo-serp-title';
    const serpDesc = document.createElement('div');
    serpDesc.className = 'seo-serp-desc';
    serpBox.append(serpUrl, serpTitle, serpDesc);

    function syncSerpPreview(): void {
      const base = (siteSeo.baseUrl || 'https://example.com').trim().replace(/\/+$/, '');
      const slug = pageSeo.canonicalPath?.trim()
        ? pageSeo.canonicalPath.trim().replace(/^\/+/, '')
        : activePage.filename === 'index.html'
        ? ''
        : activePage.filename;
      serpUrl.textContent = slug ? `${base}/${slug}` : `${base}/`;
      const rawTitle = pageSeo.ogTitle?.trim() || activePage.title || activePage.name;
      const tpl = siteSeo.titleTemplate?.trim();
      const sName = siteSeo.siteName?.trim() || project.manifest.name;
      serpTitle.textContent = tpl && tpl.includes('%page%')
        ? tpl.replace(/%page%/g, rawTitle).replace(/%site%/g, sName)
        : rawTitle;
      serpDesc.textContent =
        pageSeo.description?.trim() ||
        siteSeo.defaultDescription?.trim() ||
        'Add a concise meta description so search engines summarize this page cleanly.';
    }
    syncSerpPreview();

    const pageGrid = document.createElement('div');
    pageGrid.className = 'ent-form-grid';
    pageGrid.append(
      makeLabeledInput('Meta Description', pageSeo.description ?? '', 'Concise summary of this page', (v) => {
        pageSeo.description = v;
        syncSerpPreview();
      }),
      makeLabeledInput('Canonical Path Override', pageSeo.canonicalPath ?? '', '/pricing.html', (v) => {
        pageSeo.canonicalPath = v;
        syncSerpPreview();
      }),
      makeLabeledInput('OpenGraph Title', pageSeo.ogTitle ?? '', activePage.title, (v) => {
        pageSeo.ogTitle = v;
        syncSerpPreview();
      })
    );

    const ldWrap = document.createElement('label');
    ldWrap.className = 'prop-field';
    const ldLbl = document.createElement('span');
    ldLbl.className = 'prop-label';
    ldLbl.textContent = 'Schema.org JSON-LD Type';
    const ldSel = document.createElement('select');
    ldSel.className = 'prop-select';
    for (const t of ['WebPage', 'SoftwareApplication', 'Product', 'Article', 'Organization'] as const) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      opt.selected = (pageSeo.jsonLdType ?? 'WebPage') === t;
      ldSel.appendChild(opt);
    }
    ldSel.addEventListener('change', () => {
      pageSeo.jsonLdType = ldSel.value as PageSeoMeta['jsonLdType'];
    });
    ldWrap.append(ldLbl, ldSel);
    pageGrid.appendChild(ldWrap);

    const noIndexRow = document.createElement('label');
    noIndexRow.className = 'ent-check-row';
    const noIdxCb = document.createElement('input');
    noIdxCb.type = 'checkbox';
    noIdxCb.checked = Boolean(pageSeo.noIndex);
    noIdxCb.addEventListener('change', () => {
      pageSeo.noIndex = noIdxCb.checked;
    });
    const noIdxSpan = document.createElement('span');
    noIdxSpan.textContent = 'Exclude page from search engines (noindex, nofollow & omit from sitemap.xml)';
    noIndexRow.append(noIdxCb, noIdxSpan);
    pageCard.append(serpBox, pageGrid, noIndexRow);

    // Redirects Card (301 / 302 / 307 / 308 / 410 + Force !)
    const redirCard = document.createElement('div');
    redirCard.className = 'ent-card';
    const redirHead = document.createElement('strong');
    redirHead.textContent = 'HTTP Redirects & Gone Rules (_redirects export)';
    redirCard.appendChild(redirHead);

    const previewPre = document.createElement('pre');
    previewPre.className = 'ent-code-preview';
    const syncRedirectsPreview = () => {
      previewPre.textContent = compileRedirectsFile({ ...project, seo: siteSeo }) || '/* Redirect lines appear here */';
    };

    const redirList = document.createElement('div');
    redirList.className = 'ent-list-grid';
    const renderRedirRows = () => {
      redirList.replaceChildren();
      for (let i = 0; i < siteSeo.redirects.length; i++) {
        const rule = siteSeo.redirects[i];
        const row = document.createElement('div');
        row.className = 'ent-row-between';
        const txt = document.createElement('code');
        txt.textContent = `${rule.from} -> ${rule.to || '/410.html'} (${rule.status}${rule.force ? '!' : ''})`;
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'tb-btn';
        rm.textContent = 'Remove';
        rm.addEventListener('click', () => {
          siteSeo.redirects.splice(i, 1);
          renderRedirRows();
        });
        row.append(txt, rm);
        redirList.appendChild(row);
      }
      syncRedirectsPreview();
    };
    renderRedirRows();

    const addRedirForm = document.createElement('form');
    addRedirForm.className = 'ent-inline-form';
    const fromInp = document.createElement('input');
    fromInp.type = 'text';
    fromInp.className = 'prop-input';
    fromInp.placeholder = '/old-path or /docs/*';
    const toInp = document.createElement('input');
    toInp.type = 'text';
    toInp.className = 'prop-input';
    toInp.placeholder = '/new-page.html';
    const codeSel = document.createElement('select');
    codeSel.className = 'prop-select';
    for (const [s, lbl] of [
      ['301', '301 Permanent'],
      ['302', '302 Temporary'],
      ['307', '307 Temp Preserve'],
      ['308', '308 Perm Preserve'],
      ['410', '410 Gone'],
    ]) {
      const o = document.createElement('option');
      o.value = s;
      o.textContent = lbl;
      codeSel.appendChild(o);
    }
    const forceWrap = document.createElement('label');
    forceWrap.className = 'ent-check-row';
    const forceCb = document.createElement('input');
    forceCb.type = 'checkbox';
    forceWrap.append(forceCb, document.createTextNode('Force (!)'));

    const addRuleBtn = document.createElement('button');
    addRuleBtn.type = 'submit';
    addRuleBtn.className = 'tb-btn';
    addRuleBtn.textContent = 'Add Rule';
    addRedirForm.append(fromInp, toInp, codeSel, forceWrap, addRuleBtn);
    addRedirForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const statusNum = Number(codeSel.value) as SiteRedirectRule['status'];
      if (!fromInp.value.trim().startsWith('/') || (statusNum !== 410 && !toInp.value.trim())) {
        onNotify('Source path must start with / and non-410 rules need a destination');
        return;
      }
      const nextRule: SiteRedirectRule = {
        from: fromInp.value.trim(),
        to: statusNum === 410 ? '/410.html' : toInp.value.trim(),
        status: statusNum,
        force: forceCb.checked,
      };
      siteSeo.redirects.push(nextRule);
      fromInp.value = '';
      toInp.value = '';
      forceCb.checked = false;
      renderRedirRows();
    });

    redirCard.append(redirList, addRedirForm, previewPre);

    const saveRow = document.createElement('div');
    saveRow.className = 'ent-actions-end';
    const saveSeoBtn = document.createElement('button');
    saveSeoBtn.type = 'button';
    saveSeoBtn.className = 'tb-btn primary-btn';
    saveSeoBtn.textContent = 'Save Site & Active Page SEO';
    saveSeoBtn.addEventListener('click', () => {
      store.setSiteSeo(siteSeo);
      store.setPageSeo(activePage.id, pageSeo);
      onNotify('Saved SEO, sitemap, robots, and redirect configuration');
      renderBody();
    });
    saveRow.appendChild(saveSeoBtn);

    body.append(siteCard, pageCard, redirCard, saveRow);
  }

  function renderCmsTab(): void {
    const project = store.getState().project;
    const collections = project.collections ?? [];
    if (!activeCmsId || !collections.some((c) => c.id === activeCmsId)) {
      activeCmsId = collections[0]?.id ?? null;
    }

    const topBar = document.createElement('div');
    topBar.className = 'ent-toolbar-row';

    const colSelect = document.createElement('select');
    colSelect.className = 'prop-select';
    for (const c of collections) {
      const o = document.createElement('option');
      o.value = c.id;
      o.textContent = `${c.name} (data/${c.slug}.json)`;
      o.selected = c.id === activeCmsId;
      colSelect.appendChild(o);
    }
    colSelect.addEventListener('change', () => {
      activeCmsId = colSelect.value;
      renderBody();
    });

    const newColBtn = document.createElement('button');
    newColBtn.type = 'button';
    newColBtn.className = 'tb-btn primary-btn';
    newColBtn.textContent = 'New Collection';
    newColBtn.addEventListener('click', () => {
      const col: CmsCollection = {
        id: `col-${Date.now()}`,
        name: `Collection ${collections.length + 1}`,
        slug: `collection-${collections.length + 1}`,
        fields: ['title', 'summary', 'tag'],
        items: [
          { title: 'Sample Entry', summary: 'Static JSON item bundled at data/collection.json', tag: 'release' },
        ],
      };
      store.upsertCmsCollection(col);
      activeCmsId = col.id;
      onNotify(`Created collection "${col.name}"`);
      renderBody();
    });

    // Connected Database & Mock Data Seeder Card
    const seederCard = document.createElement('div');
    seederCard.className = 'ent-card';
    const seederTitle = document.createElement('strong');
    seederTitle.textContent = 'Seed Mock Data & Connect Database';
    const seederGrid = document.createElement('div');
    seederGrid.className = 'ent-form-grid';

    const tplSel = document.createElement('select');
    tplSel.className = 'prop-select';
    tplSel.ariaLabel = 'Mock Dataset Template';
    for (const t of MOCK_DATASET_TEMPLATES) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      opt.selected = t.id === selectedMockTemplateId;
      tplSel.appendChild(opt);
    }
    tplSel.addEventListener('change', () => {
      selectedMockTemplateId = tplSel.value as (typeof MOCK_DATASET_TEMPLATES)[number]['id'];
    });

    const modeSel = document.createElement('select');
    modeSel.className = 'prop-select';
    modeSel.ariaLabel = 'Database Source Mode';
    const sourceModes: { value: CmsSourceMode; label: string }[] = [
      { value: 'static-mock', label: 'Static Mock JSON (data/*.json)' },
      { value: 'local-db', label: 'Local IndexedDB Cache' },
      { value: 'rest', label: 'REST API Endpoint' },
      { value: 'supabase', label: 'Supabase Table' },
      { value: 'firebase', label: 'Firebase Firestore' },
      { value: 'sql-api', label: 'SQL / Laravel / PHP API' },
    ];
    for (const sm of sourceModes) {
      const opt = document.createElement('option');
      opt.value = sm.value;
      opt.textContent = sm.label;
      modeSel.appendChild(opt);
    }

    const epIn = document.createElement('input');
    epIn.type = 'text';
    epIn.className = 'prop-input';
    epIn.placeholder = 'Optional live DB/API endpoint (e.g. /api/stories)';

    const tblIn = document.createElement('input');
    tblIn.type = 'text';
    tblIn.className = 'prop-input';
    tblIn.placeholder = 'Optional table name (e.g. editorial_stories)';

    const previewOnlyChkWrap = document.createElement('label');
    previewOnlyChkWrap.className = 'ent-check-row';
    const previewOnlyChk = document.createElement('input');
    previewOnlyChk.type = 'checkbox';
    const previewOnlyLbl = document.createElement('span');
    previewOnlyLbl.textContent = 'Restrict mock fallback data strictly to localhost/preview';
    previewOnlyChkWrap.append(previewOnlyChk, previewOnlyLbl);

    const seederBtns = document.createElement('div');
    seederBtns.className = 'ent-toolbar-row';
    const seedBtn = document.createElement('button');
    seedBtn.type = 'button';
    seedBtn.className = 'tb-btn tb-btn-primary';
    seedBtn.textContent = 'Seed Mock Collection';
    seedBtn.addEventListener('click', () => {
      const col = createMockCollection(tplSel.value as (typeof MOCK_DATASET_TEMPLATES)[number]['id'], {
        sourceMode: modeSel.value as CmsSourceMode,
        endpoint: epIn.value,
        tableName: tblIn.value,
        mockFallbackOnPreviewOnly: previewOnlyChk.checked,
      });
      store.upsertCmsCollection(col);
      activeCmsId = col.id;
      onNotify(`Seeded "${col.name}" (${col.items.length} records)`);
      renderBody();
    });

    const seedInsertBtn = document.createElement('button');
    seedInsertBtn.type = 'button';
    seedInsertBtn.className = 'tb-btn';
    seedInsertBtn.textContent = 'Seed & Insert Feed on Page';
    seedInsertBtn.addEventListener('click', () => {
      const col = createMockCollection(tplSel.value as (typeof MOCK_DATASET_TEMPLATES)[number]['id'], {
        sourceMode: modeSel.value as CmsSourceMode,
        endpoint: epIn.value,
        tableName: tblIn.value,
        mockFallbackOnPreviewOnly: previewOnlyChk.checked,
      });
      store.upsertCmsCollection(col);
      store.insertNode(buildBoundCollectionSection(col));
      activeCmsId = col.id;
      onNotify(`Seeded "${col.name}" and added connected section`);
      renderBody();
    });

    seederBtns.append(seedBtn, seedInsertBtn);
    seederGrid.append(tplSel, modeSel, epIn, tblIn);
    seederCard.append(seederTitle, seederGrid, previewOnlyChkWrap, seederBtns);

    topBar.append(colSelect, newColBtn);
    body.append(seederCard, topBar);

    const active = collections.find((c) => c.id === activeCmsId);
    if (!active) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'Create a CMS Collection to manage structured items exported automatically to data/<slug>.json and window.__KAALON_CMS__.';
      body.appendChild(empty);
      return;
    }

    const draft: CmsCollection = structuredClone(active);
    const metaCard = document.createElement('div');
    metaCard.className = 'ent-card';
    const metaGrid = document.createElement('div');
    metaGrid.className = 'ent-form-grid';

    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.className = 'prop-input';
    nameInp.value = draft.name;
    nameInp.placeholder = 'Collection Name';
    nameInp.addEventListener('input', () => {
      draft.name = nameInp.value;
    });

    const slugInp = document.createElement('input');
    slugInp.type = 'text';
    slugInp.className = 'prop-input';
    slugInp.value = draft.slug;
    slugInp.placeholder = 'slug (e.g. changelog)';
    slugInp.addEventListener('input', () => {
      draft.slug = slugInp.value;
    });

    const fieldsInp = document.createElement('input');
    fieldsInp.type = 'text';
    fieldsInp.className = 'prop-input';
    fieldsInp.value = draft.fields.join(', ');
    fieldsInp.placeholder = 'Comma-separated fields (title, summary, date)';
    fieldsInp.addEventListener('input', () => {
      draft.fields = fieldsInp.value.split(',').map((s) => s.trim()).filter(Boolean);
    });

    metaGrid.append(nameInp, slugInp, fieldsInp);

    const dbConnRow = document.createElement('div');
    dbConnRow.className = 'ent-form-grid';
    const srcModeSel = document.createElement('select');
    srcModeSel.className = 'prop-select';
    srcModeSel.ariaLabel = 'Collection Data Source';
    for (const m of ['static-mock', 'local-db', 'rest', 'supabase', 'firebase', 'sql-api'] as const) {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `Source: ${m}`;
      opt.selected = (draft.sourceMode ?? 'static-mock') === m;
      srcModeSel.appendChild(opt);
    }
    srcModeSel.addEventListener('change', () => {
      draft.sourceMode = srcModeSel.value as CmsSourceMode;
    });
    const colEpIn = document.createElement('input');
    colEpIn.type = 'text';
    colEpIn.className = 'prop-input';
    colEpIn.value = draft.endpoint ?? '';
    colEpIn.placeholder = 'Connected DB/REST Endpoint (optional)';
    colEpIn.addEventListener('input', () => {
      draft.endpoint = colEpIn.value;
    });
    const colTblIn = document.createElement('input');
    colTblIn.type = 'text';
    colTblIn.className = 'prop-input';
    colTblIn.value = draft.tableName ?? '';
    colTblIn.placeholder = 'DB Table / Bucket Name (optional)';
    colTblIn.addEventListener('input', () => {
      draft.tableName = colTblIn.value;
    });
    dbConnRow.append(srcModeSel, colEpIn, colTblIn);

    const rowsWrap = document.createElement('div');
    rowsWrap.className = 'ent-list-grid';
    const renderRows = () => {
      rowsWrap.replaceChildren();
      const flds = draft.fields.length > 0 ? draft.fields : ['title'];
      draft.items.forEach((item, idx) => {
        const rCard = document.createElement('div');
        rCard.className = 'ent-inline-form';
        for (const f of flds.slice(0, 4)) {
          const finp = document.createElement('input');
          finp.type = 'text';
          finp.className = 'prop-input';
          finp.placeholder = f;
          finp.value = item[f] ?? '';
          finp.addEventListener('input', () => {
            item[f] = finp.value;
          });
          rCard.appendChild(finp);
        }
        const delRowBtn = document.createElement('button');
        delRowBtn.type = 'button';
        delRowBtn.className = 'tb-btn';
        delRowBtn.textContent = 'Remove';
        delRowBtn.addEventListener('click', () => {
          draft.items.splice(idx, 1);
          renderRows();
        });
        rCard.appendChild(delRowBtn);
        rowsWrap.appendChild(rCard);
      });
    };
    renderRows();

    const rowControls = document.createElement('div');
    rowControls.className = 'ent-toolbar-row';
    const addRowBtn = document.createElement('button');
    addRowBtn.type = 'button';
    addRowBtn.className = 'tb-btn';
    addRowBtn.textContent = 'Add Item Row';
    addRowBtn.addEventListener('click', () => {
      const next: Record<string, string> = {};
      for (const f of draft.fields) next[f] = '';
      draft.items.push(next);
      renderRows();
    });

    const insertGridBtn = document.createElement('button');
    insertGridBtn.type = 'button';
    insertGridBtn.className = 'tb-btn';
    insertGridBtn.textContent = 'Insert Bound Grid on Page';
    insertGridBtn.addEventListener('click', () => {
      store.upsertCmsCollection(draft);
      const section = buildBoundCollectionSection(draft);
      store.insertNode(section);
      onNotify(`Inserted bound CMS grid for "${draft.name}"`);
    });

    const saveColBtn = document.createElement('button');
    saveColBtn.type = 'button';
    saveColBtn.className = 'tb-btn primary-btn';
    saveColBtn.textContent = 'Save Collection';
    saveColBtn.addEventListener('click', () => {
      store.upsertCmsCollection(draft);
      onNotify(`Saved collection -> data/${draft.slug}.json`);
      renderBody();
    });

    const delColBtn = document.createElement('button');
    delColBtn.type = 'button';
    delColBtn.className = 'tb-btn';
    delColBtn.textContent = 'Delete Collection';
    delColBtn.addEventListener('click', () => {
      store.deleteCmsCollection(active.id);
      activeCmsId = null;
      renderBody();
    });

    rowControls.append(addRowBtn, insertGridBtn, saveColBtn, delColBtn);
    metaCard.append(metaGrid, dbConnRow, rowsWrap, rowControls);
    body.appendChild(metaCard);
  }

  function renderUiChromeTab(): void {
    const project = store.getState().project;
    const draft: SiteUiChromeConfig = structuredClone(project.uiChrome ?? DEFAULT_UI_CHROME);

    const presetRow = document.createElement('div');
    presetRow.className = 'ent-toolbar-row';
    const presetLbl = document.createElement('span');
    presetLbl.className = 'ent-sub-label';
    presetLbl.textContent = 'UI Chrome Presets:';
    presetRow.appendChild(presetLbl);
    for (const preset of UI_CHROME_PRESETS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tb-btn';
      b.textContent = preset.label;
      b.addEventListener('click', () => {
        store.setUiChrome(preset.chrome);
        onNotify(`Applied "${preset.label}" UI Chrome`);
        renderBody();
      });
      presetRow.appendChild(b);
    }

    const previewPre = document.createElement('pre');
    previewPre.className = 'ent-code-preview';
    const refreshCssPreview = () => {
      previewPre.textContent = compileUiChromeCss(draft);
    };
    refreshCssPreview();

    const makeField = (labelText: string, val: string, onSet: (v: string) => void) => {
      const wrap = document.createElement('label');
      wrap.className = 'prop-field';
      const sp = document.createElement('span');
      sp.className = 'prop-label';
      sp.textContent = labelText;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'prop-input';
      inp.value = val;
      inp.addEventListener('input', () => {
        onSet(inp.value);
        refreshCssPreview();
      });
      wrap.append(sp, inp);
      return wrap;
    };

    const makeSelect = (labelText: string, val: string, opts: string[], onSet: (v: string) => void) => {
      const wrap = document.createElement('label');
      wrap.className = 'prop-field';
      const sp = document.createElement('span');
      sp.className = 'prop-label';
      sp.textContent = labelText;
      const sel = document.createElement('select');
      sel.className = 'prop-select';
      for (const o of opts) {
        const opt = document.createElement('option');
        opt.value = o;
        opt.textContent = o;
        opt.selected = o === val;
        sel.appendChild(opt);
      }
      sel.addEventListener('change', () => {
        onSet(sel.value);
        refreshCssPreview();
      });
      wrap.append(sp, sel);
      return wrap;
    };

    // Scrollbar Card
    const sbCard = document.createElement('div');
    sbCard.className = 'ent-card';
    const sbTitle = document.createElement('strong');
    sbTitle.textContent = 'Custom Designed Scrollbar';
    const sbGrid = document.createElement('div');
    sbGrid.className = 'ent-form-grid';
    sbGrid.append(
      makeSelect('Scrollbar Style', draft.scrollbar.style, ['minimal', 'editorial', 'obsidian', 'pill', 'hidden'], (v) => {
        draft.scrollbar.style = v as SiteUiChromeConfig['scrollbar']['style'];
      }),
      makeField('Width (px)', String(draft.scrollbar.widthPx), (v) => {
        draft.scrollbar.widthPx = Number(v) || 8;
      }),
      makeField('Horizontal Height (px)', String(draft.scrollbar.horizontalHeightPx ?? draft.scrollbar.widthPx), (v) => {
        draft.scrollbar.horizontalHeightPx = Number(v) || draft.scrollbar.widthPx;
      }),
      makeField('Thumb Color', draft.scrollbar.thumbColor, (v) => {
        draft.scrollbar.thumbColor = v;
      }),
      makeField('Thumb Hover Color', draft.scrollbar.thumbHoverColor, (v) => {
        draft.scrollbar.thumbHoverColor = v;
      }),
      makeField('Thumb Active Color', draft.scrollbar.thumbActiveColor ?? draft.scrollbar.thumbHoverColor, (v) => {
        draft.scrollbar.thumbActiveColor = v;
      }),
      makeField('Track Color', draft.scrollbar.trackColor, (v) => {
        draft.scrollbar.trackColor = v;
      }),
      makeField('Track Border Color', draft.scrollbar.trackBorderColor ?? 'transparent', (v) => {
        draft.scrollbar.trackBorderColor = v;
      }),
      makeField('Thumb Border Color', draft.scrollbar.thumbBorderColor ?? 'transparent', (v) => {
        draft.scrollbar.thumbBorderColor = v;
      }),
      makeField('Thumb Border (px)', String(draft.scrollbar.thumbBorderPx ?? 2), (v) => {
        draft.scrollbar.thumbBorderPx = Math.max(0, Number(v) || 0);
      }),
      makeField('Thumb Radius (px)', String(draft.scrollbar.radiusPx), (v) => {
        draft.scrollbar.radiusPx = Number(v) || 999;
      })
    );

    const sbToggles = document.createElement('div');
    sbToggles.style.display = 'flex';
    sbToggles.style.flexWrap = 'wrap';
    sbToggles.style.gap = '12px';
    sbToggles.style.marginTop = '10px';
    const makeSbToggle = (lbl: string, checked: boolean, onSet: (v: boolean) => void) => {
      const wrap = document.createElement('label');
      wrap.className = 'ent-check-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.addEventListener('change', () => {
        onSet(cb.checked);
        refreshCssPreview();
      });
      const sp = document.createElement('span');
      sp.textContent = lbl;
      wrap.append(cb, sp);
      return wrap;
    };
    sbToggles.append(
      makeSbToggle('Smooth Scrolling', Boolean(draft.scrollbar.smoothScroll), (v) => {
        draft.scrollbar.smoothScroll = v;
      }),
      makeSbToggle('Stable Scrollbar Gutter', Boolean(draft.scrollbar.gutterStable), (v) => {
        draft.scrollbar.gutterStable = v;
      }),
      makeSbToggle('Auto-Fade Idle Thumb', Boolean(draft.scrollbar.autoHide), (v) => {
        draft.scrollbar.autoHide = v;
      })
    );
    sbCard.append(sbTitle, sbGrid, sbToggles);

    // Dialog / Modal Card
    const dlgCard = document.createElement('div');
    dlgCard.className = 'ent-card';
    const dlgTitle = document.createElement('strong');
    dlgTitle.textContent = 'Custom Modal Dialog Overlay';
    const dlgGrid = document.createElement('div');
    dlgGrid.className = 'ent-form-grid';
    dlgGrid.append(
      makeField('Surface Color', draft.dialog.surfaceColor, (v) => {
        draft.dialog.surfaceColor = v;
      }),
      makeField('Text Color', draft.dialog.textColor, (v) => {
        draft.dialog.textColor = v;
      }),
      makeField('Border Color', draft.dialog.borderColor, (v) => {
        draft.dialog.borderColor = v;
      }),
      makeField('Backdrop Color', draft.dialog.backdropColor, (v) => {
        draft.dialog.backdropColor = v;
      }),
      makeField('Backdrop Blur (px)', String(draft.dialog.backdropBlurPx), (v) => {
        draft.dialog.backdropBlurPx = Number(v) || 0;
      }),
      makeField('Corner Radius (px)', String(draft.dialog.radiusPx), (v) => {
        draft.dialog.radiusPx = Number(v) || 10;
      })
    );
    dlgCard.append(dlgTitle, dlgGrid);

    // Toast Card
    const tstCard = document.createElement('div');
    tstCard.className = 'ent-card';
    const tstTitle = document.createElement('strong');
    tstTitle.textContent = 'Custom Toast Notifications';
    const tstGrid = document.createElement('div');
    tstGrid.className = 'ent-form-grid';
    tstGrid.append(
      makeSelect('Position', draft.toast.position, ['bottom-right', 'bottom-center', 'top-right', 'top-center'], (v) => {
        draft.toast.position = v as SiteUiChromeConfig['toast']['position'];
      }),
      makeSelect('Surface Style', draft.toast.style, ['solid', 'glass', 'pill'], (v) => {
        draft.toast.style = v as SiteUiChromeConfig['toast']['style'];
      }),
      makeField('Background Color', draft.toast.bgColor, (v) => {
        draft.toast.bgColor = v;
      }),
      makeField('Text Color', draft.toast.textColor, (v) => {
        draft.toast.textColor = v;
      }),
      makeField('Accent Border Color', draft.toast.accentColor, (v) => {
        draft.toast.accentColor = v;
      }),
      makeField('Duration (ms)', String(draft.toast.durationMs), (v) => {
        draft.toast.durationMs = Number(v) || 2800;
      })
    );
    tstCard.append(tstTitle, tstGrid);

    // Selection & Focus Card
    const selCard = document.createElement('div');
    selCard.className = 'ent-card';
    const selTitle = document.createElement('strong');
    selTitle.textContent = 'Text Selection & Keyboard Focus Ring';
    const selGrid = document.createElement('div');
    selGrid.className = 'ent-form-grid';
    selGrid.append(
      makeField('Selection Highlight', draft.selection.bgColor, (v) => {
        draft.selection.bgColor = v;
      }),
      makeField('Selection Text Color', draft.selection.textColor, (v) => {
        draft.selection.textColor = v;
      }),
      makeField('Focus Outline Color', draft.selection.focusRingColor, (v) => {
        draft.selection.focusRingColor = v;
      })
    );
    selCard.append(selTitle, selGrid);

    // Custom Chrome CSS & JS Coding Card
    const customChromeCard = document.createElement('div');
    customChromeCard.className = 'ent-card';
    const ccTitle = document.createElement('strong');
    ccTitle.textContent = 'Custom Scrollbar, Modal & Toast Code';
    const ccCssIn = document.createElement('textarea');
    ccCssIn.rows = 3;
    ccCssIn.className = 'prop-textarea';
    ccCssIn.style.fontFamily = 'var(--font-mono)';
    ccCssIn.placeholder = '/* Optional extra CSS rules appended to compiled UI Chrome CSS */';
    ccCssIn.value = draft.customChromeCss ?? '';
    ccCssIn.addEventListener('input', () => {
      draft.customChromeCss = ccCssIn.value;
      refreshCssPreview();
    });
    const ccJsIn = document.createElement('textarea');
    ccJsIn.rows = 3;
    ccJsIn.className = 'prop-textarea';
    ccJsIn.style.fontFamily = 'var(--font-mono)';
    ccJsIn.placeholder = '// Optional custom window.KaalonChrome hooks';
    ccJsIn.value = draft.customChromeJs ?? '';
    ccJsIn.addEventListener('input', () => {
      draft.customChromeJs = ccJsIn.value;
    });
    customChromeCard.append(ccTitle, ccCssIn, ccJsIn);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'ent-toolbar-row';
    const previewToastBtn = document.createElement('button');
    previewToastBtn.type = 'button';
    previewToastBtn.className = 'tb-btn';
    previewToastBtn.textContent = 'Preview Live Toast';
    previewToastBtn.addEventListener('click', () => {
      const sample = document.createElement('div');
      sample.textContent = `Toast Preview (${draft.toast.position} | ${draft.toast.style})`;
      const posStyle =
        draft.toast.position === 'bottom-center'
          ? 'left:50%;bottom:24px;transform:translateX(-50%);'
          : draft.toast.position === 'top-center'
            ? 'left:50%;top:24px;transform:translateX(-50%);'
            : draft.toast.position === 'top-right'
              ? 'right:24px;top:24px;'
              : 'right:24px;bottom:24px;';
      sample.style.cssText = `position:fixed;${posStyle}z-index:13000;padding:10px 18px;background:${draft.toast.bgColor};color:${draft.toast.textColor};border:1px solid ${draft.toast.accentColor};border-radius:${draft.toast.style === 'pill' ? 999 : draft.toast.radiusPx}px;font-size:13px;font-weight:500;box-shadow:0 12px 30px rgba(0,0,0,0.3);`;
      document.body.appendChild(sample);
      window.setTimeout(() => sample.remove(), Math.max(1200, Math.min(5000, draft.toast.durationMs || 2800)));
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save UI Chrome';
    saveBtn.addEventListener('click', () => {
      store.setUiChrome(draft);
      onNotify('Saved custom Scrollbar, Dialog, Toast & Selection styling');
    });
    actionsRow.append(previewToastBtn, saveBtn);

    body.append(presetRow, sbCard, dlgCard, tstCard, selCard, customChromeCard, actionsRow, previewPre);
  }

  function renderAuditTab(): void {
    const project = store.getState().project;
    const audit = auditEnterpriseReadiness(project);

    // 1. Readiness Audit Card
    const auditCard = document.createElement('div');
    auditCard.className = 'ent-card';
    const auditTop = document.createElement('div');
    auditTop.className = 'ent-row-between';

    const scoreTitle = document.createElement('strong');
    scoreTitle.textContent = `Accessibility, SEO & Performance Score: ${audit.score} / 100 (${audit.issues.length} notice(s))`;

    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.className = 'tb-btn primary-btn';
    fixBtn.textContent = 'Auto-Fix Safe Issues';
    fixBtn.disabled = !audit.issues.some((i) => i.autoFixable);
    fixBtn.addEventListener('click', () => {
      let count = 0;
      store.applyProjectMutator((draft) => {
        const res = autoFixEnterpriseReadiness(draft);
        count = res.fixedCount;
        draft.pages = res.project.pages;
      });
      onNotify(count > 0 ? `Applied ${count} automatic accessibility/SEO fix(es)` : 'No auto-fixable issues found');
      renderBody();
    });
    auditTop.append(scoreTitle, fixBtn);
    auditCard.appendChild(auditTop);

    const issuesList = document.createElement('div');
    issuesList.className = 'ent-list-grid';
    if (audit.issues.length === 0) {
      const clean = document.createElement('p');
      clean.className = 'ent-muted';
      clean.textContent = 'All readiness checks passed across current pages.';
      issuesList.appendChild(clean);
    } else {
      for (const iss of audit.issues.slice(0, 30)) {
        const row = document.createElement('div');
        row.className = `sec-finding-row ${iss.severity === 'error' ? 'is-high' : 'is-medium'}`;
        const tag = document.createElement('span');
        tag.className = 'sec-sev-tag';
        tag.textContent = `${iss.category.toUpperCase()} (${iss.severity})`;
        const info = document.createElement('div');
        info.className = 'sec-finding-info';
        const ttl = document.createElement('div');
        ttl.className = 'sec-finding-title';
        ttl.textContent = iss.message;
        const det = document.createElement('div');
        det.className = 'sec-finding-detail';
        det.textContent = iss.autoFixable ? `Page: ${iss.pageName} | Auto-fixable` : `Page: ${iss.pageName}`;
        info.append(ttl, det);
        row.append(tag, info);
        issuesList.appendChild(row);
      }
    }
    auditCard.appendChild(issuesList);

    // 2. Snapshots Card
    const snapCard = document.createElement('div');
    snapCard.className = 'ent-card';
    const snapHead = document.createElement('strong');
    snapHead.textContent = 'Project Version Snapshots';
    snapCard.appendChild(snapHead);

    const snapForm = document.createElement('form');
    snapForm.className = 'ent-inline-form';
    const snapLblInput = document.createElement('input');
    snapLblInput.type = 'text';
    snapLblInput.className = 'prop-input';
    snapLblInput.placeholder = 'Checkpoint label (e.g. Before Pricing Redesign)';
    const snapBtn = document.createElement('button');
    snapBtn.type = 'submit';
    snapBtn.className = 'tb-btn primary-btn';
    snapBtn.textContent = 'Save Snapshot';
    snapForm.append(snapLblInput, snapBtn);
    snapForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = store.createSnapshot(snapLblInput.value || 'Manual Snapshot');
      snapLblInput.value = '';
      onNotify(`Saved snapshot "${s.label}"`);
      renderBody();
    });
    snapCard.appendChild(snapForm);

    const snaps = project.snapshots ?? [];
    const snapList = document.createElement('div');
    snapList.className = 'ent-list-grid';
    if (snaps.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ent-muted';
      empty.textContent = 'No snapshots saved yet. Create checkpoints before major refactors.';
      snapList.appendChild(empty);
    } else {
      for (const sn of snaps) {
        const row = document.createElement('div');
        row.className = 'ent-row-between';
        const info = document.createElement('span');
        info.textContent = `${sn.label} (${sn.pageCount} pages, ${sn.nodeCount} nodes)`;
        const btns = document.createElement('div');
        btns.className = 'ent-toolbar-row';
        const restBtn = document.createElement('button');
        restBtn.type = 'button';
        restBtn.className = 'tb-btn';
        restBtn.textContent = 'Restore';
        restBtn.addEventListener('click', () => {
          if (store.restoreSnapshot(sn.id)) {
            onNotify(`Restored "${sn.label}" (auto-backup created)`);
            renderBody();
          }
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'tb-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          store.deleteSnapshot(sn.id);
          renderBody();
        });
        btns.append(restBtn, delBtn);
        row.append(info, btns);
        snapList.appendChild(row);
      }
    }
    snapCard.appendChild(snapList);

    body.append(auditCard, snapCard);
  }

  function renderAccessTab(): void {
    const st = store.getState();
    const project = st.project;
    let selectedPageId = st.activePageId || project.pages[0]?.id || '';

    const accessCard = document.createElement('div');
    accessCard.className = 'ent-card';
    const accessTitle = document.createElement('h4');
    accessTitle.className = 'ent-card-title';
    accessTitle.textContent = 'Page Visibility, Auth, Expiration & Custom URL';
    accessCard.appendChild(accessTitle);

    const pageSel = document.createElement('select');
    pageSel.className = 'prop-select';
    for (const p of project.pages) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (/${p.filename})`;
      opt.selected = p.id === selectedPageId;
      pageSel.appendChild(opt);
    }

    const accessFieldsWrap = document.createElement('div');
    accessFieldsWrap.className = 'ent-form-grid';

    const renderPageAccessFields = () => {
      accessFieldsWrap.replaceChildren();
      const page = project.pages.find((p) => p.id === selectedPageId) ?? project.pages[0];
      if (!page) return;
      const draft: PageAccessConfig = {
        visibility: page.access?.visibility ?? 'public',
        passcode: page.access?.passcode ?? '',
        loginPath: page.access?.loginPath ?? '/login.html',
        expiresAt: page.access?.expiresAt ?? '',
        customUrl: page.access?.customUrl ?? '',
        redirectOnDeny: page.access?.redirectOnDeny ?? '',
        allowedRoles: [...(page.access?.allowedRoles ?? [])],
      };

      const visSel = document.createElement('select');
      visSel.className = 'prop-select';
      for (const mode of [
        { id: 'public', label: 'Public (Indexed & Open)' },
        { id: 'auth', label: 'Authenticated Members Only' },
        { id: 'passcode', label: 'Passcode Protected' },
        { id: 'private', label: 'Private / Admin Only' },
      ] as const) {
        const o = document.createElement('option');
        o.value = mode.id;
        o.textContent = mode.label;
        o.selected = draft.visibility === mode.id;
        visSel.appendChild(o);
      }
      visSel.addEventListener('change', () => {
        draft.visibility = visSel.value as PageVisibilityMode;
      });

      const customUrlInp = document.createElement('input');
      customUrlInp.type = 'text';
      customUrlInp.className = 'prop-input';
      customUrlInp.placeholder = 'Custom URL path (e.g. /pricing or /v2/launch)';
      customUrlInp.value = draft.customUrl || '';
      customUrlInp.addEventListener('input', () => {
        draft.customUrl = customUrlInp.value;
      });

      const expInp = document.createElement('input');
      expInp.type = 'text';
      expInp.className = 'prop-input';
      expInp.placeholder = 'Expiration ISO date (e.g. 2027-01-31T23:59)';
      expInp.value = draft.expiresAt || '';
      expInp.addEventListener('input', () => {
        draft.expiresAt = expInp.value;
      });

      const passInp = document.createElement('input');
      passInp.type = 'text';
      passInp.className = 'prop-input';
      passInp.placeholder = 'Page passcode (when Passcode mode)';
      passInp.value = draft.passcode || '';
      passInp.addEventListener('input', () => {
        draft.passcode = passInp.value;
      });

      const loginInp = document.createElement('input');
      loginInp.type = 'text';
      loginInp.className = 'prop-input';
      loginInp.placeholder = 'Login redirect path (e.g. /login.html)';
      loginInp.value = draft.loginPath || '';
      loginInp.addEventListener('input', () => {
        draft.loginPath = loginInp.value;
      });

      const denyInp = document.createElement('input');
      denyInp.type = 'text';
      denyInp.className = 'prop-input';
      denyInp.placeholder = 'Redirect on expire/deny (optional)';
      denyInp.value = draft.redirectOnDeny || '';
      denyInp.addEventListener('input', () => {
        draft.redirectOnDeny = denyInp.value;
      });

      const rolesInp = document.createElement('input');
      rolesInp.type = 'text';
      rolesInp.className = 'prop-input';
      rolesInp.placeholder = 'Allowed roles (e.g. admin, editor)';
      rolesInp.value = (draft.allowedRoles ?? []).join(', ');
      rolesInp.addEventListener('input', () => {
        draft.allowedRoles = rolesInp.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      });

      const savePageBtn = document.createElement('button');
      savePageBtn.type = 'button';
      savePageBtn.className = 'tb-btn primary-btn';
      savePageBtn.textContent = 'Save Page Access';
      savePageBtn.addEventListener('click', () => {
        store.setPageAccess(page.id, draft);
        onNotify(`Saved access settings for ${page.name}`);
      });

      accessFieldsWrap.append(visSel, customUrlInp, expInp, passInp, loginInp, denyInp, rolesInp, savePageBtn);
    };

    pageSel.addEventListener('change', () => {
      selectedPageId = pageSel.value;
      renderPageAccessFields();
    });
    renderPageAccessFields();
    accessCard.append(pageSel, accessFieldsWrap);

    const cookieDraft: CookiePolicyConfig = structuredClone(project.cookiePolicy ?? DEFAULT_COOKIE_POLICY);
    const cookieCard = document.createElement('div');
    cookieCard.className = 'ent-card';
    const cookieTitle = document.createElement('h4');
    cookieTitle.className = 'ent-card-title';
    cookieTitle.textContent = 'Cookie Consent & Policy Enforcement';
    const cookieGrid = document.createElement('div');
    cookieGrid.className = 'ent-form-grid';

    const ckEnableLabel = document.createElement('label');
    ckEnableLabel.className = 'prop-checkbox-row';
    const ckEnable = document.createElement('input');
    ckEnable.type = 'checkbox';
    ckEnable.checked = cookieDraft.enabled;
    ckEnable.addEventListener('change', () => {
      cookieDraft.enabled = ckEnable.checked;
    });
    ckEnableLabel.append(ckEnable, document.createTextNode('Enable interactive cookie consent banner'));

    const ckTitleInp = document.createElement('input');
    ckTitleInp.type = 'text';
    ckTitleInp.className = 'prop-input';
    ckTitleInp.value = cookieDraft.bannerTitle;
    ckTitleInp.placeholder = 'Banner Title';
    ckTitleInp.addEventListener('input', () => {
      cookieDraft.bannerTitle = ckTitleInp.value;
    });

    const ckMsgInp = document.createElement('input');
    ckMsgInp.type = 'text';
    ckMsgInp.className = 'prop-input';
    ckMsgInp.value = cookieDraft.bannerMessage;
    ckMsgInp.placeholder = 'Consent Banner Message';
    ckMsgInp.addEventListener('input', () => {
      cookieDraft.bannerMessage = ckMsgInp.value;
    });

    const ckUrlInp = document.createElement('input');
    ckUrlInp.type = 'text';
    ckUrlInp.className = 'prop-input';
    ckUrlInp.value = cookieDraft.policyUrl;
    ckUrlInp.placeholder = 'Cookie / Privacy Policy URL';
    ckUrlInp.addEventListener('input', () => {
      cookieDraft.policyUrl = ckUrlInp.value;
    });

    const ckSameSiteSel = document.createElement('select');
    ckSameSiteSel.className = 'prop-select';
    for (const ss of ['Lax', 'Strict', 'None'] as const) {
      const o = document.createElement('option');
      o.value = ss;
      o.textContent = `SameSite=${ss}`;
      o.selected = cookieDraft.sameSite === ss;
      ckSameSiteSel.appendChild(o);
    }
    ckSameSiteSel.addEventListener('change', () => {
      cookieDraft.sameSite = ckSameSiteSel.value as CookiePolicyConfig['sameSite'];
    });

    const ckDaysInp = document.createElement('input');
    ckDaysInp.type = 'number';
    ckDaysInp.className = 'prop-input';
    ckDaysInp.min = '1';
    ckDaysInp.max = '730';
    ckDaysInp.value = String(cookieDraft.consentExpiryDays);
    ckDaysInp.placeholder = 'Consent expiry days';
    ckDaysInp.addEventListener('input', () => {
      cookieDraft.consentExpiryDays = Math.max(1, parseInt(ckDaysInp.value, 10) || 180);
    });

    const saveCookieBtn = document.createElement('button');
    saveCookieBtn.type = 'button';
    saveCookieBtn.className = 'tb-btn primary-btn';
    saveCookieBtn.textContent = 'Save Cookie Policy';
    saveCookieBtn.addEventListener('click', () => {
      store.setCookiePolicy(cookieDraft);
      onNotify('Saved cookie consent & security attributes');
    });

    cookieGrid.append(ckEnableLabel, ckTitleInp, ckMsgInp, ckUrlInp, ckSameSiteSel, ckDaysInp, saveCookieBtn);
    cookieCard.append(cookieTitle, cookieGrid);

    const trackDraft: SiteTrackingConfig = structuredClone(project.tracking ?? DEFAULT_TRACKING_CONFIG);
    const trackCard = document.createElement('div');
    trackCard.className = 'ent-card';
    const trackTitle = document.createElement('h4');
    trackTitle.className = 'ent-card-title';
    trackTitle.textContent = 'Analytics & Event Tracking';
    const trackGrid = document.createElement('div');
    trackGrid.className = 'ent-form-grid';

    const trEnableLabel = document.createElement('label');
    trEnableLabel.className = 'prop-checkbox-row';
    const trEnable = document.createElement('input');
    trEnable.type = 'checkbox';
    trEnable.checked = trackDraft.enabled;
    trEnable.addEventListener('change', () => {
      trackDraft.enabled = trEnable.checked;
    });
    trEnableLabel.append(trEnable, document.createTextNode('Enable telemetry & analytics runtime'));

    const dntLabel = document.createElement('label');
    dntLabel.className = 'prop-checkbox-row';
    const dntCheck = document.createElement('input');
    dntCheck.type = 'checkbox';
    dntCheck.checked = trackDraft.respectDnt !== false;
    dntCheck.addEventListener('change', () => {
      trackDraft.respectDnt = dntCheck.checked;
    });
    dntLabel.append(dntCheck, document.createTextNode('Honor browser Do-Not-Track (DNT)'));

    const clicksLabel = document.createElement('label');
    clicksLabel.className = 'prop-checkbox-row';
    const clicksCheck = document.createElement('input');
    clicksCheck.type = 'checkbox';
    clicksCheck.checked = Boolean(trackDraft.trackClicks);
    clicksCheck.addEventListener('change', () => {
      trackDraft.trackClicks = clicksCheck.checked;
    });
    clicksLabel.append(clicksCheck, document.createTextNode('Capture click & [data-track] events'));

    const gaInp = document.createElement('input');
    gaInp.type = 'text';
    gaInp.className = 'prop-input';
    gaInp.value = trackDraft.gaMeasurementId || '';
    gaInp.placeholder = 'GA4 Measurement ID (G-XXXXXXXXXX)';
    gaInp.addEventListener('input', () => {
      trackDraft.gaMeasurementId = gaInp.value;
    });

    const plInp = document.createElement('input');
    plInp.type = 'text';
    plInp.className = 'prop-input';
    plInp.value = trackDraft.plausibleDomain || '';
    plInp.placeholder = 'Plausible Domain (example.com)';
    plInp.addEventListener('input', () => {
      trackDraft.plausibleDomain = plInp.value;
    });

    const saveTrackBtn = document.createElement('button');
    saveTrackBtn.type = 'button';
    saveTrackBtn.className = 'tb-btn primary-btn';
    saveTrackBtn.textContent = 'Save Tracking Config';
    saveTrackBtn.addEventListener('click', () => {
      store.setTrackingConfig(trackDraft);
      onNotify('Saved site telemetry & analytics settings');
    });

    trackGrid.append(trEnableLabel, dntLabel, clicksLabel, gaInp, plInp, saveTrackBtn);
    trackCard.append(trackTitle, trackGrid);

    body.append(accessCard, cookieCard, trackCard);
  }

  function renderDomainsTab(): void {
    const project = store.getState().project;
    const draft: DomainNetworkConfig = structuredClone(project.domains ?? DEFAULT_DOMAIN_NETWORK);

    const domCard = document.createElement('div');
    domCard.className = 'ent-card';
    const domTitle = document.createElement('h4');
    domTitle.className = 'ent-card-title';
    domTitle.textContent = 'Primary Domain, Linked Domains & Edge Routing';
    const domGrid = document.createElement('div');
    domGrid.className = 'ent-form-grid';

    const primaryInp = document.createElement('input');
    primaryInp.type = 'text';
    primaryInp.className = 'prop-input';
    primaryInp.value = draft.primaryDomain;
    primaryInp.placeholder = 'Primary Domain (e.g. acme.com)';
    primaryInp.addEventListener('input', () => {
      draft.primaryDomain = primaryInp.value;
    });

    const linkedInp = document.createElement('input');
    linkedInp.type = 'text';
    linkedInp.className = 'prop-input';
    linkedInp.value = draft.linkedDomains.join(', ');
    linkedInp.placeholder = 'Linked alias domains (e.g. acme.io, acme.dev)';
    linkedInp.addEventListener('input', () => {
      draft.linkedDomains = linkedInp.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    });

    const providerSel = document.createElement('select');
    providerSel.className = 'prop-select';
    for (const prov of ['cloudflare', 'nginx', 'caddy', 'vercel', 'vps'] as const) {
      const o = document.createElement('option');
      o.value = prov;
      o.textContent = `Edge Target: ${prov.toUpperCase()}`;
      o.selected = draft.edgeProvider === prov;
      providerSel.appendChild(o);
    }
    providerSel.addEventListener('change', () => {
      draft.edgeProvider = providerSel.value as DomainNetworkConfig['edgeProvider'];
    });

    const hstsInp = document.createElement('input');
    hstsInp.type = 'number';
    hstsInp.className = 'prop-input';
    hstsInp.min = '0';
    hstsInp.max = '730';
    hstsInp.value = String(draft.hstsMaxAgeDays);
    hstsInp.placeholder = 'HSTS Max-Age Days (365)';
    hstsInp.addEventListener('input', () => {
      draft.hstsMaxAgeDays = Math.max(0, parseInt(hstsInp.value, 10) || 0);
    });

    const wwwLabel = document.createElement('label');
    wwwLabel.className = 'prop-checkbox-row';
    const wwwChk = document.createElement('input');
    wwwChk.type = 'checkbox';
    wwwChk.checked = draft.apexRedirectWww;
    wwwChk.addEventListener('change', () => {
      draft.apexRedirectWww = wwwChk.checked;
    });
    wwwLabel.append(wwwChk, document.createTextNode('Bind www.<primary> alias'));

    const httpsLabel = document.createElement('label');
    httpsLabel.className = 'prop-checkbox-row';
    const httpsChk = document.createElement('input');
    httpsChk.type = 'checkbox';
    httpsChk.checked = draft.enforceHttps;
    httpsChk.addEventListener('change', () => {
      draft.enforceHttps = httpsChk.checked;
    });
    httpsLabel.append(httpsChk, document.createTextNode('Force HTTPS + TLS Strict'));

    domGrid.append(primaryInp, linkedInp, providerSel, hstsInp, wwwLabel, httpsLabel);
    domCard.append(domTitle, domGrid);

    const subCard = document.createElement('div');
    subCard.className = 'ent-card';
    const subHead = document.createElement('div');
    subHead.className = 'ent-row-between';
    const subTitle = document.createElement('h4');
    subTitle.className = 'ent-card-title';
    subTitle.textContent = 'Interconnected Subdomains';
    const addSubBtn = document.createElement('button');
    addSubBtn.type = 'button';
    addSubBtn.className = 'tb-btn';
    addSubBtn.textContent = 'Add Subdomain';
    subHead.append(subTitle, addSubBtn);

    const subList = document.createElement('div');
    subList.className = 'ent-list-grid';
    const previewPre = document.createElement('pre');
    previewPre.className = 'ent-code-preview';

    const updatePreview = () => {
      const previewProject = { ...project, domains: draft };
      if (draft.edgeProvider === 'caddy') {
        previewPre.textContent = compileCaddyfile(previewProject);
      } else if (draft.edgeProvider === 'cloudflare' || draft.edgeProvider === 'vercel') {
        previewPre.textContent = `${compileDomainManifestJson(previewProject)}\n# _headers\n${compileDomainCorsHeaders(previewProject)}`;
      } else {
        previewPre.textContent = compileNginxDomainsConf(previewProject);
      }
    };

    const renderSubs = () => {
      subList.replaceChildren();
      if (draft.subdomains.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'ent-muted';
        empty.textContent = 'Add subdomains like app, docs, blog, or api to route traffic to specific pages or folders.';
        subList.appendChild(empty);
      }
      draft.subdomains.forEach((sub: SubdomainRoute, idx: number) => {
        const row = document.createElement('div');
        row.className = 'ent-form-grid ent-subrow';

        const subInp = document.createElement('input');
        subInp.type = 'text';
        subInp.className = 'prop-input';
        subInp.value = sub.subdomain;
        subInp.placeholder = 'Subdomain (e.g. docs)';
        subInp.addEventListener('input', () => {
          sub.subdomain = subInp.value;
          updatePreview();
        });

        const pathInp = document.createElement('input');
        pathInp.type = 'text';
        pathInp.className = 'prop-input';
        pathInp.value = sub.targetPath;
        pathInp.placeholder = 'Target (e.g. /docs/index.html)';
        pathInp.addEventListener('input', () => {
          sub.targetPath = pathInp.value;
          updatePreview();
        });

        const visSel = document.createElement('select');
        visSel.className = 'prop-select';
        for (const v of ['public', 'auth', 'private'] as const) {
          const o = document.createElement('option');
          o.value = v;
          o.textContent = v;
          o.selected = sub.visibility === v;
          visSel.appendChild(o);
        }
        visSel.addEventListener('change', () => {
          sub.visibility = visSel.value as SubdomainRoute['visibility'];
          updatePreview();
        });

        const corsChkLabel = document.createElement('label');
        corsChkLabel.className = 'prop-checkbox-row';
        const corsChk = document.createElement('input');
        corsChk.type = 'checkbox';
        corsChk.checked = Boolean(sub.corsEnabled);
        corsChk.addEventListener('change', () => {
          sub.corsEnabled = corsChk.checked;
          updatePreview();
        });
        corsChkLabel.append(corsChk, document.createTextNode('CORS'));

        const delSubBtn = document.createElement('button');
        delSubBtn.type = 'button';
        delSubBtn.className = 'tb-btn danger';
        delSubBtn.textContent = 'Remove';
        delSubBtn.addEventListener('click', () => {
          draft.subdomains.splice(idx, 1);
          renderSubs();
          updatePreview();
        });

        row.append(subInp, pathInp, visSel, corsChkLabel, delSubBtn);
        subList.appendChild(row);
      });
    };

    addSubBtn.addEventListener('click', () => {
      draft.subdomains.push({
        id: `sub-${Date.now()}`,
        subdomain: draft.subdomains.length === 0 ? 'app' : `sub${draft.subdomains.length + 1}`,
        targetPath: '/index.html',
        visibility: 'public',
        sslMode: 'strict',
        corsEnabled: true,
        corsOrigin: draft.primaryDomain ? `https://${draft.primaryDomain}` : '*',
      });
      renderSubs();
      updatePreview();
    });

    providerSel.addEventListener('change', updatePreview);
    primaryInp.addEventListener('input', updatePreview);
    linkedInp.addEventListener('input', updatePreview);
    renderSubs();
    updatePreview();

    subCard.append(subHead, subList);

    const saveDomBtn = document.createElement('button');
    saveDomBtn.type = 'button';
    saveDomBtn.className = 'tb-btn primary-btn';
    saveDomBtn.textContent = 'Save Domain Network';
    saveDomBtn.addEventListener('click', () => {
      store.setDomainNetwork(draft);
      onNotify('Saved domain & subdomain routing configuration');
    });

    const previewCard = document.createElement('div');
    previewCard.className = 'ent-card';
    const previewTitle = document.createElement('h4');
    previewTitle.className = 'ent-card-title';
    previewTitle.textContent = 'Generated Edge & Proxy Routing Config';
    previewCard.append(previewTitle, previewPre);

    body.append(domCard, subCard, saveDomBtn, previewCard);
  }

  function renderContextMenuTab(): void {
    const project = store.getState().project;
    const draft: SiteContextMenuConfig = structuredClone(
      project.siteContextMenu ?? DEFAULT_SITE_CONTEXT_MENU
    );
    if (!draft.customStyle) {
      draft.customStyle = {
        bgColor: '#0a0b0f',
        textColor: '#f8fafc',
        borderColor: '#202431',
        accentColor: '#3b82f6',
        radiusPx: 10,
        blurPx: 14,
      };
    }
    if (!Array.isArray(draft.rules)) draft.rules = [];

    let selectedRuleId: string | 'global' = 'global';
    let subTab: 'scope' | 'items' | 'theme' | 'code' = 'items';

    const getActiveProfile = (): SiteContextMenuConfig | SiteContextMenuRule => {
      if (selectedRuleId === 'global') return draft;
      return draft.rules?.find((r) => r.id === selectedRuleId) ?? draft;
    };

    // Profile Switcher Bar (Global + Scoped Rules)
    const ruleBar = document.createElement('div');
    ruleBar.className = 'ent-rule-bar';

    const ruleChipsWrap = document.createElement('div');
    ruleChipsWrap.className = 'ent-chip-grid';
    ruleChipsWrap.style.flex = '1';

    const addRuleBtn = document.createElement('button');
    addRuleBtn.type = 'button';
    addRuleBtn.className = 'tb-btn';
    addRuleBtn.textContent = '+ Scoped Rule';
    ruleBar.append(ruleChipsWrap, addRuleBtn);

    const layoutGrid = document.createElement('div');
    layoutGrid.className = 'ent-two-col';
    const leftCol = document.createElement('div');
    leftCol.style.display = 'flex';
    leftCol.style.flexDirection = 'column';
    leftCol.style.gap = '12px';

    const subTabsBar = document.createElement('div');
    subTabsBar.className = 'ent-subtabs';
    const leftEditorCard = document.createElement('div');
    leftEditorCard.className = 'ent-card';

    const rightCol = document.createElement('div');
    rightCol.style.display = 'flex';
    rightCol.style.flexDirection = 'column';
    rightCol.style.gap = '12px';
    rightCol.style.position = 'sticky';
    rightCol.style.top = '0';

    const liveCard = document.createElement('div');
    liveCard.className = 'ent-card';
    const liveHead = document.createElement('div');
    liveHead.className = 'ent-row-between';
    const liveTitle = document.createElement('h4');
    liveTitle.className = 'ent-card-title';
    liveTitle.textContent = 'Interactive Menu Preview';
    const liveBadge = document.createElement('span');
    liveBadge.className = 'ent-muted';
    liveHead.append(liveTitle, liveBadge);
    const liveMenuStage = document.createElement('div');
    liveMenuStage.className = 'ctx-preview-stage';
    liveCard.append(liveHead, liveMenuStage);

    const codeCard = document.createElement('div');
    codeCard.className = 'ent-card';
    const codeTitle = document.createElement('h4');
    codeTitle.className = 'ent-card-title';
    codeTitle.textContent = 'Compiled Scoped Runtime';
    const previewPre = document.createElement('pre');
    previewPre.className = 'ent-code-preview';
    codeCard.append(codeTitle, previewPre);

    rightCol.append(liveCard, codeCard);

    const syncPreviews = () => {
      const prof = getActiveProfile();
      const scopeDesc =
        selectedRuleId === 'global'
          ? 'Global Default'
          : `${(prof as SiteContextMenuRule).name} (${(prof as SiteContextMenuRule).scope} · ${(prof as SiteContextMenuRule).authTarget})`;
      liveBadge.textContent = scopeDesc;

      liveMenuStage.replaceChildren();
      if (prof.mode === 'disabled') {
        const msg = document.createElement('span');
        msg.className = 'ent-muted';
        msg.textContent = prof.customNotice?.trim() || 'Right-click disabled on matching target.';
        liveMenuStage.appendChild(msg);
      } else if (prof.mode === 'browser-default') {
        const msg = document.createElement('span');
        msg.className = 'ent-muted';
        msg.textContent = 'Native browser menu active for this profile.';
        liveMenuStage.appendChild(msg);
      } else {
        const menu = document.createElement('div');
        menu.className = 'ctx-live-menu';
        if (prof.theme === 'light') {
          menu.style.background = '#f8fafc';
          menu.style.color = '#0b0d12';
          menu.style.borderColor = '#cbd5e1';
        } else if (prof.theme === 'glass') {
          menu.style.background = 'rgba(10, 11, 15, 0.75)';
          menu.style.color = '#f8fafc';
          menu.style.borderColor = 'rgba(255, 255, 255, 0.18)';
          menu.style.backdropFilter = 'blur(14px)';
        } else if (prof.theme === 'custom' && prof.customStyle) {
          menu.style.background = prof.customStyle.bgColor;
          menu.style.color = prof.customStyle.textColor;
          menu.style.borderColor = prof.customStyle.borderColor;
          menu.style.borderRadius = `${prof.customStyle.radiusPx}px`;
        } else {
          menu.style.background = '#0a0b0f';
          menu.style.color = '#f8fafc';
          menu.style.borderColor = '#202431';
        }

        for (const it of prof.items) {
          if (it.action === 'separator') {
            const sep = document.createElement('div');
            sep.className = 'ctx-live-sep';
            menu.appendChild(sep);
            continue;
          }
          const row = document.createElement('div');
          row.className = 'ctx-live-item';
          const lblCol = document.createElement('span');
          lblCol.style.display = 'flex';
          lblCol.style.flexDirection = 'column';
          const lbl = document.createElement('span');
          lbl.textContent = it.label || 'Action';
          lblCol.appendChild(lbl);
          if (it.sublabel) {
            const sub = document.createElement('span');
            sub.style.fontSize = '10px';
            sub.style.opacity = '0.62';
            sub.textContent = it.sublabel;
            lblCol.appendChild(sub);
          }
          row.appendChild(lblCol);
          if (it.shortcutHint) {
            const kbd = document.createElement('span');
            kbd.className = 'ctx-live-item-kbd';
            kbd.textContent = it.shortcutHint;
            row.appendChild(kbd);
          }
          menu.appendChild(row);
          if (it.dividerAfter) {
            const sep = document.createElement('div');
            sep.className = 'ctx-live-sep';
            menu.appendChild(sep);
          }
        }
        liveMenuStage.appendChild(menu);
      }

      previewPre.textContent =
        compileSiteContextMenuRuntime(draft) || '/* Browser default right-click active (no custom runtime emitted) */';
    };

    const ACTIONS: { v: SiteContextMenuAction; l: string }[] = [
      { v: 'copy-url', l: 'Copy Page URL' },
      { v: 'copy-selection', l: 'Copy Highlighted Text' },
      { v: 'share', l: 'Native Share' },
      { v: 'top', l: 'Scroll to Top' },
      { v: 'back', l: 'Go Back' },
      { v: 'forward', l: 'Go Forward' },
      { v: 'reload', l: 'Reload Page' },
      { v: 'print', l: 'Print Page' },
      { v: 'toggle-theme', l: 'Toggle Light / Dark' },
      { v: 'mailto', l: 'Email Link (mailto:)' },
      { v: 'link', l: 'Navigate to URL' },
      { v: 'trigger-logic', l: 'Run Logic Flow Connector' },
      { v: 'webhook', l: 'Send POST Webhook' },
      { v: 'auth-action', l: 'Auth / Account Route' },
      { v: 'open-modal', l: 'Open Dialog Modal' },
      { v: 'custom-js', l: 'Custom JS Handler' },
      { v: 'custom-event', l: 'Dispatch Custom Event' },
      { v: 'separator', l: '--- Divider Line ---' },
    ];

    const renderSubTabs = () => {
      subTabsBar.replaceChildren();
      const defs: { id: typeof subTab; label: string }[] = [
        { id: 'scope', label: 'Scope & Guards' },
        { id: 'items', label: 'Items & Connectors' },
        { id: 'theme', label: 'Appearance & Tokens' },
        { id: 'code', label: 'Custom CSS & JS' },
      ];
      for (const d of defs) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ent-subtab-btn' + (subTab === d.id ? ' active' : '');
        b.textContent = d.label;
        b.addEventListener('click', () => {
          subTab = d.id;
          renderSubTabs();
          renderEditorPanel();
        });
        subTabsBar.appendChild(b);
      }
    };

    const renderRuleChips = () => {
      ruleChipsWrap.replaceChildren();
      const globalBtn = document.createElement('button');
      globalBtn.type = 'button';
      globalBtn.className = 'ent-rule-chip' + (selectedRuleId === 'global' ? ' active' : '');
      globalBtn.textContent = 'Global Default';
      globalBtn.addEventListener('click', () => {
        selectedRuleId = 'global';
        renderRuleChips();
        renderEditorPanel();
        syncPreviews();
      });
      ruleChipsWrap.appendChild(globalBtn);

      for (const rule of draft.rules ?? []) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'ent-rule-chip' + (selectedRuleId === rule.id ? ' active' : '');
        chip.textContent = `${rule.name} [${rule.scope}]`;
        chip.addEventListener('click', () => {
          selectedRuleId = rule.id;
          renderRuleChips();
          renderEditorPanel();
          syncPreviews();
        });
        ruleChipsWrap.appendChild(chip);
      }
    };

    const makeChk = (lbl: string, val: boolean, onChange: (b: boolean) => void) => {
      const l = document.createElement('label');
      l.className = 'ent-check-row';
      const c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = val;
      c.addEventListener('change', () => {
        onChange(c.checked);
        syncPreviews();
      });
      l.append(c, document.createTextNode(lbl));
      return l;
    };

    const renderEditorPanel = () => {
      leftEditorCard.replaceChildren();
      const prof = getActiveProfile();
      const isRule = selectedRuleId !== 'global';
      const ruleObj = isRule ? (prof as SiteContextMenuRule) : null;

      if (subTab === 'scope') {
        const title = document.createElement('h4');
        title.className = 'ent-card-title';
        title.textContent = isRule ? `Scoped Rule: ${ruleObj!.name}` : 'Global Behavior & Content Protection';
        leftEditorCard.appendChild(title);

        if (ruleObj) {
          const rGrid = document.createElement('div');
          rGrid.className = 'ent-form-grid';

          const nameIn = document.createElement('input');
          nameIn.type = 'text';
          nameIn.className = 'prop-input';
          nameIn.value = ruleObj.name;
          nameIn.addEventListener('input', () => {
            ruleObj.name = nameIn.value;
            renderRuleChips();
            syncPreviews();
          });

          const scopeSel = document.createElement('select');
          scopeSel.className = 'prop-select';
          for (const s of [
            { v: 'page', l: 'Specific Page' },
            { v: 'page-group', l: 'Selected Page Group' },
            { v: 'section', l: 'CSS Section / Element Selector' },
            { v: 'global', l: 'Global Override (by Auth)' },
          ] as const) {
            const o = document.createElement('option');
            o.value = s.v;
            o.textContent = s.l;
            o.selected = ruleObj.scope === s.v;
            scopeSel.appendChild(o);
          }

          const authSel = document.createElement('select');
          authSel.className = 'prop-select';
          for (const a of [
            { v: 'all', l: 'All Visitors' },
            { v: 'authenticated', l: 'Signed-In Users Only' },
            { v: 'guest', l: 'Guests Only' },
            { v: 'admin', l: 'Admins Only' },
          ] as const) {
            const o = document.createElement('option');
            o.value = a.v;
            o.textContent = a.l;
            o.selected = ruleObj.authTarget === a.v;
            authSel.appendChild(o);
          }
          authSel.addEventListener('change', () => {
            ruleObj.authTarget = authSel.value as SiteContextMenuRule['authTarget'];
            syncPreviews();
          });

          rGrid.append(
            makeField('Rule Name', nameIn),
            makeField('Target Scope', scopeSel),
            makeField('Auth Audience', authSel)
          );
          leftEditorCard.appendChild(rGrid);

          const scopeExtras = document.createElement('div');
          const renderScopeExtras = () => {
            scopeExtras.replaceChildren();
            if (ruleObj.scope === 'page' || ruleObj.scope === 'page-group') {
              const pWrap = document.createElement('div');
              pWrap.className = 'ent-chip-grid';
              for (const pg of project.pages) {
                const selectedSet = new Set(ruleObj.pageIds ?? []);
                pWrap.appendChild(
                  makeChk(`${pg.name} (${pg.filename})`, selectedSet.has(pg.id), (checked) => {
                    const next = new Set(ruleObj.pageIds ?? []);
                    if (checked) next.add(pg.id);
                    else next.delete(pg.id);
                    ruleObj.pageIds = Array.from(next);
                  })
                );
              }
              scopeExtras.appendChild(makeField('Target Pages', pWrap));
            } else if (ruleObj.scope === 'section') {
              const secIn = document.createElement('input');
              secIn.type = 'text';
              secIn.className = 'prop-input';
              secIn.value = ruleObj.sectionSelector || '';
              secIn.placeholder = 'e.g. .pricing-grid, #gallery img, [data-kaalon-id]';
              secIn.addEventListener('input', () => {
                ruleObj.sectionSelector = secIn.value;
                syncPreviews();
              });
              scopeExtras.appendChild(makeField('Section CSS Selector', secIn));
            }
          };
          scopeSel.addEventListener('change', () => {
            ruleObj.scope = scopeSel.value as SiteContextMenuRule['scope'];
            renderRuleChips();
            renderScopeExtras();
            syncPreviews();
          });
          renderScopeExtras();
          leftEditorCard.appendChild(scopeExtras);

          const ruleRow = document.createElement('div');
          ruleRow.className = 'ent-row-between';
          const enChk = makeChk('Rule enabled', ruleObj.enabled, (b) => {
            ruleObj.enabled = b;
          });
          const delRuleBtn = document.createElement('button');
          delRuleBtn.type = 'button';
          delRuleBtn.className = 'tb-btn danger';
          delRuleBtn.textContent = 'Delete This Rule';
          delRuleBtn.addEventListener('click', () => {
            draft.rules = (draft.rules ?? []).filter((r) => r.id !== ruleObj.id);
            selectedRuleId = 'global';
            renderRuleChips();
            renderEditorPanel();
            syncPreviews();
          });
          ruleRow.append(enChk, delRuleBtn);
          leftEditorCard.appendChild(ruleRow);
        }

        const modeGrid = document.createElement('div');
        modeGrid.className = 'ent-form-grid';
        const modeSel = document.createElement('select');
        modeSel.className = 'prop-select';
        for (const optDef of [
          { v: 'browser-default', l: 'Browser Default Right-Click' },
          { v: 'custom', l: 'Custom Visitor Right-Click Menu' },
          { v: 'disabled', l: 'Disable Right-Click Completely' },
        ] as const) {
          const o = document.createElement('option');
          o.value = optDef.v;
          o.textContent = optDef.l;
          o.selected = prof.mode === optDef.v;
          modeSel.appendChild(o);
        }
        modeSel.addEventListener('change', () => {
          prof.mode = modeSel.value as SiteContextMenuConfig['mode'];
          syncPreviews();
        });

        const noticeIn = document.createElement('input');
        noticeIn.type = 'text';
        noticeIn.className = 'prop-input';
        noticeIn.value = prof.customNotice || '';
        noticeIn.placeholder = 'Optional toast notice when blocked';
        noticeIn.addEventListener('input', () => {
          prof.customNotice = noticeIn.value;
          syncPreviews();
        });
        modeGrid.append(makeField('Menu Behavior', modeSel), makeField('Notice Message', noticeIn));

        const guardsWrap = document.createElement('div');
        guardsWrap.className = 'ent-form-grid';
        guardsWrap.append(
          makeChk('Protect images & video downloads only', Boolean(prof.restrictImagesOnly), (b) => {
            prof.restrictImagesOnly = b;
          }),
          makeChk('Block Copy / Cut / Paste shortcuts', Boolean(prof.blockCopyPaste), (b) => {
            prof.blockCopyPaste = b;
          }),
          makeChk('Disable text selection across body', Boolean(prof.blockTextSelection), (b) => {
            prof.blockTextSelection = b;
          }),
          makeChk('Block DevTools shortcuts (F12 / Ctrl+Shift+I)', Boolean(prof.blockDevToolsShortcuts), (b) => {
            prof.blockDevToolsShortcuts = b;
          })
        );
        leftEditorCard.append(modeGrid, guardsWrap);
      } else if (subTab === 'items') {
        const itemsHead = document.createElement('div');
        itemsHead.className = 'ent-row-between';
        const itemsTitle = document.createElement('h4');
        itemsTitle.className = 'ent-card-title';
        itemsTitle.textContent = 'Menu Items & Logic / Webhook Connectors';
        const addBtns = document.createElement('div');
        addBtns.className = 'topbar-group';
        const addItemBtn = document.createElement('button');
        addItemBtn.type = 'button';
        addItemBtn.className = 'tb-btn';
        addItemBtn.textContent = '+ Action Item';
        const addSepBtn = document.createElement('button');
        addSepBtn.type = 'button';
        addSepBtn.className = 'tb-btn';
        addSepBtn.textContent = '+ Separator';
        addBtns.append(addItemBtn, addSepBtn);
        itemsHead.append(itemsTitle, addBtns);
        leftEditorCard.appendChild(itemsHead);

        const itemsList = document.createElement('div');
        itemsList.className = 'ent-list-grid';
        leftEditorCard.appendChild(itemsList);

        const renderItemsList = () => {
          itemsList.replaceChildren();
          prof.items.forEach((it, idx) => {
            const box = document.createElement('div');
            box.className = 'ent-card';
            box.style.padding = '12px';

            const rowTop = document.createElement('div');
            rowTop.className = 'ent-form-grid';

            const lblIn = document.createElement('input');
            lblIn.type = 'text';
            lblIn.className = 'prop-input';
            lblIn.value = it.label;
            lblIn.disabled = it.action === 'separator';
            lblIn.addEventListener('input', () => {
              it.label = lblIn.value;
              syncPreviews();
            });

            const actSel = document.createElement('select');
            actSel.className = 'prop-select';
            for (const a of ACTIONS) {
              const o = document.createElement('option');
              o.value = a.v;
              o.textContent = a.l;
              o.selected = it.action === a.v;
              actSel.appendChild(o);
            }
            actSel.addEventListener('change', () => {
              it.action = actSel.value as SiteContextMenuAction;
              renderItemsList();
              syncPreviews();
            });

            const kbdIn = document.createElement('input');
            kbdIn.type = 'text';
            kbdIn.className = 'prop-input';
            kbdIn.value = it.shortcutHint || '';
            kbdIn.placeholder = 'Ctrl+K';
            kbdIn.disabled = it.action === 'separator';
            kbdIn.addEventListener('input', () => {
              it.shortcutHint = kbdIn.value;
              syncPreviews();
            });

            rowTop.append(
              makeField('Label', lblIn),
              makeField('Action / Connector', actSel),
              makeField('Shortcut Hint', kbdIn)
            );
            box.appendChild(rowTop);

            if (it.action !== 'separator') {
              const rowBot = document.createElement('div');
              rowBot.className = 'ent-form-grid';

              if (it.action === 'trigger-logic') {
                const logicSel = document.createElement('select');
                logicSel.className = 'prop-select';
                const emptyOpt = document.createElement('option');
                emptyOpt.value = '';
                emptyOpt.textContent = 'Select Logic Flow...';
                logicSel.appendChild(emptyOpt);
                for (const st of project.logicStacks ?? []) {
                  const o = document.createElement('option');
                  o.value = st.id;
                  o.textContent = st.name;
                  o.selected = (it.logicStackId || it.value) === st.id;
                  logicSel.appendChild(o);
                }
                logicSel.addEventListener('change', () => {
                  it.logicStackId = logicSel.value;
                  it.value = logicSel.value;
                  syncPreviews();
                });
                rowBot.appendChild(makeField('Connected Logic Flow', logicSel));
              } else {
                const valIn = document.createElement('input');
                valIn.type = 'text';
                valIn.className = 'prop-input';
                valIn.value = it.action === 'webhook' ? (it.webhookUrl || it.value || '') : (it.value || '');
                valIn.placeholder =
                  it.action === 'webhook'
                    ? 'https://api.example.com/hook'
                    : it.action === 'open-modal'
                      ? 'data-kaalon-modal key or CSS selector'
                      : it.action === 'auth-action'
                        ? '/login.html or logout'
                        : it.action === 'custom-js'
                          ? 'Handler key in window.__kaalonContextHandlers'
                          : 'Target URL / Email / Event value';
                valIn.addEventListener('input', () => {
                  if (it.action === 'webhook') it.webhookUrl = valIn.value;
                  else it.value = valIn.value;
                  syncPreviews();
                });
                rowBot.appendChild(makeField('Target / Payload', valIn));
              }

              const subIn = document.createElement('input');
              subIn.type = 'text';
              subIn.className = 'prop-input';
              subIn.value = it.sublabel || '';
              subIn.placeholder = 'Optional subtitle description';
              subIn.addEventListener('input', () => {
                it.sublabel = subIn.value;
                syncPreviews();
              });
              rowBot.appendChild(makeField('Subtitle', subIn));
              box.appendChild(rowBot);
            }

            const rowActs = document.createElement('div');
            rowActs.className = 'topbar-group';
            rowActs.style.justifyContent = 'flex-end';
            const upB = document.createElement('button');
            upB.type = 'button';
            upB.className = 'tb-btn';
            upB.textContent = 'Move Up';
            upB.disabled = idx === 0;
            upB.addEventListener('click', () => {
              const [moved] = prof.items.splice(idx, 1);
              prof.items.splice(idx - 1, 0, moved);
              renderItemsList();
              syncPreviews();
            });
            const rmBtn = document.createElement('button');
            rmBtn.type = 'button';
            rmBtn.className = 'tb-btn danger';
            rmBtn.textContent = 'Remove';
            rmBtn.addEventListener('click', () => {
              prof.items.splice(idx, 1);
              renderItemsList();
              syncPreviews();
            });
            rowActs.append(upB, rmBtn);
            box.appendChild(rowActs);
            itemsList.appendChild(box);
          });
        };

        addItemBtn.addEventListener('click', () => {
          prof.items.push({
            id: `ctx-${Date.now()}`,
            label: 'New Action',
            action: 'copy-selection',
            shortcutHint: '',
          });
          renderItemsList();
          syncPreviews();
        });
        addSepBtn.addEventListener('click', () => {
          prof.items.push({ id: `ctx-sep-${Date.now()}`, label: '---', action: 'separator' });
          renderItemsList();
          syncPreviews();
        });
        renderItemsList();
      } else if (subTab === 'theme') {
        const title = document.createElement('h4');
        title.className = 'ent-card-title';
        title.textContent = 'Surface Preset & Color Tokens';

        const themeSel = document.createElement('select');
        themeSel.className = 'prop-select';
        for (const th of [
          { v: 'auto', l: 'Auto (Follow System Theme)' },
          { v: 'dark', l: 'Void Dark Surface' },
          { v: 'light', l: 'Cool Light Surface' },
          { v: 'glass', l: 'Smoked Translucent Glass' },
          { v: 'custom', l: 'Custom Design Tokens' },
        ] as const) {
          const o = document.createElement('option');
          o.value = th.v;
          o.textContent = th.l;
          o.selected = prof.theme === th.v;
          themeSel.appendChild(o);
        }

        if (!prof.customStyle) {
          prof.customStyle = structuredClone(draft.customStyle!);
        }
        const cs = prof.customStyle;
        const customBox = document.createElement('div');
        customBox.className = 'pal-color-pick-grid';
        customBox.hidden = prof.theme !== 'custom';
        const makeStyleColor = (lbl: string, val: string, onSet: (hex: string) => void) => {
          const wrap = document.createElement('label');
          wrap.className = 'pal-color-pick-item';
          wrap.appendChild(document.createTextNode(lbl));
          const c = document.createElement('input');
          c.type = 'color';
          c.className = 'prop-color-swatch';
          c.value = val;
          c.addEventListener('input', () => {
            onSet(c.value);
            syncPreviews();
          });
          wrap.appendChild(c);
          return wrap;
        };
        customBox.append(
          makeStyleColor('Background', cs.bgColor, (v) => { cs.bgColor = v; }),
          makeStyleColor('Text Ink', cs.textColor, (v) => { cs.textColor = v; }),
          makeStyleColor('Border', cs.borderColor, (v) => { cs.borderColor = v; }),
          makeStyleColor('Hover Accent', cs.accentColor, (v) => { cs.accentColor = v; })
        );

        const metricsRow = document.createElement('div');
        metricsRow.className = 'ent-form-grid';
        const radIn = document.createElement('input');
        radIn.type = 'number';
        radIn.className = 'prop-input';
        radIn.min = '0';
        radIn.max = '24';
        radIn.value = String(cs.radiusPx);
        radIn.addEventListener('input', () => {
          cs.radiusPx = Math.max(0, Math.min(24, Number(radIn.value) || 0));
          syncPreviews();
        });
        const blurIn = document.createElement('input');
        blurIn.type = 'number';
        blurIn.className = 'prop-input';
        blurIn.min = '0';
        blurIn.max = '32';
        blurIn.value = String(cs.blurPx);
        blurIn.addEventListener('input', () => {
          cs.blurPx = Math.max(0, Math.min(32, Number(blurIn.value) || 0));
          syncPreviews();
        });
        metricsRow.append(makeField('Corner Radius (px)', radIn), makeField('Backdrop Blur (px)', blurIn));
        metricsRow.hidden = prof.theme !== 'custom';

        themeSel.addEventListener('change', () => {
          prof.theme = themeSel.value as SiteContextMenuConfig['theme'];
          customBox.hidden = prof.theme !== 'custom';
          metricsRow.hidden = prof.theme !== 'custom';
          syncPreviews();
        });

        leftEditorCard.append(title, makeField('Surface Preset', themeSel), customBox, metricsRow);
      } else {
        const title = document.createElement('h4');
        title.className = 'ent-card-title';
        title.textContent = 'Custom Context Menu CSS & Handler Hook';

        const cssArea = document.createElement('textarea');
        cssArea.className = 'ent-code-editor';
        cssArea.value = prof.customCss || '';
        cssArea.placeholder = '.kaalon-visitor-context-menu { border-width: 1px; }';
        cssArea.addEventListener('input', () => {
          prof.customCss = cssArea.value;
          syncPreviews();
        });

        const jsArea = document.createElement('textarea');
        jsArea.className = 'ent-code-editor';
        jsArea.value = prof.customJs || '';
        jsArea.placeholder = '// Define handlers for Custom JS items in window.__kaalonContextHandlers';
        jsArea.addEventListener('input', () => {
          prof.customJs = jsArea.value;
          syncPreviews();
        });

        leftEditorCard.append(
          title,
          makeField('Custom Stylesheet Rules (Scoped to Visitor Context Menu)', cssArea),
          makeField('Custom Action Hook Notes / Script Metadata', jsArea)
        );
      }
    };

    addRuleBtn.addEventListener('click', () => {
      const nextId = `ctx-rule-${Date.now()}`;
      draft.rules = [
        ...(draft.rules ?? []),
        {
          id: nextId,
          name: `Rule ${(draft.rules?.length ?? 0) + 1}`,
          enabled: true,
          scope: 'page',
          pageIds: [project.pages[0]?.id].filter(Boolean) as string[],
          authTarget: 'all',
          mode: 'custom',
          theme: draft.theme,
          items: structuredClone(DEFAULT_SITE_CONTEXT_MENU.items),
        },
      ];
      selectedRuleId = nextId;
      subTab = 'scope';
      renderRuleChips();
      renderSubTabs();
      renderEditorPanel();
      syncPreviews();
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save All Right-Click Profiles';
    saveBtn.addEventListener('click', () => {
      store.setSiteContextMenu(draft);
      onNotify('Saved visitor right-click profiles and connectors');
    });

    renderRuleChips();
    renderSubTabs();
    renderEditorPanel();
    syncPreviews();

    leftCol.append(subTabsBar, leftEditorCard, saveBtn);
    layoutGrid.append(leftCol, rightCol);
    body.append(ruleBar, layoutGrid);
  }

  function renderArchiveProtectionTab(): void {
    const project = store.getState().project;
    const draft: KaalonProtectionConfig = structuredClone(
      project.protection ?? DEFAULT_PROTECTION_CONFIG
    );
    if (!Array.isArray(draft.thirdPartyNotices)) draft.thirdPartyNotices = [];

    const layoutGrid = document.createElement('div');
    layoutGrid.className = 'ent-two-col';
    const leftCol = document.createElement('div');
    leftCol.style.display = 'flex';
    leftCol.style.flexDirection = 'column';
    leftCol.style.gap = '14px';
    const rightCol = document.createElement('div');
    rightCol.style.display = 'flex';
    rightCol.style.flexDirection = 'column';
    rightCol.style.gap = '14px';

    const previewPre = document.createElement('pre');
    previewPre.className = 'ent-code-preview';
    const syncOutputsPreview = () => {
      const simProject = { ...project, protection: draft };
      previewPre.textContent = [
        '# robots.txt (AI & Crawler Directives)',
        compileRobotsTxt(simProject).trim(),
        '',
        '# .well-known/tdmrep.json',
        compileTdmRepJson(simProject).trim(),
        '',
        '# THIRD_PARTY_NOTICES.txt',
        compileThirdPartyNoticesTxt(simProject).trim(),
      ].join('\n');
    };

    const makeProtChk = (lbl: string, checked: boolean, onChange: (v: boolean) => void) => {
      const l = document.createElement('label');
      l.className = 'ent-check-row';
      const c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = checked;
      c.addEventListener('change', () => {
        onChange(c.checked);
        syncOutputsPreview();
      });
      l.append(c, document.createTextNode(lbl));
      return l;
    };

    // Card 1: Copyright & Commercial Rights
    const ipCard = document.createElement('div');
    ipCard.className = 'ent-card';
    const ipTitle = document.createElement('h4');
    ipTitle.className = 'ent-card-title';
    ipTitle.textContent = 'Copyright, Licensing & Commercial Rights (.kaalon)';
    const ipGrid = document.createElement('div');
    ipGrid.className = 'ent-form-grid';

    const holderIn = document.createElement('input');
    holderIn.type = 'text';
    holderIn.className = 'prop-input';
    holderIn.value = draft.copyrightHolder;
    holderIn.placeholder = 'Owner / Studio / Legal Entity';
    holderIn.addEventListener('input', () => {
      draft.copyrightHolder = holderIn.value;
      syncOutputsPreview();
    });

    const yearIn = document.createElement('input');
    yearIn.type = 'text';
    yearIn.className = 'prop-input';
    yearIn.value = draft.copyrightYear;
    yearIn.placeholder = '2026';
    yearIn.addEventListener('input', () => {
      draft.copyrightYear = yearIn.value;
      syncOutputsPreview();
    });

    const licSel = document.createElement('select');
    licSel.className = 'prop-select';
    for (const l of [
      'All Rights Reserved',
      'Commercial Single-Site',
      'Commercial Multi-Site',
      'Proprietary',
      'MIT',
      'Apache-2.0',
      'Custom',
    ] as KaalonLicenseType[]) {
      const o = document.createElement('option');
      o.value = l;
      o.textContent = l;
      o.selected = draft.licenseType === l;
      licSel.appendChild(o);
    }

    const customLicIn = document.createElement('input');
    customLicIn.type = 'text';
    customLicIn.className = 'prop-input';
    customLicIn.value = draft.customLicenseName || '';
    customLicIn.placeholder = 'Custom License Name / URL';
    customLicIn.addEventListener('input', () => {
      draft.customLicenseName = customLicIn.value;
      syncOutputsPreview();
    });

    licSel.addEventListener('change', () => {
      draft.licenseType = licSel.value as KaalonLicenseType;
      syncOutputsPreview();
    });

    const wmIn = document.createElement('input');
    wmIn.type = 'text';
    wmIn.className = 'prop-input';
    wmIn.value = draft.watermarkId || '';
    wmIn.placeholder = 'Auto-generated watermark ID on export';
    wmIn.addEventListener('input', () => {
      draft.watermarkId = wmIn.value;
    });

    ipGrid.append(
      makeField('Copyright Holder', holderIn),
      makeField('Year', yearIn),
      makeField('License Model', licSel),
      makeField('Custom License Label', customLicIn),
      makeField('Archive Watermark ID', wmIn)
    );

    const ipChecks = document.createElement('div');
    ipChecks.className = 'ent-form-grid';
    ipChecks.append(
      makeProtChk('Allow commercial client use', draft.allowCommercialUse, (v) => { draft.allowCommercialUse = v; }),
      makeProtChk('Allow redistribution', draft.allowRedistribution, (v) => { draft.allowRedistribution = v; }),
      makeProtChk('Allow resale / template marketplace', draft.allowResale, (v) => { draft.allowResale = v; }),
      makeProtChk('Require copyright attribution', draft.requireAttribution, (v) => { draft.requireAttribution = v; })
    );
    ipCard.append(ipTitle, ipGrid, ipChecks);

    // Card 2: AI Training, Scraping & Security Locks
    const aiCard = document.createElement('div');
    aiCard.className = 'ent-card';
    const aiTitle = document.createElement('h4');
    aiTitle.className = 'ent-card-title';
    aiTitle.textContent = `AI Training Opt-Out & Security Locks (${AI_CRAWLER_AGENTS.length} AI Bots)`;

    const secGrid = document.createElement('div');
    secGrid.className = 'ent-form-grid';
    const domLockIn = document.createElement('input');
    domLockIn.type = 'text';
    domLockIn.className = 'prop-input';
    domLockIn.value = draft.domainLock || '';
    domLockIn.placeholder = 'Optional allowed domain (e.g. acme.com)';
    domLockIn.addEventListener('input', () => {
      draft.domainLock = domLockIn.value;
      syncOutputsPreview();
    });
    const expIn = document.createElement('input');
    expIn.type = 'date';
    expIn.className = 'prop-input';
    expIn.value = draft.expiresAt || '';
    expIn.addEventListener('input', () => {
      draft.expiresAt = expIn.value;
    });
    secGrid.append(makeField('Licensed Domain Lock', domLockIn), makeField('Archive / License Expiry Date', expIn));

    const aiChecks = document.createElement('div');
    aiChecks.className = 'ent-form-grid';
    aiChecks.append(
      makeProtChk('Emit noai, noimageai meta tags', Boolean(draft.blockAiTraining), (v) => { draft.blockAiTraining = v; }),
      makeProtChk('Block AI crawlers in robots.txt', Boolean(draft.blockAiCrawlers), (v) => { draft.blockAiCrawlers = v; }),
      makeProtChk('Generate W3C .well-known/tdmrep.json', Boolean(draft.emitTdmRep), (v) => { draft.emitTdmRep = v; }),
      makeProtChk('Seal SHA-256 integrity hash in .kaalon', draft.enforceIntegrityHash !== false, (v) => { draft.enforceIntegrityHash = v; }),
      makeProtChk('Mark exported .kaalon read-only', Boolean(draft.readOnlyLock), (v) => { draft.readOnlyLock = v; }),
      makeProtChk('Include license meta header in HTML', Boolean(draft.antiScrapeMeta), (v) => { draft.antiScrapeMeta = v; })
    );
    aiCard.append(aiTitle, secGrid, aiChecks);

    // Card 3: Third-Party Component & Package Notices
    const tpCard = document.createElement('div');
    tpCard.className = 'ent-card';
    const tpHead = document.createElement('div');
    tpHead.className = 'ent-row-between';
    const tpTitle = document.createElement('h4');
    tpTitle.className = 'ent-card-title';
    tpTitle.textContent = 'Third-Party Notices & Open-Source Attributions';
    const addTpBtn = document.createElement('button');
    addTpBtn.type = 'button';
    addTpBtn.className = 'tb-btn';
    addTpBtn.textContent = '+ Add 3rd-Party Notice';
    tpHead.append(tpTitle, addTpBtn);

    const tpList = document.createElement('div');
    tpList.className = 'ent-list-grid';
    const renderTpList = () => {
      tpList.replaceChildren();
      for (const [idx, item] of (draft.thirdPartyNotices ?? []).entries()) {
        const row = document.createElement('div');
        row.className = 'ent-form-grid';

        const nIn = document.createElement('input');
        nIn.type = 'text';
        nIn.className = 'prop-input';
        nIn.value = item.name;
        nIn.placeholder = 'Library / Font / Asset';
        nIn.addEventListener('input', () => {
          item.name = nIn.value;
          syncOutputsPreview();
        });

        const lIn = document.createElement('input');
        lIn.type = 'text';
        lIn.className = 'prop-input';
        lIn.value = item.license;
        lIn.placeholder = 'MIT / SIL OFL / Apache-2.0';
        lIn.addEventListener('input', () => {
          item.license = lIn.value;
          syncOutputsPreview();
        });

        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'tb-btn danger';
        rmBtn.textContent = 'Remove';
        rmBtn.addEventListener('click', () => {
          draft.thirdPartyNotices?.splice(idx, 1);
          renderTpList();
          syncOutputsPreview();
        });
        row.append(makeField('Component', nIn), makeField('License', lIn), rmBtn);
        tpList.appendChild(row);
      }
    };
    addTpBtn.addEventListener('click', () => {
      draft.thirdPartyNotices?.push({
        id: `tp-${Date.now()}`,
        name: 'Package / Asset Name',
        license: 'MIT',
      });
      renderTpList();
      syncOutputsPreview();
    });
    renderTpList();
    tpCard.append(tpHead, tpList);

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save .kaalon & IP Protection';
    saveBtn.addEventListener('click', () => {
      store.setProtectionConfig(draft);
      onNotify('Saved copyright, commercial, AI, and .kaalon protection settings');
    });

    leftCol.append(ipCard, aiCard, tpCard, saveBtn);

    const outCard = document.createElement('div');
    outCard.className = 'ent-card';
    const outTitle = document.createElement('h4');
    outTitle.className = 'ent-card-title';
    outTitle.textContent = 'Compiled Protection Manifests';
    outCard.append(outTitle, previewPre);
    rightCol.appendChild(outCard);

    syncOutputsPreview();
    layoutGrid.append(leftCol, rightCol);
    body.appendChild(layoutGrid);
  }

  let crmSelectedFileKey = 'db/migrations/001_tenant_core.sql';

  function renderCrmInfraTab(): void {
    const project = store.getState().project;
    const draft: CrmInfraConfig = structuredClone(project.crmInfra ?? defaultCrmInfraConfig());

    const topCard = document.createElement('div');
    topCard.className = 'ent-card';
    const topHead = document.createElement('div');
    topHead.className = 'ent-row-between';
    const topTitle = document.createElement('h4');
    topTitle.className = 'ent-card-title';
    topTitle.textContent = 'Enterprise Multi-Tenant CRM Services';

    const enableLbl = document.createElement('label');
    enableLbl.className = 'ent-check-row';
    const enableChk = document.createElement('input');
    enableChk.type = 'checkbox';
    enableChk.checked = draft.enabled;
    enableChk.addEventListener('change', () => {
      draft.enabled = enableChk.checked;
      refreshPreview();
    });
    enableLbl.append(enableChk, document.createTextNode('Bundle CRM backend & migrations on export'));
    topHead.append(topTitle, enableLbl);

    const dbGrid = document.createElement('div');
    dbGrid.className = 'ent-form-grid';

    const dbSel = document.createElement('select');
    dbSel.className = 'prop-select';
    dbSel.ariaLabel = 'CRM Database Engine';
    for (const opt of [
      { v: 'postgresql', t: 'PostgreSQL 16 (Strict Row-Level Security)' },
      { v: 'mysql', t: 'MySQL 8.4 (Tenant Composite Keys & Views)' },
    ]) {
      const o = document.createElement('option');
      o.value = opt.v;
      o.textContent = opt.t;
      if (draft.database === opt.v) o.selected = true;
      dbSel.appendChild(o);
    }
    dbSel.addEventListener('change', () => {
      draft.database = dbSel.value as CrmInfraConfig['database'];
      refreshPreview();
    });

    const headerInp = document.createElement('input');
    headerInp.type = 'text';
    headerInp.className = 'prop-input';
    headerInp.value = draft.tenantHeader;
    headerInp.placeholder = 'X-Tenant-Id';
    headerInp.addEventListener('input', () => {
      draft.tenantHeader = headerInp.value;
      refreshPreview();
    });

    const modeSel = document.createElement('select');
    modeSel.className = 'prop-select';
    modeSel.ariaLabel = 'Multi-tenant isolation strategy';
    for (const opt of [
      { v: 'strict-rls', t: 'Strict Row-Level Security (Shared DB)' },
      { v: 'schema-per-tenant', t: 'Schema / Logical Partition per Tenant' },
    ]) {
      const o = document.createElement('option');
      o.value = opt.v;
      o.textContent = opt.t;
      if (draft.multiTenantMode === opt.v) o.selected = true;
      modeSel.appendChild(o);
    }
    modeSel.addEventListener('change', () => {
      draft.multiTenantMode = modeSel.value as CrmInfraConfig['multiTenantMode'];
      refreshPreview();
    });

    dbGrid.append(
      makeField('Database Engine', dbSel),
      makeField('Isolation Mode', modeSel),
      makeField('Tenant Header Name', headerInp)
    );
    topCard.append(topHead, dbGrid);

    const authCard = document.createElement('div');
    authCard.className = 'ent-card';
    const authTitle = document.createElement('h4');
    authTitle.className = 'ent-card-title';
    authTitle.textContent = 'SAML 2.0 SSO & SCIM 2.0 Provisioning';
    const authGrid = document.createElement('div');
    authGrid.className = 'ent-form-grid';

    const samlLbl = document.createElement('label');
    samlLbl.className = 'ent-check-row';
    const samlChk = document.createElement('input');
    samlChk.type = 'checkbox';
    samlChk.checked = draft.samlEnabled;
    samlChk.addEventListener('change', () => {
      draft.samlEnabled = samlChk.checked;
      refreshPreview();
    });
    samlLbl.append(samlChk, document.createTextNode('Enable SAML 2.0 ACS'));

    const scimLbl = document.createElement('label');
    scimLbl.className = 'ent-check-row';
    const scimChk = document.createElement('input');
    scimChk.type = 'checkbox';
    scimChk.checked = draft.scimEnabled;
    scimChk.addEventListener('change', () => {
      draft.scimEnabled = scimChk.checked;
      refreshPreview();
    });
    scimLbl.append(scimChk, document.createTextNode('Enable SCIM 2.0 Users & Groups Sync'));

    const entIdInp = document.createElement('input');
    entIdInp.type = 'url';
    entIdInp.className = 'prop-input';
    entIdInp.value = draft.samlEntityId;
    entIdInp.addEventListener('input', () => {
      draft.samlEntityId = entIdInp.value;
      refreshPreview();
    });

    const acsInp = document.createElement('input');
    acsInp.type = 'url';
    acsInp.className = 'prop-input';
    acsInp.value = draft.samlAcsUrl;
    acsInp.addEventListener('input', () => {
      draft.samlAcsUrl = acsInp.value;
      refreshPreview();
    });

    const scimInp = document.createElement('input');
    scimInp.type = 'text';
    scimInp.className = 'prop-input';
    scimInp.value = draft.scimEndpointPath;
    scimInp.addEventListener('input', () => {
      draft.scimEndpointPath = scimInp.value;
      refreshPreview();
    });

    authGrid.append(
      samlLbl,
      scimLbl,
      makeField('SAML Entity ID', entIdInp),
      makeField('SAML ACS Callback URL', acsInp),
      makeField('SCIM Base Path', scimInp)
    );
    authCard.append(authTitle, authGrid);

    const opsCard = document.createElement('div');
    opsCard.className = 'ent-card';
    const opsTitle = document.createElement('h4');
    opsTitle.className = 'ent-card-title';
    opsTitle.textContent = 'SLA Escalation Worker & Bulk Transactional Mail';
    const opsGrid = document.createElement('div');
    opsGrid.className = 'ent-form-grid';

    const cronInp = document.createElement('input');
    cronInp.type = 'text';
    cronInp.className = 'prop-input';
    cronInp.value = draft.slaCronExpr;
    cronInp.addEventListener('input', () => {
      draft.slaCronExpr = cronInp.value;
      refreshPreview();
    });

    const p1Inp = document.createElement('input');
    p1Inp.type = 'number';
    p1Inp.className = 'prop-input';
    p1Inp.min = '1';
    p1Inp.value = String(draft.slaEscalationMinutesP1);
    p1Inp.addEventListener('input', () => {
      draft.slaEscalationMinutesP1 = Math.max(1, Number(p1Inp.value) || 15);
      refreshPreview();
    });

    const mailProvSel = document.createElement('select');
    mailProvSel.className = 'prop-select';
    mailProvSel.ariaLabel = 'Mail Transport Provider';
    for (const p of ['smtp', 'cloudflare-email', 'ses', 'postmark'] as const) {
      const o = document.createElement('option');
      o.value = p;
      o.textContent = p;
      if (draft.mailProvider === p) o.selected = true;
      mailProvSel.appendChild(o);
    }
    mailProvSel.addEventListener('change', () => {
      draft.mailProvider = mailProvSel.value as CrmInfraConfig['mailProvider'];
      refreshPreview();
    });

    const mailRateInp = document.createElement('input');
    mailRateInp.type = 'number';
    mailRateInp.className = 'prop-input';
    mailRateInp.min = '10';
    mailRateInp.value = String(draft.mailRatePerMinute);
    mailRateInp.addEventListener('input', () => {
      draft.mailRatePerMinute = Math.max(10, Number(mailRateInp.value) || 1200);
      refreshPreview();
    });

    const mailFromInp = document.createElement('input');
    mailFromInp.type = 'email';
    mailFromInp.className = 'prop-input';
    mailFromInp.value = draft.mailFromAddress;
    mailFromInp.addEventListener('input', () => {
      draft.mailFromAddress = mailFromInp.value;
      refreshPreview();
    });

    opsGrid.append(
      makeField('SLA Cron Schedule', cronInp),
      makeField('P1 Escalation (min)', p1Inp),
      makeField('Mail Provider', mailProvSel),
      makeField('Mail Rate Limit (/min)', mailRateInp),
      makeField('From Sender Address', mailFromInp)
    );
    opsCard.append(opsTitle, opsGrid);

    const objCard = document.createElement('div');
    objCard.className = 'ent-card';
    const objHead = document.createElement('div');
    objHead.className = 'ent-row-between';
    const objTitle = document.createElement('h4');
    objTitle.className = 'ent-card-title';
    objTitle.textContent = 'Custom Objects & Schema Migrations';
    const objAddForm = document.createElement('div');
    objAddForm.className = 'ent-inline-form';
    const newObjName = document.createElement('input');
    newObjName.type = 'text';
    newObjName.className = 'prop-input';
    newObjName.placeholder = 'New object name (e.g. Subscription)';
    const newObjBtn = document.createElement('button');
    newObjBtn.type = 'button';
    newObjBtn.className = 'tb-btn';
    newObjBtn.textContent = '+ Add Object';
    objAddForm.append(newObjName, newObjBtn);
    objHead.append(objTitle, objAddForm);

    const objList = document.createElement('div');
    objList.className = 'ent-list-grid';

    const renderObjectsList = () => {
      objList.replaceChildren();
      for (const obj of draft.customObjects) {
        const row = document.createElement('div');
        row.className = 'ent-card';
        const rHead = document.createElement('div');
        rHead.className = 'ent-row-between';
        const lbl = document.createElement('strong');
        lbl.textContent = `${obj.name} (${sanitizeSqlIdent(obj.tableName)})`;
        const delObj = document.createElement('button');
        delObj.type = 'button';
        delObj.className = 'tb-btn';
        delObj.textContent = 'Remove';
        delObj.addEventListener('click', () => {
          draft.customObjects = draft.customObjects.filter((x) => x.id !== obj.id);
          renderObjectsList();
          refreshPreview();
        });
        rHead.append(lbl, delObj);

        const fieldsWrap = document.createElement('div');
        fieldsWrap.className = 'ent-toolbar-row';
        for (const f of obj.fields) {
          const pill = document.createElement('span');
          pill.className = 'vp-badge';
          pill.textContent = `${sanitizeSqlIdent(f.name)}: ${f.type}${f.required ? ' *' : ''}`;
          fieldsWrap.appendChild(pill);
        }

        const addFieldForm = document.createElement('div');
        addFieldForm.className = 'ent-inline-form';
        const fName = document.createElement('input');
        fName.type = 'text';
        fName.className = 'prop-input';
        fName.placeholder = 'field_name';
        const fTypeSel = document.createElement('select');
        fTypeSel.className = 'prop-select';
        fTypeSel.ariaLabel = 'Custom field SQL type';
        for (const t of ['text', 'integer', 'numeric', 'boolean', 'timestamptz', 'uuid', 'jsonb'] as CrmCustomFieldType[]) {
          const o = document.createElement('option');
          o.value = t;
          o.textContent = t;
          fTypeSel.appendChild(o);
        }
        const fAddBtn = document.createElement('button');
        fAddBtn.type = 'button';
        fAddBtn.className = 'tb-btn';
        fAddBtn.textContent = '+ Field';
        fAddBtn.addEventListener('click', () => {
          const cleaned = sanitizeSqlIdent(fName.value, '');
          if (!cleaned || obj.fields.some((x) => x.name === cleaned)) return;
          obj.fields.push({ name: cleaned, type: fTypeSel.value as CrmCustomFieldType, required: false, indexed: true });
          fName.value = '';
          renderObjectsList();
          refreshPreview();
        });
        addFieldForm.append(fName, fTypeSel, fAddBtn);
        row.append(rHead, fieldsWrap, addFieldForm);
        objList.appendChild(row);
      }
    };

    newObjBtn.addEventListener('click', () => {
      const label = newObjName.value.trim();
      if (!label) return;
      const tbl = sanitizeSqlIdent(`crm_${label}`, 'crm_custom');
      draft.customObjects.push({
        id: `cobj-${Date.now().toString(36)}`,
        name: label,
        tableName: tbl,
        fields: [
          { name: 'name', type: 'text', required: true, indexed: true },
          { name: 'status', type: 'text', required: true, indexed: true },
        ],
      });
      newObjName.value = '';
      crmSelectedFileKey = 'db/migrations/002_custom_objects.sql';
      renderObjectsList();
      refreshPreview();
    });

    const enterpriseCard = document.createElement('div');
    enterpriseCard.className = 'ent-card';
    const enterpriseTitle = document.createElement('h4');
    enterpriseTitle.className = 'ent-card-title';
    enterpriseTitle.textContent = 'Enterprise CRM, Forecasting & Commerce Modules';
    const enterpriseGrid = document.createElement('div');
    enterpriseGrid.className = 'ent-form-grid';

    const makeModuleToggle = (
      labelText: string,
      checked: boolean,
      onToggle: (val: boolean) => void
    ): HTMLLabelElement => {
      const lbl = document.createElement('label');
      lbl.className = 'ent-check-row';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = checked;
      chk.addEventListener('change', () => {
        onToggle(chk.checked);
        refreshPreview();
      });
      lbl.append(chk, document.createTextNode(labelText));
      return lbl;
    };

    enterpriseGrid.append(
      makeModuleToggle(
        'Role Hierarchy & Territories (crm_roles, crm_territories, crm_record_shares)',
        draft.rbacTerritoriesEnabled !== false,
        (v) => {
          draft.rbacTerritoriesEnabled = v;
        }
      ),
      makeModuleToggle(
        'Declarative Formulas & Server Workflows (server/crm/workflowEngine.ts)',
        draft.formulasWorkflowsEnabled !== false,
        (v) => {
          draft.formulasWorkflowsEnabled = v;
        }
      ),
      makeModuleToggle(
        'Multi-Currency Pipeline Forecasting (crm_currencies, crm_pipeline_stages, crm_forecasts)',
        draft.multiCurrencyEnabled !== false,
        (v) => {
          draft.multiCurrencyEnabled = v;
        }
      ),
      makeModuleToggle(
        'Commerce & SaaS Billing Backend (shop_orders, saas_subscriptions, commerceRouter.ts)',
        draft.commerceBillingEnabled !== false,
        (v) => {
          draft.commerceBillingEnabled = v;
        }
      )
    );
    enterpriseCard.append(enterpriseTitle, enterpriseGrid);

    renderObjectsList();
    objCard.append(objHead, objList);

    const previewCard = document.createElement('div');
    previewCard.className = 'ent-card';
    const prevHead = document.createElement('div');
    prevHead.className = 'ent-row-between';
    const prevTitle = document.createElement('h4');
    prevTitle.className = 'ent-card-title';
    prevTitle.textContent = 'Generated CRM SQL & Server Artifacts';

    const fileSel = document.createElement('select');
    fileSel.className = 'prop-select';
    fileSel.ariaLabel = 'Select CRM artifact to preview';

    const prevCode = document.createElement('pre');
    prevCode.className = 'ent-code-preview';
    prevCode.style.maxHeight = '320px';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save CRM Infrastructure';
    saveBtn.addEventListener('click', () => {
      store.setCrmInfraConfig(draft);
      onNotify('Saved Enterprise CRM Infrastructure configuration');
    });

    const refreshPreview = () => {
      const bundle = compileCrmInfraBundle(draft, project.manifest.name);
      const keys = Object.keys(bundle);
      if (!bundle[crmSelectedFileKey]) crmSelectedFileKey = keys[0];
      fileSel.replaceChildren();
      for (const k of keys) {
        const o = document.createElement('option');
        o.value = k;
        o.textContent = k;
        if (k === crmSelectedFileKey) o.selected = true;
        fileSel.appendChild(o);
      }
      prevCode.textContent = bundle[crmSelectedFileKey] ?? '';
    };

    fileSel.addEventListener('change', () => {
      crmSelectedFileKey = fileSel.value;
      refreshPreview();
    });
    refreshPreview();

    prevHead.append(prevTitle, fileSel);
    const saveRow = document.createElement('div');
    saveRow.className = 'ent-actions-end';
    saveRow.appendChild(saveBtn);
    previewCard.append(prevHead, prevCode, saveRow);

    body.append(topCard, authCard, opsCard, enterpriseCard, objCard, previewCard);
  }

  function renderBody(): void {
    body.replaceChildren();
    switch (activeTab) {
      case 'tokens':
        renderTokensTab();
        break;
      case 'ui-chrome':
        renderUiChromeTab();
        break;
      case 'components':
        renderComponentsTab();
        break;
      case 'seo':
        renderSeoTab();
        break;
      case 'cms':
        renderCmsTab();
        break;
      case 'access':
        renderAccessTab();
        break;
      case 'domains':
        renderDomainsTab();
        break;
      case 'crm-infra':
        renderCrmInfraTab();
        break;
      case 'context-menu':
        renderContextMenuTab();
        break;
      case 'archive-protection':
        renderArchiveProtectionTab();
        break;
      case 'audit':
        renderAuditTab();
        break;
    }
  }

  const refresh = () => {
    if (store.getState().studioView !== 'suite') return;
    renderTabs();
    renderBody();
  };

  const open = (tab?: EnterpriseModalTab) => {
    if (tab) activeTab = tab;
    renderTabs();
    renderBody();
    store.setStudioView('suite');
  };

  const close = () => {
    store.setStudioView('editor');
  };

  return {
    element: pageView,
    open,
    close,
    refresh,
    getActiveTab: () => activeTab,
  };
}
