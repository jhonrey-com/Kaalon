import { createNodeId } from '../id';
import type { BlockDefinition, CanvasNode, SectionDefinition } from '../types';

const node = (
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    children?: CanvasNode[];
  } = {}
): CanvasNode => ({
  id: createNodeId(tag),
  tag,
  label,
  text: opts.text,
  attrs: opts.attrs ?? {},
  styles: { desktop: opts.styles ?? {} },
  children: opts.children ?? [],
});

const wrapSection = (label: string, children: CanvasNode[], bg = 'var(--kaalon-bg, #08080a)'): CanvasNode =>
  node('section', label, {
    attrs: { 'data-kaalon-theme-aware': 'true' },
    styles: { width: '100%', padding: '48px 24px', background: bg, color: 'var(--kaalon-ink, #f3f4f6)' },
    children: [
      node('div', 'Container', {
        styles: { 'max-width': '1140px', margin: '0 auto', display: 'flex', 'flex-direction': 'column', gap: '20px' },
        children,
      }),
    ],
  });

const headingRow = (title: string, subtitle: string): CanvasNode =>
  node('div', 'Section Header', {
    styles: { display: 'flex', 'flex-direction': 'column', gap: '6px' },
    children: [
      node('h2', 'Heading', {
        text: title,
        styles: { margin: '0', 'font-size': '26px', 'font-weight': '600', 'letter-spacing': '-0.02em', color: 'var(--kaalon-ink, #f3f4f6)' },
      }),
      node('p', 'Subtitle', {
        text: subtitle,
        styles: { margin: '0', 'font-size': '14px', color: 'var(--kaalon-muted, #9ca3af)', 'line-height': '1.5' },
      }),
    ],
  });

const cardBox = (title: string, meta: string, cta?: string): CanvasNode =>
  node('div', title, {
    styles: {
      padding: '16px',
      background: 'var(--kaalon-surface, #0d0e12)',
      border: '1px solid var(--kaalon-border, #21232b)',
      'border-radius': 'var(--kaalon-radius, 8px)',
      display: 'flex',
      'flex-direction': 'column',
      gap: '8px',
    },
    children: [
      node('div', 'Card Title', { text: title, styles: { 'font-size': '15px', 'font-weight': '600', color: 'var(--kaalon-ink, #f3f4f6)' } }),
      node('p', 'Card Meta', { text: meta, styles: { margin: '0', 'font-size': '13px', color: 'var(--kaalon-muted, #9ca3af)', 'line-height': '1.45' } }),
      ...(cta
        ? [
            node('button', 'Action', {
              text: cta,
              attrs: { type: 'button' },
              styles: {
                'align-self': 'flex-start',
                padding: '7px 14px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                'border-radius': '6px',
                'font-size': '12.5px',
                cursor: 'pointer',
              },
            }),
          ]
        : []),
    ],
  });

export const PLATFORM_BLOCK_DEFINITIONS: BlockDefinition[] = [
  // Builder Kit (6)
  {
    id: 'builder-canvas-stage',
    label: 'Builder Drag Canvas',
    category: 'Builder Kit',
    tag: 'div',
    icon: 'layout',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Builder Drag Canvas', {
        attrs: { 'data-builder-canvas': 'true' },
        styles: {
          'min-height': '260px',
          padding: '24px',
          background: '#0d0e12',
          border: '1px dashed #323642',
          'border-radius': '8px',
          display: 'flex',
          'flex-direction': 'column',
          gap: '12px',
        },
        children: [cardBox('Canvas Drop Zone', 'Attach app-builder-add-widget logic to drop cards or form controls here.')],
      }),
  },
  {
    id: 'builder-component-palette',
    label: 'Widget Component Drawer',
    category: 'Builder Kit',
    tag: 'aside',
    icon: 'blocks',
    canHaveChildren: true,
    createNode: () =>
      node('aside', 'Widget Component Drawer', {
        styles: {
          width: '260px',
          padding: '16px',
          background: '#0b0c10',
          border: '1px solid #21232b',
          'border-radius': '8px',
          display: 'grid',
          'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
          gap: '8px',
        },
        children: ['Header', 'Hero', 'Form', 'Pricing', 'Gallery', 'Footer'].map((item) =>
          node('button', `Add ${item}`, {
            text: `+ ${item}`,
            attrs: { type: 'button' },
            styles: {
              padding: '10px 8px',
              background: '#14161d',
              color: '#f3f4f6',
              border: '1px solid #21232b',
              'border-radius': '6px',
              'font-size': '12px',
              cursor: 'pointer',
            },
          })
        ),
      }),
  },
  {
    id: 'builder-inspector-bar',
    label: 'Widget Inspector Bar',
    category: 'Builder Kit',
    tag: 'div',
    icon: 'settings',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Widget Inspector Bar', {
        styles: {
          display: 'flex',
          'flex-wrap': 'wrap',
          gap: '10px',
          padding: '12px',
          background: '#0d0e12',
          border: '1px solid #21232b',
          'border-radius': '8px',
          'align-items': 'center',
        },
        children: [
          node('span', 'Label', { text: 'Style', styles: { 'font-size': '12px', color: '#9ca3af' } }),
          node('input', 'Padding Input', { attrs: { type: 'text', value: '16px', 'aria-label': 'Padding' }, styles: { width: '76px', padding: '6px 8px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '5px' } }),
          node('input', 'Color Swatch', { attrs: { type: 'color', value: '#3b82f6', 'aria-label': 'Fill color' }, styles: { width: '36px', height: '30px', border: 'none', background: 'transparent' } }),
        ],
      }),
  },
  {
    id: 'builder-theme-preset-bar',
    label: 'Theme Switcher Strip',
    category: 'Builder Kit',
    tag: 'div',
    icon: 'surface',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Theme Switcher Strip', {
        styles: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap' },
        children: ['Obsidian', 'Graphite', 'Light', 'Cobalt Accent'].map((t) =>
          node('button', t, {
            text: t,
            attrs: { type: 'button' },
            styles: { padding: '7px 12px', background: '#14161d', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px', 'font-size': '12px' },
          })
        ),
      }),
  },
  {
    id: 'builder-device-frame',
    label: 'Responsive Preview Shell',
    category: 'Builder Kit',
    tag: 'div',
    icon: 'desktop',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Responsive Preview Shell', {
        styles: { background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '10px', overflow: 'hidden' },
        children: [
          node('div', 'Shell Bar', {
            styles: { padding: '8px 14px', background: '#14161d', 'border-bottom': '1px solid #21232b', display: 'flex', 'justify-content': 'space-between', 'font-size': '12px', color: '#9ca3af' },
            children: [
              node('span', 'URL', { text: 'https://preview.example.com' }),
              node('span', 'Size', { text: '1280 x 800' }),
            ],
          }),
          node('div', 'Frame Body', { text: 'Drop preview content here', styles: { padding: '24px', color: '#9ca3af', 'font-size': '13px' } }),
        ],
      }),
  },
  {
    id: 'builder-domain-check-row',
    label: 'Domain Availability Search Row',
    category: 'Builder Kit',
    tag: 'form',
    icon: 'globe',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'Domain Availability Search Row', {
        styles: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap', padding: '8px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [
          node('input', 'Domain Input', { attrs: { type: 'text', placeholder: 'Search domain (e.g. acme.com)' }, styles: { flex: '1', 'min-width': '220px', padding: '10px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
          node('button', 'Check Availability', { text: 'Check Domain', attrs: { type: 'submit' }, styles: { padding: '10px 18px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },

  // Platforms & Apps (7)
  {
    id: 'plat-wa-chat-bubble',
    label: 'Direct Message Bubble',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'message',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Message Bubble', {
        styles: { 'max-width': '340px', padding: '10px 14px', background: '#064e3b', color: '#ecfdf5', 'border-radius': '10px', display: 'flex', 'flex-direction': 'column', gap: '4px' },
        children: [
          node('p', 'Message Body', { text: 'Order #4021 has shipped via express courier.', styles: { margin: '0', 'font-size': '13.5px' } }),
          node('span', 'Timestamp', { text: '14:22 Delivered', styles: { 'font-size': '10.5px', color: '#a7f3d0', 'align-self': 'flex-end' } }),
        ],
      }),
  },
  {
    id: 'plat-notification-toast-item',
    label: 'App Notification Row',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'bell',
    canHaveChildren: true,
    createNode: () => cardBox('Deployment Completed', 'Production build v2.0.0 passed edge health checks 2m ago.', 'View Log'),
  },
  {
    id: 'plat-search-omnibox',
    label: 'Clean Web Search Bar',
    category: 'Platforms & Apps',
    tag: 'form',
    icon: 'search',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'Web Search Bar', {
        styles: { display: 'flex', gap: '8px', 'max-width': '620px', width: '100%', padding: '6px', background: '#0d0e12', border: '1px solid #323642', 'border-radius': '999px' },
        children: [
          node('input', 'Search Query', { attrs: { type: 'search', placeholder: 'Search pages, products, or docs...' }, styles: { flex: '1', padding: '8px 14px', background: 'transparent', color: '#f3f4f6', border: 'none', outline: 'none' } }),
          node('button', 'Search Button', { text: 'Search', attrs: { type: 'submit' }, styles: { padding: '8px 18px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '999px', 'font-size': '13px', cursor: 'pointer' } }),
        ],
      }),
  },
  {
    id: 'plat-mail-message-row',
    label: 'Inbox Message Row',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'mail',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Inbox Row', {
        styles: { display: 'grid', 'grid-template-columns': '160px 1fr auto', gap: '12px', padding: '12px 14px', background: '#0d0e12', 'border-bottom': '1px solid #21232b', 'align-items': 'center' },
        children: [
          node('span', 'Sender', { text: 'Billing Desk', styles: { 'font-weight': '600', 'font-size': '13px', color: '#f3f4f6' } }),
          node('span', 'Subject', { text: 'Monthly invoice receipt and PDF statement attached', styles: { 'font-size': '13px', color: '#9ca3af' } }),
          node('span', 'Time', { text: '10:42 AM', styles: { 'font-size': '11.5px', color: '#9ca3af' } }),
        ],
      }),
  },
  {
    id: 'plat-store-location-card',
    label: 'Store Location Card',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'globe',
    canHaveChildren: true,
    createNode: () => cardBox('Downtown Flagship Store', '420 Market St, Suite 100 | Open daily 09:00 - 20:00 | In-stock pickup', 'Get Directions'),
  },
  {
    id: 'plat-book-chapter-header',
    label: 'Story / Chapter Header',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'book',
    canHaveChildren: true,
    createNode: () => cardBox('Chapter 1: Harbor Lights', '3,420 words | 12 min read | Saved to reading shelf', 'Bookmark Chapter'),
  },
  {
    id: 'plat-dns-record-row',
    label: 'DNS Record Table Row',
    category: 'Platforms & Apps',
    tag: 'div',
    icon: 'server',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'DNS Record Row', {
        styles: { display: 'grid', 'grid-template-columns': '70px 140px 1fr 80px', gap: '10px', padding: '10px 12px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '6px', 'font-family': 'ui-monospace, monospace', 'font-size': '12px' },
        children: [
          node('span', 'Type', { text: 'CNAME', styles: { color: '#60a5fa', 'font-weight': '600' } }),
          node('span', 'Host', { text: 'www', styles: { color: '#f3f4f6' } }),
          node('span', 'Target', { text: 'edge.example.com', styles: { color: '#9ca3af' } }),
          node('span', 'TTL', { text: 'Auto', styles: { color: '#10b981' } }),
        ],
      }),
  },

  // Commerce (Currency, Wallet, Coupons, Cards) (4)
  {
    id: 'comm-currency-switcher',
    label: 'Currency Switcher Pill',
    category: 'Commerce',
    tag: 'select',
    icon: 'cart',
    canHaveChildren: false,
    createNode: () =>
      node('select', 'Currency Selector', {
        attrs: { 'aria-label': 'Currency' },
        styles: { padding: '8px 12px', background: '#0d0e12', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px', 'font-size': '13px' },
        children: ['USD ($)', 'EUR (€)', 'GBP (£)', 'PHP (₱)', 'JPY (¥)'].map((cur) =>
          node('option', cur, { text: cur, attrs: { value: cur.slice(0, 3) } })
        ),
      }),
  },
  {
    id: 'comm-wallet-card',
    label: 'Digital Wallet Balance Card',
    category: 'Commerce',
    tag: 'div',
    icon: 'metric',
    canHaveChildren: true,
    createNode: () => cardBox('Account Wallet Balance', 'Available credits: $240.00 USD | Ready for instant checkout', 'Add Funds'),
  },
  {
    id: 'comm-coupon-apply-bar',
    label: 'Coupon Promo Code Input',
    category: 'Commerce',
    tag: 'form',
    icon: 'badge',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'Coupon Code Form', {
        styles: { display: 'flex', gap: '8px', 'align-items': 'center' },
        children: [
          node('input', 'Promo Code', { attrs: { type: 'text', placeholder: 'Enter coupon code (SAVE20)' }, styles: { flex: '1', padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
          node('button', 'Apply Coupon', { text: 'Apply', attrs: { type: 'submit' }, styles: { padding: '9px 16px', background: '#10b981', color: '#08080a', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },
  {
    id: 'comm-card-tokenized-form',
    label: 'Payment Card Form (PCI-Safe)',
    category: 'Commerce',
    tag: 'form',
    icon: 'shield',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'Tokenized Checkout Form', {
        styles: { padding: '18px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '10px', 'max-width': '420px' },
        children: [
          node('h3', 'Title', { text: 'Payment Details', styles: { margin: '0', 'font-size': '16px', color: '#f3f4f6' } }),
          node('input', 'Cardholder Name', { attrs: { type: 'text', placeholder: 'Name on card', autocomplete: 'cc-name' }, styles: { padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
          node('input', 'Card Number', { attrs: { type: 'text', placeholder: '0000 0000 0000 0000', inputmode: 'numeric', autocomplete: 'cc-number' }, styles: { padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
          node('div', 'Expiry & CVC', {
            styles: { display: 'grid', 'grid-template-columns': '1fr 1fr', gap: '8px' },
            children: [
              node('input', 'Expiry', { attrs: { type: 'text', placeholder: 'MM / YY', autocomplete: 'cc-exp' }, styles: { padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
              node('input', 'Security Code', { attrs: { type: 'text', placeholder: 'CVC', autocomplete: 'cc-csc' }, styles: { padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
            ],
          }),
          node('button', 'Create Checkout Session', { text: 'Continue to Encrypted Checkout', attrs: { type: 'submit' }, styles: { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },

  // AI & LLM (BYOK) (4)
  {
    id: 'ai-byok-chat-box',
    label: 'AI Chat Interface (BYOK)',
    category: 'AI & LLM',
    tag: 'div',
    icon: 'flash',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'AI Chat Box', {
        styles: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '10px' },
        children: [
          node('div', 'Chat Feed', { text: 'Responses appear here once connected to a BYOK endpoint.', styles: { padding: '12px', background: '#08080a', border: '1px solid #181a22', 'border-radius': '6px', 'min-height': '84px', 'font-size': '13px', color: '#9ca3af' } }),
          node('div', 'Prompt Bar', {
            styles: { display: 'flex', gap: '8px' },
            children: [
              node('input', 'Prompt Input', { attrs: { type: 'text', placeholder: 'Ask a question...' }, styles: { flex: '1', padding: '9px 12px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px' } }),
              node('button', 'Send Prompt', { text: 'Send', attrs: { type: 'button' }, styles: { padding: '9px 16px', background: '#7c3aed', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
            ],
          }),
        ],
      }),
  },
  {
    id: 'ai-command-palette-bar',
    label: 'Command Palette Input',
    category: 'AI & LLM',
    tag: 'div',
    icon: 'terminal',
    canHaveChildren: true,
    createNode: () => cardBox('Command Bar (Ctrl+K)', 'Wire llm-classify-intent or llm-prompt-template to route commands.', 'Run Command'),
  },
  {
    id: 'ai-doc-summary-card',
    label: 'Article Summary Drawer',
    category: 'AI & LLM',
    tag: 'div',
    icon: 'quote',
    canHaveChildren: true,
    createNode: () => cardBox('Key Points Summary', 'Click Generate to summarize the main article container via your endpoint.', 'Summarize Page'),
  },
  {
    id: 'ai-rag-results-list',
    label: 'Knowledge Base Search Card',
    category: 'AI & LLM',
    tag: 'div',
    icon: 'search',
    canHaveChildren: true,
    createNode: () => cardBox('Documentation Results', 'Indexed guides and API snippets appear in this list.', 'Open Doc'),
  },

  // Auth & Security (2)
  {
    id: 'sec-turnstile-box',
    label: 'Cloudflare Turnstile Mount',
    category: 'Auth & Security',
    tag: 'div',
    icon: 'shield',
    canHaveChildren: false,
    createNode: () =>
      node('div', 'Turnstile Verification', {
        attrs: { 'data-cf-turnstile': 'true' },
        styles: { padding: '14px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '6px', color: '#9ca3af', 'font-size': '12.5px' },
        children: [node('span', 'Status', { text: 'Turnstile verification loads here on publish.' })],
      }),
  },
  {
    id: 'sec-mfa-otp-box',
    label: 'MFA 6-Digit Code Form',
    category: 'Auth & Security',
    tag: 'form',
    icon: 'lock',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'MFA Verification', {
        styles: { display: 'flex', gap: '8px', 'align-items': 'center', padding: '12px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [
          node('input', '6-Digit Code', { attrs: { type: 'text', maxlength: '6', inputmode: 'numeric', placeholder: '000000' }, styles: { width: '120px', 'text-align': 'center', 'letter-spacing': '0.2em', padding: '9px', background: '#08080a', color: '#f3f4f6', border: '1px solid #21232b', 'border-radius': '6px', 'font-family': 'ui-monospace, monospace' } }),
          node('button', 'Verify Code', { text: 'Verify MFA', attrs: { type: 'submit' }, styles: { padding: '9px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },
  // Editorial, Forum, Wattpad & Custom Dialog Blocks (8)
  {
    id: 'editorial-clap-bar',
    label: 'Editorial Clap & Save Bar',
    category: 'Social & Content',
    tag: 'div',
    icon: 'heart',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Editorial Clap Bar', {
        attrs: { 'data-editorial-action-bar': 'true' },
        styles: {
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'space-between',
          padding: '12px 16px',
          'border-top': '1px solid #21232b',
          'border-bottom': '1px solid #21232b',
          gap: '12px',
        },
        children: [
          node('button', 'Clap Button', {
            text: 'Clap (412)',
            attrs: { type: 'button', 'data-clap-count': '412' },
            styles: {
              padding: '7px 14px',
              background: '#1a8917',
              color: '#ffffff',
              border: 'none',
              'border-radius': '999px',
              'font-size': '13px',
              'font-weight': '600',
              cursor: 'pointer',
            },
          }),
          node('button', 'Save to Reading List', {
            text: 'Save story',
            attrs: { type: 'button' },
            styles: {
              padding: '7px 14px',
              background: 'transparent',
              color: '#e5e7eb',
              border: '1px solid #323642',
              'border-radius': '999px',
              'font-size': '13px',
              cursor: 'pointer',
            },
          }),
        ],
      }),
  },
  {
    id: 'editorial-byline',
    label: 'Editorial Author Byline',
    category: 'Social & Content',
    tag: 'div',
    icon: 'users',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Author Byline', {
        styles: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '12px', 'flex-wrap': 'wrap' },
        children: [
          node('div', 'Author Name & Meta', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '2px' },
            children: [
              node('strong', 'Author', { text: 'Maya Lin in Systems Dispatch', styles: { 'font-size': '14px', color: '#f3f4f6' } }),
              node('span', 'Read Time', { text: '7 min read | Nov 28', styles: { 'font-size': '12.5px', color: '#9ca3af' } }),
            ],
          }),
          node('button', 'Follow Author', {
            text: 'Follow',
            attrs: { type: 'button' },
            styles: { padding: '6px 14px', background: 'transparent', color: '#22c55e', border: '1px solid #22c55e', 'border-radius': '999px', 'font-size': '12.5px', cursor: 'pointer' },
          }),
        ],
      }),
  },
  {
    id: 'editorial-reading-progress',
    label: 'Reading Progress Strip',
    category: 'Interactive',
    tag: 'div',
    icon: 'progress-bar',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Reading Progress Track', {
        styles: { width: '100%', height: '4px', background: '#21232b', 'border-radius': '999px', overflow: 'hidden' },
        children: [
          node('div', 'Reading Progress Fill', {
            styles: { width: '42%', height: '100%', background: '#1a8917' },
          }),
        ],
      }),
  },
  {
    id: 'forum-vote-thread',
    label: 'Forum Thread & Upvote Row',
    category: 'Social & Content',
    tag: 'article',
    icon: 'up',
    canHaveChildren: true,
    createNode: () =>
      node('article', 'Forum Thread Row', {
        styles: {
          display: 'flex',
          gap: '14px',
          padding: '16px',
          background: '#0d0e12',
          border: '1px solid #21232b',
          'border-radius': '8px',
          'align-items': 'flex-start',
        },
        children: [
          node('button', 'Upvote Thread', {
            text: '84 votes',
            attrs: { type: 'button', 'data-forum-votes': '84' },
            styles: {
              padding: '8px 12px',
              background: '#14161d',
              color: '#f3f4f6',
              border: '1px solid #323642',
              'border-radius': '6px',
              'font-size': '12px',
              'font-weight': '600',
              cursor: 'pointer',
              'flex-shrink': '0',
            },
          }),
          node('div', 'Thread Body', {
            styles: { display: 'flex', 'flex-direction': 'column', gap: '6px' },
            children: [
              node('h3', 'Thread Title', { text: 'Benchmarks: SQLite WAL mode vs IndexedDB for 50k records', styles: { margin: '0', 'font-size': '16px', color: '#f3f4f6' } }),
              node('p', 'Thread Excerpt', { text: 'Posted by David Park in Engineering (14 replies)', styles: { margin: '0', 'font-size': '13px', color: '#9ca3af' } }),
            ],
          }),
        ],
      }),
  },
  {
    id: 'forum-reply-composer',
    label: 'Forum Reply Composer',
    category: 'Social & Content',
    tag: 'form',
    icon: 'message',
    canHaveChildren: true,
    createNode: () =>
      node('form', 'Forum Reply Form', {
        attrs: { action: '#reply' },
        styles: { display: 'flex', 'flex-direction': 'column', gap: '10px', padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [
          node('input', 'Display Name', { attrs: { type: 'text', name: 'author', placeholder: 'Your name', 'aria-label': 'Your name' }, styles: { padding: '9px 12px', background: '#111318', color: '#f3f4f6', border: '1px solid #323642', 'border-radius': '6px' } }),
          node('textarea', 'Reply Content', { attrs: { name: 'reply', rows: '3', placeholder: 'Write a constructive reply...', 'aria-label': 'Reply content' }, styles: { padding: '10px 12px', background: '#111318', color: '#f3f4f6', border: '1px solid #323642', 'border-radius': '6px' } }),
          node('button', 'Post Reply', { text: 'Post Reply', attrs: { type: 'submit' }, styles: { 'align-self': 'flex-end', padding: '8px 16px', background: '#1a8917', color: '#ffffff', border: 'none', 'border-radius': '999px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },
  {
    id: 'wattpad-chapter-card',
    label: 'Serialized Book Shelf Card',
    category: 'Platforms & Apps',
    tag: 'article',
    icon: 'book',
    canHaveChildren: true,
    createNode: () =>
      node('article', 'Serialized Story Card', {
        styles: {
          padding: '18px',
          background: '#0d0e12',
          border: '1px solid #21232b',
          'border-radius': '8px',
          display: 'flex',
          'flex-direction': 'column',
          gap: '8px',
        },
        children: [
          node('span', 'Genre Label', { text: 'Mystery | Ongoing', styles: { 'font-size': '11.5px', color: '#fb923c', 'font-weight': '600' } }),
          node('h3', 'Book Title', { text: 'Harbor Lights & Clockwork', styles: { margin: '0', 'font-size': '17px', color: '#f3f4f6' } }),
          node('p', 'Book Blurb', { text: 'By Nadia Reyes | 128.4K reads | 14 chapters', styles: { margin: '0', 'font-size': '13px', color: '#9ca3af' } }),
          node('button', 'Start Chapter 1', { text: 'Read Chapter 1', attrs: { type: 'button' }, styles: { 'align-self': 'flex-start', padding: '7px 14px', background: '#c2410c', color: '#ffffff', border: 'none', 'border-radius': '999px', 'font-size': '12.5px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },
  {
    id: 'wattpad-chapter-nav',
    label: 'Chapter Navigation Strip',
    category: 'Navigation',
    tag: 'div',
    icon: 'layers',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Chapter Switcher Bar', {
        styles: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', gap: '12px', padding: '12px 16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px' },
        children: [
          node('button', 'Previous Chapter', { text: 'Previous Chapter', attrs: { type: 'button' }, styles: { padding: '7px 14px', background: '#14161d', color: '#f3f4f6', border: '1px solid #323642', 'border-radius': '6px', cursor: 'pointer' } }),
          node('span', 'Chapter Indicator', { text: 'Chapter 1 of 14', styles: { 'font-size': '13px', color: '#d1d5db' } }),
          node('button', 'Next Chapter', { text: 'Next Chapter', attrs: { type: 'button' }, styles: { padding: '7px 14px', background: '#c2410c', color: '#ffffff', border: 'none', 'border-radius': '6px', 'font-weight': '600', cursor: 'pointer' } }),
        ],
      }),
  },
  {
    id: 'custom-dialog-shell',
    label: 'Custom Dialog Overlay',
    category: 'Interactive',
    tag: 'div',
    icon: 'alert',
    canHaveChildren: true,
    createNode: () =>
      node('div', 'Custom Dialog Backdrop', {
        attrs: { class: 'kaalon-custom-dialog-backdrop', role: 'dialog', hidden: 'hidden' },
        children: [
          node('div', 'Dialog Box', {
            attrs: { class: 'kaalon-custom-dialog' },
            children: [
              node('h3', 'Dialog Heading', { text: 'Modal Title', styles: { margin: '0 0 8px', 'font-size': '18px' } }),
              node('p', 'Dialog Body', { text: 'Configure this modal via UI Chrome Designer and trigger it with ui-open-custom-dialog.', styles: { margin: '0 0 16px', 'font-size': '14px' } }),
              node('button', 'Close Dialog', { text: 'Close', attrs: { type: 'button', 'data-kaalon-close-dialog': 'true' }, styles: { padding: '8px 16px', background: '#2563eb', color: '#ffffff', border: 'none', 'border-radius': '6px', cursor: 'pointer' } }),
            ],
          }),
        ],
      }),
  },
];

export const PLATFORM_SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    id: 'sec-builder-studio-kit',
    label: 'Visual Page Builder Workbench',
    category: 'Builder Kit',
    summary: 'Complete white-label builder workspace with sidebar widget drawer, drop stage, and live preview bar.',
    createNode: () =>
      wrapSection('Website Builder Workbench', [
        headingRow('Visual Page Builder Kit', 'Embed an editable layout canvas and component library directly inside your product.'),
        node('div', 'Builder Grid', {
          styles: { display: 'grid', 'grid-template-columns': '240px 1fr', gap: '16px', 'align-items': 'start' },
          children: [
            PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'builder-component-palette')!.createNode(),
            PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'builder-canvas-stage')!.createNode(),
          ],
        }),
      ]),
  },
  {
    id: 'sec-registrar-domain-hub',
    label: 'Domain Registrar & DNS Console',
    category: 'Platforms & Apps',
    summary: 'Domain availability lookup, TLD pricing row, and DNS record editor.',
    createNode: () =>
      wrapSection('Domain Registrar Console', [
        headingRow('Register Domains & Manage DNS', 'Search domain availability, configure nameservers, and manage edge DNS records.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'builder-domain-check-row')!.createNode(),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-dns-record-row')!.createNode(),
      ]),
  },
  {
    id: 'sec-google-search-portal',
    label: 'Search Portal & Instant Index',
    category: 'Platforms & Apps',
    summary: 'Clean web search portal with filterable result cards and quick shortcuts.',
    createNode: () =>
      wrapSection('Search Portal', [
        headingRow('Directory & Knowledge Search', 'Instant page search and categorized links in a high-contrast shell.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-search-omnibox')!.createNode(),
        node('div', 'Search Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' },
          children: [
            cardBox('Getting Started', 'Setup guide, project config, and hosting checklist.'),
            cardBox('API & Logic', 'Connect REST endpoints, databases, and Edge Workers.'),
            cardBox('Security Audit', 'Scan headers, links, forms, and live endpoints.'),
          ],
        }),
      ]),
  },
  {
    id: 'sec-gmail-inbox-workspace',
    label: 'Cloud Mail & Inbox Client',
    category: 'Platforms & Apps',
    summary: 'Two-pane inbox layout with folder sidebar, thread rows, and compose bar.',
    createNode: () =>
      wrapSection('Mail Inbox Workspace', [
        headingRow('Inbox & Support Queue', 'Organize customer emails, receipts, and account notifications.'),
        node('div', 'Inbox Shell', {
          styles: { display: 'grid', 'grid-template-columns': '200px 1fr', gap: '14px' },
          children: [
            cardBox('Folders', 'Inbox (12) | Starred | Sent | Drafts | Archive', 'Compose'),
            node('div', 'Thread List', {
              styles: { border: '1px solid #21232b', 'border-radius': '8px', overflow: 'hidden' },
              children: [
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-mail-message-row')!.createNode(),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-mail-message-row')!.createNode(),
              ],
            }),
          ],
        }),
      ]),
  },
  {
    id: 'sec-whatsapp-messaging-hub',
    label: 'Team Messaging & Support Chat Hub',
    category: 'Platforms & Apps',
    summary: 'Conversation list beside a live message thread and composer input.',
    createNode: () =>
      wrapSection('Messaging Workspace', [
        headingRow('Customer & Team Messaging', 'Support threads wired to webhook or WebSocket logic blocks.'),
        node('div', 'Chat Split', {
          styles: { display: 'grid', 'grid-template-columns': '250px 1fr', gap: '14px' },
          children: [
            cardBox('Active Threads', 'Order Support | VIP Accounts | Engineering Desk'),
            node('div', 'Thread Pane', {
              styles: { padding: '16px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-wa-chat-bubble')!.createNode(),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'ai-byok-chat-box')!.createNode().children[1],
              ],
            }),
          ],
        }),
      ]),
  },
  {
    id: 'sec-store-locator-grid',
    label: 'Interactive Store & Branch Locator',
    category: 'Platforms & Apps',
    summary: 'Searchable store directory with hours, stock status, and region filter.',
    createNode: () =>
      wrapSection('Store Locator', [
        headingRow('Find a Location Near You', 'Filter stores by city, ZIP code, or available pickup services.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-search-omnibox')!.createNode(),
        node('div', 'Store Cards', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
          children: [
            cardBox('San Francisco — Market St', 'Open 09:00 - 20:00 | Same-day pickup', 'Directions'),
            cardBox('New York — SoHo', 'Open 10:00 - 21:00 | Returns & repairs', 'Directions'),
            cardBox('London — Shoreditch', 'Open 09:30 - 19:30 | Demo lounge', 'Directions'),
          ],
        }),
      ]),
  },
  {
    id: 'sec-wattpad-reader-writer',
    label: 'Serialized Book Reader & Chapter Studio',
    category: 'Platforms & Apps',
    summary: 'Split chapter table-of-contents, distraction-free reader/composer, and bookmark persistence.',
    createNode: () =>
      wrapSection('Book Reader & Writer Studio', [
        headingRow('Serial Fiction & Documentation Reader', 'Publish serialized chapters, save reader bookmarks, and manage drafts.'),
        node('div', 'Reader Grid', {
          styles: { display: 'grid', 'grid-template-columns': '240px 1fr', gap: '16px' },
          children: [
            cardBox('Table of Contents', 'Ch. 1: Harbor Lights | Ch. 2: Cold Tide | Ch. 3: Signal'),
            node('div', 'Chapter Pane', {
              styles: { padding: '20px', background: '#0d0e12', border: '1px solid #21232b', 'border-radius': '8px', display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'plat-book-chapter-header')!.createNode(),
                node('p', 'Chapter Body', { text: 'Type or bind chapter paragraphs here using app-book-chapter-load and app-book-bookmark-save logic blocks.', styles: { margin: '0', 'font-size': '15px', 'line-height': '1.75', color: '#e5e7eb' } }),
              ],
            }),
          ],
        }),
      ]),
  },
  {
    id: 'sec-wallet-currency-checkout',
    label: 'Multi-Currency Wallet, Coupons & Card Checkout',
    category: 'Commerce & Shop',
    summary: 'Combined wallet balance, FX currency switcher, coupon code bar, and PCI-safe tokenized card form.',
    createNode: () =>
      wrapSection('Wallet, Currency & Checkout', [
        headingRow('Billing, Wallet & Promo Checkout', 'Supports multi-currency conversion, wallet balances, and hosted payment tokens.'),
        node('div', 'Commerce Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', 'align-items': 'start' },
          children: [
            node('div', 'Left Column', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'comm-currency-switcher')!.createNode(),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'comm-wallet-card')!.createNode(),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'comm-coupon-apply-bar')!.createNode(),
              ],
            }),
            PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'comm-card-tokenized-form')!.createNode(),
          ],
        }),
      ]),
  },
  {
    id: 'sec-byok-ai-workspace',
    label: 'BYOK AI Assistant Workspace',
    category: 'AI & LLM',
    summary: 'Clean AI assistant chat + docs RAG layout wired to user-supplied API keys.',
    createNode: () =>
      wrapSection('AI Assistant Workspace', [
        headingRow('Bring-Your-Own-Key AI Workspace', 'Visitors or signed-in users bring their own API key and strict request caps.'),
        node('div', 'AI Split', {
          styles: { display: 'grid', 'grid-template-columns': '1.4fr 1fr', gap: '16px', 'align-items': 'start' },
          children: [
            PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'ai-byok-chat-box')!.createNode(),
            node('div', 'AI Sidebar', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'ai-doc-summary-card')!.createNode(),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'ai-rag-results-list')!.createNode(),
              ],
            }),
          ],
        }),
      ]),
  },
  {
    id: 'sec-cloudflare-security-gate',
    label: 'Cloudflare Turnstile & MFA Security Gate',
    category: 'Auth & Account',
    summary: 'Account verification block combining 6-digit MFA input and Cloudflare Turnstile challenge mount.',
    createNode: () =>
      wrapSection('Security Verification Gate', [
        headingRow('Account Protection & Bot Verification', 'Enforces Turnstile human checks and MFA codes before protected actions.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'sec-mfa-otp-box')!.createNode(),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'sec-turnstile-box')!.createNode(),
      ]),
  },
  {
    id: 'sec-medium-editorial-feed',
    label: 'Editorial Publication Story Feed',
    category: 'Social & Community',
    summary: 'Two-column editorial publication feed with topic tabs, author bylines, bookmarks, and staff picks sidebar.',
    createNode: () =>
      wrapSection('Editorial Publication Story Feed', [
        headingRow('Editorial Story Feed', 'Publish long-form essays with topic tabs, reading time metadata, and saved reading lists.'),
        node('div', 'Editorial Grid', {
          styles: { display: 'grid', 'grid-template-columns': '2fr 1fr', gap: '20px', 'align-items': 'start' },
          children: [
            node('div', 'Stories Column', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                cardBox('Why Local-First Software Feels Faster', 'Maya Lin in Systems Dispatch | 7 min read | Engineering', 'Read essay'),
                cardBox('Typography That Gets Out of the Way', 'Daniel Okafor in Type & Grid | 5 min read | Design', 'Read essay'),
              ],
            }),
            node('div', 'Editorial Sidebar', {
              styles: { display: 'flex', 'flex-direction': 'column', gap: '12px' },
              children: [
                cardBox('Staff Picks', 'Curated essays across Engineering, Design, and Systems.'),
                PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'editorial-clap-bar')!.createNode(),
              ],
            }),
          ],
        }),
      ]),
  },
  {
    id: 'sec-medium-story-reader',
    label: 'Long-Form Editorial Article Reader',
    category: 'Content',
    summary: 'Centered 680px serif reading column with reading progress bar, author follow bar, applause, and reader responses.',
    createNode: () =>
      wrapSection('Long-Form Article Reader', [
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'editorial-reading-progress')!.createNode(),
        headingRow('Why Local-First Software Feels Faster Than Cloud Apps', 'Reading from memory and background sync removes waiting from everyday tools.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'editorial-byline')!.createNode(),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'editorial-clap-bar')!.createNode(),
        node('p', 'Article Body', {
          text: 'Most web software puts an HTTP round-trip between a user click and a screen update. Local-first apps read straight from memory and sync asynchronously.',
          styles: { margin: '0', 'font-size': '17px', 'line-height': '1.75', color: '#e5e7eb', 'font-family': 'Georgia, serif' },
        }),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'forum-reply-composer')!.createNode(),
      ]),
  },
  {
    id: 'sec-medium-writer-studio',
    label: 'Distraction-Free Story & Chapter Writer',
    category: 'Social & Community',
    summary: 'Editorial composer supporting long-form articles, forum threads, and serialized book chapters.',
    createNode: () =>
      wrapSection('Distraction-Free Story Writer', [
        headingRow('Write & Publish', 'Draft essays, forum topics, or new fiction chapters with instant local autosave.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'forum-reply-composer')!.createNode(),
      ]),
  },
  {
    id: 'sec-forum-community-hub',
    label: 'Community Discussion Forum Hub',
    category: 'Social & Community',
    summary: 'Category-filtered discussion board with upvote counters, thread summaries, and inline reply composer.',
    createNode: () =>
      wrapSection('Community Discussion Forum Hub', [
        headingRow('Community Discussions', 'Vote on technical threads, filter by category, and post replies.'),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'forum-vote-thread')!.createNode(),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'forum-reply-composer')!.createNode(),
      ]),
  },
  {
    id: 'sec-wattpad-serialized-shelf',
    label: 'Serialized Fiction Shelf',
    category: 'Platforms & Apps',
    summary: 'Book shelf grid with read/vote counts paired with chapter navigation controls.',
    createNode: () =>
      wrapSection('Serialized Fiction Shelf', [
        headingRow('Serialized Fiction & Chapters', 'Browse multi-chapter books, save to your shelf, and read chapter by chapter.'),
        node('div', 'Shelf Grid', {
          styles: { display: 'grid', 'grid-template-columns': 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' },
          children: [
            PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'wattpad-chapter-card')!.createNode(),
            cardBox('The Glass Botanist of Kyoto', 'Ren Sato | Speculative Fiction | 18 Chapters | Completed', 'Read Book'),
          ],
        }),
        PLATFORM_BLOCK_DEFINITIONS.find((b) => b.id === 'wattpad-chapter-nav')!.createNode(),
      ]),
  },
];
