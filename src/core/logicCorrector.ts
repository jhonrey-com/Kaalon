import { createNodeId } from './id';
import { getLogicSpec } from './logicCompiler';
import type { CanvasNode, KaalonProject, LogicBlock, LogicStack } from './types';

export interface LogicAutoFix {
  id: string;
  stackId: string;
  blockId?: string;
  severity: 'error' | 'warning';
  code:
    | 'missing-target'
    | 'nonexistent-target'
    | 'missing-param-default'
    | 'insecure-endpoint'
    | 'empty-stack-body'
    | 'too-fast-timer'
    | 'invalid-parent-stack';
  message: string;
  fixLabel: string;
  safeAuto: boolean;
}

function isDynamicOrCssSelector(val: string): boolean {
  const t = val.trim();
  return t.startsWith('#') || t.startsWith('.') || t.startsWith('[');
}

function isExternalHttp(raw: string): boolean {
  const low = raw.trim().toLowerCase();
  return (
    low.startsWith('http://') &&
    !low.startsWith('http://localhost') &&
    !low.startsWith('http://127.0.0.1') &&
    !low.startsWith('http://[::1]')
  );
}

function collectCanvasNodes(nodes: CanvasNode[], acc: CanvasNode[] = []): CanvasNode[] {
  for (const n of nodes) {
    acc.push(n);
    if (n.children.length > 0) collectCanvasNodes(n.children, acc);
  }
  return acc;
}

function findMatchingNode(nodes: CanvasNode[], block: LogicBlock): CanvasNode | undefined {
  if (nodes.length === 0) return undefined;
  const visible = nodes.filter((n) => n.tag !== 'body' && n.attrs['data-kaalon-hidden'] !== 'true');
  const pool = visible.length > 0 ? visible : nodes.filter((n) => n.tag !== 'body');
  if (pool.length === 0) return undefined;
  const kind = block.kind;
  if (kind === 'event-submit' || kind === 'action-form-validate') {
    return pool.find((n) => n.tag === 'form') ?? pool.find((n) => n.tag === 'button');
  }
  if (
    kind === 'event-input' ||
    kind === 'sec-password-strength' ||
    kind === 'sec-lock-screen-pin' ||
    kind === 'sec-card-luhn-validate' ||
    kind === 'app-search-autocorrect' ||
    kind === 'app-locator-nearest'
  ) {
    return pool.find((n) => n.tag === 'input' || n.tag === 'textarea' || n.tag === 'select');
  }
  if (kind === 'event-click') {
    return (
      pool.find((n) => n.tag === 'button' || n.tag === 'a') ??
      pool.find((n) => n.tag !== 'header' && n.tag !== 'footer')
    );
  }
  if (kind === 'action-media-control') {
    return pool.find((n) => n.tag === 'video' || n.tag === 'audio');
  }
  return pool.find((n) => n.tag === 'div' || n.tag === 'p' || n.tag === 'span' || n.tag === 'section') ?? pool[0];
}

function hasParentCycle(stack: LogicStack, stackById: Map<string, LogicStack>): boolean {
  const seen = new Set<string>([stack.id]);
  let cur = stack.parentStackId;
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = stackById.get(cur)?.parentStackId;
  }
  return false;
}

function inspectBlockTree(
  blocks: LogicBlock[],
  stack: LogicStack,
  allNodes: CanvasNode[],
  nodeIds: Set<string>,
  fixes: LogicAutoFix[]
): void {
  for (const block of blocks) {
    const spec = getLogicSpec(block.kind);
    if (spec) {
      for (const field of spec.fields) {
        const val = (block.params[field.key] ?? '').trim();
        if (field.isTarget) {
          if (!val) {
            const candidate = findMatchingNode(allNodes, block);
            fixes.push({
              id: `fix_${stack.id}_${block.id}_${field.key}`,
              stackId: stack.id,
              blockId: block.id,
              severity: 'warning',
              code: 'missing-target',
              message: `Stack "${stack.name || stack.id}": "${spec.label}" is missing target "${field.label}".`,
              fixLabel: candidate ? `Bind to ${candidate.label}` : 'Bind first available element',
              safeAuto: Boolean(candidate),
            });
          } else if (!isDynamicOrCssSelector(val) && !nodeIds.has(val)) {
            const candidate = findMatchingNode(allNodes, block);
            fixes.push({
              id: `fix_${stack.id}_${block.id}_${field.key}_missing`,
              stackId: stack.id,
              blockId: block.id,
              severity: 'error',
              code: 'nonexistent-target',
              message: `Stack "${stack.name || stack.id}": target ID "${val}" in "${spec.label}" was deleted from the page.`,
              fixLabel: candidate ? `Rebind to ${candidate.label}` : 'Clear stale target',
              safeAuto: true,
            });
          }
        } else if (!val && spec.defaultParams[field.key]) {
          fixes.push({
            id: `fix_${stack.id}_${block.id}_${field.key}_def`,
            stackId: stack.id,
            blockId: block.id,
            severity: 'warning',
            code: 'missing-param-default',
            message: `Stack "${stack.name || stack.id}": empty "${field.label}" in "${spec.label}".`,
            fixLabel: `Restore default (${spec.defaultParams[field.key]})`,
            safeAuto: true,
          });
        }
      }
    }

    if (block.kind === 'control-interval') {
      const msVal = Number((block.params.ms ?? block.params.intervalMs ?? '').trim());
      if (Number.isFinite(msVal) && msVal > 0 && msVal < 50) {
        fixes.push({
          id: `fix_${stack.id}_${block.id}_fast_timer`,
          stackId: stack.id,
          blockId: block.id,
          severity: 'warning',
          code: 'too-fast-timer',
          message: `Stack "${stack.name || stack.id}": interval (${msVal}ms) can freeze UI rendering.`,
          fixLabel: 'Raise to 250ms',
          safeAuto: true,
        });
      }
    }

    for (const key of ['endpoint', 'url', 'verifyEndpoint', 'primaryUrl', 'fallbackUrl'] as const) {
      const raw = (block.params[key] ?? '').trim();
      if (raw && isExternalHttp(raw)) {
        fixes.push({
          id: `fix_${stack.id}_${block.id}_${key}_https`,
          stackId: stack.id,
          blockId: block.id,
          severity: 'warning',
          code: 'insecure-endpoint',
          message: `Stack "${stack.name || stack.id}": plain http:// URL in "${key}" should use https://.`,
          fixLabel: 'Upgrade to https://',
          safeAuto: true,
        });
      }
    }

    if (block.children && block.children.length > 0) {
      inspectBlockTree(block.children, stack, allNodes, nodeIds, fixes);
    }
  }
}

export function analyzeLogicFixes(project: KaalonProject, activePageId?: string): LogicAutoFix[] {
  const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
  const allNodes = collectCanvasNodes(project.pages.map((p) => p.root));
  const activeNodes = activePage ? collectCanvasNodes([activePage.root]) : allNodes;
  const preferredNodes = activeNodes.length > 0 ? activeNodes : allNodes;
  const nodeIds = new Set(allNodes.map((n) => n.id));
  const stacks = project.logicStacks ?? [];
  const stackById = new Map(stacks.map((s) => [s.id, s]));
  const fixes: LogicAutoFix[] = [];

  for (const stack of stacks) {
    if (stack.parentStackId && (!stackById.has(stack.parentStackId) || hasParentCycle(stack, stackById))) {
      fixes.push({
        id: `fix_${stack.id}_parent_cycle`,
        stackId: stack.id,
        severity: 'error',
        code: 'invalid-parent-stack',
        message: `Stack "${stack.name || stack.id}" references a missing or circular parent stack.`,
        fixLabel: 'Detach broken parent link',
        safeAuto: true,
      });
    }

    if (stack.event.kind === 'event-timer') {
      const msVal = Number((stack.event.params.ms ?? stack.event.params.intervalMs ?? '').trim());
      if (Number.isFinite(msVal) && msVal > 0 && msVal < 50) {
        fixes.push({
          id: `fix_${stack.id}_ev_fast_timer`,
          stackId: stack.id,
          blockId: stack.event.id,
          severity: 'warning',
          code: 'too-fast-timer',
          message: `Stack "${stack.name || stack.id}": trigger timer (${msVal}ms) is too fast.`,
          fixLabel: 'Raise to 250ms',
          safeAuto: true,
        });
      }
    }

    if (!stack.blocks || stack.blocks.length === 0) {
      fixes.push({
        id: `fix_${stack.id}_empty_body`,
        stackId: stack.id,
        severity: 'warning',
        code: 'empty-stack-body',
        message: `Stack "${stack.name || stack.id}" has no action blocks.`,
        fixLabel: 'Insert notice starter block',
        safeAuto: true,
      });
    } else {
      inspectBlockTree(stack.blocks, stack, preferredNodes, nodeIds, fixes);
    }

    const ev = stack.event;
    const evSpec = getLogicSpec(ev.kind);
    if (evSpec) {
      for (const f of evSpec.fields) {
        if (!f.isTarget) continue;
        const val = (ev.params[f.key] ?? '').trim();
        if (!val || (!isDynamicOrCssSelector(val) && !nodeIds.has(val))) {
          const candidate = findMatchingNode(preferredNodes, ev);
          fixes.push({
            id: `fix_${stack.id}_ev_${f.key}`,
            stackId: stack.id,
            blockId: ev.id,
            severity: val ? 'error' : 'warning',
            code: val ? 'nonexistent-target' : 'missing-target',
            message: `Event "${evSpec.label}" in "${stack.name || stack.id}" has ${val ? `deleted target "${val}"` : 'no element target'}.`,
            fixLabel: candidate ? `Bind to ${candidate.label}` : 'Needs element on page',
            safeAuto: Boolean(candidate),
          });
        }
      }
    }
  }

  return fixes;
}

function mutateBlockById(blocks: LogicBlock[], blockId: string, fn: (b: LogicBlock) => void): boolean {
  for (const b of blocks) {
    if (b.id === blockId) {
      fn(b);
      return true;
    }
    if (b.children && mutateBlockById(b.children, blockId, fn)) return true;
  }
  return false;
}

export function applyLogicFix(project: KaalonProject, fixId: string, activePageId?: string): boolean {
  const fixes = analyzeLogicFixes(project, activePageId);
  const fix = fixes.find((f) => f.id === fixId);
  if (!fix) return false;

  const stack = project.logicStacks.find((s) => s.id === fix.stackId);
  if (!stack) return false;

  const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
  const preferredNodes = activePage ? collectCanvasNodes([activePage.root]) : [];
  const fallbackNodes = collectCanvasNodes(project.pages.map((p) => p.root));
  const pool = preferredNodes.length > 0 ? preferredNodes : fallbackNodes;

  if (fix.code === 'invalid-parent-stack') {
    stack.parentStackId = undefined;
    return true;
  }

  if (fix.code === 'empty-stack-body') {
    stack.blocks.push({
      id: createNodeId('blk'),
      kind: 'action-toast',
      params: { message: `${stack.name || 'Action'} triggered` },
    });
    return true;
  }

  if (!fix.blockId) return false;

  const applyToBlock = (b: LogicBlock) => {
    const spec = getLogicSpec(b.kind);
    if (!spec) return;
    if (fix.code === 'missing-target' || fix.code === 'nonexistent-target') {
      const candidate = findMatchingNode(pool, b);
      for (const f of spec.fields) {
        if (!f.isTarget) continue;
        const cur = (b.params[f.key] ?? '').trim();
        if (!cur || fix.code === 'nonexistent-target') {
          b.params[f.key] = candidate ? candidate.id : '';
        }
      }
      return;
    }
    if (fix.code === 'missing-param-default') {
      for (const f of spec.fields) {
        if (!f.isTarget && !(b.params[f.key] ?? '').trim() && spec.defaultParams[f.key]) {
          b.params[f.key] = spec.defaultParams[f.key];
        }
      }
      return;
    }
    if (fix.code === 'too-fast-timer') {
      if (b.params.ms !== undefined) b.params.ms = '250';
      else b.params.intervalMs = '250';
      return;
    }
    if (fix.code === 'insecure-endpoint') {
      for (const key of ['endpoint', 'url', 'verifyEndpoint', 'primaryUrl', 'fallbackUrl'] as const) {
        const raw = (b.params[key] ?? '').trim();
        if (raw && isExternalHttp(raw)) {
          b.params[key] = 'https://' + raw.slice('http://'.length);
        }
      }
    }
  };

  if (stack.event.id === fix.blockId) {
    applyToBlock(stack.event);
    return true;
  }

  return mutateBlockById(stack.blocks, fix.blockId, applyToBlock);
}

export function applyAllSafeLogicFixes(project: KaalonProject, activePageId?: string): number {
  let applied = 0;
  for (let pass = 0; pass < 3; pass++) {
    const fixes = analyzeLogicFixes(project, activePageId).filter((f) => f.safeAuto);
    if (fixes.length === 0) break;
    let passCount = 0;
    for (const fix of fixes) {
      if (applyLogicFix(project, fix.id, activePageId)) passCount++;
    }
    applied += passCount;
    if (passCount === 0) break;
  }
  return applied;
}
