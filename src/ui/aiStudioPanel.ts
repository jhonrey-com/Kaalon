import {
  AI_BLUEPRINT_LIBRARY,
  type AiActionResult,
  type AiChatMessage,
  type AiChatThread,
  type AiToolInvocation,
  type AiWorkspaceState,
  buildRichProjectContext,
  executeControlledLocalCommand,
  getStoredByokApiKey,
  loadAiWorkspaceState,
  runByokChatTurn,
  saveAiWorkspaceState,
  setStoredByokApiKey,
} from '../core/aiController';
import { compileProjectToFiles } from '../core/htmlCodec';
import { loadSettings } from '../core/settings';
import type { KaalonStore } from '../core/state';
import { createIcon } from './icons';

export interface AiStudioPanelController {
  element: HTMLElement;
  open: () => void;
  close: () => void;
  refresh: () => void;
}

export function createAiStudioPanel(
  store: KaalonStore,
  callbacks: {
    onOpenSettingsAi: () => void;
    onNotify: (msg: string) => void;
  }
): AiStudioPanelController {
  let wsState: AiWorkspaceState = loadAiWorkspaceState();
  let sideTab: 'chats' | 'files' | 'library' | 'memory' = 'chats';
  let openFilePath: string | null = null;
  let showKeyBar = false;
  let isSending = false;
  let composerDraft = '';

  const pageView = document.createElement('section');
  pageView.className = 'studio-section-view ai-studio-view';
  pageView.hidden = true;

  const workspaceGrid = document.createElement('div');
  workspaceGrid.className = 'ai-studio-3col';

  // Left Sidebar: Header + Segmented Nav + Body
  const sidebar = document.createElement('aside');
  sidebar.className = 'ai-studio-sidebar';

  const sideHead = document.createElement('div');
  sideHead.className = 'studio-section-side-head';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('flash', 16));
  const titleText = document.createElement('span');
  titleText.textContent = 'AI Studio';
  titleWrap.appendChild(titleText);

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'tb-btn';
  backBtn.textContent = 'Back to Editor';
  backBtn.addEventListener('click', () => close());
  sideHead.append(titleWrap, backBtn);

  const sideNavTabs = document.createElement('div');
  sideNavTabs.className = 'ai-side-tabs';

  const sideBody = document.createElement('div');
  sideBody.className = 'ai-side-body';

  sidebar.append(sideHead, sideNavTabs, sideBody);

  // Center Column: Chat Header + Messages Feed + Composer
  const centerCol = document.createElement('div');
  centerCol.className = 'ai-chat-main';

  // Right File Viewer / Editor Drawer
  const fileDrawer = document.createElement('aside');
  fileDrawer.className = 'ai-file-drawer';
  fileDrawer.hidden = true;

  workspaceGrid.append(sidebar, centerCol, fileDrawer);
  pageView.appendChild(workspaceGrid);

  function getActiveThread(): AiChatThread {
    let found = wsState.threads.find((t) => t.id === wsState.activeThreadId);
    if (!found) {
      found = {
        id: `chat-${Date.now()}`,
        title: 'Studio Session',
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      wsState.threads.unshift(found);
      wsState.activeThreadId = found.id;
    }
    return found;
  }

  function persistWorkspace(): void {
    saveAiWorkspaceState(wsState);
  }

  function appendMessage(thread: AiChatThread, msg: Omit<AiChatMessage, 'id' | 'createdAt'>): AiChatMessage {
    const full: AiChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...msg,
    };
    thread.messages.push(full);
    thread.updatedAt = full.createdAt;
    if (thread.title === 'New Chat' && msg.role === 'user') {
      thread.title = msg.content.trim().slice(0, 34) || 'Studio Chat';
    }
    persistWorkspace();
    return full;
  }

  function runSingleToolInvocation(inv: AiToolInvocation): AiActionResult {
    const res = executeControlledLocalCommand(store, inv.command, inv.arg, inv.params);
    inv.executed = true;
    inv.result = res;
    persistWorkspace();
    callbacks.onNotify(res.title);
    render();
    return res;
  }

  function handleSlashCommand(rawInput: string, thread: AiChatThread): boolean {
    const trimmed = rawInput.trim();
    if (!trimmed.startsWith('/')) return false;
    const parts = trimmed.slice(1).split(/\s+/);
    const cmd = parts[0]?.toLowerCase() || '';
    const rest = trimmed.slice(1 + cmd.length).trim();

    appendMessage(thread, { role: 'user', content: trimmed });

    if (cmd === 'clear') {
      thread.messages = [];
      persistWorkspace();
      render();
      return true;
    }

    const res = executeControlledLocalCommand(store, cmd, rest);
    appendMessage(thread, {
      role: 'assistant',
      content: `${res.ok ? 'Executed' : 'Stopped'}: **${res.title}**\n${res.detail}`,
      actions: [{ command: cmd, arg: rest || undefined, executed: true, result: res }],
    });
    callbacks.onNotify(res.title);
    render();
    return true;
  }

  function renderSidebar(): void {
    sideNavTabs.replaceChildren();
    sideBody.replaceChildren();

    const tabs: { id: typeof sideTab; label: string }[] = [
      { id: 'chats', label: 'Chats' },
      { id: 'files', label: 'Files' },
      { id: 'library', label: 'Library' },
      { id: 'memory', label: 'Memory' },
    ];
    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ai-side-tab' + (sideTab === t.id ? ' active' : '');
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        sideTab = t.id;
        renderSidebar();
      });
      sideNavTabs.appendChild(btn);
    }

    if (sideTab === 'chats') {
      const newBtn = document.createElement('button');
      newBtn.type = 'button';
      newBtn.className = 'tb-btn tb-btn-primary';
      newBtn.style.width = '100%';
      newBtn.textContent = '+ New Chat Session';
      newBtn.addEventListener('click', () => {
        const next: AiChatThread = {
          id: `chat-${Date.now()}`,
          title: 'New Chat',
          updatedAt: new Date().toISOString(),
          messages: [],
        };
        wsState.threads.unshift(next);
        wsState.activeThreadId = next.id;
        persistWorkspace();
        render();
      });
      sideBody.appendChild(newBtn);

      const list = document.createElement('div');
      list.className = 'ai-thread-list';
      for (const th of wsState.threads) {
        const row = document.createElement('div');
        row.className = 'ai-thread-row' + (th.id === wsState.activeThreadId ? ' active' : '');
        const selBtn = document.createElement('button');
        selBtn.type = 'button';
        selBtn.className = 'ai-thread-btn';
        selBtn.textContent = `${th.title} (${th.messages.length})`;
        selBtn.addEventListener('click', () => {
          wsState.activeThreadId = th.id;
          persistWorkspace();
          render();
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'layer-action-btn danger';
        delBtn.title = 'Delete thread';
        delBtn.appendChild(createIcon('trash', 12));
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          wsState.threads = wsState.threads.filter((x) => x.id !== th.id);
          if (wsState.threads.length === 0) getActiveThread();
          else if (wsState.activeThreadId === th.id) wsState.activeThreadId = wsState.threads[0].id;
          persistWorkspace();
          render();
        });
        row.append(selBtn, delBtn);
        list.appendChild(row);
      }
      sideBody.appendChild(list);
      return;
    }

    if (sideTab === 'files') {
      const openLocalBtn = document.createElement('label');
      openLocalBtn.className = 'tb-btn';
      openLocalBtn.style.width = '100%';
      openLocalBtn.style.justifyContent = 'center';
      openLocalBtn.textContent = 'Open File from Computer...';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      fileInput.hidden = true;
      fileInput.addEventListener('change', async () => {
        for (const file of Array.from(fileInput.files ?? [])) {
          const text = await file.text();
          const existingIdx = wsState.attachedFiles.findIndex((f) => f.path === file.name);
          const item = {
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            path: file.name,
            source: 'local' as const,
            content: text.slice(0, 80000),
          };
          if (existingIdx >= 0) wsState.attachedFiles[existingIdx] = item;
          else wsState.attachedFiles.push(item);
          openFilePath = file.name;
        }
        persistWorkspace();
        callbacks.onNotify('Opened file(s) into AI Studio');
        render();
      });
      openLocalBtn.appendChild(fileInput);
      sideBody.appendChild(openLocalBtn);

      const compiled = compileProjectToFiles(store.getState().project);
      const projTitle = document.createElement('div');
      projTitle.className = 'section-label';
      projTitle.textContent = `Project Bundle (${Object.keys(compiled).length} files)`;
      sideBody.appendChild(projTitle);

      const fList = document.createElement('div');
      fList.className = 'ai-file-list';
      for (const [relPath, content] of Object.entries(compiled).sort(([a], [b]) => a.localeCompare(b))) {
        const isAttached = wsState.attachedFiles.some((f) => f.path === relPath);
        const row = document.createElement('div');
        row.className = 'ai-file-row' + (openFilePath === relPath ? ' active' : '');
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'ai-file-name-btn';
        openBtn.textContent = relPath;
        openBtn.title = `Open ${relPath}`;
        openBtn.addEventListener('click', () => {
          openFilePath = relPath;
          renderFileDrawer();
          renderSidebar();
        });
        const attBtn = document.createElement('button');
        attBtn.type = 'button';
        attBtn.className = 'layers-tool-btn';
        attBtn.style.flex = '0 0 auto';
        attBtn.textContent = isAttached ? 'Pinned' : 'Attach';
        attBtn.addEventListener('click', () => {
          if (isAttached) {
            wsState.attachedFiles = wsState.attachedFiles.filter((f) => f.path !== relPath);
          } else {
            wsState.attachedFiles.push({
              id: `proj-${relPath}`,
              path: relPath,
              source: 'project',
              content: content.slice(0, 80000),
            });
          }
          persistWorkspace();
          render();
        });
        row.append(openBtn, attBtn);
        fList.appendChild(row);
      }
      sideBody.appendChild(fList);
      return;
    }

    if (sideTab === 'library') {
      const lbl = document.createElement('div');
      lbl.className = 'section-label';
      lbl.textContent = 'Blueprints & Direct Actions';
      sideBody.appendChild(lbl);

      for (const bp of AI_BLUEPRINT_LIBRARY) {
        const card = document.createElement('div');
        card.className = 'ai-blueprint-card';
        const cat = document.createElement('span');
        cat.className = 'ai-bp-cat';
        cat.textContent = bp.category;
        const ttl = document.createElement('strong');
        ttl.textContent = bp.title;
        const desc = document.createElement('p');
        desc.textContent = bp.prompt;
        const btns = document.createElement('div');
        btns.className = 'ai-bp-actions';

        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = 'layers-tool-btn';
        useBtn.textContent = 'Load Prompt';
        useBtn.addEventListener('click', () => {
          composerDraft = bp.prompt;
          renderCenter();
        });
        btns.appendChild(useBtn);

        if (bp.directCommand) {
          const dc = bp.directCommand;
          const runNowBtn = document.createElement('button');
          runNowBtn.type = 'button';
          runNowBtn.className = 'tb-btn tb-btn-primary';
          runNowBtn.textContent = 'Run Now';
          runNowBtn.addEventListener('click', () => {
            const res = executeControlledLocalCommand(store, dc.cmd, dc.arg);
            const th = getActiveThread();
            appendMessage(th, {
              role: 'assistant',
              content: `Blueprint "${bp.title}": ${res.title}\n${res.detail}`,
              actions: [{ command: dc.cmd, arg: dc.arg, executed: true, result: res }],
            });
            callbacks.onNotify(res.title);
            render();
          });
          btns.appendChild(runNowBtn);
        }

        card.append(cat, ttl, desc, btns);
        sideBody.appendChild(card);
      }
      return;
    }

    // Memory Tab: Context budget + Persistent Memory Bank
    const budgetWrap = document.createElement('div');
    budgetWrap.className = 'ent-card';
    const bLbl = document.createElement('strong');
    bLbl.textContent = 'Context Memory Budget';
    const bSel = document.createElement('select');
    bSel.className = 'prop-select';
    bSel.ariaLabel = 'Context window budget';
    for (const val of [32000, 64000, 128000, 200000]) {
      const opt = document.createElement('option');
      opt.value = String(val);
      opt.textContent = `${Math.round(val / 1000)}K chars (~${Math.round(val / 4000)}K tokens)`;
      opt.selected = wsState.contextBudgetChars === val;
      bSel.appendChild(opt);
    }
    bSel.addEventListener('change', () => {
      wsState.contextBudgetChars = Number(bSel.value) || 128000;
      persistWorkspace();
      renderCenter();
    });
    budgetWrap.append(bLbl, bSel);

    const addMemForm = document.createElement('form');
    addMemForm.className = 'ent-card';
    const memHead = document.createElement('strong');
    memHead.textContent = 'Add Persistent Memory Note';
    const memTitle = document.createElement('input');
    memTitle.type = 'text';
    memTitle.className = 'prop-input';
    memTitle.placeholder = 'Rule title (e.g. Brand Colors)';
    const memBody = document.createElement('textarea');
    memBody.className = 'prop-textarea';
    memBody.rows = 3;
    memBody.placeholder = 'Persistent instructions remembered across all chats...';
    const memSaveBtn = document.createElement('button');
    memSaveBtn.type = 'submit';
    memSaveBtn.className = 'tb-btn tb-btn-primary';
    memSaveBtn.textContent = 'Pin to Memory';
    addMemForm.append(memHead, memTitle, memBody, memSaveBtn);
    addMemForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!memBody.value.trim()) return;
      wsState.memoryNotes.unshift({
        id: `mem-${Date.now()}`,
        title: memTitle.value.trim() || 'Project Rule',
        content: memBody.value.trim(),
        pinned: true,
        updatedAt: new Date().toISOString(),
      });
      persistWorkspace();
      callbacks.onNotify('Saved note to AI Memory Bank');
      render();
    });

    sideBody.append(budgetWrap, addMemForm);

    for (const note of wsState.memoryNotes) {
      const nCard = document.createElement('div');
      nCard.className = 'ai-memory-note';
      const nTop = document.createElement('div');
      nTop.className = 'ent-row-between';
      const nt = document.createElement('strong');
      nt.textContent = note.title;
      const nActs = document.createElement('div');
      nActs.className = 'topbar-group';
      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'layers-tool-btn';
      pinBtn.textContent = note.pinned ? 'Pinned' : 'Muted';
      pinBtn.addEventListener('click', () => {
        note.pinned = !note.pinned;
        persistWorkspace();
        render();
      });
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'layer-action-btn danger';
      delBtn.appendChild(createIcon('trash', 11));
      delBtn.addEventListener('click', () => {
        wsState.memoryNotes = wsState.memoryNotes.filter((m) => m.id !== note.id);
        persistWorkspace();
        render();
      });
      nActs.append(pinBtn, delBtn);
      nTop.append(nt, nActs);
      const nb = document.createElement('p');
      nb.textContent = note.content;
      nCard.append(nTop, nb);
      sideBody.appendChild(nCard);
    }
  }

  function renderCenter(): void {
    centerCol.replaceChildren();
    const perms = loadSettings().aiPermissions;
    const thread = getActiveThread();
    const contextText = buildRichProjectContext(
      store,
      wsState.memoryNotes,
      wsState.attachedFiles,
      wsState.contextBudgetChars
    );

    // Header bar
    const headBar = document.createElement('div');
    headBar.className = 'ai-chat-header';
    const headLeft = document.createElement('div');
    headLeft.className = 'ai-chat-head-left';
    const chatTitle = document.createElement('strong');
    chatTitle.textContent = thread.title;
    const provTag = document.createElement('span');
    provTag.className = 'ai-provider-pill';
    provTag.textContent = !perms.enabled
      ? 'AI Disabled'
      : `${perms.provider.toUpperCase()} | ${perms.model || 'default'} (${perms.fullControl ? 'Full Studio Access' : 'Scoped Locks'})`;
    const ctxTag = document.createElement('span');
    ctxTag.className = 'ai-ctx-meter';
    ctxTag.textContent = `Context ${(contextText.length / 1000).toFixed(1)}k / ${Math.round(wsState.contextBudgetChars / 1000)}k chars`;
    headLeft.append(chatTitle, provTag, ctxTag);

    const headRight = document.createElement('div');
    headRight.className = 'topbar-group';
    const keyToggleBtn = document.createElement('button');
    keyToggleBtn.type = 'button';
    keyToggleBtn.className = 'tb-btn';
    keyToggleBtn.textContent = showKeyBar ? 'Hide Key' : 'API Key';
    keyToggleBtn.addEventListener('click', () => {
      showKeyBar = !showKeyBar;
      renderCenter();
    });
    const permsBtn = document.createElement('button');
    permsBtn.type = 'button';
    permsBtn.className = 'tb-btn';
    permsBtn.textContent = 'Limits';
    permsBtn.addEventListener('click', () => callbacks.onOpenSettingsAi());
    headRight.append(keyToggleBtn, permsBtn);
    headBar.append(headLeft, headRight);
    centerCol.appendChild(headBar);

    if (showKeyBar) {
      const keyBar = document.createElement('div');
      keyBar.className = 'ai-byok-inline-bar';
      const keyIn = document.createElement('input');
      keyIn.type = 'password';
      keyIn.className = 'prop-input';
      keyIn.placeholder =
        perms.provider === 'ollama'
          ? 'Local Ollama needs no API key'
          : 'Enter BYOK API key (kept locally in session/localStorage)...';
      keyIn.value = getStoredByokApiKey(perms.apiKeyStorageKey);
      const remLbl = document.createElement('label');
      remLbl.className = 'ai-persist-lbl';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      remLbl.append(chk, 'Save locally');
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'tb-btn tb-btn-primary';
      saveBtn.textContent = 'Apply Key';
      saveBtn.addEventListener('click', () => {
        setStoredByokApiKey(keyIn.value, chk.checked, perms.apiKeyStorageKey);
        showKeyBar = false;
        callbacks.onNotify(keyIn.value.trim() ? 'Saved BYOK key' : 'Cleared BYOK key');
        renderCenter();
      });
      keyBar.append(keyIn, remLbl, saveBtn);
      centerCol.appendChild(keyBar);
    }

    // Attached files strip
    if (wsState.attachedFiles.length > 0) {
      const attBar = document.createElement('div');
      attBar.className = 'ai-attached-strip';
      for (const f of wsState.attachedFiles) {
        const chip = document.createElement('div');
        chip.className = 'ai-attached-chip';
        const nm = document.createElement('button');
        nm.type = 'button';
        nm.className = 'ai-attached-open';
        nm.textContent = f.path;
        nm.addEventListener('click', () => {
          openFilePath = f.path;
          renderFileDrawer();
        });
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'ai-attached-rm';
        rm.textContent = '×';
        rm.title = 'Detach file from context';
        rm.addEventListener('click', () => {
          wsState.attachedFiles = wsState.attachedFiles.filter((x) => x.path !== f.path);
          persistWorkspace();
          render();
        });
        chip.append(nm, rm);
        attBar.appendChild(chip);
      }
      centerCol.appendChild(attBar);
    }

    // Messages feed
    const feed = document.createElement('div');
    feed.className = 'ai-chat-feed';

    if (thread.messages.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'ai-chat-empty';
      const h = document.createElement('h3');
      h.textContent = 'Kaalon AI Engineer';
      const p = document.createElement('p');
      p.textContent =
        'Chat with full project context, inspect attached code files, pin long-term specs in Memory, or run direct studio commands like /add-section sec-medium-editorial-feed, /seed-mock-collection forum-threads, /apply-ui-chrome medium-editorial, or /autofix-diagnostics.';
      const quickRow = document.createElement('div');
      quickRow.className = 'ai-quick-chips';
      for (const qCmd of [
        '/autofix-diagnostics',
        '/security-audit',
        '/add-section sec-medium-editorial-feed',
        '/seed-mock-collection forum-threads',
        '/apply-ui-chrome medium-editorial',
      ]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ai-quick-chip';
        btn.textContent = qCmd;
        btn.addEventListener('click', () => {
          handleSlashCommand(qCmd, thread);
        });
        quickRow.appendChild(btn);
      }
      empty.append(h, p, quickRow);
      feed.appendChild(empty);
    } else {
      for (const msg of thread.messages) {
        const bubble = document.createElement('div');
        bubble.className = `ai-msg ai-msg-${msg.role}`;
        const roleRow = document.createElement('div');
        roleRow.className = 'ai-msg-meta';
        roleRow.textContent = msg.role === 'user' ? 'You' : 'Kaalon AI';
        const textBody = document.createElement('pre');
        textBody.className = 'ai-msg-text';
        textBody.textContent = msg.content;
        bubble.append(roleRow, textBody);

        if (msg.actions && msg.actions.length > 0) {
          const actBox = document.createElement('div');
          actBox.className = 'ai-msg-actions';
          for (const act of msg.actions) {
            const actRow = document.createElement('div');
            actRow.className = 'ai-action-chip';
            const lbl = document.createElement('span');
            lbl.textContent = `${act.command}${act.arg ? ` ${act.arg}` : ''}`;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tb-btn ' + (act.executed ? '' : 'tb-btn-primary');
            btn.textContent = act.executed
              ? act.result?.ok
                ? 'Applied'
                : 'Blocked'
              : 'Execute';
            btn.addEventListener('click', () => runSingleToolInvocation(act));
            actRow.append(lbl, btn);
            actBox.appendChild(actRow);
          }
          bubble.appendChild(actBox);
        }
        feed.appendChild(bubble);
      }
    }
    centerCol.appendChild(feed);

    // Bottom Composer
    const composer = document.createElement('form');
    composer.className = 'ai-composer';
    const inp = document.createElement('textarea');
    inp.className = 'ai-composer-input';
    inp.rows = 3;
    inp.placeholder = 'Ask AI to edit pages, write CSS/JS, wire logic, or run a /command directly (Ctrl+Enter to send)...';
    inp.value = composerDraft;
    inp.addEventListener('input', () => {
      composerDraft = inp.value;
    });

    const compFooter = document.createElement('div');
    compFooter.className = 'ai-composer-footer';

    const autoExecLbl = document.createElement('label');
    autoExecLbl.className = 'ai-persist-lbl';
    const autoChk = document.createElement('input');
    autoChk.type = 'checkbox';
    autoChk.checked = wsState.autoExecuteActions;
    autoChk.addEventListener('change', () => {
      wsState.autoExecuteActions = autoChk.checked;
      persistWorkspace();
    });
    autoExecLbl.append(autoChk, 'Auto-apply action blocks');

    const compBtns = document.createElement('div');
    compBtns.className = 'topbar-group';
    const attachOpenBtn = document.createElement('button');
    attachOpenBtn.type = 'button';
    attachOpenBtn.className = 'tb-btn';
    attachOpenBtn.textContent = 'Files';
    attachOpenBtn.addEventListener('click', () => {
      sideTab = 'files';
      renderSidebar();
    });

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'tb-btn tb-btn-primary';
    sendBtn.disabled = isSending;
    sendBtn.textContent = isSending ? 'Thinking...' : 'Send';

    compBtns.append(attachOpenBtn, sendBtn);
    compFooter.append(autoExecLbl, compBtns);
    composer.append(inp, compFooter);

    const submitTurn = async () => {
      const prompt = inp.value.trim();
      if (!prompt || isSending) return;
      composerDraft = '';

      if (handleSlashCommand(prompt, thread)) return;

      appendMessage(thread, { role: 'user', content: prompt });
      isSending = true;
      renderCenter();

      const historyPayload = thread.messages
        .filter((m): m is AiChatMessage & { role: 'user' | 'assistant' } => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role, content: m.content }));

      const richCtx = buildRichProjectContext(
        store,
        wsState.memoryNotes,
        wsState.attachedFiles,
        wsState.contextBudgetChars
      );
      const reply = await runByokChatTurn(historyPayload, richCtx);
      const actions = reply.actions;
      if (wsState.autoExecuteActions && actions.length > 0) {
        for (const act of actions) {
          act.result = executeControlledLocalCommand(store, act.command, act.arg, act.params);
          act.executed = true;
        }
      }
      appendMessage(thread, {
        role: 'assistant',
        content: reply.ok ? reply.text : `[${reply.title}] ${reply.text}`,
        actions,
      });
      isSending = false;
      render();
    };

    composer.addEventListener('submit', (e) => {
      e.preventDefault();
      void submitTurn();
    });
    inp.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        void submitTurn();
      }
    });

    centerCol.appendChild(composer);
    requestAnimationFrame(() => {
      feed.scrollTop = feed.scrollHeight;
    });
  }

  function renderFileDrawer(): void {
    fileDrawer.replaceChildren();
    if (!openFilePath) {
      fileDrawer.hidden = true;
      return;
    }

    const compiled = compileProjectToFiles(store.getState().project);
    const localMatch = wsState.attachedFiles.find((f) => f.path === openFilePath);
    const initialContent = compiled[openFilePath] ?? localMatch?.content ?? '';

    fileDrawer.hidden = false;
    const head = document.createElement('div');
    head.className = 'ai-drawer-head';
    const title = document.createElement('strong');
    title.textContent = openFilePath;
    const closeDrawer = document.createElement('button');
    closeDrawer.type = 'button';
    closeDrawer.className = 'tb-btn tb-flat';
    closeDrawer.textContent = 'Close';
    closeDrawer.addEventListener('click', () => {
      openFilePath = null;
      renderFileDrawer();
      renderSidebar();
    });
    head.append(title, closeDrawer);

    const editor = document.createElement('textarea');
    editor.className = 'ai-file-editor';
    editor.value = initialContent;
    editor.ariaLabel = `Edit ${openFilePath}`;

    const foot = document.createElement('div');
    foot.className = 'ai-drawer-foot';
    const attachBtn = document.createElement('button');
    attachBtn.type = 'button';
    attachBtn.className = 'tb-btn';
    attachBtn.textContent = 'Attach to Chat';
    attachBtn.addEventListener('click', () => {
      const idx = wsState.attachedFiles.findIndex((f) => f.path === openFilePath);
      const item = {
        id: `open-${openFilePath}`,
        path: openFilePath!,
        source: (openFilePath! in compiled ? 'project' : 'local') as 'project' | 'local',
        content: editor.value.slice(0, 80000),
      };
      if (idx >= 0) wsState.attachedFiles[idx] = item;
      else wsState.attachedFiles.push(item);
      persistWorkspace();
      callbacks.onNotify(`Attached ${openFilePath} to chat context`);
      renderCenter();
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'tb-btn tb-btn-primary';
    saveBtn.textContent = 'Save to Project';
    saveBtn.addEventListener('click', () => {
      const res = executeControlledLocalCommand(store, 'write-project-file', openFilePath!, {
        path: openFilePath!,
        content: editor.value,
      });
      callbacks.onNotify(res.title);
      render();
    });

    foot.append(attachBtn, saveBtn);
    fileDrawer.append(head, editor, foot);
  }

  function render(): void {
    renderSidebar();
    renderCenter();
    renderFileDrawer();
  }

  function refresh(): void {
    if (store.getState().studioView !== 'ai') return;
    render();
  }

  function open(): void {
    render();
    store.setStudioView('ai');
  }

  function close(): void {
    store.setStudioView('editor');
  }

  window.addEventListener('kaalon:ai-action', (ev) => {
    if (store.getState().studioView !== 'ai') return;
    const action = (ev as CustomEvent<{ action?: string }>).detail?.action;
    if (action === 'new-session') {
      const next: AiChatThread = {
        id: `chat-${Date.now()}`,
        title: 'New Chat',
        updatedAt: new Date().toISOString(),
        messages: [],
      };
      wsState.threads.unshift(next);
      wsState.activeThreadId = next.id;
      persistWorkspace();
      render();
    } else if (action === 'focus-prompt') {
      centerCol.querySelector<HTMLTextAreaElement>('.ai-composer-input')?.focus();
    }
  });

  return { element: pageView, open, close, refresh };
}
