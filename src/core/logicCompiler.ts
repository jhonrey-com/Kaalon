import { compileExtendedLogicBlock, EXTENDED_LOGIC_SPECS } from './catalog/logicBlocksExtended';
import {
  compileEnterpriseLogicBlock,
  ENTERPRISE_LOGIC_SPECS,
} from './catalog/logicEnterpriseCatalog';
import {
  compileUltraLogicBlock,
  ULTRA_LOGIC_SPECS,
} from './catalog/logicUltraCatalog';
import { compileProLogicBlock, PRO_LOGIC_SPECS } from './catalog/logicProCatalog';
import {
  compileSecurityCloudflareLogicBlock,
  SECURITY_CLOUDFLARE_LOGIC_SPECS,
} from './catalog/securityCloudflareLogic';
import type {
  LogicBlock,
  LogicBlockCategory,
  LogicBlockKind,
  LogicGroup,
  LogicStack,
  LogicStackCategory,
} from './types';

export const LOGIC_STACK_CATEGORIES: LogicStackCategory[] = [
  'Navigation',
  'Forms & Auth',
  'Commerce',
  'API & Data',
  'UI & Motion',
  'Analytics',
  'Custom',
];

export const LOGIC_GROUP_COLORS: { hex: string; name: string }[] = [
  { hex: '#2563eb', name: 'Cobalt' },
  { hex: '#059669', name: 'Emerald' },
  { hex: '#d97706', name: 'Amber' },
  { hex: '#e11d48', name: 'Rose' },
  { hex: '#7c3aed', name: 'Violet' },
  { hex: '#0891b2', name: 'Cyan' },
  { hex: '#ea580c', name: 'Orange' },
  { hex: '#475569', name: 'Slate' },
];

export interface CompiledJsSegment {
  stackId?: string;
  groupId?: string;
  groupName?: string;
  stackName?: string;
  category?: string;
  color?: string;
  code: string;
}

export interface LogicFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  shape?: 'rect' | 'pill' | 'chip' | 'wide';
  chipPrefix?: string;
  isTarget?: boolean;
}

export interface LogicBlockSpec {
  kind: LogicBlockKind;
  category: LogicBlockCategory;
  shape: 'hat' | 'stack' | 'c-block';
  label: string;
  description?: string;
  example?: string;
  desktopOnly?: boolean;
  defaultParams: Record<string, string>;
  fields: LogicFieldSpec[];
}

export const LOGIC_CATEGORIES: { id: LogicBlockCategory; color: string }[] = [
  { id: 'Event', color: '#c97b24' },
  { id: 'Control', color: '#d99b1e' },
  { id: 'View', color: '#2d6cdf' },
  { id: 'Variable', color: '#e06c18' },
  { id: 'List', color: '#c84b18' },
  { id: 'Operator', color: '#0d9488' },
  { id: 'Network', color: '#6d28d9' },
  { id: 'Database', color: '#0f766e' },
  { id: 'Cloud', color: '#4f46e5' },
  { id: 'Data', color: '#0369a1' },
  { id: 'Device', color: '#7e22ce' },
  { id: 'Commerce', color: '#059669' },
  { id: 'Auth', color: '#db2777' },
  { id: 'Media', color: '#0284c7' },
  { id: 'Cloudflare', color: '#f38020' },
  { id: 'Security', color: '#dc2626' },
  { id: 'AI & LLM', color: '#7c3aed' },
  { id: 'Platform', color: '#0d9488' },
  { id: 'Source', color: '#4ea61c' },
];

export const LOGIC_BLOCK_SPECS: LogicBlockSpec[] = [
  // Hat Events (Ochre)
  {
    kind: 'event-load',
    category: 'Event',
    shape: 'hat',
    label: 'On page load',
    defaultParams: {},
    fields: [],
  },
  {
    kind: 'event-click',
    category: 'Event',
    shape: 'hat',
    label: 'On click',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Element', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'event-submit',
    category: 'Event',
    shape: 'hat',
    label: 'On form submit',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Form', placeholder: 'form', shape: 'chip', chipPrefix: 'Form', isTarget: true }],
  },
  {
    kind: 'event-input',
    category: 'Event',
    shape: 'hat',
    label: 'On input change',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Input', isTarget: true }],
  },
  {
    kind: 'event-scroll',
    category: 'Event',
    shape: 'hat',
    label: 'On page scroll',
    defaultParams: {},
    fields: [],
  },
  {
    kind: 'event-keydown',
    category: 'Event',
    shape: 'hat',
    label: 'On key press',
    defaultParams: { key: 'Escape' },
    fields: [{ key: 'key', label: 'Key', placeholder: 'Escape', shape: 'chip', chipPrefix: 'Key' }],
  },
  {
    kind: 'event-hashchange',
    category: 'Event',
    shape: 'hat',
    label: 'On route hash change',
    defaultParams: {},
    fields: [],
  },
  {
    kind: 'event-define',
    category: 'Event',
    shape: 'hat',
    label: 'Define',
    defaultParams: { fnName: 'Shuffle' },
    fields: [{ key: 'fnName', label: 'Function', placeholder: 'Shuffle', shape: 'rect' }],
  },
  {
    kind: 'event-hover',
    category: 'Event',
    shape: 'hat',
    label: 'On pointer hover',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Element', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'event-intersect',
    category: 'Event',
    shape: 'hat',
    label: 'On scroll into view',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Section', placeholder: 'section', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'event-timer',
    category: 'Event',
    shape: 'hat',
    label: 'On timer tick',
    defaultParams: { ms: '5000' },
    fields: [{ key: 'ms', label: 'ms', placeholder: '5000', shape: 'pill' }],
  },
  {
    kind: 'event-custom',
    category: 'Event',
    shape: 'hat',
    label: 'On custom event',
    defaultParams: { eventName: 'kaalon:ready' },
    fields: [{ key: 'eventName', label: 'Event', placeholder: 'kaalon:ready', shape: 'rect' }],
  },

  // Control C-Blocks (Golden Amber)
  {
    kind: 'control-repeat',
    category: 'Control',
    shape: 'c-block',
    label: 'repeat',
    defaultParams: { times: '52' },
    fields: [{ key: 'times', label: 'Count', placeholder: '10', shape: 'pill' }],
  },
  {
    kind: 'control-if',
    category: 'Control',
    shape: 'c-block',
    label: 'if',
    defaultParams: { varName: 'count', expected: '1' },
    fields: [
      { key: 'varName', label: 'Var', placeholder: 'count', shape: 'chip', chipPrefix: 'Var' },
      { key: 'expected', label: '==', placeholder: '1', shape: 'pill' },
    ],
  },
  {
    kind: 'control-if-else',
    category: 'Control',
    shape: 'c-block',
    label: 'if not equal',
    defaultParams: { varName: 'count', expected: '0' },
    fields: [
      { key: 'varName', label: 'Var', placeholder: 'count', shape: 'chip', chipPrefix: 'Var' },
      { key: 'expected', label: '!=', placeholder: '0', shape: 'pill' },
    ],
  },
  {
    kind: 'control-foreach',
    category: 'Control',
    shape: 'c-block',
    label: 'for each',
    defaultParams: { itemVar: 'item', listName: 'deck' },
    fields: [
      { key: 'itemVar', label: 'Item', placeholder: 'item', shape: 'chip', chipPrefix: 'Var' },
      { key: 'listName', label: 'in', placeholder: 'deck', shape: 'chip', chipPrefix: 'List' },
    ],
  },
  {
    kind: 'control-wait',
    category: 'Control',
    shape: 'c-block',
    label: 'wait (ms)',
    defaultParams: { ms: '400' },
    fields: [{ key: 'ms', label: 'ms', placeholder: '400', shape: 'pill' }],
  },
  {
    kind: 'control-debounce',
    category: 'Control',
    shape: 'c-block',
    label: 'debounce (ms)',
    defaultParams: { key: 'search', ms: '250' },
    fields: [
      { key: 'key', label: 'Key', placeholder: 'search', shape: 'chip', chipPrefix: 'Timer' },
      { key: 'ms', label: 'ms', placeholder: '250', shape: 'pill' },
    ],
  },
  {
    kind: 'control-interval',
    category: 'Control',
    shape: 'c-block',
    label: 'every (ms)',
    defaultParams: { ms: '1000' },
    fields: [{ key: 'ms', label: 'ms', placeholder: '1000', shape: 'pill' }],
  },
  {
    kind: 'control-try',
    category: 'Control',
    shape: 'c-block',
    label: 'try / catch error',
    defaultParams: { fallbackNotice: 'Action failed gracefully' },
    fields: [{ key: 'fallbackNotice', label: 'Fallback', placeholder: 'Error notice', shape: 'rect' }],
  },

  // Direct Source (Vivid Green)
  {
    kind: 'source-direct',
    category: 'Source',
    shape: 'stack',
    label: 'add source directly',
    defaultParams: { code: "console.log('Kaalon ready');" },
    fields: [{ key: 'code', label: 'JS', placeholder: 'document.title = "Ready";', shape: 'wide' }],
  },

  // View / DOM (Cobalt Blue)
  {
    kind: 'action-set-text',
    category: 'View',
    shape: 'stack',
    label: 'setText',
    defaultParams: { targetId: '', text: 'Updated text' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'text', label: 'text', placeholder: 'Updated text', shape: 'rect' },
    ],
  },
  {
    kind: 'action-load-url',
    category: 'View',
    shape: 'stack',
    label: 'loadUrl',
    defaultParams: { targetId: '', url: 'https://example.com' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'frame', shape: 'chip', chipPrefix: 'Frame', isTarget: true },
      { key: 'url', label: 'url', placeholder: 'https://example.com', shape: 'rect' },
    ],
  },
  {
    kind: 'action-toggle-class',
    category: 'View',
    shape: 'stack',
    label: 'toggleClass',
    defaultParams: { targetId: '', className: 'is-active' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'className', label: 'class', placeholder: 'is-active', shape: 'rect' },
    ],
  },
  {
    kind: 'action-set-style',
    category: 'View',
    shape: 'stack',
    label: 'setStyle',
    defaultParams: { targetId: '', prop: 'color', value: '#3b82f6' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'prop', label: 'prop', placeholder: 'color', shape: 'rect' },
      { key: 'value', label: 'val', placeholder: '#3b82f6', shape: 'rect' },
    ],
  },
  {
    kind: 'action-set-visible',
    category: 'View',
    shape: 'stack',
    label: 'setVisible',
    defaultParams: { targetId: '', mode: 'toggle' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'mode', label: 'mode', placeholder: 'toggle', shape: 'rect' },
    ],
  },
  {
    kind: 'action-scroll-to',
    category: 'View',
    shape: 'stack',
    label: 'scrollTo',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Target', placeholder: 'section', shape: 'chip', chipPrefix: 'Section', isTarget: true }],
  },
  {
    kind: 'action-navigate',
    category: 'View',
    shape: 'stack',
    label: 'navigateTo',
    defaultParams: { url: 'index.html' },
    fields: [{ key: 'url', label: 'url', placeholder: 'about.html', shape: 'rect' }],
  },
  {
    kind: 'action-toast',
    category: 'View',
    shape: 'stack',
    label: 'showNotice',
    defaultParams: { message: 'Action completed' },
    fields: [{ key: 'message', label: 'msg', placeholder: 'Action completed', shape: 'rect' }],
  },
  {
    kind: 'action-call-fn',
    category: 'View',
    shape: 'stack',
    label: 'callFunction',
    defaultParams: { fnName: 'Shuffle' },
    fields: [{ key: 'fnName', label: 'fn', placeholder: 'Shuffle', shape: 'rect' }],
  },

  // Variable (Vivid Orange)
  {
    kind: 'action-set-var',
    category: 'Variable',
    shape: 'stack',
    label: 'set',
    defaultParams: { name: 'random', expr: 'random(0, 51)' },
    fields: [
      { key: 'name', label: 'Var', placeholder: 'random', shape: 'chip', chipPrefix: 'Number' },
      { key: 'expr', label: 'to', placeholder: '0 or random(0, 51)', shape: 'wide' },
    ],
  },
  {
    kind: 'action-inc-var',
    category: 'Variable',
    shape: 'stack',
    label: 'change',
    defaultParams: { name: 'count', delta: '1' },
    fields: [
      { key: 'name', label: 'Var', placeholder: 'count', shape: 'chip', chipPrefix: 'Number' },
      { key: 'delta', label: 'by', placeholder: '1', shape: 'pill' },
    ],
  },
  {
    kind: 'action-storage-save',
    category: 'Variable',
    shape: 'stack',
    label: 'saveStorage',
    defaultParams: { key: 'kaalon_pref', value: 'saved' },
    fields: [
      { key: 'key', label: 'key', placeholder: 'kaalon_pref', shape: 'rect' },
      { key: 'value', label: 'val', placeholder: 'saved', shape: 'rect' },
    ],
  },

  // List (Terracotta)
  {
    kind: 'list-create',
    category: 'List',
    shape: 'stack',
    label: 'createList',
    defaultParams: { listName: 'deck', items: 'A, B, C' },
    fields: [
      { key: 'listName', label: 'List', placeholder: 'deck', shape: 'chip', chipPrefix: 'List' },
      { key: 'items', label: 'items', placeholder: 'A, B, C', shape: 'rect' },
    ],
  },
  {
    kind: 'list-add',
    category: 'List',
    shape: 'stack',
    label: 'add',
    defaultParams: { value: 'getAt(deck, random)', listName: 'shuffled' },
    fields: [
      { key: 'value', label: 'value', placeholder: 'item or getAt(deck, random)', shape: 'rect' },
      { key: 'listName', label: 'to', placeholder: 'shuffled', shape: 'chip', chipPrefix: 'List String' },
    ],
  },
  {
    kind: 'list-delete-at',
    category: 'List',
    shape: 'stack',
    label: 'delete at',
    defaultParams: { index: 'random', listName: 'deck' },
    fields: [
      { key: 'index', label: 'index', placeholder: '0 or random', shape: 'pill' },
      { key: 'listName', label: 'of', placeholder: 'deck', shape: 'chip', chipPrefix: 'List' },
    ],
  },
  {
    kind: 'list-clear',
    category: 'List',
    shape: 'stack',
    label: 'clear',
    defaultParams: { listName: 'deck' },
    fields: [{ key: 'listName', label: 'List', placeholder: 'deck', shape: 'chip', chipPrefix: 'List' }],
  },

  // Network (Purple)
  {
    kind: 'action-copy-clipboard',
    category: 'View',
    shape: 'stack',
    label: 'copy text',
    defaultParams: { text: 'https://kaalon.org' },
    fields: [{ key: 'text', label: 'Value', placeholder: 'Text to copy', shape: 'rect' }],
  },
  {
    kind: 'action-toggle-attr',
    category: 'View',
    shape: 'stack',
    label: 'toggle attr',
    defaultParams: { targetId: '', attr: 'open' },
    fields: [
      { key: 'targetId', label: 'Element', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'attr', label: 'attr', placeholder: 'open', shape: 'rect' },
    ],
  },
  {
    kind: 'action-storage-load',
    category: 'Variable',
    shape: 'stack',
    label: 'load storage',
    defaultParams: { varName: 'saved', key: 'kaalon_key' },
    fields: [
      { key: 'varName', label: 'Into Var', placeholder: 'saved', shape: 'chip', chipPrefix: 'Var' },
      { key: 'key', label: 'Key', placeholder: 'kaalon_key', shape: 'rect' },
    ],
  },
  {
    kind: 'action-console-log',
    category: 'Source',
    shape: 'stack',
    label: 'console log',
    defaultParams: { value: 'count' },
    fields: [{ key: 'value', label: 'Expr', placeholder: 'count', shape: 'rect' }],
  },
  {
    kind: 'action-fetch',
    category: 'Network',
    shape: 'stack',
    label: 'fetch',
    defaultParams: { method: 'GET', endpoint: '/api/status', targetId: '' },
    fields: [
      { key: 'method', label: 'method', placeholder: 'GET', shape: 'pill' },
      { key: 'endpoint', label: 'url', placeholder: '/api/status', shape: 'rect' },
      { key: 'targetId', label: 'into', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-fetch-json',
    category: 'Network',
    shape: 'stack',
    label: 'fetch JSON API',
    defaultParams: { endpoint: '/api/data', varName: 'apiData', authKey: '' },
    fields: [
      { key: 'endpoint', label: 'url', placeholder: '/api/data', shape: 'rect' },
      { key: 'varName', label: 'Var', placeholder: 'apiData', shape: 'chip', chipPrefix: 'Var' },
      { key: 'authKey', label: 'TokenKey', placeholder: 'api_token', shape: 'rect' },
    ],
  },
  {
    kind: 'action-ws-connect',
    category: 'Network',
    shape: 'stack',
    label: 'WebSocket listen',
    defaultParams: { url: 'wss://example.com/ws', targetId: '' },
    fields: [
      { key: 'url', label: 'ws url', placeholder: 'wss://...', shape: 'rect' },
      { key: 'targetId', label: 'into', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-auth-guard',
    category: 'Auth',
    shape: 'stack',
    label: 'require auth key',
    defaultParams: { storageKey: 'kaalon_auth_token', redirectUrl: 'login.html' },
    fields: [
      { key: 'storageKey', label: 'Key', placeholder: 'kaalon_auth_token', shape: 'rect' },
      { key: 'redirectUrl', label: 'else goto', placeholder: 'login.html', shape: 'rect' },
    ],
  },
  {
    kind: 'action-filter-list',
    category: 'View',
    shape: 'stack',
    label: 'filter elements',
    defaultParams: { selector: '[data-filter-item]', queryVar: 'inputValue' },
    fields: [
      { key: 'selector', label: 'Selector', placeholder: '[data-filter-item]', shape: 'rect' },
      { key: 'queryVar', label: 'By Var', placeholder: 'inputValue', shape: 'chip', chipPrefix: 'Var' },
    ],
  },
  {
    kind: 'action-cart-add',
    category: 'Commerce',
    shape: 'stack',
    label: 'add to cart',
    defaultParams: { item: 'Product Item', price: '49' },
    fields: [
      { key: 'item', label: 'Item', placeholder: 'Product', shape: 'rect' },
      { key: 'price', label: '$', placeholder: '49', shape: 'pill' },
    ],
  },
  {
    kind: 'action-form-validate',
    category: 'View',
    shape: 'stack',
    label: 'validate input',
    defaultParams: { targetId: '', minLen: '3' },
    fields: [
      { key: 'targetId', label: 'Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'minLen', label: 'min', placeholder: '3', shape: 'pill' },
    ],
  },
  {
    kind: 'action-open-dialog',
    category: 'View',
    shape: 'stack',
    label: 'open dialog modal',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Dialog', placeholder: 'dialog', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'action-close-dialog',
    category: 'View',
    shape: 'stack',
    label: 'close dialog modal',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Dialog', placeholder: 'dialog', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'action-scroll-anchor',
    category: 'View',
    shape: 'stack',
    label: 'scroll to anchor',
    defaultParams: { anchor: '#overview' },
    fields: [{ key: 'anchor', label: '#Anchor', placeholder: '#overview', shape: 'rect' }],
  },
  {
    kind: 'action-apply-discount',
    category: 'Commerce',
    shape: 'stack',
    label: 'apply promo discount',
    defaultParams: { codeInputId: '', totalVar: 'total', code: 'SAVE20', percent: '20', outputId: '' },
    fields: [
      { key: 'codeInputId', label: 'Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'code', label: 'Code', placeholder: 'SAVE20', shape: 'rect' },
      { key: 'percent', label: '% Off', placeholder: '20', shape: 'pill' },
      { key: 'outputId', label: 'Display', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-math-eval',
    category: 'Operator',
    shape: 'stack',
    label: 'compute math formula',
    defaultParams: { expr: '(a * b) + 10', aId: '', bId: '', outputId: '', varName: 'mathResult' },
    fields: [
      { key: 'expr', label: 'Expr', placeholder: '(a * b) + 10', shape: 'rect' },
      { key: 'aId', label: 'Var a', placeholder: 'input A', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'bId', label: 'Var b', placeholder: 'input B', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'outputId', label: 'Result', placeholder: 'target', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-unlock-content',
    category: 'Auth',
    shape: 'stack',
    label: 'unlock private section',
    defaultParams: { inputId: '', passcode: 'MEMBER2026', targetId: '' },
    fields: [
      { key: 'inputId', label: 'Pass Input', placeholder: 'input', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'passcode', label: 'Code', placeholder: 'MEMBER2026', shape: 'rect' },
      { key: 'targetId', label: 'Reveal', placeholder: 'section', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-social-post',
    category: 'List',
    shape: 'stack',
    label: 'publish social post',
    defaultParams: { inputId: '', feedId: '', author: '@member' },
    fields: [
      { key: 'inputId', label: 'Composer', placeholder: 'textarea', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'feedId', label: 'Feed', placeholder: 'stream', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'author', label: 'Handle', placeholder: '@member', shape: 'rect' },
    ],
  },
  {
    kind: 'action-send-email',
    category: 'Network',
    shape: 'stack',
    label: 'send email form',
    defaultParams: { endpoint: '/api/mail', formId: '' },
    fields: [
      { key: 'endpoint', label: 'Relay URL', placeholder: '/api/mail', shape: 'rect' },
      { key: 'formId', label: 'Form', placeholder: 'form', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-add-class',
    category: 'View',
    shape: 'stack',
    label: 'addClass',
    defaultParams: { targetId: '', className: 'is-open' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'className', label: 'class', placeholder: 'is-open', shape: 'rect' },
    ],
  },
  {
    kind: 'action-remove-class',
    category: 'View',
    shape: 'stack',
    label: 'removeClass',
    defaultParams: { targetId: '', className: 'is-open' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'className', label: 'class', placeholder: 'is-open', shape: 'rect' },
    ],
  },
  {
    kind: 'action-set-attr',
    category: 'View',
    shape: 'stack',
    label: 'setAttribute',
    defaultParams: { targetId: '', attr: 'aria-expanded', value: 'true' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'attr', label: 'attr', placeholder: 'aria-expanded', shape: 'rect' },
      { key: 'value', label: 'val', placeholder: 'true', shape: 'pill' },
    ],
  },
  {
    kind: 'action-focus',
    category: 'View',
    shape: 'stack',
    label: 'focus element',
    defaultParams: { targetId: '' },
    fields: [{ key: 'targetId', label: 'Element', placeholder: 'input', shape: 'chip', chipPrefix: 'Element', isTarget: true }],
  },
  {
    kind: 'action-dispatch-event',
    category: 'Source',
    shape: 'stack',
    label: 'dispatch custom event',
    defaultParams: { eventName: 'kaalon:ready' },
    fields: [{ key: 'eventName', label: 'Event', placeholder: 'kaalon:ready', shape: 'rect' }],
  },
  {
    kind: 'action-media-control',
    category: 'Media',
    shape: 'stack',
    label: 'control video/audio',
    defaultParams: { targetId: '', command: 'toggle' },
    fields: [
      { key: 'targetId', label: 'Media', placeholder: 'video/audio', shape: 'chip', chipPrefix: 'Media', isTarget: true },
      { key: 'command', label: 'cmd', placeholder: 'play | pause | toggle', shape: 'pill' },
    ],
  },
  {
    kind: 'action-toggle-theme',
    category: 'View',
    shape: 'stack',
    label: 'toggle page theme',
    defaultParams: { storageKey: 'site_theme' },
    fields: [{ key: 'storageKey', label: 'Key', placeholder: 'site_theme', shape: 'rect' }],
  },
  {
    kind: 'action-share-link',
    category: 'View',
    shape: 'stack',
    label: 'share page URL',
    defaultParams: { title: 'Check this out', url: '' },
    fields: [
      { key: 'title', label: 'Title', placeholder: 'Share title', shape: 'rect' },
      { key: 'url', label: 'URL', placeholder: 'current page if empty', shape: 'rect' },
    ],
  },
  {
    kind: 'action-shortlink',
    category: 'Network',
    shape: 'stack',
    label: 'copy shortlink',
    defaultParams: { baseDomain: 'https://sho.rt', slug: 'launch', outputId: '' },
    fields: [
      { key: 'baseDomain', label: 'Domain', placeholder: 'https://sho.rt', shape: 'rect' },
      { key: 'slug', label: 'Slug', placeholder: 'launch', shape: 'pill' },
      { key: 'outputId', label: 'Display', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-api-connect',
    category: 'Network',
    shape: 'stack',
    label: 'API Connect (JSON)',
    defaultParams: { method: 'POST', endpoint: '/api/v1/submit', bodyVar: 'payload', authKey: 'api_token', targetId: '' },
    fields: [
      { key: 'method', label: 'Method', placeholder: 'POST', shape: 'pill' },
      { key: 'endpoint', label: 'URL', placeholder: '/api/v1/submit', shape: 'rect' },
      { key: 'bodyVar', label: 'Var', placeholder: 'payload', shape: 'chip', chipPrefix: 'Body' },
      { key: 'targetId', label: 'Output', placeholder: 'element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-url-params',
    category: 'Variable',
    shape: 'stack',
    label: 'read URL query param',
    defaultParams: { param: 'ref', varName: 'urlParam', targetId: '' },
    fields: [
      { key: 'param', label: 'Key', placeholder: 'ref', shape: 'pill' },
      { key: 'varName', label: 'Into Var', placeholder: 'urlParam', shape: 'chip', chipPrefix: 'Var' },
      { key: 'targetId', label: 'Display', placeholder: 'optional element', shape: 'chip', chipPrefix: 'Element', isTarget: true },
    ],
  },
  {
    kind: 'action-auth-session',
    category: 'Auth',
    shape: 'stack',
    label: 'manage auth session',
    defaultParams: { action: 'set', storageKey: 'kaalon_session', value: 'active', redirectUrl: '' },
    fields: [
      { key: 'action', label: 'Op', placeholder: 'set | clear', shape: 'pill' },
      { key: 'storageKey', label: 'Key', placeholder: 'kaalon_session', shape: 'rect' },
      { key: 'redirectUrl', label: 'Redirect', placeholder: 'dashboard.html', shape: 'rect' },
    ],
  },
  {
    kind: 'action-shortcut-bind',
    category: 'Control',
    shape: 'c-block',
    label: 'on shortcut Ctrl+',
    defaultParams: { key: 'b' },
    fields: [{ key: 'key', label: 'Key', placeholder: 'b', shape: 'pill' }],
  },
  {
    kind: 'action-scroll-progress',
    category: 'View',
    shape: 'stack',
    label: 'update scroll progress',
    defaultParams: { targetId: '', mode: 'width' },
    fields: [
      { key: 'targetId', label: 'Target', placeholder: 'progress bar', shape: 'chip', chipPrefix: 'Element', isTarget: true },
      { key: 'mode', label: 'Mode', placeholder: 'width | text', shape: 'pill' },
    ],
  },
  ...EXTENDED_LOGIC_SPECS,
  ...SECURITY_CLOUDFLARE_LOGIC_SPECS,
  ...PRO_LOGIC_SPECS,
  ...ENTERPRISE_LOGIC_SPECS,
  ...ULTRA_LOGIC_SPECS,
];

export function getLogicBlockDescription(spec: LogicBlockSpec): string {
  if (spec.description) return spec.description;
  const fieldsText =
    spec.fields.length > 0
      ? ` Inputs: ${spec.fields.map((f) => f.label || f.key).join(', ')}.`
      : '';
  return `${spec.category} ${spec.shape} block that executes "${spec.label}" in generated app.js.${fieldsText}`;
}

export const REPORTER_SNIPPETS: { label: string; expr: string }[] = [
  { label: 'pick random (0) to (10)', expr: 'random(0, 10)' },
  { label: 'length of List : deck', expr: 'lengthOf(deck)' },
  { label: 'get at (random) of deck', expr: 'getAt(deck, random)' },
  { label: 'inputValue', expr: 'state.inputValue' },
  { label: 'scrollY', expr: 'window.scrollY' },
  { label: 'storageGet(key)', expr: "storageGet('kaalon_key')" },
  { label: 'Date.now()', expr: 'Date.now()' },
  { label: 'location.pathname', expr: 'location.pathname' },
];

export function getLogicSpec(kind: LogicBlockKind): LogicBlockSpec | undefined {
  return LOGIC_BLOCK_SPECS.find((s) => s.kind === kind);
}

function safeIdent(raw: string, fallback = 'item'): string {
  const clean = raw.replace(/[^a-zA-Z0-9_]/g, '');
  if (!clean || /^[0-9]/.test(clean)) return fallback;
  return clean;
}

function selectorForId(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9_-]/g, '');
  return `[data-kaalon-id="${clean}"]`;
}

function compileValueExpr(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '0';

  // random(min, max) -> Math.floor(Math.random() * ((max) - (min) + 1)) + (min)
  if (/^random\(/i.test(trimmed) && trimmed.endsWith(')')) {
    const inner = trimmed.slice(7, -1);
    const commaIdx = inner.indexOf(',');
    if (commaIdx !== -1) {
      const min = compileValueExpr(inner.slice(0, commaIdx));
      const max = compileValueExpr(inner.slice(commaIdx + 1));
      return `(Math.floor(Math.random() * ((${max}) - (${min}) + 1)) + (${min}))`;
    }
  }

  // lengthOf(list) -> (lists["list"]?.length ?? 0)
  const lenMatch = /^lengthOf\(\s*([a-zA-Z0-9_]+)\s*\)$/i.exec(trimmed);
  if (lenMatch) {
    return `(lists[${JSON.stringify(safeIdent(lenMatch[1], 'deck'))}]?.length ?? 0)`;
  }

  // getAt(list, idx) -> lists["list"]?.[idx]
  if (/^getAt\(/i.test(trimmed) && trimmed.endsWith(')')) {
    const inner = trimmed.slice(6, -1);
    const commaIdx = inner.indexOf(',');
    if (commaIdx !== -1) {
      const lName = safeIdent(inner.slice(0, commaIdx).trim(), 'deck');
      const idx = compileValueExpr(inner.slice(commaIdx + 1));
      return `lists[${JSON.stringify(lName)}]?.[${idx}]`;
    }
  }

  if (trimmed === 'state.inputValue') return 'state.inputValue';
  if (trimmed === 'window.scrollY') return 'window.scrollY';
  if (trimmed === 'Date.now()') return 'Date.now()';
  if (trimmed === 'location.pathname') return 'window.location.pathname';
  const stMatch = /^storageGet\(\s*['"]([^'"]+)['"]\s*\)$/.exec(trimmed);
  if (stMatch) {
    return `(localStorage.getItem(${JSON.stringify(stMatch[1])}) ?? '')`;
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return trimmed;
  if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmed)) {
    return `state[${JSON.stringify(trimmed)}]`;
  }
  return JSON.stringify(trimmed);
}

function wrapAdvancedBlock(block: LogicBlock, bodyLines: string[], indent: number): string[] {
  const adv = block.advanced;
  const pad = ' '.repeat(indent);
  if (!adv) return bodyLines;

  const out: string[] = [];
  if (adv.note?.trim()) {
    out.push(`${pad}// Note: ${adv.note.trim().replace(/\r?\n/g, ' ')}`);
  }
  if (adv.disabled) {
    out.push(`${pad}// [Bypassed: ${block.kind}]`);
    return out;
  }

  let wrapped = [...bodyLines];
  if (adv.resultVar?.trim()) {
    const rv = safeIdent(adv.resultVar.trim(), 'result');
    wrapped.push(`${pad}state[${JSON.stringify(rv)}] = state.apiData ?? state.lastMessage ?? true;`);
  }

  const retries = Math.max(0, Math.min(5, Math.floor(Number(adv.retryCount ?? 0) || 0)));
  const policy = adv.errorPolicy;
  if (retries > 0 || (policy && policy !== 'continue')) {
    const catchAction =
      policy === 'log'
        ? `console.error(${JSON.stringify(`[Kaalon ${block.kind}]`)}, _err);`
        : policy === 'toast'
          ? `window.__kaalonNotice?.(${JSON.stringify(`Action error (${block.kind})`)});`
          : policy === 'throw'
            ? `throw _err;`
            : '';
    if (retries > 0) {
      wrapped = [
        `${pad}for (let _try = 0; _try <= ${retries}; _try++) { try {`,
        ...wrapped.map((l) => `  ${l}`),
        `${pad}  break; } catch (_err) { if (_try === ${retries}) { ${catchAction} } }`,
        `${pad}}`,
      ];
    } else {
      wrapped = [
        `${pad}try {`,
        ...wrapped.map((l) => `  ${l}`),
        `${pad}} catch (_err) { ${catchAction} }`,
      ];
    }
  }

  if (adv.runOnce) {
    const flag = JSON.stringify(`__once_${block.id}`);
    wrapped = [
      `${pad}if (!state[${flag}]) { state[${flag}] = true;`,
      ...wrapped.map((l) => `  ${l}`),
      `${pad}}`,
    ];
  }

  if (adv.guardExpr?.trim()) {
    const cond = compileValueExpr(adv.guardExpr.trim());
    wrapped = [
      `${pad}if (${cond}) {`,
      ...wrapped.map((l) => `  ${l}`),
      `${pad}}`,
    ];
  }

  if (adv.delayMs && adv.delayMs > 0) {
    const ms = Math.min(120_000, Math.floor(adv.delayMs));
    wrapped = [
      `${pad}setTimeout(() => {`,
      ...wrapped.map((l) => `  ${l}`),
      `${pad}}, ${ms});`,
    ];
  }

  if (adv.asyncMode) {
    wrapped = [
      `${pad}(async () => {`,
      ...wrapped.map((l) => `  ${l}`),
      `${pad}})();`,
    ];
  }

  return [...out, ...wrapped];
}

function compileSingleBlock(block: LogicBlock, indent: number, includeGuides: boolean): string[] {
  const pad = ' '.repeat(indent);
  const lines: string[] = [];
  const p = block.params;
  switch (block.kind) {
      case 'source-direct': {
        const rawCode = (p.code ?? '').trim();
        if (!rawCode) break;
        if (includeGuides) lines.push(`${pad}// Direct custom JavaScript statement`);
        for (const line of rawCode.split('\n')) {
          lines.push(`${pad}${line}`);
        }
        break;
      }
      case 'action-set-text': {
        if (!p.targetId) break;
        if (includeGuides) lines.push(`${pad}// Update visible text on the target element`);
        lines.push(`${pad}const el = document.querySelector(${JSON.stringify(selectorForId(p.targetId))});`);
        lines.push(`${pad}if (el) el.textContent = ${JSON.stringify(p.text ?? '')};`);
        break;
      }
      case 'action-load-url': {
        if (!p.targetId || !p.url) break;
        if (includeGuides) lines.push(`${pad}// Load URL into embedded frame or link target`);
        lines.push(`${pad}const frame = document.querySelector(${JSON.stringify(selectorForId(p.targetId))});`);
        lines.push(`${pad}if (frame) { if ('src' in frame) frame.src = ${JSON.stringify(p.url)}; else window.location.href = ${JSON.stringify(p.url)}; }`);
        break;
      }
      case 'action-toggle-class': {
        if (!p.targetId) break;
        if (includeGuides) lines.push(`${pad}// Toggle a CSS utility class on the target`);
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.classList.toggle(${JSON.stringify(p.className || 'is-active')});`);
        break;
      }
      case 'action-set-visible': {
        if (!p.targetId) break;
        const mode = (p.mode || 'toggle').toLowerCase();
        const sel = JSON.stringify(selectorForId(p.targetId));
        if (includeGuides) lines.push(`${pad}// Show, hide, or toggle element display`);
        if (mode === 'hide') {
          lines.push(`${pad}const hEl = document.querySelector(${sel}); if (hEl) hEl.style.display = 'none';`);
        } else if (mode === 'show') {
          lines.push(`${pad}const sEl = document.querySelector(${sel}); if (sEl) sEl.style.display = '';`);
        } else {
          lines.push(`${pad}const tEl = document.querySelector(${sel}); if (tEl) tEl.style.display = tEl.style.display === 'none' ? '' : 'none';`);
        }
        break;
      }
      case 'action-set-style': {
        if (!p.targetId || !p.prop) break;
        if (includeGuides) lines.push(`${pad}// Apply an inline CSS property value`);
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.style.setProperty(${JSON.stringify(p.prop)}, ${JSON.stringify(p.value ?? '')});`);
        break;
      }
      case 'action-scroll-to': {
        if (!p.targetId) break;
        if (includeGuides) lines.push(`${pad}// Smoothly scroll the page to the target section`);
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.scrollIntoView({ behavior: 'smooth' });`);
        break;
      }
      case 'action-navigate': {
        const url = p.url || 'index.html';
        if (includeGuides) lines.push(`${pad}// Navigate to another page or URL`);
        lines.push(`${pad}window.location.href = ${JSON.stringify(url)};`);
        break;
      }
      case 'action-toast': {
        if (includeGuides) lines.push(`${pad}// Display a temporary floating notice`);
        lines.push(`${pad}window.__kaalonNotice?.(${JSON.stringify(p.message || 'Done')});`);
        break;
      }
      case 'action-call-fn': {
        const fnName = safeIdent(p.fnName || 'Shuffle', 'runAction');
        if (includeGuides) lines.push(`${pad}// Invoke defined reusable function`);
        lines.push(`${pad}fns[${JSON.stringify(fnName)}]?.();`);
        break;
      }
      case 'action-set-var': {
        const vName = safeIdent(p.name || 'count');
        const expr = compileValueExpr(p.expr ?? p.value ?? '0');
        if (includeGuides) lines.push(`${pad}// Store evaluated value in state variable`);
        lines.push(`${pad}state[${JSON.stringify(vName)}] = ${expr};`);
        break;
      }
      case 'action-inc-var': {
        const vName = safeIdent(p.name || 'count');
        const delta = Number(p.delta ?? '1') || 0;
        if (includeGuides) lines.push(`${pad}// Increment numeric state variable`);
        lines.push(`${pad}state[${JSON.stringify(vName)}] = Number(state[${JSON.stringify(vName)}] || 0) + ${delta};`);
        break;
      }
      case 'action-storage-save': {
        if (includeGuides) lines.push(`${pad}// Persist value across browser reloads`);
        lines.push(`${pad}try { localStorage.setItem(${JSON.stringify(p.key || 'kaalon_key')}, ${JSON.stringify(p.value ?? '')}); } catch {}`);
        break;
      }
      case 'list-create': {
        const lName = safeIdent(p.listName || 'deck', 'deck');
        const items = (p.items || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (includeGuides) lines.push(`${pad}// Initialize list array`);
        lines.push(`${pad}lists[${JSON.stringify(lName)}] = ${JSON.stringify(items)};`);
        break;
      }
      case 'list-add': {
        const lName = safeIdent(p.listName || 'shuffled', 'shuffled');
        const valExpr = compileValueExpr(p.value ?? '');
        if (includeGuides) lines.push(`${pad}// Append item to list`);
        lines.push(`${pad}lists[${JSON.stringify(lName)}] ??= [];`);
        lines.push(`${pad}lists[${JSON.stringify(lName)}].push(${valExpr});`);
        break;
      }
      case 'list-delete-at': {
        const lName = safeIdent(p.listName || 'deck', 'deck');
        const idxExpr = compileValueExpr(p.index ?? '0');
        if (includeGuides) lines.push(`${pad}// Remove item at index from list`);
        lines.push(`${pad}lists[${JSON.stringify(lName)}]?.splice(Number(${idxExpr}) || 0, 1);`);
        break;
      }
      case 'list-clear': {
        const lName = safeIdent(p.listName || 'deck', 'deck');
        if (includeGuides) lines.push(`${pad}// Clear all items from list`);
        lines.push(`${pad}lists[${JSON.stringify(lName)}] = [];`);
        break;
      }
      case 'action-fetch': {
        const method = p.method === 'POST' ? 'POST' : 'GET';
        const endpoint = p.endpoint || '/api/status';
        const target = p.targetId ? JSON.stringify(selectorForId(p.targetId)) : null;
        if (includeGuides) lines.push(`${pad}// Request data from a backend endpoint`);
        lines.push(`${pad}fetch(${JSON.stringify(endpoint)}, { method: ${JSON.stringify(method)} })`);
        lines.push(`${pad}  .then((r) => r.text())`);
        if (target) {
          lines.push(`${pad}  .then((txt) => { const out = document.querySelector(${target}); if (out) out.textContent = txt; })`);
        }
        lines.push(`${pad}  .catch(() => {});`);
        break;
      }
      case 'control-if': {
        const vName = safeIdent(p.varName || 'count');
        const rawExp = p.expected ?? '1';
        const num = Number(rawExp);
        const lit = rawExp.trim() !== '' && !Number.isNaN(num) ? String(num) : JSON.stringify(rawExp);
        if (includeGuides) lines.push(`${pad}// Conditional block: runs nested steps only when matched`);
        lines.push(`${pad}if (state[${JSON.stringify(vName)}] === ${lit}) {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}`);
        break;
      }
      case 'control-repeat': {
        const count = Math.max(1, Math.min(500, Math.floor(Number(p.times ?? '10') || 1)));
        if (includeGuides) lines.push(`${pad}// Loop block: repeats nested steps ${count} time(s)`);
        lines.push(`${pad}for (let i = 0; i < ${count}; i++) {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}`);
        break;
      }
      case 'control-foreach': {
        const itemVar = safeIdent(p.itemVar || 'item');
        const listName = safeIdent(p.listName || 'deck', 'deck');
        if (includeGuides) lines.push(`${pad}// Iterate each item in list`);
        lines.push(`${pad}for (const _it of lists[${JSON.stringify(listName)}] ?? []) {`);
        lines.push(`${pad}  state[${JSON.stringify(itemVar)}] = _it;`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}`);
        break;
      }
      case 'control-wait': {
        const ms = Math.max(0, Math.min(60_000, Math.floor(Number(p.ms ?? '400') || 0)));
        if (includeGuides) lines.push(`${pad}// Timer block: delays nested steps by ${ms}ms`);
        lines.push(`${pad}setTimeout(() => {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}, ${ms});`);
        break;
      }
      case 'control-interval': {
        const ms = Math.max(50, Math.min(60_000, Math.floor(Number(p.ms ?? '1000') || 1000)));
        if (includeGuides) lines.push(`${pad}// Interval loop: repeats nested steps every ${ms}ms`);
        lines.push(`${pad}setInterval(() => {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}, ${ms});`);
        break;
      }
      case 'action-copy-clipboard': {
        if (includeGuides) lines.push(`${pad}// Copy value to system clipboard`);
        lines.push(`${pad}navigator.clipboard?.writeText(${JSON.stringify(p.text ?? '')}).catch(() => {});`);
        break;
      }
      case 'action-toggle-attr': {
        if (!p.targetId) break;
        const cleanAttr = (p.attr || 'open').replace(/[^a-zA-Z0-9_-]/g, '') || 'open';
        if (includeGuides) lines.push(`${pad}// Toggle an HTML boolean attribute on the target element`);
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.toggleAttribute(${JSON.stringify(cleanAttr)});`);
        break;
      }
      case 'action-storage-load': {
        const vName = safeIdent(p.varName || 'saved');
        if (includeGuides) lines.push(`${pad}// Load saved value from browser localStorage`);
        lines.push(`${pad}try { state[${JSON.stringify(vName)}] = localStorage.getItem(${JSON.stringify(p.key || 'kaalon_key')}) ?? ''; } catch {}`);
        break;
      }
      case 'action-console-log': {
        const expr = compileValueExpr(p.value ?? '""');
        lines.push(`${pad}console.log(${expr});`);
        break;
      }
      case 'action-fetch-json': {
        const url = p.endpoint || '/api/data';
        const vName = safeIdent(p.varName || 'apiData', 'apiData');
        const tokKey = (p.authKey || '').trim();
        if (includeGuides) lines.push(`${pad}// Fetch JSON payload from an API endpoint using optional stored bearer key`);
        if (tokKey) {
          lines.push(`${pad}const _tok = localStorage.getItem(${JSON.stringify(tokKey)}) || '';`);
          lines.push(`${pad}fetch(${JSON.stringify(url)}, { headers: _tok ? { Authorization: 'Bearer ' + _tok } : {} }).then((r) => r.json()).then((d) => { state[${JSON.stringify(vName)}] = d; }).catch(() => {});`);
        } else {
          lines.push(`${pad}fetch(${JSON.stringify(url)}).then((r) => r.json()).then((d) => { state[${JSON.stringify(vName)}] = d; }).catch(() => {});`);
        }
        break;
      }
      case 'action-ws-connect': {
        const wsUrl = p.url || 'wss://example.com/ws';
        const target = p.targetId ? JSON.stringify(selectorForId(p.targetId)) : null;
        if (includeGuides) lines.push(`${pad}// Open a WebSocket stream and write incoming messages`);
        lines.push(`${pad}try { const _ws = new WebSocket(${JSON.stringify(wsUrl)}); _ws.onmessage = (ev) => { state.lastMessage = ev.data; ${target ? `const out = document.querySelector(${target}); if (out) out.textContent = String(ev.data);` : ''} }; } catch {}`);
        break;
      }
      case 'action-auth-guard': {
        const key = p.storageKey || 'kaalon_auth_token';
        const redir = p.redirectUrl || 'login.html';
        if (includeGuides) lines.push(`${pad}// Redirect unauthenticated visitors to sign-in page`);
        lines.push(`${pad}try { if (!localStorage.getItem(${JSON.stringify(key)})) window.location.href = ${JSON.stringify(redir)}; } catch {}`);
        break;
      }
      case 'action-filter-list': {
        const sel = p.selector || '[data-filter-item]';
        const qVar = safeIdent(p.queryVar || 'inputValue', 'inputValue');
        lines.push(`${pad}const _q = String(state[${JSON.stringify(qVar)}] || '').toLowerCase();`);
        lines.push(`${pad}document.querySelectorAll(${JSON.stringify(sel)}).forEach((row) => { row.style.display = !_q || (row.textContent || '').toLowerCase().includes(_q) ? '' : 'none'; });`);
        break;
      }
      case 'action-cart-add': {
        const item = p.item || 'Product Item';
        const price = Number(p.price ?? '0') || 0;
        lines.push(`${pad}lists.cart ??= []; lists.cart.push({ item: ${JSON.stringify(item)}, price: ${price} });`);
        lines.push(`${pad}window.__kaalonNotice?.('Added ' + ${JSON.stringify(item)} + ' ($${price}) — Cart: ' + lists.cart.length);`);
        break;
      }
      case 'action-form-validate': {
        if (!p.targetId) break;
        const minLen = Math.max(1, Math.floor(Number(p.minLen ?? '3') || 3));
        lines.push(`${pad}const _vEl = document.querySelector(${JSON.stringify(selectorForId(p.targetId))});`);
        lines.push(`${pad}if (_vEl && String(_vEl.value || '').trim().length < ${minLen}) { window.__kaalonNotice?.('Enter at least ${minLen} characters'); return; }`);
        break;
      }
      case 'action-open-dialog': {
        if (!p.targetId) break;
        const sel = JSON.stringify(selectorForId(p.targetId));
        lines.push(`${pad}const _dlgOpen = document.querySelector(${sel});`);
        lines.push(`${pad}if (_dlgOpen && typeof _dlgOpen.showModal === 'function') { _dlgOpen.showModal(); } else if (_dlgOpen) { _dlgOpen.setAttribute('open', ''); }`);
        break;
      }
      case 'action-close-dialog': {
        if (!p.targetId) break;
        const sel = JSON.stringify(selectorForId(p.targetId));
        lines.push(`${pad}const _dlgClose = document.querySelector(${sel});`);
        lines.push(`${pad}if (_dlgClose && typeof _dlgClose.close === 'function') { _dlgClose.close(); } else if (_dlgClose) { _dlgClose.removeAttribute('open'); }`);
        break;
      }
      case 'action-scroll-anchor': {
        const rawA = p.anchor || '#top';
        const anchor = rawA.startsWith('#') ? rawA : `#${rawA}`;
        lines.push(`${pad}document.querySelector(${JSON.stringify(anchor)})?.scrollIntoView({ behavior: 'smooth', block: 'start' });`);
        break;
      }
      case 'action-apply-discount': {
        const expectedCode = (p.code || 'SAVE20').trim().toUpperCase();
        const pct = Math.max(1, Math.min(95, Number(p.percent ?? '20') || 20));
        const inputSel = p.codeInputId ? JSON.stringify(selectorForId(p.codeInputId)) : null;
        const outSel = p.outputId ? JSON.stringify(selectorForId(p.outputId)) : null;
        lines.push(`${pad}const _entered = (${inputSel ? `document.querySelector(${inputSel})?.value ?? ''` : 'state.inputValue ?? ""'}).trim().toUpperCase();`);
        lines.push(`${pad}if (_entered === ${JSON.stringify(expectedCode)}) {`);
        lines.push(`${pad}  state.discountPercent = ${pct};`);
        if (outSel) {
          lines.push(`${pad}  const _dOut = document.querySelector(${outSel}); if (_dOut) _dOut.textContent = '${pct}% discount applied (${expectedCode})';`);
        }
        lines.push(`${pad}  window.__kaalonNotice?.('Applied ${pct}% promo discount (${expectedCode})');`);
        lines.push(`${pad}} else { window.__kaalonNotice?.('Promo code not recognized'); }`);
        break;
      }
      case 'action-math-eval': {
        const expr = p.expr || 'a + b';
        const vName = safeIdent(p.varName || 'mathResult', 'mathResult');
        const aSel = p.aId ? JSON.stringify(selectorForId(p.aId)) : null;
        const bSel = p.bId ? JSON.stringify(selectorForId(p.bId)) : null;
        const outSel = p.outputId ? JSON.stringify(selectorForId(p.outputId)) : null;
        lines.push(`${pad}const _vars = { ...state, a: ${aSel ? `Number(document.querySelector(${aSel})?.value || 0)` : 'Number(state.a || 0)'}, b: ${bSel ? `Number(document.querySelector(${bSel})?.value || 0)` : 'Number(state.b || 0)'} };`);
        lines.push(`${pad}const _res = __kaalonEvalMath(${JSON.stringify(expr)}, _vars);`);
        lines.push(`${pad}state[${JSON.stringify(vName)}] = _res;`);
        if (outSel) {
          lines.push(`${pad}const _mOut = document.querySelector(${outSel}); if (_mOut) _mOut.textContent = 'Result: ' + _res;`);
        }
        break;
      }
      case 'action-unlock-content': {
        const code = p.passcode || 'MEMBER2026';
        const inSel = p.inputId ? JSON.stringify(selectorForId(p.inputId)) : null;
        const tSel = p.targetId ? JSON.stringify(selectorForId(p.targetId)) : null;
        lines.push(`${pad}const _pass = (${inSel ? `document.querySelector(${inSel})?.value ?? ''` : 'state.inputValue ?? ""'}).trim();`);
        lines.push(`${pad}if (_pass === ${JSON.stringify(code)}) {`);
        if (tSel) {
          lines.push(`${pad}  const _locked = document.querySelector(${tSel}); if (_locked) { _locked.style.display = 'block'; _locked.removeAttribute('data-locked-panel'); }`);
        }
        lines.push(`${pad}  window.__kaalonNotice?.('Access granted');`);
        lines.push(`${pad}} else { window.__kaalonNotice?.('Invalid access code'); }`);
        break;
      }
      case 'action-social-post': {
        const author = p.author || '@member';
        const inSel = p.inputId ? JSON.stringify(selectorForId(p.inputId)) : null;
        const feedSel = p.feedId ? JSON.stringify(selectorForId(p.feedId)) : null;
        lines.push(`${pad}const _txt = (${inSel ? `document.querySelector(${inSel})?.value ?? ''` : 'state.inputValue ?? ""'}).trim();`);
        lines.push(`${pad}if (_txt) {`);
        lines.push(`${pad}  lists.posts ??= []; lists.posts.unshift({ author: ${JSON.stringify(author)}, body: _txt });`);
        if (feedSel) {
          lines.push(`${pad}  const _feed = document.querySelector(${feedSel});`);
          lines.push(`${pad}  if (_feed) { const _c = document.createElement('article'); _c.style.cssText = 'padding:16px;background:#0d0e12;border:1px solid #21232b;border-radius:8px;'; const _s = document.createElement('strong'); _s.textContent = ${JSON.stringify(author)}; const _p = document.createElement('p'); _p.textContent = _txt; _c.append(_s, _p); _feed.prepend(_c); }`);
        }
        lines.push(`${pad}  window.__kaalonNotice?.('Post published to feed');`);
        lines.push(`${pad}}`);
        break;
      }
      case 'action-send-email': {
        const ep = p.endpoint || '/api/mail';
        const formSel = p.formId ? JSON.stringify(selectorForId(p.formId)) : null;
        if (formSel) {
          lines.push(`${pad}const _fEl = document.querySelector(${formSel});`);
          lines.push(`${pad}const _fd = _fEl ? Object.fromEntries(new FormData(_fEl).entries()) : {};`);
        } else {
          lines.push(`${pad}const _fd = { message: state.inputValue || '' };`);
        }
        lines.push(`${pad}fetch(${JSON.stringify(ep)}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(_fd) })`);
        lines.push(`${pad}  .then((r) => { window.__kaalonNotice?.(r.ok ? 'Message sent successfully' : 'Delivery queued (' + r.status + ')'); })`);
        lines.push(`${pad}  .catch(() => { window.__kaalonNotice?.('Offline — export or configure /api/mail relay'); });`);
        break;
      }
      case 'control-if-else': {
        const vName = safeIdent(p.varName || 'count');
        const rawExp = p.expected ?? '0';
        const num = Number(rawExp);
        const lit = rawExp.trim() !== '' && !Number.isNaN(num) ? String(num) : JSON.stringify(rawExp);
        lines.push(`${pad}if (state[${JSON.stringify(vName)}] !== ${lit}) {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}`);
        break;
      }
      case 'control-try': {
        const msg = p.fallbackNotice || 'Logic action failed';
        lines.push(`${pad}try {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}} catch (_err) { window.__kaalonNotice?.(${JSON.stringify(msg)}); }`);
        break;
      }
      case 'control-debounce': {
        const key = safeIdent(p.key || 'search', 'search');
        const ms = Math.max(20, Math.min(10_000, Math.floor(Number(p.ms ?? '250') || 250)));
        lines.push(`${pad}clearTimeout(state['__t_${key}']);`);
        lines.push(`${pad}state['__t_${key}'] = setTimeout(() => {`);
        lines.push(...compileBlocks(block.children ?? [], indent + 2, includeGuides));
        lines.push(`${pad}}, ${ms});`);
        break;
      }
      case 'action-add-class': {
        if (!p.targetId) break;
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.classList.add(${JSON.stringify(p.className || 'is-open')});`);
        break;
      }
      case 'action-remove-class': {
        if (!p.targetId) break;
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.classList.remove(${JSON.stringify(p.className || 'is-open')});`);
        break;
      }
      case 'action-set-attr': {
        if (!p.targetId) break;
        const cleanAttr = (p.attr || 'aria-expanded').replace(/[^a-zA-Z0-9_-]/g, '') || 'aria-expanded';
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.setAttribute(${JSON.stringify(cleanAttr)}, ${JSON.stringify(p.value ?? 'true')});`);
        break;
      }
      case 'action-focus': {
        if (!p.targetId) break;
        lines.push(`${pad}document.querySelector(${JSON.stringify(selectorForId(p.targetId))})?.focus();`);
        break;
      }
      case 'action-dispatch-event': {
        const evName = (p.eventName || 'kaalon:ready').trim();
        lines.push(`${pad}window.dispatchEvent(new CustomEvent(${JSON.stringify(evName)}));`);
        break;
      }
      case 'action-media-control': {
        if (!p.targetId) break;
        const sel = JSON.stringify(selectorForId(p.targetId));
        const cmd = (p.command || 'toggle').trim().toLowerCase();
        if (cmd === 'play') {
          lines.push(`${pad}document.querySelector(${sel})?.play?.();`);
        } else if (cmd === 'pause') {
          lines.push(`${pad}document.querySelector(${sel})?.pause?.();`);
        } else {
          lines.push(`${pad}const _mEl = document.querySelector(${sel}); if (_mEl) { _mEl.paused ? _mEl.play?.() : _mEl.pause?.(); }`);
        }
        break;
      }
      case 'action-toggle-theme': {
        const k = p.storageKey || 'site_theme';
        lines.push(`${pad}const _nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';`);
        lines.push(`${pad}document.documentElement.dataset.theme = _nextTheme;`);
        lines.push(`${pad}try { localStorage.setItem(${JSON.stringify(k)}, _nextTheme); } catch {}`);
        break;
      }
      case 'action-share-link': {
        const title = p.title || 'Shared Link';
        const urlExpr = p.url?.trim() ? JSON.stringify(p.url.trim()) : 'window.location.href';
        lines.push(`${pad}const _shareUrl = ${urlExpr};`);
        lines.push(`${pad}if (navigator.share) { navigator.share({ title: ${JSON.stringify(title)}, url: _shareUrl }).catch(() => { navigator.clipboard?.writeText(_shareUrl); }); } else { navigator.clipboard?.writeText(_shareUrl).then(() => window.__kaalonNotice?.('Copied link to clipboard')).catch(() => {}); }`);
        break;
      }
      case 'action-shortlink': {
        const domain = (p.baseDomain || 'https://sho.rt').trim().replace(/\/+$/, '');
        const slug = (p.slug || 'go').trim().replace(/^\/+/, '');
        const fullShort = `${domain}/${slug}`;
        const outSel = p.outputId ? JSON.stringify(selectorForId(p.outputId)) : null;
        lines.push(`${pad}state.shortlink = ${JSON.stringify(fullShort)};`);
        if (outSel) {
          lines.push(`${pad}const _sOut = document.querySelector(${outSel}); if (_sOut) _sOut.textContent = ${JSON.stringify(fullShort)};`);
        }
        lines.push(`${pad}navigator.clipboard?.writeText(${JSON.stringify(fullShort)}).then(() => window.__kaalonNotice?.('Shortlink copied: ' + ${JSON.stringify(fullShort)})).catch(() => {});`);
        break;
      }
      case 'action-api-connect': {
        const method = (p.method || 'POST').toUpperCase();
        const endpoint = p.endpoint || '/api/v1/submit';
        const bodyVar = safeIdent(p.bodyVar || 'payload', 'payload');
        const authKey = (p.authKey || '').trim();
        const target = p.targetId ? JSON.stringify(selectorForId(p.targetId)) : null;
        lines.push(`${pad}try {`);
        lines.push(`${pad}  const _headers = { 'Content-Type': 'application/json' };`);
        if (authKey) {
          lines.push(`${pad}  const _apiTok = localStorage.getItem(${JSON.stringify(authKey)}) || ''; if (_apiTok) _headers.Authorization = 'Bearer ' + _apiTok;`);
        }
        const bodyPart = method === 'GET' || method === 'HEAD' ? '' : `, body: JSON.stringify(state[${JSON.stringify(bodyVar)}] ?? { value: state.inputValue ?? '' })`;
        lines.push(`${pad}  fetch(${JSON.stringify(endpoint)}, { method: ${JSON.stringify(method)}, headers: _headers${bodyPart} }).then((r) => r.text()).then((txt) => { state.apiResponse = txt; ${target ? `const _out = document.querySelector(${target}); if (_out) _out.textContent = txt;` : ''} }).catch(() => { window.__kaalonNotice?.('API request failed — check endpoint URL'); });`);
        lines.push(`${pad}} catch { window.__kaalonNotice?.('API configuration error'); }`);
        break;
      }
      case 'action-url-params': {
        const param = (p.param || 'ref').trim();
        const vName = safeIdent(p.varName || 'urlParam', 'urlParam');
        const outSel = p.targetId ? JSON.stringify(selectorForId(p.targetId)) : null;
        lines.push(`${pad}const _qVal = new URLSearchParams(window.location.search).get(${JSON.stringify(param)}) ?? '';`);
        lines.push(`${pad}state[${JSON.stringify(vName)}] = _qVal;`);
        if (outSel) {
          lines.push(`${pad}const _pOut = document.querySelector(${outSel}); if (_pOut && _qVal) _pOut.textContent = _qVal;`);
        }
        break;
      }
      case 'action-auth-session': {
        const op = (p.action || 'set').trim().toLowerCase();
        const key = p.storageKey || 'kaalon_session';
        const val = p.value || 'active';
        const redir = (p.redirectUrl || '').trim();
        if (op === 'clear' || op === 'logout') {
          lines.push(`${pad}try { localStorage.removeItem(${JSON.stringify(key)}); } catch {}`);
        } else {
          lines.push(`${pad}try { localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(val)}); } catch {}`);
        }
        if (redir) {
          lines.push(`${pad}window.location.href = ${JSON.stringify(redir)};`);
        }
        break;
      }
      case 'action-shortcut-bind': {
        const k = (p.key || 'b').trim().toLowerCase();
        lines.push(`${pad}window.addEventListener('keydown', (ev) => {`);
        lines.push(`${pad}  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === ${JSON.stringify(k)}) { ev.preventDefault();`);
        lines.push(...compileBlocks(block.children ?? [], indent + 4, includeGuides));
        lines.push(`${pad}  }`);
        lines.push(`${pad}});`);
        break;
      }
      case 'action-scroll-progress': {
        if (!p.targetId) break;
        const sel = JSON.stringify(selectorForId(p.targetId));
        const mode = (p.mode || 'width').trim().toLowerCase();
        lines.push(`${pad}const _spMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);`);
        lines.push(`${pad}const _spPct = Math.max(0, Math.min(100, Math.round((window.scrollY / _spMax) * 100)));`);
        lines.push(`${pad}const _spEl = document.querySelector(${sel});`);
        if (mode === 'text') {
          lines.push(`${pad}if (_spEl) _spEl.textContent = _spPct + '%';`);
        } else {
          lines.push(`${pad}if (_spEl) _spEl.style.width = _spPct + '%';`);
        }
        break;
      }
      default: {
        const helpers = { selectorForId, safeIdent, compileValueExpr };
        const extRaw =
          compileExtendedLogicBlock(block, pad, helpers) ??
          compileSecurityCloudflareLogicBlock(block, pad, helpers) ??
          compileProLogicBlock(block, pad, helpers) ??
          compileEnterpriseLogicBlock(block, pad, helpers) ??
          compileUltraLogicBlock(block, pad, helpers);
        if (extRaw) {
          const hasTopLevelDecl = extRaw.some((l) => /^\s*(const|let)\s+/.test(l));
          if (hasTopLevelDecl) {
            const inner =
              compileExtendedLogicBlock(block, `${pad}  `, helpers) ??
              compileSecurityCloudflareLogicBlock(block, `${pad}  `, helpers) ??
              compileProLogicBlock(block, `${pad}  `, helpers) ??
              compileEnterpriseLogicBlock(block, `${pad}  `, helpers) ??
              compileUltraLogicBlock(block, `${pad}  `, helpers) ??
              [];
            lines.push(`${pad}{`, ...inner, `${pad}}`);
          } else {
            lines.push(...extRaw);
          }
        }
        break;
      }
    }

  return wrapAdvancedBlock(block, lines, indent);
}

function compileBlocks(blocks: LogicBlock[], indent: number, includeGuides: boolean): string[] {
  const lines: string[] = [];
  for (const block of blocks) {
    lines.push(...compileSingleBlock(block, indent, includeGuides));
  }
  return lines;
}

export function compileLogicStacksWithSegments(
  stacks: LogicStack[],
  groups: LogicGroup[] = [],
  includeGuides = false
): { code: string; segments: CompiledJsSegment[] } {
  const activeStacks = (stacks ?? []).filter((s) => s.enabled !== false);
  if (activeStacks.length === 0) return { code: '', segments: [] };

  const groupById = new Map(groups.map((g) => [g.id, g]));
  const rawStacks = JSON.stringify(activeStacks);
  const needsToastHelper =
    rawStacks.includes('action-toast') ||
    rawStacks.includes('ui-show-custom-toast') ||
    rawStacks.includes('action-cart-add') ||
    rawStacks.includes('action-form-validate') ||
    rawStacks.includes('action-apply-discount') ||
    rawStacks.includes('action-unlock-content') ||
    rawStacks.includes('action-social-post') ||
    rawStacks.includes('action-send-email') ||
    rawStacks.includes('control-try') ||
    rawStacks.includes('"errorPolicy":"toast"');
  const needsMathHelper = rawStacks.includes('action-math-eval');

  const headerLines: string[] = [];
  if (includeGuides) {
    headerLines.push('/* Kaalon Visual Logic: Generated DOM, State & List Handlers */');
  }
  headerLines.push(`document.addEventListener('DOMContentLoaded', () => {`);
  headerLines.push(`  const state = Object.create(null);`);
  headerLines.push(`  const lists = Object.create(null);`);
  headerLines.push(`  const fns = Object.create(null);`);

  if (needsMathHelper) {
    headerLines.push(`  function __kaalonEvalMath(expr, vars) {`);
    headerLines.push(`    const toks = String(expr || '').match(/\\d+(?:\\.\\d+)?|[A-Za-z_][A-Za-z0-9_]*|[+\\-*/^()]/g) || [];`);
    headerLines.push(`    let idx = 0;`);
    headerLines.push(`    const peek = () => toks[idx] || '';`);
    headerLines.push(`    const num = () => { const t = toks[idx++]; if (!t) return 0; if (t === '(') { const v = addSub(); if (peek() === ')') idx++; return v; } if (/^[A-Za-z_]/.test(t)) return Number(vars[t] ?? 0) || 0; return Number(t) || 0; };`);
    headerLines.push(`    const pow = () => { let left = num(); while (peek() === '^') { idx++; left = Math.pow(left, num()); } return left; };`);
    headerLines.push(`    const mulDiv = () => { let left = pow(); while (peek() === '*' || peek() === '/') { const op = toks[idx++]; const right = pow(); left = op === '*' ? left * right : (right === 0 ? 0 : left / right); } return left; };`);
    headerLines.push(`    const addSub = () => { let left = mulDiv(); while (peek() === '+' || peek() === '-') { const op = toks[idx++]; const right = mulDiv(); left = op === '+' ? left + right : left - right; } return left; };`);
    headerLines.push(`    const out = addSub(); return Number.isFinite(out) ? Number(out.toFixed(6)) : 0;`);
    headerLines.push(`  }`);
  }

  if (needsToastHelper) {
    headerLines.push(`  window.__kaalonNotice = (msg) => {`);
    headerLines.push(`    if (window.KaalonChrome?.toast) { window.KaalonChrome.toast(msg); return; }`);
    headerLines.push(`    const el = document.createElement('div');`);
    headerLines.push(`    el.textContent = String(msg);`);
    headerLines.push(`    Object.assign(el.style, { position: 'fixed', bottom: '16px', right: '16px', padding: '10px 14px', background: '#0b0c10', color: '#f3f4f6', border: '1px solid #323642', borderRadius: '6px', fontSize: '13px', zIndex: '9999' });`);
    headerLines.push(`    document.body.appendChild(el);`);
    headerLines.push(`    setTimeout(() => el.remove(), 2600);`);
    headerLines.push(`  };`);
  }

  const segments: CompiledJsSegment[] = [
    { groupName: 'Runtime Setup', code: headerLines.join('\n') },
  ];

  const allLines: string[] = [...headerLines];

  for (const stack of activeStacks) {
    const ev = stack.event;
    const rawBody = compileBlocks(stack.blocks, 6, includeGuides);
    const bodyLines =
      rawBody.length > 0
        ? [
            `    try {`,
            ...rawBody,
            `    } catch (_kaalonStackErr) { console.warn('[Kaalon Logic Fallback]', _kaalonStackErr); }`,
          ]
        : [];
    const grp = stack.groupId ? groupById.get(stack.groupId) : undefined;
    const color = stack.color ?? grp?.color ?? '#2563eb';
    const stackLines: string[] = [];

    if (includeGuides || grp) {
      stackLines.push(`  // [Group: ${grp?.name ?? stack.category ?? 'General'} | ${stack.name || stack.id}]`);
    }

    if (ev.kind === 'event-load') {
      stackLines.push(`  (() => {`);
      stackLines.push(...bodyLines);
      stackLines.push(`  })();`);
    } else if (ev.kind === 'event-define') {
      const fnName = safeIdent(ev.params.fnName || 'Shuffle', 'customFn');
      stackLines.push(`  fns[${JSON.stringify(fnName)}] = () => {`);
      stackLines.push(...bodyLines);
      stackLines.push(`  };`);
    } else if (ev.kind === 'event-click' && ev.params.targetId) {
      stackLines.push(
        `  document.querySelector(${JSON.stringify(selectorForId(ev.params.targetId))})?.addEventListener('click', () => {`
      );
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-submit' && ev.params.targetId) {
      stackLines.push(
        `  document.querySelector(${JSON.stringify(selectorForId(ev.params.targetId))})?.addEventListener('submit', (e) => {`
      );
      stackLines.push(`    e.preventDefault();`);
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-input' && ev.params.targetId) {
      stackLines.push(
        `  document.querySelector(${JSON.stringify(selectorForId(ev.params.targetId))})?.addEventListener('input', (e) => {`
      );
      stackLines.push(`    state.inputValue = e.target?.value ?? '';`);
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-hover' && ev.params.targetId) {
      stackLines.push(
        `  document.querySelector(${JSON.stringify(selectorForId(ev.params.targetId))})?.addEventListener('mouseenter', () => {`
      );
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-intersect' && ev.params.targetId) {
      const sel = JSON.stringify(selectorForId(ev.params.targetId));
      stackLines.push(`  const _ioEl = document.querySelector(${sel});`);
      stackLines.push(`  if (_ioEl && 'IntersectionObserver' in window) {`);
      stackLines.push(`    const _io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) {`);
      stackLines.push(...bodyLines.map((l) => `    ${l}`));
      stackLines.push(`    } }, { threshold: 0.2 }); _io.observe(_ioEl);`);
      stackLines.push(`  }`);
    } else if (ev.kind === 'event-timer') {
      const ms = Math.max(100, Math.min(300_000, Math.floor(Number(ev.params.ms ?? '5000') || 5000)));
      stackLines.push(`  setInterval(() => {`);
      stackLines.push(...bodyLines);
      stackLines.push(`  }, ${ms});`);
    } else if (ev.kind === 'event-custom') {
      const evName = (ev.params.eventName || 'kaalon:ready').trim();
      stackLines.push(`  window.addEventListener(${JSON.stringify(evName)}, () => {`);
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-scroll') {
      stackLines.push(`  window.addEventListener('scroll', () => {`);
      stackLines.push(`    state.scrollY = window.scrollY;`);
      stackLines.push(...bodyLines);
      stackLines.push(`  }, { passive: true });`);
    } else if (ev.kind === 'event-keydown') {
      const targetKey = ev.params.key || 'Escape';
      stackLines.push(`  window.addEventListener('keydown', (e) => {`);
      stackLines.push(`    if (e.key === ${JSON.stringify(targetKey)}) {`);
      stackLines.push(...bodyLines.map((l) => `  ${l}`));
      stackLines.push(`    }`);
      stackLines.push(`  });`);
    } else if (ev.kind === 'event-hashchange') {
      stackLines.push(`  window.addEventListener('hashchange', () => {`);
      stackLines.push(`    state.hash = window.location.hash;`);
      stackLines.push(...bodyLines);
      stackLines.push(`  });`);
    }

    const segCode = stackLines.join('\n');
    segments.push({
      stackId: stack.id,
      groupId: grp?.id,
      groupName: grp?.name,
      stackName: stack.name || stack.id,
      category: stack.category,
      color,
      code: segCode,
    });
    allLines.push(...stackLines);
  }

  allLines.push(`});`);
  segments.push({ groupName: 'End', code: `});` });

  return {
    code: allLines.join('\n') + '\n',
    segments,
  };
}

export function compileLogicStacksToJs(
  stacks: LogicStack[],
  includeGuides = false,
  groups: LogicGroup[] = []
): string {
  return compileLogicStacksWithSegments(stacks, groups, includeGuides).code;
}
