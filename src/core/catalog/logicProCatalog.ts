import type { LogicBlockSpec, LogicFieldSpec } from '../logicCompiler';
import type { LogicBlock, LogicBlockCategory } from '../types';
import type { ExtendedCompileHelpers } from './logicBlocksExtended';
import type { ProLogicBlockKind } from './logicProKinds';

type CompileArchetype =
  | { kind: 'validate-regex'; pattern: string; minLen?: number; okMsg: string; errMsg: string }
  | { kind: 'validate-range' }
  | { kind: 'validate-match' }
  | { kind: 'input-transform'; op: 'trim' | 'counter' | 'mask-phone' | 'mask-date' | 'mask-currency' }
  | { kind: 'form-state'; op: 'disable' | 'enable' | 'reset' | 'serialize' | 'save-draft' | 'restore-draft' | 'clear-draft' | 'step-next' | 'step-prev' | 'inline-error' }
  | { kind: 'dom-op'; op: 'toggle-attr' | 'aria-expanded' | 'trap-focus' | 'scroll-top' | 'scroll-bottom' | 'toggle-accordion' | 'activate-tab' | 'swap-text' | 'count-up' | 'copy-node' | 'apply-accent' | 'sticky-shadow' | 'lazy-img' | 'empty-toggle' | 'skeleton-hide' | 'badge-pulse' | 'filter-data' | 'sort-az' | 'drawer-open' | 'drawer-close' }
  | { kind: 'calc-math'; op: 'add' | 'sub' | 'mul' | 'div' | 'percent' | 'clamp' | 'round' | 'fmt-num' | 'fmt-date' | 'slugify' | 'upper' | 'lower' }
  | { kind: 'state-coll'; op: 'sort' | 'unique' | 'filter' | 'merge' | 'toggle-bool' | 'reset-key' | 'read-ls' | 'write-ls' }
  | { kind: 'net-resilient'; op: 'timeout-fallback' | 'retry-backoff' | 'cache-first' | 'offline-save' | 'offline-flush' | 'health-ping' | 'circuit-breaker' | 'mirror-fetch' | 'graphql-safe' | 'webhook-post' | 'sse-safe' | 'ws-send' | 'beacon' | 'upload-size' | 'download-json' | 'clear-cache' | 'parse-csv' | 'map-field' | 'status-banner' | 'cors-proxy' }
  | { kind: 'guard-sec'; op: 'require-auth' | 'role-hide' | 'consent-accept' | 'consent-check' | 'revoke-session' | 'mask-email' | 'escape-url' | 'honeypot' | 'csrf-meta' | 'pw-match' | 'otp-timer' | 'ip-cooldown' | 'domain-allow' | 'age-gate' | 'passcode-box' | 'redact-log' | 'token-warn' | 'biometric-hint' | 'audit-action' | 'clear-inputs' }
  | { kind: 'shop-op'; op: 'cart-totals' | 'inc-qty' | 'dec-qty' | 'remove-item' | 'clear-cart' | 'tax-calc' | 'shipping-tier' | 'coupon-tier' | 'fmt-currency' | 'wishlist' | 'stock-badge' | 'sub-toggle' | 'invoice-preview' | 'loyalty-add' | 'tip-calc' | 'gift-note' | 'checkout-validate' | 'donation-bar' | 'refund-post' | 'order-lookup' }
  | { kind: 'edge-api'; op: 'd1-paginated' | 'd1-insert' | 'kv-read' | 'kv-purge' | 'r2-meta' | 'turnstile-reset' | 'ab-split' | 'feature-flag' | 'supa-select' | 'supa-insert' | 'fb-read' | 'fb-write' | 'php-post' | 'laravel-post' | 'rails-patch' | 'pg-rpc' | 'mysql-post' | 'mongo-find' | 'sqlite-export' | 'fastapi-rpc' }
  | { kind: 'kit-app'; op: 'ai-fallback' | 'ai-stream' | 'ai-system' | 'ai-tokens' | 'ai-trim' | 'search-count' | 'recent-save' | 'recent-clear' | 'chat-typing' | 'chat-read' | 'mail-compose' | 'store-hours' | 'book-font' | 'book-pct' | 'video-seek' | 'video-rate' | 'audio-mute' | 'grid-snap' | 'domain-tld' | 'notif-clear' };

interface ProBlockMeta {
  category: LogicBlockCategory;
  label: string;
  description: string;
  defaultParams: Record<string, string>;
  fields: LogicFieldSpec[];
  arch: CompileArchetype;
}

const fTarget = (key: string, label: string, prefix = 'Element'): LogicFieldSpec => ({
  key,
  label,
  placeholder: 'element',
  shape: 'chip',
  chipPrefix: prefix,
  isTarget: true,
});
const fInput = (key = 'inputId', label = 'Input'): LogicFieldSpec => fTarget(key, label, 'Input');
const fOut = (key = 'outputId', label = 'Output'): LogicFieldSpec => fTarget(key, label, 'Element');
const fRect = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'rect',
});
const fPill = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'pill',
});
const fWide = (key: string, label: string, placeholder = ''): LogicFieldSpec => ({
  key,
  label,
  placeholder,
  shape: 'wide',
});

const PRO_BLOCK_META: Record<ProLogicBlockKind, ProBlockMeta> = {
  // ======================== 1. FORM & INPUT (20) ========================
  'form-validate-email': {
    category: 'Control',
    label: 'Validate email (with fallback)',
    description: 'Check email format and write a validation result or fallback hint cleanly.',
    defaultParams: { inputId: '', outputId: '', varName: 'emailValid', fallback: 'Invalid email address' },
    fields: [fInput(), fOut(), fRect('varName', 'Var', 'emailValid'), fWide('fallback', 'Fallback', 'Invalid email address')],
    arch: { kind: 'validate-regex', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$', okMsg: 'Valid email', errMsg: 'Invalid email address' },
  },
  'form-validate-phone': {
    category: 'Control',
    label: 'Validate phone number',
    description: 'Verify international or local phone digit count cleanly.',
    defaultParams: { inputId: '', outputId: '', varName: 'phoneValid', fallback: 'Enter 7-15 phone digits' },
    fields: [fInput(), fOut(), fRect('varName', 'Var', 'phoneValid'), fWide('fallback', 'Fallback', 'Enter valid phone')],
    arch: { kind: 'validate-regex', pattern: '^\\+?[0-9\\s()-]{7,20}$', okMsg: 'Phone OK', errMsg: 'Enter 7-15 phone digits' },
  },
  'form-validate-url': {
    category: 'Control',
    label: 'Validate HTTPS URL',
    description: 'Ensure input starts with https:// or valid domain format.',
    defaultParams: { inputId: '', outputId: '', varName: 'urlValid', fallback: 'Must begin with https://' },
    fields: [fInput(), fOut(), fRect('varName', 'Var', 'urlValid'), fWide('fallback', 'Fallback', 'Must begin with https://')],
    arch: { kind: 'validate-regex', pattern: '^https:\\/\\/[^\\s]+\\.[^\\s]+$', okMsg: 'URL OK', errMsg: 'Must begin with https://' },
  },
  'form-validate-range': {
    category: 'Control',
    label: 'Validate numeric range',
    description: 'Clamp or verify numeric input is inside min and max limits.',
    defaultParams: { inputId: '', outputId: '', min: '1', max: '100', varName: 'rangeValid', fallback: 'Out of range' },
    fields: [fInput(), fPill('min', 'Min', '1'), fPill('max', 'Max', '100'), fOut()],
    arch: { kind: 'validate-range' },
  },
  'form-validate-match': {
    category: 'Control',
    label: 'Check two fields match',
    description: 'Confirm password confirmation or email confirmation matches primary field.',
    defaultParams: { aId: '', bId: '', outputId: '', varName: 'fieldsMatch', fallback: 'Fields do not match' },
    fields: [fTarget('aId', 'Field A', 'Input'), fTarget('bId', 'Field B', 'Input'), fOut(), fWide('fallback', 'Mismatch', 'Fields do not match')],
    arch: { kind: 'validate-match' },
  },
  'form-sanitize-trim': {
    category: 'Variable',
    label: 'Trim & normalize whitespace',
    description: 'Clean leading/trailing whitespace in an input field and save into varName.',
    defaultParams: { inputId: '', varName: 'cleanInput', fallback: '' },
    fields: [fInput(), fRect('varName', 'Var', 'cleanInput'), fRect('fallback', 'Fallback', '')],
    arch: { kind: 'input-transform', op: 'trim' },
  },
  'form-char-counter': {
    category: 'View',
    label: 'Update live character count',
    description: 'Write current length / max characters safely into a counter element.',
    defaultParams: { inputId: '', outputId: '', maxChars: '280' },
    fields: [fInput(), fOut('outputId', 'Counter'), fPill('maxChars', 'Max', '280')],
    arch: { kind: 'input-transform', op: 'counter' },
  },
  'form-mask-phone': {
    category: 'View',
    label: 'Format phone digits (XXX)',
    description: 'Format numeric phone characters live inside an input control.',
    defaultParams: { inputId: '' },
    fields: [fInput()],
    arch: { kind: 'input-transform', op: 'mask-phone' },
  },
  'form-mask-date': {
    category: 'View',
    label: 'Format date MM/YY',
    description: 'Format numeric expiry or short date slashes cleanly.',
    defaultParams: { inputId: '' },
    fields: [fInput()],
    arch: { kind: 'input-transform', op: 'mask-date' },
  },
  'form-mask-currency': {
    category: 'Commerce',
    label: 'Format numeric input to 2 decimals',
    description: 'Normalize monetary input safely with fallback to 0.00 on NaN.',
    defaultParams: { inputId: '', fallback: '0.00' },
    fields: [fInput(), fPill('fallback', 'Fallback', '0.00')],
    arch: { kind: 'input-transform', op: 'mask-currency' },
  },
  'form-disable-submit': {
    category: 'Control',
    label: 'Disable button during submit',
    description: 'Disable submit button and display busy label cleanly.',
    defaultParams: { targetId: '', busyText: 'Submitting...' },
    fields: [fTarget('targetId', 'Button'), fRect('busyText', 'Busy Label', 'Submitting...')],
    arch: { kind: 'form-state', op: 'disable' },
  },
  'form-enable-submit': {
    category: 'Control',
    label: 'Re-enable submit button',
    description: 'Restore clickable button state and label after request settles.',
    defaultParams: { targetId: '', readyText: 'Submit' },
    fields: [fTarget('targetId', 'Button'), fRect('readyText', 'Label', 'Submit')],
    arch: { kind: 'form-state', op: 'enable' },
  },
  'form-reset-clean': {
    category: 'Control',
    label: 'Reset form fields cleanly',
    description: 'Clear form inputs and remove custom validation error markers.',
    defaultParams: { formId: '' },
    fields: [fTarget('formId', 'Form')],
    arch: { kind: 'form-state', op: 'reset' },
  },
  'form-serialize-json': {
    category: 'Data',
    label: 'Serialize form to JSON state',
    description: 'Read all named form controls into state.payload safely.',
    defaultParams: { formId: '', varName: 'payload' },
    fields: [fTarget('formId', 'Form'), fRect('varName', 'Var', 'payload')],
    arch: { kind: 'form-state', op: 'serialize' },
  },
  'form-autosave-draft': {
    category: 'Data',
    label: 'Autosave form draft locally',
    description: 'Persist non-password form fields to localStorage against accidental reloads.',
    defaultParams: { formId: '', storageKey: 'kaalon_draft' },
    fields: [fTarget('formId', 'Form'), fRect('storageKey', 'Key', 'kaalon_draft')],
    arch: { kind: 'form-state', op: 'save-draft' },
  },
  'form-restore-draft': {
    category: 'Data',
    label: 'Restore saved form draft',
    description: 'Hydrate saved non-sensitive draft values cleanly on load.',
    defaultParams: { formId: '', storageKey: 'kaalon_draft' },
    fields: [fTarget('formId', 'Form'), fRect('storageKey', 'Key', 'kaalon_draft')],
    arch: { kind: 'form-state', op: 'restore-draft' },
  },
  'form-clear-draft': {
    category: 'Data',
    label: 'Clear stored form draft',
    description: 'Remove local draft storage after confirmed submission.',
    defaultParams: { storageKey: 'kaalon_draft' },
    fields: [fRect('storageKey', 'Key', 'kaalon_draft')],
    arch: { kind: 'form-state', op: 'clear-draft' },
  },
  'form-step-next': {
    category: 'Control',
    label: 'Advance multi-step index',
    description: 'Increment state.formStep up to maxStep.',
    defaultParams: { maxStep: '5', outputId: '' },
    fields: [fPill('maxStep', 'Max Step', '5'), fOut('outputId', 'Badge')],
    arch: { kind: 'form-state', op: 'step-next' },
  },
  'form-step-prev': {
    category: 'Control',
    label: 'Go back multi-step index',
    description: 'Decrement state.formStep safely down to step 1.',
    defaultParams: { outputId: '' },
    fields: [fOut('outputId', 'Badge')],
    arch: { kind: 'form-state', op: 'step-prev' },
  },
  'form-inline-error': {
    category: 'View',
    label: 'Show / clear inline form error',
    description: 'Display accessible ARIA error text inside an error banner element.',
    defaultParams: { targetId: '', message: '' },
    fields: [fTarget('targetId', 'Banner'), fWide('message', 'Error Message', 'Check required fields')],
    arch: { kind: 'form-state', op: 'inline-error' },
  },

  // ======================== 2. DOM, LAYOUT & A11Y (20) ========================
  'dom-toggle-attribute': {
    category: 'View',
    label: 'Toggle HTML attribute on node',
    description: 'Switch a boolean attribute (e.g. hidden, disabled, open) on target element.',
    defaultParams: { targetId: '', attr: 'data-open' },
    fields: [fTarget('targetId', 'Target'), fRect('attr', 'Attribute', 'data-open')],
    arch: { kind: 'dom-op', op: 'toggle-attr' },
  },
  'dom-set-aria-expanded': {
    category: 'View',
    label: 'Toggle aria-expanded state',
    description: 'Flip aria-expanded true/false for accessible dropdowns and disclosures.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Trigger')],
    arch: { kind: 'dom-op', op: 'aria-expanded' },
  },
  'dom-trap-focus': {
    category: 'View',
    label: 'Move keyboard focus into dialog',
    description: 'Focus the first interactive button or input inside a modal container.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Modal/Panel')],
    arch: { kind: 'dom-op', op: 'trap-focus' },
  },
  'dom-scroll-top': {
    category: 'View',
    label: 'Smooth scroll to page top',
    description: 'Scroll viewport smoothly back to top edge.',
    defaultParams: {},
    fields: [],
    arch: { kind: 'dom-op', op: 'scroll-top' },
  },
  'dom-scroll-bottom': {
    category: 'View',
    label: 'Scroll container to bottom',
    description: 'Scroll a feed or chat container cleanly to its latest message.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Container')],
    arch: { kind: 'dom-op', op: 'scroll-bottom' },
  },
  'dom-toggle-accordion': {
    category: 'View',
    label: 'Toggle <details> accordion item',
    description: 'Open or close an accordion <details> node or child items cleanly.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Accordion')],
    arch: { kind: 'dom-op', op: 'toggle-accordion' },
  },
  'dom-activate-tab': {
    category: 'View',
    label: 'Switch active tab panel index',
    description: 'Show child panel matching numeric index and hide sibling panels cleanly.',
    defaultParams: { containerId: '', index: '0' },
    fields: [fTarget('containerId', 'Tab Panels'), fPill('index', 'Index', '0')],
    arch: { kind: 'dom-op', op: 'activate-tab' },
  },
  'dom-swap-text-pair': {
    category: 'View',
    label: 'Toggle element text between A / B',
    description: 'Alternate button or status text cleanly on each click (e.g. Show / Hide).',
    defaultParams: { targetId: '', textA: 'Show Details', textB: 'Hide Details' },
    fields: [fTarget('targetId', 'Target'), fRect('textA', 'Label A', 'Show Details'), fRect('textB', 'Label B', 'Hide Details')],
    arch: { kind: 'dom-op', op: 'swap-text' },
  },
  'dom-count-up-number': {
    category: 'View',
    label: 'Animate metric counter to target',
    description: 'Count smoothly up to a target integer with reduced-motion fallback.',
    defaultParams: { targetId: '', toValue: '100', suffix: '%' },
    fields: [fTarget('targetId', 'Metric'), fPill('toValue', 'End Value', '100'), fPill('suffix', 'Suffix', '%')],
    arch: { kind: 'dom-op', op: 'count-up' },
  },
  'dom-copy-node-text': {
    category: 'Device',
    label: 'Copy element text with fallback notice',
    description: 'Copy visible text from a node into clipboard cleanly.',
    defaultParams: { targetId: '', fallback: 'Copied!' },
    fields: [fTarget('targetId', 'Source'), fRect('fallback', 'Notice', 'Copied!')],
    arch: { kind: 'dom-op', op: 'copy-node' },
  },
  'dom-theme-apply-accent': {
    category: 'View',
    label: 'Set live CSS accent variable',
    description: 'Update --accent custom CSS property and store preference safely.',
    defaultParams: { color: '#2563eb' },
    fields: [fPill('color', 'Hex', '#2563eb')],
    arch: { kind: 'dom-op', op: 'apply-accent' },
  },
  'dom-sticky-shadow': {
    category: 'View',
    label: 'Apply navbar shadow on scroll',
    description: 'Add subtle elevation border/shadow when window.scrollY > 12.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Header')],
    arch: { kind: 'dom-op', op: 'sticky-shadow' },
  },
  'dom-lazy-img-fallback': {
    category: 'Media',
    label: 'Swap broken <img> to fallback SVG',
    description: 'Attach safe placeholder image swap on image load error.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Image')],
    arch: { kind: 'dom-op', op: 'lazy-img' },
  },
  'dom-empty-state-toggle': {
    category: 'View',
    label: 'Show empty state when list is empty',
    description: 'Reveal fallback empty-state block automatically if list has zero visible rows.',
    defaultParams: { listId: '', emptyId: '' },
    fields: [fTarget('listId', 'List'), fTarget('emptyId', 'Empty Box')],
    arch: { kind: 'dom-op', op: 'empty-toggle' },
  },
  'dom-skeleton-hide': {
    category: 'View',
    label: 'Hide skeleton loader & reveal body',
    description: 'Swap loading placeholder out and reveal live container cleanly.',
    defaultParams: { loaderId: '', contentId: '' },
    fields: [fTarget('loaderId', 'Skeleton'), fTarget('contentId', 'Content')],
    arch: { kind: 'dom-op', op: 'skeleton-hide' },
  },
  'dom-badge-pulse-set': {
    category: 'View',
    label: 'Update numeric count badge',
    description: 'Write non-negative integer count to badge and hide cleanly at 0.',
    defaultParams: { targetId: '', varName: 'unreadCount' },
    fields: [fTarget('targetId', 'Badge'), fRect('varName', 'Count Var', 'unreadCount')],
    arch: { kind: 'dom-op', op: 'badge-pulse' },
  },
  'dom-filter-by-data': {
    category: 'List',
    label: 'Filter cards by category value',
    description: 'Show child items matching active category attribute or "all".',
    defaultParams: { containerId: '', category: 'all' },
    fields: [fTarget('containerId', 'Cards'), fRect('category', 'Category', 'all')],
    arch: { kind: 'dom-op', op: 'filter-data' },
  },
  'dom-sort-children-az': {
    category: 'List',
    label: 'Sort list items A-Z / Z-A',
    description: 'Sort container child elements alphabetically by visible label.',
    defaultParams: { containerId: '', direction: 'asc' },
    fields: [fTarget('containerId', 'Container'), fPill('direction', 'Dir', 'asc | desc')],
    arch: { kind: 'dom-op', op: 'sort-az' },
  },
  'dom-drawer-open': {
    category: 'View',
    label: 'Open slide-over drawer safely',
    description: 'Reveal off-canvas drawer panel and restore inert visibility.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Drawer')],
    arch: { kind: 'dom-op', op: 'drawer-open' },
  },
  'dom-drawer-close': {
    category: 'View',
    label: 'Close slide-over drawer cleanly',
    description: 'Hide drawer panel without throwing if already closed.',
    defaultParams: { targetId: '' },
    fields: [fTarget('targetId', 'Drawer')],
    arch: { kind: 'dom-op', op: 'drawer-close' },
  },

  // ======================== 3. STATE, MATH & COLLECTIONS (20) ========================
  'calc-add': {
    category: 'Operator',
    label: 'Add variable + number',
    description: 'Add two numeric values cleanly with 0 fallback on NaN.',
    defaultParams: { a: 'total', b: '1', varName: 'total' },
    fields: [fRect('a', 'Var/Num A', 'total'), fPill('b', '+ Value', '1'), fRect('varName', 'Into Var', 'total')],
    arch: { kind: 'calc-math', op: 'add' },
  },
  'calc-sub': {
    category: 'Operator',
    label: 'Subtract variable - number',
    description: 'Subtract right operand cleanly with 0 fallback on NaN.',
    defaultParams: { a: 'total', b: '1', varName: 'total' },
    fields: [fRect('a', 'Var/Num A', 'total'), fPill('b', '- Value', '1'), fRect('varName', 'Into Var', 'total')],
    arch: { kind: 'calc-math', op: 'sub' },
  },
  'calc-mul': {
    category: 'Operator',
    label: 'Multiply variable * factor',
    description: 'Compute product cleanly into state variable.',
    defaultParams: { a: 'price', b: '1.1', varName: 'total' },
    fields: [fRect('a', 'Var/Num A', 'price'), fPill('b', '* Factor', '1.1'), fRect('varName', 'Into Var', 'total')],
    arch: { kind: 'calc-math', op: 'mul' },
  },
  'calc-div-safe': {
    category: 'Operator',
    label: 'Divide safely (zero-guarded)',
    description: 'Divide A / B returning fallback value when divisor is zero or NaN.',
    defaultParams: { a: 'total', b: '2', fallback: '0', varName: 'quotient' },
    fields: [fRect('a', 'Numerator', 'total'), fPill('b', 'Divisor', '2'), fPill('fallback', 'Fallback', '0'), fRect('varName', 'Into', 'quotient')],
    arch: { kind: 'calc-math', op: 'div' },
  },
  'calc-percent-of': {
    category: 'Operator',
    label: 'Calculate percentage value',
    description: 'Compute P% of base variable safely.',
    defaultParams: { baseVar: 'subtotal', percent: '15', varName: 'percentVal' },
    fields: [fRect('baseVar', 'Base Var', 'subtotal'), fPill('percent', '%', '15'), fRect('varName', 'Into', 'percentVal')],
    arch: { kind: 'calc-math', op: 'percent' },
  },
  'calc-clamp-range': {
    category: 'Operator',
    label: 'Clamp number inside min..max',
    description: 'Constrain state numeric value within lower and upper bounds.',
    defaultParams: { varName: 'qty', min: '1', max: '99' },
    fields: [fRect('varName', 'Var', 'qty'), fPill('min', 'Min', '1'), fPill('max', 'Max', '99')],
    arch: { kind: 'calc-math', op: 'clamp' },
  },
  'calc-round-fixed': {
    category: 'Operator',
    label: 'Round number to N decimals',
    description: 'Round numeric variable cleanly to fixed decimal places.',
    defaultParams: { varName: 'total', decimals: '2', outputId: '' },
    fields: [fRect('varName', 'Var', 'total'), fPill('decimals', 'Decimals', '2'), fOut()],
    arch: { kind: 'calc-math', op: 'round' },
  },
  'calc-format-number': {
    category: 'View',
    label: 'Format localized number cleanly',
    description: 'Format numeric variable using Intl.NumberFormat into target element.',
    defaultParams: { varName: 'total', targetId: '', fallback: '0' },
    fields: [fRect('varName', 'Var', 'total'), fTarget('targetId', 'Display'), fPill('fallback', 'Fallback', '0')],
    arch: { kind: 'calc-math', op: 'fmt-num' },
  },
  'calc-format-date-iso': {
    category: 'Data',
    label: 'Format today ISO / locale date',
    description: 'Store current formatted date string cleanly in state and optional element.',
    defaultParams: { varName: 'todayLabel', targetId: '' },
    fields: [fRect('varName', 'Var', 'todayLabel'), fTarget('targetId', 'Display')],
    arch: { kind: 'calc-math', op: 'fmt-date' },
  },
  'calc-slugify-text': {
    category: 'Variable',
    label: 'Convert text to URL slug',
    description: 'Normalize input string to lowercase hyphen-separated URL slug.',
    defaultParams: { sourceVar: 'inputValue', varName: 'slug', targetId: '' },
    fields: [fRect('sourceVar', 'Source', 'inputValue'), fRect('varName', 'Slug Var', 'slug'), fTarget('targetId', 'Display')],
    arch: { kind: 'calc-math', op: 'slugify' },
  },
  'calc-uppercase': {
    category: 'Variable',
    label: 'Transform text to UPPERCASE',
    description: 'Store uppercase string into variable safely.',
    defaultParams: { sourceVar: 'inputValue', varName: 'upperText' },
    fields: [fRect('sourceVar', 'Source', 'inputValue'), fRect('varName', 'Out Var', 'upperText')],
    arch: { kind: 'calc-math', op: 'upper' },
  },
  'calc-lowercase': {
    category: 'Variable',
    label: 'Transform text to lowercase',
    description: 'Store normalized lowercase string into variable safely.',
    defaultParams: { sourceVar: 'inputValue', varName: 'lowerText' },
    fields: [fRect('sourceVar', 'Source', 'inputValue'), fRect('varName', 'Out Var', 'lowerText')],
    arch: { kind: 'calc-math', op: 'lower' },
  },
  'calc-list-sort': {
    category: 'List',
    label: 'Sort list items cleanly',
    description: 'Sort named list array safely without crashing on empty lists.',
    defaultParams: { listName: 'deck', direction: 'asc' },
    fields: [fRect('listName', 'List', 'deck'), fPill('direction', 'Dir', 'asc | desc')],
    arch: { kind: 'state-coll', op: 'sort' },
  },
  'calc-list-unique': {
    category: 'List',
    label: 'Deduplicate list items',
    description: 'Keep only unique items inside a named state list.',
    defaultParams: { listName: 'deck' },
    fields: [fRect('listName', 'List', 'deck')],
    arch: { kind: 'state-coll', op: 'unique' },
  },
  'calc-list-filter-text': {
    category: 'List',
    label: 'Filter list by substring into target list',
    description: 'Copy matching list entries safely into a filtered output list.',
    defaultParams: { sourceList: 'items', destList: 'filteredItems', queryVar: 'inputValue' },
    fields: [fRect('sourceList', 'From', 'items'), fRect('destList', 'Into', 'filteredItems'), fRect('queryVar', 'Query Var', 'inputValue')],
    arch: { kind: 'state-coll', op: 'filter' },
  },
  'calc-state-merge': {
    category: 'Variable',
    label: 'Merge JSON fields into state.payload',
    description: 'Safely assign key = value inside state.payload.',
    defaultParams: { key: 'source', value: 'web' },
    fields: [fRect('key', 'Field', 'source'), fRect('value', 'Value', 'web')],
    arch: { kind: 'state-coll', op: 'merge' },
  },
  'calc-state-toggle-bool': {
    category: 'Variable',
    label: 'Flip boolean state variable',
    description: 'Invert true/false boolean flag in state.',
    defaultParams: { varName: 'isOpen' },
    fields: [fRect('varName', 'Bool Var', 'isOpen')],
    arch: { kind: 'state-coll', op: 'toggle-bool' },
  },
  'calc-state-reset-key': {
    category: 'Variable',
    label: 'Reset state variable to default',
    description: 'Reset named state key cleanly back to a fallback value.',
    defaultParams: { varName: 'statusText', fallback: '' },
    fields: [fRect('varName', 'Var', 'statusText'), fRect('fallback', 'Default', '')],
    arch: { kind: 'state-coll', op: 'reset-key' },
  },
  'calc-read-storage-json': {
    category: 'Variable',
    label: 'Read JSON key with fallback',
    description: 'Parse localStorage JSON cleanly with safe default object fallback.',
    defaultParams: { storageKey: 'kaalon_prefs', varName: 'prefs', fallback: '{}' },
    fields: [fRect('storageKey', 'Key', 'kaalon_prefs'), fRect('varName', 'Var', 'prefs'), fRect('fallback', 'Fallback JSON', '{}')],
    arch: { kind: 'state-coll', op: 'read-ls' },
  },
  'calc-write-storage-json': {
    category: 'Variable',
    label: 'Save state JSON to localStorage',
    description: 'Serialize state variable into localStorage cleanly.',
    defaultParams: { storageKey: 'kaalon_prefs', varName: 'prefs' },
    fields: [fRect('storageKey', 'Key', 'kaalon_prefs'), fRect('varName', 'Var', 'prefs')],
    arch: { kind: 'state-coll', op: 'write-ls' },
  },

  // ======================== 4. API RESILIENCE & FALLBACKS (20) ========================
  'net-fetch-timeout-fallback': {
    category: 'Network',
    label: 'Fetch JSON with timeout & fallback',
    description: 'Abort slow requests cleanly after timeoutMs and write fallback text on failure.',
    defaultParams: { endpoint: '/api/data', timeoutMs: '5000', varName: 'apiData', targetId: '', fallback: 'Offline fallback active' },
    fields: [fWide('endpoint', 'URL', '/api/data'), fPill('timeoutMs', 'Timeout ms', '5000'), fOut('targetId', 'Output'), fWide('fallback', 'Fallback Text', 'Offline fallback active')],
    arch: { kind: 'net-resilient', op: 'timeout-fallback' },
  },
  'net-fetch-retry-backoff': {
    category: 'Network',
    label: 'Retry fetch cleanly (up to 3x)',
    description: 'Retry transient failed GET requests before falling back safely.',
    defaultParams: { endpoint: '/api/status', retries: '2', varName: 'retryRes', targetId: '', fallback: 'Service temporarily unreachable' },
    fields: [fWide('endpoint', 'URL', '/api/status'), fPill('retries', 'Retries', '2'), fOut('targetId', 'Output'), fRect('fallback', 'Fallback', 'Unavailable')],
    arch: { kind: 'net-resilient', op: 'retry-backoff' },
  },
  'net-cache-first-fetch': {
    category: 'Network',
    label: 'Stale-while-revalidate GET cache',
    description: 'Render cached localStorage JSON immediately, then refresh cleanly in background.',
    defaultParams: { endpoint: '/api/feed', cacheKey: 'kl_cache_feed', targetId: '' },
    fields: [fWide('endpoint', 'URL', '/api/feed'), fRect('cacheKey', 'Cache Key', 'kl_cache_feed'), fOut('targetId', 'Output')],
    arch: { kind: 'net-resilient', op: 'cache-first' },
  },
  'net-offline-queue-save': {
    category: 'Network',
    label: 'Queue payload when offline',
    description: 'Save unsent JSON submission to localStorage queue for later retry.',
    defaultParams: { queueKey: 'kl_outbox', payloadVar: 'payload' },
    fields: [fRect('queueKey', 'Queue Key', 'kl_outbox'), fRect('payloadVar', 'Payload Var', 'payload')],
    arch: { kind: 'net-resilient', op: 'offline-save' },
  },
  'net-offline-queue-flush': {
    category: 'Network',
    label: 'Flush queued offline submissions',
    description: 'Replay queued payloads cleanly when browser reports navigator.onLine.',
    defaultParams: { queueKey: 'kl_outbox', endpoint: '/api/submit' },
    fields: [fRect('queueKey', 'Queue Key', 'kl_outbox'), fWide('endpoint', 'POST URL', '/api/submit')],
    arch: { kind: 'net-resilient', op: 'offline-flush' },
  },
  'net-health-ping-badge': {
    category: 'Network',
    label: 'Check endpoint health badge',
    description: 'Ping health endpoint and update badge to Online or Degraded fallback.',
    defaultParams: { endpoint: '/api/health', targetId: '', okText: 'Online', errText: 'Degraded' },
    fields: [fWide('endpoint', 'Health URL', '/api/health'), fOut('targetId', 'Badge'), fRect('okText', 'OK', 'Online'), fRect('errText', 'Fallback', 'Degraded')],
    arch: { kind: 'net-resilient', op: 'health-ping' },
  },
  'net-circuit-breaker-get': {
    category: 'Network',
    label: 'Circuit-breaker guarded fetch',
    description: 'Skip calls briefly when recent failure count tripped state.circuitOpen.',
    defaultParams: { endpoint: '/api/data', varName: 'apiData', fallback: 'Cached fallback data' },
    fields: [fWide('endpoint', 'URL', '/api/data'), fRect('varName', 'Var', 'apiData'), fRect('fallback', 'Fallback', 'Cached fallback')],
    arch: { kind: 'net-resilient', op: 'circuit-breaker' },
  },
  'net-fallback-mirror-fetch': {
    category: 'Network',
    label: 'Fetch primary URL or backup mirror',
    description: 'Request primaryUrl and transparently fall back to backupUrl if non-200.',
    defaultParams: { primaryUrl: '/api/v1/items', backupUrl: '/data/items.json', varName: 'mirrorData', targetId: '' },
    fields: [fRect('primaryUrl', 'Primary', '/api/v1/items'), fRect('backupUrl', 'Backup', '/data/items.json'), fOut('targetId', 'Display')],
    arch: { kind: 'net-resilient', op: 'mirror-fetch' },
  },
  'net-graphql-safe-query': {
    category: 'Cloud',
    label: 'Safe GraphQL query with error guard',
    description: 'Execute GraphQL query and catch network or errors[] cleanly.',
    defaultParams: { endpoint: '/graphql', query: '{ health { ok } }', varName: 'gqlRes', fallback: 'Query unavailable' },
    fields: [fRect('endpoint', 'Endpoint', '/graphql'), fWide('query', 'Query', '{ health { ok } }'), fRect('varName', 'Var', 'gqlRes'), fRect('fallback', 'Fallback', 'Query unavailable')],
    arch: { kind: 'net-resilient', op: 'graphql-safe' },
  },
  'net-webhook-signed-post': {
    category: 'Network',
    label: 'POST signed JSON event with timestamp',
    description: 'Send timestamped JSON event cleanly with offline catch fallback.',
    defaultParams: { endpoint: '/api/webhook', eventName: 'site_event', varName: 'hookOk' },
    fields: [fWide('endpoint', 'Webhook URL', '/api/webhook'), fRect('eventName', 'Event', 'site_event'), fRect('varName', 'OK Var', 'hookOk')],
    arch: { kind: 'net-resilient', op: 'webhook-post' },
  },
  'net-sse-stream-safe': {
    category: 'Network',
    label: 'Connect EventSource with auto-fallback',
    description: 'Subscribe to SSE channel and write fallback label if closed.',
    defaultParams: { endpoint: '/api/events', targetId: '', fallback: 'Reconnecting...' },
    fields: [fWide('endpoint', 'SSE URL', '/api/events'), fOut('targetId', 'Output'), fRect('fallback', 'Fallback', 'Reconnecting...')],
    arch: { kind: 'net-resilient', op: 'sse-safe' },
  },
  'net-ws-reconnect-send': {
    category: 'Network',
    label: 'Send message over safe WebSocket',
    description: 'Send JSON message when socket is open or fall back to state queue.',
    defaultParams: { url: 'wss://echo.websocket.events', textVar: 'inputValue' },
    fields: [fWide('url', 'WS URL', 'wss://echo.websocket.events'), fRect('textVar', 'Text Var', 'inputValue')],
    arch: { kind: 'net-resilient', op: 'ws-send' },
  },
  'net-beacon-analytics': {
    category: 'Data',
    label: 'Send privacy-safe navigator beacon',
    description: 'Fire non-blocking navigator.sendBeacon page event cleanly.',
    defaultParams: { endpoint: '/api/metrics', eventName: 'page_action' },
    fields: [fRect('endpoint', 'Endpoint', '/api/metrics'), fRect('eventName', 'Event', 'page_action')],
    arch: { kind: 'net-resilient', op: 'beacon' },
  },
  'net-upload-size-check': {
    category: 'Media',
    label: 'Validate upload file size MB limit',
    description: 'Check selected file input bytes against maxMb limit cleanly.',
    defaultParams: { inputId: '', maxMb: '5', outputId: '', varName: 'fileValid' },
    fields: [fInput(), fPill('maxMb', 'Max MB', '5'), fOut(), fRect('varName', 'Var', 'fileValid')],
    arch: { kind: 'net-resilient', op: 'upload-size' },
  },
  'net-download-blob-json': {
    category: 'Data',
    label: 'Download state JSON file',
    description: 'Export clean formatted JSON from state directly as a browser download.',
    defaultParams: { varName: 'payload', filename: 'export.json' },
    fields: [fRect('varName', 'State Var', 'payload'), fRect('filename', 'File', 'export.json')],
    arch: { kind: 'net-resilient', op: 'download-json' },
  },
  'net-clear-api-cache': {
    category: 'Network',
    label: 'Invalidate cached API responses',
    description: 'Delete cached API key from localStorage cleanly.',
    defaultParams: { cacheKey: 'kl_cache_feed' },
    fields: [fRect('cacheKey', 'Cache Key', 'kl_cache_feed')],
    arch: { kind: 'net-resilient', op: 'clear-cache' },
  },
  'net-parse-csv-rows': {
    category: 'Data',
    label: 'Parse CSV string into state list',
    description: 'Split CSV lines safely into structured array inside state.',
    defaultParams: { sourceVar: 'inputValue', listName: 'csvRows' },
    fields: [fRect('sourceVar', 'CSV Var', 'inputValue'), fRect('listName', 'List', 'csvRows')],
    arch: { kind: 'net-resilient', op: 'parse-csv' },
  },
  'net-map-response-field': {
    category: 'Data',
    label: 'Extract nested field with fallback',
    description: 'Read top-level field cleanly from response object into element or state.',
    defaultParams: { sourceVar: 'apiData', field: 'title', fallback: 'No data', targetId: '' },
    fields: [fRect('sourceVar', 'Source Var', 'apiData'), fRect('field', 'Field Key', 'title'), fRect('fallback', 'Fallback', 'No data'), fTarget('targetId', 'Output')],
    arch: { kind: 'net-resilient', op: 'map-field' },
  },
  'net-status-banner-sync': {
    category: 'Device',
    label: 'Update offline / online status banner',
    description: 'Show offline fallback notice whenever navigator.onLine is false.',
    defaultParams: { targetId: '', offlineText: 'Working offline — edits queued' },
    fields: [fTarget('targetId', 'Banner'), fWide('offlineText', 'Offline Text', 'Working offline')],
    arch: { kind: 'net-resilient', op: 'status-banner' },
  },
  'net-cors-proxy-fallback': {
    category: 'Network',
    label: 'Fetch endpoint with same-origin proxy fallback',
    description: 'Try direct HTTPS fetch first and fall back to backend proxy route cleanly.',
    defaultParams: { endpoint: 'https://api.example.com/public', proxyEndpoint: '/api/proxy', varName: 'apiData' },
    fields: [fRect('endpoint', 'Direct URL', 'https://api.example.com/public'), fRect('proxyEndpoint', 'Proxy', '/api/proxy'), fRect('varName', 'Var', 'apiData')],
    arch: { kind: 'net-resilient', op: 'cors-proxy' },
  },

  // ======================== 5. AUTH, SECURITY & PRIVACY (20) ========================
  'guard-require-auth-redirect': {
    category: 'Security',
    label: 'Require session or redirect safely',
    description: 'Redirect visitors without session key cleanly to login page.',
    defaultParams: { storageKey: 'kaalon_session', loginUrl: 'login.html' },
    fields: [fRect('storageKey', 'Session Key', 'kaalon_session'), fRect('loginUrl', 'Login URL', 'login.html')],
    arch: { kind: 'guard-sec', op: 'require-auth' },
  },
  'guard-check-role-hide': {
    category: 'Security',
    label: 'Hide UI unless role matches',
    description: 'Ensure restricted panel stays hidden when visitor role differs.',
    defaultParams: { requiredRole: 'admin', targetId: '' },
    fields: [fPill('requiredRole', 'Role', 'admin'), fTarget('targetId', 'Section')],
    arch: { kind: 'guard-sec', op: 'role-hide' },
  },
  'guard-consent-banner-accept': {
    category: 'Security',
    label: 'Save privacy consent & hide banner',
    description: 'Record visitor privacy consent choice cleanly and dismiss banner.',
    defaultParams: { storageKey: 'kaalon_consent', bannerId: '' },
    fields: [fRect('storageKey', 'Key', 'kaalon_consent'), fTarget('bannerId', 'Banner')],
    arch: { kind: 'guard-sec', op: 'consent-accept' },
  },
  'guard-consent-check-var': {
    category: 'Security',
    label: 'Read privacy consent preference',
    description: 'Populate state.consentAccepted and reveal banner if unset.',
    defaultParams: { storageKey: 'kaalon_consent', bannerId: '' },
    fields: [fRect('storageKey', 'Key', 'kaalon_consent'), fTarget('bannerId', 'Banner')],
    arch: { kind: 'guard-sec', op: 'consent-check' },
  },
  'guard-revoke-session-clean': {
    category: 'Auth',
    label: 'Sign out & wipe session storage',
    description: 'Remove local/session auth keys safely and redirect cleanly.',
    defaultParams: { storageKey: 'kaalon_session', redirectUrl: 'index.html' },
    fields: [fRect('storageKey', 'Key', 'kaalon_session'), fRect('redirectUrl', 'Exit URL', 'index.html')],
    arch: { kind: 'guard-sec', op: 'revoke-session' },
  },
  'guard-mask-email-display': {
    category: 'Security',
    label: 'Mask email address for display',
    description: 'Render u***@domain.com safely into target element without exposing full address.',
    defaultParams: { emailVar: 'userEmail', targetId: '', fallback: '***@hidden' },
    fields: [fRect('emailVar', 'Email Var', 'userEmail'), fTarget('targetId', 'Display'), fRect('fallback', 'Fallback', '***@hidden')],
    arch: { kind: 'guard-sec', op: 'mask-email' },
  },
  'guard-escape-url-safe': {
    category: 'Security',
    label: 'Allow only https:// in link URL',
    description: 'Block javascript: or data: URIs before setting anchor href safely.',
    defaultParams: { sourceVar: 'inputValue', targetId: '', fallbackUrl: '#' },
    fields: [fRect('sourceVar', 'URL Var', 'inputValue'), fTarget('targetId', 'Link'), fRect('fallbackUrl', 'Fallback', '#')],
    arch: { kind: 'guard-sec', op: 'escape-url' },
  },
  'guard-honeypot-check': {
    category: 'Security',
    label: 'Verify anti-spam honeypot field empty',
    description: 'Flag automated bot submissions if hidden honeypot input has text.',
    defaultParams: { inputId: '', varName: 'humanCheckOk' },
    fields: [fInput(), fRect('varName', 'OK Var', 'humanCheckOk')],
    arch: { kind: 'guard-sec', op: 'honeypot' },
  },
  'guard-csrf-meta-sync': {
    category: 'Security',
    label: 'Read <meta name="csrf-token"> tag',
    description: 'Hydrate CSRF token cleanly from server-rendered meta tag or session fallback.',
    defaultParams: { varName: 'csrfToken' },
    fields: [fRect('varName', 'Token Var', 'csrfToken')],
    arch: { kind: 'guard-sec', op: 'csrf-meta' },
  },
  'guard-password-match-check': {
    category: 'Auth',
    label: 'Verify password & confirm match',
    description: 'Compare password and confirm fields cleanly and show status label.',
    defaultParams: { aId: '', bId: '', outputId: '', varName: 'passwordsMatch' },
    fields: [fTarget('aId', 'Password', 'Input'), fTarget('bId', 'Confirm', 'Input'), fOut()],
    arch: { kind: 'guard-sec', op: 'pw-match' },
  },
  'guard-otp-countdown': {
    category: 'Auth',
    label: 'Start resend OTP cooldown timer',
    description: 'Disable resend button for N seconds with live countdown label.',
    defaultParams: { buttonId: '', seconds: '60' },
    fields: [fTarget('buttonId', 'Resend Btn'), fPill('seconds', 'Seconds', '60')],
    arch: { kind: 'guard-sec', op: 'otp-timer' },
  },
  'guard-ip-rate-cooldown': {
    category: 'Security',
    label: 'Throttle repeated clicks with notice',
    description: 'Show notice fallback when action is triggered too rapidly.',
    defaultParams: { key: 'btn_cooldown', sec: '10', fallback: 'Please wait a few seconds' },
    fields: [fRect('key', 'Bucket', 'btn_cooldown'), fPill('sec', 'Sec', '10'), fWide('fallback', 'Fallback', 'Please wait')],
    arch: { kind: 'guard-sec', op: 'ip-cooldown' },
  },
  'guard-domain-allow-check': {
    category: 'Security',
    label: 'Verify approved embed hostname',
    description: 'Validate runtime location.hostname matches expected host or localhost.',
    defaultParams: { allowedHost: 'example.com', varName: 'hostTrusted' },
    fields: [fRect('allowedHost', 'Allowed Host', 'example.com'), fRect('varName', 'Var', 'hostTrusted')],
    arch: { kind: 'guard-sec', op: 'domain-allow' },
  },
  'guard-age-gate-verify': {
    category: 'Auth',
    label: 'Save age-gate verification cookie',
    description: 'Persist verified age gate confirmation and reveal gated wrapper.',
    defaultParams: { gateId: '', storageKey: 'kaalon_age_ok' },
    fields: [fTarget('gateId', 'Gate Overlay'), fRect('storageKey', 'Key', 'kaalon_age_ok')],
    arch: { kind: 'guard-sec', op: 'age-gate' },
  },
  'guard-passcode-unlock-box': {
    category: 'Auth',
    label: 'Validate member passcode gate',
    description: 'Check entered passcode against backend or configured hash and reveal target box.',
    defaultParams: { inputId: '', code: '2026', targetId: '' },
    fields: [fInput(), fPill('code', 'Code', '2026'), fTarget('targetId', 'Locked Box')],
    arch: { kind: 'guard-sec', op: 'passcode-box' },
  },
  'guard-redact-log-safe': {
    category: 'Security',
    label: 'Redact sensitive patterns before display',
    description: 'Strip card numbers or bearer tokens before printing debug status.',
    defaultParams: { sourceVar: 'debugText', outputId: '' },
    fields: [fRect('sourceVar', 'Source Var', 'debugText'), fOut()],
    arch: { kind: 'guard-sec', op: 'redact-log' },
  },
  'guard-token-expiry-warn': {
    category: 'Auth',
    label: 'Warn visitor if session expires soon',
    description: 'Check saved token exp timestamp cleanly and show warning banner.',
    defaultParams: { targetId: '', fallback: 'Session active' },
    fields: [fTarget('targetId', 'Status'), fRect('fallback', 'Default', 'Session active')],
    arch: { kind: 'guard-sec', op: 'token-warn' },
  },
  'guard-device-biometric-hint': {
    category: 'Device',
    label: 'Detect WebAuthn passkey support',
    description: 'Check PublicKeyCredential availability and show/hide passkey button.',
    defaultParams: { targetId: '', varName: 'passkeysSupported' },
    fields: [fTarget('targetId', 'Passkey Btn'), fRect('varName', 'Var', 'passkeysSupported')],
    arch: { kind: 'guard-sec', op: 'biometric-hint' },
  },
  'guard-audit-user-action': {
    category: 'Security',
    label: 'Record non-PII action event locally',
    description: 'Append timestamped audit action entry into lists.auditLog cleanly.',
    defaultParams: { action: 'profile_viewed' },
    fields: [fRect('action', 'Action Name', 'profile_viewed')],
    arch: { kind: 'guard-sec', op: 'audit-action' },
  },
  'guard-clear-sensitive-inputs': {
    category: 'Security',
    label: 'Wipe card & password fields after submit',
    description: 'Clear sensitive form input values safely in browser memory.',
    defaultParams: { formId: '' },
    fields: [fTarget('formId', 'Form')],
    arch: { kind: 'guard-sec', op: 'clear-inputs' },
  },

  // ======================== 6. COMMERCE & CHECKOUT (20) ========================
  'shop-cart-totals': {
    category: 'Commerce',
    label: 'Compute cart item count & subtotal',
    description: 'Sum lists.cart cleanly with zero fallback and write formatted total.',
    defaultParams: { outputId: '', countId: '', currency: 'USD' },
    fields: [fOut('outputId', 'Subtotal'), fOut('countId', 'Count'), fPill('currency', 'Cur', 'USD')],
    arch: { kind: 'shop-op', op: 'cart-totals' },
  },
  'shop-cart-inc-qty': {
    category: 'Commerce',
    label: 'Increment cart item quantity',
    description: 'Increase item quantity in lists.cart cleanly and persist.',
    defaultParams: { itemName: 'Plan', price: '29' },
    fields: [fRect('itemName', 'Item', 'Plan'), fPill('price', 'Price', '29')],
    arch: { kind: 'shop-op', op: 'inc-qty' },
  },
  'shop-cart-dec-qty': {
    category: 'Commerce',
    label: 'Decrement cart item quantity (min 0)',
    description: 'Decrease item quantity safely and remove when zero.',
    defaultParams: { itemName: 'Plan' },
    fields: [fRect('itemName', 'Item', 'Plan')],
    arch: { kind: 'shop-op', op: 'dec-qty' },
  },
  'shop-cart-remove-item': {
    category: 'Commerce',
    label: 'Remove item cleanly from cart',
    description: 'Filter item out of lists.cart cleanly.',
    defaultParams: { itemName: 'Plan' },
    fields: [fRect('itemName', 'Item', 'Plan')],
    arch: { kind: 'shop-op', op: 'remove-item' },
  },
  'shop-cart-clear-safe': {
    category: 'Commerce',
    label: 'Clear shopping cart & saved state',
    description: 'Empty lists.cart cleanly and reset total to zero.',
    defaultParams: { outputId: '' },
    fields: [fOut('outputId', 'Subtotal')],
    arch: { kind: 'shop-op', op: 'clear-cart' },
  },
  'shop-tax-calc-rate': {
    category: 'Commerce',
    label: 'Compute estimated sales tax',
    description: 'Multiply cartSubtotal by tax rate percentage cleanly.',
    defaultParams: { taxPercent: '8.5', outputId: '', currency: 'USD' },
    fields: [fPill('taxPercent', 'Tax %', '8.5'), fOut('outputId', 'Tax Label'), fPill('currency', 'Cur', 'USD')],
    arch: { kind: 'shop-op', op: 'tax-calc' },
  },
  'shop-shipping-tier-fee': {
    category: 'Commerce',
    label: 'Calculate free-shipping threshold',
    description: 'Apply shipping fee below freeThreshold or $0 above threshold.',
    defaultParams: { freeThreshold: '75', fee: '9', outputId: '', currency: 'USD' },
    fields: [fPill('freeThreshold', 'Free At', '75'), fPill('fee', 'Fee', '9'), fOut('outputId', 'Shipping')],
    arch: { kind: 'shop-op', op: 'shipping-tier' },
  },
  'shop-coupon-tier-apply': {
    category: 'Commerce',
    label: 'Validate multi-code promo discount',
    description: 'Check promo input against code and update state.couponPercent safely.',
    defaultParams: { inputId: '', code: 'LAUNCH15', percent: '15', outputId: '' },
    fields: [fInput(), fRect('code', 'Code', 'LAUNCH15'), fPill('percent', '%', '15'), fOut()],
    arch: { kind: 'shop-op', op: 'coupon-tier' },
  },
  'shop-currency-format-node': {
    category: 'Commerce',
    label: 'Format element number in currency',
    description: 'Read state numeric var and write locale-formatted currency text.',
    defaultParams: { varName: 'cartSubtotal', currency: 'USD', outputId: '' },
    fields: [fRect('varName', 'Amount Var', 'cartSubtotal'), fPill('currency', 'Cur', 'USD'), fOut()],
    arch: { kind: 'shop-op', op: 'fmt-currency' },
  },
  'shop-wishlist-toggle': {
    category: 'Commerce',
    label: 'Toggle saved wishlist item',
    description: 'Add or remove product slug in localStorage wishlist array cleanly.',
    defaultParams: { sku: 'prod-1', buttonId: '' },
    fields: [fRect('sku', 'SKU', 'prod-1'), fTarget('buttonId', 'Button')],
    arch: { kind: 'shop-op', op: 'wishlist' },
  },
  'shop-stock-badge-sync': {
    category: 'Commerce',
    label: 'Update inventory availability pill',
    description: 'Write In Stock, Low Stock, or Sold Out safely from numeric inventory.',
    defaultParams: { stockVar: 'inventoryCount', outputId: '' },
    fields: [fRect('stockVar', 'Stock Var', 'inventoryCount'), fOut()],
    arch: { kind: 'shop-op', op: 'stock-badge' },
  },
  'shop-subscription-toggle': {
    category: 'Commerce',
    label: 'Switch Monthly / Annual plan price',
    description: 'Toggle annual billing flag and update displayed plan rate cleanly.',
    defaultParams: { monthly: '29', annual: '24', outputId: '', currency: 'USD' },
    fields: [fPill('monthly', 'Monthly', '29'), fPill('annual', 'Annual', '24'), fOut()],
    arch: { kind: 'shop-op', op: 'sub-toggle' },
  },
  'shop-invoice-preview-text': {
    category: 'Commerce',
    label: 'Render plain-text order summary',
    description: 'Format order total and date cleanly into receipt summary element.',
    defaultParams: { outputId: '', varName: 'cartSubtotal' },
    fields: [fOut(), fRect('varName', 'Total Var', 'cartSubtotal')],
    arch: { kind: 'shop-op', op: 'invoice-preview' },
  },
  'shop-loyalty-points-add': {
    category: 'Commerce',
    label: 'Add loyalty points to local balance',
    description: 'Accumulate reward points safely in state and localStorage.',
    defaultParams: { points: '50', outputId: '' },
    fields: [fPill('points', 'Points', '50'), fOut()],
    arch: { kind: 'shop-op', op: 'loyalty-add' },
  },
  'shop-tip-percent-calc': {
    category: 'Commerce',
    label: 'Compute optional gratuity / tip',
    description: 'Add tip percentage onto state.cartSubtotal cleanly.',
    defaultParams: { percent: '10', outputId: '', currency: 'USD' },
    fields: [fPill('percent', 'Tip %', '10'), fOut()],
    arch: { kind: 'shop-op', op: 'tip-calc' },
  },
  'shop-gift-note-attach': {
    category: 'Commerce',
    label: 'Attach trimmed gift note (max 200)',
    description: 'Save safe plain-text gift note into state.payload cleanly.',
    defaultParams: { inputId: '' },
    fields: [fInput()],
    arch: { kind: 'shop-op', op: 'gift-note' },
  },
  'shop-checkout-validate-all': {
    category: 'Commerce',
    label: 'Verify cart & customer fields ready',
    description: 'Check cart non-empty and email non-empty before checkout API call.',
    defaultParams: { emailInputId: '', outputId: '', fallback: 'Add items and valid email first' },
    fields: [fInput('emailInputId', 'Email'), fOut(), fWide('fallback', 'Fallback', 'Check cart and email')],
    arch: { kind: 'shop-op', op: 'checkout-validate' },
  },
  'shop-donation-progress-bar': {
    category: 'Commerce',
    label: 'Update donation goal progress bar',
    description: 'Compute goal percentage cleanly and update bar width CSS.',
    defaultParams: { raisedVar: 'raisedAmount', goal: '5000', targetId: '' },
    fields: [fRect('raisedVar', 'Raised Var', 'raisedAmount'), fPill('goal', 'Goal', '5000'), fTarget('targetId', 'Progress Bar')],
    arch: { kind: 'shop-op', op: 'donation-bar' },
  },
  'shop-refund-request-post': {
    category: 'Commerce',
    label: 'POST refund request safely',
    description: 'Send order reference to backend refund route with safe error fallback.',
    defaultParams: { endpoint: '/api/orders/refund', orderVar: 'orderId', outputId: '' },
    fields: [fWide('endpoint', 'API', '/api/orders/refund'), fRect('orderVar', 'Order Var', 'orderId'), fOut()],
    arch: { kind: 'shop-op', op: 'refund-post' },
  },
  'shop-order-track-lookup': {
    category: 'Commerce',
    label: 'Look up order tracking status',
    description: 'Fetch order status JSON safely and display fallback text if unknown.',
    defaultParams: { endpoint: '/api/orders/track', inputId: '', outputId: '', fallback: 'Order number not found' },
    fields: [fRect('endpoint', 'Track API', '/api/orders/track'), fInput(), fOut(), fRect('fallback', 'Fallback', 'Order not found')],
    arch: { kind: 'shop-op', op: 'order-lookup' },
  },

  // ======================== 7. CLOUDFLARE, EDGE & DB (20) ========================
  'edge-d1-paginated': {
    category: 'Cloudflare',
    label: 'Fetch paginated D1 rows',
    description: 'Query Worker D1 page route with fallback empty list on error.',
    defaultParams: { endpoint: '/api/d1/list', page: '1', limit: '20', varName: 'd1Rows', targetId: '' },
    fields: [fRect('endpoint', 'D1 API', '/api/d1/list'), fPill('page', 'Page', '1'), fPill('limit', 'Limit', '20'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'd1-paginated' },
  },
  'edge-d1-insert-safe': {
    category: 'Cloudflare',
    label: 'Insert row into Cloudflare D1 API',
    description: 'POST validated JSON payload to Worker D1 insert endpoint safely.',
    defaultParams: { endpoint: '/api/d1/insert', payloadVar: 'payload', outputId: '', fallback: 'Save queued' },
    fields: [fWide('endpoint', 'D1 API', '/api/d1/insert'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'd1-insert' },
  },
  'edge-kv-cache-read': {
    category: 'Cloudflare',
    label: 'Read edge KV JSON with default',
    description: 'Load public config key from KV API with safe JSON fallback.',
    defaultParams: { endpoint: '/api/kv/get', key: 'site_config', varName: 'kvConfig' },
    fields: [fRect('endpoint', 'KV API', '/api/kv/get'), fRect('key', 'Key', 'site_config'), fRect('varName', 'Var', 'kvConfig')],
    arch: { kind: 'edge-api', op: 'kv-read' },
  },
  'edge-kv-cache-purge': {
    category: 'Cloudflare',
    label: 'Invalidate Worker KV key',
    description: 'Request server DELETE on a KV key cleanly.',
    defaultParams: { endpoint: '/api/kv/delete', key: 'site_config' },
    fields: [fRect('endpoint', 'KV API', '/api/kv/delete'), fRect('key', 'Key', 'site_config')],
    arch: { kind: 'edge-api', op: 'kv-purge' },
  },
  'edge-r2-upload-metadata': {
    category: 'Cloudflare',
    label: 'Fetch R2 object metadata JSON',
    description: 'Query Worker R2 metadata route safely with empty object fallback.',
    defaultParams: { endpoint: '/api/r2/meta', key: 'manual.pdf', outputId: '' },
    fields: [fRect('endpoint', 'R2 API', '/api/r2/meta'), fRect('key', 'Object Key', 'manual.pdf'), fOut()],
    arch: { kind: 'edge-api', op: 'r2-meta' },
  },
  'edge-turnstile-reset': {
    category: 'Cloudflare',
    label: 'Reset Cloudflare Turnstile widget',
    description: 'Safely invoke window.turnstile.reset() when available without throwing.',
    defaultParams: {},
    fields: [],
    arch: { kind: 'edge-api', op: 'turnstile-reset' },
  },
  'edge-worker-ab-split': {
    category: 'Cloudflare',
    label: 'Deterministic A/B variant split',
    description: 'Assign persistent A or B cohort flag in localStorage.',
    defaultParams: { storageKey: 'kl_ab_variant', varName: 'abVariant' },
    fields: [fRect('storageKey', 'Key', 'kl_ab_variant'), fRect('varName', 'Var', 'abVariant')],
    arch: { kind: 'edge-api', op: 'ab-split' },
  },
  'edge-feature-flag-check': {
    category: 'Cloudflare',
    label: 'Check remote feature flag route',
    description: 'Fetch boolean feature flag JSON safely with false fallback.',
    defaultParams: { endpoint: '/api/flags', flag: 'beta_ui', targetId: '' },
    fields: [fRect('endpoint', 'Flag API', '/api/flags'), fRect('flag', 'Flag', 'beta_ui'), fTarget('targetId', 'Reveal')],
    arch: { kind: 'edge-api', op: 'feature-flag' },
  },
  'edge-supabase-select': {
    category: 'Database',
    label: 'Query Supabase REST rows (safe)',
    description: 'Read Supabase REST table cleanly with empty-array fallback on failure.',
    defaultParams: { url: '/api/supabase/rows', table: 'posts', varName: 'supaRows', targetId: '' },
    fields: [fRect('url', 'REST URL', '/api/supabase/rows'), fRect('table', 'Table', 'posts'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'supa-select' },
  },
  'edge-supabase-insert': {
    category: 'Database',
    label: 'Insert Supabase REST row (safe)',
    description: 'POST JSON row cleanly to Supabase proxy/REST endpoint.',
    defaultParams: { url: '/api/supabase/rows', payloadVar: 'payload', outputId: '' },
    fields: [fWide('url', 'REST URL', '/api/supabase/rows'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'supa-insert' },
  },
  'edge-firebase-doc-read': {
    category: 'Database',
    label: 'Read Firebase document API',
    description: 'Fetch document JSON safely from Firebase proxy or REST route.',
    defaultParams: { endpoint: '/api/firebase/doc', varName: 'fbDoc', targetId: '' },
    fields: [fWide('endpoint', 'Doc URL', '/api/firebase/doc'), fRect('varName', 'Var', 'fbDoc'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'fb-read' },
  },
  'edge-firebase-doc-write': {
    category: 'Database',
    label: 'Write Firebase document API',
    description: 'PATCH JSON fields cleanly to Firebase document route.',
    defaultParams: { endpoint: '/api/firebase/doc', payloadVar: 'payload', outputId: '' },
    fields: [fWide('endpoint', 'Doc URL', '/api/firebase/doc'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'fb-write' },
  },
  'edge-php-endpoint-post': {
    category: 'Cloud',
    label: 'POST form data to PHP handler',
    description: 'Submit JSON cleanly to a PHP endpoint with offline fallback.',
    defaultParams: { endpoint: 'api/submit.php', payloadVar: 'payload', outputId: '' },
    fields: [fWide('endpoint', 'PHP URL', 'api/submit.php'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'php-post' },
  },
  'edge-laravel-csrf-fetch': {
    category: 'Cloud',
    label: 'POST JSON to Laravel w/ CSRF token',
    description: 'Include X-CSRF-TOKEN automatically when calling Laravel web/API routes.',
    defaultParams: { endpoint: '/api/records', payloadVar: 'payload', outputId: '' },
    fields: [fWide('endpoint', 'Route', '/api/records'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'laravel-post' },
  },
  'edge-rails-form-patch': {
    category: 'Cloud',
    label: 'PATCH JSON to Ruby on Rails',
    description: 'Send CSRF-tagged PATCH request cleanly to a Rails resource.',
    defaultParams: { endpoint: '/records/1.json', payloadVar: 'payload', outputId: '' },
    fields: [fWide('endpoint', 'Rails URL', '/records/1.json'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'rails-patch' },
  },
  'edge-postgres-rpc-call': {
    category: 'Database',
    label: 'Call PostgreSQL query API cleanly',
    description: 'POST named query to Postgres API bridge with empty fallback.',
    defaultParams: { endpoint: '/api/db/postgres', queryName: 'getSummary', varName: 'pgRows', targetId: '' },
    fields: [fRect('endpoint', 'API', '/api/db/postgres'), fRect('queryName', 'Query', 'getSummary'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'pg-rpc' },
  },
  'edge-mysql-query-post': {
    category: 'Database',
    label: 'Call MySQL query API cleanly',
    description: 'Execute named MySQL backend query cleanly into state.',
    defaultParams: { endpoint: '/api/db/mysql', queryName: 'listItems', varName: 'mysqlRows', targetId: '' },
    fields: [fRect('endpoint', 'API', '/api/db/mysql'), fRect('queryName', 'Query', 'listItems'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'mysql-post' },
  },
  'edge-mongodb-find-post': {
    category: 'Database',
    label: 'Query MongoDB collection API',
    description: 'Post collection filter cleanly to MongoDB backend route.',
    defaultParams: { endpoint: '/api/db/mongo', collection: 'entries', varName: 'mongoDocs', targetId: '' },
    fields: [fRect('endpoint', 'API', '/api/db/mongo'), fRect('collection', 'Collection', 'entries'), fOut('targetId', 'Output')],
    arch: { kind: 'edge-api', op: 'mongo-find' },
  },
  'edge-sqlite-backup-export': {
    category: 'Database',
    label: 'Request SQLite JSON snapshot',
    description: 'Download JSON table export safely from SQLite backend route.',
    defaultParams: { endpoint: '/api/db/sqlite/export', filename: 'snapshot.json' },
    fields: [fWide('endpoint', 'Export API', '/api/db/sqlite/export'), fRect('filename', 'Filename', 'snapshot.json')],
    arch: { kind: 'edge-api', op: 'sqlite-export' },
  },
  'edge-fastapi-json-rpc': {
    category: 'Cloud',
    label: 'Call Python FastAPI JSON endpoint',
    description: 'Send JSON request to FastAPI route cleanly with error fallback.',
    defaultParams: { endpoint: '/api/v1/action', payloadVar: 'payload', varName: 'pyRes', outputId: '' },
    fields: [fWide('endpoint', 'FastAPI URL', '/api/v1/action'), fRect('payloadVar', 'Payload', 'payload'), fOut()],
    arch: { kind: 'edge-api', op: 'fastapi-rpc' },
  },

  // ======================== 8. AI, PLATFORM APPS & MEDIA (20) ========================
  'kit-ai-prompt-fallback': {
    category: 'AI & LLM',
    label: 'Send BYOK AI prompt with fallback',
    description: 'Call user BYOK endpoint safely and display helpful offline fallback on failure.',
    defaultParams: { endpoint: '/api/ai/chat', promptVar: 'inputValue', targetId: '', fallback: 'Add an API key or backend /api/ai/chat route to reply.' },
    fields: [fRect('endpoint', 'API', '/api/ai/chat'), fRect('promptVar', 'Prompt', 'inputValue'), fTarget('targetId', 'Output'), fWide('fallback', 'Fallback', 'API key required')],
    arch: { kind: 'kit-app', op: 'ai-fallback' },
  },
  'kit-ai-stream-append': {
    category: 'AI & LLM',
    label: 'Append user + pending AI chat bubbles',
    description: 'Create clean plain-text message nodes in chat feed cleanly.',
    defaultParams: { feedId: '', inputId: '' },
    fields: [fTarget('feedId', 'Chat Feed'), fInput()],
    arch: { kind: 'kit-app', op: 'ai-stream' },
  },
  'kit-ai-system-preset': {
    category: 'AI & LLM',
    label: 'Set system instruction preset',
    description: 'Store selected assistant system instruction key in state.',
    defaultParams: { preset: 'concise_support' },
    fields: [fRect('preset', 'Preset Key', 'concise_support')],
    arch: { kind: 'kit-app', op: 'ai-system' },
  },
  'kit-ai-token-estimate': {
    category: 'AI & LLM',
    label: 'Estimate prompt word/token budget',
    description: 'Compute rough token count cleanly (~4 chars per token) into badge.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut()],
    arch: { kind: 'kit-app', op: 'ai-tokens' },
  },
  'kit-ai-safety-trim': {
    category: 'AI & LLM',
    label: 'Clamp prompt length cleanly',
    description: 'Truncate state.inputValue cleanly to maxChars before outbound AI calls.',
    defaultParams: { maxChars: '2000', varName: 'inputValue' },
    fields: [fPill('maxChars', 'Max Chars', '2000'), fRect('varName', 'Var', 'inputValue')],
    arch: { kind: 'kit-app', op: 'ai-trim' },
  },
  'kit-search-highlight-count': {
    category: 'Platform',
    label: 'Update live matching results counter',
    description: 'Count visible filtered children inside listId cleanly.',
    defaultParams: { listId: '', outputId: '' },
    fields: [fTarget('listId', 'Results List'), fOut()],
    arch: { kind: 'kit-app', op: 'search-count' },
  },
  'kit-search-recent-save': {
    category: 'Platform',
    label: 'Save recent search term locally',
    description: 'Store up to 8 recent search terms cleanly in localStorage.',
    defaultParams: { storageKey: 'kl_recent_searches', queryVar: 'inputValue' },
    fields: [fRect('storageKey', 'Key', 'kl_recent_searches'), fRect('queryVar', 'Query Var', 'inputValue')],
    arch: { kind: 'kit-app', op: 'recent-save' },
  },
  'kit-search-recent-clear': {
    category: 'Platform',
    label: 'Clear recent search history',
    description: 'Wipe saved recent search terms cleanly.',
    defaultParams: { storageKey: 'kl_recent_searches' },
    fields: [fRect('storageKey', 'Key', 'kl_recent_searches')],
    arch: { kind: 'kit-app', op: 'recent-clear' },
  },
  'kit-chat-typing-indicator': {
    category: 'Platform',
    label: 'Toggle temporary typing indicator',
    description: 'Reveal typing indicator briefly and hide cleanly after timeout.',
    defaultParams: { targetId: '', ms: '1500' },
    fields: [fTarget('targetId', 'Indicator'), fPill('ms', 'Duration ms', '1500')],
    arch: { kind: 'kit-app', op: 'chat-typing' },
  },
  'kit-chat-mark-read': {
    category: 'Platform',
    label: 'Mark chat conversation as read',
    description: 'Reset unread state and hide notification dot cleanly.',
    defaultParams: { badgeId: '' },
    fields: [fTarget('badgeId', 'Unread Badge')],
    arch: { kind: 'kit-app', op: 'chat-read' },
  },
  'kit-mail-draft-compose': {
    category: 'Platform',
    label: 'Open safe prefilled mailto draft',
    description: 'Launch system mail client cleanly without injecting unsafe HTML.',
    defaultParams: { to: 'hello@example.com', subject: 'Website inquiry' },
    fields: [fRect('to', 'To', 'hello@example.com'), fRect('subject', 'Subject', 'Website inquiry')],
    arch: { kind: 'kit-app', op: 'mail-compose' },
  },
  'kit-store-hours-status': {
    category: 'Platform',
    label: 'Display Open / Closed store status',
    description: 'Compare local browser hour against openHour..closeHour safely.',
    defaultParams: { openHour: '9', closeHour: '20', outputId: '' },
    fields: [fPill('openHour', 'Open (0-23)', '9'), fPill('closeHour', 'Close (0-23)', '20'), fOut()],
    arch: { kind: 'kit-app', op: 'store-hours' },
  },
  'kit-book-font-size-step': {
    category: 'Platform',
    label: 'Adjust reader font size (px)',
    description: 'Increase or decrease reader body text size safely (14px - 24px).',
    defaultParams: { targetId: '', step: '2' },
    fields: [fTarget('targetId', 'Article Body'), fPill('step', 'Delta px', '2')],
    arch: { kind: 'kit-app', op: 'book-font' },
  },
  'kit-book-progress-pct': {
    category: 'Platform',
    label: 'Compute chapter reading progress %',
    description: 'Read scroll ratio cleanly into reader progress bar width.',
    defaultParams: { barId: '' },
    fields: [fTarget('barId', 'Progress Bar')],
    arch: { kind: 'kit-app', op: 'book-pct' },
  },
  'kit-video-seek-seconds': {
    category: 'Media',
    label: 'Jump video +/- N seconds',
    description: 'Seek video or audio playback safely within 0..duration bounds.',
    defaultParams: { targetId: '', deltaSec: '10' },
    fields: [fTarget('targetId', 'Media', 'Media'), fPill('deltaSec', 'Seconds', '10')],
    arch: { kind: 'kit-app', op: 'video-seek' },
  },
  'kit-video-playback-rate': {
    category: 'Media',
    label: 'Set media playback speed (1.5x)',
    description: 'Adjust playbackRate safely between 0.5x and 2.5x.',
    defaultParams: { targetId: '', rate: '1.5' },
    fields: [fTarget('targetId', 'Media', 'Media'), fPill('rate', 'Speed', '1.5')],
    arch: { kind: 'kit-app', op: 'video-rate' },
  },
  'kit-audio-mute-toggle': {
    category: 'Media',
    label: 'Toggle media mute & label',
    description: 'Flip muted flag cleanly on audio/video element.',
    defaultParams: { targetId: '', labelId: '' },
    fields: [fTarget('targetId', 'Media', 'Media'), fOut('labelId', 'Button')],
    arch: { kind: 'kit-app', op: 'audio-mute' },
  },
  'kit-builder-grid-snap': {
    category: 'Platform',
    label: 'Toggle builder grid columns cleanly',
    description: 'Switch user-facing builder canvas between 1-col, 2-col, or 3-col grid.',
    defaultParams: { targetId: '', cols: '2' },
    fields: [fTarget('targetId', 'Grid Canvas'), fPill('cols', 'Columns', '2')],
    arch: { kind: 'kit-app', op: 'grid-snap' },
  },
  'kit-domain-tld-suggest': {
    category: 'Platform',
    label: 'Generate clean TLD domain variants',
    description: 'Append .com/.io/.dev/.org variations cleanly into target list container.',
    defaultParams: { inputId: '', outputId: '' },
    fields: [fInput(), fOut('outputId', 'Results')],
    arch: { kind: 'kit-app', op: 'domain-tld' },
  },
  'kit-notification-badge-clear': {
    category: 'Platform',
    label: 'Dismiss notification list cleanly',
    description: 'Clear unread counter and collapse notification drawer safely.',
    defaultParams: { listId: '', badgeId: '' },
    fields: [fTarget('listId', 'Feed'), fTarget('badgeId', 'Badge')],
    arch: { kind: 'kit-app', op: 'notif-clear' },
  },
};

export const PRO_LOGIC_SPECS: LogicBlockSpec[] = (
  Object.entries(PRO_BLOCK_META) as [ProLogicBlockKind, ProBlockMeta][]
).map(([kind, meta]) => ({
  kind,
  category: meta.category,
  shape: 'stack',
  label: meta.label,
  description: meta.description,
  defaultParams: meta.defaultParams,
  fields: meta.fields,
}));

function compileArchetypeBody(
  block: LogicBlock,
  meta: ProBlockMeta,
  pad: string,
  h: ExtendedCompileHelpers
): string[] {
  const { selectorForId, safeIdent } = h;
  const p = block.params;
  const sel = (k: string) => (p[k] ? JSON.stringify(selectorForId(p[k])) : '""');
  const v = (k: string, def = 'val') => JSON.stringify(safeIdent(p[k] || def, def));
  const s = (k: string, def = '') => JSON.stringify(p[k] ?? def);
  const num = (k: string, def = 0) => {
    const n = Number(p[k]);
    return Number.isFinite(n) ? n : def;
  };
  const a = meta.arch;

  switch (a.kind) {
    case 'validate-regex':
      return [
        `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
        `${pad}const _raw = String(_inp && 'value' in _inp ? _inp.value : state.inputValue || '').trim();`,
        `${pad}const _ok = new RegExp(${JSON.stringify(a.pattern)}).test(_raw);`,
        `${pad}state[${v('varName', 'valid')}] = _ok;`,
        `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null;`,
        `${pad}if (_out) { _out.textContent = _ok ? ${JSON.stringify(a.okMsg)} : ${s('fallback', a.errMsg)}; _out.dataset.valid = String(_ok); }`,
      ];
    case 'validate-range':
      return [
        `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
        `${pad}const _n = Number(_inp && 'value' in _inp ? _inp.value : state.inputValue);`,
        `${pad}const _ok = Number.isFinite(_n) && _n >= ${num('min', 1)} && _n <= ${num('max', 100)};`,
        `${pad}state[${v('varName', 'rangeValid')}] = _ok;`,
        `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null;`,
        `${pad}if (_out) _out.textContent = _ok ? 'OK' : ${s('fallback', 'Out of range')};`,
      ];
    case 'validate-match':
      return [
        `${pad}const _a = String(document.querySelector(${sel('aId')})?.value ?? '');`,
        `${pad}const _b = String(document.querySelector(${sel('bId')})?.value ?? '');`,
        `${pad}const _ok = _a.length > 0 && _a === _b;`,
        `${pad}state[${v('varName', 'fieldsMatch')}] = _ok;`,
        `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null;`,
        `${pad}if (_out) _out.textContent = _ok ? 'Matched' : ${s('fallback', 'Fields do not match')};`,
      ];
    case 'input-transform':
      if (a.op === 'trim') {
        return [
          `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
          `${pad}const _val = String(_inp && 'value' in _inp ? _inp.value : state.inputValue || '').trim() || ${s('fallback', '')};`,
          `${pad}if (_inp && 'value' in _inp) _inp.value = _val; state[${v('varName', 'cleanInput')}] = _val;`,
        ];
      }
      if (a.op === 'counter') {
        return [
          `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
          `${pad}const _len = String(_inp && 'value' in _inp ? _inp.value : state.inputValue || '').length;`,
          `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null;`,
          `${pad}if (_out) _out.textContent = _len + ' / ' + ${Math.max(1, num('maxChars', 280))};`,
        ];
      }
      if (a.op === 'mask-phone') {
        return [
          `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
          `${pad}if (_inp && 'value' in _inp) { const _d = String(_inp.value).replace(/\\D/g, '').slice(0, 10); _inp.value = _d.length > 6 ? '(' + _d.slice(0, 3) + ') ' + _d.slice(3, 6) + '-' + _d.slice(6) : _d; }`,
        ];
      }
      if (a.op === 'mask-date') {
        return [
          `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
          `${pad}if (_inp && 'value' in _inp) { const _d = String(_inp.value).replace(/\\D/g, '').slice(0, 4); _inp.value = _d.length > 2 ? _d.slice(0, 2) + '/' + _d.slice(2) : _d; }`,
        ];
      }
      return [
        `${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null;`,
        `${pad}if (_inp && 'value' in _inp) { const _n = Number(_inp.value); _inp.value = Number.isFinite(_n) ? _n.toFixed(2) : ${s('fallback', '0.00')}; }`,
      ];
    case 'form-state':
      if (a.op === 'disable') {
        return [
          `${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_b) { _b.disabled = true; _b.textContent = ${s('busyText', 'Submitting...')}; }`,
        ];
      }
      if (a.op === 'enable') {
        return [
          `${pad}const _b = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_b) { _b.disabled = false; _b.textContent = ${s('readyText', 'Submit')}; }`,
        ];
      }
      if (a.op === 'reset') {
        return [
          `${pad}const _f = ${sel('formId')} ? document.querySelector(${sel('formId')}) : null;`,
          `${pad}if (_f && typeof _f.reset === 'function') _f.reset();`,
        ];
      }
      if (a.op === 'serialize') {
        return [
          `${pad}const _f = ${sel('formId')} ? document.querySelector(${sel('formId')}) : null;`,
          `${pad}if (_f instanceof HTMLFormElement) state[${v('varName', 'payload')}] = Object.fromEntries(new FormData(_f).entries());`,
        ];
      }
      if (a.op === 'save-draft') {
        return [
          `${pad}const _f = ${sel('formId')} ? document.querySelector(${sel('formId')}) : null;`,
          `${pad}if (_f instanceof HTMLFormElement) { const _obj = {}; _f.querySelectorAll('input:not([type="password"]),textarea,select').forEach((el, idx) => { _obj[el.name || ('f' + idx)] = el.value; }); localStorage.setItem(${s('storageKey', 'kaalon_draft')}, JSON.stringify(_obj)); }`,
        ];
      }
      if (a.op === 'restore-draft') {
        return [
          `${pad}const _raw = localStorage.getItem(${s('storageKey', 'kaalon_draft')});`,
          `${pad}const _f = ${sel('formId')} ? document.querySelector(${sel('formId')}) : null;`,
          `${pad}if (_raw && _f instanceof HTMLFormElement) { const _obj = JSON.parse(_raw); _f.querySelectorAll('input:not([type="password"]),textarea,select').forEach((el, idx) => { const _k = el.name || ('f' + idx); if (_k in _obj) el.value = String(_obj[_k] ?? ''); }); }`,
        ];
      }
      if (a.op === 'clear-draft') {
        return [`${pad}localStorage.removeItem(${s('storageKey', 'kaalon_draft')});`];
      }
      if (a.op === 'step-next') {
        return [
          `${pad}state.formStep = Math.min(${Math.max(1, num('maxStep', 5))}, (Number(state.formStep || 1) || 1) + 1);`,
          `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_out) _out.textContent = 'Step ' + state.formStep;`,
        ];
      }
      if (a.op === 'step-prev') {
        return [
          `${pad}state.formStep = Math.max(1, (Number(state.formStep || 1) || 1) - 1);`,
          `${pad}const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_out) _out.textContent = 'Step ' + state.formStep;`,
        ];
      }
      return [
        `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
        `${pad}if (_el) { _el.setAttribute('role', 'alert'); _el.textContent = ${s('message', '')}; _el.hidden = !(${s('message', '')}); }`,
      ];
    case 'dom-op':
      if (a.op === 'toggle-attr') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.toggleAttribute(${s('attr', 'data-open')});`,
        ];
      }
      if (a.op === 'aria-expanded') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.setAttribute('aria-expanded', _el.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');`,
        ];
      }
      if (a.op === 'trap-focus') {
        return [
          `${pad}const _box = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}_box?.querySelector('button,input,select,textarea,a[href]')?.focus?.();`,
        ];
      }
      if (a.op === 'scroll-top') {
        return [`${pad}window.scrollTo({ top: 0, behavior: 'smooth' });`];
      }
      if (a.op === 'scroll-bottom') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.scrollTop = _el.scrollHeight;`,
        ];
      }
      if (a.op === 'toggle-accordion') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) { if ('open' in _el) _el.open = !_el.open; else _el.hidden = !_el.hidden; }`,
        ];
      }
      if (a.op === 'activate-tab') {
        return [
          `${pad}const _box = ${sel('containerId')} ? document.querySelector(${sel('containerId')}) : null;`,
          `${pad}const _idx = ${Math.max(0, num('index', 0))};`,
          `${pad}if (_box) Array.from(_box.children).forEach((ch, i) => { ch.hidden = i !== _idx; });`,
        ];
      }
      if (a.op === 'swap-text') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.textContent = _el.textContent === ${s('textA', 'Show Details')} ? ${s('textB', 'Hide Details')} : ${s('textA', 'Show Details')};`,
        ];
      }
      if (a.op === 'count-up') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.textContent = String(${num('toValue', 100)}) + ${s('suffix', '')};`,
        ];
      }
      if (a.op === 'copy-node') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) navigator.clipboard?.writeText(_el.textContent || '').then(() => window.__kaalonNotice?.(${s('fallback', 'Copied!')})).catch(() => {});`,
        ];
      }
      if (a.op === 'apply-accent') {
        return [
          `${pad}document.documentElement.style.setProperty('--accent', ${s('color', '#2563eb')});`,
          `${pad}localStorage.setItem('kaalon_accent', ${s('color', '#2563eb')});`,
        ];
      }
      if (a.op === 'sticky-shadow') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) _el.style.boxShadow = window.scrollY > 12 ? '0 8px 24px rgba(0,0,0,0.32)' : 'none';`,
        ];
      }
      if (a.op === 'lazy-img') {
        return [
          `${pad}const _img = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_img && !_img.complete) _img.dataset.kaalonFallbackApplied = '1';`,
        ];
      }
      if (a.op === 'empty-toggle') {
        return [
          `${pad}const _l = ${sel('listId')} ? document.querySelector(${sel('listId')}) : null;`,
          `${pad}const _e = ${sel('emptyId')} ? document.querySelector(${sel('emptyId')}) : null;`,
          `${pad}if (_l && _e) _e.hidden = Array.from(_l.children).some(c => c.style.display !== 'none' && !c.hidden);`,
        ];
      }
      if (a.op === 'skeleton-hide') {
        return [
          `${pad}const _sk = ${sel('loaderId')} ? document.querySelector(${sel('loaderId')}) : null; if (_sk) _sk.hidden = true;`,
          `${pad}const _ct = ${sel('contentId')} ? document.querySelector(${sel('contentId')}) : null; if (_ct) _ct.hidden = false;`,
        ];
      }
      if (a.op === 'badge-pulse') {
        return [
          `${pad}const _n = Math.max(0, Number(state[${v('varName', 'unreadCount')}] || 0) || 0);`,
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_el) { _el.textContent = String(_n); _el.hidden = _n === 0; }`,
        ];
      }
      if (a.op === 'filter-data') {
        return [
          `${pad}const _box = ${sel('containerId')} ? document.querySelector(${sel('containerId')}) : null;`,
          `${pad}const _cat = ${s('category', 'all')}.toLowerCase();`,
          `${pad}if (_box) Array.from(_box.children).forEach(ch => { const _c = (ch.dataset.category || ch.textContent || '').toLowerCase(); ch.style.display = (_cat === 'all' || _c.includes(_cat)) ? '' : 'none'; });`,
        ];
      }
      if (a.op === 'sort-az') {
        return [
          `${pad}const _box = ${sel('containerId')} ? document.querySelector(${sel('containerId')}) : null;`,
          `${pad}if (_box) { const _dir = ${s('direction', 'asc')}.toLowerCase() === 'desc' ? -1 : 1; Array.from(_box.children).sort((x, y) => _dir * (x.textContent || '').localeCompare(y.textContent || '')).forEach(ch => _box.appendChild(ch)); }`,
        ];
      }
      if (a.op === 'drawer-open') {
        return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.hidden = false;`];
      }
      return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.hidden = true;`];

    case 'calc-math': {
      const readNum = (k: string, def = 0) => {
        const raw = (p[k] ?? '').trim();
        const asNum = Number(raw);
        if (raw && Number.isFinite(asNum)) return String(asNum);
        return `(Number(state[${JSON.stringify(safeIdent(raw || 'total', 'total'))}] ?? 0) || ${def})`;
      };
      if (a.op === 'add') return [`${pad}state[${v('varName', 'total')}] = ${readNum('a', 0)} + ${readNum('b', 1)};`];
      if (a.op === 'sub') return [`${pad}state[${v('varName', 'total')}] = ${readNum('a', 0)} - ${readNum('b', 1)};`];
      if (a.op === 'mul') return [`${pad}state[${v('varName', 'total')}] = ${readNum('a', 0)} * ${readNum('b', 1)};`];
      if (a.op === 'div') return [`${pad}const _den = ${readNum('b', 1)}; state[${v('varName', 'quotient')}] = _den === 0 ? ${num('fallback', 0)} : (${readNum('a', 0)} / _den);`];
      if (a.op === 'percent') return [`${pad}state[${v('varName', 'percentVal')}] = ((Number(state[${v('baseVar', 'subtotal')}] || 0) || 0) * ${num('percent', 15)}) / 100;`];
      if (a.op === 'clamp') return [`${pad}const _cur = Number(state[${v('varName', 'qty')}] || 0) || 0; state[${v('varName', 'qty')}] = Math.max(${num('min', 1)}, Math.min(${num('max', 99)}, _cur));`];
      if (a.op === 'round') {
        return [
          `${pad}const _r = Number((Number(state[${v('varName', 'total')}] || 0) || 0).toFixed(${Math.max(0, Math.min(6, num('decimals', 2)))}));`,
          `${pad}state[${v('varName', 'total')}] = _r; const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_out) _out.textContent = String(_r);`,
        ];
      }
      if (a.op === 'fmt-num') {
        return [
          `${pad}const _n = Number(state[${v('varName', 'total')}]); const _txt = Number.isFinite(_n) ? new Intl.NumberFormat().format(_n) : ${s('fallback', '0')};`,
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = _txt;`,
        ];
      }
      if (a.op === 'fmt-date') {
        return [
          `${pad}const _dt = new Date().toISOString().slice(0, 10); state[${v('varName', 'todayLabel')}] = _dt;`,
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = _dt;`,
        ];
      }
      if (a.op === 'slugify') {
        return [
          `${pad}const _sl = String(state[${v('sourceVar', 'inputValue')}] || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');`,
          `${pad}state[${v('varName', 'slug')}] = _sl; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = _sl;`,
        ];
      }
      if (a.op === 'upper') return [`${pad}state[${v('varName', 'upperText')}] = String(state[${v('sourceVar', 'inputValue')}] || '').toUpperCase();`];
      return [`${pad}state[${v('varName', 'lowerText')}] = String(state[${v('sourceVar', 'inputValue')}] || '').toLowerCase();`];
    }

    case 'state-coll':
      if (a.op === 'sort') return [`${pad}const _arr = Array.isArray(lists[${v('listName', 'deck')}]) ? lists[${v('listName', 'deck')}] : []; _arr.sort((x, y) => (${s('direction', 'asc')} === 'desc' ? -1 : 1) * String(x).localeCompare(String(y))); lists[${v('listName', 'deck')}] = _arr;`];
      if (a.op === 'unique') return [`${pad}lists[${v('listName', 'deck')}] = Array.from(new Set(Array.isArray(lists[${v('listName', 'deck')}]) ? lists[${v('listName', 'deck')}] : []));`];
      if (a.op === 'filter') return [`${pad}const _q = String(state[${v('queryVar', 'inputValue')}] || '').toLowerCase(); lists[${v('destList', 'filteredItems')}] = (lists[${v('sourceList', 'items')}] || []).filter(x => String(x).toLowerCase().includes(_q));`];
      if (a.op === 'merge') return [`${pad}state.payload = { ...(typeof state.payload === 'object' && state.payload ? state.payload : {}), [${s('key', 'source')}]: ${s('value', 'web')} };`];
      if (a.op === 'toggle-bool') return [`${pad}state[${v('varName', 'isOpen')}] = !Boolean(state[${v('varName', 'isOpen')}]);`];
      if (a.op === 'reset-key') return [`${pad}state[${v('varName', 'statusText')}] = ${s('fallback', '')};`];
      if (a.op === 'read-ls') return [`${pad}let _fb = {}; try { _fb = JSON.parse(${s('fallback', '{}')}); } catch {} try { const _r = localStorage.getItem(${s('storageKey', 'kaalon_prefs')}); state[${v('varName', 'prefs')}] = _r ? JSON.parse(_r) : _fb; } catch { state[${v('varName', 'prefs')}] = _fb; }`];
      return [`${pad}localStorage.setItem(${s('storageKey', 'kaalon_prefs')}, JSON.stringify(state[${v('varName', 'prefs')}] ?? {}));`];

    case 'net-resilient':
      if (a.op === 'timeout-fallback') {
        return [
          `${pad}const _ac = new AbortController(); const _tm = setTimeout(() => _ac.abort(), ${Math.max(500, num('timeoutMs', 5000))});`,
          `${pad}fetch(${s('endpoint', '/api/data')}, { signal: _ac.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => { clearTimeout(_tm); state[${v('varName', 'apiData')}] = d; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = typeof d === 'string' ? d : JSON.stringify(d); }).catch(() => { clearTimeout(_tm); state[${v('varName', 'apiData')}] = ${s('fallback', 'Offline fallback')}; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = ${s('fallback', 'Offline fallback')}; });`,
        ];
      }
      if (a.op === 'retry-backoff') {
        return [
          `${pad}const _runTry = (left) => fetch(${s('endpoint', '/api/status')}).then(r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => left > 0 ? new Promise(res => setTimeout(res, 400)).then(() => _runTry(left - 1)) : ${s('fallback', 'Unavailable')});`,
          `${pad}_runTry(${Math.max(0, Math.min(3, num('retries', 2)))}).then(d => { state[${v('varName', 'retryRes')}] = d; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = typeof d === 'string' ? d : JSON.stringify(d); });`,
        ];
      }
      if (a.op === 'cache-first') {
        return [
          `${pad}const _cached = localStorage.getItem(${s('cacheKey', 'kl_cache_feed')}); const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}if (_cached && _el) _el.textContent = _cached;`,
          `${pad}fetch(${s('endpoint', '/api/feed')}).then(r => r.text()).then(t => { localStorage.setItem(${s('cacheKey', 'kl_cache_feed')}, t); if (_el) _el.textContent = t; }).catch(() => {});`,
        ];
      }
      if (a.op === 'offline-save') {
        return [`${pad}const _q = JSON.parse(localStorage.getItem(${s('queueKey', 'kl_outbox')}) || '[]'); _q.push({ at: Date.now(), data: state[${v('payloadVar', 'payload')}] ?? {} }); localStorage.setItem(${s('queueKey', 'kl_outbox')}, JSON.stringify(_q.slice(-25)));`];
      }
      if (a.op === 'offline-flush') {
        return [`${pad}if (navigator.onLine) { const _q = JSON.parse(localStorage.getItem(${s('queueKey', 'kl_outbox')}) || '[]'); if (_q.length) { fetch(${s('endpoint', '/api/submit')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ batch: _q }) }).then(r => { if (r.ok) localStorage.removeItem(${s('queueKey', 'kl_outbox')}); }).catch(() => {}); } }`];
      }
      if (a.op === 'health-ping') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}fetch(${s('endpoint', '/api/health')}).then(r => { if (_el) _el.textContent = r.ok ? ${s('okText', 'Online')} : ${s('errText', 'Degraded')}; }).catch(() => { if (_el) _el.textContent = ${s('errText', 'Degraded')}; });`,
        ];
      }
      if (a.op === 'circuit-breaker') {
        return [
          `${pad}if (Date.now() < Number(state.circuitUntil || 0)) { state[${v('varName', 'apiData')}] = ${s('fallback', 'Cached fallback')}; } else { fetch(${s('endpoint', '/api/data')}).then(r => r.json()).then(d => { state[${v('varName', 'apiData')}] = d; state.circuitUntil = 0; }).catch(() => { state.circuitUntil = Date.now() + 15000; state[${v('varName', 'apiData')}] = ${s('fallback', 'Cached fallback')}; }); }`,
        ];
      }
      if (a.op === 'mirror-fetch') {
        return [
          `${pad}fetch(${s('primaryUrl', '/api/v1/items')}).then(r => r.ok ? r.json() : fetch(${s('backupUrl', '/data/items.json')}).then(x => x.json())).then(d => { state[${v('varName', 'mirrorData')}] = d; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = JSON.stringify(d); }).catch(() => {});`,
        ];
      }
      if (a.op === 'download-json') {
        return [
          `${pad}const _blob = new Blob([JSON.stringify(state[${v('varName', 'payload')}] ?? {}, null, 2)], { type: 'application/json' }); const _u = URL.createObjectURL(_blob); const _a = document.createElement('a'); _a.href = _u; _a.download = ${s('filename', 'export.json')}; _a.click(); URL.revokeObjectURL(_u);`,
        ];
      }
      if (a.op === 'clear-cache') return [`${pad}localStorage.removeItem(${s('cacheKey', 'kl_cache_feed')});`];
      if (a.op === 'parse-csv') return [`${pad}lists[${v('listName', 'csvRows')}] = String(state[${v('sourceVar', 'inputValue')}] || '').split(/\\r?\\n/).filter(Boolean).map(r => r.split(',').map(c => c.trim()));`];
      if (a.op === 'map-field') {
        return [
          `${pad}const _obj = state[${v('sourceVar', 'apiData')}]; const _val = (_obj && typeof _obj === 'object' && _obj[${s('field', 'title')}] !== undefined) ? _obj[${s('field', 'title')}] : ${s('fallback', 'No data')};`,
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = String(_val);`,
        ];
      }
      if (a.op === 'status-banner') {
        return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) { _el.hidden = navigator.onLine; if (!navigator.onLine) _el.textContent = ${s('offlineText', 'Working offline')}; }`];
      }
      return [
        `${pad}fetch(${s('endpoint', '/api/events')}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state.payload ?? {}) }).then(r => r.ok ? r.text() : ${s('fallback', '')}).then(t => { if (${v('varName', 'apiData')}) state[${v('varName', 'apiData')}] = t; }).catch(() => {});`,
      ];

    case 'guard-sec':
      if (a.op === 'require-auth') return [`${pad}if (!localStorage.getItem(${s('storageKey', 'kaalon_session')})) window.location.href = ${s('loginUrl', 'login.html')};`];
      if (a.op === 'role-hide') return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.hidden = String(state.userRole || '') !== ${s('requiredRole', 'admin')};`];
      if (a.op === 'consent-accept') return [`${pad}localStorage.setItem(${s('storageKey', 'kaalon_consent')}, 'accepted'); const _b = ${sel('bannerId')} ? document.querySelector(${sel('bannerId')}) : null; if (_b) _b.hidden = true;`];
      if (a.op === 'consent-check') return [`${pad}const _ok = localStorage.getItem(${s('storageKey', 'kaalon_consent')}) === 'accepted'; state.consentAccepted = _ok; const _b = ${sel('bannerId')} ? document.querySelector(${sel('bannerId')}) : null; if (_b) _b.hidden = _ok;`];
      if (a.op === 'revoke-session') return [`${pad}localStorage.removeItem(${s('storageKey', 'kaalon_session')}); sessionStorage.clear(); window.location.href = ${s('redirectUrl', 'index.html')};`];
      if (a.op === 'mask-email') return [`${pad}const _em = String(state[${v('emailVar', 'userEmail')}] || ''); const _at = _em.indexOf('@'); const _m = _at > 1 ? _em[0] + '***' + _em.slice(_at) : ${s('fallback', '***@hidden')}; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = _m;`];
      if (a.op === 'escape-url') return [`${pad}const _raw = String(state[${v('sourceVar', 'inputValue')}] || '').trim(); const _safe = /^https:\\/\\//i.test(_raw) ? _raw : ${s('fallbackUrl', '#')}; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el && 'href' in _el) _el.href = _safe;`];
      if (a.op === 'honeypot') return [`${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; state[${v('varName', 'humanCheckOk')}] = !(_inp && _inp.value && _inp.value.trim().length > 0);`];
      if (a.op === 'csrf-meta') return [`${pad}state[${v('varName', 'csrfToken')}] = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || sessionStorage.getItem('kaalon_csrf') || '';`];
      if (a.op === 'pw-match') return [`${pad}const _a = String(document.querySelector(${sel('aId')})?.value ?? ''); const _b = String(document.querySelector(${sel('bId')})?.value ?? ''); state.passwordsMatch = Boolean(_a && _a === _b); const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = state.passwordsMatch ? 'Matched' : 'Mismatch';`];
      if (a.op === 'otp-timer') return [`${pad}const _b = ${sel('buttonId')} ? document.querySelector(${sel('buttonId')}) : null; if (_b) { let _rem = ${Math.max(5, num('seconds', 60))}; _b.disabled = true; const _iv = setInterval(() => { _rem--; _b.textContent = _rem > 0 ? 'Resend (' + _rem + 's)' : 'Resend Code'; if (_rem <= 0) { clearInterval(_iv); _b.disabled = false; } }, 1000); }`];
      if (a.op === 'passcode-box') return [`${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _box = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_box) _box.hidden = String(_inp?.value || '').trim() !== ${s('code', '2026')};`];
      if (a.op === 'audit-action') return [`${pad}lists.auditLog = lists.auditLog || []; lists.auditLog.push({ action: ${s('action', 'profile_viewed')}, at: new Date().toISOString() });`];
      if (a.op === 'clear-inputs') return [`${pad}const _f = ${sel('formId')} ? document.querySelector(${sel('formId')}) : null; _f?.querySelectorAll('input[type="password"],input[autocomplete^="cc-"]').forEach(el => { el.value = ''; });`];
      return [`${pad}state[${v('varName', 'guardStatus')}] = true;`];

    case 'shop-op':
      if (a.op === 'cart-totals') {
        return [
          `${pad}const _c = Array.isArray(lists.cart) ? lists.cart : []; const _tot = _c.reduce((s, it) => s + (Number(it?.price || 0) * Number(it?.qty || 1)), 0);`,
          `${pad}state.cartSubtotal = _tot; state.cartCount = _c.reduce((s, it) => s + Number(it?.qty || 1), 0);`,
          `${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: ${s('currency', 'USD')} }).format(_tot);`,
          `${pad}const _cn = ${sel('countId')} ? document.querySelector(${sel('countId')}) : null; if (_cn) _cn.textContent = String(state.cartCount);`,
        ];
      }
      if (a.op === 'inc-qty') {
        return [`${pad}lists.cart = Array.isArray(lists.cart) ? lists.cart : []; const _found = lists.cart.find(x => x?.name === ${s('itemName', 'Plan')}); if (_found) _found.qty = Number(_found.qty || 1) + 1; else lists.cart.push({ name: ${s('itemName', 'Plan')}, price: ${num('price', 29)}, qty: 1 });`];
      }
      if (a.op === 'dec-qty') {
        return [`${pad}lists.cart = (Array.isArray(lists.cart) ? lists.cart : []).map(x => x?.name === ${s('itemName', 'Plan')} ? { ...x, qty: Number(x.qty || 1) - 1 } : x).filter(x => Number(x?.qty || 0) > 0);`];
      }
      if (a.op === 'remove-item') {
        return [`${pad}lists.cart = (Array.isArray(lists.cart) ? lists.cart : []).filter(x => x?.name !== ${s('itemName', 'Plan')});`];
      }
      if (a.op === 'clear-cart') {
        return [`${pad}lists.cart = []; state.cartSubtotal = 0; state.cartCount = 0; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = '$0.00';`];
      }
      if (a.op === 'tax-calc') {
        return [`${pad}const _tx = (Number(state.cartSubtotal || 0) || 0) * (${num('taxPercent', 8.5)} / 100); state.cartTax = _tx; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: ${s('currency', 'USD')} }).format(_tx);`];
      }
      if (a.op === 'shipping-tier') {
        return [`${pad}const _sub = Number(state.cartSubtotal || 0) || 0; const _ship = _sub >= ${num('freeThreshold', 75)} || _sub === 0 ? 0 : ${num('fee', 9)}; state.cartShipping = _ship; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _ship === 0 ? 'Free' : new Intl.NumberFormat(undefined, { style: 'currency', currency: ${s('currency', 'USD')} }).format(_ship);`];
      }
      if (a.op === 'wishlist') {
        return [`${pad}const _wl = JSON.parse(localStorage.getItem('kl_wishlist') || '[]'); const _sku = ${s('sku', 'prod-1')}; const _next = _wl.includes(_sku) ? _wl.filter(x => x !== _sku) : [..._wl, _sku]; localStorage.setItem('kl_wishlist', JSON.stringify(_next)); const _b = ${sel('buttonId')} ? document.querySelector(${sel('buttonId')}) : null; if (_b) _b.dataset.saved = String(_next.includes(_sku));`];
      }
      if (a.op === 'donation-bar') {
        return [`${pad}const _pct = Math.min(100, Math.round(((Number(state[${v('raisedVar', 'raisedAmount')}] || 0) || 0) / Math.max(1, ${num('goal', 5000)})) * 100)); const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.style.width = _pct + '%';`];
      }
      return [`${pad}const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o && state.cartSubtotal !== undefined) _o.textContent = String(state.cartSubtotal);`];

    case 'edge-api':
      if (a.op === 'turnstile-reset') {
        return [`${pad}if (window.turnstile && typeof window.turnstile.reset === 'function') window.turnstile.reset();`];
      }
      if (a.op === 'ab-split') {
        return [`${pad}let _ab = localStorage.getItem(${s('storageKey', 'kl_ab_variant')}); if (!_ab) { _ab = Math.random() < 0.5 ? 'A' : 'B'; localStorage.setItem(${s('storageKey', 'kl_ab_variant')}, _ab); } state[${v('varName', 'abVariant')}] = _ab;`];
      }
      if (a.op === 'kv-purge') {
        return [`${pad}fetch(${s('endpoint', '/api/kv/delete')} + '?key=' + encodeURIComponent(${s('key', 'site_config')}), { method: 'DELETE' }).catch(() => {});`];
      }
      return [
        `${pad}const _ep = ${s('endpoint', s('url', '/api/edge'))};`,
        `${pad}fetch(_ep, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ? { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content') } : {}) }, body: JSON.stringify(state[${v('payloadVar', 'payload')}] ?? {}) }).then(r => r.ok ? r.json() : []).then(d => { state[${v('varName', 'edgeData')}] = d; const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.textContent = typeof d === 'string' ? d : JSON.stringify(d); }).catch(() => { state[${v('varName', 'edgeData')}] = []; });`,
      ];

    case 'kit-app':
      if (a.op === 'ai-fallback') {
        return [
          `${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null;`,
          `${pad}const _byok = sessionStorage.getItem('kaalon_byok_llm_key') || '';`,
          `${pad}fetch(${s('endpoint', '/api/ai/chat')}, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(_byok ? { Authorization: 'Bearer ' + _byok } : {}) }, body: JSON.stringify({ prompt: String(state[${v('promptVar', 'inputValue')}] || '') }) }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(d => { const _t = d?.reply || d?.text || ${s('fallback', 'Unavailable')}; if (_el) _el.textContent = _t; }).catch(() => { if (_el) _el.textContent = ${s('fallback', 'Configure API key or endpoint')}; });`,
        ];
      }
      if (a.op === 'ai-tokens') {
        return [`${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; const _est = Math.ceil(String(_inp?.value || '').length / 4); if (_out) _out.textContent = '~' + _est + ' tokens';`];
      }
      if (a.op === 'ai-trim') {
        return [`${pad}state[${v('varName', 'inputValue')}] = String(state[${v('varName', 'inputValue')}] || '').slice(0, ${Math.max(100, num('maxChars', 2000))});`];
      }
      if (a.op === 'search-count') {
        return [`${pad}const _l = ${sel('listId')} ? document.querySelector(${sel('listId')}) : null; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_l && _o) _o.textContent = Array.from(_l.children).filter(c => c.style.display !== 'none').length + ' result(s)';`];
      }
      if (a.op === 'recent-save') {
        return [`${pad}const _q = String(state[${v('queryVar', 'inputValue')}] || '').trim(); if (_q) { const _cur = JSON.parse(localStorage.getItem(${s('storageKey', 'kl_recent_searches')}) || '[]'); localStorage.setItem(${s('storageKey', 'kl_recent_searches')}, JSON.stringify([_q, ..._cur.filter(x => x !== _q)].slice(0, 8))); }`];
      }
      if (a.op === 'recent-clear') return [`${pad}localStorage.removeItem(${s('storageKey', 'kl_recent_searches')});`];
      if (a.op === 'chat-typing') return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) { _el.hidden = false; setTimeout(() => { _el.hidden = true; }, ${Math.max(200, num('ms', 1500))}); }`];
      if (a.op === 'chat-read') return [`${pad}const _b = ${sel('badgeId')} ? document.querySelector(${sel('badgeId')}) : null; if (_b) { _b.textContent = '0'; _b.hidden = true; }`];
      if (a.op === 'mail-compose') return [`${pad}window.open('mailto:' + encodeURIComponent(${s('to', 'hello@example.com')}) + '?subject=' + encodeURIComponent(${s('subject', 'Website inquiry')}), '_blank', 'noopener,noreferrer');`];
      if (a.op === 'store-hours') return [`${pad}const _hr = new Date().getHours(); const _open = _hr >= ${num('openHour', 9)} && _hr < ${num('closeHour', 20)}; const _o = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; if (_o) _o.textContent = _open ? 'Open Now' : 'Closed';`];
      if (a.op === 'book-font') return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) { const _cur = parseFloat(getComputedStyle(_el).fontSize) || 16; _el.style.fontSize = Math.max(14, Math.min(24, _cur + ${num('step', 2)})) + 'px'; }`];
      if (a.op === 'video-seek') return [`${pad}const _m = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_m && 'currentTime' in _m) _m.currentTime = Math.max(0, (_m.currentTime || 0) + ${num('deltaSec', 10)});`];
      if (a.op === 'video-rate') return [`${pad}const _m = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_m && 'playbackRate' in _m) _m.playbackRate = Math.max(0.5, Math.min(2.5, ${num('rate', 1.5)}));`];
      if (a.op === 'audio-mute') return [`${pad}const _m = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_m && 'muted' in _m) { _m.muted = !_m.muted; const _b = ${sel('labelId')} ? document.querySelector(${sel('labelId')}) : null; if (_b) _b.textContent = _m.muted ? 'Unmute' : 'Mute'; }`];
      if (a.op === 'grid-snap') return [`${pad}const _g = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_g) _g.style.gridTemplateColumns = 'repeat(' + ${Math.max(1, Math.min(4, num('cols', 2)))} + ', minmax(0, 1fr))';`];
      if (a.op === 'domain-tld') return [`${pad}const _inp = ${sel('inputId')} ? document.querySelector(${sel('inputId')}) : null; const _out = ${sel('outputId')} ? document.querySelector(${sel('outputId')}) : null; const _base = String(_inp?.value || 'example').replace(/\\..*$/, '').replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'example'; if (_out) _out.textContent = ['.com', '.io', '.dev', '.org'].map(t => _base + t).join(' | ');`];
      return [`${pad}const _el = ${sel('targetId')} ? document.querySelector(${sel('targetId')}) : null; if (_el) _el.hidden = true;`];
  }
}

export function compileProLogicBlock(
  block: LogicBlock,
  pad: string,
  h: ExtendedCompileHelpers
): string[] | null {
  const meta = PRO_BLOCK_META[block.kind as ProLogicBlockKind];
  if (!meta) return null;
  const inner = compileArchetypeBody(block, meta, `${pad}  `, h);
  return [
    `${pad}try {`,
    ...inner,
    `${pad}} catch (_kaalonBlockErr) { console.warn('[Kaalon Logic Fallback]', _kaalonBlockErr); }`,
  ];
}
