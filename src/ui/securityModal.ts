import {
  applySingleSecurityFix,
  calculateSecurityScore,
  type LiveSecurityProbeReport,
  probeLiveSiteSecurity,
  scanProjectSecurity,
} from '../core/securityScanner';
import type { KaalonStore } from '../core/state';
import { createIcon } from './icons';

export interface SecurityModalController {
  element: HTMLElement;
  open: (tab?: 'audit' | 'probe' | 'guide') => void;
  close: () => void;
  refresh: () => void;
}

export function createSecurityModal(
  store: KaalonStore,
  onNotify: (msg: string) => void
): SecurityModalController {
  let activeTab: 'audit' | 'probe' | 'guide' = 'audit';
  let lastProbe: LiveSecurityProbeReport | null = null;
  let probing = false;
  const selectedFindingIds = new Set<string>();

  const pageView = document.createElement('section');
  pageView.className = 'studio-section-view security-view';
  pageView.hidden = true;

  const shell = document.createElement('div');
  shell.className = 'studio-section-shell';

  const sidebar = document.createElement('aside');
  sidebar.className = 'studio-section-sidebar';

  const sideHead = document.createElement('div');
  sideHead.className = 'studio-section-side-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('shield', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'Security Scanner';
  titleWrap.appendChild(titleText);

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
  body.className = 'studio-section-content sec-modal-body';

  mainCol.append(mainHeader, body);
  shell.append(sidebar, mainCol);
  pageView.appendChild(shell);

  const tabDefs: { id: 'audit' | 'probe' | 'guide'; group: string; label: string; desc: string }[] = [
    {
      id: 'audit',
      group: 'Security Analysis',
      label: 'Project Audit & Review',
      desc: 'Inspect static HTML, logic, header, cookie, and asset security findings with transparent change previews before applying any fix.',
    },
    {
      id: 'probe',
      group: 'Security Analysis',
      label: 'Live URL & Header Probe',
      desc: 'Test any deployed URL for TLS, security response headers (CSP, HSTS, X-Frame-Options), and exposed dotfiles.',
    },
    {
      id: 'guide',
      group: 'Documentation',
      label: 'How Checks Work',
      desc: 'Reference documentation explaining each security check, recommended remediation, and export hardening behavior.',
    },
  ];

  function render(): void {
    navList.replaceChildren();
    const curDef = tabDefs.find((t) => t.id === activeTab) ?? tabDefs[0];
    mainTitle.textContent = curDef.label;
    mainDesc.textContent = curDef.desc;
    let lastGroup = '';
    for (const t of tabDefs) {
      if (t.group !== lastGroup) {
        lastGroup = t.group;
        const g = document.createElement('div');
        g.className = 'ent-nav-group-label';
        g.textContent = t.group;
        navList.appendChild(g);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'studio-section-nav-btn' + (activeTab === t.id ? ' active' : '');
      b.textContent = t.label;
      b.addEventListener('click', () => {
        activeTab = t.id;
        render();
      });
      navList.appendChild(b);
    }

    body.replaceChildren();

    if (activeTab === 'audit') {
      const findings = scanProjectSecurity(store.getState().project);
      const score = calculateSecurityScore(findings);
      const fixableFindings = findings.filter((f) => f.autoFixable && f.fixTarget);

      for (const id of Array.from(selectedFindingIds)) {
        if (!fixableFindings.some((f) => f.id === id)) selectedFindingIds.delete(id);
      }

      const summaryCard = document.createElement('div');
      summaryCard.className = 'sec-score-bar';

      const scoreBadge = document.createElement('div');
      scoreBadge.className = 'sec-score-num ' + (score >= 85 ? 'is-good' : score >= 60 ? 'is-warn' : 'is-bad');
      scoreBadge.textContent = `${score} / 100`;

      const scoreText = document.createElement('div');
      scoreText.className = 'sec-score-meta';
      const stTitle = document.createElement('strong');
      stTitle.textContent =
        findings.length === 0
          ? 'All checked files passed static audit'
          : `${findings.length} finding(s) detected (${fixableFindings.length} with guided fix previews)`;
      const stSub = document.createElement('div');
      stSub.textContent =
        'Review each item below to see what was detected, why it matters, and what exact change a fix will make. Fixes never run automatically unless you approve them.';
      scoreText.append(stTitle, stSub);

      const batchActions = document.createElement('div');
      batchActions.className = 'topbar-group';

      const selectAllBtn = document.createElement('button');
      selectAllBtn.type = 'button';
      selectAllBtn.className = 'tb-btn';
      selectAllBtn.disabled = fixableFindings.length === 0;
      const allSelected =
        fixableFindings.length > 0 && fixableFindings.every((f) => selectedFindingIds.has(f.id));
      selectAllBtn.textContent = allSelected ? 'Clear Selection' : `Select Fixable (${fixableFindings.length})`;
      selectAllBtn.addEventListener('click', () => {
        if (allSelected) {
          selectedFindingIds.clear();
        } else {
          for (const f of fixableFindings) selectedFindingIds.add(f.id);
        }
        render();
      });

      const applySelectedBtn = document.createElement('button');
      applySelectedBtn.type = 'button';
      applySelectedBtn.className = 'tb-btn tb-btn-primary';
      applySelectedBtn.textContent = `Apply Selected (${selectedFindingIds.size})`;
      applySelectedBtn.disabled = selectedFindingIds.size === 0;
      applySelectedBtn.addEventListener('click', () => {
        const chosen = fixableFindings.filter((f) => selectedFindingIds.has(f.id));
        let applied = 0;
        store.applyProjectMutator((draft) => {
          for (const f of chosen) {
            if (applySingleSecurityFix(draft, f)) applied += 1;
          }
        });
        selectedFindingIds.clear();
        onNotify(`Applied ${applied} approved security change(s) (Ctrl+Z to undo)`);
        render();
      });

      batchActions.append(selectAllBtn, applySelectedBtn);
      summaryCard.append(scoreBadge, scoreText, batchActions);
      body.appendChild(summaryCard);

      const list = document.createElement('div');
      list.className = 'sec-findings-list';
      if (findings.length === 0) {
        const clean = document.createElement('div');
        clean.className = 'logic-diag-ok';
        clean.textContent = 'All project files, HTML attributes, cookie policies, _headers rules, and logic endpoints passed static audit checks.';
        list.appendChild(clean);
      } else {
        for (const f of findings) {
          const item = document.createElement('div');
          item.className = `sec-finding-card is-${f.severity}`;

          const topRow = document.createElement('div');
          topRow.className = 'sec-finding-top';

          if (f.autoFixable && f.fixTarget) {
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = selectedFindingIds.has(f.id);
            cb.ariaLabel = `Select fix for ${f.title}`;
            cb.addEventListener('change', () => {
              if (cb.checked) selectedFindingIds.add(f.id);
              else selectedFindingIds.delete(f.id);
              applySelectedBtn.textContent = `Apply Selected (${selectedFindingIds.size})`;
              applySelectedBtn.disabled = selectedFindingIds.size === 0;
            });
            topRow.appendChild(cb);
          }

          const sev = document.createElement('span');
          sev.className = 'sec-sev-tag';
          sev.textContent = f.severity.toUpperCase();

          const cat = document.createElement('span');
          cat.className = 'template-badge';
          cat.textContent = f.category;

          const t = document.createElement('strong');
          t.className = 'sec-finding-title';
          t.textContent = `${f.title}${f.location ? ` (${f.location})` : ''}`;

          topRow.append(sev, cat, t);

          const detailP = document.createElement('p');
          detailP.className = 'sec-finding-detail';
          detailP.textContent = f.detail;

          item.append(topRow, detailP);

          if (f.whyItMatters) {
            const whyEl = document.createElement('div');
            whyEl.className = 'sec-why-box';
            const whyLbl = document.createElement('strong');
            whyLbl.textContent = 'Why this matters: ';
            whyEl.append(whyLbl, document.createTextNode(f.whyItMatters));
            item.appendChild(whyEl);
          }

          if (f.proposedFix) {
            const fixPre = document.createElement('pre');
            fixPre.className = 'ent-code-preview';
            fixPre.textContent = `Proposed Change: ${f.proposedFix}`;
            item.appendChild(fixPre);
          }

          if (f.autoFixable && f.fixTarget) {
            const actRow = document.createElement('div');
            actRow.className = 'sec-finding-actions';
            const oneBtn = document.createElement('button');
            oneBtn.type = 'button';
            oneBtn.className = 'tb-btn';
            oneBtn.textContent = 'Apply Approved Fix';
            oneBtn.addEventListener('click', () => {
              let ok = false;
              store.applyProjectMutator((draft) => {
                ok = applySingleSecurityFix(draft, f);
              });
              onNotify(ok ? `Applied fix: ${f.title} (Ctrl+Z to undo)` : 'No change required');
              render();
            });
            actRow.appendChild(oneBtn);
            item.appendChild(actRow);
          } else {
            const manual = document.createElement('span');
            manual.className = 'sec-auto-tag';
            manual.textContent = 'Manual Code Review Required';
            item.appendChild(manual);
          }

          list.appendChild(item);
        }
      }
      body.appendChild(list);
      return;
    }

    if (activeTab === 'probe') {
      const probeDesc = document.createElement('p');
      probeDesc.className = 'modal-desc';
      probeDesc.textContent =
        'Inspect HTTP security headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options) and dotfile exposure (/.env, /.git/config) against any live domain or staging server.';

      const probeForm = document.createElement('form');
      probeForm.className = 'sec-probe-form';
      const urlIn = document.createElement('input');
      urlIn.type = 'url';
      urlIn.className = 'prop-input';
      urlIn.placeholder = 'https://example.com';
      urlIn.value = lastProbe?.url || '';
      const scanBtn = document.createElement('button');
      scanBtn.type = 'submit';
      scanBtn.className = 'tb-btn tb-btn-primary';
      scanBtn.textContent = probing ? 'Scanning...' : 'Scan Live Target';
      scanBtn.disabled = probing;
      probeForm.append(urlIn, scanBtn);

      probeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!urlIn.value.trim() || probing) return;
        probing = true;
        render();
        void probeLiveSiteSecurity(urlIn.value).then((res) => {
          lastProbe = res;
          probing = false;
          render();
        });
      });

      body.append(probeDesc, probeForm);

      if (lastProbe) {
        const box = document.createElement('div');
        box.className = 'backend-meta-box';
        const head = document.createElement('div');
        head.style.fontWeight = '600';
        head.textContent = `Target: ${lastProbe.url} | Status: ${lastProbe.status || 'No HTTP status'} | HTTPS: ${lastProbe.https ? 'Yes' : 'No'}`;
        const note = document.createElement('div');
        note.style.fontSize = '12px';
        note.style.color = 'var(--text-secondary)';
        note.style.marginTop = '4px';
        note.textContent = lastProbe.note;
        box.append(head, note);
        body.appendChild(box);

        if (lastProbe.findings.length > 0) {
          const list = document.createElement('div');
          list.className = 'sec-findings-list';
          for (const f of lastProbe.findings) {
            const item = document.createElement('div');
            item.className = `sec-finding-row is-${f.severity}`;
            const sev = document.createElement('span');
            sev.className = 'sec-sev-tag';
            sev.textContent = f.severity.toUpperCase();
            const info = document.createElement('div');
            info.className = 'sec-finding-info';
            const t = document.createElement('div');
            t.className = 'sec-finding-title';
            t.textContent = f.title;
            const d = document.createElement('div');
            d.className = 'sec-finding-detail';
            d.textContent = f.detail;
            info.append(t, d);
            item.append(sev, info);
            list.appendChild(item);
          }
          body.appendChild(list);
        }

        const headerEntries = Object.entries(lastProbe.headers);
        if (headerEntries.length > 0) {
          const pre = document.createElement('pre');
          pre.className = 'backend-code-box';
          pre.style.marginTop = '10px';
          pre.textContent = headerEntries.map(([k, v]) => `${k}: ${v}`).join('\n');
          body.appendChild(pre);
        }
      }
      return;
    }

    // Guide tab
    const guideItems = [
      {
        title: '1. Secrets & Private Credentials',
        body: 'Scans Custom JS, Visual Logic blocks, and bundled project files for Stripe keys, AWS keys, Google API keys, GitHub tokens, and private key blocks. Move secrets to server environment variables instead of static assets.',
      },
      {
        title: '2. Dotfiles & Database Exposure',
        body: 'Flags .env, .git/*, and SQLite/DB files placed inside the static output directory. Approving cleanup removes them only from exported project.files while leaving any external files untouched.',
      },
      {
        title: '3. Security Headers (_headers)',
        body: 'Verifies presence of Content-Security-Policy, Strict-Transport-Security, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, and Permissions-Policy before deployment to Cloudflare, Netlify, Nginx, or Caddy.',
      },
      {
        title: '4. XSS Sinks, Inline Handlers & Link Safety',
        body: 'Highlights eval(), document.write(), innerHTML assignments, javascript: hrefs, inline on* attributes, and external target="_blank" links missing rel="noopener noreferrer".',
      },
      {
        title: '5. Transport Encryption & Cookie Flags',
        body: 'Checks external URLs, scripts, form actions, and Visual Logic endpoints for plaintext http:// and verifies that enabled Cookie Policies enforce Secure and non-None SameSite modes.',
      },
    ];
    for (const g of guideItems) {
      const card = document.createElement('div');
      card.className = 'ent-card';
      const h = document.createElement('h4');
      h.className = 'ent-card-title';
      h.textContent = g.title;
      const p = document.createElement('p');
      p.className = 'sec-finding-detail';
      p.textContent = g.body;
      card.append(h, p);
      body.appendChild(card);
    }
  }

  function refresh(): void {
    if (store.getState().studioView !== 'security') return;
    render();
  }

  function open(tab?: 'audit' | 'probe' | 'guide'): void {
    if (tab) activeTab = tab;
    render();
    store.setStudioView('security');
  }

  function close(): void {
    store.setStudioView('editor');
  }

  return { element: pageView, open, close, refresh };
}
