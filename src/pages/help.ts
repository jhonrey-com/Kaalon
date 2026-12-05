import '../styles/tokens.css';
import '../styles/docs.css';
import { createKaalonLogo } from '../ui/brandLogo';

interface FaqEntry {
  category: string;
  question: string;
  answer: string;
}

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: 'Ctrl + K / Cmd + K', action: 'Open Command Palette (blocks, views, studios, exports)' },
  { keys: 'Ctrl + Z / Cmd + Z', action: 'Undo last canvas, inspector, diagnostic, or vector action' },
  { keys: 'Ctrl + Y / Cmd + Shift + Z', action: 'Redo previously undone action' },
  { keys: 'Ctrl + D / Cmd + D', action: 'Duplicate the selected canvas element or vector layer' },
  { keys: 'Delete / Backspace', action: 'Remove the selected element (outside text inputs)' },
  { keys: 'Double-click element', action: 'Edit heading, paragraph, link, button, or card text inline' },
  { keys: 'Arrow Keys / Shift + Arrows', action: 'Move Free-Roam selected canvas elements by 1px or 10px' },
  { keys: 'V / A / P / M / U / L / T / I', action: 'Brand Studio vector tools (Select, Anchor, Pen, Rect, Round, Ellipse, Type, Eyedropper)' },
];

const FAQS: FaqEntry[] = [
  {
    category: 'Canvas Editing & Diagnostics',
    question: 'How do inline text editing and duplicate header/footer warnings work?',
    answer:
      'Double-clicking any heading, paragraph, button, or link edits its visible text directly inside the stage (press Enter to commit headings/buttons, Ctrl+Enter for paragraphs, or Escape to revert). When duplicate <header>, <footer>, <main>, or top-level <nav> elements exist on a page, the Board Diagnostics strip highlights them and offers a 1-click Fix Duplicates button backed by full Undo/Redo.'
  },
  {
    category: 'Site Suite, Domains & Right-Click',
    question: 'How do nested folders, visitor right-click customization, and domains work?',
    answer:
      'Add pages with slash paths such as blog/post or docs/api/auth inside the Pages drawer and Kaalon compiles relative ../ styles and scripts automatically. Inside Site Suite, you can configure custom right-click menus or copy/media restrictions for visitors, set per-page auth/passcodes/expirations, and export domains.json, nginx-domains.conf, Caddyfile, and _headers.'
  },
  {
    category: 'Live Preview & Security',
    question: 'How does the Security Scanner differ from automatic code replacement?',
    answer:
      'Security Scanner inspects your static bundle and explains what was found, why it matters, and the exact change proposed before modifying any file. You can apply individual approved fixes or select checkboxes to apply a batch, and revert at any time with Ctrl+Z. Meanwhile, open Local/LAN Host preview tabs reload automatically as you edit.'
  },
  {
    category: 'Encryption & Portability',
    question: 'How does the encrypted .kaalon archive work across devices?',
    answer:
      'When you export a .kaalon file, Kaalon derives a 256-bit AES key from your passphrase using PBKDF2-SHA256 (250,000 iterations) with a random 16-byte salt and encrypts the full project JSON using AES-256-GCM with a random 12-byte IV. Moving that file between machines keeps every page, breakpoint rule, logic graph, and favicon encrypted until decrypted locally with your passphrase.'
  },
  {
    category: 'Encryption & Portability',
    question: 'What happens if I forget my .kaalon passphrase?',
    answer:
      'Passphrases are never sent to external servers or stored inside the .kaalon envelope. If a passphrase is lost, the archive cannot be decrypted. Keep an unencrypted .zip backup or store your key safely in a password manager.'
  },
  {
    category: 'Export & Code',
    question: 'Should I export a multi-file .zip or a single standalone .html file?',
    answer:
      'Use Multi-File Site (.zip) for production sites and static hosts like GitHub Pages or Cloudflare Pages so styles.css, app.js, and favicon.svg cache independently. Single Standalone .html bundles styles and scripts inline and is meant only for quick offline sharing.'
  },
  {
    category: 'Export & Code',
    question: 'Why does Split view let me edit Python, Node, Go, Rust, or PHP files?',
    answer:
      'Kaalon compiles static frontend bundles cleanly while allowing server starter templates inside the Files tab. The Web edition edits and exports those files, while the Desktop edition pairs them with local runtime execution and hosting.'
  },
  {
    category: 'Visual Logic & Branding',
    question: 'How do visual logic blocks appear on my exported page?',
    answer:
      'In the Visual Logic Studio, clicking Apply Script to Page compiles your event hats, control loops, DOM actions, and custom source blocks into clean DOMContentLoaded JavaScript inside your project script file. No proprietary runtime library is required.'
  },
  {
    category: 'Visual Logic & Branding',
    question: 'How do I set a custom icon created in Logo Studio as my browser tab icon?',
    answer:
      'Design your icon in the Vector Logo, Icon & Favicon Studio and click Set as Site Favicon. Kaalon stores favicon.svg inside your project files and adds <link rel="icon" type="image/svg+xml" href="favicon.svg" /> to every compiled HTML page.'
  },
  {
    category: 'Desktop Hosting',
    question: 'How does Kaalon Desktop serve websites on localhost and custom domains?',
    answer:
      'Kaalon Desktop embeds a Rust HTTP listener that binds directly to 127.0.0.1 on your chosen port (default 8080) and serves your compiled pages immediately. To expose a custom domain with HTTPS, point DNS to your host and place Caddy or Nginx in front of 127.0.0.1:8080.'
  },
  {
    category: 'General',
    question: 'Does Kaalon send telemetry or store designs in the cloud?',
    answer:
      'No. Both the Web studio and Desktop app operate strictly in local browser storage, IndexedDB/localStorage, and local disk files with zero account logins or tracking beacons.'
  },
  {
    category: 'BYOK AI & Permissions',
    question: 'Does Kaalon include built-in AI API keys or send prompts automatically?',
    answer:
      'No API keys are ever bundled. AI Studio works strictly with your own Bring-Your-Own-Key (BYOK) provider (OpenAI-compatible, OpenRouter, Anthropic, Gemini, Ollama, or custom URL) saved locally in your browser session, and obeys every capability lock configured in Settings -> AI Control & Limits.'
  },
  {
    category: 'Admin Mode & Terminal',
    question: 'How does timed or per-website Admin Mode work?',
    answer:
      'Elevated terminal tasks (such as server restarts, clean rebuilds, or production Cloudflare deploys) check Admin Mode before running. You can grant Global 15-minute, 1-hour, or Forever access or enable Admin Mode only for a specific site inside Settings -> Admin Mode or the Terminal status bar.'
  },
  {
    category: 'Security & Cloudflare',
    question: 'What does the Security & Vulnerability Scanner fix automatically?',
    answer:
      'With one click, Apply Auto-Fixes adds rel="noopener noreferrer" to external target="_blank" links, upgrades external http:// URLs to https://, neutralizes javascript: hrefs, removes accidental .env/.sqlite/.db files from static exports, and writes hardened Content-Security-Policy, HSTS, and X-Frame-Options rules to _headers.'
  },
  {
    category: 'CRM & Multi-Tenant SaaS',
    question: 'Can Kaalon build a full CRM, operations dashboard, shopping site, and SaaS app?',
    answer:
      'Yes. Kaalon combines visual multi-page editing, KPI and table UI patterns, 787 Visual Logic blocks, and certified templates (Atlas Enterprise CRM, Helix Global Enterprise, Vanguard SaaS, Meridian Marketplace) with a Site Suite CRM Infrastructure generator for PostgreSQL RLS, MySQL tenant views, SAML/SCIM handlers, SLA escalation workers, transactional mail routing, and backend API routes.'
  },
  {
    category: 'CRM & Multi-Tenant SaaS',
    question: 'How do PostgreSQL Row-Level Security and MySQL tenant views keep customer data isolated?',
    answer:
      'When PostgreSQL 16 (Strict Row-Level Security) is selected in Site Suite -> CRM Infrastructure, generated migrations run ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY, and CREATE POLICY tenant_isolation checking org_id against the transaction-scoped app.current_org_id setting. When MySQL 8.4 is selected, every table indexes org_id with foreign keys and generates CREATE OR REPLACE VIEW v_tenant_<table> views filtered by @app_current_org_id.'
  },
  {
    category: 'CRM & Multi-Tenant SaaS',
    question: 'How do role hierarchies, territories, declarative formulas, and server workflows work?',
    answer:
      'Generated migration 003_enterprise_crm_commerce.sql provisions crm_roles, crm_territories, crm_record_shares, crm_currencies, crm_pipeline_stages, and crm_forecasts. Server module server/crm/workflowEngine.ts evaluates binary field formulas via evaluateFormulaExpression() without eval() and runs server rules (set_field, enqueue_mail, escalate_sla, emit_webhook) via evaluateWorkflowRules().'
  },
  {
    category: 'Commerce & Billing',
    question: 'How does Kaalon handle shopping carts, order totals, and PCI-safe SaaS billing?',
    answer:
      'Storefront pages and cart logic wire directly to shop_products, shop_orders, shop_order_items, saas_subscriptions, and billing_webhook_events SQL tables. Server helper server/crm/commerceRouter.ts provides recalculateOrderTotalsCents() to compute integer-cent subtotals and taxes server-side, verifyPaymentWebhookHmac() with constant-time HMAC-SHA256 verification, and hasActiveEntitlement() for plan gating without handling raw card data.'
  },
  {
    category: 'kaalon-sdk & CLI',
    question: 'How do I install kaalon-sdk and run kaalon init, crm:migrate, and verify?',
    answer:
      'Run npm install kaalon-sdk (or npm install ./packages/kaalon-sdk inside a cloned repository) to import UI widgets, KaalonStateStore, offline outbox queues, multi-tenant API clients, AES-256-GCM archive codecs, and SQL generators. The included kaalon binary supports npx kaalon init [dir], npx kaalon crm:migrate <schema.json> --dialect postgresql|mysql, and npx kaalon verify <file.kaalon>.'
  },
  {
    category: 'CRM & Multi-Tenant SaaS',
    question: 'What must be configured when deploying exported CRM or SaaS backends to production?',
    answer:
      'Kaalon generates the SQL migrations, server TypeScript routes, Docker Compose manifest, and .env.crm.example template, while production hosting remains under your control. Before launch, provision PostgreSQL/MySQL and Redis, set strong secrets in environment variables (DATABASE_URL, SCIM_BEARER_TOKEN, SAML_IDP_CERT_PEM, PAYMENT_WEBHOOK_SECRET, MAIL_API_KEY), upload your IdP SAML signing certificate, configure SPF/DKIM/DMARC DNS records for mail, and terminate HTTPS in front of your API server.'
  }
];

const THEME_KEY = 'kaalon.docs.theme';

function initHelpPage(): void {
  const root = document.getElementById('help-root');
  if (!root) return;

  const isEmbedded =
    new URLSearchParams(window.location.search).get('embedded') === '1' ||
    window.self !== window.top ||
    Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

  const savedTheme = localStorage.getItem(THEME_KEY) === 'obsidian' ? 'obsidian' : 'light';
  document.documentElement.dataset.theme = savedTheme;

  let query = '';
  const openSet = new Set<number>([0]);

  const header = document.createElement('header');
  header.className = 'docs-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'docs-header-inner';

  const brand = document.createElement(isEmbedded ? 'div' : 'a');
  brand.className = 'docs-brand';
  if (!isEmbedded && brand instanceof HTMLAnchorElement) {
    brand.href = '../landing/index.html';
  }
  brand.appendChild(createKaalonLogo(32));
  const brandLabel = document.createElement('span');
  brandLabel.textContent = 'Kaalon';
  brand.appendChild(brandLabel);

  const nav = document.createElement('nav');
  nav.className = 'docs-nav';
  const suffix = isEmbedded ? '?embedded=1' : '';
  const links = isEmbedded
    ? [
        { label: 'Academy', href: `../course/index.html${suffix}`, active: false },
        { label: 'Help & FAQ', href: `./index.html${suffix}`, active: true },
      ]
    : [
        { label: 'Studio', href: '../index.html', active: false },
        { label: 'Overview', href: '../landing/index.html', active: false },
        { label: 'Academy', href: '../course/index.html', active: false },
        { label: 'Help & FAQ', href: './index.html', active: true },
      ];
  for (const l of links) {
    const a = document.createElement('a');
    a.className = 'docs-nav-link' + (l.active ? ' active' : '');
    a.href = l.href;
    a.textContent = l.label;
    nav.appendChild(a);
  }

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'docs-theme-btn';
  themeBtn.textContent = savedTheme === 'light' ? 'Dark' : 'Light';
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'obsidian' : 'light';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    themeBtn.textContent = next === 'light' ? 'Dark' : 'Light';
  });
  nav.appendChild(themeBtn);
  headerInner.append(brand, nav);
  header.appendChild(headerInner);

  const hero = document.createElement('section');
  hero.className = 'docs-hero';
  const h1 = document.createElement('h1');
  h1.textContent = 'Help Center & FAQ';
  const desc = document.createElement('p');
  desc.textContent = 'Keyboard shortcuts, .kaalon encryption diagnostics, localhost and domain hosting recipes, and answers to common studio questions.';

  const searchRow = document.createElement('div');
  searchRow.className = 'help-search-row';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'help-search-input';
  searchInput.placeholder = 'Search help topics, encryption errors, shortcuts, or self-hosting...';
  searchInput.ariaLabel = 'Search help topics';
  searchRow.appendChild(searchInput);
  hero.append(h1, desc, searchRow);

  const main = document.createElement('main');
  main.className = 'help-container';

  const quickNav = document.createElement('div');
  quickNav.className = 'help-quick-nav';
  for (const anc of [
    { href: '#faq-section', label: 'Questions & Answers' },
    { href: '#shortcuts-section', label: 'Keyboard Shortcuts' },
    { href: '#encryption-section', label: '.kaalon Archive Spec' },
    { href: '#self-host-section', label: 'Localhost & Custom Domain' },
  ]) {
    const a = document.createElement('a');
    a.className = 'docs-pill-btn';
    a.style.display = 'inline-flex';
    a.style.alignItems = 'center';
    a.style.textDecoration = 'none';
    a.href = anc.href;
    a.textContent = anc.label;
    quickNav.appendChild(a);
  }

  const faqSection = document.createElement('section');
  faqSection.id = 'faq-section';
  faqSection.className = 'help-section';
  const faqHeading = document.createElement('h2');
  faqHeading.className = 'help-section-title';
  faqHeading.textContent = 'Frequently Asked Questions';
  const faqList = document.createElement('div');
  faqList.className = 'faq-list';
  faqSection.append(faqHeading, faqList);

  const shortcutsSection = document.createElement('section');
  shortcutsSection.id = 'shortcuts-section';
  shortcutsSection.className = 'help-section';
  const scHeading = document.createElement('h2');
  scHeading.className = 'help-section-title';
  scHeading.textContent = 'Keyboard Shortcuts';
  const scCard = document.createElement('div');
  scCard.className = 'help-card';
  const table = document.createElement('table');
  table.className = 'shortcut-table';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Shortcut</th><th>Action</th></tr>';
  const tbody = document.createElement('tbody');
  for (const row of SHORTCUTS) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    const kbd = document.createElement('span');
    kbd.className = 'kbd-chip';
    kbd.textContent = row.keys;
    td1.appendChild(kbd);
    const td2 = document.createElement('td');
    td2.textContent = row.action;
    tr.append(td1, td2);
    tbody.appendChild(tr);
  }
  table.append(thead, tbody);
  scCard.appendChild(table);
  shortcutsSection.append(scHeading, scCard);

  const encSection = document.createElement('section');
  encSection.id = 'encryption-section';
  encSection.className = 'help-section';
  const encHeading = document.createElement('h2');
  encHeading.className = 'help-section-title';
  encHeading.textContent = '.kaalon Archive Specification';
  const encGrid = document.createElement('div');
  encGrid.className = 'help-grid-2';

  const card1 = document.createElement('div');
  card1.className = 'help-card';
  const c1h = document.createElement('h3');
  c1h.textContent = 'Cryptographic Format';
  const c1p = document.createElement('p');
  c1p.textContent = 'Version 1 .kaalon envelopes use PBKDF2-SHA256 (250,000 iterations) with a 16-byte salt and AES-256-GCM authenticated encryption. Any bit flip or incorrect key fails authentication immediately without partial reads.';
  card1.append(c1h, c1p);

  const card2 = document.createElement('div');
  card2.className = 'help-card';
  const c2h = document.createElement('h3');
  c2h.textContent = 'Common Import Errors';
  const c2p = document.createElement('p');
  c2p.textContent = 'If import fails with "Invalid passphrase or corrupted .kaalon archive", check keyboard Caps Lock, verify the file ends in .kaalon, and ensure chat/email clients did not strip whitespace or alter encoding.';
  card2.append(c2h, c2p);
  encGrid.append(card1, card2);
  encSection.append(encHeading, encGrid);

  const hostSection = document.createElement('section');
  hostSection.id = 'self-host-section';
  hostSection.className = 'help-section';
  const hostHeading = document.createElement('h2');
  hostHeading.className = 'help-section-title';
  hostHeading.textContent = 'Localhost & Custom Domain Self-Hosting';
  const hostGrid = document.createElement('div');
  hostGrid.className = 'help-grid-2';

  const hCard1 = document.createElement('div');
  hCard1.className = 'help-card';
  const h1t = document.createElement('h3');
  h1t.textContent = 'Caddy Reverse Proxy (Automatic HTTPS)';
  const h1Pre = document.createElement('pre');
  h1Pre.className = 'lesson-code-box';
  h1Pre.textContent = `example.com {\n  encode zstd gzip\n  reverse_proxy 127.0.0.1:8080\n}`;
  hCard1.append(h1t, h1Pre);

  const hCard2 = document.createElement('div');
  hCard2.className = 'help-card';
  const h2t = document.createElement('h3');
  h2t.textContent = 'Nginx Reverse Proxy';
  const h2Pre = document.createElement('pre');
  h2Pre.className = 'lesson-code-box';
  h2Pre.textContent = `server {\n  listen 80;\n  server_name example.com;\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n  }\n}`;
  hCard2.append(h2t, h2Pre);
  hostGrid.append(hCard1, hCard2);
  hostSection.append(hostHeading, hostGrid);

  main.append(quickNav, faqSection, shortcutsSection, encSection, hostSection);

  if (isEmbedded) {
    root.replaceChildren(header, hero, main);
  } else {
    const footer = document.createElement('footer');
    footer.className = 'docs-footer';
    const footerInner = document.createElement('div');
    footerInner.className = 'docs-footer-inner';
    const fLeft = document.createElement('span');
    fLeft.textContent = 'Kaalon Open-Source Website Builder (MIT License)';
    const fRight = document.createElement('div');
    fRight.style.display = 'flex';
    fRight.style.gap = '16px';
    const fCourse = document.createElement('a');
    fCourse.href = '../course/index.html';
    fCourse.textContent = 'Kaalon Academy';
    const fStudio = document.createElement('a');
    fStudio.href = '../index.html';
    fStudio.textContent = 'Open Studio';
    fRight.append(fCourse, fStudio);
    footerInner.append(fLeft, fRight);
    footer.appendChild(footerInner);
    root.replaceChildren(header, hero, main, footer);
  }

  const renderFaqs = () => {
    const q = query.trim().toLowerCase();
    const filtered = FAQS.map((item, idx) => ({ item, idx })).filter(
      ({ item }) =>
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );

    faqList.replaceChildren();
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'help-card';
      empty.textContent = 'No FAQ entries matched your search query.';
      faqList.appendChild(empty);
      return;
    }

    for (const { item, idx } of filtered) {
      const box = document.createElement('div');
      const isOpen = openSet.has(idx) || Boolean(q);
      box.className = 'faq-item' + (isOpen ? ' open' : '');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'faq-trigger';
      btn.setAttribute('aria-expanded', String(isOpen));
      const label = document.createElement('span');
      label.textContent = item.question;
      const chev = document.createElement('span');
      chev.className = 'faq-chevron';
      chev.textContent = '+';
      btn.append(label, chev);

      btn.addEventListener('click', () => {
        if (openSet.has(idx)) openSet.delete(idx);
        else openSet.add(idx);
        renderFaqs();
      });

      const wrap = document.createElement('div');
      wrap.className = 'faq-answer-wrap';
      const inner = document.createElement('div');
      inner.className = 'faq-answer-inner';
      const p = document.createElement('p');
      p.className = 'faq-answer';
      p.textContent = item.answer;
      inner.appendChild(p);
      wrap.appendChild(inner);

      box.append(btn, wrap);
      faqList.appendChild(box);
    }
  };

  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    renderFaqs();
  });

  renderFaqs();
}

initHelpPage();
