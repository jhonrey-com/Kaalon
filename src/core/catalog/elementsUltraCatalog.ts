import { createNodeId } from '../id';
import type { IconName } from '../../ui/icons';
import type { BlockCategory, BlockDefinition, CanvasNode, NodeBinding } from '../types';

export type UltraElArch =
  | 'motion-reveal'
  | 'motion-counter'
  | 'motion-progress'
  | 'motion-marquee'
  | 'motion-compare'
  | 'crm-deal-card'
  | 'crm-kpi-tile'
  | 'crm-activity-row'
  | 'dns-record-row'
  | 'dns-search-bar'
  | 'dns-ssl-badge'
  | 'fin-fx-box'
  | 'fin-coin-pill'
  | 'fin-cart-row'
  | 'fin-invoice-line'
  | 'mat-grid-table'
  | 'mat-rbac-row'
  | 'mat-heatmap-row'
  | 'auth-passkey-btn'
  | 'auth-secret-row'
  | 'auth-scope-chip'
  | 'media-player-mini'
  | 'code-editor-box'
  | 'api-live-box'
  | 'interactive-form'
  | 'editorial-card';

interface UltraElTuple {
  id: string;
  label: string;
  category: BlockCategory;
  icon: IconName;
  archetype: UltraElArch;
  detail: string;
  extra?: string;
}

const uNode = (
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    binding?: NodeBinding;
    children?: CanvasNode[];
    customHtml?: string;
  } = {}
): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text: opts.text,
  attrs: opts.attrs ?? {},
  styles: { desktop: opts.styles ?? {} },
  binding: opts.binding,
  ...(opts.customHtml ? { customCode: { html: opts.customHtml, css: '', js: '' } } : {}),
  children: opts.children ?? [],
});

const boxStyle = (extra: Record<string, string> = {}): Record<string, string> => ({
  padding: '14px 16px',
  background: 'var(--kaalon-surface, #0d0e12)',
  color: 'var(--kaalon-ink, #f3f4f6)',
  border: '1px solid var(--kaalon-border, #21232b)',
  'border-radius': 'var(--kaalon-radius, 8px)',
  ...extra,
});

const badgeStyle = (extra: Record<string, string> = {}): Record<string, string> => ({
  display: 'inline-flex',
  'align-items': 'center',
  padding: '4px 10px',
  background: 'var(--kaalon-surface-2, #14161d)',
  color: 'var(--kaalon-ink, #f3f4f6)',
  border: '1px solid var(--kaalon-border, #252936)',
  'border-radius': '999px',
  'font-size': '12px',
  'font-weight': '600',
  ...extra,
});

const inputStyle = (extra: Record<string, string> = {}): Record<string, string> => ({
  padding: '9px 12px',
  background: 'var(--kaalon-bg, #08080a)',
  color: 'var(--kaalon-ink, #f3f4f6)',
  border: '1px solid var(--kaalon-border, #2a2f3d)',
  'border-radius': '6px',
  'font-size': '13px',
  ...extra,
});

const btnStyle = (extra: Record<string, string> = {}): Record<string, string> => ({
  padding: '8px 14px',
  background: 'var(--kaalon-accent, #2563eb)',
  color: 'var(--kaalon-accent-ink, #ffffff)',
  border: 'none',
  'border-radius': '6px',
  'font-size': '12.5px',
  'font-weight': '600',
  cursor: 'pointer',
  ...extra,
});

const makeSparklineSvg = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 32" width="120" height="32" fill="none" aria-hidden="true"><polyline points="2,26 24,20 44,22 68,11 90,14 118,4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function buildUltraElementNode(spec: UltraElTuple): CanvasNode {
  switch (spec.archetype) {
    case 'motion-reveal':
      return uNode('div', spec.label, {
        attrs: { 'data-kaalon-scroll-anim': spec.extra || 'fade-up' },
        styles: boxStyle({ transition: 'transform 280ms ease, opacity 280ms ease', display: 'flex', 'flex-direction': 'column', gap: '6px' }),
        children: [
          uNode('span', 'Motion Trigger Tag', { text: spec.extra || 'fade-up', styles: badgeStyle() }),
          uNode('strong', 'Motion Title', { text: spec.label, styles: { 'font-size': '15px', color: 'var(--kaalon-ink, #f3f4f6)' } }),
          uNode('p', 'Motion Detail', { text: spec.detail, styles: { margin: '0', 'font-size': '13px', color: 'var(--kaalon-muted, #9ca3af)' } }),
        ],
      });
    case 'motion-counter':
      return uNode('div', spec.label, {
        attrs: { 'data-kaalon-scroll-anim': 'counter' },
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '4px', 'min-width': '160px' }),
        children: [
          uNode('span', 'Counter Label', { text: spec.label, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
          uNode('strong', 'Counter Figure', { text: spec.extra || '1,240', styles: { 'font-size': '28px', 'font-variant-numeric': 'tabular-nums', color: 'var(--kaalon-ink, #f3f4f6)' } }),
          uNode('span', 'Counter Subtext', { text: spec.detail, styles: { 'font-size': '11.5px', color: 'var(--kaalon-accent, #2563eb)' } }),
        ],
      });
    case 'motion-progress':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '8px' }),
        children: [
          uNode('div', 'Progress Header', {
            styles: { display: 'flex', 'justify-content': 'space-between', 'font-size': '12.5px' },
            children: [
              uNode('span', 'Progress Label', { text: spec.label }),
              uNode('span', 'Progress Value', { text: spec.extra || '68%', styles: { 'font-variant-numeric': 'tabular-nums' } }),
            ],
          }),
          uNode('div', 'Track', {
            styles: { width: '100%', height: '6px', background: 'var(--kaalon-surface-2, #14161d)', 'border-radius': '999px', overflow: 'hidden' },
            children: [uNode('div', 'Fill', { styles: { width: spec.extra || '68%', height: '100%', background: 'var(--kaalon-accent, #2563eb)', transition: 'width 200ms ease' } })],
          }),
        ],
      });
    case 'motion-marquee':
      return uNode('div', spec.label, {
        attrs: { 'data-kaalon-marquee': 'true' },
        styles: boxStyle({ display: 'flex', gap: '12px', 'overflow-x': 'auto', 'align-items': 'center', 'white-space': 'nowrap' }),
        children: (spec.extra || 'Systems|Security|Commerce|Domains').split('|').map((item) =>
          uNode('span', item, { text: item, styles: badgeStyle() })
        ),
      });
    case 'motion-compare':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '8px' }),
        children: [
          uNode('div', 'Compare Title', { text: spec.label, styles: { 'font-weight': '600', 'font-size': '14px' } }),
          uNode('input', spec.label, { attrs: { type: 'range', min: '0', max: '100', value: '50', 'aria-label': spec.label }, styles: { width: '100%' } }),
          uNode('span', 'Compare Info', { text: spec.detail, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
        ],
      });
    case 'crm-deal-card':
      return uNode('article', spec.label, {
        attrs: { 'data-stage': spec.extra || 'Qualified' },
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '6px' }),
        children: [
          uNode('div', 'Deal Header', {
            styles: { display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '8px' },
            children: [
              uNode('strong', 'Deal Title', { text: spec.label, styles: { 'font-size': '14px' } }),
              uNode('span', 'Stage Badge', { text: spec.extra || 'Qualified', styles: badgeStyle() }),
            ],
          }),
          uNode('p', 'Deal Detail', { text: spec.detail, styles: { margin: '0', 'font-size': '12.5px', color: 'var(--kaalon-muted, #9ca3af)' } }),
        ],
      });
    case 'crm-kpi-tile':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '12px' }),
        children: [
          uNode('div', 'KPI Text', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '4px' },
            children: [
              uNode('span', 'Metric Name', { text: spec.label, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
              uNode('strong', 'Metric Value', { text: spec.extra || '$48,200', styles: { 'font-size': '22px', 'font-variant-numeric': 'tabular-nums' } }),
            ],
          }),
          uNode('span', 'Trend Graphic', { attrs: { 'aria-hidden': 'true' }, styles: { color: 'var(--kaalon-accent, #2563eb)' }, customHtml: makeSparklineSvg() }),
        ],
      });
    case 'crm-activity-row':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '10px', padding: '10px 14px' }),
        children: [
          uNode('div', 'Activity Copy', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '2px' },
            children: [
              uNode('strong', 'Activity Title', { text: spec.label, styles: { 'font-size': '13.5px' } }),
              uNode('span', 'Activity Detail', { text: spec.detail, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
            ],
          }),
          uNode('span', 'Timestamp', { text: spec.extra || 'Just now', styles: badgeStyle() }),
        ],
      });
    case 'dns-record-row':
      return uNode('div', spec.label, {
        attrs: { 'data-domain-row': 'true' },
        styles: boxStyle({ display: 'grid', 'grid-template-columns': '64px 120px 1fr 72px', gap: '8px', 'align-items': 'center', 'font-family': 'ui-monospace, monospace', 'font-size': '12.5px' }),
        children: [
          uNode('span', 'Type', { text: spec.extra || 'CNAME', styles: badgeStyle() }),
          uNode('span', 'Host', { text: 'www' }),
          uNode('span', 'Target', { text: spec.detail, styles: { color: 'var(--kaalon-muted, #9ca3af)', overflow: 'hidden', 'text-overflow': 'ellipsis' } }),
          uNode('span', 'TTL', { text: '300s', styles: { 'text-align': 'right', 'font-variant-numeric': 'tabular-nums' } }),
        ],
      });
    case 'dns-search-bar':
      return uNode('form', spec.label, {
        styles: boxStyle({ display: 'flex', gap: '8px', padding: '8px' }),
        children: [
          uNode('input', spec.label, { attrs: { type: 'text', placeholder: spec.detail, 'aria-label': spec.label }, styles: inputStyle({ flex: '1', 'min-width': '160px' }) }),
          uNode('button', spec.extra || 'Check', { text: spec.extra || 'Check', attrs: { type: 'submit' }, styles: btnStyle() }),
        ],
      });
    case 'dns-ssl-badge':
      return uNode('span', spec.label, {
        text: `${spec.label}: ${spec.extra || 'Active'}`,
        styles: badgeStyle({ border: '1px solid var(--kaalon-accent, #2563eb)' }),
      });
    case 'fin-fx-box':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '10px', 'flex-wrap': 'wrap' }),
        children: [
          uNode('div', 'FX Details', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '2px' },
            children: [
              uNode('strong', 'FX Pair', { text: spec.label, styles: { 'font-size': '14px' } }),
              uNode('span', 'FX Sub', { text: spec.detail, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
            ],
          }),
          uNode('strong', 'FX Amount', { text: spec.extra || '$100.00 = 92.00 EUR', styles: { 'font-size': '15px', 'font-variant-numeric': 'tabular-nums', color: 'var(--kaalon-accent, #2563eb)' } }),
        ],
      });
    case 'fin-coin-pill':
      return uNode('div', spec.label, {
        styles: badgeStyle({ padding: '6px 12px', gap: '8px' }),
        children: [
          uNode('span', 'Coin Name', { text: spec.label }),
          uNode('strong', 'Coin Count', { text: spec.extra || '2,450 Credits', styles: { 'font-variant-numeric': 'tabular-nums', color: 'var(--kaalon-accent, #2563eb)' } }),
        ],
      });
    case 'fin-cart-row':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '12px' }),
        children: [
          uNode('div', 'Product Meta', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '2px' },
            children: [
              uNode('strong', 'Item', { text: spec.label, styles: { 'font-size': '14px' } }),
              uNode('span', 'SKU', { text: spec.detail, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
            ],
          }),
          uNode('div', 'Price Action', {
            styles: { display: 'flex', 'align-items': 'center', gap: '10px' },
            children: [
              uNode('strong', 'Price', { text: spec.extra || '$49.00', styles: { 'font-variant-numeric': 'tabular-nums' } }),
              uNode('button', 'Add Item', { text: 'Add', attrs: { type: 'button' }, styles: btnStyle() }),
            ],
          }),
        ],
      });
    case 'fin-invoice-line':
      return uNode('div', spec.label, {
        styles: { display: 'flex', 'justify-content': 'space-between', padding: '10px 4px', 'border-bottom': '1px solid var(--kaalon-border, #21232b)', color: 'var(--kaalon-ink, #f3f4f6)', 'font-size': '13.5px' },
        children: [
          uNode('span', 'Description', { text: spec.label }),
          uNode('strong', 'Amount', { text: spec.extra || '$240.00', styles: { 'font-variant-numeric': 'tabular-nums' } }),
        ],
      });
    case 'mat-grid-table':
      return uNode('table', spec.label, {
        styles: { width: '100%', 'border-collapse': 'collapse', background: 'var(--kaalon-surface, #0d0e12)', color: 'var(--kaalon-ink, #f3f4f6)', border: '1px solid var(--kaalon-border, #21232b)', 'font-size': '13px' },
        children: [
          uNode('thead', 'Matrix Head', {
            children: [
              uNode('tr', 'Head Row', {
                children: ['Feature', 'Starter', 'Scale'].map((h) =>
                  uNode('th', h, { text: h, styles: { padding: '10px 12px', 'text-align': 'left', 'border-bottom': '1px solid var(--kaalon-border, #21232b)' } })
                ),
              }),
            ],
          }),
          uNode('tbody', 'Matrix Body', {
            children: [
              uNode('tr', 'Row 1', {
                children: [spec.label, spec.extra || 'Included', 'Unlimited'].map((c) =>
                  uNode('td', c, { text: c, styles: { padding: '9px 12px', 'border-bottom': '1px solid var(--kaalon-border, #21232b)' } })
                ),
              }),
            ],
          }),
        ],
      });
    case 'mat-rbac-row':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '12px' }),
        children: [
          uNode('span', 'Permission Label', { text: spec.label, styles: { 'font-size': '13.5px', 'font-weight': '600' } }),
          uNode('div', 'Role Flags', {
            styles: { display: 'flex', gap: '8px' },
            children: ['Read', 'Write', 'Admin'].map((r) =>
              uNode('button', r, { text: r, attrs: { type: 'button' }, styles: badgeStyle({ cursor: 'pointer' }) })
            ),
          }),
        ],
      });
    case 'mat-heatmap-row':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '8px' }),
        children: [
          uNode('span', 'Cohort', { text: spec.label, styles: { 'font-size': '13px' } }),
          uNode('div', 'Cells', {
            styles: { display: 'flex', gap: '4px' },
            children: ['100%', '78%', '64%', '59%'].map((pct) =>
              uNode('span', pct, { text: pct, styles: badgeStyle({ 'font-variant-numeric': 'tabular-nums' }) })
            ),
          }),
        ],
      });
    case 'auth-passkey-btn':
      return uNode('button', spec.label, {
        text: spec.label,
        attrs: { type: 'button' },
        styles: btnStyle({ width: '100%', height: '42px', background: 'var(--kaalon-surface-2, #14161d)', color: 'var(--kaalon-ink, #f3f4f6)', border: '1px solid var(--kaalon-border, #323642)' }),
      });
    case 'auth-secret-row':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'justify-content': 'space-between', 'align-items': 'center', gap: '10px', 'font-family': 'ui-monospace, monospace', 'font-size': '12.5px' }),
        children: [
          uNode('span', 'Key Label', { text: spec.label }),
          uNode('span', 'Masked Value', { text: spec.extra || 'kl_tok_••••••••••••481f', styles: { color: 'var(--kaalon-muted, #9ca3af)' } }),
        ],
      });
    case 'auth-scope-chip':
      return uNode('span', spec.label, {
        text: `${spec.label} (${spec.extra || 'Verified'})`,
        styles: badgeStyle(),
      });
    case 'media-player-mini':
      return uNode('div', spec.label, {
        styles: boxStyle({ display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '12px' }),
        children: [
          uNode('button', 'Play Media', { text: 'Play', attrs: { type: 'button' }, styles: btnStyle() }),
          uNode('div', 'Track Info', {
            styles: { flex: '1', display: 'flex', 'flex-direction': 'column', gap: '2px' },
            children: [
              uNode('strong', 'Track Title', { text: spec.label, styles: { 'font-size': '13.5px' } }),
              uNode('span', 'Track Meta', { text: spec.detail, styles: { 'font-size': '12px', color: 'var(--kaalon-muted, #9ca3af)' } }),
            ],
          }),
          uNode('span', 'Duration', { text: spec.extra || '04:18', styles: badgeStyle({ 'font-variant-numeric': 'tabular-nums' }) }),
        ],
      });
    case 'code-editor-box':
      return uNode('pre', spec.label, {
        styles: boxStyle({ margin: '0', 'font-family': 'ui-monospace, monospace', 'font-size': '12.5px', 'overflow-x': 'auto', 'line-height': '1.55' }),
        children: [uNode('code', 'Code Body', { text: spec.detail })],
      });
    case 'api-live-box':
      return uNode('div', spec.label, {
        binding: {
          source: 'rest',
          method: 'GET',
          endpoint: spec.extra || '/api/data',
          trigger: 'load',
          bindTarget: 'text',
          fallbackText: spec.detail,
        },
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '4px' }),
        children: [
          uNode('strong', 'Endpoint Label', { text: spec.label, styles: { 'font-size': '13.5px' } }),
          uNode('span', 'Endpoint Output', { text: spec.detail, styles: { 'font-size': '12.5px', color: 'var(--kaalon-muted, #9ca3af)' } }),
        ],
      });
    case 'interactive-form':
      return uNode('form', spec.label, {
        styles: boxStyle({ display: 'flex', gap: '8px', 'flex-wrap': 'wrap', 'align-items': 'center' }),
        children: [
          uNode('input', spec.label, { attrs: { type: 'text', placeholder: spec.detail, 'aria-label': spec.label }, styles: inputStyle({ flex: '1', 'min-width': '160px' }) }),
          uNode('button', spec.extra || 'Submit', { text: spec.extra || 'Submit', attrs: { type: 'submit' }, styles: btnStyle() }),
        ],
      });
    case 'editorial-card':
    default:
      return uNode('article', spec.label, {
        styles: boxStyle({ display: 'flex', 'flex-direction': 'column', gap: '6px' }),
        children: [
          uNode('span', 'Category', { text: spec.extra || spec.category, styles: badgeStyle() }),
          uNode('strong', 'Headline', { text: spec.label, styles: { 'font-size': '15px', color: 'var(--kaalon-ink, #f3f4f6)' } }),
          uNode('p', 'Summary', { text: spec.detail, styles: { margin: '0', 'font-size': '13px', color: 'var(--kaalon-muted, #9ca3af)', 'line-height': '1.5' } }),
        ],
      });
  }
}

interface ElDomainSpec {
  prefix: string;
  category: BlockCategory;
  icon: IconName;
  archetype: UltraElArch;
  items: [string, string, string, string?][];
}

const ULTRA_GROUPS: ElDomainSpec[] = [
  {
    prefix: 'u-mot-r',
    category: 'Motion & Scroll',
    icon: 'flash',
    archetype: 'motion-reveal',
    items: [
      ['fade-up', 'Scroll Fade-Up Reveal', 'Reveals card upward on viewport entry.', 'fade-up'],
      ['fade-down', 'Scroll Fade-Down Reveal', 'Slides header gently down into view.', 'fade-down'],
      ['slide-left', 'Scroll Slide-Left Item', 'Moves feature card cleanly from right margin.', 'slide-left'],
      ['slide-right', 'Scroll Slide-Right Item', 'Moves visual card cleanly from left margin.', 'slide-right'],
      ['zoom-in', 'Scroll Scale Reveal', 'Scales focal frame cleanly from 0.96 to 1.0.', 'zoom-in'],
      ['stagger-tile', 'Staggered Grid Tile', 'Applies incremental reveal delay across sibling tiles.', 'stagger'],
      ['parallax-frame', 'Parallax Media Container', 'Translates inner photo at 0.25x scroll rate.', 'parallax'],
      ['sticky-card', 'Sticky Pinned Narrative Card', 'Locks explanation panel alongside scrolling visuals.', 'sticky'],
      ['tilt-surface', '3D Pointer Tilt Card', 'Tilts lightly under pointer while honoring reduced motion.', 'tilt'],
      ['hover-border-glow', 'Hairline Rim Lift Card', 'Sharpens border contrast cleanly on hover focus.', 'rim-lift'],
      ['clip-curtain', 'Horizontal Curtain Reveal', 'Reveals media box from edge via clean clip transition.', 'curtain'],
      ['dock-floating', 'Floating Bottom Action Dock', 'Pins primary navigation pill centered above fold.', 'floating-dock'],
      ['accordion-spring', 'Collapsible Smooth Drawer', 'Expands height cleanly without layout jump.', 'accordion'],
      ['modal-scale-box', 'Scale-In Overlay Box', 'Animated dialog surface bound to KaalonChrome.', 'scale-modal'],
      ['skeleton-card', 'Loading Shimmer Card', 'Placeholder box ready to swap upon API resolve.', 'skeleton'],
      ['tooltip-popover', 'Hover Reference Popover', 'Crisp anchored metadata box on focus or hover.', 'popover'],
      ['hero-kinetic', 'Kinetic Display Wrapper', 'Staggered line container for crisp hero typography.', 'kinetic'],
      ['split-pane-reveal', 'Split Column Entrance', 'Alternating left-right scroll reveal pair.', 'split'],
      ['carousel-slide', 'Scroll-Snap Gallery Slide', 'Full-bleed horizontal snap-align container.', 'snap-slide'],
      ['view-transition-card', 'Page Transition Link Card', 'Cross-fades multi-page transitions cleanly.', 'view-transition'],
    ],
  },
  {
    prefix: 'u-mot-c',
    category: 'Motion & Scroll',
    icon: 'metric',
    archetype: 'motion-counter',
    items: [
      ['cnt-uptime', 'Animated Uptime Counter', 'Rolls up on viewport intersection.', '99.98%'],
      ['cnt-latency', 'Animated Edge Latency', 'Global average p95 response.', '18 ms'],
      ['cnt-users', 'Animated Member Counter', 'Active workspace seats.', '14,820'],
      ['cnt-orders', 'Animated Orders Counter', 'Fulfilled shipments this quarter.', '3,940'],
      ['cnt-domains', 'Registered Domains Ticker', 'Managed DNS zones online.', '8,410'],
      ['cnt-chapters', 'Published Chapters Count', 'Serialized fiction installments.', '620'],
      ['cnt-threads', 'Resolved Forum Threads', 'Community Q&A threads solved.', '1,530'],
      ['cnt-coins', 'Distributed Reward Coins', 'Issued platform credits.', '95,000'],
      ['cnt-commits', 'Deployments This Week', 'Zero-downtime releases shipped.', '142'],
      ['cnt-score', 'Accessibility Audit Score', 'Automated WCAG verification pass.', '100 / 100'],
      ['cnt-conversion', 'Checkout Completion Rate', 'Clean single-page conversion.', '4.8%'],
      ['cnt-retention', 'Cohort 90-Day Retention', 'Returning subscriber retention.', '81%'],
      ['cnt-queries', 'Queries Per Second', 'Edge cache read throughput.', '42,000'],
      ['cnt-storage', 'Asset Bundle Size', 'Gzipped output weight.', '18.4 KB'],
      ['cnt-sla', 'Incident Resolution Mean', 'Median MTTR across incidents.', '11 min'],
    ],
  },
  {
    prefix: 'u-mot-p',
    category: 'Motion & Scroll',
    icon: 'layers',
    archetype: 'motion-progress',
    items: [
      ['prog-scroll', 'Top Scroll Reading Gauge', 'Tracks document scroll depth cleanly.', '64%'],
      ['prog-checkout', 'Checkout Step Progress', 'Tracks Shipping -> Payment -> Confirm.', '66%'],
      ['prog-course', 'Course Completion Meter', 'Tracks completed Academy modules.', '75%'],
      ['prog-chapter', 'Book Chapter Progress', 'Tracks reading position across chapters.', '42%'],
      ['prog-quota', 'Storage Quota Utilization', 'Displays used vs allocated gigabytes.', '58%'],
      ['prog-goal', 'Fundraising Goal Track', 'Live pledge total progress strip.', '82%'],
      ['prog-upload', 'Media Upload Meter', 'Shows multipart transfer completion.', '91%'],
      ['prog-sla', 'SLA Budget Remaining', 'Error budget remaining this month.', '97%'],
      ['prog-onboarding', 'Workspace Setup Progress', 'Tracks completed onboarding checks.', '80%'],
      ['prog-streak', 'Weekly Writing Target', 'Daily word-count goal indicator.', '88%'],
      ['prog-sync', 'Offline Outbox Sync Bar', 'Shows queued records synced cleanly.', '100%'],
      ['prog-ssl', 'TLS Renewal Window Bar', 'Time remaining until auto-renew.', '72%'],
    ],
  },
  {
    prefix: 'u-mot-m',
    category: 'Motion & Scroll',
    icon: 'globe',
    archetype: 'motion-marquee',
    items: [
      ['marq-stack', 'Tech Architecture Marquee', 'Scrolling stack chips with pause control.', 'HTML5|TypeScript|SQLite|Workers|AES-256'],
      ['marq-metrics', 'Live Telemetry Ticker', 'Compact continuous readout strip.', 'Edge: 18ms|Uptime: 99.99%|TLS 1.3|CSP Strict'],
      ['marq-topics', 'Editorial Topics Strip', 'Horizontal scrollable discovery tags.', 'Systems|Architecture|Design|Climate|Fiction|Security'],
      ['marq-currencies', 'FX Currencies Strip', 'Scrolling ISO currency badges.', 'USD|EUR|GBP|JPY|PHP|SGD|CAD'],
      ['marq-tlds', 'Registrar TLD Rates Strip', 'Horizontal TLD pricing ticker.', '.com $10.99|.dev $12.00|.io $34.00|.org $11.50'],
      ['marq-releases', 'Release Changelog Marquee', 'Horizontal feature tag strip.', 'v2.5 Palettes|UI Chrome|Smart Audits|Zero-Slop'],
      ['marq-security', 'Compliance Standards Track', 'Scrolling security standard pills.', 'CSP|HSTS|PBKDF2|AES-GCM|CSRF|Turnstile'],
      ['marq-integrations', 'Connector Protocols Track', 'Protocol compatibility pills.', 'REST|GraphQL|WebSocket|SSE|SQL|LocalDB'],
    ],
  },
  {
    prefix: 'u-mot-cmp',
    category: 'Motion & Scroll',
    icon: 'slider',
    archetype: 'motion-compare',
    items: [
      ['cmp-before-after', 'Before/After Visual Slider', 'Scrubs cleanly between two UI states.', 'Drag handle to inspect contrast and spacing.'],
      ['cmp-scroll-speed', 'Parallax Speed Scrubber', 'Adjusts preview parallax offset factor.', 'Configure smooth scroll multiplier cleanly.'],
      ['cmp-blur-intensity', 'Glass Blur Intensity Range', 'Tunes backdrop blur pixels dynamically.', '0px to 24px smoked glass blur adjustment.'],
      ['cmp-font-scale', 'Typography Measure Slider', 'Live body font size adjustment control.', 'Ranges from 14px compact to 22px editorial.'],
      ['cmp-radius-scale', 'Corner Radius Scale Range', 'Tunes surface corner rounding cleanly.', '0px crisp architectural to 24px pill radius.'],
    ],
  },
  {
    prefix: 'u-crm-d',
    category: 'CRM & Pipelines',
    icon: 'team',
    archetype: 'crm-deal-card',
    items: [
      ['deal-inbound', 'Inbound Enterprise Deal', 'Acme Manufacturing | $42,000 ARR | Owner: Maya', 'Discovery'],
      ['deal-qualified', 'Qualified Opportunity Card', 'Northstar Health | $28,500 ARR | Due Dec 18', 'Qualified'],
      ['deal-proposal', 'Proposal Review Deal Card', 'Harbor Logistics | $64,000 ARR | 70% Win Prob', 'Proposal'],
      ['deal-negotiation', 'Contract Redline Deal Card', 'Pacific Retail Group | $95,000 ARR | Legal Review', 'Negotiation'],
      ['deal-closed-won', 'Closed Won Deal Card', 'Atlas Robotics | $52,000 ARR | Signed Nov 29', 'Closed Won'],
      ['deal-renewal', 'Annual Renewal Card', 'Vertex Labs | $18,000 ARR | Auto-Renew Pending', 'Renewal'],
      ['lead-hot', 'High-Intent Lead Card', 'Scored 92/100 via pricing calculator submit.', 'Hot Lead'],
      ['lead-trial', 'Active Trial Account Card', 'Team workspace day 9/14 | 6 active editors.', 'Trialing'],
      ['lead-partner', 'Partner Referral Lead', 'Channel partner sourced | Priority SLA 2h.', 'Partner'],
      ['ticket-p1', 'Priority P1 Support Card', 'Webhook signature verification inquiry | 18m SLA.', 'P1 Urgent'],
      ['ticket-billing', 'Billing Adjustment Ticket', 'Annual invoice tax ID update request.', 'Billing'],
      ['ticket-feature', 'Customer Feature Request', 'Requested custom SSO group role mapping.', 'Backlog'],
      ['acct-vip', 'Strategic Account Card', '3,200 seats | Quarterly Executive Review Set', 'VIP Account'],
      ['acct-risk', 'At-Risk Renewal Card', 'Usage dipped 22% over 14 days — schedule check-in.', 'At Risk'],
      ['contact-dm', 'Decision Maker Contact Card', 'VP Engineering | Primary Technical Signer', 'Primary'],
      ['contact-finance', 'Procurement Contact Card', 'AP & Billing | PO-ready workflow verified', 'Finance'],
      ['seq-step1', 'Outreach Sequence Step 1', 'Intro note sent Day 0 | 62% open rate.', 'Step 1'],
      ['seq-step2', 'Outreach Sequence Step 2', 'Case study follow-up queued Day 3.', 'Step 2'],
      ['quote-draft', 'Custom Quote Draft #Q-108', '50 Seats Annual + Dedicated SLA | Pending Send', 'Draft'],
      ['contract-signed', 'Executed MSA Record', 'Countersigned PDF archived safely in vault.', 'Signed'],
    ],
  },
  {
    prefix: 'u-crm-k',
    category: 'CRM & Pipelines',
    icon: 'chart',
    archetype: 'crm-kpi-tile',
    items: [
      ['kpi-mrr', 'Monthly Recurring Revenue', 'Active net MRR across tiers.', '$84,200'],
      ['kpi-pipeline', 'Open Weighted Pipeline', 'Probability-weighted Q4 pipeline.', '$312,000'],
      ['kpi-winrate', 'Opportunity Win Rate', 'Qualified-to-signed conversion.', '34.6%'],
      ['kpi-acv', 'Average Contract Value', 'Mean annual deal size.', '$18,450'],
      ['kpi-ndr', 'Net Dollar Retention', 'Trailing 12-month expansion.', '114%'],
      ['kpi-cycle', 'Median Sales Cycle', 'Days from lead to signed.', '19 days'],
      ['kpi-csat', 'Support CSAT Rating', 'Verified ticket satisfaction.', '4.9 / 5.0'],
      ['kpi-frt', 'First Response Time', 'Median support ticket reply.', '14 min'],
      ['kpi-churn', 'Monthly Logo Churn', 'Voluntary cancellations.', '0.7%'],
      ['kpi-cac', 'Blended Payback Window', 'Months to recover CAC.', '4.2 mo'],
      ['kpi-leads', 'Qualified Leads (30d)', 'MQLs verified against ICP.', '418'],
      ['kpi-quota', 'Team Quota Attainment', 'Current quarter progress.', '91%'],
      ['kpi-nps', 'Account NPS Score', 'Promoters minus detractors.', '+58'],
      ['kpi-meetings', 'Booked Discovery Calls', 'Scheduled demos this week.', '27'],
      ['kpi-upsells', 'Expansion Upgrades', 'Seat & tier expansions.', '$19,600'],
    ],
  },
  {
    prefix: 'u-crm-a',
    category: 'CRM & Pipelines',
    icon: 'info-circle',
    archetype: 'crm-activity-row',
    items: [
      ['act-call', 'Logged Discovery Call', 'Duration 24m — confirmed SSO & SQLite export needs.', '12m ago'],
      ['act-email', 'Sent Custom Pricing Quote', 'Attached 50-seat annual order summary PDF.', '45m ago'],
      ['act-meeting', 'Technical Architecture Review', 'Reviewed edge deployment & custom domain routing.', '2h ago'],
      ['act-note', 'Pinned Account Context Note', 'Requires HIPAA BAA prior to production launch.', '4h ago'],
      ['act-stage', 'Stage Moved to Proposal', 'Advanced cleanly by A. Rivera.', 'Yesterday'],
      ['act-task', 'Follow-Up Task Due', 'Verify security questionnaire sign-off by Friday.', 'Tomorrow'],
      ['act-support', 'Escalation Resolved', 'API key scope rotated and tested cleanly.', '1d ago'],
      ['act-invoice', 'Invoice Paid via Wire', '$18,000 settled against PO #4491.', '2d ago'],
      ['act-seat', 'Added 12 Team Seats', 'Prorated invoice generated automatically.', '3d ago'],
      ['act-renewal', 'Renewal Reminder Dispatched', '60-day advance renewal notice sent.', '4d ago'],
      ['act-health', 'Account Health Recalculated', 'Score improved from 78 to 91.', '5d ago'],
      ['act-demo', 'Recorded Product Walkthrough', 'Link shared with procurement committee.', '1w ago'],
      ['act-tag', 'Tagged Priority Vertical', 'Added Manufacturing-EU territory tag.', '1w ago'],
      ['act-webhook', 'Synced CRM Lead via Webhook', 'Received validated inbound inquiry payload.', '2w ago'],
      ['act-export', 'Exported Q3 Pipeline Report', 'Downloaded filtered CSV snapshot cleanly.', '2w ago'],
    ],
  },
  {
    prefix: 'u-crm-f',
    category: 'CRM & Pipelines',
    icon: 'form',
    archetype: 'interactive-form',
    items: [
      ['form-lead-capture', 'Lead Intake Quick Row', 'Work email (you@company.com)', 'Qualify Lead'],
      ['form-note-add', 'Timeline Note Quick Add', 'Add call note or follow-up reminder...', 'Save Note'],
      ['form-deal-search', 'Pipeline Filter Search', 'Filter deals by company, owner, or stage', 'Filter'],
      ['form-ticket-create', 'Support Ticket Quick Row', 'Describe technical issue cleanly...', 'Open Ticket'],
      ['form-sequence-enroll', 'Add Contact to Sequence', 'contact@company.com', 'Enroll'],
      ['form-csat-comment', 'Post-Support Feedback Box', 'Share rating comment for support desk', 'Send Rating'],
      ['form-crm-tag', 'Quick Tag Assignment Input', 'Enter tag label (e.g. Q4-Renewal)', 'Apply Tag'],
      ['form-meeting-link', 'Book Consultation Slot', 'Select preferred date/time or email', 'Schedule'],
      ['form-quote-calc', 'Custom Seat Quote Input', 'Number of seats (e.g. 25)', 'Estimate'],
      ['form-import-csv', 'CSV Paste Import Field', 'Paste CSV email rows to enqueue import', 'Import'],
      ['form-owner-assign', 'Owner Routing Override', 'Enter rep email or handle', 'Reassign'],
      ['form-territory-zip', 'Territory Lookup Field', 'Country or ZIP prefix', 'Route Desk'],
      ['form-contract-signer', 'Contract Signer Input', 'legal@company.com', 'Request Sign'],
      ['form-escalation-note', 'P1 Escalation Reason Field', 'Impact summary for on-call engineer', 'Escalate'],
      ['form-renewal-opt', 'Renewal Preference Note', 'Enter PO number or renewal notes', 'Update'],
    ],
  },
  {
    prefix: 'u-dns-r',
    category: 'Domains & DNS',
    icon: 'globe',
    archetype: 'dns-record-row',
    items: [
      ['rec-a', 'DNS A Record (Apex IPv4)', '203.0.113.42 (Primary Edge Ingress)', 'A'],
      ['rec-aaaa', 'DNS AAAA Record (IPv6)', '2001:db8::42 (Dual-Stack Route)', 'AAAA'],
      ['rec-cname', 'DNS CNAME Subdomain Row', 'edge-gateway.kaalon.example.', 'CNAME'],
      ['rec-mx1', 'DNS MX Primary Mail Exchange', '10 mx1.mailhost.example.', 'MX'],
      ['rec-mx2', 'DNS MX Backup Mail Exchange', '20 mx2.mailhost.example.', 'MX'],
      ['rec-txt-spf', 'DNS TXT SPF Policy Row', 'v=spf1 include:_spf.mailhost.example -all', 'TXT'],
      ['rec-txt-dmarc', 'DNS TXT DMARC Rule Row', 'v=DMARC1; p=quarantine; rua=mailto:dmarc@example.org', 'TXT'],
      ['rec-txt-dkim', 'DNS TXT DKIM Selector Row', 'v=DKIM1; k=rsa; p=MIIBIjANBgkq...', 'TXT'],
      ['rec-srv', 'DNS SRV Service Locator', '0 5 5060 sip.example.org.', 'SRV'],
      ['rec-caa', 'DNS CAA Cert Authority Row', '0 issue "letsencrypt.org"', 'CAA'],
      ['rec-ns1', 'Authoritative NS1 Row', 'ns1.nameserve.example.', 'NS'],
      ['rec-ns2', 'Authoritative NS2 Row', 'ns2.nameserve.example.', 'NS'],
      ['rec-wildcard', 'Wildcard *.Subdomain Row', '*.app -> edge-router.example.', 'CNAME'],
      ['rec-verify', 'Domain Ownership TXT Row', 'kaalon-site-verify=7d92c4e1a9b', 'TXT'],
      ['rec-ptr', 'Reverse PTR Pointer Row', 'host-42.example.org.', 'PTR'],
      ['rec-redirect', 'HTTP 301 Forward Rule Row', '/docs -> https://docs.example.org/ (301)', 'URL'],
      ['rec-api-sub', 'API Subdomain Origin Row', 'api -> origin-api.example.org.', 'CNAME'],
      ['rec-cdn-sub', 'Assets CDN Subdomain Row', 'cdn -> assets-edge.example.org.', 'CNAME'],
      ['rec-stage-sub', 'Staging Preview Subdomain', 'staging -> preview-node.example.org.', 'CNAME'],
      ['rec-mail-sub', 'Custom Webmail Subdomain', 'mail -> webmail-ingress.example.org.', 'CNAME'],
    ],
  },
  {
    prefix: 'u-dns-s',
    category: 'Domains & DNS',
    icon: 'search',
    archetype: 'dns-search-bar',
    items: [
      ['lookup-single', 'Domain Name Availability Bar', 'Search domain (e.g. acme-studio.dev)', 'Search Domain'],
      ['lookup-bulk', 'Bulk Domain Check Bar', 'Enter comma-separated domains (.com, .dev, .io)', 'Check Bulk'],
      ['lookup-transfer', 'Domain Transfer Auth Bar', 'Enter domain to begin registrar transfer', 'Start Transfer'],
      ['lookup-whois', 'WHOIS / RDAP Lookup Bar', 'Query registration & expiry dates cleanly', 'Inspect RDAP'],
      ['lookup-dns-prop', 'Global Propagation Probe Bar', 'Enter hostname to verify resolver propagation', 'Probe DNS'],
      ['lookup-ssl', 'TLS Certificate Inspector Bar', 'Enter domain to verify TLS 1.3 chain', 'Check SSL'],
      ['lookup-spf', 'Email Auth (SPF/DMARC) Bar', 'Enter domain to audit SPF & DMARC records', 'Audit Email DNS'],
      ['lookup-subdomain', 'Create Subdomain Input Row', 'Enter subdomain prefix (e.g. docs)', 'Add Subdomain'],
      ['lookup-nameserver', 'Update Nameservers Form Row', 'ns1.customdns.example, ns2.customdns.example', 'Save NS'],
      ['lookup-purge', 'Purge Edge Cache URL Bar', 'https://example.org/styles.css', 'Purge Cache'],
    ],
  },
  {
    prefix: 'u-dns-b',
    category: 'Domains & DNS',
    icon: 'shield',
    archetype: 'dns-ssl-badge',
    items: [
      ['ssl-tls13', 'TLS 1.3 Certificate', 'Verified'],
      ['ssl-hsts', 'HSTS Preload Header', 'Enforced'],
      ['ssl-dnssec', 'DNSSEC Signing (DS)', 'Signed'],
      ['ssl-lock', 'Registrar Transfer Lock', 'Locked'],
      ['ssl-whois', 'WHOIS Contact Privacy', 'Protected'],
      ['ssl-autorenew', 'Domain Auto-Renewal', 'Enabled'],
      ['ssl-flatten', 'Apex CNAME Flattening', 'Active'],
      ['ssl-wildcard', 'Wildcard Edge Cert (*.host)', 'Issued'],
      ['ssl-dmarc', 'DMARC Quarantine Policy', 'Passing'],
      ['ssl-anycast', 'Anycast Edge Routing', 'Online'],
      ['ssl-http3', 'HTTP/3 & QUIC Transport', 'Enabled'],
      ['ssl-caa', 'CAA Issuer Restriction', 'Configured'],
      ['ssl-ipv6', 'Dual-Stack IPv6 Ready', 'Active'],
      ['ssl-failover', 'Origin Failover Health', 'Healthy'],
      ['ssl-zone-ok', 'Zone Syntax Validation', '0 Errors'],
    ],
  },
  {
    prefix: 'u-fin-fx',
    category: 'Finance & Currency',
    icon: 'globe',
    archetype: 'fin-fx-box',
    items: [
      ['fx-usd-eur', 'USD to EUR Converter Box', 'ECB mid-market live reference rate.', '$100.00 = 92.00 EUR'],
      ['fx-usd-gbp', 'USD to GBP Converter Box', 'Settlement rate without hidden markup.', '$100.00 = 78.40 GBP'],
      ['fx-usd-jpy', 'USD to JPY Converter Box', 'Zero-decimal yen conversion.', '$100.00 = 15,120 JPY'],
      ['fx-usd-php', 'USD to PHP Converter Box', 'Regional remittance preview.', '$100.00 = 5,640 PHP'],
      ['fx-eur-usd', 'EUR to USD Settlement Box', 'Cross-border invoice preview.', '100.00 EUR = $108.70'],
      ['fx-tax-vat', 'EU VAT Estimator Row', 'Regional VAT rate calculation.', 'VAT (20%): $19.80'],
      ['fx-tax-sales', 'US State Sales Tax Row', 'Estimated destination sales tax.', 'Tax (8.25%): $8.25'],
      ['fx-margin', 'Gross Margin Readout Box', 'Revenue minus COGS ratio.', 'Gross Margin: 74.5%'],
      ['fx-proration', 'Seat Upgrade Proration Row', 'Mid-cycle credit adjustment.', 'Due Today: $14.50'],
      ['fx-split', 'Creator Payout Split Row', '90% creator / 10% platform split.', 'Net Payout: $90.00'],
      ['fx-escrow', 'Milestone Escrow Balance', 'Verified milestone hold total.', 'Held: $2,500.00'],
      ['fx-installment', '4x Zero-Interest Split Row', 'Bi-weekly payment breakdown.', '4 x $24.75'],
      ['fx-compound', 'Treasury Yield Projection', 'Estimated annual reserve yield.', '+4.85% APY'],
      ['fx-fee', 'Settlement Processing Fee', 'Transparent flat rate breakdown.', 'Fee: $1.75'],
      ['fx-refund', 'Proportional Refund Credit', 'Unused days credit summary.', 'Credit: $32.00'],
    ],
  },
  {
    prefix: 'u-fin-coin',
    category: 'Finance & Currency',
    icon: 'star',
    archetype: 'fin-coin-pill',
    items: [
      ['coin-wallet', 'Site Coin Balance', '2,450 Coins'],
      ['coin-reward', 'Loyalty Points Chip', '840 Pts'],
      ['coin-voucher', 'Store Credit Balance', '$35.00'],
      ['coin-gold', 'Gold Tier Cashback', '3% Back'],
      ['coin-reading', 'Reader Appreciation Tokens', '120 Tokens'],
      ['coin-escrow', 'Escrow Release Chip', 'Ready'],
      ['coin-referral', 'Referral Bonus Credit', '+500 Coins'],
      ['coin-gift', 'Gift Balance Remaining', '$50.00'],
      ['coin-streak', 'Daily Check-In Bonus', '+25 Coins'],
      ['coin-payout', 'Pending Creator Payout', '$412.50'],
      ['coin-tax-id', 'Verified Tax ID Badge', 'VAT Active'],
      ['coin-currency', 'Display Currency Badge', 'USD ($)'],
      ['coin-annual', 'Annual Savings Tag', 'Save 20%'],
      ['coin-free-ship', 'Free Shipping Threshold', '$75+ Ready'],
      ['coin-verified', 'Hosted PCI-Safe Checkout', 'Encrypted'],
    ],
  },
  {
    prefix: 'u-fin-shop',
    category: 'Finance & Currency',
    icon: 'cart',
    archetype: 'fin-cart-row',
    items: [
      ['sku-chair', 'Architectural Task Chair', 'SKU: ARC-401 | In Stock | Matte Carbon', '$480.00'],
      ['sku-desk', 'Solid Ash Studio Desk', 'SKU: WOD-112 | Ships in 48h | 140cm', '$690.00'],
      ['sku-lamp', 'Anodized Aluminum Desk Lamp', 'SKU: LGT-205 | 95 CRI Dimmer', '$145.00'],
      ['sku-pack', 'Minimalist UI Kit License', 'SKU: DIG-900 | Multi-Seat Commercial', '$79.00'],
      ['sku-keycap', 'Monochrome Keycap Set', 'SKU: KBD-088 | PBT Double-Shot', '$64.00'],
      ['sku-audio', 'Reference Studio Monitors', 'SKU: AUD-310 | Balanced TRS Pair', '$320.00'],
      ['sku-plan-pro', 'Team Pro Subscription (10 Seats)', 'SKU: SUB-PRO | Billed Monthly', '$99.00'],
      ['sku-domain-com', '.com Domain Registration (1 Yr)', 'SKU: TLD-COM | Includes WHOIS Privacy', '$10.99'],
      ['sku-domain-dev', '.dev Domain Registration (1 Yr)', 'SKU: TLD-DEV | HSTS Ready', '$12.00'],
      ['sku-ebook', 'Local-First Systems Handbook', 'SKU: PUB-202 | EPUB + PDF Bundle', '$24.00'],
      ['sku-coin-pack', '500 Creator Support Coins', 'SKU: TOK-500 | Instant Wallet Credit', '$5.00'],
      ['sku-workshop', 'Full-Stack Security Workshop', 'SKU: EDU-410 | Live + Recordings', '$149.00'],
      ['sku-gift-50', 'Digital Gift Voucher ($50)', 'SKU: GFT-050 | Never Expires', '$50.00'],
      ['sku-ship-express', 'Express Courier Upgrade', 'SKU: SHP-EXP | 2-Day Insured', '$18.00'],
      ['sku-care-plus', 'Extended 3-Year Hardware Care', 'SKU: WRN-036 | Zero Deductible', '$59.00'],
    ],
  },
  {
    prefix: 'u-fin-inv',
    category: 'Finance & Currency',
    icon: 'list',
    archetype: 'fin-invoice-line',
    items: [
      ['inv-license', 'Annual Platform Seat License (x12)', '$1,440.00'],
      ['inv-domain', 'Domain Registration & DNSSEC (.dev)', '$12.00'],
      ['inv-storage', 'Asset Object Storage (250 GB)', '$15.00'],
      ['inv-support', 'Priority SLA Support Add-On', '$199.00'],
      ['inv-tax', 'Estimated VAT / Regional Tax', '$133.28'],
      ['inv-discount', 'Annual Commitment Credit (-15%)', '-$216.00'],
      ['inv-shipping', 'Insured Courier Delivery', '$0.00'],
      ['inv-subtotal', 'Order Subtotal Before Tax', '$1,666.00'],
      ['inv-grand', 'Invoice Total Due', '$1,583.28'],
      ['inv-paid', 'Payment Settled (Hosted Checkout)', '-$1,583.28'],
    ],
  },
  {
    prefix: 'u-mat-g',
    category: 'Matrices & Grids',
    icon: 'grid-3',
    archetype: 'mat-grid-table',
    items: [
      ['mat-pricing', 'Pricing Tier Feature Matrix', 'Compares Starter vs Scale limits clearly.', '3 Tiers'],
      ['mat-compat', 'Browser & Runtime Support Matrix', 'Lists Chromium, WebKit, Gecko, and Desktop support.', 'Full Parity'],
      ['mat-sla', 'Service Availability SLA Matrix', 'Documents tier uptime guarantees and response windows.', '99.99%'],
      ['mat-api-endpoints', 'REST Endpoint Reference Matrix', 'Maps HTTP methods, auth scopes, and rate caps.', 'Auth Required'],
      ['mat-shipping', 'Regional Shipping Rate Matrix', 'Compares domestic, EU, and APAC transit tiers.', '2-4 Days'],
      ['mat-tld-pricing', 'Domain TLD Renewal Matrix', 'Compares Registration, Renewal, and Transfer prices.', '$10.99 / yr'],
      ['mat-fx-rates', 'Cross-Currency FX Rate Matrix', 'Grid comparing USD, EUR, GBP, JPY, and SGD pairs.', 'Mid-Market'],
      ['mat-compliance', 'Security Controls Matrix', 'Maps encryption, CSP, HSTS, and audit logs by plan.', 'Verified'],
      ['mat-shortcuts', 'Keyboard Shortcuts Matrix', 'Organized editor & navigation key bindings grid.', 'Ctrl+K'],
      ['mat-breakpoints', 'Responsive Viewport Breakpoints Matrix', 'Desktop, Tablet, Laptop, and Mobile width specs.', '390px-1440px'],
      ['mat-db-adapters', 'Database Adapter Feature Matrix', 'Compares Static JSON, IndexedDB, REST, and SQL.', 'Sync Ready'],
      ['mat-webhook-log', 'Webhook Delivery Status Matrix', 'Event ID, HTTP status, latency, and retry counter.', '200 OK'],
      ['mat-inventory', 'Warehouse Stock SKU Matrix', 'Stock levels across US-West, US-East, and EU hubs.', '420 Units'],
      ['mat-quota', 'Plan Resource Limits Matrix', 'Pages, bandwidth, team seats, and custom domains.', 'Unlimited'],
      ['mat-schedule', 'On-Call Rotation Matrix', 'Weekly primary and secondary engineering shifts.', 'Covered'],
    ],
  },
  {
    prefix: 'u-mat-r',
    category: 'Matrices & Grids',
    icon: 'lock',
    archetype: 'mat-rbac-row',
    items: [
      ['rbac-pages', 'Pages & Layout Editing Permission', 'Controls page add, rename, and delete actions.', 'RBAC'],
      ['rbac-logic', 'Visual Logic Publishing Scope', 'Controls editing and deploying client/server handlers.', 'RBAC'],
      ['rbac-billing', 'Billing & Invoice Admin Scope', 'Controls payment methods, tax IDs, and plan changes.', 'RBAC'],
      ['rbac-domains', 'DNS & Domain Management Scope', 'Controls zone records, DNSSEC, and transfer lock.', 'RBAC'],
      ['rbac-secrets', 'API Keys & Secrets Rotation Scope', 'Controls issuing and revoking scoped API tokens.', 'RBAC'],
      ['rbac-cms', 'CMS Collection Write Scope', 'Controls creating and publishing structured items.', 'RBAC'],
      ['rbac-audit', 'Security Audit Log Read Scope', 'Controls viewing compliance and sign-in trails.', 'RBAC'],
      ['rbac-ai', 'AI Assistant Action Permissions', 'Controls automated canvas edits and code generation.', 'RBAC'],
      ['rbac-export', 'Encrypted Archive Export Scope', 'Controls .kaalon archive and ZIP bundle downloads.', 'RBAC'],
      ['rbac-members', 'Team Member Invite & Role Scope', 'Controls onboarding seats and role assignments.', 'RBAC'],
      ['rbac-crm-deals', 'CRM Pipeline Edit Permission', 'Controls advancing deal stages and quotes.', 'RBAC'],
      ['rbac-support', 'Customer Ticket Escalation Scope', 'Controls P1 escalations and refund approvals.', 'RBAC'],
      ['rbac-commerce', 'Catalog & Inventory Write Scope', 'Controls SKU pricing, coupons, and stock updates.', 'RBAC'],
      ['rbac-chrome', 'UI Chrome & Palette Lock Scope', 'Controls global palette and scrollbar rules.', 'RBAC'],
      ['rbac-deploy', 'Production Publish Gate Scope', 'Controls promoting staging builds live.', 'RBAC'],
    ],
  },
  {
    prefix: 'u-mat-h',
    category: 'Matrices & Grids',
    icon: 'chart',
    archetype: 'mat-heatmap-row',
    items: [
      ['heat-jan', 'January Retention Cohort Row', 'Weekly active retention percentage heatmap row.', 'Jan'],
      ['heat-feb', 'February Retention Cohort Row', 'Weekly active retention percentage heatmap row.', 'Feb'],
      ['heat-mar', 'March Retention Cohort Row', 'Weekly active retention percentage heatmap row.', 'Mar'],
      ['heat-traffic', 'Hourly Traffic Intensity Row', 'Request distribution across peak business hours.', 'UTC'],
      ['heat-latency', 'Regional Edge Latency Row', 'p50/p95 millisecond matrix row by POP.', 'p95'],
      ['heat-errors', 'HTTP Status Error Heatmap', '4xx and 5xx ratio across service routes.', '4xx/5xx'],
      ['heat-reading', 'Story Completion Funnel Row', 'Scroll depth quartiles (25%, 50%, 75%, 100%).', 'Depth'],
      ['heat-chapters', 'Chapter Drop-Off Heatmap', 'Reader continuation across Ch. 1 to Ch. 4.', 'Ch 1-4'],
      ['heat-sla-q1', 'Q1 Uptime Heatmap Row', 'Monthly uptime reliability grid cells.', 'Q1'],
      ['heat-sales', 'Pipeline Velocity Quartiles', 'Stage conversion percentages per quarter.', 'Sales'],
    ],
  },
  {
    prefix: 'u-sec-btn',
    category: 'Auth & Security',
    icon: 'key',
    archetype: 'auth-passkey-btn',
    items: [
      ['passkey', 'Sign in with Hardware Passkey', 'Initiates WebAuthn biometric or USB security key sign-in.'],
      ['magic-link', 'Email Me a One-Time Sign-In Link', 'Sends passwordless single-use verification link.'],
      ['sso-saml', 'Continue with Enterprise SAML SSO', 'Routes via configured SAML 2.0 or OIDC identity provider.'],
      ['sso-oidc', 'Continue with OpenID Connect', 'Authenticates against standard OIDC identity endpoints.'],
      ['totp-verify', 'Verify 6-Digit Authenticator Code', 'Submits time-based one-time verification code.'],
      ['revoke-sessions', 'Sign Out All Other Devices', 'Invalidates remote refresh tokens immediately.'],
      ['rotate-key', 'Generate Scoped Read/Write Key', 'Rotates token with explicit expiration timestamp.'],
      ['export-gdpr', 'Download My Account Data (.json)', 'Triggers local self-export of stored preferences.'],
      ['unlock-passcode', 'Open Protected Page Content', 'Validates visitor passcode cleanly against SHA-256 digest.'],
      ['consent-accept', 'Save Privacy Preferences', 'Persists granular cookie & telemetry consent flags.'],
    ],
  },
  {
    prefix: 'u-sec-row',
    category: 'Auth & Security',
    icon: 'lock',
    archetype: 'auth-secret-row',
    items: [
      ['key-prod', 'Production Read/Write Token', 'Issued Nov 2026 | Expires 90d | Scoped', 'kl_live_••••••••8f2a'],
      ['key-ci', 'CI/CD Deployment Token', 'Upload-only scope | IP restricted', 'kl_dep_••••••••2c91'],
      ['key-wh', 'Webhook Signing Secret (HMAC)', 'Verify X-Kaalon-Signature headers', 'whsec_••••••••94e0'],
      ['epp-code', 'Domain EPP Transfer Authorization', 'Single-use registrar auth secret', 'epp_••••••••77ab'],
      ['totp-secret', 'Authenticator Manual Setup Key', 'SHA-1 30s 6-digit standard TOTP', 'JBSW••••••••3DPE'],
      ['recovery-1', 'Backup Recovery Code #1', 'One-time emergency MFA bypass code', 'K9P2-••••-881A'],
      ['ip-cidr', 'Allowed Office CIDR Range', 'Admin routes restricted to range', '203.0.113.0/24'],
      ['csp-nonce', 'CSP Strict Script Policy Digest', 'Blocks inline eval & unverified scripts', "script-src 'self'"],
      ['tls-fp', 'SHA-256 Certificate Pin Fingerprint', 'Verified edge certificate chain', 'sha256/9F86••••2E1B'],
      ['session-id', 'Current Device Session Fingerprints', 'Windows Desktop Browser | Active now', 'sess_••••••••31f4'],
    ],
  },
  {
    prefix: 'u-sec-chip',
    category: 'Auth & Security',
    icon: 'shield',
    archetype: 'auth-scope-chip',
    items: [
      ['scope-read', 'Scope: read:collections', 'Granted'],
      ['scope-write', 'Scope: write:stories', 'Granted'],
      ['scope-admin', 'Role: Workspace Owner', 'Verified'],
      ['scope-csrf', 'CSRF Double-Submit Guard', 'Active'],
      ['scope-ratelimit', 'Rate Limit: 60 req/min', 'Healthy'],
      ['scope-hsts', 'HSTS max-age=31536000', 'Enforced'],
      ['scope-samesite', 'Cookie: HttpOnly; SameSite=Strict', 'Configured'],
      ['scope-xframe', 'X-Frame-Options: DENY', 'Locked'],
      ['scope-turnstile', 'Bot Challenge Verification', 'Ready'],
      ['scope-aes', 'AES-256-GCM Encrypted Archive', 'Protected'],
    ],
  },
  {
    prefix: 'u-media-p',
    category: 'Media',
    icon: 'play',
    archetype: 'media-player-mini',
    items: [
      ['pod-ep1', 'Podcast Ep. 12: Local-First Sync', 'Systems Dispatch Audio | 1x Speed | Captions Ready', '28:14'],
      ['pod-ep2', 'Podcast Ep. 13: Readable Typography', 'Type & Grid Audio | 1.25x Option | Chapters', '19:40'],
      ['audio-narration', 'Narrated Story Audio Bar', 'Follow along with synchronized essay narration.', '07:12'],
      ['chapter-audio', 'Serialized Chapter Audiobook Strip', 'Listen hands-free to the active fiction chapter.', '11:05'],
      ['lesson-video', 'Course Walkthrough Video Row', 'HD MP4 chapter markers & searchable transcript.', '05:45'],
      ['demo-clip', 'Product Feature Clip Controls', 'Play/pause loop toggle with mute default.', '00:48'],
      ['voice-note', 'Forum Thread Voice Note', 'Compressed WebM audio reply with duration pill.', '01:22'],
      ['ambient-focus', 'Writing Room Ambient Loop', 'Gentle rain track with volume trim slider.', '30:00'],
      ['webinar-replay', 'Quarterly Architecture Replay', 'Full slide-synced recording with Q&A timestamps.', '44:10'],
      ['changelog-clip', 'Release Highlight Preview', 'Walkthrough of new palette presets & chrome controls.', '02:35'],
    ],
  },
  {
    prefix: 'u-code-b',
    category: 'Code',
    icon: 'code-snippet',
    archetype: 'code-editor-box',
    items: [
      ['nginx-vhost', 'Nginx Multi-Domain Server Block', 'server {\n  listen 443 ssl http2;\n  server_name example.org www.example.org;\n  root /var/www/site;\n}'],
      ['caddy-file', 'Caddy Automatic TLS Config', 'example.org {\n  root * /srv/site\n  file_server\n  encode zstd gzip\n}'],
      ['headers-csp', 'Security _headers Policy File', '/*\n  Strict-Transport-Security: max-age=31536000\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff'],
      ['sqlite-schema', 'SQLite Collection Schema SQL', 'CREATE TABLE stories (\n  id TEXT PRIMARY KEY,\n  title TEXT NOT NULL,\n  published_at TEXT\n);'],
      ['postgres-rls', 'Postgres Row-Level Security SQL', 'CREATE POLICY member_read ON stories\n  FOR SELECT USING (is_public = true OR owner_id = current_uid());'],
      ['edge-worker', 'Edge Worker JSON Handler', 'export default {\n  async fetch(req) {\n    return Response.json({ ok: true });\n  }\n};'],
      ['dockerfile', 'Static Site Containerfile', 'FROM caddy:2-alpine\nCOPY dist /usr/share/caddy\nEXPOSE 80 443'],
      ['github-ci', 'Static Build Workflow YAML', 'on: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm ci && npm test'],
      ['robots-txt', 'Search Crawler robots.txt Block', 'User-agent: *\nAllow: /\nSitemap: https://example.org/sitemap.xml'],
      ['custom-sb-css', 'Custom Scrollbar CSS Snippet', '*::-webkit-scrollbar { width: 8px; }\n*::-webkit-scrollbar-thumb { background: var(--kaalon-accent); border-radius: 999px; }'],
      ['scroll-obs-js', 'Scroll Reveal Observer JS Snippet', "const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('is-inview')));"],
      ['palette-vars', 'Palette CSS Variables Snippet', ':root {\n  --kaalon-bg: #ffffff;\n  --kaalon-ink: #111827;\n  --kaalon-accent: #1a8917;\n}'],
      ['jsonld-article', 'Article JSON-LD Schema Snippet', '{\n  "@context": "https://schema.org",\n  "@type": "Article",\n  "headline": "Example Essay"\n}'],
      ['sitemap-xml', 'XML Sitemap Entry Block', '<url>\n  <loc>https://example.org/index.html</loc>\n  <changefreq>weekly</changefreq>\n</url>'],
      ['api-curl', 'API Endpoint Request Example', 'curl -sS https://api.example.org/v1/stories \\\n  -H "Authorization: Bearer $TOKEN"'],
    ],
  },
  {
    prefix: 'u-api-w',
    category: 'API & Database',
    icon: 'endpoint',
    archetype: 'api-live-box',
    items: [
      ['stories-feed', 'Stories Collection Endpoint', 'Binds data/stories.json or REST /api/stories.', 'data/stories.json'],
      ['forum-feed', 'Forum Threads Endpoint', 'Binds data/forum-threads.json with live filter.', 'data/forum-threads.json'],
      ['books-feed', 'Serialized Books Endpoint', 'Binds data/wattpad-books.json chapters.', 'data/wattpad-books.json'],
      ['crm-deals', 'CRM Deals API Connector', 'Reads active pipeline rows from /api/crm/deals.', '/api/crm/deals'],
      ['dns-zones', 'DNS Zone API Connector', 'Lists managed domains & records cleanly.', '/api/domains/zones'],
      ['fx-rates', 'Live FX Rates API Widget', 'Fetches daily settlement FX rates.', '/api/finance/fx'],
      ['wallet-bal', 'Wallet & Coins API Card', 'Reads current user credit & coin balance.', '/api/wallet/balance'],
      ['cart-sync', 'Persisted Cart API Widget', 'Syncs active shopping cart across sessions.', '/api/commerce/cart'],
      ['inventory-check', 'Live Stock Availability API', 'Polls warehouse inventory before checkout.', '/api/commerce/stock'],
      ['health-status', 'Service Health Monitor API', 'Polls /api/health endpoint status.', '/api/health'],
      ['audit-stream', 'Audit Log Feed Widget', 'Streams latest security & access events.', '/api/security/audit'],
      ['search-index', 'Instant Search Endpoint', 'Queries full-text endpoint or local JSON.', '/api/search'],
      ['webhook-status', 'Webhook Delivery API Card', 'Displays recent outbound delivery statuses.', '/api/webhooks/logs'],
      ['metrics-usage', 'Usage & Quota API Card', 'Fetches seat & bandwidth utilization.', '/api/billing/usage'],
      ['course-prog', 'Learner Progress API Card', 'Reads completed course lessons cleanly.', '/api/courses/progress'],
    ],
  },
  {
    prefix: 'u-pub-e',
    category: 'Social & Content',
    icon: 'book',
    archetype: 'editorial-card',
    items: [
      ['essay-lead', 'Featured Long-Form Essay Card', 'Clean serif headline, subtitle, author byline, and 7 min read metadata.', 'Engineering'],
      ['essay-digest', 'Weekly Digest Issue Card', 'Curated five-article weekend roundup with clean editorial typography.', 'Editorial'],
      ['essay-pullquote', 'Editorial Callout Blockquote', 'Balanced narrow-measure quote with thin left hairline rule.', 'Typography'],
      ['forum-pin', 'Pinned Community Announcement', 'Moderation guidelines and weekly discussion prompt thread.', 'Forum'],
      ['forum-solved', 'Solved Q&A Thread Card', 'Displays accepted solution marker, vote total, and reply preview.', 'Answered'],
      ['book-shelf-card', 'Serialized Book Shelf Card', 'Shows genre badge, Ongoing/Completed pill, reads, and chapter count.', 'Serials'],
      ['chapter-preview', 'Chapter Excerpt Card', 'Preview opening paragraph and word count before launching reader.', 'Chapter 1'],
      ['author-bio-box', 'Author Profile Summary Card', 'Displays author initials emblem, publication link, and follow CTA.', 'Author'],
      ['pub-masthead', 'Publication Directory Card', 'Highlights independent publication mission and contributor count.', 'Publication'],
      ['reading-note', 'Saved Reading Highlight Card', 'Stores reader margin highlight with jump-back paragraph anchor.', 'Highlight'],
      ['lesson-card', 'Course Module Lesson Card', 'Lists topic duration, key takeaways, and interactive check.', 'Academy'],
      ['faq-item-box', 'Support FAQ Answer Card', 'Plain-spoken support resolution step with related doc link.', 'Help'],
      ['changelog-note', 'Product Release Summary Card', 'Dated release entry with category tag and migration note.', 'Changelog'],
      ['case-study', 'Customer Architecture Case Card', 'Measurable workflow summary backed by real metrics.', 'Case Study'],
      ['minimal-callout', 'Architectural Info Callout', 'Crisp 1px bordered note without heavy drop shadows.', 'Note'],
    ],
  },
  {
    prefix: 'u-lay-m',
    category: 'Layout',
    icon: 'layout',
    archetype: 'editorial-card',
    items: [
      ['bento-2col', '2-Column Asymmetric Content Pair', 'Two balanced cards using CSS grid gap with zero overflow.', 'Layout'],
      ['bento-3col', '3-Column Minimal Feature Row', 'Clean hairline cards adapting 3 -> 1 columns smoothly.', 'Layout'],
      ['split-sidebar', 'Fixed 260px Sidebar Shell', 'Documentation or dashboard navigation beside flexible main column.', 'Layout'],
      ['prose-680', 'Centered 680px Prose Column', 'Optimal 60-74 character measure container for long reading.', 'Layout'],
      ['sticky-split', 'Sticky Narrative + Scroll Column', 'Locks summary left while cards scroll smoothly right.', 'Layout'],
      ['header-spacer', 'Hairline Horizontal Rule Divider', 'Crisp 1px border separating logical content bands.', 'Layout'],
      ['stack-tight', 'Compact Vertical Stack (8px gap)', 'Groups tightly related metadata rows cleanly.', 'Layout'],
      ['stack-loose', 'Editorial Section Stack (32px gap)', 'Separates distinct page bands using negative space.', 'Layout'],
      ['grid-responsive', 'Auto-Fit Card Grid (min 260px)', 'Fluid CSS grid adjusting columns automatically per viewport.', 'Layout'],
      ['centered-dialog', 'Custom Modal Container Shell', 'Centered dialog wrapper matching Site Suite UI Chrome settings.', 'Interactive'],
    ],
  },
];

function buildExtraCatalogItems(): BlockDefinition[] {
  const baseCount = ULTRA_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const defs: BlockDefinition[] = [];

  for (const grp of ULTRA_GROUPS) {
    for (const [slug, label, detail, extra] of grp.items) {
      const id = `${grp.prefix}-${slug}`;
      const spec: UltraElTuple = {
        id,
        label,
        category: grp.category,
        icon: grp.icon,
        archetype: grp.archetype,
        detail,
        extra,
      };
      defs.push({
        id,
        label,
        category: grp.category,
        tag: spec.archetype === 'code-editor-box' ? 'pre' : spec.archetype === 'mat-grid-table' ? 'table' : spec.archetype === 'auth-passkey-btn' ? 'button' : 'div',
        icon: grp.icon,
        canHaveChildren: spec.archetype !== 'dns-ssl-badge' && spec.archetype !== 'auth-passkey-btn' && spec.archetype !== 'auth-scope-chip',
        createNode: () => buildUltraElementNode(spec),
      });
    }
  }

  // Generate additional clean themed domain primitives across specialized workflows to reach 460+ unique Elements
  const domainMatrix: {
    prefix: string;
    category: BlockCategory;
    icon: IconName;
    archetype: UltraElArch;
    variants: [string, string, string, string][];
  }[] = [
    {
      prefix: 'u-x-nav',
      category: 'Navigation',
      icon: 'layers',
      archetype: 'editorial-card',
      variants: [
        ['crumb-trail', 'Breadcrumb Navigation Trail', 'Displays Home / Category / Article path cleanly.', 'Navigation'],
        ['toc-sticky', 'Sticky Table of Contents Box', 'Auto-highlighted heading jump links for long docs.', 'Navigation'],
        ['pager-prev-next', 'Article Prev/Next Footer Pager', 'Two-column adjacent page links cleanly aligned.', 'Navigation'],
        ['tab-underline', 'Minimal Underline Tab Strip', 'Clean active bottom rule tabs with zero pill clutter.', 'Navigation'],
        ['pill-filter-row', 'Horizontal Category Filter Bar', 'Single-row scrollable filter pills for feeds & catalogs.', 'Navigation'],
        ['lang-switcher', 'Locale Language Switcher Menu', 'EN / ES / FR / JA URL route selector.', 'Navigation'],
        ['version-badge-nav', 'Docs Version Selector', 'Switch between v1.x and v2.5 documentation routes.', 'Navigation'],
        ['mega-menu-col', 'Structured Mega-Menu Column', 'Grouped links with short one-line factual summaries.', 'Navigation'],
        ['mobile-drawer-list', 'Mobile Navigation Stack', '44px tall touch targets for mobile drawer menus.', 'Navigation'],
        ['skip-to-main', 'Accessible Skip-to-Main Link', 'Keyboard focus skip link jumping straight to <main>.', 'Navigation'],
        ['back-to-top-btn', 'Floating Back-to-Top Action', 'Appears cleanly once reader scrolls past fold.', 'Navigation'],
        ['workspace-switcher', 'Multi-Workspace Menu Row', 'Switch active team organization without page loss.', 'Navigation'],
      ],
    },
    {
      prefix: 'u-x-frm',
      category: 'Forms & Input',
      icon: 'form',
      archetype: 'interactive-form',
      variants: [
        ['newsletter-inline', 'Single-Line Newsletter Bar', 'you@domain.com', 'Subscribe'],
        ['search-cmd', 'Search Input with "/" Hint', 'Search pages, threads, or docs (/)', 'Search'],
        ['otp-code', '6-Digit MFA Verification Row', '000000', 'Verify Code'],
        ['coupon-bar', 'Promo & Voucher Apply Row', 'Enter discount code', 'Apply'],
        ['date-range', 'Analytics Date Range Input', '2026-11-01 to 2026-12-01', 'Apply Range'],
        ['url-shortener', 'Custom Redirect Shortlink Bar', 'https://example.org/target', 'Create Link'],
        ['passcode-unlock', 'Gated Page Passcode Form', 'Enter access passcode', 'Verify Passcode'],
        ['waitlist-signup', 'Early Access Waitlist Input', 'Enter work email for invite', 'Join Waitlist'],
        ['feedback-nps', 'Quick NPS Score Comment Box', 'One change that would help most...', 'Submit'],
        ['book-comment', 'Chapter Note Composer Row', 'Write a note for this chapter...', 'Post Note'],
        ['forum-reply-box', 'Forum Inline Reply Row', 'Share reply or reproduction steps...', 'Reply'],
        ['support-lookup', 'Help Center Search Bar', 'Search guides, shortcuts, and billing FAQ...', 'Find Answer'],
        ['tag-create', 'Tag / Topic Add Input', 'Add topic tag (e.g. Systems)', 'Add Topic'],
        ['webhook-test', 'Webhook URL Ping Input', 'https://api.example.org/webhook', 'Test Hook'],
        ['custom-url-slug', 'Custom Page Route Slug Row', 'docs/getting-started', 'Set Route'],
      ],
    },
    {
      prefix: 'u-x-plat',
      category: 'Platforms & Apps',
      icon: 'blocks',
      archetype: 'crm-deal-card',
      variants: [
        ['cal-slot-am', 'Morning Booking Slot (09:30)', '30 min video consultation | Available Tuesday', 'Open'],
        ['cal-slot-pm', 'Afternoon Booking Slot (14:00)', '45 min technical onboarding | Available Thursday', 'Open'],
        ['cal-booked', 'Confirmed Calendar Booking Card', 'Meeting link & .ics attachment ready.', 'Confirmed'],
        ['lms-module-1', 'Course Module 1: Visual Layout', '5 lessons | 22 min | Certificate tracked', '75% Done'],
        ['lms-quiz-q', 'Interactive Lesson Check Card', 'Multiple-choice knowledge verification prompt.', 'Quiz'],
        ['lms-cert', 'Completion Certificate Badge', 'Verifiable serial credential for completed track.', 'Earned'],
        ['job-eng', 'Systems Engineer Role Card', 'Remote (UTC-5 to UTC+2) | Full-Time | Systems', 'Open Role'],
        ['job-design', 'Product Designer Role Card', 'Design Systems & Typography | Full-Time', 'Open Role'],
        ['status-api', 'API Gateway Operational Row', '99.99% 30-day uptime | 19 ms median', 'Operational'],
        ['status-db', 'Primary Database Operational Row', 'Zero packet loss | Read replicas synchronized', 'Operational'],
        ['status-edge', 'Global CDN Nodes Operational', '280 edge nodes active worldwide', 'Operational'],
        ['event-keynote', 'Live Workshop Session Card', 'Dec 12 | 16:00 UTC | Interactive Q&A Included', 'RSVP'],
        ['dir-partner', 'Agency Partner Listing Card', 'Builds high-contrast multi-page sites on Kaalon.', 'Verified'],
        ['chat-inbox-row', 'Support Thread Summary Row', 'Customer #1084 | "Custom domain SSL active?"', 'Unread'],
        ['mail-draft-row', 'Scheduled Newsletter Draft', 'Weekly Digest #42 | 1,840 recipients ready', 'Queued'],
      ],
    },
    {
      prefix: 'u-x-ai',
      category: 'AI & LLM',
      icon: 'flash',
      archetype: 'api-live-box',
      variants: [
        ['byok-chat', 'BYOK Assistant Chat Pane', 'Visitor supplies key via sessionStorage cleanly.', '/api/ai/chat'],
        ['doc-summarize', 'Article Summary Card (BYOK)', 'Summarizes long essays into 3 concise bullets.', '/api/ai/summarize'],
        ['semantic-search', 'Vector Documentation Search', 'Queries indexed guide chunks cleanly.', '/api/ai/search'],
        ['intent-router', 'Support Intent Classifier Card', 'Routes inquiry to Billing, DNS, or Technical.', '/api/ai/classify'],
        ['prompt-preset', 'Saved Prompt Template Pill', 'One-click structured prompt insertion.', '/api/ai/presets'],
        ['token-budget', 'Session Token Cap Readout', 'Tracks client token spend against hard limit.', '/api/ai/usage'],
        ['code-explain', 'Code Snippet Explainer Card', 'Explains HTML/CSS/Logic block behavior clearly.', '/api/ai/explain'],
        ['alt-gen', 'Image Alt-Text Helper Card', 'Drafts factual WCAG alt text from context.', '/api/ai/alt'],
        ['seo-meta-gen', 'SEO Description Helper Card', 'Drafts 150-char factual summary for head tags.', '/api/ai/seo'],
        ['diff-review', 'Security & Diff Review Box', 'Audits pasted snippet for unsafe XSS sinks.', '/api/ai/audit'],
      ],
    },
    {
      prefix: 'u-x-bldr',
      category: 'Builder Kit',
      icon: 'slider',
      archetype: 'motion-reveal',
      variants: [
        ['pal-swatch', 'Theme Palette Swatch Row', 'Displays bg, surface, ink, and accent live.', 'palette'],
        ['viewport-toggle', 'Responsive Width Switcher', 'Switches Desktop 1280px, Tablet 768px, Mobile 390px.', 'viewport'],
        ['grid-overlay', '12-Column Alignment Guide', 'Subtle hairline layout guides during design.', 'grid'],
        ['spacing-token', 'Spacing Scale Reference Card', '4px, 8px, 16px, 24px, 48px vertical rhythm.', 'spacing'],
        ['type-scale', 'Typography Hierarchy Preview', 'H1 through caption 16px base scale specimen.', 'typography'],
        ['export-zip-btn', 'Static Bundle Export Action', 'Compiles multi-page HTML/CSS/JS archive cleanly.', 'export'],
        ['chrome-sb-demo', 'Custom Scrollbar Preview Box', 'Scrollable container showing live scrollbar style.', 'scrollbar'],
        ['chrome-toast-demo', 'Toast Notification Preview', 'Triggers styled toast matching UI Chrome rules.', 'toast'],
        ['chrome-dlg-demo', 'Modal Overlay Trigger Card', 'Opens accessible modal styled by UI Chrome.', 'dialog'],
        ['diag-clean-pill', 'Diagnostics Status Pill', 'Displays live 0 error / 0 warning audit check.', 'diagnostics'],
      ],
    },
  ];

  for (const dm of domainMatrix) {
    for (const [slug, label, detail, extra] of dm.variants) {
      const id = `${dm.prefix}-${slug}`;
      const spec: UltraElTuple = { id, label, category: dm.category, icon: dm.icon, archetype: dm.archetype, detail, extra };
      defs.push({
        id,
        label,
        category: dm.category,
        tag: dm.archetype === 'auth-passkey-btn' ? 'button' : 'div',
        icon: dm.icon,
        canHaveChildren: true,
        createNode: () => buildUltraElementNode(spec),
      });
    }
  }

  // Ensure rich, distinct single-purpose interactive & data variations for full 460+ element depth
  const verticalPacks: {
    prefix: string;
    category: BlockCategory;
    icon: IconName;
    archetype: UltraElArch;
    topics: string[];
    detailFmt: (t: string) => string;
    extraFmt: (t: string, i: number) => string;
  }[] = [
    {
      prefix: 'u-v-crm',
      category: 'CRM & Pipelines',
      icon: 'team',
      archetype: 'crm-deal-card',
      topics: [
        'Lead Source Attribution Pill', 'Account Executive Scorecard', 'Renewal Forecast Tile', 'Support Queue Priority Tag',
        'Contract Term Badge', 'Customer Onboarding Milestone', 'NPS Detractor Follow-Up Card', 'Demo Request Alert Row',
        'Opportunity Competitor Note', 'Account Seat Utilization Box', 'Churn Risk Alert Banner', 'Quarter-End Close Tracker',
        'Partner Commission Row', 'Territory Assignment Pill', 'Inbound Call Disposition Card', 'Email Bounce Recovery Note',
        'Lead Enrichment Status Chip', 'Approval Workflow Gate Card', 'SLA Breach Escalation Pill', 'Customer Health Trend Box',
      ],
      detailFmt: (t) => `Theme-aware CRM workspace component for ${t.toLowerCase()} workflows.`,
      extraFmt: (_t, i) => ['Pipeline', 'Active', 'Priority', 'Verified'][i % 4],
    },
    {
      prefix: 'u-v-dns',
      category: 'Domains & DNS',
      icon: 'globe',
      archetype: 'dns-record-row',
      topics: [
        'Primary Apex Route', 'CDN Edge CNAME', 'Mail Verification TXT', 'BIMICertificate SVG Row',
        'DKIM Key Selector 2', 'Subdomain Blog Route', 'Subdomain Forum Route', 'Subdomain Storefront Route',
        'Docs Portal Subdomain', 'Staging Sandbox Subdomain', 'Webhook Receiver Subdomain', 'Status Page Subdomain',
        'IPv6AAAA Ingress Row', 'CAA Strict Policy Row', 'Registrar Transfer Lock Row', 'Zero-TTL Failover Entry',
        'Geo-Routed EU Node Row', 'Geo-Routed APAC Node Row', 'Internal Service SRV Row', 'Root Redirect Forwarding Row',
      ],
      detailFmt: (t) => `${t} -> edge.example.org.`,
      extraFmt: (_t, i) => ['A', 'CNAME', 'TXT', 'MX', 'CAA'][i % 5],
    },
    {
      prefix: 'u-v-fin',
      category: 'Finance & Currency',
      icon: 'cart',
      archetype: 'fin-fx-box',
      topics: [
        'Multi-Currency Price Tag', 'USD/CAD Settlement Preview', 'USD/AUD Settlement Preview', 'EUR/GBP Exchange Card',
        'Coin Reward Earn Preview', 'Escrow Release Countdown', 'Tiered Volume Discount Box', 'Marketplace Royalty Split',
        'Annual Billing Savings Row', 'Invoice Due Date Summary', 'Tax-Exempt Certificate Row', 'Pre-Order Deposit Card',
        'Loyalty Cashback Summary', 'Shipping Cost Estimator Box', 'Gift Card Balance Preview', 'Seat Proration Credit Box',
        'Subscription Pause Notice', 'Credit Memo Line Summary', 'Payout Bank Routing Status', 'Audit Export Statement Row',
      ],
      detailFmt: (t) => `Deterministic client + server ${t.toLowerCase()} readout.`,
      extraFmt: (_t, i) => [`$${(i + 2) * 15}.00`, `${(i + 1) * 50} Coins`, '0% Markup', 'Settled'][i % 4],
    },
    {
      prefix: 'u-v-mot',
      category: 'Motion & Scroll',
      icon: 'flash',
      archetype: 'motion-reveal',
      topics: [
        'Reveal Headline Left', 'Reveal Subcopy Delay-100', 'Reveal Card Stagger-1', 'Reveal Card Stagger-2',
        'Reveal Card Stagger-3', 'Parallax Foreground Layer', 'Parallax Background Grid', 'Sticky Feature Caption',
        'Scroll-Linked Metric Box', 'Viewport Counter Wrapper', 'Smooth Section Divider', 'Kinetic Pull-Quote Frame',
        'Drawer Slide Container', 'Overlay Backdrop Fade', 'Floating Nav Pill Shell', 'Horizontal Snap Card',
        'Reduced-Motion Safe Card', 'Interactive Step Highlight', 'Image Caption Lift Box', 'Footer CTA Reveal Box',
      ],
      detailFmt: (t) => `GPU-composited ${t.toLowerCase()} with reduced-motion fallback.`,
      extraFmt: (_t, i) => ['fade-up', 'slide-left', 'zoom-in', 'stagger'][i % 4],
    },
    {
      prefix: 'u-v-mat',
      category: 'Matrices & Grids',
      icon: 'grid-3',
      archetype: 'mat-grid-table',
      topics: [
        'Tier Limits Matrix', 'Security Controls Grid', 'API Rate Quotas Matrix', 'Browser Support Matrix',
        'Shipping Zones Grid', 'TLD Pricing Grid', 'Compliance Standards Matrix', 'Feature Diff Matrix',
        'Cohort Activity Grid', 'Regional Latency Grid', 'Team Shift Coverage Matrix', 'Inventory SKU Stock Grid',
        'Course Syllabus Matrix', 'Permission Roles Grid', 'Webhook Events Matrix', 'Export Formats Matrix',
        'Payment Methods Matrix', 'DNS Record Types Matrix', 'Error Codes Reference Grid', 'Font Scale Tokens Grid',
      ],
      detailFmt: (t) => `Structured multi-column ${t.toLowerCase()} row.`,
      extraFmt: () => 'Included',
    },
    {
      prefix: 'u-v-sec',
      category: 'Auth & Security',
      icon: 'shield',
      archetype: 'auth-scope-chip',
      topics: [
        'Scope: write:domains', 'Scope: read:invoices', 'Scope: write:crm', 'Scope: read:analytics',
        'Scope: admin:roles', 'Scope: publish:site', 'Policy: Password Min 12', 'Policy: MFA Enforced',
        'Policy: Idle Timeout 30m', 'Policy: IP Allowlist On', 'Policy: HTTPS Strict', 'Policy: CSP Nonce',
        'Policy: Referrer Strict', 'Policy: Zero Inline JS', 'Policy: Cookie Minimal', 'Policy: Audit Retention 1y',
        'Policy: Bot Check Active', 'Policy: Brute-Force Lock', 'Policy: Token Rotation 24h', 'Policy: Backup Encrypted',
      ],
      detailFmt: (t) => `Enforces ${t.toLowerCase()} across protected site endpoints.`,
      extraFmt: (_t, i) => ['Enforced', 'Active', 'Verified'][i % 3],
    },
  ];

  for (const vp of verticalPacks) {
    vp.topics.forEach((topic, idx) => {
      const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const id = `${vp.prefix}-${slug}`;
      const spec: UltraElTuple = {
        id,
        label: topic,
        category: vp.category,
        icon: vp.icon,
        archetype: vp.archetype,
        detail: vp.detailFmt(topic),
        extra: vp.extraFmt(topic, idx),
      };
      defs.push({
        id,
        label: topic,
        category: vp.category,
        tag: vp.archetype === 'mat-grid-table' ? 'table' : 'div',
        icon: vp.icon,
        canHaveChildren: vp.archetype !== 'auth-scope-chip',
        createNode: () => buildUltraElementNode(spec),
      });
    });
  }

  void baseCount;
  return defs;
}

export const ULTRA_BLOCK_DEFINITIONS: BlockDefinition[] = buildExtraCatalogItems();
