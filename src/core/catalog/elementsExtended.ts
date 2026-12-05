import { createNodeId } from '../id';
import type { IconName } from '../../ui/icons';
import type { BlockCategory, BlockDefinition, CanvasNode, NodeBinding } from '../types';

interface SimpleElSpec {
  id: string;
  label: string;
  category: BlockCategory;
  tag: string;
  icon: IconName;
  text?: string;
  attrs?: Record<string, string>;
  styles: Record<string, string>;
  isVoid?: boolean;
  canHaveChildren?: boolean;
  binding?: NodeBinding;
  children?: () => CanvasNode[];
}

const elDef = (s: SimpleElSpec): BlockDefinition => ({
  id: s.id,
  label: s.label,
  category: s.category,
  tag: s.tag,
  icon: s.icon,
  isVoid: s.isVoid,
  canHaveChildren: Boolean(s.canHaveChildren),
  createNode: (): CanvasNode => ({
    id: createNodeId(s.id.slice(0, 6)),
    tag: s.tag,
    label: s.label,
    text: s.text,
    attrs: { ...(s.attrs ?? {}) },
    styles: { desktop: { ...s.styles } },
    binding: s.binding ? { ...s.binding } : undefined,
    children: s.children ? s.children() : [],
  }),
});

const darkBox = (extra: Record<string, string> = {}): Record<string, string> => ({
  padding: '16px',
  background: '#0d0e12',
  border: '1px solid #21232b',
  'border-radius': '8px',
  color: '#f3f4f6',
  ...extra,
});

const inputBox = (extra: Record<string, string> = {}): Record<string, string> => ({
  width: '100%',
  height: '40px',
  padding: '0 12px',
  background: '#0d0e12',
  border: '1px solid #323642',
  'border-radius': '6px',
  color: '#f3f4f6',
  'font-size': '14px',
  ...extra,
});

const chipStyle = (bg = '#14161d', fg = '#e2e8f0', border = '#323642'): Record<string, string> => ({
  display: 'inline-flex',
  'align-items': 'center',
  gap: '6px',
  padding: '6px 12px',
  background: bg,
  color: fg,
  border: `1px solid ${border}`,
  'border-radius': '999px',
  'font-size': '12px',
  'font-weight': '600',
});

const txtNode = (tag: string, label: string, text: string, styles: Record<string, string>): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text,
  attrs: {},
  styles: { desktop: styles },
  children: [],
});

const apiWidget = (
  id: string,
  label: string,
  icon: IconName,
  title: string,
  meta: string,
  binding: NodeBinding,
  btnLabel?: string
): BlockDefinition =>
  elDef({
    id,
    label,
    category: 'API & Database',
    tag: 'div',
    icon,
    canHaveChildren: true,
    styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '8px', width: '100%', 'max-width': '420px' }),
    children: () => [
      txtNode('strong', 'Connector Title', title, { 'font-size': '14px', color: '#f8fafc' }),
      {
        id: createNodeId('out'),
        tag: 'p',
        label: 'Bound Output',
        text: meta,
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '12px', 'font-family': 'monospace', color: '#93c5fd' } },
        binding,
        children: [],
      },
      ...(btnLabel
        ? [
            {
              id: createNodeId('btn'),
              tag: 'button',
              label: btnLabel,
              text: btnLabel,
              attrs: { type: 'button', 'data-kaalon-btn-variant': 'outline' },
              styles: { desktop: { padding: '8px 12px', 'border-radius': '6px', 'font-size': '12px', cursor: 'pointer', 'align-self': 'flex-start' } },
              children: [],
            },
          ]
        : []),
    ],
  });

const inputFieldSpec = (
  id: string,
  label: string,
  icon: IconName,
  type: string,
  placeholder: string,
  name: string,
  extraAttrs: Record<string, string> = {}
): BlockDefinition =>
  elDef({
    id,
    label,
    category: 'Forms & Input',
    tag: 'input',
    icon,
    isVoid: true,
    attrs: { type, name, placeholder, ...extraAttrs },
    styles: inputBox(),
  });

export const EXTENDED_BLOCK_DEFINITIONS: BlockDefinition[] = [
  // Layout (12)
  elDef({ id: 'split-50-50', label: 'Two Column Split', category: 'Layout', tag: 'div', icon: 'grid-2', canHaveChildren: true, styles: { display: 'grid', 'grid-template-columns': '1fr 1fr', gap: '20px', width: '100%' }, children: () => [txtNode('div', 'Left Column', 'Left column content', darkBox()), txtNode('div', 'Right Column', 'Right column content', darkBox())] }),
  elDef({ id: 'sidebar-layout-grid', label: 'Sidebar Layout Box', category: 'Layout', tag: 'div', icon: 'layout', canHaveChildren: true, styles: { display: 'grid', 'grid-template-columns': '220px 1fr', gap: '16px', width: '100%' }, children: () => [txtNode('aside', 'Sidebar', 'Sidebar navigation', darkBox()), txtNode('div', 'Main View', 'Primary workspace panel', darkBox())] }),
  elDef({ id: 'sticky-bar', label: 'Sticky Top Strip', category: 'Layout', tag: 'div', icon: 'header', canHaveChildren: true, styles: { position: 'sticky', top: '0', display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', padding: '10px 18px', background: '#0b0c10', border: '1px solid #21232b', 'z-index': '30' }, children: () => [txtNode('span', 'Title', 'Sticky notice strip', { 'font-size': '13px', color: '#f3f4f6' })] }),
  elDef({ id: 'aspect-16-9', label: '16:9 Frame Box', category: 'Layout', tag: 'div', icon: 'container', canHaveChildren: true, styles: darkBox({ width: '100%', 'aspect-ratio': '16 / 9', display: 'flex', 'align-items': 'center', 'justify-content': 'center' }), children: () => [txtNode('span', 'Caption', '16:9 viewport frame', { color: '#94a3b8', 'font-size': '13px' })] }),
  elDef({ id: 'center-stack', label: 'Centered Stack', category: 'Layout', tag: 'div', icon: 'flex-col', canHaveChildren: true, styles: { display: 'flex', 'flex-direction': 'column', 'align-items': 'center', 'text-align': 'center', gap: '12px', padding: '24px' }, children: () => [txtNode('h3', 'Title', 'Centered stack heading', { margin: '0', 'font-size': '20px' }), txtNode('p', 'Note', 'Compact centered column container.', { margin: '0', color: '#94a3b8' })] }),
  elDef({ id: 'bento-2x2', label: '2x2 Bento Panel', category: 'Layout', tag: 'div', icon: 'grid-4', canHaveChildren: true, styles: { display: 'grid', 'grid-template-columns': 'repeat(2, 1fr)', gap: '12px', width: '100%' }, children: () => [txtNode('div', 'Tile A', 'Panel A', darkBox()), txtNode('div', 'Tile B', 'Panel B', darkBox()), txtNode('div', 'Tile C', 'Panel C', darkBox()), txtNode('div', 'Tile D', 'Panel D', darkBox())] }),
  elDef({ id: 'masonry-3', label: 'Three Card Row', category: 'Layout', tag: 'div', icon: 'grid-3', canHaveChildren: true, styles: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '14px', width: '100%' }, children: () => [txtNode('div', 'Col 1', 'Column one', darkBox()), txtNode('div', 'Col 2', 'Column two', darkBox()), txtNode('div', 'Col 3', 'Column three', darkBox())] }),
  elDef({ id: 'glass-panel', label: 'Frosted Panel', category: 'Layout', tag: 'div', icon: 'surface', canHaveChildren: true, styles: { padding: '22px', background: 'rgba(13, 14, 18, 0.72)', 'backdrop-filter': 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.12)', 'border-radius': '10px', color: '#f8fafc' }, children: () => [txtNode('p', 'Body', 'Translucent glass panel container', { margin: '0', 'font-size': '14px' })] }),
  elDef({ id: 'scroll-snap-row', label: 'Horizontal Snap Row', category: 'Layout', tag: 'div', icon: 'flex-row', canHaveChildren: true, styles: { display: 'flex', gap: '12px', 'overflow-x': 'auto', 'scroll-snap-type': 'x mandatory', padding: '8px 0' }, children: () => [txtNode('div', 'Slide 1', 'Snap slide 1', darkBox({ 'min-width': '240px', 'scroll-snap-align': 'start' })), txtNode('div', 'Slide 2', 'Snap slide 2', darkBox({ 'min-width': '240px', 'scroll-snap-align': 'start' }))] }),
  elDef({ id: 'fieldset-box', label: 'Form Fieldset Box', category: 'Layout', tag: 'fieldset', icon: 'card', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '10px' }), children: () => [txtNode('legend', 'Legend', 'Group Settings', { padding: '0 6px', 'font-size': '12px', color: '#94a3b8' })] }),
  elDef({ id: 'callout-note', label: 'Documentation Callout', category: 'Layout', tag: 'aside', icon: 'alert', canHaveChildren: true, styles: { padding: '14px 16px', background: '#0d0e12', border: '1px solid #1e3a8a', 'border-radius': '8px', color: '#dbeafe', 'font-size': '13px' }, children: () => [txtNode('strong', 'Label', 'Note: ', { color: '#60a5fa' }), txtNode('span', 'Body', 'Important configuration guidance for operators.', {})] }),
  elDef({ id: 'empty-state-box', label: 'Empty State Box', category: 'Layout', tag: 'div', icon: 'card', canHaveChildren: true, styles: darkBox({ 'text-align': 'center', padding: '36px 24px', display: 'flex', 'flex-direction': 'column', 'align-items': 'center', gap: '8px' }), children: () => [txtNode('h3', 'Heading', 'No records yet', { margin: '0', 'font-size': '16px' }), txtNode('p', 'Subtext', 'Create your first entry or import JSON.', { margin: '0', 'font-size': '13px', color: '#94a3b8' })] }),

  // Typography (10)
  elDef({ id: 'display-title', label: 'Display Title', category: 'Typography', tag: 'h1', icon: 'heading', text: 'Large architectural headline', styles: { margin: '0', 'font-size': '44px', 'font-weight': '700', 'letter-spacing': '-0.03em', 'line-height': '1.08' } }),
  elDef({ id: 'eyebrow-tag', label: 'Section Label', category: 'Typography', tag: 'span', icon: 'badge', text: 'DOCUMENTATION', styles: { 'font-size': '11px', 'font-family': 'monospace', 'letter-spacing': '0.08em', color: '#60a5fa', 'font-weight': '600' } }),
  elDef({ id: 'lead-copy', label: 'Lead Paragraph', category: 'Typography', tag: 'p', icon: 'paragraph', text: 'Clear opening summary describing what the product compiles and deploys.', styles: { margin: '0', 'font-size': '18px', 'line-height': '1.55', color: '#cbd5e1', 'max-width': '62ch' } }),
  elDef({ id: 'checklist-ul', label: 'Checklist Items', category: 'Typography', tag: 'ul', icon: 'list', canHaveChildren: true, styles: { margin: '0', 'padding-left': '18px', display: 'flex', 'flex-direction': 'column', gap: '6px', color: '#e2e8f0', 'font-size': '14px' }, children: () => [txtNode('li', 'Item 1', 'HTML5 semantic output', {}), txtNode('li', 'Item 2', 'Responsive CSS breakpoints', {}), txtNode('li', 'Item 3', 'Encrypted .kaalon backups', {})] }),
  elDef({ id: 'key-cap', label: 'Keyboard Shortcut Chip', category: 'Typography', tag: 'kbd', icon: 'kbd', text: 'Ctrl + K', styles: { display: 'inline-block', padding: '2px 7px', background: '#14161d', border: '1px solid #323642', 'border-radius': '4px', 'font-family': 'monospace', 'font-size': '12px', color: '#e2e8f0' } }),
  elDef({ id: 'inline-code', label: 'Inline Code Token', category: 'Typography', tag: 'code', icon: 'code', text: 'npm run start:vps', styles: { padding: '2px 6px', background: '#14161d', border: '1px solid #21232b', 'border-radius': '4px', 'font-family': 'monospace', 'font-size': '12px', color: '#93c5fd' } }),
  elDef({ id: 'time-stamp', label: 'Publish Timestamp', category: 'Typography', tag: 'time', icon: 'changelog', text: '2026-12-02 UTC', styles: { 'font-family': 'monospace', 'font-size': '12px', color: '#94a3b8' } }),
  elDef({ id: 'price-figure', label: 'Price Display', category: 'Typography', tag: 'div', icon: 'metric', text: '$49 / mo', styles: { 'font-size': '32px', 'font-weight': '700', 'font-variant-numeric': 'tabular-nums', color: '#f8fafc' } }),
  elDef({ id: 'small-caption', label: 'Fine Print Caption', category: 'Typography', tag: 'small', icon: 'paragraph', text: 'Cancel anytime. Invoices exported as PDF or CSV.', styles: { 'font-size': '12px', color: '#94a3b8' } }),
  elDef({ id: 'pre-terminal', label: 'Terminal Output Box', category: 'Typography', tag: 'pre', icon: 'terminal', text: '$ kaalon deploy --tls caddy\nListening on https://0.0.0.0:443', styles: darkBox({ margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#86efac', 'overflow-x': 'auto' }) }),

  // Forms & Input (15)
  inputFieldSpec('email-input', 'Email Input', 'input', 'email', 'you@company.com', 'email', { autocomplete: 'email', required: 'true' }),
  inputFieldSpec('password-input', 'Password Input', 'lock', 'password', 'Enter password', 'password', { autocomplete: 'current-password', required: 'true' }),
  inputFieldSpec('docs-search-input', 'Search Input', 'search', 'search', 'Search documentation...', 'q'),
  inputFieldSpec('number-input', 'Number Stepper', 'metric', 'number', '10', 'quantity', { min: '0', step: '1' }),
  inputFieldSpec('url-input', 'Website URL Input', 'globe', 'url', 'https://example.com', 'website'),
  inputFieldSpec('tel-input', 'Phone Number Input', 'message', 'tel', '+1 555 0100', 'phone'),
  inputFieldSpec('date-input', 'Date Picker', 'changelog', 'date', '', 'date'),
  inputFieldSpec('time-input', 'Time Picker', 'changelog', 'time', '', 'time'),
  inputFieldSpec('color-input', 'Color Swatch Input', 'pen-tool', 'color', '#2563eb', 'accentColor', { value: '#2563eb' }),
  inputFieldSpec('numeric-range-slider', 'Range Slider', 'slider', 'range', '50', 'amount', { min: '0', max: '100', value: '50' }),
  inputFieldSpec('file-upload-input', 'File Upload Field', 'cloud-upload', 'file', '', 'uploadFile'),
  elDef({ id: 'field-label', label: 'Input Field Label', category: 'Forms & Input', tag: 'label', icon: 'typography', text: 'Field Label', styles: { 'font-size': '12px', 'font-weight': '600', color: '#cbd5e1', display: 'block' } }),
  elDef({ id: 'submit-btn', label: 'Submit Button', category: 'Forms & Input', tag: 'button', icon: 'button', text: 'Submit Form', attrs: { type: 'submit', 'data-kaalon-btn-variant': 'solid' }, styles: { height: '42px', padding: '0 20px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'otp-input', label: 'Verification Code Input', category: 'Forms & Input', tag: 'input', icon: 'key', isVoid: true, attrs: { type: 'text', inputmode: 'numeric', maxlength: '6', placeholder: '000000', name: 'otp' }, styles: inputBox({ 'letter-spacing': '0.35em', 'text-align': 'center', 'font-family': 'monospace', 'max-width': '180px' }) }),
  elDef({ id: 'consent-checkbox', label: 'Terms Checkbox Row', category: 'Forms & Input', tag: 'label', icon: 'checkbox', canHaveChildren: true, styles: { display: 'inline-flex', 'align-items': 'center', gap: '8px', 'font-size': '13px', color: '#cbd5e1', cursor: 'pointer' }, children: () => [{ id: createNodeId('chk'), tag: 'input', label: 'Checkbox', attrs: { type: 'checkbox', required: 'true' }, styles: { desktop: {} }, children: [] }, txtNode('span', 'Terms Text', 'I agree to the privacy notice', {})] }),

  // Interactive (14)
  elDef({ id: 'pill-btn', label: 'Pill Action Button', category: 'Interactive', tag: 'button', icon: 'button', text: 'Get Started', attrs: { type: 'button', 'data-kaalon-btn-variant': 'pill' }, styles: { height: '40px', padding: '0 22px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '999px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'outline-btn', label: 'Outline Button', category: 'Interactive', tag: 'button', icon: 'secondary-button', text: 'Read Docs', attrs: { type: 'button', 'data-kaalon-btn-variant': 'outline' }, styles: { height: '40px', padding: '0 18px', background: 'transparent', color: '#3b82f6', border: '1.5px solid #3b82f6', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'ghost-btn', label: 'Ghost Action Button', category: 'Interactive', tag: 'button', icon: 'button', text: 'Learn More', attrs: { type: 'button', 'data-kaalon-btn-variant': 'ghost' }, styles: { height: '38px', padding: '0 16px', background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'toast-trigger-btn', label: 'Alert Trigger Button', category: 'Interactive', tag: 'button', icon: 'bell', text: 'Notify Team', attrs: { type: 'button' }, styles: { height: '40px', padding: '0 16px', background: '#14161d', color: '#f8fafc', border: '1px solid #323642', 'border-radius': '6px', cursor: 'pointer' } }),
  elDef({ id: 'copy-code-chip', label: 'Copy Snippet Pill', category: 'Interactive', tag: 'button', icon: 'copy', text: 'npx create-kaalon', attrs: { type: 'button' }, styles: chipStyle('#0d0e12', '#93c5fd', '#323642') }),
  elDef({ id: 'notification-bell', label: 'Notification Counter', category: 'Interactive', tag: 'button', icon: 'bell', text: 'Notifications (3)', attrs: { type: 'button' }, styles: chipStyle() }),
  elDef({ id: 'filter-pill', label: 'Filter Chip Button', category: 'Interactive', tag: 'button', icon: 'tabs', text: 'Active Filter', attrs: { type: 'button' }, styles: chipStyle('#1e3a8a', '#dbeafe', '#3b82f6') }),
  elDef({ id: 'step-pager', label: 'Step Indicator Row', category: 'Interactive', tag: 'div', icon: 'pagination', canHaveChildren: true, styles: { display: 'flex', gap: '8px', 'align-items': 'center' }, children: () => [txtNode('span', 'Step 1', '1. Account', chipStyle('#2563eb', '#fff', '#2563eb')), txtNode('span', 'Step 2', '2. Domain', chipStyle()), txtNode('span', 'Step 3', '3. Deploy', chipStyle())] }),
  elDef({ id: 'info-tooltip-btn', label: 'Hover Tooltip Trigger', category: 'Interactive', tag: 'button', icon: 'help', text: 'Hover for info', attrs: { type: 'button', 'data-kaalon-tooltip': 'Exports static HTML or full backend code.' }, styles: chipStyle() }),
  elDef({ id: 'review-rating-chip', label: 'Rating Row', category: 'Interactive', tag: 'div', icon: 'star', text: 'Rated 5 / 5', styles: chipStyle('#14161d', '#fde047', '#323642') }),
  elDef({ id: 'theme-toggle-btn', label: 'Theme Switch Button', category: 'Interactive', tag: 'button', icon: 'flash', text: 'Toggle Theme', attrs: { type: 'button' }, styles: chipStyle() }),
  elDef({ id: 'download-cta', label: 'Download Link Button', category: 'Interactive', tag: 'a', icon: 'export', text: 'Download Release v1.3.0', attrs: { href: '#download', download: 'release.zip' }, styles: { display: 'inline-flex', 'align-items': 'center', height: '42px', padding: '0 20px', background: '#2563eb', color: '#ffffff', 'border-radius': '6px', 'text-decoration': 'none', 'font-weight': '600' } }),
  elDef({ id: 'countdown-chip', label: 'Countdown Timer Chip', category: 'Interactive', tag: 'div', icon: 'changelog', text: '00:59 remaining', styles: chipStyle('#14161d', '#93c5fd', '#323642') }),
  elDef({ id: 'status-banner-strip', label: 'Inline Status Strip', category: 'Interactive', tag: 'div', icon: 'alert', text: 'All endpoints operational across 3 regions.', styles: darkBox({ padding: '10px 14px', 'font-size': '13px', color: '#86efac', 'border-color': '#14532d' }) }),

  // Data & Charts (12)
  elDef({ id: 'kpi-card', label: 'KPI Metric Card', category: 'Data & Charts', tag: 'div', icon: 'metric', canHaveChildren: true, styles: darkBox({ 'min-width': '180px', display: 'flex', 'flex-direction': 'column', gap: '4px' }), children: () => [txtNode('span', 'Label', 'Monthly Requests', { 'font-size': '12px', color: '#94a3b8' }), txtNode('strong', 'Value', '128,400', { 'font-size': '26px', 'font-variant-numeric': 'tabular-nums' })] }),
  elDef({ id: 'bar-chart-row', label: 'Horizontal Progress Bar', category: 'Data & Charts', tag: 'div', icon: 'chart', canHaveChildren: true, styles: darkBox({ width: '100%', display: 'flex', 'flex-direction': 'column', gap: '6px' }), children: () => [txtNode('span', 'Label', 'Storage Quota (64%)', { 'font-size': '12px', color: '#cbd5e1' }), { id: createNodeId('barwrap'), tag: 'div', label: 'Track', attrs: {}, styles: { desktop: { height: '8px', background: '#1e293b', 'border-radius': '999px', overflow: 'hidden' } }, children: [{ id: createNodeId('fill'), tag: 'div', label: 'Fill', attrs: {}, styles: { desktop: { width: '64%', height: '100%', background: '#3b82f6' } }, children: [] }] }] }),
  elDef({ id: 'key-value-row', label: 'Key Value Metadata', category: 'Data & Charts', tag: 'div', icon: 'list', canHaveChildren: true, styles: { display: 'flex', 'justify-content': 'space-between', padding: '10px 14px', border: '1px solid #21232b', 'border-radius': '6px', background: '#0d0e12', width: '100%' }, children: () => [txtNode('span', 'Key', 'Region', { color: '#94a3b8', 'font-size': '13px' }), txtNode('code', 'Value', 'ap-southeast-1', { color: '#f8fafc', 'font-family': 'monospace', 'font-size': '12px' })] }),
  elDef({ id: 'timeline-entry', label: 'Changelog Item', category: 'Data & Charts', tag: 'div', icon: 'changelog', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '6px' }), children: () => [txtNode('strong', 'Version', 'v1.3.0 Release', { 'font-size': '14px' }), txtNode('p', 'Summary', 'Added shared headers, PHP/Laravel/Ruby exports, and extended API blocks.', { margin: '0', 'font-size': '13px', color: '#94a3b8' })] }),
  elDef({ id: 'data-grid-3col', label: '3-Row Comparison List', category: 'Data & Charts', tag: 'table', icon: 'table', canHaveChildren: true, styles: darkBox({ width: '100%', 'border-collapse': 'collapse', 'font-size': '13px' }), children: () => [{ id: createNodeId('tr'), tag: 'tr', label: 'Header Row', attrs: {}, styles: { desktop: { 'border-bottom': '1px solid #21232b' } }, children: [txtNode('th', 'Col 1', 'Feature', { 'text-align': 'left', padding: '8px' }), txtNode('th', 'Col 2', 'Web', { 'text-align': 'left', padding: '8px' }), txtNode('th', 'Col 3', 'Desktop', { 'text-align': 'left', padding: '8px' })] }] }),
  elDef({ id: 'meter-gauge', label: 'HTML Meter Gauge', category: 'Data & Charts', tag: 'meter', icon: 'chart', attrs: { min: '0', max: '100', value: '72' }, styles: { width: '100%', height: '14px' } }),
  elDef({ id: 'definition-list', label: 'Spec Definition List', category: 'Data & Charts', tag: 'dl', icon: 'list', canHaveChildren: true, styles: darkBox({ margin: '0', display: 'grid', 'grid-template-columns': '140px 1fr', gap: '8px' }), children: () => [txtNode('dt', 'Term', 'Protocol', { color: '#94a3b8', 'font-size': '12px' }), txtNode('dd', 'Def', 'HTTPS / TLS 1.3', { margin: '0', color: '#f8fafc', 'font-size': '12px' })] }),
  elDef({ id: 'formula-card', label: 'Math Output Block', category: 'Data & Charts', tag: 'div', icon: 'metric', canHaveChildren: true, styles: darkBox({ 'font-family': 'monospace' }), children: () => [txtNode('div', 'Formula', 'total = principal * (1 + rate)^years', { 'font-size': '13px', color: '#93c5fd' })] }),
  elDef({ id: 'csv-export-btn', label: 'CSV Export Action', category: 'Data & Charts', tag: 'button', icon: 'export', text: 'Export Table CSV', attrs: { type: 'button' }, styles: chipStyle('#0d0e12', '#86efac', '#14532d') }),
  elDef({ id: 'audit-log-row', label: 'Audit Event Entry', category: 'Data & Charts', tag: 'div', icon: 'shield', canHaveChildren: true, styles: darkBox({ display: 'flex', 'justify-content': 'space-between', 'font-size': '12px', 'font-family': 'monospace' }), children: () => [txtNode('span', 'Action', 'POST /api/publish', { color: '#93c5fd' }), txtNode('span', 'Time', '200 OK', { color: '#86efac' })] }),
  elDef({ id: 'quota-pill', label: 'Usage Counter Pill', category: 'Data & Charts', tag: 'span', icon: 'metric', text: '4 / 10 pages used', styles: chipStyle() }),
  elDef({ id: 'latency-readout', label: 'Latency Readout Chip', category: 'Data & Charts', tag: 'span', icon: 'flash', text: '24 ms', styles: chipStyle('#0d0e12', '#86efac', '#14532d') }),

  // API & Database (16 pre-bound widgets!)
  apiWidget('rest-feed-card', 'REST GET Feed Widget', 'endpoint', 'Live REST Data', 'Fetching /api/status...', { source: 'rest', method: 'GET', endpoint: 'https://jsonplaceholder.typicode.com/todos/1', responsePath: 'title', bindTarget: 'text', trigger: 'load', fallbackText: 'Connect live endpoint URL' }),
  apiWidget('rest-post-form', 'REST POST Trigger Card', 'endpoint', 'POST Endpoint Action', 'Ready to send payload', { source: 'rest', method: 'POST', endpoint: '/api/submit', trigger: 'click', bindTarget: 'text', bodyTemplate: '{"source":"kaalon"}' }, 'Send POST Request'),
  apiWidget('graphql-viewer', 'GraphQL Query Viewer', 'code', 'GraphQL Endpoint', '{ viewer { id email } }', { source: 'graphql', method: 'POST', endpoint: '/graphql', bodyTemplate: '{"query":"{ __typename }"}', trigger: 'load', bindTarget: 'text', fallbackText: 'Configure /graphql URL' }),
  apiWidget('supabase-table-widget', 'Supabase Table Feed', 'server', 'Supabase Select', 'Awaiting Supabase REST query', { source: 'supabase', method: 'GET', endpoint: 'https://YOUR_PROJECT.supabase.co/rest/v1/items?select=*', trigger: 'load', bindTarget: 'list', fallbackText: 'Set Supabase URL & apikey header' }),
  apiWidget('supabase-auth-box', 'Supabase Auth Endpoint', 'shield', 'Supabase GoTrue Auth', 'Sign in endpoint bound', { source: 'supabase', method: 'POST', endpoint: 'https://YOUR_PROJECT.supabase.co/auth/v1/token?grant_type=password', trigger: 'click', bindTarget: 'text' }, 'Authenticate'),
  apiWidget('firebase-live-tile', 'Firebase Firestore Doc', 'cloud-upload', 'Cloud Firestore Document', 'Awaiting document JSON', { source: 'firebase', method: 'GET', endpoint: 'https://firestore.googleapis.com/v1/projects/PROJECT/databases/(default)/documents/posts/welcome', trigger: 'load', bindTarget: 'text', fallbackText: 'Set Firebase project & doc path' }),
  apiWidget('firebase-counter', 'Firebase RTDB Reader', 'metric', 'Realtime DB Counter', '0', { source: 'firebase', method: 'GET', endpoint: 'https://YOUR_DB.firebaseio.com/metrics/visits.json', trigger: 'interval', intervalMs: 10000, bindTarget: 'text' }),
  apiWidget('ws-live-ticker', 'WebSocket Live Stream', 'globe', 'WebSocket Channel', 'Connecting wss://...', { source: 'websocket', endpoint: 'wss://echo.websocket.events', trigger: 'load', bindTarget: 'text', fallbackText: 'Disconnected' }),
  apiWidget('webhook-trigger-btn', 'Webhook Dispatch Card', 'flash', 'Outbound Webhook', 'Idle webhook target', { source: 'rest', method: 'POST', endpoint: '/api/webhook', trigger: 'click', bodyTemplate: '{"event":"trigger"}', bindTarget: 'text' }, 'Dispatch Webhook'),
  apiWidget('php-form-card', 'PHP Handler Connector', 'server', 'PHP 8 Script Endpoint', 'Bound to /api/handler.php', { source: 'php', method: 'POST', endpoint: '/api/handler.php', trigger: 'click', bindTarget: 'text', fallbackText: 'Run PHP dev server to test' }, 'Call PHP Script'),
  apiWidget('laravel-csrf-form', 'Laravel Route Connector', 'code', 'Laravel API / Controller', 'Bound to /api/action', { source: 'laravel', method: 'POST', endpoint: '/api/action', trigger: 'click', bindTarget: 'text' }, 'Call Laravel Route'),
  apiWidget('ruby-rails-card', 'Ruby on Rails Connector', 'terminal', 'Rails JSON Endpoint', 'Bound to /api/records.json', { source: 'ruby', method: 'GET', endpoint: '/api/records.json', trigger: 'load', bindTarget: 'list' }),
  apiWidget('sqlite-query-card', 'Local SQLite Connector', 'server', 'SQLite Query (Desktop)', 'SELECT * FROM items LIMIT 10', { source: 'local-db', method: 'GET', endpoint: '/api/local-sqlite/items', trigger: 'load', bindTarget: 'list', desktopOnly: true, fallbackText: 'Available in Kaalon Desktop runtime' }),
  apiWidget('postgres-conn-card', 'Postgres Pool Status', 'server', 'Postgres Pool Endpoint', 'Checking pool health...', { source: 'local-db', method: 'GET', endpoint: '/api/db/health', trigger: 'load', bindTarget: 'text', desktopOnly: true }),
  elDef({ id: 'api-latency-chip', label: 'API Health Badge', category: 'API & Database', tag: 'span', icon: 'globe', text: 'API: Checking', styles: chipStyle(), binding: { source: 'rest', method: 'GET', endpoint: '/api/health', responsePath: 'status', trigger: 'load', bindTarget: 'text', fallbackText: 'API: Offline' } }),
  elDef({ id: 'env-status-row', label: 'Env Variable Reference', category: 'API & Database', tag: 'div', icon: 'key', text: 'process.env.DATABASE_URL', styles: darkBox({ 'font-family': 'monospace', 'font-size': '12px', color: '#cbd5e1' }) }),

  // Commerce (10)
  elDef({ id: 'product-badge', label: 'Stock Availability Pill', category: 'Commerce', tag: 'span', icon: 'cart', text: 'In Stock', styles: chipStyle('#052e16', '#86efac', '#166534') }),
  elDef({ id: 'add-cart-btn', label: 'Add to Cart Button', category: 'Commerce', tag: 'button', icon: 'cart', text: 'Add to Cart', attrs: { type: 'button', 'data-kaalon-btn-variant': 'solid' }, styles: { height: '42px', padding: '0 20px', background: '#059669', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'discount-pill', label: 'Promo Code Tag', category: 'Commerce', tag: 'span', icon: 'badge', text: 'CODE: LAUNCH20', styles: chipStyle('#14161d', '#fde047', '#ca8a04') }),
  elDef({ id: 'qty-selector', label: 'Quantity Input', category: 'Commerce', tag: 'input', icon: 'cart', isVoid: true, attrs: { type: 'number', min: '1', max: '99', value: '1', name: 'qty' }, styles: inputBox({ width: '88px', 'text-align': 'center' }) }),
  elDef({ id: 'order-line-item', label: 'Order Line Summary', category: 'Commerce', tag: 'div', icon: 'cart', canHaveChildren: true, styles: { display: 'flex', 'justify-content': 'space-between', padding: '10px 0', 'border-bottom': '1px solid #21232b', width: '100%' }, children: () => [txtNode('span', 'Item Name', 'Studio License', { 'font-size': '14px' }), txtNode('strong', 'Item Price', '$49.00', { 'font-size': '14px' })] }),
  elDef({ id: 'currency-chip', label: 'Currency Switcher', category: 'Commerce', tag: 'select', icon: 'cart', canHaveChildren: true, styles: inputBox({ width: '110px' }), children: () => [txtNode('option', 'USD', 'USD ($)', {}), txtNode('option', 'EUR', 'EUR', {}), txtNode('option', 'PHP', 'PHP', {})] }),
  elDef({ id: 'guarantee-note', label: 'Refund Policy Note', category: 'Commerce', tag: 'div', icon: 'shield', text: '14-day refund window on digital licenses.', styles: darkBox({ 'font-size': '12px', color: '#cbd5e1' }) }),
  elDef({ id: 'checkout-btn', label: 'Proceed to Checkout', category: 'Commerce', tag: 'button', icon: 'cart', text: 'Proceed to Checkout', attrs: { type: 'button' }, styles: { width: '100%', height: '44px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'plan-tier-pill', label: 'Tier Badge', category: 'Commerce', tag: 'span', icon: 'star', text: 'PRO PLAN', styles: chipStyle('#1e3a8a', '#bfdbfe', '#2563eb') }),
  elDef({ id: 'donation-amount-btn', label: 'Preset Amount Chip', category: 'Commerce', tag: 'button', icon: 'cart', text: '$25', attrs: { type: 'button' }, styles: chipStyle() }),

  // Auth & Security (8)
  elDef({ id: 'session-user-chip', label: 'Signed-in User Chip', category: 'Auth & Security', tag: 'div', icon: 'avatar', text: 'member@company.com', styles: chipStyle() }),
  elDef({ id: 'signout-btn', label: 'Sign Out Button', category: 'Auth & Security', tag: 'button', icon: 'unlock', text: 'Sign Out', attrs: { type: 'button', 'data-kaalon-btn-variant': 'outline' }, styles: { height: '36px', padding: '0 14px', background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', 'border-radius': '6px', cursor: 'pointer' } }),
  elDef({ id: 'role-badge', label: 'Access Role Pill', category: 'Auth & Security', tag: 'span', icon: 'shield', text: 'ROLE: ADMIN', styles: chipStyle('#31102f', '#f9a8d4', '#be185d') }),
  elDef({ id: 'api-key-mask', label: 'Masked API Key Row', category: 'Auth & Security', tag: 'div', icon: 'key', text: 'sk_live_••••••••••••••••842a', styles: darkBox({ 'font-family': 'monospace', 'font-size': '12px' }) }),
  elDef({ id: 'twofa-notice', label: 'Two-Factor Status Box', category: 'Auth & Security', tag: 'div', icon: 'shield', text: 'Authenticator app 2FA is active on this account.', styles: darkBox({ 'font-size': '13px', color: '#86efac', 'border-color': '#14532d' }) }),
  elDef({ id: 'csrf-meta-note', label: 'CSRF Protection Chip', category: 'Auth & Security', tag: 'span', icon: 'lock', text: 'CSRF Token Guard Active', styles: chipStyle() }),
  elDef({ id: 'sso-google-btn', label: 'Continue with OAuth SSO', category: 'Auth & Security', tag: 'button', icon: 'globe', text: 'Continue with OAuth SSO', attrs: { type: 'button' }, styles: { width: '100%', height: '42px', background: '#ffffff', color: '#0f172a', border: '1px solid #cbd5e1', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
  elDef({ id: 'sso-github-btn', label: 'Continue with GitHub', category: 'Auth & Security', tag: 'button', icon: 'code', text: 'Continue with GitHub', attrs: { type: 'button' }, styles: { width: '100%', height: '42px', background: '#111827', color: '#ffffff', border: '1px solid #374151', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),

  // Social & Content (8)
  elDef({ id: 'author-byline', label: 'Author Byline Row', category: 'Social & Content', tag: 'div', icon: 'team', canHaveChildren: true, styles: { display: 'flex', 'align-items': 'center', gap: '10px' }, children: () => [txtNode('strong', 'Author Name', 'Elena Navarro', { 'font-size': '13px' }), txtNode('span', 'Role', 'Systems Lead', { 'font-size': '12px', color: '#94a3b8' })] }),
  elDef({ id: 'post-card-compact', label: 'Compact Feed Post', category: 'Social & Content', tag: 'article', icon: 'message', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '6px' }), children: () => [txtNode('strong', 'Handle', '@kaalon_dev', { 'font-size': '13px' }), txtNode('p', 'Body', 'Shipped multi-page shared header sync cleanly.', { margin: '0', 'font-size': '13px', color: '#cbd5e1' })] }),
  elDef({ id: 'like-counter-btn', label: 'Like Counter Button', category: 'Social & Content', tag: 'button', icon: 'star', text: 'Upvote (12)', attrs: { type: 'button' }, styles: chipStyle() }),
  elDef({ id: 'tag-list-row', label: 'Topic Tag Group', category: 'Social & Content', tag: 'div', icon: 'badge', canHaveChildren: true, styles: { display: 'flex', gap: '6px', 'flex-wrap': 'wrap' }, children: () => [txtNode('span', 'Tag 1', '#html5', chipStyle()), txtNode('span', 'Tag 2', '#laravel', chipStyle()), txtNode('span', 'Tag 3', '#ruby', chipStyle())] }),
  elDef({ id: 'testimonial-card', label: 'Quote Review Card', category: 'Social & Content', tag: 'blockquote', icon: 'quote', text: '"Clean HTML output without fighting proprietary lock-in." — Studio Team', styles: darkBox({ margin: '0', 'font-size': '14px', 'line-height': '1.5' }) }),
  elDef({ id: 'faq-details', label: 'Expandable FAQ Item', category: 'Social & Content', tag: 'details', icon: 'accordion', canHaveChildren: true, styles: darkBox({ width: '100%' }), children: () => [txtNode('summary', 'Question', 'How are sites exported?', { 'font-weight': '600', cursor: 'pointer' }), txtNode('p', 'Answer', 'Export standard HTML/CSS/JS ZIPs or PHP, Laravel, Ruby, and Node backends.', { margin: '8px 0 0', 'font-size': '13px', color: '#94a3b8' })] }),
  elDef({ id: 'read-time-pill', label: 'Reading Time Badge', category: 'Social & Content', tag: 'span', icon: 'book', text: '4 min read', styles: chipStyle() }),
  elDef({ id: 'avatar-initial', label: 'Initials Avatar Badge', category: 'Social & Content', tag: 'div', icon: 'avatar', text: 'KN', styles: { width: '36px', height: '36px', 'border-radius': '999px', background: '#2563eb', color: '#ffffff', display: 'inline-flex', 'align-items': 'center', 'justify-content': 'center', 'font-weight': '700', 'font-size': '13px' } }),

  // Media (6)
  elDef({ id: 'poster-frame', label: 'Hero Media Frame', category: 'Media', tag: 'figure', icon: 'figure', canHaveChildren: true, styles: darkBox({ margin: '0', display: 'flex', 'flex-direction': 'column', gap: '8px' }), children: () => [txtNode('div', 'Media Slot', 'Drop image or video inside', { padding: '36px', 'text-align': 'center', background: '#14161d', 'border-radius': '6px', color: '#94a3b8' }), txtNode('figcaption', 'Caption', 'Annotated UI capture', { 'font-size': '12px', color: '#94a3b8' })] }),
  elDef({ id: 'brand-svg-mark', label: 'Inline SVG Container', category: 'Media', tag: 'div', icon: 'svg-box', canHaveChildren: true, styles: darkBox({ width: '72px', height: '72px', display: 'flex', 'align-items': 'center', 'justify-content': 'center' }), children: () => [txtNode('span', 'SVG Note', 'SVG', { 'font-family': 'monospace', 'font-size': '12px' })] }),
  elDef({ id: 'gallery-strip', label: '3-Photo Media Strip', category: 'Media', tag: 'div', icon: 'image', canHaveChildren: true, styles: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', gap: '10px', width: '100%' }, children: () => [txtNode('div', 'Slot 1', 'Photo 1', darkBox({ 'min-height': '120px' })), txtNode('div', 'Slot 2', 'Photo 2', darkBox({ 'min-height': '120px' })), txtNode('div', 'Slot 3', 'Photo 3', darkBox({ 'min-height': '120px' }))] }),
  elDef({ id: 'audio-podcast-bar', label: 'Audio Track Card', category: 'Media', tag: 'div', icon: 'audio', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '8px', width: '100%' }), children: () => [txtNode('strong', 'Episode', 'Episode 04: Deployment Architecture', { 'font-size': '13px' }), { id: createNodeId('aud'), tag: 'audio', label: 'Audio', attrs: { controls: 'true' }, styles: { desktop: { width: '100%' } }, children: [] }] }),
  elDef({ id: 'map-embed-frame', label: 'Map Embed Container', category: 'Media', tag: 'iframe', icon: 'iframe', attrs: { title: 'Map preview', loading: 'lazy' }, styles: { width: '100%', height: '240px', border: '1px solid #21232b', 'border-radius': '8px', background: '#0d0e12' } }),
  elDef({ id: 'logo-row-strip', label: 'Partner Logo Row', category: 'Media', tag: 'div', icon: 'grid-4', canHaveChildren: true, styles: { display: 'flex', 'flex-wrap': 'wrap', gap: '18px', 'align-items': 'center', padding: '12px 0' }, children: () => [txtNode('span', 'Partner 1', 'NORTHSTAR', { 'font-weight': '700', color: '#94a3b8' }), txtNode('span', 'Partner 2', 'KEYSTONE', { 'font-weight': '700', color: '#94a3b8' }), txtNode('span', 'Partner 3', 'ATLAS OPS', { 'font-weight': '700', color: '#94a3b8' })] }),

  // Navigation (8)
  elDef({ id: 'sidebar-nav-link', label: 'Sidebar Nav Link', category: 'Navigation', tag: 'a', icon: 'link', text: 'Overview', attrs: { href: 'index.html' }, styles: { display: 'flex', 'align-items': 'center', padding: '8px 12px', 'border-radius': '6px', color: '#e2e8f0', background: '#14161d', 'text-decoration': 'none', 'font-size': '13px' } }),
  elDef({ id: 'toc-anchor-list', label: 'Table of Contents Nav', category: 'Navigation', tag: 'nav', icon: 'breadcrumbs', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '6px' }), children: () => [txtNode('a', 'Link 1', '1. Introduction', { color: '#93c5fd', 'text-decoration': 'none', 'font-size': '13px' }), txtNode('a', 'Link 2', '2. Installation', { color: '#cbd5e1', 'text-decoration': 'none', 'font-size': '13px' })] }),
  elDef({ id: 'pagination-row', label: 'Pagination Controls', category: 'Navigation', tag: 'nav', icon: 'pagination', canHaveChildren: true, styles: { display: 'flex', gap: '6px', 'align-items': 'center' }, children: () => [txtNode('a', 'Prev', 'Previous', chipStyle()), txtNode('span', 'Page', 'Page 1 of 4', { 'font-size': '12px', color: '#94a3b8', padding: '0 8px' }), txtNode('a', 'Next', 'Next', chipStyle())] }),
  elDef({ id: 'skip-to-main', label: 'Skip Navigation Link', category: 'Navigation', tag: 'a', icon: 'up', text: 'Skip to main content', attrs: { href: '#main-content' }, styles: { 'font-size': '12px', color: '#93c5fd', 'text-decoration': 'underline' } }),
  elDef({ id: 'dropdown-nav-group', label: 'Quick Menu Links', category: 'Navigation', tag: 'div', icon: 'layers', canHaveChildren: true, styles: darkBox({ display: 'flex', 'flex-direction': 'column', gap: '6px', 'min-width': '180px' }), children: () => [txtNode('a', 'Docs', 'Documentation', { color: '#f8fafc', 'text-decoration': 'none', 'font-size': '13px' }), txtNode('a', 'API', 'API Reference', { color: '#cbd5e1', 'text-decoration': 'none', 'font-size': '13px' })] }),
  elDef({ id: 'footer-col-list', label: 'Footer Link Column', category: 'Navigation', tag: 'div', icon: 'footer', canHaveChildren: true, styles: { display: 'flex', 'flex-direction': 'column', gap: '6px' }, children: () => [txtNode('strong', 'Heading', 'Product', { 'font-size': '12px', color: '#f8fafc' }), txtNode('a', 'Link 1', 'Changelog', { 'font-size': '13px', color: '#94a3b8', 'text-decoration': 'none' }), txtNode('a', 'Link 2', 'Pricing', { 'font-size': '13px', color: '#94a3b8', 'text-decoration': 'none' })] }),
  elDef({ id: 'floating-action-link', label: 'Floating Corner CTA', category: 'Navigation', tag: 'a', icon: 'flash', text: 'Quick Help', attrs: { href: '#support' }, styles: chipStyle('#2563eb', '#ffffff', '#2563eb') }),
  elDef({ id: 'anchor-link-pill', label: 'Anchor Jump Pill', category: 'Navigation', tag: 'a', icon: 'anchor-node', text: 'Jump to Pricing', attrs: { href: '#pricing' }, styles: chipStyle() }),

  // Code (6)
  elDef({ id: 'json-preview-box', label: 'Formatted JSON Block', category: 'Code', tag: 'pre', icon: 'code-snippet', text: '{\n  "status": "ok",\n  "version": "1.3.0"\n}', styles: darkBox({ margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#93c5fd', 'overflow-x': 'auto' }) }),
  elDef({ id: 'php-blade-snippet', label: 'PHP / Laravel Partial Slot', category: 'Code', tag: 'pre', icon: 'custom-code', text: "<?php include __DIR__ . '/includes/widget.php'; ?>\n{{-- Laravel: @include('partials.widget') --}}", styles: darkBox({ width: '100%', margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#93c5fd' }) }),
  elDef({ id: 'ruby-erb-slot', label: 'Ruby ERB Partial Slot', category: 'Code', tag: 'pre', icon: 'custom-code', text: "<%= render 'shared/widget' %>", styles: darkBox({ width: '100%', margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#fca5a5' }) }),
  elDef({ id: 'webhook-log-view', label: 'Webhook Payload Box', category: 'Code', tag: 'pre', icon: 'terminal', text: 'POST /api/webhook\nContent-Type: application/json', styles: darkBox({ margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#cbd5e1' }) }),
  elDef({ id: 'sql-preview-box', label: 'SQL Query Reference', category: 'Code', tag: 'pre', icon: 'server', text: 'SELECT id, email, plan\nFROM accounts\nWHERE active = 1;', styles: darkBox({ margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#fcd34d' }) }),
  elDef({ id: 'css-var-token-box', label: 'Design Token Box', category: 'Code', tag: 'pre', icon: 'pen-tool', text: ':root {\n  --accent: #2563eb;\n  --surface: #0d0e12;\n}', styles: darkBox({ margin: '0', 'font-family': 'monospace', 'font-size': '12px', color: '#c4b5fd' }) }),
];
