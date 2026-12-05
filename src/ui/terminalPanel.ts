import { BLOCK_DEFINITIONS, SECTION_DEFINITIONS } from '../core/blocks';
import {
  NO_CODE_TASK_CATEGORIES,
  NO_CODE_TASKS_CATALOG,
  type NoCodeTaskCategory,
} from '../core/catalog/noCodeTasksCatalog';
import { compileProjectToFiles } from '../core/htmlCodec';
import { detectEdition } from '../core/io';
import {
  grantAdminMode,
  isAdminModeActive,
  loadSettings,
  subscribeSettings,
} from '../core/settings';
import type { KaalonStore } from '../core/state';
import type { BackgroundTaskRunner } from '../core/taskRunner';
import { getActiveSiteId } from '../core/workspaceRegistry';
import { createIcon } from './icons';

interface TerminalResult {
  stdout: string;
  stderr: string;
  exit_code: number;
  cwd: string;
}

export interface TerminalController {
  element: HTMLElement;
  toggle: () => void;
  open: () => void;
  close: () => void;
}

export function createTerminalPanel(
  store: KaalonStore,
  onNotify: (msg: string) => void,
  taskRunner?: BackgroundTaskRunner
): TerminalController {
  const edition = detectEdition();
  const isTauriRuntime = typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);
  let currentCwd = '';
  const history: string[] = [];
  let historyIdx = -1;

  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal studio-modal-xl terminal-modal';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('terminal', 16));
  const titleText = document.createElement('span');
  titleText.textContent = isTauriRuntime ? 'Integrated Terminal (System Shell)' : 'Kaalon Workspace CLI';
  const cwdBadge = document.createElement('span');
  cwdBadge.className = 'terminal-cwd-badge';
  cwdBadge.textContent = isTauriRuntime ? 'workspace' : 'browser-cli';
  titleWrap.append(titleText, cwdBadge);

  const headRight = document.createElement('div');
  headRight.className = 'topbar-group';

  const shellBtn = document.createElement('button');
  shellBtn.type = 'button';
  shellBtn.className = 'seg-btn active';
  shellBtn.textContent = 'Shell';

  const jobsBtn = document.createElement('button');
  jobsBtn.type = 'button';
  jobsBtn.className = 'seg-btn';
  jobsBtn.textContent = `No-Code Tasks (${NO_CODE_TASKS_CATALOG.length})`;

  const modeSeg = document.createElement('div');
  modeSeg.className = 'segmented';
  modeSeg.append(shellBtn, jobsBtn);

  const adminBar = document.createElement('div');
  adminBar.className = 'terminal-admin-bar';
  const adminBadge = document.createElement('span');
  adminBadge.className = 'terminal-admin-pill';
  const refreshAdminBadge = () => {
    const settings = loadSettings();
    const status = isAdminModeActive(settings, getActiveSiteId() || undefined);
    adminBadge.textContent = status.label;
    adminBadge.classList.toggle('is-active', status.active);
  };
  refreshAdminBadge();
  subscribeSettings(refreshAdminBadge);

  for (const [lbl, mode, dur] of [
    ['15m', 'timed', 15],
    ['1h', 'timed', 60],
    ['Forever', 'forever', 0],
    ['Off', 'off', 0],
  ] as const) {
    const ab = document.createElement('button');
    ab.type = 'button';
    ab.className = 'layers-tool-btn';
    ab.textContent = lbl;
    ab.title = mode === 'off' ? 'Disable Admin Mode' : `Enable Admin Mode (${lbl})`;
    ab.addEventListener('click', () => {
      grantAdminMode(mode, dur);
      refreshAdminBadge();
      onNotify(mode === 'off' ? 'Admin Mode turned off' : `Admin Mode active (${lbl})`);
    });
    adminBar.appendChild(ab);
  }
  adminBar.prepend(adminBadge);

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'tb-btn';
  clearBtn.textContent = 'Clear';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  headRight.append(modeSeg, clearBtn, closeBtn);
  header.append(titleWrap, headRight);

  const quickBar = document.createElement('div');
  quickBar.className = 'terminal-quick-bar';
  const quickCmds = isTauriRuntime
    ? [
        'pwd',
        'git status',
        'php -S 127.0.0.1:8000 -t public',
        'php artisan serve',
        'bundle exec rails s',
        'npm run build:web',
        'clear',
      ]
    : ['help', 'status', 'pages', 'blocks', 'compile', 'desktop', 'clear'];

  let shellProfile: 'powershell' | 'cmd' | 'wsl' | 'ssh' | 'root' = 'powershell';
  const sshCfg = {
    host: 'your-vps-ip',
    user: 'root',
    port: '22',
    keyPath: '~/.ssh/id_ed25519',
    tunnelPort: '8080',
  };

  const desktopBar = document.createElement('div');
  desktopBar.className = 'terminal-desktop-bar';
  desktopBar.hidden = !isTauriRuntime;

  const sshBar = document.createElement('div');
  sshBar.className = 'terminal-ssh-bar';
  sshBar.hidden = true;

  if (isTauriRuntime) {
    const profSel = document.createElement('select');
    profSel.className = 'tb-select';
    profSel.ariaLabel = 'Shell Profile';
    for (const o of [
      { v: 'powershell', l: 'Windows PowerShell' },
      { v: 'cmd', l: 'Windows CMD' },
      { v: 'wsl', l: 'WSL / Linux Bash' },
      { v: 'ssh', l: 'SSH / VPS Remote' },
      { v: 'root', l: 'Root / Sudo Helper' },
    ]) {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      profSel.appendChild(opt);
    }

    const mkField = (lbl: string, val: string, w: string, onSet: (v: string) => void) => {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'mini-input';
      inp.style.width = w;
      inp.placeholder = lbl;
      inp.title = lbl;
      inp.value = val;
      inp.addEventListener('input', () => onSet(inp.value.trim()));
      return inp;
    };

    sshBar.append(
      mkField('Host / IP', sshCfg.host, '140px', (v) => (sshCfg.host = v || 'your-vps-ip')),
      mkField('User', sshCfg.user, '80px', (v) => (sshCfg.user = v || 'root')),
      mkField('Port', sshCfg.port, '54px', (v) => (sshCfg.port = v || '22')),
      mkField('Key Path', sshCfg.keyPath, '135px', (v) => (sshCfg.keyPath = v)),
      mkField('Tunnel Port', sshCfg.tunnelPort, '72px', (v) => (sshCfg.tunnelPort = v || '8080'))
    );

    const makeSshAction = (label: string, buildCmd: () => string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'terminal-chip';
      b.textContent = label;
      b.addEventListener('click', () => {
        input.value = buildCmd();
        input.focus();
      });
      return b;
    };

    sshBar.append(
      makeSshAction('Test SSH', () => {
        const keyFlag = sshCfg.keyPath ? `-i "${sshCfg.keyPath}" ` : '';
        return `ssh ${keyFlag}-p ${sshCfg.port} ${sshCfg.user}@${sshCfg.host} "uname -a && uptime"`;
      }),
      makeSshAction('Check Caddy/Nginx', () => {
        const keyFlag = sshCfg.keyPath ? `-i "${sshCfg.keyPath}" ` : '';
        return `ssh ${keyFlag}-p ${sshCfg.port} ${sshCfg.user}@${sshCfg.host} "sudo systemctl status caddy nginx --no-pager || true"`;
      }),
      makeSshAction('Private Tunnel (-L)', () => {
        const keyFlag = sshCfg.keyPath ? `-i "${sshCfg.keyPath}" ` : '';
        return `ssh -N ${keyFlag}-L ${sshCfg.tunnelPort}:127.0.0.1:4173 -p ${sshCfg.port} ${sshCfg.user}@${sshCfg.host}`;
      }),
      makeSshAction('Issue SSL (Certbot)', () => {
        const keyFlag = sshCfg.keyPath ? `-i "${sshCfg.keyPath}" ` : '';
        return `ssh ${keyFlag}-p ${sshCfg.port} ${sshCfg.user}@${sshCfg.host} "sudo certbot --nginx -d example.com"`;
      })
    );

    profSel.addEventListener('change', () => {
      shellProfile = profSel.value as typeof shellProfile;
      promptGlyph.textContent =
        shellProfile === 'cmd'
          ? 'CMD>'
          : shellProfile === 'wsl'
            ? 'wsl$'
            : shellProfile === 'ssh'
              ? 'ssh$'
              : shellProfile === 'root'
                ? 'root#'
                : 'PS>';
      sshBar.hidden = shellProfile !== 'ssh' && shellProfile !== 'root';
    });

    const profLbl = document.createElement('span');
    profLbl.style.fontSize = '11px';
    profLbl.style.color = 'var(--text-secondary)';
    profLbl.textContent = 'Shell Profile:';
    desktopBar.append(profLbl, profSel);
  }

  const copyOutBtn = document.createElement('button');
  copyOutBtn.type = 'button';
  copyOutBtn.className = 'tb-btn';
  copyOutBtn.textContent = 'Copy Log';
  copyOutBtn.addEventListener('click', () => {
    const text = Array.from(output.querySelectorAll('pre'))
      .map((el) => el.textContent ?? '')
      .join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    onNotify('Copied terminal output');
  });
  headRight.insertBefore(copyOutBtn, clearBtn);

  const output = document.createElement('div');
  output.className = 'terminal-output';

  const jobsPane = document.createElement('div');
  jobsPane.className = 'terminal-jobs-pane';
  jobsPane.hidden = true;

  const jobsFilterRow = document.createElement('div');
  jobsFilterRow.className = 'terminal-tasks-filter';
  const taskSearchIn = document.createElement('input');
  taskSearchIn.type = 'search';
  taskSearchIn.className = 'prop-input';
  taskSearchIn.placeholder = `Filter ${NO_CODE_TASKS_CATALOG.length} no-code tasks (Cloudflare, Docker, SQL, Security, VPS)...`;
  const taskCatSel = document.createElement('select');
  taskCatSel.className = 'prop-select';
  taskCatSel.style.maxWidth = '210px';
  for (const c of ['All Categories', ...NO_CODE_TASK_CATEGORIES]) {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    taskCatSel.appendChild(opt);
  }
  jobsFilterRow.append(taskSearchIn, taskCatSel);

  const jobsCatalogGrid = document.createElement('div');
  jobsCatalogGrid.className = 'terminal-tasks-grid';

  let taskQuery = '';
  let taskCat: 'All Categories' | NoCodeTaskCategory = 'All Categories';

  const renderTaskCatalog = () => {
    jobsCatalogGrid.replaceChildren();
    const q = taskQuery.trim().toLowerCase();
    const items = NO_CODE_TASKS_CATALOG.filter((t) => {
      if (taskCat !== 'All Categories' && t.category !== taskCat) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.command.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
    for (const def of items) {
      const card = document.createElement('div');
      card.className = 'terminal-task-card';
      const top = document.createElement('div');
      top.className = 'terminal-task-card-top';
      const ttl = document.createElement('strong');
      ttl.textContent = def.label;
      top.appendChild(ttl);
      if (def.requiresAdmin) {
        const adm = document.createElement('span');
        adm.className = 'terminal-task-admin-tag';
        adm.textContent = 'Admin';
        top.appendChild(adm);
      }
      const desc = document.createElement('div');
      desc.className = 'terminal-task-desc';
      desc.textContent = def.description;
      const foot = document.createElement('div');
      foot.className = 'terminal-task-foot';
      const cmdPre = document.createElement('code');
      cmdPre.className = 'terminal-task-cmd';
      cmdPre.textContent = def.command;
      const runTaskBtn = document.createElement('button');
      runTaskBtn.type = 'button';
      runTaskBtn.className = 'tb-btn';
      runTaskBtn.textContent = 'Run';
      runTaskBtn.addEventListener('click', () => {
        if (!taskRunner) return;
        const res = taskRunner.runCatalogTask(def, {
          cwd: store.getState().currentDirPath,
          siteId: getActiveSiteId() || undefined,
        });
        onNotify(res.status === 'error' ? res.title : `Started: ${def.label}`);
        renderJobs();
      });
      foot.append(cmdPre, runTaskBtn);
      card.append(top, desc, foot);
      jobsCatalogGrid.appendChild(card);
    }
  };

  taskSearchIn.addEventListener('input', () => {
    taskQuery = taskSearchIn.value;
    renderTaskCatalog();
  });
  taskCatSel.addEventListener('change', () => {
    taskCat = taskCatSel.value as 'All Categories' | NoCodeTaskCategory;
    renderTaskCatalog();
  });
  renderTaskCatalog();

  const jobsFeed = document.createElement('div');
  jobsFeed.className = 'dash-tasks-list';
  jobsPane.append(jobsFilterRow, jobsCatalogGrid, jobsFeed);

  function renderJobs(): void {
    if (!taskRunner) return;
    jobsFeed.replaceChildren();
    const list = taskRunner.getTasks();
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'dash-empty-tasks';
      empty.textContent = 'Click a preset button above to run build or deployment tasks in the background.';
      jobsFeed.appendChild(empty);
      return;
    }
    for (const t of list) {
      const row = document.createElement('div');
      row.className = 'dash-task-row';
      const top = document.createElement('div');
      top.className = 'dash-task-top';
      const title = document.createElement('strong');
      title.textContent = `${t.title} [${t.status.toUpperCase()}]`;
      const tm = document.createElement('span');
      tm.className = 'layer-tag';
      tm.textContent = new Date(t.startedAt).toLocaleTimeString();
      top.append(title, tm);
      const log = document.createElement('pre');
      log.className = 'dash-task-log';
      log.textContent = t.output;
      row.append(top, log);
      jobsFeed.appendChild(row);
    }
  }

  taskRunner?.subscribe(renderJobs);

  const form = document.createElement('form');
  form.className = 'terminal-input-row';
  const promptGlyph = document.createElement('span');
  promptGlyph.className = 'terminal-prompt-glyph';
  promptGlyph.textContent = isTauriRuntime ? 'PS>' : 'kaalon>';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'terminal-input';
  input.placeholder = isTauriRuntime
    ? 'Run shell commands (e.g. git status, npm run build, node -v)...'
    : 'Enter workspace command (type help for commands)...';

  const runBtn = document.createElement('button');
  runBtn.type = 'submit';
  runBtn.className = 'tb-btn tb-btn-primary';
  runBtn.textContent = 'Run';

  shellBtn.addEventListener('click', () => {
    shellBtn.classList.add('active');
    jobsBtn.classList.remove('active');
    quickBar.hidden = false;
    output.hidden = false;
    form.hidden = false;
    jobsPane.hidden = true;
  });
  jobsBtn.addEventListener('click', () => {
    jobsBtn.classList.add('active');
    shellBtn.classList.remove('active');
    quickBar.hidden = true;
    output.hidden = true;
    form.hidden = true;
    jobsPane.hidden = false;
    renderJobs();
  });

  form.append(promptGlyph, input, runBtn);
  modal.append(header, adminBar, desktopBar, sshBar, quickBar, output, jobsPane, form);
  backdrop.appendChild(modal);

  let pendingScrollRaf = 0;
  const appendLine = (text: string, kind: 'cmd' | 'out' | 'err' | 'meta' = 'out') => {
    if (!text) return;
    const pre = document.createElement('pre');
    pre.className = `terminal-line terminal-${kind}`;
    pre.textContent = text;
    output.appendChild(pre);
    while (output.childElementCount > 500 && output.firstElementChild) {
      output.firstElementChild.remove();
    }
    if (!pendingScrollRaf) {
      pendingScrollRaf = requestAnimationFrame(() => {
        pendingScrollRaf = 0;
        output.scrollTop = output.scrollHeight;
      });
    }
  };

  appendLine(
    isTauriRuntime
      ? 'Kaalon Integrated System Terminal ready. Commands execute inside your selected project folder or default workspace.'
      : 'Kaalon Workspace CLI ready. Type "help" for built-in workspace commands. Native OS shells run in Kaalon Desktop.',
    'meta'
  );

  function runBuiltInCli(raw: string): boolean {
    const parts = raw.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    if (cmd === 'clear') {
      output.replaceChildren();
      return true;
    }
    if (cmd === 'help') {
      appendLine(
        [
          'Built-in Kaalon CLI commands:',
          '  help              Show available commands',
          '  status            Show project name, pages, custom code, and logic stacks',
          '  pages             List all pages and filenames',
          '  blocks            Count available vector sections and elements',
          '  compile           Compile HTML, CSS, JS, and .kaalon files in memory',
          '  add-page <name>   Create a new HTML page inside the active project',
          '  clear             Clear terminal output',
        ].join('\n')
      );
      return true;
    }
    if (cmd === 'status') {
      const st = store.getState();
      appendLine(
        `Project: ${st.project.manifest.name}\nPages: ${st.project.pages.length}\nLogic Stacks: ${(st.project.logicStacks ?? []).length}\nCode Guides: ${st.project.manifest.includeCodeGuides ? 'on' : 'off'}\nFolder: ${st.currentDirPath || '(browser storage)'}`
      );
      return true;
    }
    if (cmd === 'pages') {
      const pages = store.getState().project.pages;
      appendLine(pages.map((p, i) => `${i + 1}. ${p.name} -> ${p.filename} (${p.root.children.length} root blocks)`).join('\n'));
      return true;
    }
    if (cmd === 'blocks') {
      appendLine(`Vector Sections: ${SECTION_DEFINITIONS.length}\nElement Blocks: ${BLOCK_DEFINITIONS.length}`);
      return true;
    }
    if (cmd === 'compile') {
      const compiled = compileProjectToFiles(store.getState().project);
      const summary = Object.entries(compiled)
        .map(([k, v]) => `  ${k.padEnd(20)} ${v.length} bytes`)
        .join('\n');
      appendLine(`Compiled ${Object.keys(compiled).length} output file(s):\n${summary}`);
      return true;
    }
    if (cmd === 'add-page') {
      if (!arg) {
        appendLine('Usage: add-page About', 'err');
      } else {
        store.addPage(arg);
        appendLine(`Added page "${arg}" cleanly.`);
        onNotify(`Added page ${arg}`);
      }
      return true;
    }
    return false;
  }

  async function execute(cmdText: string): Promise<void> {
    const trimmed = cmdText.trim();
    if (!trimmed) return;
    history.unshift(trimmed);
    if (history.length > 50) history.pop();
    historyIdx = -1;

    if (trimmed === 'clear') {
      output.replaceChildren();
      return;
    }

    appendLine(`${isTauriRuntime ? 'PS>' : 'kaalon>'} ${trimmed}`, 'cmd');

    if (!isTauriRuntime) {
      if (trimmed === 'desktop' || trimmed === 'capabilities') {
        appendLine('Web Edition: up to 10 pages, 16 logic stacks, browser CLI, and zip/.kaalon export.', 'meta');
        appendLine('Desktop Edition: OS shell, disk folder open/save, localhost/LAN host, 310k PBKDF2, unlimited pages & stacks.', 'out');
        return;
      }
      if (!runBuiltInCli(trimmed)) {
        appendLine(`Unknown CLI command "${trimmed}". Type "help" for built-in commands.`, 'err');
      }
      return;
    }

    runBtn.disabled = true;
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const cwdToUse = currentCwd || store.getState().currentDirPath || undefined;
      const mappedProfile =
        shellProfile === 'wsl'
          ? 'wsl'
          : shellProfile === 'cmd'
            ? 'cmd'
            : 'powershell';
      const execCmd =
        shellProfile === 'root' && !trimmed.startsWith('ssh ') && !trimmed.startsWith('sudo ')
          ? `wsl.exe -- sudo bash -lc ${JSON.stringify(trimmed)}`
          : trimmed;
      const res = await invoke<TerminalResult>('run_terminal_command', {
        command: execCmd,
        cwd: cwdToUse,
        shellProfile: shellProfile === 'root' ? 'powershell' : mappedProfile,
      });
      if (res.cwd) {
        currentCwd = res.cwd;
        cwdBadge.textContent = res.cwd;
      }
      if (res.stdout.trim()) appendLine(res.stdout.trimEnd(), 'out');
      if (res.stderr.trim()) appendLine(res.stderr.trimEnd(), 'err');
      appendLine(`[exit ${res.exit_code}]`, res.exit_code === 0 ? 'meta' : 'err');
    } catch (err) {
      appendLine(String(err), 'err');
    } finally {
      runBtn.disabled = false;
    }
  }

  for (const qc of quickCmds) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'terminal-chip';
    chip.textContent = qc;
    chip.addEventListener('click', () => void execute(qc));
    quickBar.appendChild(chip);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    void execute(val);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      historyIdx = Math.min(history.length - 1, historyIdx + 1);
      input.value = history[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(-1, historyIdx - 1);
      input.value = historyIdx >= 0 ? history[historyIdx] : '';
    }
  });

  clearBtn.addEventListener('click', () => output.replaceChildren());
  closeBtn.addEventListener('click', () => close());
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  function open(): void {
    backdrop.hidden = false;
    if (isTauriRuntime && !currentCwd && store.getState().currentDirPath) {
      currentCwd = store.getState().currentDirPath || '';
      if (currentCwd) cwdBadge.textContent = currentCwd;
    }
    setTimeout(() => input.focus(), 20);
  }

  function close(): void {
    backdrop.hidden = true;
  }

  function toggle(): void {
    if (backdrop.hidden) open();
    else close();
  }

  void edition;
  return { element: backdrop, toggle, open, close };
}
