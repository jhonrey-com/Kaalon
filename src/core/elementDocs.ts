import { getBlockDefinition, getSectionDefinition } from './blocks';

export interface BlockDocEntry {
  id: string;
  title: string;
  kind: 'section' | 'element';
  category: string;
  tag: string;
  overview: string;
  keyProperties: string[];
  logicRecipe: string;
  useCase: string;
}

const CUSTOM_DOCS: Record<string, Partial<BlockDocEntry>> = {
  'scroll-3d-stage': {
    overview: 'Applies hardware-composited CSS 3D perspective transforms linked smoothly to viewport scroll progress.',
    keyProperties: ['3D Scroll Effect (Inspector -> Motion)', 'perspective (px)', 'Grid columns on desktop/mobile'],
    logicRecipe: 'Automatically driven by Kaalon 3D Scroll runtime on compile; honors prefers-reduced-motion.',
    useCase: 'Hardware launches, spatial product showcases, and depth-layered architecture tours.',
  },
  'payment-checkout-full': {
    overview: 'Two-column billing and order summary layout with customer details, receipt email, and discount code input.',
    keyProperties: ['Endpoint Binding (POST)', 'Promo input attrs (placeholder, required)', 'Order Summary card'],
    logicRecipe: 'Pair Promo Code input with "apply promo discount" and Submit button with "validate input" + "send email form".',
    useCase: 'Digital downloads, SaaS annual billing checkouts, and hardware pre-order flows.',
  },
  'private-content-lock': {
    overview: 'Client-side passcode or session-gated panel that keeps restricted downloads or tutorials hidden until unlocked.',
    keyProperties: ['data-locked-panel attribute', 'Access Passcode input type=password', 'Container visibility'],
    logicRecipe: 'Wire Unlock button -> "unlock private section" (passcode check) or page load -> "require auth key".',
    useCase: 'Member-only release notes, downloadable client assets, and paid course chapters.',
  },
  'math-paper-section': {
    overview: 'Structured mathematical exposition block with clean theorem heading, monospace formula display, and notation notes.',
    keyProperties: ['<pre> font-size and monospace stack', 'border color', 'padding and overflow-x'],
    logicRecipe: 'Static exposition or paired with "compute math formula" to compute values live from numeric inputs.',
    useCase: 'Engineering documentation, financial calculators, and academic technical papers.',
  },
  'math-calculator-section': {
    overview: 'Pre-built calculator form with two numeric variables, an output readout box, and a compute trigger button.',
    keyProperties: ['Input A/B numeric defaults', 'Output div selector', 'Form layout gap'],
    logicRecipe: 'Wire Compute button click -> "compute math formula" (e.g. (a * b) + 10) targeting Result box.',
    useCase: 'Pricing estimators, loan/ROI tools, and unit conversion utilities.',
  },
  'email-contact-hub': {
    overview: 'Ready-to-deploy email contact form configured to POST JSON directly to /api/mail or custom mail webhooks.',
    keyProperties: ['Endpoint Binding (/api/mail)', 'Input names (from, subject, message)', 'Required attributes'],
    logicRecipe: 'Wire Form Submit -> "send email form" pointing to /api/mail (handled by Kaalon VPS Server).',
    useCase: 'Support desks, sales contact pages, and project inquiry portals.',
  },
  'social-feed-composer': {
    overview: 'Status composer textarea paired with a live post timeline where new entries prepend cleanly without page reloads.',
    keyProperties: ['Composer textarea rows', 'Posts Stream container ID', 'Author display formatting'],
    logicRecipe: 'Wire Publish Post button -> "publish social post" reading Composer input into Posts Stream.',
    useCase: 'Community updates, micro-blogs, team status channels, and changelog feeds.',
  },
  'video-cinema-section': {
    overview: 'Widescreen player supporting uploaded local MP4/WebM files as well as YouTube and Vimeo URLs via safe embed parsing.',
    keyProperties: ['Video / YouTube URL field in Inspector', 'aspect height', 'border radius'],
    logicRecipe: 'No JavaScript needed; YouTube URLs normalize automatically to youtube-nocookie.com.',
    useCase: 'Product walkthroughs, studio reels, and embedded Academy tutorials.',
  },
  'youtube-player': {
    overview: 'Responsive <iframe> video player that converts standard YouTube watch, Shorts, youtu.be, or Vimeo links cleanly.',
    keyProperties: ['Video / YouTube URL (Inspector)', 'width / height', 'allowfullscreen'],
    logicRecipe: 'Paste any YouTube or Vimeo link into Inspector -> Media Source; Kaalon validates safe HTTPS embed URLs.',
    useCase: 'Documentation walkthroughs and landing page video embeds.',
  },
  'custom-dialog': {
    overview: 'Native HTML <dialog> modal element supporting top-layer backdrop presentation and keyboard Escape dismissal.',
    keyProperties: ['Anchor #id', 'max-width / padding', 'Dialog Trigger button'],
    logicRecipe: 'Wire trigger button click -> "open dialog modal" and inner close button -> "close dialog modal".',
    useCase: 'Confirmation dialogs, preview popups, and quick newsletter modals.',
  },
  'anchor-marker': {
    overview: 'Lightweight section bookmark marker with a configurable #id for in-page navigation and sticky anchor menus.',
    keyProperties: ['Anchor ID (#id) in Inspector'],
    logicRecipe: 'Select any link or CTA button and choose #your-id from the Inspector Page/Anchor Link Picker.',
    useCase: 'Smooth scrolling table-of-contents links and single-page section jumps.',
  },
  'hover-box': {
    overview: 'Interactive container that lifts, scales, or reveals inner details on pointer hover.',
    keyProperties: ['Hover Box Effect (lift/scale/reveal)', 'Hover Tooltip', 'Border Radius & Shadow'],
    logicRecipe: 'Attach "On pointer hover" to trigger custom logic or rely on built-in CSS transitions.',
    useCase: 'Feature highlights, interactive cards, and showcase tiles.',
  },
  'share-link-bar': {
    overview: 'Compact bar pairing a Web Share trigger button with a copyable shortlink URL.',
    keyProperties: ['Button Variant', 'Shortlink Slug', 'Fallback Clipboard Notice'],
    logicRecipe: 'Wire button to "share page URL" or "copy shortlink" for instant cross-browser sharing.',
    useCase: 'Launch announcements, referral links, and documentation pages.',
  },
  'scroll-progress-bar': {
    overview: 'Sticky reading progress indicator synchronized continuously to page scroll percentage.',
    keyProperties: ['Position (sticky/fixed)', 'Fill Color', 'Z-Index'],
    logicRecipe: 'Compiled automatically into app.js via requestAnimationFrame, or drive manually via "update scroll progress".',
    useCase: 'Long-form technical articles, docs, and multi-section landing pages.',
  },
  'ssl-trust-badge': {
    overview: 'Compact status indicator displaying HTTPS / TLS 1.3 verification.',
    keyProperties: ['Text', 'Border Color', 'Pill Radius'],
    logicRecipe: 'Generate matching Caddy or Nginx Certbot TLS configs under Host -> HTTPS, SSL & Domain.',
    useCase: 'Checkout footers, auth portals, and security status pages.',
  },
  'api-live-card': {
    overview: 'Structured card pre-bound to an API endpoint for live status or JSON responses.',
    keyProperties: ['Endpoint Binding (GET/POST)', 'Output <p> text target', 'Monospace Styling'],
    logicRecipe: 'Attach "API Connect (JSON)" or "fetch JSON API" to populate the response text element cleanly.',
    useCase: 'Status dashboards, changelog feeds, and live telemetry displays.',
  },
};

export interface WorkflowGuideEntry {
  id: string;
  title: string;
  category: string;
  summary: string;
  steps: string[];
}

export const WORKFLOW_GUIDES: WorkflowGuideEntry[] = [
  {
    id: 'guide-drag-delete',
    title: 'Drag, Reorder & Drop-to-Delete on Canvas',
    category: 'Workspace',
    summary: 'Grab any button, input, text, card, or section directly on the page to move it elsewhere or delete it on the left drawer.',
    steps: [
      'Click and drag any canvas element by more than 6px to see live placement lines and destination badges.',
      'Drag a section to reorder cleanly between top-level sections on the page, or drag an element into any container.',
      'Drag an element back over the left drawer or tool rail until the red delete overlay appears, then release to remove it.',
      'Press Ctrl+Z (or Cmd+Z) to undo and Ctrl+Y / Ctrl+Shift+Z to redo any move or deletion.',
    ],
  },
  {
    id: 'guide-shortcuts',
    title: 'Keyboard Shortcuts & Undo/Redo',
    category: 'Workspace',
    summary: 'Navigate panels, duplicate widgets, and save archives directly from your keyboard.',
    steps: [
      'Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z): Undo and redo any visual or logic change.',
      'Ctrl+D: Duplicate the selected element.',
      'Alt+Up / Alt+Down: Nudge the selected element up or down within its parent container.',
      'Ctrl+K: Command Palette | Ctrl+Shift+K: Immersive Quick-Insert | Ctrl+Shift+L: Visual Logic Blocks | Ctrl+,: Enterprise Settings | Ctrl+S: Export Key Archive.',
    ],
  },
  {
    id: 'guide-visual-logic',
    title: 'Visual Logic Groups, Jigsaw Blocks & Color-Coded app.js',
    category: 'Logic',
    summary: 'Assemble trigger-action flows with searchable element pickers, parent groups, and color-coded JS previews.',
    steps: [
      'Pick a category on the left rail or search blocks by name, then drag or click blocks into the workspace stack.',
      'Click "+ New" under Groups to create named, categorized, color-coded groups and parent folders.',
      'Use the persistent searchable Element dropdown on "On click", "setText", or "API Connect" to link page elements or enter custom #selectors.',
      'Check Logic Diagnostics on the bottom right for any disconnected triggers or missing element targets.',
    ],
  },
  {
    id: 'guide-props-animations',
    title: 'Custom Button Properties, Scrollbars & Open-Source Animations',
    category: 'Design',
    summary: 'Configure button variants, ARIA attributes, scrollbars, and standards-based CSS keyframe animations.',
    steps: [
      'Select a button or link and expand Inspector -> Button & Custom Properties to apply solid, outline, ghost, or pill variants.',
      'Add custom data-* or aria-* attributes cleanly in Custom HTML Attributes.',
      'Expand Motion & Animations to choose keyframe presets (kaalon-fade-up, kaalon-zoom-in, kaalon-flip-in) or Hover Box Lift/Scale/Reveal.',
      'Enable Scroll Progress Hook or drop the Scroll Progress Bar element for live scroll tracking.',
    ],
  },
  {
    id: 'guide-api-share-auth',
    title: 'API Connect, Shortlinks, URL Params & Auth Sessions',
    category: 'Integrations',
    summary: 'Wire REST endpoints, query string parameters, Web Share links, and client session guards safely.',
    steps: [
      'Use "API Connect (JSON)" inside Visual Logic to call any GET/POST REST endpoint with optional localStorage bearer token.',
      'Use "read URL query param" to extract ?ref= or campaign parameters into state variables and display elements.',
      'Use "manage auth session" and "require auth key" to gate private dashboards cleanly.',
      'Use "share page URL" and "copy shortlink" for built-in browser share sheets with automatic clipboard fallback.',
    ],
  },
  {
    id: 'guide-ssl-vps',
    title: 'HTTPS, SSL Generator, Custom Domains & Private VPS Hosting',
    category: 'Hosting',
    summary: 'Generate Caddy/Nginx TLS 1.3 certificates, DNS checklists, and private SSH tunnel commands.',
    steps: [
      'Open Host / Preview from the top bar and switch to "HTTPS, SSL & Domain".',
      'Enter your domain, ACME email, and port to generate ready-to-deploy Caddyfile, Nginx Certbot, or local OpenSSL scripts.',
      'Switch to "VPS & Private Lines" for ssh -N -L private admin port tunnels and UFW firewall hardening.',
      'Run deploy/install-vps.sh --domain yoursite.com --auto-node to self-host both visitor site (/) and admin builder (/studio/).',
    ],
  },
  {
    id: 'guide-desktop-vs-web',
    title: 'Kaalon Desktop App vs. GitHub Pages Web Edition',
    category: 'Platform',
    summary: 'Understand which capabilities run in static browsers vs. the native desktop app.',
    steps: [
      'Web Edition (GitHub Pages): Full visual drag-and-drop builder for up to 10 pages and 16 logic stacks, ZIP/.kaalon export, and in-memory Workspace CLI.',
      'Desktop App (Windows, macOS, Linux): Direct local folder open/save, integrated Windows PowerShell/CMD/WSL/SSH/Root terminal, Localhost & Wi-Fi LAN HTTP host, 310k PBKDF2 archives, and unlimited pages/logic.',
      'Transfer seamlessly between Web and Desktop using encrypted .kaalon archive files.',
    ],
  },
];

export function getBlockDoc(id: string): BlockDocEntry | null {
  const sec = getSectionDefinition(id);
  const blk = getBlockDefinition(id);
  if (!sec && !blk) return null;

  const custom = CUSTOM_DOCS[id] ?? {};
  const isSection = Boolean(sec);
  const title = sec?.label ?? blk?.label ?? id;
  const category = sec?.category ?? blk?.category ?? 'General';
  const tag = isSection ? sec!.createNode().tag : blk!.tag;

  return {
    id,
    title,
    kind: isSection ? 'section' : 'element',
    category,
    tag,
    overview:
      custom.overview ??
      sec?.summary ??
      `Configurable <${tag}> ${isSection ? 'section' : 'element'} that compiles to standard HTML and CSS.`,
    keyProperties: custom.keyProperties ?? [
      'Layout & Grid columns across Desktop / Tablet / Mobile',
      'Anchor ID (#id) for in-page linking',
      'Typography, colors, spacing, and 3D Scroll Motion',
    ],
    logicRecipe:
      custom.logicRecipe ??
      `Select the interactive trigger in Visual Logic Blocks and attach Click, Submit, Input, or Auth Guard actions.`,
    useCase:
      custom.useCase ??
      `Use inside any ${category} page to assemble structured, responsive interfaces quickly.`,
  };
}

export function getAllBlockDocs(): BlockDocEntry[] {
  return [];
}
