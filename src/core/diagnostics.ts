import { createNodeId } from './id';
import { getLogicSpec } from './logicCompiler';
import type { CanvasNode, KaalonProject, LogicBlock, LogicStack } from './types';

export type DiagnosticSeverity = 'error' | 'warning';
export type DiagnosticScope = 'logic' | 'element' | 'section' | 'page';
export type DiagnosticCategory =
  | 'structure'
  | 'ui-ux'
  | 'accessibility'
  | 'links'
  | 'forms'
  | 'media'
  | 'logic'
  | 'routing';

export type DiagnosticFixKind =
  | 'remove-duplicate-node'
  | 'convert-landmark-to-div'
  | 'dedupe-id'
  | 'add-img-alt'
  | 'remove-empty-section'
  | 'demote-extra-h1'
  | 'normalize-heading-level'
  | 'unwrap-nested-interactive'
  | 'add-responsive-max-width'
  | 'fix-negative-zindex'
  | 'fix-invisible-opacity'
  | 'fix-tiny-font'
  | 'fix-text-contrast'
  | 'fix-tap-target'
  | 'unhide-all-viewports'
  | 'add-aria-label'
  | 'add-input-label'
  | 'add-input-name'
  | 'add-link-noopener'
  | 'scrub-unsafe-url'
  | 'upgrade-https-url'
  | 'add-iframe-title'
  | 'upgrade-binding-https'
  | 'dedupe-page-filename'
  | 'rebind-logic-target'
  | 'upgrade-logic-https'
  | 'restore-logic-default'
  | 'create-missing-fn-stack'
  | 'clamp-timer-ms'
  | 'clear-invalid-parent-stack'
  | 'add-button-type'
  | 'fix-empty-href'
  | 'fix-custom-css-braces'
  | 'fix-invalid-style-unit'
  | 'add-page-seo';

export interface StudioDiagnostic {
  id: string;
  severity: DiagnosticSeverity;
  scope: DiagnosticScope;
  category?: DiagnosticCategory;
  title: string;
  message: string;
  impact?: string;
  fixPreview?: string;
  codeSnippet?: string;
  safeAuto?: boolean;
  fixMeta?: Record<string, string>;
  pageId?: string;
  nodeId?: string;
  stackId?: string;
  blockId?: string;
  fixKind?: DiagnosticFixKind;
  fixLabel?: string;
}

const TARGET_REQUIRED_EVENTS = new Set([
  'event-click',
  'event-submit',
  'event-input',
  'event-hover',
  'event-intersect',
]);

const OPTIONAL_TARGET_KINDS = new Set([
  'action-fetch',
  'action-ws-connect',
  'action-send-email',
  'action-math-eval',
  'action-social-post',
  'action-apply-discount',
  'action-api-connect',
  'action-shortlink',
  'action-url-params',
  'data-json-stringify',
  'data-json-path',
]);

const CLICKABLE_ANCESTOR_TAGS = new Set(['a', 'button']);
const NESTED_CONTROL_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea']);
const INTERACTIVE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'form']);
const TEXT_BEARER_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'a', 'button', 'label', 'li', 'blockquote']);
const URL_LOGIC_KEYS = ['endpoint', 'url', 'verifyEndpoint', 'primaryUrl', 'fallbackUrl'] as const;

function isOptionalTargetKind(kind: string): boolean {
  return (
    OPTIONAL_TARGET_KINDS.has(kind) ||
    kind.startsWith('api-') ||
    kind.startsWith('db-') ||
    kind.startsWith('supabase-') ||
    kind.startsWith('firebase-') ||
    kind.startsWith('backend-') ||
    kind.startsWith('date-') ||
    kind.startsWith('device-') ||
    kind.startsWith('analytics-')
  );
}

function isDynamicOrCssSelector(val: string): boolean {
  const t = val.trim();
  return t.startsWith('#') || t.startsWith('.') || t.startsWith('[');
}

function isSafeExternalHttp(raw: string): boolean {
  const t = raw.trim().toLowerCase();
  return (
    t.startsWith('http://') &&
    !t.startsWith('http://localhost') &&
    !t.startsWith('http://127.0.0.1') &&
    !t.startsWith('http://[::1]')
  );
}

function isUnsafeScriptUrl(raw: string): boolean {
  const t = raw.trim().toLowerCase().replace(/[\s\u0000-\u001F]+/g, '');
  return t.startsWith('javascript:') || t.startsWith('vbscript:') || t.startsWith('data:text/html');
}

export function parseCssColorToRgb(raw: string): [number, number, number] | null {
  if (!raw) return null;
  const t = raw.trim().toLowerCase();
  if (!t || t === 'transparent' || t === 'inherit' || t === 'currentcolor' || t.includes('gradient')) {
    return null;
  }
  const hexShort = /^#([0-9a-f]{3})$/.exec(t);
  if (hexShort) {
    const [r, g, b] = hexShort[1].split('').map((c) => parseInt(c + c, 16));
    return [r, g, b];
  }
  const hexFull = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(t);
  if (hexFull) {
    if (hexFull[2] && parseInt(hexFull[2], 16) / 255 < 0.7) return null;
    const hex = hexFull[1];
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }
  const rgbMatch = /^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/.exec(t);
  if (rgbMatch) {
    if (rgbMatch[4] !== undefined) {
      const alpha = rgbMatch[4].endsWith('%')
        ? parseFloat(rgbMatch[4]) / 100
        : parseFloat(rgbMatch[4]);
      if (!Number.isFinite(alpha) || alpha < 0.7) return null;
    }
    const r = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[1]))));
    const g = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[2]))));
    const b = Math.max(0, Math.min(255, Math.round(Number(rgbMatch[3]))));
    return [r, g, b];
  }
  return null;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const lin = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function getContrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function hasUnbalancedSyntax(expr: string): boolean {
  const stack: string[] = [];
  let quote: string | null = null;
  let escaped = false;
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const closers = new Set([')', ']', '}']);

  for (let i = 0; i < expr.length; i += 1) {
    const ch = expr[i];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
    } else if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (closers.has(ch)) {
      if (stack.pop() !== ch) return true;
    }
  }
  return quote !== null || stack.length > 0;
}

function indexProjectNodes(project: KaalonProject): Set<string> {
  const ids = new Set<string>();
  const walk = (n: CanvasNode) => {
    ids.add(n.id);
    for (const c of n.children) walk(c);
  };
  for (const p of project.pages) walk(p.root);
  return ids;
}

function collectAllNodes(project: KaalonProject): CanvasNode[] {
  const all: CanvasNode[] = [];
  const walk = (n: CanvasNode) => {
    all.push(n);
    for (const c of n.children) walk(c);
  };
  for (const p of project.pages) walk(p.root);
  return all;
}

function collectReferencedNodeIds(project: KaalonProject): Set<string> {
  const refs = new Set<string>();
  for (const sr of Object.values(project.sharedRegions ?? {})) {
    if (sr?.sourceNodeId) refs.add(sr.sourceNodeId);
  }
  const walkLogic = (blocks: LogicBlock[]) => {
    for (const b of blocks) {
      const spec = getLogicSpec(b.kind);
      for (const f of spec?.fields ?? []) {
        if (f.isTarget && b.params[f.key]?.trim()) {
          refs.add(b.params[f.key].trim());
        }
      }
      if (b.children?.length) walkLogic(b.children);
    }
  };
  for (const stack of project.logicStacks ?? []) {
    const evSpec = getLogicSpec(stack.event.kind);
    for (const f of evSpec?.fields ?? []) {
      if (f.isTarget && stack.event.params[f.key]?.trim()) {
        refs.add(stack.event.params[f.key].trim());
      }
    }
    walkLogic(stack.blocks ?? []);
  }
  return refs;
}

function findSemanticTargetCandidate(nodes: CanvasNode[], kind: string): CanvasNode | undefined {
  const visibleNodes = nodes.filter((n) => n.tag !== 'body' && n.attrs['data-kaalon-hidden'] !== 'true');
  const pool = visibleNodes.length > 0 ? visibleNodes : nodes.filter((n) => n.tag !== 'body');
  if (pool.length === 0) return undefined;
  if (kind === 'event-submit' || kind === 'action-form-validate') {
    return pool.find((n) => n.tag === 'form') ?? pool.find((n) => n.tag === 'button');
  }
  if (kind === 'event-input' || kind.startsWith('sec-password') || kind.startsWith('app-search')) {
    return pool.find((n) => n.tag === 'input' || n.tag === 'textarea' || n.tag === 'select');
  }
  if (kind === 'event-click') {
    return pool.find((n) => n.tag === 'button' || n.tag === 'a') ?? pool.find((n) => n.tag !== 'header' && n.tag !== 'footer');
  }
  if (kind === 'action-media-control') {
    return pool.find((n) => n.tag === 'video' || n.tag === 'audio');
  }
  return pool.find((n) => n.tag === 'div' || n.tag === 'p' || n.tag === 'span' || n.tag === 'section') ?? pool[0];
}

function parsePx(raw: string | undefined): number | null {
  if (!raw) return null;
  const m = /^(-?[0-9]+(?:\.[0-9]+)?)\s*px$/i.exec(raw.trim());
  return m ? Number(m[1]) : null;
}

const PIXEL_UNIT_PROPS = [
  'width',
  'min-width',
  'max-width',
  'height',
  'min-height',
  'max-height',
  'padding',
  'margin',
  'gap',
  'border-radius',
  'font-size',
] as const;

function findUnitlessNumericStyle(
  styles: Record<string, string | undefined>
): { prop: string; raw: string } | null {
  for (const prop of PIXEL_UNIT_PROPS) {
    const val = (styles[prop] ?? '').trim();
    if (!val || val === '0') continue;
    if (/^-?(?:0\.[0-9]+|[1-9][0-9]*(?:\.[0-9]+)?)$/.test(val)) {
      return { prop, raw: val };
    }
  }
  return null;
}

function checkDelimiterBalance(src: string): {
  braceDiff: number;
  parenDiff: number;
} {
  let braceDiff = 0;
  let parenDiff = 0;
  let quote: string | null = null;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1] ?? '';
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '{') braceDiff += 1;
    else if (ch === '}') braceDiff -= 1;
    else if (ch === '(') parenDiff += 1;
    else if (ch === ')') parenDiff -= 1;
  }
  return { braceDiff, parenDiff };
}

function nodeHasReadableText(node: CanvasNode): boolean {
  if ((node.text ?? '').trim().length > 0) return true;
  if ((node.attrs['aria-label'] ?? '').trim().length > 0) return true;
  if ((node.attrs.title ?? '').trim().length > 0) return true;
  for (const ch of node.children) {
    if (ch.tag.toLowerCase() === 'img' && (ch.attrs.alt ?? '').trim()) return true;
    if (nodeHasReadableText(ch)) return true;
  }
  return false;
}

function hasParentStackCycle(stack: LogicStack, byId: Map<string, LogicStack>): boolean {
  const seen = new Set<string>([stack.id]);
  let cur = stack.parentStackId;
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = byId.get(cur)?.parentStackId;
  }
  return false;
}

function cleanAssetLabel(rawSrc: string, fallback: string): string {
  const clean = rawSrc.split('?')[0].split('#')[0].split('/').pop() || '';
  const stem = clean.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
  return stem && !stem.startsWith('data:') ? stem : fallback;
}

export function validateProject(project: KaalonProject): StudioDiagnostic[] {
  const out: StudioDiagnostic[] = [];
  const allNodeIds = indexProjectNodes(project);
  const allNodes = collectAllNodes(project);
  const referencedNodeIds = collectReferencedNodeIds(project);
  const definedFns = new Set<string>();
  const submitTargetIds = new Set<string>();

  const stacks = project.logicStacks ?? [];
  const stackById = new Map(stacks.map((s) => [s.id, s]));

  for (const s of stacks) {
    if (s.event.kind === 'event-define' && s.event.params.fnName?.trim()) {
      definedFns.add(s.event.params.fnName.trim());
    }
    if (s.event.kind === 'event-submit' && s.event.params.targetId?.trim()) {
      submitTargetIds.add(s.event.params.targetId.trim());
    }
  }

  // 1. Validate Logic Stacks & Blocks
  const seenActiveTriggers = new Map<string, string>();
  for (const stack of stacks) {
    const evSpec = getLogicSpec(stack.event.kind);

    if (stack.parentStackId && (!stackById.has(stack.parentStackId) || hasParentStackCycle(stack, stackById))) {
      out.push({
        id: `diag-${stack.id}-parent-cycle`,
        severity: 'error',
        scope: 'logic',
        category: 'logic',
        stackId: stack.id,
        title: `Broken parent stack link in "${stack.name}"`,
        message: 'This stack references a missing or circular parent stack.',
        impact: 'Circular parent links prevent logic grouping and execution order resolution.',
        fixPreview: 'Detach broken parentStackId while keeping all blocks intact.',
        safeAuto: true,
        fixKind: 'clear-invalid-parent-stack',
        fixLabel: 'Detach Broken Parent',
      });
    }

    if (TARGET_REQUIRED_EVENTS.has(stack.event.kind)) {
      const tid = (stack.event.params.targetId ?? '').trim();
      const candidate = findSemanticTargetCandidate(allNodes, stack.event.kind);
      if (!tid) {
        out.push({
          id: `diag-${stack.id}-ev-missing`,
          severity: 'error',
          scope: 'logic',
          category: 'logic',
          stackId: stack.id,
          blockId: stack.event.id,
          title: `Disconnected trigger in "${stack.name}"`,
          message: `"${evSpec?.label ?? stack.event.kind}" requires an element or selector target.`,
          impact: 'Trigger never fires on the published site until bound to a page element.',
          fixPreview: candidate ? `Bind trigger to "${candidate.label || candidate.tag}".` : undefined,
          safeAuto: Boolean(candidate),
          fixKind: candidate ? 'rebind-logic-target' : undefined,
          fixLabel: candidate ? `Bind to ${candidate.label || candidate.tag}` : undefined,
          fixMeta: { paramKey: 'targetId' },
        });
      } else if (!isDynamicOrCssSelector(tid) && !allNodeIds.has(tid)) {
        out.push({
          id: `diag-${stack.id}-ev-orphaned`,
          severity: 'error',
          scope: 'logic',
          category: 'logic',
          stackId: stack.id,
          blockId: stack.event.id,
          title: `Missing trigger target in "${stack.name}"`,
          message: `Target element "${tid}" no longer exists on any page.`,
          impact: 'Published event listener skips binding because the target element was removed.',
          fixPreview: candidate ? `Rebind trigger to "${candidate.label || candidate.tag}".` : undefined,
          safeAuto: Boolean(candidate),
          fixKind: candidate ? 'rebind-logic-target' : undefined,
          fixLabel: candidate ? `Rebind to ${candidate.label || candidate.tag}` : undefined,
          fixMeta: { paramKey: 'targetId' },
        });
      } else if (stack.enabled !== false) {
        const triggerSig = `${stack.event.kind}:${tid}`;
        const prevName = seenActiveTriggers.get(triggerSig);
        if (prevName) {
          out.push({
            id: `diag-${stack.id}-dup-trigger`,
            severity: 'warning',
            scope: 'logic',
            category: 'logic',
            stackId: stack.id,
            blockId: stack.event.id,
            title: `Duplicate active trigger in "${stack.name}"`,
            message: `Both "${prevName}" and "${stack.name}" listen to the same event on "${tid}".`,
            impact: 'Multiple handlers fire on the same interaction and may race.',
          });
        } else {
          seenActiveTriggers.set(triggerSig, stack.name);
        }
      }
    }

    if (stack.event.kind === 'event-custom' && !(stack.event.params.eventName ?? '').trim()) {
      out.push({
        id: `diag-${stack.id}-ev-custom`,
        severity: 'error',
        scope: 'logic',
        category: 'logic',
        stackId: stack.id,
        blockId: stack.event.id,
        title: `Missing custom event name in "${stack.name}"`,
        message: 'Specify an event name to listen for on window.',
        impact: 'Listener waits for an empty event name and will never run.',
        fixPreview: 'Restore default custom event name.',
        safeAuto: Boolean(evSpec?.defaultParams.eventName),
        fixKind: evSpec?.defaultParams.eventName ? 'restore-logic-default' : undefined,
        fixLabel: 'Restore Event Name',
        fixMeta: { paramKey: 'eventName' },
      });
    }

    if (stack.event.kind === 'event-timer') {
      const msVal = Number((stack.event.params.ms ?? stack.event.params.intervalMs ?? '').trim());
      if (Number.isFinite(msVal) && msVal > 0 && msVal < 50) {
        out.push({
          id: `diag-${stack.id}-ev-fast-timer`,
          severity: 'warning',
          scope: 'logic',
          category: 'logic',
          stackId: stack.id,
          blockId: stack.event.id,
          title: `Aggressive timer (${msVal}ms) in "${stack.name}"`,
          message: 'Timers below 50ms can saturate the browser main thread and stutter scrolling.',
          impact: 'High CPU usage, battery drain, and dropped UI frames.',
          fixPreview: 'Raise interval to 250ms for smooth responsiveness.',
          safeAuto: true,
          fixKind: 'clamp-timer-ms',
          fixLabel: 'Set to 250ms',
          fixMeta: { paramKey: stack.event.params.ms !== undefined ? 'ms' : 'intervalMs' },
        });
      }
    }

    if (stack.blocks.length === 0) {
      out.push({
        id: `diag-${stack.id}-empty`,
        severity: 'warning',
        scope: 'logic',
        category: 'logic',
        stackId: stack.id,
        title: `Empty logic stack "${stack.name}"`,
        message: 'Add at least one action or control block below the event hat.',
        impact: 'Trigger attaches a no-op listener.',
      });
    }

    const activeFnName =
      stack.event.kind === 'event-define' ? (stack.event.params.fnName ?? '').trim() : '';

    const walkBlocks = (blocks: LogicBlock[]) => {
      for (const blk of blocks) {
        const spec = getLogicSpec(blk.kind);
        for (const field of spec?.fields ?? []) {
          const val = (blk.params[field.key] ?? '').trim();
          if (field.isTarget) {
            const optionalTarget = isOptionalTargetKind(blk.kind);
            const candidate = findSemanticTargetCandidate(allNodes, blk.kind);

            if (!val && !optionalTarget) {
              out.push({
                id: `diag-${blk.id}-${field.key}-req`,
                severity: 'error',
                scope: 'logic',
                category: 'logic',
                stackId: stack.id,
                blockId: blk.id,
                title: `Missing ${field.label} in "${spec?.label ?? blk.kind}"`,
                message: `Select a page element for "${spec?.label ?? blk.kind}".`,
                impact: 'Action block has no DOM node to act upon.',
                fixPreview: candidate ? `Bind to "${candidate.label || candidate.tag}".` : undefined,
                safeAuto: Boolean(candidate),
                fixKind: candidate ? 'rebind-logic-target' : undefined,
                fixLabel: candidate ? `Bind to ${candidate.label || candidate.tag}` : undefined,
                fixMeta: { paramKey: field.key },
              });
            } else if (val && !isDynamicOrCssSelector(val) && !allNodeIds.has(val)) {
              out.push({
                id: `diag-${blk.id}-${field.key}-orphaned`,
                severity: 'error',
                scope: 'logic',
                category: 'logic',
                stackId: stack.id,
                blockId: blk.id,
                title: `Missing target element in "${spec?.label ?? blk.kind}"`,
                message: `Element "${val}" was deleted or is unavailable.`,
                impact: 'Action fails at runtime because the target ID does not exist.',
                fixPreview: candidate ? `Rebind to "${candidate.label || candidate.tag}".` : undefined,
                safeAuto: Boolean(candidate),
                fixKind: candidate ? 'rebind-logic-target' : undefined,
                fixLabel: candidate ? `Rebind to ${candidate.label || candidate.tag}` : undefined,
                fixMeta: { paramKey: field.key },
              });
            }
          } else if (!val && spec?.defaultParams[field.key]) {
            out.push({
              id: `diag-${blk.id}-${field.key}-def`,
              severity: 'warning',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Empty "${field.label}" in "${spec.label}"`,
              message: `Parameter "${field.label}" is blank and may produce undefined runtime behavior.`,
              fixPreview: `Restore default value "${spec.defaultParams[field.key]}".`,
              safeAuto: true,
              fixKind: 'restore-logic-default',
              fixLabel: 'Restore Default',
              fixMeta: { paramKey: field.key },
            });
          }
        }

        if (
          (blk.kind === 'action-fetch' || blk.kind === 'action-fetch-json') &&
          !(blk.params.endpoint ?? '').trim()
        ) {
          out.push({
            id: `diag-${blk.id}-url`,
            severity: 'error',
            scope: 'logic',
            category: 'logic',
            stackId: stack.id,
            blockId: blk.id,
            title: 'Missing endpoint URL',
            message: `"${spec?.label ?? blk.kind}" needs a valid URL or API path.`,
            impact: 'Network request fails immediately with an invalid URL.',
          });
        }

        if (blk.kind === 'action-ws-connect' && !(blk.params.url ?? '').trim()) {
          out.push({
            id: `diag-${blk.id}-ws`,
            severity: 'error',
            scope: 'logic',
            category: 'logic',
            stackId: stack.id,
            blockId: blk.id,
            title: 'Missing WebSocket URL',
            message: 'Provide a ws:// or wss:// endpoint.',
          });
        }

        if (blk.kind === 'action-math-eval') {
          const expr = (blk.params.expr ?? '').trim();
          if (!expr) {
            out.push({
              id: `diag-${blk.id}-math`,
              severity: 'error',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: 'Empty math formula',
              message: 'Enter an expression such as (a * b) + 10.',
            });
          } else if (hasUnbalancedSyntax(expr)) {
            out.push({
              id: `diag-${blk.id}-math-syntax`,
              severity: 'error',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Unbalanced expression in "${spec?.label ?? blk.kind}"`,
              message: `Check quotes or parentheses in "${expr}".`,
              impact: 'Malformed formula causes a runtime syntax error in app.js.',
            });
          }
        }

        if ((blk.kind === 'control-if' || blk.kind === 'control-if-else') && (blk.params.condition ?? '').trim()) {
          const cond = blk.params.condition.trim();
          if (hasUnbalancedSyntax(cond)) {
            out.push({
              id: `diag-${blk.id}-cond-syntax`,
              severity: 'error',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Unbalanced condition in "${spec?.label ?? blk.kind}"`,
              message: `Condition "${cond}" has mismatched quotes or brackets.`,
              impact: 'Generated JavaScript fails to parse.',
            });
          }
        }

        if (blk.advanced?.guardExpr?.trim() && hasUnbalancedSyntax(blk.advanced.guardExpr)) {
          out.push({
            id: `diag-${blk.id}-guard-syntax`,
            severity: 'error',
            scope: 'logic',
            category: 'logic',
            stackId: stack.id,
            blockId: blk.id,
            title: `Invalid guard expression in "${spec?.label ?? blk.kind}"`,
            message: `Guard "${blk.advanced.guardExpr}" has mismatched quotes or brackets.`,
            impact: 'Syntax error in block wrapper prevents script execution.',
          });
        }

        if (blk.kind === 'control-interval') {
          const msVal = Number((blk.params.ms ?? blk.params.intervalMs ?? '').trim());
          if (Number.isFinite(msVal) && msVal > 0 && msVal < 50) {
            out.push({
              id: `diag-${blk.id}-fast-interval`,
              severity: 'warning',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Aggressive interval (${msVal}ms) in "${spec?.label ?? blk.kind}"`,
              message: 'Intervals under 50ms overload the browser UI thread.',
              fixPreview: 'Raise interval to 250ms.',
              safeAuto: true,
              fixKind: 'clamp-timer-ms',
              fixLabel: 'Set to 250ms',
              fixMeta: { paramKey: blk.params.ms !== undefined ? 'ms' : 'intervalMs' },
            });
          }
        }

        for (const key of URL_LOGIC_KEYS) {
          const rawUrl = (blk.params[key] ?? '').trim();
          if (rawUrl && isSafeExternalHttp(rawUrl)) {
            out.push({
              id: `diag-${blk.id}-${key}-https`,
              severity: 'warning',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Insecure http:// URL in "${spec?.label ?? blk.kind}"`,
              message: `External URL "${rawUrl}" should use https:// to avoid mixed-content blocks.`,
              fixPreview: `Upgrade "${rawUrl}" to https://.`,
              safeAuto: true,
              fixKind: 'upgrade-logic-https',
              fixLabel: 'Upgrade to HTTPS',
              fixMeta: { urlKey: key },
            });
          }
        }

        if (blk.kind === 'action-call-fn') {
          const targetFn = (blk.params.fnName ?? '').trim();
          if (!targetFn || !definedFns.has(targetFn)) {
            out.push({
              id: `diag-${blk.id}-fn-missing`,
              severity: 'error',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Undefined function "${targetFn || '(empty)'}"`,
              message: 'Create a matching "Define" stack before calling this function.',
              fixPreview: targetFn ? `Create an "event-define" stack named "${targetFn}".` : undefined,
              safeAuto: false,
              fixKind: targetFn ? 'create-missing-fn-stack' : undefined,
              fixLabel: targetFn ? `Create "${targetFn}" Stack` : undefined,
              fixMeta: { fnName: targetFn },
            });
          } else if (activeFnName && targetFn === activeFnName) {
            out.push({
              id: `diag-${blk.id}-fn-recur`,
              severity: 'error',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Direct self-recursion in "${activeFnName}"`,
              message: 'Calling the same function directly without a base guard risks stack overflow.',
            });
          }
        }

        if (blk.kind === 'source-direct' && !(blk.params.code ?? '').trim()) {
          out.push({
            id: `diag-${blk.id}-source-empty`,
            severity: 'warning',
            scope: 'logic',
            category: 'logic',
            stackId: stack.id,
            blockId: blk.id,
            title: 'Empty custom JavaScript block',
            message: 'Enter a JS statement or remove the unused block.',
          });
        }

        if (spec?.shape === 'c-block') {
          if (!blk.children || blk.children.length === 0) {
            out.push({
              id: `diag-${blk.id}-cblock-empty`,
              severity: 'warning',
              scope: 'logic',
              category: 'logic',
              stackId: stack.id,
              blockId: blk.id,
              title: `Empty "${spec.label}" container`,
              message: 'Drag blocks inside this control container or remove it.',
            });
          } else {
            walkBlocks(blk.children);
          }
        }
      }
    };

    walkBlocks(stack.blocks);
  }

  // 2. Validate Pages, Routing, Structure, Accessibility, UI/UX, Forms, Media
  const pageFilenames = new Set(project.pages.map((p) => p.filename));
  const seenFilenames = new Set<string>();

  if (project.pages.length > 0 && !project.pages.some((p) => p.filename.toLowerCase() === 'index.html')) {
    out.push({
      id: 'diag-project-missing-index',
      severity: 'warning',
      scope: 'page',
      category: 'routing',
      pageId: project.pages[0].id,
      title: 'Missing root index.html page',
      message: 'Static web hosts look for "index.html" as the site entry point.',
      impact: 'Visitors opening the root domain may receive a 404 directory listing.',
    });
  }

  for (const page of project.pages) {
    const cleanFile = page.filename.trim().toLowerCase();
    if (seenFilenames.has(cleanFile)) {
      out.push({
        id: `diag-${page.id}-dup-filename`,
        severity: 'error',
        scope: 'page',
        category: 'routing',
        pageId: page.id,
        title: `Duplicate page path "${page.filename}"`,
        message: `Page "${page.name}" shares output path "${page.filename}" with another page.`,
        impact: 'Exporting overwrites one page HTML file with the other.',
        fixPreview: 'Assign a unique filename based on the page name.',
        safeAuto: true,
        fixKind: 'dedupe-page-filename',
        fixLabel: 'Make Filename Unique',
      });
    } else {
      seenFilenames.add(cleanFile);
    }

    if (!(page.title ?? '').trim() || !(page.seo?.description ?? '').trim()) {
      const cleanTitle = (page.title ?? '').trim() || `${page.name} — ${project.manifest.name || 'Site'}`;
      const cleanDesc =
        (page.seo?.description ?? '').trim() ||
        `${page.name} page built with ${project.manifest.name || 'Kaalon'}.`;
      out.push({
        id: `diag-${page.id}-seo`,
        severity: 'warning',
        scope: 'page',
        category: 'routing',
        pageId: page.id,
        title: `Incomplete SEO title or meta description on ${page.name}`,
        message: `Search engines and social share cards use page title and meta description.`,
        fixPreview: `Set title and meta description for ${page.name}.`,
        codeSnippet: `<title>${cleanTitle}</title>\n<meta name="description" content="${cleanDesc}">`,
        safeAuto: true,
        fixKind: 'add-page-seo',
        fixLabel: 'Add Page SEO',
        fixMeta: { suggestedTitle: cleanTitle, suggestedDesc: cleanDesc },
      });
    }

    const pageDomIds = new Set<string>();
    const collectDomIds = (n: CanvasNode) => {
      const id = (n.attrs.id ?? '').trim();
      if (id) pageDomIds.add(id);
      for (const ch of n.children) collectDomIds(ch);
    };
    collectDomIds(page.root);

    const seenIds = new Map<string, string>();
    const landmarkSeen = new Map<string, CanvasNode>();
    let h1Count = 0;
    let prevHeadingLevel = 0;

    const collectSubtreeTokens = (root: CanvasNode): string[] => {
      const tokens: string[] = [];
      const visit = (n: CanvasNode) => {
        tokens.push(`tag:${n.tag.toLowerCase()}`);
        if (n.text && n.text.trim()) {
          for (const w of n.text.toLowerCase().trim().split(/\s+/)) {
            if (w) tokens.push(`txt:${w}`);
          }
        }
        if (n.attrs['aria-label']) tokens.push(`aria:${n.attrs['aria-label'].trim().toLowerCase()}`);
        for (const c of n.children) visit(c);
      };
      visit(root);
      return tokens;
    };

    const computeNodeSimilarity = (a: CanvasNode, b: CanvasNode): number => {
      const ta = collectSubtreeTokens(a);
      const tb = collectSubtreeTokens(b);
      if (ta.length === 0 && tb.length === 0) return 1;
      const setA = new Set(ta);
      const setB = new Set(tb);
      let hits = 0;
      for (const tok of setA) {
        if (setB.has(tok)) hits += 1;
      }
      return (2 * hits) / Math.max(1, setA.size + setB.size);
    };

    const walkNode = (
      node: CanvasNode,
      depth = 0,
      insideClickable = false,
      insideForm = false
    ) => {
      const domId = (node.attrs.id ?? '').trim();
      if (domId) {
        if (seenIds.has(domId)) {
          out.push({
            id: `diag-${page.id}-${node.id}-dupid`,
            severity: 'error',
            scope: 'element',
            category: 'structure',
            pageId: page.id,
            nodeId: node.id,
            title: `Duplicate ID "#${domId}" on ${page.name}`,
            message: `Element IDs must be unique per page ("${node.label || node.tag}").`,
            impact: 'Anchor links, labels, and CSS/JS ID selectors target only the first element.',
            fixPreview: `Rename #${domId} to the next unused suffix.`,
            safeAuto: true,
            fixKind: 'dedupe-id',
            fixLabel: 'Generate Unique ID',
          });
        } else {
          seenIds.set(domId, node.id);
        }
      }

      const tagLow = node.tag.toLowerCase();
      const sharedRole = node.attrs['data-kaalon-shared-role'];
      const isTopLevelSlot = depth === 1 || sharedRole === 'header' || sharedRole === 'footer';
      const landmarkRole: 'header' | 'footer' | 'main' | 'nav' | null =
        isTopLevelSlot && (sharedRole === 'header' || tagLow === 'header')
          ? 'header'
          : isTopLevelSlot && (sharedRole === 'footer' || tagLow === 'footer')
            ? 'footer'
            : isTopLevelSlot && tagLow === 'main'
              ? 'main'
              : isTopLevelSlot && tagLow === 'nav'
                ? 'nav'
                : null;

      if (landmarkRole) {
        const navQual = landmarkRole === 'nav' ? `:${(node.attrs['aria-label'] ?? '').trim().toLowerCase()}` : '';
        const landmarkKey = `${landmarkRole}${navQual}`;
        const prevNode = landmarkSeen.get(landmarkKey);
        if (prevNode) {
          const isEmptyDup = node.children.length === 0 && !referencedNodeIds.has(node.id);
          const sim = isEmptyDup ? 1 : computeNodeSimilarity(prevNode, node);
          const pct = Math.round(sim * 100);
          const isLikelyAccidentalDup = isEmptyDup || sim >= 0.78;

          if (isLikelyAccidentalDup) {
            out.push({
              id: `diag-${page.id}-${node.id}-dup-${landmarkRole}`,
              severity: 'warning',
              scope: 'section',
              category: 'structure',
              pageId: page.id,
              nodeId: node.id,
              title: `Likely accidental duplicate <${landmarkRole}> (${pct}% match) on ${page.name}`,
              message: isEmptyDup
                ? `This empty <${landmarkRole}> repeats the primary page landmark and carries no nested content.`
                : `Structure and copy match the existing <${landmarkRole}> by ${pct}%. It appears added twice by mistake.`,
              impact: 'Duplicate identical landmarks confuse screen readers and stack sticky chrome.',
              fixPreview: isEmptyDup
                ? `Remove unused empty <${landmarkRole}>.`
                : `Remove confirmed duplicate <${landmarkRole}> (${pct}% match).`,
              safeAuto: isEmptyDup,
              fixKind: 'remove-duplicate-node',
              fixLabel: `Remove Duplicate <${landmarkRole}>`,
            });
          } else {
            out.push({
              id: `diag-${page.id}-${node.id}-dup-${landmarkRole}`,
              severity: 'warning',
              scope: 'section',
              category: 'structure',
              pageId: page.id,
              nodeId: node.id,
              title: `Distinct extra <${landmarkRole}> landmark (${pct}% match) on ${page.name}`,
              message: `This <${landmarkRole}> contains unique content (${node.children.length} child element(s)). Kaalon will NOT delete it automatically.`,
              impact: 'Multiple page-level landmarks of the same role reduce semantic clarity unless converted to a neutral section container.',
              fixPreview: `Convert <${landmarkRole}> to <div> cleanly while preserving every nested child, class, and binding.`,
              safeAuto: false,
              fixKind: 'convert-landmark-to-div',
              fixLabel: 'Convert to <div>',
            });
          }
        } else {
          landmarkSeen.set(landmarkKey, node);
        }
      }

      // Nested interactive controls (<button>/<a> inside <button>/<a>, or nested <form>) break HTML parsing
      const isInteractive = INTERACTIVE_TAGS.has(tagLow);
      const isClickable = CLICKABLE_ANCESTOR_TAGS.has(tagLow);
      if (insideClickable && NESTED_CONTROL_TAGS.has(tagLow)) {
        out.push({
          id: `diag-${page.id}-${node.id}-nested-interactive`,
          severity: 'error',
          scope: 'element',
          category: 'structure',
          pageId: page.id,
          nodeId: node.id,
          title: `Nested <${tagLow}> inside link/button on ${page.name}`,
          message: `Placing <${tagLow}> inside another link or button creates invalid HTML.`,
          impact: 'Browsers break the DOM tree on load and clicks trigger unpredictable navigation.',
          fixPreview: `Convert inner <${tagLow}> to <span> while keeping its text and styles.`,
          safeAuto: tagLow === 'a' || tagLow === 'button',
          fixKind: tagLow === 'a' || tagLow === 'button' ? 'unwrap-nested-interactive' : undefined,
          fixLabel: tagLow === 'a' || tagLow === 'button' ? 'Convert to <span>' : undefined,
        });
      }
      if (insideForm && tagLow === 'form') {
        out.push({
          id: `diag-${page.id}-${node.id}-nested-form`,
          severity: 'error',
          scope: 'element',
          category: 'forms',
          pageId: page.id,
          nodeId: node.id,
          title: `Nested <form> inside <form> on ${page.name}`,
          message: 'HTML does not allow a <form> inside another <form>.',
          impact: 'Browser ignores inner form submission targets.',
        });
      }

      // Heading hierarchy checks (h1..h6)
      const hMatch = /^h([1-6])$/.exec(tagLow);
      if (hMatch) {
        const level = Number(hMatch[1]);
        if (level === 1) {
          h1Count += 1;
          if (h1Count > 1) {
            out.push({
              id: `diag-${page.id}-${node.id}-extra-h1`,
              severity: 'warning',
              scope: 'element',
              category: 'structure',
              pageId: page.id,
              nodeId: node.id,
              title: `Multiple <h1> headings on ${page.name}`,
              message: `Each page should have one primary <h1>; "${node.label || node.text || 'Heading'}" is an extra <h1>.`,
              impact: 'Weakens SEO hierarchy and screen-reader landmark outline.',
              fixPreview: 'Change tag from <h1> to <h2> while preserving font size and styling.',
              codeSnippet: `<h2 style="font-size: clamp(1.75rem, 3vw, 2.25rem)">${(node.text || 'Heading').slice(0, 40)}</h2>`,
              safeAuto: true,
              fixKind: 'demote-extra-h1',
              fixLabel: 'Demote to <h2>',
            });
          }
        } else if (prevHeadingLevel > 0 && level > prevHeadingLevel + 1) {
          const nextLevel = Math.min(6, prevHeadingLevel + 1);
          out.push({
            id: `diag-${page.id}-${node.id}-skip-heading`,
            severity: 'warning',
            scope: 'element',
            category: 'accessibility',
            pageId: page.id,
            nodeId: node.id,
            title: `Skipped heading level <h${level}> after <h${prevHeadingLevel}> on ${page.name}`,
            message: `Heading jumps from <h${prevHeadingLevel}> directly to <h${level}>.`,
            fixPreview: `Change tag to <h${nextLevel}>.`,
            safeAuto: false,
            fixKind: 'normalize-heading-level',
            fixLabel: `Use <h${nextLevel}>`,
            fixMeta: { suggestedTag: `h${nextLevel}` },
          });
        }
        prevHeadingLevel = level;
      }

      if (
        tagLow === 'section' &&
        node.children.length === 0 &&
        !node.customCode &&
        !node.binding?.endpoint &&
        !node.styles.desktop['background-image']
      ) {
        const isTargeted = referencedNodeIds.has(node.id);
        out.push({
          id: `diag-${page.id}-${node.id}-empty-sec`,
          severity: 'warning',
          scope: 'section',
          category: 'structure',
          pageId: page.id,
          nodeId: node.id,
          title: `Empty section "${node.label || 'Section'}" on ${page.name}`,
          message: isTargeted
            ? 'Section is currently empty (referenced by Visual Logic).'
            : 'Drag content elements inside this section.',
          safeAuto: false,
          fixKind: isTargeted ? undefined : 'remove-empty-section',
          fixLabel: isTargeted ? undefined : 'Remove Empty Section',
        });
      }

      // UI/UX & Responsive checks (computed on desktop base styles)
      const desktopStyles = node.styles.desktop ?? {};
      const widthPx = parsePx(desktopStyles.width);
      const hasMaxWidth = Boolean(desktopStyles['max-width']);
      const hasMobileWidthOverride = Boolean(node.styles.mobile?.width || node.styles.mobile?.['max-width']);
      if (widthPx !== null && widthPx > 420 && !hasMaxWidth && !hasMobileWidthOverride) {
        out.push({
          id: `diag-${page.id}-${node.id}-fixed-width`,
          severity: 'warning',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Fixed ${widthPx}px width overflows mobile on ${page.name}`,
          message: `"${node.label || node.tag}" sets width: ${widthPx}px without max-width or mobile override.`,
          impact: 'Causes horizontal page overflow and broken layout on smartphones.',
          fixPreview: 'Add max-width: 100% and box-sizing: border-box.',
          codeSnippet: 'max-width: 100%; box-sizing: border-box;',
          safeAuto: true,
          fixKind: 'add-responsive-max-width',
          fixLabel: 'Constrain to 100%',
        });
      }

      const zVal = Number(desktopStyles['z-index']);
      if (isInteractive && desktopStyles['z-index'] !== undefined && Number.isFinite(zVal) && zVal < 0) {
        out.push({
          id: `diag-${page.id}-${node.id}-neg-z`,
          severity: 'error',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Negative z-index (${zVal}) hides "${node.label || node.tag}"`,
          message: `Interactive <${tagLow}> is pushed behind the page layer and cannot be clicked.`,
          impact: 'Users cannot click or tap this control.',
          fixPreview: 'Set z-index to 1.',
          safeAuto: true,
          fixKind: 'fix-negative-zindex',
          fixLabel: 'Bring Above (z-index: 1)',
        });
      }

      if (
        desktopStyles.opacity === '0' &&
        !node.motion?.animation &&
        node.attrs['data-kaalon-hidden'] !== 'true'
      ) {
        out.push({
          id: `diag-${page.id}-${node.id}-zero-opacity`,
          severity: 'warning',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Invisible element (opacity: 0) on ${page.name}`,
          message: `"${node.label || node.tag}" has opacity: 0 without an entrance animation.`,
          impact: 'Visitors see blank space where this element sits.',
          fixPreview: 'Restore opacity: 1.',
          safeAuto: false,
          fixKind: 'fix-invisible-opacity',
          fixLabel: 'Set Opacity 1',
        });
      }

      const fontPx = parsePx(desktopStyles['font-size']);
      if (fontPx !== null && fontPx > 0 && fontPx < 10 && TEXT_BEARER_TAGS.has(tagLow)) {
        out.push({
          id: `diag-${page.id}-${node.id}-tiny-font`,
          severity: 'warning',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Too small text (${fontPx}px) on ${page.name}`,
          message: `"${node.label || node.tag}" uses ${fontPx}px text, which is hard to read on mobile.`,
          fixPreview: 'Raise font-size to 12px.',
          safeAuto: true,
          fixKind: 'fix-tiny-font',
          fixLabel: 'Set 12px Font',
        });
      }

      const fgRgb = parseCssColorToRgb(desktopStyles.color ?? '');
      const bgRgb = parseCssColorToRgb(desktopStyles['background-color'] || desktopStyles.background || '');
      if (fgRgb && bgRgb && TEXT_BEARER_TAGS.has(tagLow)) {
        const ratio = getContrastRatio(fgRgb, bgRgb);
        if (ratio < 3.0) {
          const suggestedColor = relativeLuminance(bgRgb) > 0.35 ? '#0b0d12' : '#ffffff';
          out.push({
            id: `diag-${page.id}-${node.id}-low-contrast`,
            severity: 'warning',
            scope: 'element',
            category: 'ui-ux',
            pageId: page.id,
            nodeId: node.id,
            title: `Low text contrast (${ratio.toFixed(1)}:1) on ${page.name}`,
            message: `Foreground and background colors on "${node.label || node.tag}" blend together.`,
            impact: 'Text is illegible in daylight or for low-vision visitors (WCAG minimum 3.0:1 / 4.5:1).',
            fixPreview: `Update text color to ${suggestedColor} for crisp contrast.`,
            codeSnippet: `color: ${suggestedColor};`,
            safeAuto: true,
            fixKind: 'fix-text-contrast',
            fixLabel: 'Fix Contrast',
            fixMeta: { suggestedColor },
          });
        }
      }

      if (tagLow === 'button' || tagLow === 'a') {
        const hPx = parsePx(desktopStyles.height);
        if (hPx !== null && hPx > 0 && hPx < 28) {
          out.push({
            id: `diag-${page.id}-${node.id}-tap-target`,
            severity: 'warning',
            scope: 'element',
            category: 'ui-ux',
            pageId: page.id,
            nodeId: node.id,
            title: `Cramped tap target (${hPx}px tall) on ${page.name}`,
            message: `"${node.label || tagLow}" is shorter than mobile tap guidelines.`,
            fixPreview: 'Set min-height: 36px.',
            codeSnippet: 'min-height: 36px;',
            safeAuto: false,
            fixKind: 'fix-tap-target',
            fixLabel: 'Set 36px Min Height',
          });
        }

        if (!nodeHasReadableText(node) && !node.customCode) {
          const ariaTxt = node.label || (tagLow === 'a' ? 'Open link' : 'Action button');
          out.push({
            id: `diag-${page.id}-${node.id}-aria-label`,
            severity: 'warning',
            scope: 'element',
            category: 'accessibility',
            pageId: page.id,
            nodeId: node.id,
            title: `Icon-only <${tagLow}> missing aria-label on ${page.name}`,
            message: `Add an accessible label to "${node.label || tagLow}" for screen readers.`,
            fixPreview: `Set aria-label="${ariaTxt}".`,
            codeSnippet: `<${tagLow} aria-label="${ariaTxt}">`,
            safeAuto: true,
            fixKind: 'add-aria-label',
            fixLabel: 'Add aria-label',
          });
        }
        if (tagLow === 'button' && !(node.attrs.type ?? '').trim()) {
          out.push({
            id: `diag-${page.id}-${node.id}-btn-type`,
            severity: 'warning',
            scope: 'element',
            category: 'forms',
            pageId: page.id,
            nodeId: node.id,
            title: `Button missing explicit type attribute on ${page.name}`,
            message: `Without type="button", a <button> inside a form submits unexpectedly.`,
            fixPreview: 'Set type="button" explicitly.',
            codeSnippet: '<button type="button">',
            safeAuto: true,
            fixKind: 'add-button-type',
            fixLabel: 'Set type="button"',
          });
        }
      }

      const unitlessHit = findUnitlessNumericStyle(desktopStyles);
      if (unitlessHit) {
        out.push({
          id: `diag-${page.id}-${node.id}-unit-${unitlessHit.prop}`,
          severity: 'warning',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Missing CSS unit on "${unitlessHit.prop}: ${unitlessHit.raw}"`,
          message: `"${node.label || node.tag}" specifies a bare numeric length without px/rem/%. Browsers ignore unitless lengths.`,
          fixPreview: `Append px -> ${unitlessHit.prop}: ${unitlessHit.raw}px;`,
          codeSnippet: `${unitlessHit.prop}: ${unitlessHit.raw}px;`,
          safeAuto: true,
          fixKind: 'fix-invalid-style-unit',
          fixLabel: 'Add px Unit',
          fixMeta: { styleProp: unitlessHit.prop, fixedVal: `${unitlessHit.raw}px` },
        });
      }

      if (node.customCode?.css && node.customCode.css.trim()) {
        const cssBal = checkDelimiterBalance(node.customCode.css);
        if (cssBal.braceDiff !== 0) {
          const canAutoClose = cssBal.braceDiff > 0;
          const fixedCss = canAutoClose
            ? `${node.customCode.css.trim()}\n${'}'.repeat(cssBal.braceDiff)}`
            : node.customCode.css.trim();
          out.push({
            id: `diag-${page.id}-${node.id}-css-braces`,
            severity: 'error',
            scope: 'element',
            category: 'logic',
            pageId: page.id,
            nodeId: node.id,
            title: `Unclosed CSS brace in "${node.label || node.tag}"`,
            message:
              cssBal.braceDiff > 0
                ? `Custom CSS is missing ${cssBal.braceDiff} closing "}" brace(s). Subsequent stylesheet rules may fail to parse.`
                : `Custom CSS has ${Math.abs(cssBal.braceDiff)} extra closing "}" brace(s).`,
            fixPreview: canAutoClose
              ? `Append ${cssBal.braceDiff} missing "}" closing brace(s).`
              : 'Remove extra "}" closing brace in Custom CSS.',
            codeSnippet: fixedCss.slice(0, 140),
            safeAuto: canAutoClose,
            fixKind: canAutoClose ? 'fix-custom-css-braces' : undefined,
            fixLabel: canAutoClose ? 'Close CSS Braces' : undefined,
            fixMeta: canAutoClose ? { appendCount: String(cssBal.braceDiff) } : undefined,
          });
        }
      }

      if (node.customCode?.js && node.customCode.js.trim()) {
        const jsBal = checkDelimiterBalance(node.customCode.js);
        if (jsBal.braceDiff !== 0 || jsBal.parenDiff !== 0) {
          out.push({
            id: `diag-${page.id}-${node.id}-js-syntax`,
            severity: 'error',
            scope: 'element',
            category: 'logic',
            pageId: page.id,
            nodeId: node.id,
            title: `Unbalanced JS delimiters in "${node.label || node.tag}"`,
            message: `Custom JavaScript has unbalanced ${jsBal.braceDiff !== 0 ? 'curly braces {}' : 'parentheses ()'}, which throws a SyntaxError in exported HTML.`,
            codeSnippet: `/* Balance {} and () blocks in custom JS */\n${node.customCode.js.trim().slice(0, 110)}`,
          });
        }
      }

      if (
        node.visibility?.hideOnDesktop &&
        node.visibility?.hideOnTablet &&
        node.visibility?.hideOnMobile
      ) {
        out.push({
          id: `diag-${page.id}-${node.id}-all-vp-hidden`,
          severity: 'warning',
          scope: 'element',
          category: 'ui-ux',
          pageId: page.id,
          nodeId: node.id,
          title: `Hidden on all viewports: "${node.label || node.tag}"`,
          message: `Desktop, tablet, and mobile visibility gates are all disabled on ${page.name}.`,
          fixPreview: 'Re-enable visibility across viewports.',
          safeAuto: false,
          fixKind: 'unhide-all-viewports',
          fixLabel: 'Show on Viewports',
        });
      }

      // Media checks
      if (tagLow === 'img') {
        const imgSrc = (node.attrs.src ?? '').trim();
        if (!imgSrc) {
          out.push({
            id: `diag-${page.id}-${node.id}-img-src`,
            severity: 'error',
            scope: 'element',
            category: 'media',
            pageId: page.id,
            nodeId: node.id,
            title: `Missing image source on ${page.name}`,
            message: `Image "${node.label || node.id}" has no src URL or uploaded asset.`,
          });
        } else {
          if (isUnsafeScriptUrl(imgSrc)) {
            out.push({
              id: `diag-${page.id}-${node.id}-img-unsafe`,
              severity: 'error',
              scope: 'element',
              category: 'media',
              pageId: page.id,
              nodeId: node.id,
              title: `Unsafe image URL protocol on ${page.name}`,
              message: `Image "${node.label || node.id}" uses a dangerous URI scheme.`,
              fixPreview: 'Clear unsafe src URL.',
              safeAuto: true,
              fixKind: 'scrub-unsafe-url',
              fixLabel: 'Scrub Unsafe URL',
              fixMeta: { attrKey: 'src' },
            });
          } else if (isSafeExternalHttp(imgSrc)) {
            out.push({
              id: `diag-${page.id}-${node.id}-img-http`,
              severity: 'warning',
              scope: 'element',
              category: 'media',
              pageId: page.id,
              nodeId: node.id,
              title: `Insecure http:// image on ${page.name}`,
              message: `Upgrade "${imgSrc}" to https:// to avoid mixed-content blocks.`,
              fixPreview: 'Upgrade image src to https://.',
              safeAuto: true,
              fixKind: 'upgrade-https-url',
              fixLabel: 'Upgrade to HTTPS',
              fixMeta: { attrKey: 'src' },
            });
          }
          if (!(node.attrs.alt ?? '').trim()) {
            const suggestedAlt = cleanAssetLabel(imgSrc, node.label || 'Page visual');
            out.push({
              id: `diag-${page.id}-${node.id}-img-alt`,
              severity: 'warning',
              scope: 'element',
              category: 'accessibility',
              pageId: page.id,
              nodeId: node.id,
              title: `Missing alt text on ${page.name}`,
              message: `Add descriptive alt text to "${node.label || 'Image'}" for accessibility.`,
              fixPreview: `Set alt="${suggestedAlt}".`,
              codeSnippet: `<img src="..." alt="${suggestedAlt}">`,
              safeAuto: true,
              fixKind: 'add-img-alt',
              fixLabel: 'Add Alt Text',
              fixMeta: { suggestedAlt },
            });
          }
        }
      }

      if (tagLow === 'iframe') {
        const iSrc = (node.attrs.src ?? '').trim();
        if (!iSrc && !node.customCode) {
          out.push({
            id: `diag-${page.id}-${node.id}-iframe-src`,
            severity: 'error',
            scope: 'element',
            category: 'media',
            pageId: page.id,
            nodeId: node.id,
            title: `Empty embed frame on ${page.name}`,
            message: `Embed "${node.label || 'Iframe'}" has no src URL.`,
          });
        } else if (iSrc && isSafeExternalHttp(iSrc)) {
          out.push({
            id: `diag-${page.id}-${node.id}-iframe-http`,
            severity: 'warning',
            scope: 'element',
            category: 'media',
            pageId: page.id,
            nodeId: node.id,
            title: `Insecure http:// embed on ${page.name}`,
            message: 'HTTPS sites block plain http:// iframes.',
            fixPreview: 'Upgrade iframe src to https://.',
            safeAuto: true,
            fixKind: 'upgrade-https-url',
            fixLabel: 'Upgrade to HTTPS',
            fixMeta: { attrKey: 'src' },
          });
        }
        if (!(node.attrs.title ?? '').trim()) {
          out.push({
            id: `diag-${page.id}-${node.id}-iframe-title`,
            severity: 'warning',
            scope: 'element',
            category: 'accessibility',
            pageId: page.id,
            nodeId: node.id,
            title: `Embed missing title on ${page.name}`,
            message: `Screen readers need a title attribute on "${node.label || 'Embed'}".`,
            fixPreview: `Set title="${node.label || 'Embedded content'}".`,
            safeAuto: true,
            fixKind: 'add-iframe-title',
            fixLabel: 'Add Frame Title',
          });
        }
      }

      if (tagLow === 'video') {
        const vSrc = (node.attrs.src ?? '').trim();
        const hasSourceChild = node.children.some((c) => c.tag.toLowerCase() === 'source' && (c.attrs.src ?? '').trim());
        if (!vSrc && !hasSourceChild && !node.customCode) {
          out.push({
            id: `diag-${page.id}-${node.id}-video-src`,
            severity: 'error',
            scope: 'element',
            category: 'media',
            pageId: page.id,
            nodeId: node.id,
            title: `Missing video source on ${page.name}`,
            message: `Video "${node.label || 'Video'}" has no src URL or <source> child.`,
          });
        }
      }

      // Link safety & resolution checks
      if (tagLow === 'a') {
        const href = (node.attrs.href ?? '').trim();
        if (href && isUnsafeScriptUrl(href)) {
          out.push({
            id: `diag-${page.id}-${node.id}-unsafe-href`,
            severity: 'error',
            scope: 'element',
            category: 'links',
            pageId: page.id,
            nodeId: node.id,
            title: `Unsafe script link on ${page.name}`,
            message: `Link "${node.label || node.text || 'Link'}" contains "${href.slice(0, 24)}".`,
            impact: 'Blocks CSP compliance and creates XSS exposure.',
            fixPreview: 'Replace unsafe href with "#".',
            codeSnippet: '<a href="#">',
            safeAuto: true,
            fixKind: 'scrub-unsafe-url',
            fixLabel: 'Scrub Unsafe Link',
            fixMeta: { attrKey: 'href' },
          });
        } else if (node.attrs.href !== undefined && href === '') {
          out.push({
            id: `diag-${page.id}-${node.id}-empty-href`,
            severity: 'warning',
            scope: 'element',
            category: 'links',
            pageId: page.id,
            nodeId: node.id,
            title: `Empty href attribute on link in ${page.name}`,
            message: `An empty href="" reloads the current page instead of navigating cleanly.`,
            fixPreview: 'Set href="#" fallback target.',
            codeSnippet: '<a href="#">',
            safeAuto: true,
            fixKind: 'fix-empty-href',
            fixLabel: 'Set href="#"',
          });
        } else if (href && isSafeExternalHttp(href) && node.attrs.target === '_blank') {
          out.push({
            id: `diag-${page.id}-${node.id}-http-href`,
            severity: 'warning',
            scope: 'element',
            category: 'links',
            pageId: page.id,
            nodeId: node.id,
            title: `Plain http:// external link on ${page.name}`,
            message: `Link "${href}" uses unencrypted HTTP.`,
            fixPreview: 'Upgrade href to https://.',
            codeSnippet: `<a href="${'https://' + href.slice('http://'.length)}">`,
            safeAuto: true,
            fixKind: 'upgrade-https-url',
            fixLabel: 'Upgrade to HTTPS',
            fixMeta: { attrKey: 'href' },
          });
        }

        if (node.attrs.target === '_blank' && !(node.attrs.rel ?? '').toLowerCase().includes('noopener')) {
          out.push({
            id: `diag-${page.id}-${node.id}-noopener`,
            severity: 'warning',
            scope: 'element',
            category: 'links',
            pageId: page.id,
            nodeId: node.id,
            title: `External tab link missing rel="noopener noreferrer"`,
            message: `Link "${node.label || node.text || href || 'Link'}" opens a new tab without noopener protection.`,
            fixPreview: 'Set rel="noopener noreferrer".',
            codeSnippet: `<a href="${href || '#'}" target="_blank" rel="noopener noreferrer">`,
            safeAuto: true,
            fixKind: 'add-link-noopener',
            fixLabel: 'Add noopener',
          });
        }

        if (
          href &&
          href.endsWith('.html') &&
          !href.startsWith('http://') &&
          !href.startsWith('https://') &&
          !href.startsWith('//')
        ) {
          const targetPage = href.replace(/^\.?\//, '').split('#')[0];
          if (targetPage && !pageFilenames.has(targetPage)) {
            out.push({
              id: `diag-${page.id}-${node.id}-link`,
              severity: 'warning',
              scope: 'element',
              category: 'links',
              pageId: page.id,
              nodeId: node.id,
              title: `Unresolved page link "${targetPage}"`,
              message: `Link inside "${page.name}" points to "${targetPage}" which is not in project pages.`,
              impact: 'Clicking this navigation link produces a 404 page.',
            });
          }
        } else if (href.startsWith('#') && href.length > 1) {
          const anchor = href.slice(1).trim();
          if (anchor && anchor !== 'top' && !pageDomIds.has(anchor)) {
            out.push({
              id: `diag-${page.id}-${node.id}-anchor`,
              severity: 'warning',
              scope: 'element',
              category: 'links',
              pageId: page.id,
              nodeId: node.id,
              title: `Broken section anchor "#${anchor}" on ${page.name}`,
              message: `No element on "${page.name}" has id="${anchor}".`,
              impact: 'Clicking the anchor link will not scroll anywhere.',
            });
          }
        }
      }

      // Form & input checks
      if (tagLow === 'form') {
        const hasAction = Boolean((node.attrs.action ?? '').trim() || (node.binding?.endpoint ?? '').trim());
        const hasLogicSubmit = submitTargetIds.has(node.id);
        if (!hasAction && !hasLogicSubmit) {
          out.push({
            id: `diag-${page.id}-${node.id}-form`,
            severity: 'warning',
            scope: 'element',
            category: 'forms',
            pageId: page.id,
            nodeId: node.id,
            title: `Unconnected form on ${page.name}`,
            message: `Set an endpoint binding, action URL, or On form submit logic for "${node.label || 'Form'}".`,
            impact: 'Submitting the form reloads the page without saving user input.',
          });
        }
      }

      if (tagLow === 'input' || tagLow === 'textarea' || tagLow === 'select') {
        const inputType = (node.attrs.type ?? 'text').toLowerCase();
        const isHiddenOrButton = inputType === 'hidden' || inputType === 'submit' || inputType === 'button' || inputType === 'reset';
        if (!isHiddenOrButton) {
          if (!(node.attrs['aria-label'] ?? '').trim() && !(node.attrs.placeholder ?? '').trim()) {
            out.push({
              id: `diag-${page.id}-${node.id}-input-label`,
              severity: 'warning',
              scope: 'element',
              category: 'accessibility',
              pageId: page.id,
              nodeId: node.id,
              title: `Input missing label or placeholder on ${page.name}`,
              message: `Field "${node.label || tagLow}" has no placeholder or aria-label.`,
              fixPreview: `Add aria-label="${node.label || 'Input field'}".`,
              safeAuto: true,
              fixKind: 'add-input-label',
              fixLabel: 'Add aria-label',
            });
          }
          if (insideForm && !(node.attrs.name ?? '').trim()) {
            const slug = (node.label || node.attrs.placeholder || tagLow)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '_')
              .replace(/^_|_$/g, '') || 'field';
            out.push({
              id: `diag-${page.id}-${node.id}-input-name`,
              severity: 'warning',
              scope: 'element',
              category: 'forms',
              pageId: page.id,
              nodeId: node.id,
              title: `Form field missing "name" attribute on ${page.name}`,
              message: `"${node.label || tagLow}" has no name, so form payloads omit its value.`,
              fixPreview: `Set name="${slug}".`,
              safeAuto: true,
              fixKind: 'add-input-name',
              fixLabel: 'Assign Field Name',
              fixMeta: { suggestedName: slug },
            });
          }
        }
      }

      // Live Data Binding checks
      if (node.binding?.source) {
        const ep = (node.binding.endpoint ?? '').trim();
        if (!ep) {
          out.push({
            id: `diag-${page.id}-${node.id}-binding-empty`,
            severity: 'warning',
            scope: 'element',
            category: 'forms',
            pageId: page.id,
            nodeId: node.id,
            title: `Data binding missing endpoint on ${page.name}`,
            message: `"${node.label || node.tag}" has ${node.binding.source} binding configured with an empty URL.`,
          });
        } else if (isSafeExternalHttp(ep)) {
          out.push({
            id: `diag-${page.id}-${node.id}-binding-http`,
            severity: 'warning',
            scope: 'element',
            category: 'forms',
            pageId: page.id,
            nodeId: node.id,
            title: `Insecure http:// binding endpoint on ${page.name}`,
            message: `Binding URL "${ep}" should use https://.`,
            fixPreview: 'Upgrade binding endpoint to https://.',
            safeAuto: true,
            fixKind: 'upgrade-binding-https',
            fixLabel: 'Upgrade to HTTPS',
          });
        }
      }

      for (const child of node.children) {
        walkNode(child, depth + 1, insideClickable || isClickable, insideForm || tagLow === 'form');
      }
    };

    walkNode(page.root, 0, false, false);
  }

  return out;
}

function removeNodeRecursive(root: CanvasNode, nodeId: string): boolean {
  const idx = root.children.findIndex((c) => c.id === nodeId);
  if (idx !== -1) {
    root.children.splice(idx, 1);
    return true;
  }
  for (const ch of root.children) {
    if (removeNodeRecursive(ch, nodeId)) return true;
  }
  return false;
}

function findNodeRecursive(root: CanvasNode, nodeId: string): CanvasNode | null {
  if (root.id === nodeId) return root;
  for (const ch of root.children) {
    const found = findNodeRecursive(ch, nodeId);
    if (found) return found;
  }
  return null;
}

function mutateLogicBlockById(
  blocks: LogicBlock[],
  blockId: string,
  fn: (b: LogicBlock) => boolean
): boolean {
  for (const b of blocks) {
    if (b.id === blockId) return fn(b);
    if (b.children && mutateLogicBlockById(b.children, blockId, fn)) return true;
  }
  return false;
}

export function applyDiagnosticFix(draft: KaalonProject, diag: StudioDiagnostic): boolean {
  if (!diag.fixKind) return false;

  // Logic-scope fixes
  if (diag.scope === 'logic') {
    const stacks = draft.logicStacks ?? [];
    if (diag.fixKind === 'create-missing-fn-stack') {
      const fnName = (diag.fixMeta?.fnName ?? '').trim();
      if (!fnName) return false;
      const exists = stacks.some(
        (s) => s.event.kind === 'event-define' && s.event.params.fnName?.trim() === fnName
      );
      if (exists) return false;
      stacks.push({
        id: createNodeId('stk'),
        name: fnName,
        category: 'Custom',
        color: '#c97b24',
        enabled: true,
        event: { id: createNodeId('ev'), kind: 'event-define', params: { fnName } },
        blocks: [
          { id: createNodeId('blk'), kind: 'action-toast', params: { message: `${fnName} executed` } },
        ],
      });
      return true;
    }

    const stack = stacks.find((s) => s.id === diag.stackId);
    if (!stack) return false;

    if (diag.fixKind === 'clear-invalid-parent-stack') {
      if (!stack.parentStackId) return false;
      stack.parentStackId = undefined;
      return true;
    }

    if (!diag.blockId) return false;
    const allNodes = collectAllNodes(draft);

    const patchBlock = (blk: LogicBlock): boolean => {
      const spec = getLogicSpec(blk.kind);
      if (diag.fixKind === 'rebind-logic-target') {
        const key = diag.fixMeta?.paramKey || 'targetId';
        const candidate = findSemanticTargetCandidate(allNodes, blk.kind);
        if (!candidate) return false;
        blk.params[key] = candidate.id;
        return true;
      }
      if (diag.fixKind === 'restore-logic-default') {
        const key = diag.fixMeta?.paramKey;
        if (!key || !spec?.defaultParams[key]) return false;
        blk.params[key] = spec.defaultParams[key];
        return true;
      }
      if (diag.fixKind === 'clamp-timer-ms') {
        const key = diag.fixMeta?.paramKey || (blk.params.ms !== undefined ? 'ms' : 'intervalMs');
        blk.params[key] = '250';
        return true;
      }
      if (diag.fixKind === 'upgrade-logic-https') {
        const key = diag.fixMeta?.urlKey || 'endpoint';
        const raw = (blk.params[key] ?? '').trim();
        if (isSafeExternalHttp(raw)) {
          blk.params[key] = 'https://' + raw.slice('http://'.length);
          return true;
        }
        return false;
      }
      return false;
    };

    if (stack.event.id === diag.blockId) return patchBlock(stack.event);
    return mutateLogicBlockById(stack.blocks, diag.blockId, patchBlock);
  }

  // Page routing fix
  if (diag.fixKind === 'dedupe-page-filename' && diag.pageId) {
    const page = draft.pages.find((p) => p.id === diag.pageId);
    if (!page) return false;
    const used = new Set(draft.pages.filter((p) => p.id !== page.id).map((p) => p.filename.toLowerCase()));
    const slugBase =
      page.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'page';
    let idx = 2;
    let candidate = `${slugBase}.html`;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${slugBase}-${idx}.html`;
      idx += 1;
    }
    page.filename = candidate;
    return true;
  }

  if (diag.fixKind === 'add-page-seo' && diag.pageId) {
    const page = draft.pages.find((p) => p.id === diag.pageId);
    if (!page) return false;
    let changed = false;
    if (!(page.title ?? '').trim()) {
      page.title = diag.fixMeta?.suggestedTitle || `${page.name} — ${draft.manifest.name || 'Site'}`;
      changed = true;
    }
    if (!(page.seo?.description ?? '').trim()) {
      page.seo = {
        ...(page.seo ?? {}),
        description: diag.fixMeta?.suggestedDesc || `${page.name} page built with ${draft.manifest.name || 'Kaalon'}.`,
      };
      changed = true;
    }
    return changed;
  }

  if (!diag.pageId || !diag.nodeId) return false;
  const page = draft.pages.find((p) => p.id === diag.pageId);
  if (!page) return false;

  if (diag.fixKind === 'remove-duplicate-node' || diag.fixKind === 'remove-empty-section') {
    return removeNodeRecursive(page.root, diag.nodeId);
  }

  const node = findNodeRecursive(page.root, diag.nodeId);
  if (!node) return false;

  switch (diag.fixKind) {
    case 'convert-landmark-to-div': {
      node.tag = 'div';
      delete node.attrs['data-kaalon-shared-role'];
      return true;
    }
    case 'add-img-alt': {
      if (!node.attrs.alt?.trim()) {
        node.attrs.alt = diag.fixMeta?.suggestedAlt || node.label || 'Page visual';
        return true;
      }
      return false;
    }
    case 'dedupe-id': {
      const existingIds = new Set<string>();
      const gather = (n: CanvasNode) => {
        if (n.id !== node.id && n.attrs.id?.trim()) existingIds.add(n.attrs.id.trim());
        for (const ch of n.children) gather(ch);
      };
      gather(page.root);
      const base = (node.attrs.id || node.tag || 'el').replace(/[^a-zA-Z0-9_-]+/g, '-');
      let counter = 2;
      let nextId = `${base}-${counter}`;
      while (existingIds.has(nextId)) {
        counter += 1;
        nextId = `${base}-${counter}`;
      }
      node.attrs.id = nextId;
      return true;
    }
    case 'demote-extra-h1': {
      if (!node.styles.desktop['font-size']) {
        node.styles.desktop['font-size'] = 'clamp(1.75rem, 3vw, 2.25rem)';
      }
      node.tag = 'h2';
      return true;
    }
    case 'normalize-heading-level': {
      const suggested = diag.fixMeta?.suggestedTag;
      if (!suggested || !/^h[1-6]$/.test(suggested)) return false;
      node.tag = suggested;
      return true;
    }
    case 'unwrap-nested-interactive': {
      node.tag = 'span';
      delete node.attrs.href;
      delete node.attrs.target;
      if (!node.styles.desktop.display) node.styles.desktop.display = 'inline-block';
      return true;
    }
    case 'add-responsive-max-width': {
      node.styles.desktop['max-width'] = '100%';
      node.styles.desktop['box-sizing'] = 'border-box';
      return true;
    }
    case 'fix-negative-zindex': {
      node.styles.desktop['z-index'] = '1';
      return true;
    }
    case 'fix-invisible-opacity': {
      node.styles.desktop.opacity = '1';
      return true;
    }
    case 'fix-tiny-font': {
      node.styles.desktop['font-size'] = '12px';
      return true;
    }
    case 'fix-text-contrast': {
      node.styles.desktop.color = diag.fixMeta?.suggestedColor || '#ffffff';
      return true;
    }
    case 'fix-tap-target': {
      node.styles.desktop['min-height'] = '36px';
      return true;
    }
    case 'unhide-all-viewports': {
      if (node.visibility) {
        node.visibility.hideOnDesktop = false;
        node.visibility.hideOnTablet = false;
        node.visibility.hideOnMobile = false;
      }
      return true;
    }
    case 'add-aria-label': {
      node.attrs['aria-label'] =
        node.label || (node.tag.toLowerCase() === 'a' ? 'Open link' : 'Action button');
      return true;
    }
    case 'add-input-label': {
      node.attrs['aria-label'] = node.label || 'Input field';
      return true;
    }
    case 'add-input-name': {
      node.attrs.name = diag.fixMeta?.suggestedName || 'field';
      return true;
    }
    case 'add-link-noopener': {
      const cur = (node.attrs.rel ?? '').trim().split(/\s+/).filter(Boolean);
      if (!cur.includes('noopener')) cur.push('noopener');
      if (!cur.includes('noreferrer')) cur.push('noreferrer');
      node.attrs.rel = cur.join(' ');
      return true;
    }
    case 'scrub-unsafe-url': {
      const attrKey = diag.fixMeta?.attrKey || 'href';
      node.attrs[attrKey] = attrKey === 'href' ? '#' : '';
      return true;
    }
    case 'upgrade-https-url': {
      const attrKey = diag.fixMeta?.attrKey || 'href';
      const raw = (node.attrs[attrKey] ?? '').trim();
      if (!isSafeExternalHttp(raw)) return false;
      node.attrs[attrKey] = 'https://' + raw.slice('http://'.length);
      return true;
    }
    case 'add-iframe-title': {
      node.attrs.title = node.label || 'Embedded content';
      return true;
    }
    case 'upgrade-binding-https': {
      if (node.binding?.endpoint && isSafeExternalHttp(node.binding.endpoint)) {
        node.binding.endpoint = 'https://' + node.binding.endpoint.slice('http://'.length);
        return true;
      }
      return false;
    }
    case 'add-button-type': {
      if (!node.attrs.type?.trim()) {
        node.attrs.type = 'button';
        return true;
      }
      return false;
    }
    case 'fix-empty-href': {
      if ((node.attrs.href ?? '').trim() === '') {
        node.attrs.href = '#';
        return true;
      }
      return false;
    }
    case 'fix-invalid-style-unit': {
      const prop = diag.fixMeta?.styleProp;
      const fixedVal = diag.fixMeta?.fixedVal;
      if (!prop || !fixedVal) return false;
      node.styles.desktop[prop] = fixedVal;
      return true;
    }
    case 'fix-custom-css-braces': {
      const count = Math.max(1, Math.min(12, Number(diag.fixMeta?.appendCount || '1')));
      if (!node.customCode?.css) return false;
      node.customCode.css = `${node.customCode.css.trim()}\n${'}'.repeat(count)}`;
      return true;
    }
    default:
      return false;
  }
}

function restoreProjectSnapshot(target: KaalonProject, snapshot: KaalonProject): void {
  target.manifest = snapshot.manifest;
  target.pages = snapshot.pages;
  target.logicStacks = snapshot.logicStacks;
  target.logicGroups = snapshot.logicGroups;
  target.sharedRegions = snapshot.sharedRegions;
  target.files = snapshot.files;
}

export function applyAllSafeDiagnosticFixes(draft: KaalonProject): number {
  let fixed = 0;
  for (let pass = 0; pass < 4; pass += 1) {
    const safeDiags = validateProject(draft).filter(
      (d) => Boolean(d.fixKind) && d.safeAuto === true
    );
    if (safeDiags.length === 0) break;

    let changedInPass = false;
    for (const d of safeDiags) {
      const beforeSnapshot = JSON.parse(JSON.stringify(draft)) as KaalonProject;
      const beforeAll = validateProject(draft);
      const beforeErrCount = beforeAll.filter((x) => x.severity === 'error').length;

      if (!applyDiagnosticFix(draft, d)) continue;

      const afterAll = validateProject(draft);
      const afterErrCount = afterAll.filter((x) => x.severity === 'error').length;
      const targetStillPresent = afterAll.some((x) => x.id === d.id);

      // Post-fix verification guard: never keep a repair that adds new errors or fails to resolve itself
      if (afterErrCount > beforeErrCount || (targetStillPresent && afterAll.length >= beforeAll.length)) {
        restoreProjectSnapshot(draft, beforeSnapshot);
        continue;
      }

      fixed += 1;
      changedInPass = true;
    }

    if (!changedInPass) break;
  }
  return fixed;
}
