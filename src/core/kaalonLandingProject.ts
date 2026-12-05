import { KAALON_LOGO_SVG_STRING } from '../ui/brandLogo';
import { createNodeId } from './blocks';
import type { CanvasNode, KaalonProject } from './types';

function makeBtn(text: string, href: string, primary: boolean, id?: string): CanvasNode {
  return {
    id: id ?? createNodeId('btn'),
    tag: 'a',
    label: text,
    text,
    attrs: { href },
    styles: {
      desktop: {
        display: 'inline-flex',
        'align-items': 'center',
        'justify-content': 'center',
        height: '44px',
        padding: '0 22px',
        background: primary ? '#3b82f6' : '#14161d',
        color: primary ? '#ffffff' : '#f3f4f6',
        border: primary ? 'none' : '1px solid #323642',
        'border-radius': '6px',
        'font-size': '14px',
        'font-weight': '500',
        'text-decoration': 'none',
        cursor: 'pointer',
      },
    },
    motion: {
      transition: 'transform 150ms ease, background 150ms ease',
      hoverTransform: 'translateY(-1px)',
      hoverBg: primary ? '#2563eb' : '#1b1e28',
    },
    children: [],
  };
}

function makeFeatureCard(title: string, desc: string): CanvasNode {
  return {
    id: createNodeId('fcard'),
    tag: 'div',
    label: title,
    attrs: {},
    styles: {
      desktop: {
        padding: '24px',
        background: '#0d0e12',
        border: '1px solid #21232b',
        'border-radius': '8px',
        display: 'flex',
        'flex-direction': 'column',
        gap: '10px',
      },
    },
    children: [
      {
        id: createNodeId('fh3'),
        tag: 'h3',
        label: 'Feature Title',
        text: title,
        attrs: {},
        styles: {
          desktop: {
            margin: '0',
            'font-size': '17px',
            'font-weight': '600',
            'letter-spacing': '-0.01em',
            color: '#f3f4f6',
          },
        },
        children: [],
      },
      {
        id: createNodeId('fp'),
        tag: 'p',
        label: 'Feature Description',
        text: desc,
        attrs: {},
        styles: {
          desktop: {
            margin: '0',
            'font-size': '14px',
            'line-height': '1.6',
            color: '#9ca3af',
          },
        },
        children: [],
      },
    ],
  };
}

function makeFaqItem(q: string, a: string, open = false): CanvasNode {
  return {
    id: createNodeId('faqitem'),
    tag: 'details',
    label: q,
    attrs: open ? { open: '' } : {},
    styles: {
      desktop: {
        padding: '18px 20px',
        background: '#0d0e12',
        border: '1px solid #21232b',
        'border-radius': '8px',
      },
    },
    children: [
      {
        id: createNodeId('faqs'),
        tag: 'summary',
        label: 'Question',
        text: q,
        attrs: {},
        styles: {
          desktop: {
            'font-size': '15px',
            'font-weight': '600',
            color: '#f3f4f6',
            cursor: 'pointer',
          },
        },
        children: [],
      },
      {
        id: createNodeId('faqa'),
        tag: 'p',
        label: 'Answer',
        text: a,
        attrs: {},
        styles: {
          desktop: {
            margin: '10px 0 0',
            'font-size': '14px',
            'line-height': '1.6',
            color: '#9ca3af',
          },
        },
        children: [],
      },
    ],
  };
}

export function createKaalonLandingProject(): KaalonProject {
  const now = new Date().toISOString();
  const bodyId = createNodeId('body');
  const rootTabWebId = 'kaalon-tab-web';
  const rootTabDeskId = 'kaalon-tab-desk';
  const panelSummaryId = 'kaalon-edition-summary';

  const navbar: CanvasNode = {
    id: createNodeId('nav'),
    tag: 'header',
    label: 'Site Header',
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        'border-bottom': '1px solid #181a22',
        background: '#0b0c10',
      },
    },
    children: [
      {
        id: createNodeId('navin'),
        tag: 'div',
        label: 'Header Container',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'space-between',
            gap: '20px',
          },
          mobile: { 'flex-wrap': 'wrap' },
        },
        children: [
          {
            id: createNodeId('brand'),
            tag: 'a',
            label: 'Kaalon Brand',
            attrs: { href: './index.html' },
            styles: {
              desktop: {
                display: 'inline-flex',
                'align-items': 'center',
                gap: '10px',
                'text-decoration': 'none',
                color: '#f3f4f6',
                'font-size': '16px',
                'font-weight': '600',
              },
            },
            children: [
              {
                id: createNodeId('logo'),
                tag: 'div',
                label: 'Kaalon Logo',
                attrs: { 'data-kaalon-custom-code': 'true' },
                customCode: {
                  html: KAALON_LOGO_SVG_STRING.replace('width="64" height="64"', 'width="32" height="32"'),
                  css: '',
                  js: '',
                },
                styles: {
                  desktop: {
                    display: 'inline-flex',
                    'align-items': 'center',
                    'justify-content': 'center',
                    width: '32px',
                    height: '32px',
                    'flex-shrink': '0',
                  },
                },
                children: [],
              },
              { id: createNodeId('bname'), tag: 'span', label: 'Brand Name', text: 'Kaalon', attrs: {}, styles: { desktop: {} }, children: [] },
            ],
          },
          {
            id: createNodeId('links'),
            tag: 'nav',
            label: 'Navigation Links',
            attrs: {},
            styles: {
              desktop: { display: 'flex', 'align-items': 'center', gap: '24px' },
              mobile: { gap: '14px' },
            },
            children: [
              { id: createNodeId('l1'), tag: 'a', label: 'Features', text: 'Features', attrs: { href: '#features' }, styles: { desktop: { 'font-size': '14px', color: '#9ca3af', 'text-decoration': 'none' } }, children: [] },
              { id: createNodeId('l2'), tag: 'a', label: 'Editions', text: 'Desktop & Web', attrs: { href: '#editions' }, styles: { desktop: { 'font-size': '14px', color: '#9ca3af', 'text-decoration': 'none' } }, children: [] },
              { id: createNodeId('l4'), tag: 'a', label: 'Academy', text: 'Academy', attrs: { href: '../course/index.html' }, styles: { desktop: { 'font-size': '14px', color: '#9ca3af', 'text-decoration': 'none' } }, children: [] },
              { id: createNodeId('l5'), tag: 'a', label: 'Help', text: 'Help & FAQ', attrs: { href: '../help/index.html' }, styles: { desktop: { 'font-size': '14px', color: '#9ca3af', 'text-decoration': 'none' } }, children: [] },
            ],
          },
          makeBtn('Open Web Studio', '../index.html', true),
        ],
      },
    ],
  };

  const hero: CanvasNode = {
    id: createNodeId('hero'),
    tag: 'section',
    label: 'Hero Section',
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        padding: '84px 24px 72px',
        'border-bottom': '1px solid #181a22',
      },
      mobile: { padding: '52px 20px 48px' },
    },
    motion: { animation: 'kaalon-fade-in', duration: '420ms' },
    children: [
      {
        id: createNodeId('heroin'),
        tag: 'div',
        label: 'Hero Container',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            display: 'grid',
            'grid-template-columns': '1fr 1.15fr',
            'align-items': 'center',
            gap: '48px',
          },
          tablet: { 'grid-template-columns': '1fr', gap: '36px' },
          mobile: { 'grid-template-columns': '1fr', gap: '28px' },
        },
        children: [
          {
            id: createNodeId('hcopy'),
            tag: 'div',
            label: 'Hero Copy',
            attrs: {},
            styles: {
              desktop: {
                display: 'flex',
                'flex-direction': 'column',
                'align-items': 'flex-start',
                gap: '18px',
              },
            },
            children: [
              {
                id: createNodeId('hh1'),
                tag: 'h1',
                label: 'Hero Headline',
                text: 'Open-source visual website builder for desktop and web',
                attrs: {},
                styles: {
                  desktop: {
                    margin: '0',
                    'font-size': '44px',
                    'font-weight': '600',
                    'line-height': '1.12',
                    'letter-spacing': '-0.03em',
                    color: '#f3f4f6',
                  },
                  mobile: { 'font-size': '32px' },
                },
                children: [],
              },
              {
                id: createNodeId('hp'),
                tag: 'p',
                label: 'Hero Lead',
                text: 'Build multi-page sites by dragging sections and elements, design custom vector logos in the built-in studio, wire visual logic blocks on desktop, and export clean HTML, CSS, and JavaScript.',
                attrs: {},
                styles: {
                  desktop: {
                    margin: '0',
                    'font-size': '16px',
                    'line-height': '1.65',
                    color: '#9ca3af',
                  },
                },
                children: [],
              },
              {
                id: createNodeId('hcta'),
                tag: 'div',
                label: 'Hero Actions',
                attrs: {},
                styles: {
                  desktop: {
                    display: 'flex',
                    gap: '12px',
                    'flex-wrap': 'wrap',
                    'margin-top': '6px',
                  },
                },
                children: [
                  makeBtn('Launch Web Studio', '../index.html', true),
                  makeBtn('Explore Features', '#features', false),
                ],
              },
            ],
          },
          {
            id: createNodeId('previewframe'),
            tag: 'div',
            label: 'Studio Workspace Preview',
            attrs: {},
            styles: {
              desktop: {
                background: '#0d0e12',
                border: '1px solid #21232b',
                'border-radius': '10px',
                overflow: 'hidden',
              },
            },
            children: [
              {
                id: createNodeId('prevbar'),
                tag: 'div',
                label: 'Preview Topbar',
                attrs: {},
                styles: {
                  desktop: {
                    padding: '10px 14px',
                    background: '#0b0c10',
                    'border-bottom': '1px solid #21232b',
                    display: 'flex',
                    'align-items': 'center',
                    'justify-content': 'space-between',
                    'font-size': '12px',
                    color: '#9ca3af',
                  },
                },
                children: [
                  { id: createNodeId('pt1'), tag: 'span', label: 'Title', text: 'Kaalon Studio — index.html', attrs: {}, styles: { desktop: {} }, children: [] },
                  { id: createNodeId('pt2'), tag: 'span', label: 'Viewport', text: 'Desktop (100%)', attrs: { style: 'font-family: monospace;' }, styles: { desktop: {} }, children: [] },
                ],
              },
              {
                id: createNodeId('prevbody'),
                tag: 'div',
                label: 'Preview Canvas',
                attrs: {},
                styles: {
                  desktop: {
                    padding: '28px',
                    display: 'grid',
                    'grid-template-columns': '180px 1fr',
                    gap: '20px',
                    'min-height': '260px',
                  },
                  mobile: { 'grid-template-columns': '1fr' },
                },
                children: [
                  {
                    id: createNodeId('prevside'),
                    tag: 'div',
                    label: 'Sidebar Wire',
                    attrs: {},
                    styles: {
                      desktop: {
                        background: '#14161d',
                        border: '1px solid #21232b',
                        'border-radius': '6px',
                        padding: '14px',
                        display: 'flex',
                        'flex-direction': 'column',
                        gap: '8px',
                        'font-size': '12px',
                        color: '#9ca3af',
                      },
                    },
                    children: [
                      { id: createNodeId('ps1'), tag: 'div', label: 'Item', text: 'Sections & Blocks', attrs: {}, styles: { desktop: { color: '#f3f4f6', 'font-weight': '600' } }, children: [] },
                      { id: createNodeId('ps2'), tag: 'div', label: 'Item', text: 'Vector Logo Studio', attrs: {}, styles: { desktop: {} }, children: [] },
                      { id: createNodeId('ps3'), tag: 'div', label: 'Item', text: 'Visual Logic Blocks', attrs: {}, styles: { desktop: {} }, children: [] },
                      { id: createNodeId('ps4'), tag: 'div', label: 'Item', text: 'Code Guides', attrs: {}, styles: { desktop: {} }, children: [] },
                    ],
                  },
                  {
                    id: createNodeId('prevstage'),
                    tag: 'div',
                    label: 'Stage Wire',
                    attrs: {},
                    styles: {
                      desktop: {
                        background: '#08080a',
                        border: '1px solid #3b82f6',
                        'border-radius': '6px',
                        padding: '24px',
                        display: 'flex',
                        'flex-direction': 'column',
                        'justify-content': 'center',
                        gap: '10px',
                      },
                    },
                    children: [
                      { id: createNodeId('pw1'), tag: 'div', label: 'Stage H', text: 'Built with Kaalon itself', attrs: {}, styles: { desktop: { 'font-size': '18px', 'font-weight': '600', color: '#f3f4f6' } }, children: [] },
                      { id: createNodeId('pw2'), tag: 'div', label: 'Stage P', text: 'This landing page was compiled directly by Kaalon’s HTML, CSS, and JavaScript engine.', attrs: {}, styles: { desktop: { 'font-size': '13px', color: '#9ca3af', 'line-height': '1.5' } }, children: [] },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  const features: CanvasNode = {
    id: createNodeId('features'),
    tag: 'section',
    label: 'Features Grid',
    attrs: { id: 'features' },
    styles: {
      desktop: {
        width: '100%',
        padding: '72px 24px',
        'border-bottom': '1px solid #181a22',
      },
    },
    children: [
      {
        id: createNodeId('fwrap'),
        tag: 'div',
        label: 'Features Container',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            display: 'flex',
            'flex-direction': 'column',
            gap: '28px',
          },
        },
        children: [
          {
            id: createNodeId('fh2'),
            tag: 'h2',
            label: 'Features Heading',
            text: 'Everything included in Kaalon',
            attrs: {},
            styles: {
              desktop: {
                margin: '0',
                'font-size': '30px',
                'font-weight': '600',
                'letter-spacing': '-0.02em',
                color: '#f3f4f6',
              },
            },
            children: [],
          },
          {
            id: createNodeId('fgrid'),
            tag: 'div',
            label: 'Capabilities Grid',
            attrs: {},
            styles: {
              desktop: {
                display: 'grid',
                'grid-template-columns': 'repeat(3, minmax(0, 1fr))',
                gap: '20px',
              },
              tablet: { 'grid-template-columns': 'repeat(2, minmax(0, 1fr))' },
              mobile: { 'grid-template-columns': '1fr' },
            },
            children: [
              makeFeatureCard(
                'Vector Sections & Certified Templates',
                'Compose pages from geometric vector section blocks or load 3 complete multi-page Kaalon templates.'
              ),
              makeFeatureCard(
                'Built-In Logo & Favicon Studio',
                'Author borderless vector logos with gradients, shadows, and presets, then export .svg, .png, or favicon.svg.'
              ),
              makeFeatureCard(
                'Visual Logic Blocks',
                'Drag interlocking Event, Control, View, Variable, and Source blocks to emit clean client JavaScript.'
              ),
              makeFeatureCard(
                'Integrated Terminal & Encrypted .kaalon',
                'Run OS or workspace CLI commands inside the studio and seal projects with AES-256-GCM .kaalon archives.'
              ),
              makeFeatureCard(
                'Localhost & Wi-Fi IP Preview',
                'Serve built sites on 127.0.0.1 or share a live local Wi-Fi network URL to test directly on phones and tablets.'
              ),
              makeFeatureCard(
                'Desktop, Web & Self-Hosted VPS',
                'Install natively on Windows, macOS, and Linux, run in any browser, or self-host on a VPS with Docker or systemd.'
              ),
            ],
          },
        ],
      },
    ],
  };

  const editions: CanvasNode = {
    id: createNodeId('editions'),
    tag: 'section',
    label: 'Desktop vs Web Editions',
    attrs: { id: 'editions' },
    styles: {
      desktop: {
        width: '100%',
        padding: '72px 24px',
        'border-bottom': '1px solid #181a22',
      },
    },
    children: [
      {
        id: createNodeId('ewrap'),
        tag: 'div',
        label: 'Editions Container',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '980px',
            margin: '0 auto',
            display: 'flex',
            'flex-direction': 'column',
            gap: '24px',
          },
        },
        children: [
          {
            id: createNodeId('eh2'),
            tag: 'h2',
            label: 'Editions Heading',
            text: 'Desktop App and Web Edition',
            attrs: {},
            styles: {
              desktop: {
                margin: '0',
                'font-size': '30px',
                'font-weight': '600',
                'letter-spacing': '-0.02em',
                color: '#f3f4f6',
              },
            },
            children: [],
          },
          {
            id: createNodeId('etabs'),
            tag: 'div',
            label: 'Edition Switcher',
            attrs: {},
            styles: { desktop: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap' } },
            children: [
              {
                id: rootTabWebId,
                tag: 'button',
                label: 'Web Edition Tab',
                text: 'Web Edition (GitHub Pages)',
                attrs: { type: 'button' },
                styles: {
                  desktop: {
                    height: '38px',
                    padding: '0 14px',
                    background: '#14161d',
                    color: '#f3f4f6',
                    border: '1px solid #323642',
                    'border-radius': '6px',
                    'font-size': '13px',
                    cursor: 'pointer',
                  },
                },
                children: [],
              },
              {
                id: rootTabDeskId,
                tag: 'button',
                label: 'Desktop Edition Tab',
                text: 'Desktop App (Windows, macOS, Linux)',
                attrs: { type: 'button' },
                styles: {
                  desktop: {
                    height: '38px',
                    padding: '0 14px',
                    background: '#14161d',
                    color: '#f3f4f6',
                    border: '1px solid #3b82f6',
                    'border-radius': '6px',
                    'font-size': '13px',
                    cursor: 'pointer',
                  },
                },
                children: [],
              },
            ],
          },
          {
            id: panelSummaryId,
            tag: 'div',
            label: 'Edition Summary Box',
            text: 'Desktop Edition includes local folder open/save, Visual Logic Blocks, custom-domain self-hosting, and full background runtime support. Web Edition runs directly in desktop browsers for quick editing and ZIP/HTML/.kaalon export.',
            attrs: {},
            styles: {
              desktop: {
                padding: '24px',
                background: '#0d0e12',
                border: '1px solid #21232b',
                'border-radius': '8px',
                'font-size': '15px',
                'line-height': '1.65',
                color: '#d1d5db',
              },
            },
            children: [],
          },
        ],
      },
    ],
  };

  const faq: CanvasNode = {
    id: createNodeId('faq'),
    tag: 'section',
    label: 'FAQ Section',
    attrs: { id: 'faq' },
    styles: {
      desktop: {
        width: '100%',
        padding: '72px 24px',
        'border-bottom': '1px solid #181a22',
      },
    },
    children: [
      {
        id: createNodeId('faqwrap'),
        tag: 'div',
        label: 'FAQ Container',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '780px',
            margin: '0 auto',
            display: 'flex',
            'flex-direction': 'column',
            gap: '12px',
          },
        },
        children: [
          {
            id: createNodeId('faqh2'),
            tag: 'h2',
            label: 'FAQ Heading',
            text: 'Common Questions',
            attrs: {},
            styles: {
              desktop: {
                margin: '0 0 10px',
                'font-size': '28px',
                'font-weight': '600',
                color: '#f3f4f6',
              },
            },
            children: [],
          },
          makeFaqItem(
            'Can I export clean standard files without vendor lock-in?',
            'Yes. Kaalon exports standard HTML, CSS, JavaScript, and preserved project files as a folder or .zip archive. Standalone single-HTML export is also available for quick sharing.',
            true
          ),
          makeFaqItem(
            'How does the encrypted .kaalon file transfer designs between devices?',
            'When exporting a .kaalon archive, Kaalon encrypts your pages, styles, scripts, and assets with AES-256-GCM and a generated transfer key or passphrase.'
          ),
          makeFaqItem(
            'Why are Visual Logic Blocks and Self-Hosting centered in the Desktop app?',
            'The Desktop app provides native filesystem access, local HTTP server binding on localhost or 0.0.0.0 for custom domains, and full scripting support, while the Web edition stays lightweight for static hosting such as GitHub Pages.'
          ),
        ],
      },
    ],
  };

  const footer: CanvasNode = {
    id: createNodeId('footer'),
    tag: 'footer',
    label: 'Footer',
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        background: '#0b0c10',
        padding: '40px 24px',
        'margin-top': 'auto',
      },
    },
    children: [
      {
        id: createNodeId('fwrap'),
        tag: 'div',
        label: 'Footer Inner',
        attrs: {},
        styles: {
          desktop: {
            'max-width': '1140px',
            margin: '0 auto',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'space-between',
            gap: '20px',
            'flex-wrap': 'wrap',
          },
        },
        children: [
          {
            id: createNodeId('fcopy'),
            tag: 'p',
            label: 'Footer Copy',
            text: 'Kaalon Open-Source Website Builder (MIT License)',
            attrs: {},
            styles: { desktop: { margin: '0', 'font-size': '13px', color: '#9ca3af' } },
            children: [],
          },
          makeBtn('Launch Web Studio', '../index.html', false),
        ],
      },
    ],
  };

  return {
    manifest: {
      schemaVersion: 1,
      name: 'Kaalon Landing Page',
      createdAt: now,
      updatedAt: now,
      includeCodeGuides: true,
      backend: { kind: 'static' },
    },
    pages: [
      {
        id: createNodeId('page'),
        name: 'Home',
        filename: 'index.html',
        title: 'Kaalon — Open-Source Drag-and-Drop Website Builder',
        root: {
          id: bodyId,
          tag: 'body',
          label: 'Body',
          attrs: {},
          styles: {
            desktop: {
              'min-height': '100vh',
              display: 'flex',
              'flex-direction': 'column',
              background: '#08080a',
              color: '#f3f4f6',
            },
          },
          children: [navbar, hero, features, editions, faq, footer],
        },
      },
    ],
    customCss: 'html { scroll-behavior: smooth; }',
    customJs: '',
    logicStacks: [
      {
        id: createNodeId('stack'),
        name: 'Show Web Edition Details',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: rootTabWebId } },
        blocks: [
          {
            id: createNodeId('blk'),
            kind: 'action-set-text',
            params: {
              targetId: panelSummaryId,
              text: 'Web Edition runs directly in desktop browsers (ideal for GitHub Pages hosting). Drag sections and elements, create vector logos, inspect clean code with Code Guides, and export .zip, standalone .html, or encrypted .kaalon archives.',
            },
          },
          {
            id: createNodeId('blk2'),
            kind: 'action-set-style',
            params: { targetId: rootTabWebId, prop: 'border-color', value: '#3b82f6' },
          },
          {
            id: createNodeId('blk3'),
            kind: 'action-set-style',
            params: { targetId: rootTabDeskId, prop: 'border-color', value: '#323642' },
          },
        ],
      },
      {
        id: createNodeId('stack'),
        name: 'Show Desktop Edition Details',
        event: { id: createNodeId('ev'), kind: 'event-click', params: { targetId: rootTabDeskId } },
        blocks: [
          {
            id: createNodeId('blk'),
            kind: 'action-set-text',
            params: {
              targetId: panelSummaryId,
              text: 'Desktop App runs natively on Windows, macOS, and Linux with a custom integrated titlebar, direct local folder read/write, full Visual Logic Blocks compilation, and a built-in HTTP server for localhost or custom-domain self-hosting.',
            },
          },
          {
            id: createNodeId('blk2'),
            kind: 'action-set-style',
            params: { targetId: rootTabDeskId, prop: 'border-color', value: '#3b82f6' },
          },
          {
            id: createNodeId('blk3'),
            kind: 'action-set-style',
            params: { targetId: rootTabWebId, prop: 'border-color', value: '#323642' },
          },
        ],
      },
    ],
    files: {},
  };
}
