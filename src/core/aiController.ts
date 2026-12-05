import { createBlockNode, createSectionNode } from './blocks';
import { applyAllSafeDiagnosticFixes, validateProject } from './diagnostics';
import { createMockCollection, UI_CHROME_PRESETS } from './enterpriseSuite';
import { applyAllSafeLogicFixes } from './logicCorrector';
import { applySecurityAutoFixes, scanProjectSecurity } from './securityScanner';
import { type AiPermissions, type AiProviderKind, loadSettings } from './settings';
import type { KaalonStore } from './state';
import type { CanvasNode, LogicBlockKind } from './types';

export type AiCapabilityKey =
  | 'allowCanvasEdits'
  | 'allowStyleEdits'
  | 'allowPageMutations'
  | 'allowLogicMutations'
  | 'allowCodeInjection'
  | 'allowBackendScaffold'
  | 'allowSecurityChanges'
  | 'allowTerminalCommands'
  | 'allowDeleteActions'
  | 'allowBrandStudioEdits';

export interface AiActionResult {
  ok: boolean;
  blockedByPermission?: AiCapabilityKey | 'enabled';
  title: string;
  detail: string;
}

export interface AiToolInvocation {
  command: string;
  arg?: string;
  params?: Record<string, string>;
  executed?: boolean;
  result?: AiActionResult;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  actions?: AiToolInvocation[];
}

export interface AiChatThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiChatMessage[];
}

export interface AiMemoryNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

export interface AiAttachedFile {
  id: string;
  path: string;
  source: 'project' | 'local';
  content: string;
}

export interface AiWorkspaceState {
  threads: AiChatThread[];
  activeThreadId: string;
  memoryNotes: AiMemoryNote[];
  attachedFiles: AiAttachedFile[];
  contextBudgetChars: number;
  autoExecuteActions: boolean;
}

export interface AiBlueprintItem {
  id: string;
  title: string;
  category: string;
  prompt: string;
  directCommand?: { cmd: string; arg?: string };
}

export const AI_BLUEPRINT_LIBRARY: AiBlueprintItem[] = [
  {
    id: 'bp-medium-feed',
    title: 'Insert Editorial Publication Story Feed',
    category: 'Editorial Layout',
    prompt: 'Add a clean two-column editorial publication feed section with topic tabs, author bylines, and staff picks sidebar, then seed mock editorial stories.',
    directCommand: { cmd: 'add-section', arg: 'sec-medium-editorial-feed' },
  },
  {
    id: 'bp-forum-hub',
    title: 'Insert Community Discussion Forum Hub',
    category: 'Forum Layout',
    prompt: 'Add a community forum hub section with upvote buttons, category filters, and reply composer, and seed forum threads mock data.',
    directCommand: { cmd: 'add-section', arg: 'sec-forum-community-hub' },
  },
  {
    id: 'bp-wattpad-shelf',
    title: 'Insert Serialized Fiction Shelf',
    category: 'Serialized Layout',
    prompt: 'Insert a serialized book shelf and chapter switcher section with serialized fiction mock book collections.',
    directCommand: { cmd: 'add-section', arg: 'sec-wattpad-serialized-shelf' },
  },
  {
    id: 'bp-ui-chrome-medium',
    title: 'Apply Editorial Scrollbar, Dialog & Toast',
    category: 'UI Chrome',
    prompt: 'Configure thin editorial scrollbar, blurred dialog overlay, and clean bottom-center pill toasts.',
    directCommand: { cmd: 'apply-ui-chrome', arg: 'medium-editorial' },
  },
  {
    id: 'bp-seed-stories',
    title: 'Seed Editorial Stories Collection',
    category: 'Database & Mock',
    prompt: 'Seed the medium-stories mock/DB collection so data/stories.json and __KAALON_CMS__.stories are ready.',
    directCommand: { cmd: 'seed-mock-collection', arg: 'medium-stories' },
  },
  {
    id: 'bp-audit-repair',
    title: 'Run Full Bug, Logic & Security Repair',
    category: 'Diagnostics',
    prompt: 'Scan the whole site for layout bugs, broken logic targets, and security warnings, then apply safe fixes.',
    directCommand: { cmd: 'autofix-diagnostics' },
  },
];

const BYOK_KEY_SESSION_STORAGE = 'kaalon_byok_llm_key';
const AI_WORKSPACE_STORAGE_KEY = 'kaalon.ai.workspace.v2';

export function getStoredByokApiKey(storageKey?: string): string {
  const k = storageKey || BYOK_KEY_SESSION_STORAGE;
  if (typeof sessionStorage !== 'undefined') {
    const s = sessionStorage.getItem(k);
    if (s) return s;
  }
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(k) || '';
  }
  return '';
}

export function setStoredByokApiKey(value: string, persistLocal = false, storageKey?: string): void {
  const k = storageKey || BYOK_KEY_SESSION_STORAGE;
  const clean = value.trim();
  if (typeof sessionStorage !== 'undefined') {
    if (clean) sessionStorage.setItem(k, clean);
    else sessionStorage.removeItem(k);
  }
  if (typeof localStorage !== 'undefined') {
    if (persistLocal && clean) localStorage.setItem(k, clean);
    else localStorage.removeItem(k);
  }
}

export function isAiCapabilityAllowed(
  cap: AiCapabilityKey,
  perms: AiPermissions = loadSettings().aiPermissions
): boolean {
  if (!perms.enabled) return false;
  if (perms.fullControl) return true;
  return Boolean(perms[cap]);
}

function makeDefaultWorkspaceState(): AiWorkspaceState {
  const threadId = 'chat-main';
  return {
    threads: [
      {
        id: threadId,
        title: 'Studio Session',
        updatedAt: new Date().toISOString(),
        messages: [],
      },
    ],
    activeThreadId: threadId,
    memoryNotes: [],
    attachedFiles: [],
    contextBudgetChars: 128000,
    autoExecuteActions: false,
  };
}

export function loadAiWorkspaceState(): AiWorkspaceState {
  try {
    if (typeof localStorage === 'undefined') return makeDefaultWorkspaceState();
    const raw = localStorage.getItem(AI_WORKSPACE_STORAGE_KEY);
    if (!raw) return makeDefaultWorkspaceState();
    const parsed = JSON.parse(raw) as Partial<AiWorkspaceState>;
    const threads = Array.isArray(parsed.threads) && parsed.threads.length > 0
      ? parsed.threads
      : makeDefaultWorkspaceState().threads;
    const activeThreadId =
      parsed.activeThreadId && threads.some((t) => t.id === parsed.activeThreadId)
        ? parsed.activeThreadId
        : threads[0].id;
    return {
      threads,
      activeThreadId,
      memoryNotes: Array.isArray(parsed.memoryNotes) ? parsed.memoryNotes : [],
      attachedFiles: Array.isArray(parsed.attachedFiles) ? parsed.attachedFiles : [],
      contextBudgetChars: Math.max(8000, Math.min(200000, Number(parsed.contextBudgetChars) || 128000)),
      autoExecuteActions: Boolean(parsed.autoExecuteActions),
    };
  } catch {
    return makeDefaultWorkspaceState();
  }
}

export function saveAiWorkspaceState(state: AiWorkspaceState): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const trimmedThreads = state.threads.slice(0, 24).map((t) => ({
      ...t,
      messages: t.messages.slice(-80),
    }));
    localStorage.setItem(
      AI_WORKSPACE_STORAGE_KEY,
      JSON.stringify({ ...state, threads: trimmedThreads })
    );
  } catch {
    // ignore storage quota errors gracefully
  }
}

function permissionDenied(cap: AiCapabilityKey, reason: string): AiActionResult {
  return {
    ok: false,
    blockedByPermission: cap,
    title: 'Blocked by AI Control Settings',
    detail: reason,
  };
}

export function executeControlledLocalCommand(
  store: KaalonStore,
  commandId: string,
  extraArg?: string,
  params?: Record<string, string>
): AiActionResult {
  const perms = loadSettings().aiPermissions;

  if (!perms.enabled) {
    return {
      ok: false,
      blockedByPermission: 'enabled',
      title: 'AI Control Disabled',
      detail: 'Enable AI Studio controls in Settings -> AI Control & Limits.',
    };
  }

  const cmd = commandId.trim().toLowerCase();

  if (cmd === 'add-section' || cmd === 'add-element') {
    if (!isAiCapabilityAllowed('allowCanvasEdits', perms)) {
      return permissionDenied('allowCanvasEdits', 'Canvas and element edits are locked in Settings -> AI Control & Limits.');
    }
    const targetId = extraArg?.trim() || (cmd === 'add-section' ? 'hero-split' : 'paragraph');
    const node =
      cmd === 'add-section'
        ? createSectionNode(targetId) ?? createBlockNode(targetId)
        : createBlockNode(targetId) ?? createSectionNode(targetId);
    if (!node) {
      return { ok: false, title: 'Unknown Block/Section ID', detail: `No block or section matched "${targetId}".` };
    }
    const parentId = params?.parentId?.trim() || undefined;
    store.insertNode(node, parentId);
    return { ok: true, title: `Inserted "${node.label}"`, detail: `Added "${targetId}" onto active page.` };
  }

  if (cmd === 'update-node-text') {
    if (!isAiCapabilityAllowed('allowCanvasEdits', perms)) {
      return permissionDenied('allowCanvasEdits', 'Canvas edits are locked in Settings -> AI Control & Limits.');
    }
    const nodeId = (params?.nodeId || store.getState().selectedNodeId || '').trim();
    const text = params?.text ?? extraArg ?? '';
    if (!nodeId) return { ok: false, title: 'Missing Target Element', detail: 'Select an element or specify nodeId.' };
    store.updateNodeText(nodeId, text);
    return { ok: true, title: 'Updated element text', detail: `Set text on "${nodeId}".` };
  }

  if (cmd === 'update-node-style') {
    if (!isAiCapabilityAllowed('allowStyleEdits', perms)) {
      return permissionDenied('allowStyleEdits', 'Style edits are locked in Settings -> AI Control & Limits.');
    }
    const nodeId = (params?.nodeId || store.getState().selectedNodeId || '').trim();
    const prop = (params?.prop || '').trim();
    const value = params?.value ?? '';
    if (!nodeId || !prop) {
      return { ok: false, title: 'Missing Style Arguments', detail: 'Provide nodeId, prop, and value.' };
    }
    const vp = params?.viewport === 'tablet' || params?.viewport === 'mobile' ? params.viewport : store.getState().viewportMode;
    store.updateNodeStyle(nodeId, vp, prop, value);
    return { ok: true, title: `Updated ${prop}`, detail: `Set ${prop}: ${value} on "${nodeId}".` };
  }

  if (cmd === 'delete-node') {
    if (!isAiCapabilityAllowed('allowDeleteActions', perms)) {
      return permissionDenied('allowDeleteActions', 'Delete actions are locked in Settings -> AI Control & Limits.');
    }
    const nodeId = (extraArg || params?.nodeId || store.getState().selectedNodeId || '').trim();
    if (!nodeId) return { ok: false, title: 'Missing Node ID', detail: 'Select an element to delete.' };
    store.removeNode(nodeId);
    return { ok: true, title: 'Removed element', detail: `Deleted node "${nodeId}" (Ctrl+Z to undo).` };
  }

  if (cmd === 'fix-logic') {
    if (!isAiCapabilityAllowed('allowLogicMutations', perms)) {
      return permissionDenied('allowLogicMutations', 'Visual Logic modifications are locked in Settings -> AI Control & Limits.');
    }
    let count = 0;
    const activeId = store.getState().activePageId;
    store.applyProjectMutator((draft) => {
      count = applyAllSafeLogicFixes(draft, activeId);
    });
    return {
      ok: true,
      title: count > 0 ? `Auto-fixed ${count} logic issue(s)` : 'Logic is already clean',
      detail: count > 0 ? 'Bound missing element targets and upgraded insecure URLs.' : 'Zero safe auto-fixes needed.',
    };
  }

  if (cmd === 'add-logic-stack') {
    if (!isAiCapabilityAllowed('allowLogicMutations', perms)) {
      return permissionDenied('allowLogicMutations', 'Visual Logic mutations are locked in Settings -> AI Control & Limits.');
    }
    const name = params?.name || extraArg || 'AI Trigger';
    const eventKind = (params?.eventKind || 'event-click') as LogicBlockKind;
    const targetId = params?.targetId || '';
    const actionKind = (params?.actionKind || 'ui-show-custom-toast') as LogicBlockKind;
    const stackId = store.addLogicStack(name, eventKind, targetId ? { targetId } : {});
    if (actionKind) {
      store.insertLogicBlockAt(stackId, actionKind, params?.message ? { message: params.message } : {});
    }
    return { ok: true, title: `Added logic stack "${name}"`, detail: `${eventKind} -> ${actionKind}` };
  }

  if (cmd === 'seed-mock-collection') {
    if (!isAiCapabilityAllowed('allowBackendScaffold', perms) && !isAiCapabilityAllowed('allowCanvasEdits', perms)) {
      return permissionDenied('allowBackendScaffold', 'Collection seeding is locked in Settings -> AI Control & Limits.');
    }
    const rawTpl = (extraArg || params?.template || 'medium-stories').trim();
    const validId =
      rawTpl === 'forum-threads' ||
      rawTpl === 'wattpad-books' ||
      rawTpl === 'authors-members' ||
      rawTpl === 'commerce-products'
        ? rawTpl
        : 'medium-stories';
    const col = createMockCollection(validId);
    store.upsertCmsCollection(col);
    return {
      ok: true,
      title: `Seeded "${col.name}"`,
      detail: `Created data/${col.slug}.json with ${col.items.length} sample entries.`,
    };
  }

  if (cmd === 'apply-ui-chrome') {
    if (!isAiCapabilityAllowed('allowStyleEdits', perms)) {
      return permissionDenied('allowStyleEdits', 'UI Chrome / styling changes are locked in Settings -> AI Control & Limits.');
    }
    const presetId = (extraArg || params?.preset || 'medium-editorial').trim();
    const preset = UI_CHROME_PRESETS.find((p) => p.id === presetId) ?? UI_CHROME_PRESETS[0];
    store.setUiChrome(preset.chrome);
    return {
      ok: true,
      title: `Applied UI Chrome "${preset.label}"`,
      detail: 'Updated site scrollbar, custom dialog overlay, toast, and selection styling.',
    };
  }

  if (cmd === 'write-project-file') {
    if (!isAiCapabilityAllowed('allowCodeInjection', perms)) {
      return permissionDenied('allowCodeInjection', 'Code & file writes are locked in Settings -> AI Control & Limits.');
    }
    const relPath = (params?.path || extraArg || '').trim();
    const content = params?.content ?? '';
    if (!relPath) return { ok: false, title: 'Missing File Path', detail: 'Specify relative path (e.g. robots.txt or styles.css).' };
    if (relPath === 'styles.css') {
      store.applyProjectMutator((draft) => {
        draft.customCss = content;
      });
    } else if (relPath === 'app.js') {
      store.applyProjectMutator((draft) => {
        draft.customJs = content;
      });
    } else {
      store.setProjectFile(relPath, content);
    }
    return { ok: true, title: `Updated "${relPath}"`, detail: `Wrote ${content.length} characters into project bundle.` };
  }

  if (cmd === 'inject-custom-css') {
    if (!isAiCapabilityAllowed('allowCodeInjection', perms)) {
      return permissionDenied('allowCodeInjection', 'Custom CSS edits are locked in Settings -> AI Control & Limits.');
    }
    const css = (params?.css || extraArg || '').trim();
    if (!css) return { ok: false, title: 'Empty CSS', detail: 'Provide CSS snippet to append.' };
    store.applyProjectMutator((draft) => {
      draft.customCss = draft.customCss ? `${draft.customCss.trim()}\n\n${css}` : css;
    });
    return { ok: true, title: 'Appended Custom CSS', detail: `Added ${css.length} characters to project custom CSS.` };
  }

  if (cmd === 'inject-custom-js') {
    if (!isAiCapabilityAllowed('allowCodeInjection', perms)) {
      return permissionDenied('allowCodeInjection', 'Custom JS edits are locked in Settings -> AI Control & Limits.');
    }
    const js = (params?.js || extraArg || '').trim();
    if (!js) return { ok: false, title: 'Empty JS', detail: 'Provide JS snippet to append.' };
    store.applyProjectMutator((draft) => {
      draft.customJs = draft.customJs ? `${draft.customJs.trim()}\n\n${js}` : js;
    });
    return { ok: true, title: 'Appended Custom JS', detail: `Added ${js.length} characters to project custom JS.` };
  }

  if (cmd === 'run-diagnostics') {
    const diags = validateProject(store.getState().project);
    const errs = diags.filter((d) => d.severity === 'error').length;
    const warns = diags.filter((d) => d.severity === 'warning').length;
    return {
      ok: true,
      title: `Diagnostics: ${errs} error(s), ${warns} warning(s)`,
      detail: diags.slice(0, 5).map((d) => `[${d.severity.toUpperCase()}] ${d.title}`).join(' | ') || 'Zero layout, structure, accessibility, or logic issues found.',
    };
  }

  if (cmd === 'autofix-diagnostics') {
    if (!isAiCapabilityAllowed('allowCanvasEdits', perms) && !isAiCapabilityAllowed('allowLogicMutations', perms)) {
      return permissionDenied('allowCanvasEdits', 'Auto-repair edits are locked in Settings -> AI Control & Limits.');
    }
    let count = 0;
    const activeId = store.getState().activePageId;
    store.applyProjectMutator((draft) => {
      count += applyAllSafeDiagnosticFixes(draft);
      count += applyAllSafeLogicFixes(draft, activeId);
    });
    return {
      ok: true,
      title: count > 0 ? `Resolved ${count} issue(s) safely` : 'All safe checks are already clean',
      detail: 'Applied verified non-destructive fixes with regression checking.',
    };
  }

  if (cmd === 'security-audit' || cmd === 'security-autofix') {
    if (cmd === 'security-autofix' && !isAiCapabilityAllowed('allowSecurityChanges', perms)) {
      return permissionDenied('allowSecurityChanges', 'Security auto-remediation is locked in Settings -> AI Control & Limits.');
    }
    if (cmd === 'security-audit') {
      const findings = scanProjectSecurity(store.getState().project);
      return {
        ok: true,
        title: `Security scan found ${findings.length} item(s)`,
        detail: findings.slice(0, 4).map((f) => `[${f.severity}] ${f.title}`).join(' | ') || 'No static vulnerabilities detected.',
      };
    }
    let summary: string[] = [];
    store.applyProjectMutator((draft) => {
      summary = applySecurityAutoFixes(draft).summary;
    });
    return {
      ok: true,
      title: `Applied ${summary.length} security fix(es)`,
      detail: summary.join(' | ') || 'Project already hardened.',
    };
  }

  if (cmd === 'add-page') {
    if (!isAiCapabilityAllowed('allowPageMutations', perms)) {
      return permissionDenied('allowPageMutations', 'Page additions or deletions are locked in Settings -> AI Control & Limits.');
    }
    const name = extraArg?.trim() || 'New Page';
    store.addPage(name);
    return { ok: true, title: `Created page "${name}"`, detail: 'Added page and switched canvas focus.' };
  }

  if (cmd === 'switch-page') {
    const query = (extraArg || params?.page || '').trim().toLowerCase();
    const target = store.getState().project.pages.find(
      (p) => p.id === query || p.filename.toLowerCase() === query || p.name.toLowerCase() === query
    );
    if (!target) return { ok: false, title: 'Page Not Found', detail: `No page matched "${extraArg}".` };
    store.setActivePage(target.id);
    return { ok: true, title: `Switched to "${target.name}"`, detail: target.filename };
  }

  return {
    ok: false,
    title: 'Unknown Command',
    detail: `Unsupported command "${commandId}".`,
  };
}

function summarizeTree(node: CanvasNode, depth = 0, limit = 90): string[] {
  const lines: string[] = [];
  const walk = (n: CanvasNode, d: number) => {
    if (lines.length >= limit) return;
    const indent = '  '.repeat(d);
    const snippet = n.text ? ` "${n.text.slice(0, 36)}"` : '';
    lines.push(`${indent}- ${n.id} <${n.tag}> (${n.label})${snippet}`);
    for (const ch of n.children) walk(ch, d + 1);
  };
  walk(node, depth);
  return lines;
}

export function buildRichProjectContext(
  store: KaalonStore,
  memoryNotes: AiMemoryNote[],
  attachedFiles: AiAttachedFile[],
  maxChars = 128000
): string {
  const st = store.getState();
  const project = st.project;
  const activePage = store.getActivePage();
  const diags = validateProject(project);
  const pinnedMem = memoryNotes.filter((m) => m.pinned);

  const sections: string[] = [
    `=== KAALON PROJECT SNAPSHOT ===`,
    `Name: ${project.manifest.name}`,
    `Backend: ${project.manifest.backend.kind}`,
    `Active Page: ${activePage.name} (${activePage.filename}, id=${activePage.id})`,
    `Selected Node: ${st.selectedNodeId ?? 'none'}`,
    `Pages (${project.pages.length}): ${project.pages.map((p) => `${p.name}[${p.filename}]`).join(', ')}`,
    `Collections (${(project.collections ?? []).length}): ${(project.collections ?? []).map((c) => `${c.name}[data/${c.slug}.json, ${c.items.length} rows, mode=${c.sourceMode ?? 'static-mock'}]`).join(', ') || 'none'}`,
    `Logic Stacks (${project.logicStacks.length}): ${project.logicStacks.map((s) => `${s.name}(${s.event.kind} -> ${s.blocks.length} blocks)`).join(', ') || 'none'}`,
    `UI Chrome Configured: ${project.uiChrome ? `scrollbar=${project.uiChrome.scrollbar.style}, toast=${project.uiChrome.toast.position}` : 'default'}`,
    `Diagnostics: ${diags.filter((d) => d.severity === 'error').length} error(s), ${diags.filter((d) => d.severity === 'warning').length} warning(s)`,
    `Active Page DOM Tree:\n${summarizeTree(activePage.root, 0, 80).join('\n')}`,
  ];

  if (pinnedMem.length > 0) {
    sections.push(
      `=== PERSISTENT PINNED MEMORY ===\n` +
        pinnedMem.map((m) => `[${m.title}]\n${m.content}`).join('\n\n')
    );
  }

  if (project.customCss.trim()) {
    sections.push(`=== CUSTOM CSS (excerpt) ===\n${project.customCss.slice(0, 6000)}`);
  }
  if (project.customJs.trim()) {
    sections.push(`=== CUSTOM JS (excerpt) ===\n${project.customJs.slice(0, 6000)}`);
  }

  if (attachedFiles.length > 0) {
    const fileHeader = `=== OPEN / ATTACHED FILES (${attachedFiles.length}) ===`;
    const fileParts: string[] = [fileHeader];
    for (const f of attachedFiles) {
      fileParts.push(`--- File: ${f.path} (${f.source}) ---\n${f.content.slice(0, 24000)}`);
    }
    sections.push(fileParts.join('\n'));
  }

  sections.push(
    `=== EXECUTABLE STUDIO ACTIONS FORMAT ===\nWhen the user wants direct Kaalon Studio edits, you may include ONE fenced \`\`\`kaalon-actions JSON array block with items like {"command":"add-section","arg":"sec-medium-editorial-feed"} or {"command":"add-page","arg":"Forum"} or {"command":"seed-mock-collection","arg":"forum-threads"} or {"command":"apply-ui-chrome","arg":"medium-editorial"} or {"command":"write-project-file","params":{"path":"styles.css","content":"..."}} or {"command":"autofix-diagnostics"}.`
  );

  const joined = sections.join('\n\n');
  return joined.length <= maxChars ? joined : joined.slice(0, maxChars) + '\n...[context truncated to budget]';
}

export function parseKaalonActionsFromReply(replyText: string): AiToolInvocation[] {
  const results: AiToolInvocation[] = [];
  const regex = /```kaalon-actions\s*\n([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(replyText)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item.command === 'string') {
            results.push({
              command: item.command,
              arg: typeof item.arg === 'string' ? item.arg : undefined,
              params: item.params && typeof item.params === 'object' ? item.params : undefined,
            });
          }
        }
      }
    } catch {
      // ignore malformed JSON block cleanly
    }
  }
  return results;
}

function defaultEndpointFor(provider: AiProviderKind, model: string): string {
  switch (provider) {
    case 'openai-compat':
      return 'https://api.openai.com/v1/chat/completions';
    case 'openrouter':
      return 'https://openrouter.ai/api/v1/chat/completions';
    case 'anthropic':
      return 'https://api.anthropic.com/v1/messages';
    case 'gemini':
      return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:generateContent`;
    case 'ollama':
      return 'http://127.0.0.1:11434/api/chat';
    default:
      return '';
  }
}

export async function runByokChatTurn(
  messages: { role: 'user' | 'assistant'; content: string }[],
  contextSummary: string
): Promise<{ ok: boolean; title: string; text: string; actions: AiToolInvocation[] }> {
  const perms = loadSettings().aiPermissions;
  if (!perms.enabled) {
    return {
      ok: false,
      title: 'AI Control Disabled',
      text: 'Enable AI Studio controls in Settings -> AI Control & Limits before dispatching prompts.',
      actions: [],
    };
  }
  const apiKey = getStoredByokApiKey(perms.apiKeyStorageKey);
  if (perms.provider !== 'ollama' && !apiKey) {
    return {
      ok: false,
      title: 'Missing BYOK API Key',
      text: 'Enter your personal API key in the AI Studio header or Settings before sending a message.',
      actions: [],
    };
  }

  const endpoint = (perms.endpoint || '').trim() || defaultEndpointFor(perms.provider, perms.model);
  if (!endpoint) {
    return { ok: false, title: 'Missing Endpoint URL', text: 'Set a valid API endpoint URL in AI settings.', actions: [] };
  }

  const sysPrompt =
    (perms.customRules ? `${perms.customRules}\n\n` : '') +
    `You are the Kaalon Studio AI Engineer. Answer clearly and directly using the full project context below.\n\n${contextSummary}`;

  const windowHistory = messages.slice(-24);

  try {
    if (perms.provider === 'ollama') {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: perms.model || 'llama3.1',
          stream: false,
          messages: [{ role: 'system', content: sysPrompt }, ...windowHistory],
        }),
      });
      const json = await res.json();
      const text = String(json?.message?.content || json?.error || JSON.stringify(json));
      return {
        ok: res.ok,
        title: res.ok ? `Ollama (${perms.model || 'local'})` : `HTTP ${res.status}`,
        text,
        actions: res.ok ? parseKaalonActionsFromReply(text) : [],
      };
    }

    if (perms.provider === 'anthropic') {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: perms.model || 'claude-3-5-sonnet-latest',
          max_tokens: 4096,
          system: sysPrompt,
          messages: windowHistory,
        }),
      });
      const json = await res.json();
      const text = String(json?.content?.[0]?.text || json?.error?.message || JSON.stringify(json));
      return {
        ok: res.ok,
        title: res.ok ? 'Anthropic' : `HTTP ${res.status}`,
        text,
        actions: res.ok ? parseKaalonActionsFromReply(text) : [],
      };
    }

    if (perms.provider === 'gemini') {
      const urlWithKey = endpoint.includes('?')
        ? `${endpoint}&key=${encodeURIComponent(apiKey)}`
        : `${endpoint}?key=${encodeURIComponent(apiKey)}`;
      const contents = windowHistory.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const res = await fetch(urlWithKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents,
        }),
      });
      const json = await res.json();
      const text = String(
        json?.candidates?.[0]?.content?.parts?.[0]?.text ||
          json?.error?.message ||
          JSON.stringify(json)
      );
      return {
        ok: res.ok,
        title: res.ok ? 'Gemini' : `HTTP ${res.status}`,
        text,
        actions: res.ok ? parseKaalonActionsFromReply(text) : [],
      };
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: perms.model || 'gpt-4o-mini',
        messages: [{ role: 'system', content: sysPrompt }, ...windowHistory],
      }),
    });
    const json = await res.json();
    const text = String(json?.choices?.[0]?.message?.content || json?.error?.message || JSON.stringify(json));
    return {
      ok: res.ok,
      title: res.ok ? perms.provider.toUpperCase() : `HTTP ${res.status}`,
      text,
      actions: res.ok ? parseKaalonActionsFromReply(text) : [],
    };
  } catch (err) {
    return {
      ok: false,
      title: 'Request Failed',
      text: err instanceof Error ? err.message : 'Network error calling BYOK endpoint.',
      actions: [],
    };
  }
}

export async function runByokAiPrompt(
  prompt: string,
  contextSummary: string
): Promise<AiActionResult> {
  const res = await runByokChatTurn([{ role: 'user', content: prompt }], contextSummary);
  return {
    ok: res.ok,
    title: res.title,
    detail: res.text,
  };
}
