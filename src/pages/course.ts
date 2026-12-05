import '../styles/tokens.css';
import '../styles/docs.css';
import {
  BLOCK_CATEGORIES,
  BLOCK_DEFINITIONS,
  SECTION_CATEGORIES,
  SECTION_DEFINITIONS,
} from '../core/blocks';
import { getBlockDoc } from '../core/elementDocs';
import { getLogicBlockDescription, LOGIC_BLOCK_SPECS } from '../core/logicCompiler';
import { createKaalonLogo } from '../ui/brandLogo';

type Track =
  | 'all'
  | 'Foundations'
  | 'Sections'
  | 'Elements'
  | 'Visual Logic'
  | 'Enterprise'
  | 'CRM & SaaS'
  | 'Commerce'
  | 'Branding'
  | 'Deployment'
  | 'Reference';

interface Lesson {
  id: string;
  module: string;
  track: Exclude<Track, 'all'>;
  number: string;
  title: string;
  duration: string;
  summary: string;
  steps: string[];
  snippet?: string;
}

const LESSONS: Lesson[] = [
  {
    id: 'canvas-workspace',
    module: '1. Studio Workspace',
    track: 'Foundations',
    number: '01',
    title: 'Canvas, Split, and Full-Stage Modes',
    duration: '4 min',
    summary: 'Switch cleanly between visual composition and synchronized code editing.',
    steps: [
      'Use Canvas mode in the top toolbar to hide the bottom code drawer and focus exclusively on page hierarchy and layout.',
      'Switch to Split mode to edit HTML, CSS, JavaScript, and optional Python/Node/Go/Rust/PHP templates side by side with the live stage.',
      'Drag the horizontal divider between the stage and code drawer in Split mode to set any editor height between 160px and 540px.',
      'Switch to Full mode when inspecting wide hero sections or testing multi-column grids across Desktop (1280px), Tablet (768px), and Mobile (375px).'
    ]
  },
  {
    id: 'blocks-and-hierarchy',
    module: '1. Studio Workspace',
    track: 'Foundations',
    number: '02',
    title: 'Blocks, Smooth Drag-and-Drop, and Layers',
    duration: '5 min',
    summary: 'Assemble semantic HTML sections without broken wrappers or layout jitter.',
    steps: [
      'Open the Blocks tab in the left panel to browse Layout containers, Content elements, Interactive inputs, and full prebuilt Sections.',
      'Drag any block over the canvas stage. A thin blue insertion line indicates Before or After sibling placement, while a bordered outline indicates dropping Inside a container.',
      'Double-click any heading, paragraph, link, or button directly on the stage to edit its visible copy inline.',
      'Use the Layers tab on the left to reorder nested elements precisely or jump directly to deeply nested cards and buttons.'
    ]
  },
  {
    id: 'responsive-styling',
    module: '2. Styling & Breakpoints',
    track: 'Foundations',
    number: '03',
    title: 'Per-Breakpoint Inspector Controls',
    duration: '6 min',
    summary: 'Author Desktop defaults first, then override spacing, typography, and grids for Tablet and Mobile.',
    steps: [
      'Select an element on the stage or in the Layers tree to inspect its Layout, Typography, Spacing, Appearance, and Attributes.',
      'Use the Desktop / Tablet / Mobile switcher in the canvas toolbar before adjusting font sizes, padding, or CSS Grid column templates.',
      'Kaalon writes base styles to desktop media rules and compiles breakpoint overrides cleanly into @media (max-width: 1024px) and @media (max-width: 640px).',
      'Toggle Layout Guides in the canvas bar to reveal subtle outlines around every box model container while aligning margins.'
    ],
    snippet: `/* Compiled breakpoint output */
.hero-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
@media (max-width: 768px) {
  .hero-grid { grid-template-columns: 1fr; }
}`
  },
  {
    id: 'custom-code-and-guides',
    module: '2. Styling & Breakpoints',
    track: 'Foundations',
    number: '04',
    title: 'Learning Code Comments & Project Files',
    duration: '5 min',
    summary: 'Inspect clean generated markup or include educational annotations while exploring code.',
    steps: [
      'Open the Files tab in the left panel to create extra pages, stylesheets, scripts, or backend starter files.',
      'Toggle Learning Guides in Export or the Code panel when you want explanatory comments attached above generated layout and event sections.',
      'Leave Learning Guides off for compact production HTML, CSS, and JavaScript files with zero comment clutter.',
      'All inline attribute bindings and script injections are escaped cleanly to keep exported templates predictable.'
    ]
  },
  {
    id: 'visual-logic-events',
    module: '3. Visual Logic Studio',
    track: 'Visual Logic',
    number: '05',
    title: 'Event Hat Blocks and DOM Actions',
    duration: '7 min',
    summary: 'Wire click handlers, page load triggers, and form submissions without hand-writing boilerplate.',
    steps: [
      'Open Logic from the topbar to launch the Visual Logic Blocks Studio.',
      'Pick a category on the left (Events, Controls, Actions, Math & Text, Variables, Raw Code) and drag or click a hat block such as On Page Load or When Element Clicked.',
      'Snap Action blocks underneath the hat using interlocking notch slots: set element text, toggle CSS classes, show toast notices, or scroll smoothly to any anchor.',
      'Click Apply Script to Page to compile clean DOMContentLoaded JavaScript directly into your project script file.'
    ],
    snippet: `document.querySelector('#cta-btn')?.addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#signup')?.scrollIntoView({ behavior: 'smooth' });
});`
  },
  {
    id: 'visual-logic-data',
    module: '3. Visual Logic Studio',
    track: 'Visual Logic',
    number: '06',
    title: 'Conditions, Loops, Variables, and Raw JS',
    duration: '6 min',
    summary: 'Combine C-shaped flow containers with custom JavaScript blocks inside one visual graph.',
    steps: [
      'Wrap sequential actions inside Repeat N Times or If / Else C-shaped control blocks to repeat transitions or branch on variable values.',
      'Define numeric or string variables with Set Variable and update them on button clicks or input events.',
      'Use Add Source Directly whenever you need a custom Fetch request, IntersectionObserver, or Web API call inside the visual sequence.',
      'Verify generated output immediately in the right-hand Live JavaScript Preview pane before applying.'
    ]
  },
  {
    id: 'vector-logo-artboard',
    module: '4. Vector Logo & Favicon Studio',
    track: 'Branding',
    number: '07',
    title: 'Direct Manipulation Artboard & Snap Guides',
    duration: '5 min',
    summary: 'Design vector brand marks directly inside Kaalon using interactive handles and alignment tools.',
    steps: [
      'Click Logo Studio in the topbar or press Ctrl+K and run Open Vector Logo Studio.',
      'Click any layer on the 256x256 artboard and drag to reposition; center crosshair lines appear automatically when aligned to 128,128.',
      'Drag the bottom-right corner square to resize dimensions or drag the top circular knob to rotate the vector layer smoothly.',
      'Switch artboard backdrop modes between Obsidian, Light, and Transparent checkerboard to verify contrast across themes.'
    ]
  },
  {
    id: 'gradients-and-favicon',
    module: '4. Vector Logo & Favicon Studio',
    track: 'Branding',
    number: '08',
    title: 'Linear Gradients, Favicons, and Multi-Size PNG Export',
    duration: '5 min',
    summary: 'Configure multi-stop fills, assign favicon.svg to your site, and export sharp PNG icons.',
    steps: [
      'Select any shape or monogram layer and switch Fill Mode from Solid to Gradient, then tune Start Color, End Color, and gradient angle.',
      'Check the 16px, 24px, 32px, and 48px live raster preview strip below the artboard to verify legibility at browser tab scale.',
      'Click Set as Site Favicon to save favicon.svg into your project files so every exported HTML page links it in <head>.',
      'Export crisp .svg markup or choose 32px, 128px, 512px, or 1024px PNG raster downloads.'
    ]
  },
  {
    id: 'encrypted-kaalon-files',
    module: '5. Encrypted Portability (.kaalon)',
    track: 'Deployment',
    number: '09',
    title: 'Encrypting and Moving Projects Across Devices',
    duration: '6 min',
    summary: 'Package all pages, custom styles, scripts, and favicons into a portable AES-256-GCM archive.',
    steps: [
      'Click Export > .kaalon Encrypted File or open Project Keys from the topbar.',
      'Enter a strong passphrase. Kaalon derives a 256-bit key with PBKDF2-SHA256 (250,000 iterations) and encrypts the JSON bundle with AES-256-GCM.',
      'Move the single .kaalon file via USB, email, or cloud storage to another computer running Kaalon Web or Kaalon Desktop.',
      'Choose Import .kaalon and enter the exact passphrase to restore every page, breakpoint rule, and uploaded asset without plaintext exposure.'
    ]
  },
  {
    id: 'web-export-and-gh-pages',
    module: '5. Encrypted Portability (.kaalon)',
    track: 'Deployment',
    number: '10',
    title: 'Static Site Folder, Single HTML, and GitHub Pages',
    duration: '5 min',
    summary: 'Export clean static assets ready for any CDN or static host.',
    steps: [
      'Choose Export Multi-File Site (.zip) when deploying to GitHub Pages, Cloudflare Pages, or Nginx so HTML, styles.css, app.js, and favicon.svg stay cleanly separated.',
      'Use Export Single Standalone .html only when sharing a quick offline review mockup by email (browser caching works best with separate files).',
      'Copy the unzipped folder contents directly into your gh-pages branch or repository root.'
    ]
  },
  {
    id: 'desktop-self-host',
    module: '6. Kaalon Desktop & Self-Hosting',
    track: 'Deployment',
    number: '11',
    title: 'Running the Built-In Local HTTP Server',
    duration: '5 min',
    summary: 'Preview and serve your built site from a fast local Rust HTTP listener.',
    steps: [
      'Launch the Kaalon Desktop application (Tauri) and open Host Server in the topbar.',
      'Choose a local bind port such as 8080 and click Start Localhost Server. Kaalon serves every compiled HTML, CSS, JS, and SVG file immediately from memory/disk.',
      'Click Open in Browser or share the loopback URL across local tooling to verify routes and favicon loading.',
      'Stop or restart the server in one click whenever testing port or domain host header settings.'
    ]
  },
  {
    id: 'custom-domain-tls',
    module: '6. Kaalon Desktop & Self-Hosting',
    track: 'Deployment',
    number: '12',
    title: 'Connecting Your Own Domain With HTTPS',
    duration: '6 min',
    summary: 'Pair Kaalon Desktop localhost output with Caddy or Nginx for automatic TLS certificates.',
    steps: [
      'Point your domain DNS A/AAAA records to your server or home static IP and open ports 80 and 443.',
      'Configure your domain name inside Kaalon Desktop Host Server to generate the matching reverse-proxy snippet automatically.',
      'Paste the Caddyfile block (shown below) on your host. Caddy provisions and renews TLS certificates without manual certbot scripts.'
    ],
    snippet: `yourdomain.com {
  encode zstd gzip
  reverse_proxy 127.0.0.1:8080
}`
  },
  {
    id: 'setup-qa-and-brand-library',
    module: '7. v2.0 Enterprise Controls',
    track: 'Branding',
    number: '13',
    title: 'Full-Page Setup Q&A & Brand Library',
    duration: '6 min',
    summary: 'Configure branding, favicon, shared navigation, and connectors in one guided setup page before editing.',
    steps: [
      'Click Setup Q&A in the top toolbar or Choose Full Setup Q&A inside Workspace Dashboard or Templates.',
      'Upload or select a saved SVG vector mark from Brand Studio Library to set favicon.svg and navbar branding together.',
      'Lock Shared Header & Footer across all pages so nav edits synchronize automatically.',
      'Save custom logos, icons, and badges inside Brand Studio for instant reuse in the left Media drawer.'
    ]
  },
  {
    id: 'glass-feather-visibility-gates',
    module: '7. v2.0 Enterprise Controls',
    track: 'Foundations',
    number: '14',
    title: 'Liquid Glass, Feather Effects & Device/Geo Rules',
    duration: '6 min',
    summary: 'Apply optical glass presets, edge masks, four-side box spacing, and conditional visibility rules per node.',
    steps: [
      'Select any card or section and choose Liquid Glass Effect (Subtle Frost, Smoked Liquid, Clear Specular, Adaptive Pill) or Feather Edge Fade in Appearance.',
      'Adjust individual Top, Right, Bottom, and Left padding/margin fields or per-corner radii with Squircle/Pill presets.',
      'Under Visibility, Device & Geo Rules, restrict nodes by Desktop/Tablet/Mobile viewport, Android/iOS/Windows/macOS, country codes, language, wallet status, or promo coupon.'
    ]
  },
  {
    id: 'logic-autofix-cloudflare',
    module: '7. v2.0 Enterprise Controls',
    track: 'Visual Logic',
    number: '15',
    title: 'Logic Auto-Fix, Stack Dragging & Cloudflare/AI Blocks',
    duration: '7 min',
    summary: 'Reorder whole event stacks by dragging their Top Hat, delete stacks on left-palette drop, and auto-repair broken bindings.',
    steps: [
      'Drag the ochre event hat at the top of any stack to reorder the entire connected flow or drop onto the Trash bar or left block palette to remove it (Ctrl+Z restores cleanly).',
      'Click Auto-Fix Logic in the right diagnostics pane to rebind deleted element targets, populate defaults, and upgrade plain http:// endpoints.',
      'Use Cloudflare, Security, AI & LLM (BYOK), and Platform blocks to wire D1 queries, Turnstile checks, Luhn card validation, wallet state, and user-brought API prompts.'
    ]
  },
  {
    id: 'ai-control-admin-security',
    module: '7. v2.0 Enterprise Controls',
    track: 'Deployment',
    number: '16',
    title: 'BYOK AI Limits, Admin Mode, 110+ Tasks & Security Audit',
    duration: '7 min',
    summary: 'Run vulnerability scans, probe live domains, schedule timed Admin privileges, and enforce strict permissions on optional BYOK models.',
    steps: [
      'Open Security Audit from the left rail to inspect static project files, _headers policies, links, and live domain headers, then click Apply Auto-Fixes.',
      'Open AI Studio to enter a personal API key (kept strictly in local browser storage, never bundled) or run deterministic local commands gated by Settings -> AI Control & Limits.',
      'Open Terminal -> No-Code Tasks to search 116 categorized build, Cloudflare, Docker, SQL, and VPS tasks, and manage timed (15m/1h/Forever) or per-site Admin Mode.'
    ]
  },
  {
    id: 'inboard-drag-and-placement',
    module: '8. Workspace Navigation & UX',
    track: 'Foundations',
    number: '17',
    title: 'In-Board Live Drag Preview & Click Placement Prompt',
    duration: '5 min',
    summary: 'See exact live HTML/CSS previews inside the canvas board while dragging or choose precise placement when clicking.',
    steps: [
      'Search inside the Left Panel Blocks tab—results show matching counts exclusively when filtering so categories stay clean.',
      'Drag any Section, Element, or existing element inside the board to watch a semi-transparent live preview snap into the exact hovered slot (Above, Inside, or Below).',
      'Click any Section or Element in the drawer when you prefer structured insertion: Kaalon asks whether to place it Before, Inside, After the selected element, Top of Page, Bottom of Page, or Disregard.'
    ]
  },
  {
    id: 'device-os-simulation',
    module: '8. Workspace Navigation & UX',
    track: 'Foundations',
    number: '18',
    title: 'Device Presets & Real OS Detection Simulator',
    duration: '5 min',
    summary: 'Preview Desktop, Tablet, and Phone form factors alongside detected Windows, macOS, iOS, Android, or Linux visibility rules.',
    steps: [
      'Click the Device / OS menu in the center toolbar or right-click anywhere in the Studio Editor.',
      'Select presets such as Fluid Desktop, Desktop 1440p, MacBook 1280, iPad Pro, iPhone 16 Pro, Google Pixel 9, or Galaxy S24.',
      'Leave OS Simulation on Auto to evaluate detected desktop OS or mobile preset OS (iOS/Android), or force any OS manually to verify node visibility gates live on the stage.'
    ]
  },
  {
    id: 'studio-right-click-menu',
    module: '8. Workspace Navigation & UX',
    track: 'Foundations',
    number: '19',
    title: 'Theme-Matched Studio Right-Click Menu',
    duration: '4 min',
    summary: 'Manage selected elements, themes, breakpoints, OS simulation, zoom, and panels from any right-click in Web or Desktop.',
    steps: [
      'Right-click any element on the canvas to select it automatically and access Duplicate, Move Up/Down, Hide on Breakpoint, Save Reusable Component, Lock, Copy ID, or Delete.',
      'Hover over Device & Viewport, OS Simulation, or Workspace & Theme submenus to switch Obsidian Dark / Light themes, Density, Focus Mode, or Zoom without leaving your pointer.',
      'Text inputs, code panels, and inline text editing preserve standard browser context menus cleanly.'
    ]
  },
  {
    id: 'site-trash-management',
    module: '8. Workspace Navigation & UX',
    track: 'Foundations',
    number: '20',
    title: 'Website Trash, Restore & Confirmation Guards',
    duration: '4 min',
    summary: 'Recover accidentally deleted websites from Trash or switch to permanent delete confirmation in Settings.',
    steps: [
      'Open the Workspace Dashboard (Sites) and click Delete on any website card—by default, Kaalon moves it safely into the Trash tab.',
      'Switch to Trash on the Dashboard to Restore a website back to active work, permanently delete an entry, or Empty Trash.',
      'Open Enterprise Settings -> Appearance & Studio -> Site Deletion Behavior to choose between Trash (recoverable) and Permanent (always prompts confirmation first).'
    ]
  },
  {
    id: 'sections-nav-hero-shared',
    module: '9. Complete Sections How-To',
    track: 'Sections',
    number: '21',
    title: 'Navigation, Shared Header Sync & Hero Sections',
    duration: '6 min',
    summary: 'Build universal navigation bars and responsive split or centered hero banners across multi-page sites.',
    steps: [
      'Drop any Navigation section (Navbar Pro, Enterprise Multi-Product Header, Docs Header) at the top of Home.',
      'In the Right Inspector -> Shared Header / Footer, assign the header role as Master across All Pages or checked pages with Lock enabled.',
      'Follow with a Hero section containing a clear <h1>, summary copy, primary CTA, and SVG-fallback hero visual.'
    ]
  },
  {
    id: 'sections-saas-crm-booking',
    module: '9. Complete Sections How-To',
    track: 'Sections',
    number: '22',
    title: 'SaaS Dashboards, CRM, Scheduling & Admin Consoles',
    duration: '7 min',
    summary: 'Assemble operational metrics rows, ticket SLA queues, consultation schedulers, and CMS tables cleanly.',
    steps: [
      'Combine KPI Revenue/Availability strips with Kanban Deal Boards or Support SLA Queue Tables under SaaS & Dashboard.',
      'Use Platforms & Apps -> Consultation Scheduler Layout paired with Calendar Logic blocks to filter slots and export .ics invites.',
      'Keep tabular numbers legible across Desktop, Tablet, and Mobile using CSS Grid repeat(auto-fit, minmax(...)) presets.'
    ]
  },
  {
    id: 'sections-commerce-auth-docs',
    module: '9. Complete Sections How-To',
    track: 'Sections',
    number: '23',
    title: 'Auth Gates, Billing Pricing, Commerce & Documentation',
    duration: '7 min',
    summary: 'Build SAML/passkey sign-in gates, B2B seat calculators, resilient storefront grids, and docs TOCs.',
    steps: [
      'Insert SAML SSO, MFA Enrollment, or Member Passcode Gate sections under Auth & Account and wire pass/fail UI feedback.',
      'Drop Monthly vs Annual Pricing or B2B Seat Calculators and bind Promo or EU VAT checks in Visual Logic.',
      'Add Two-Column Docs + Live TOC sections paired with cms-heading-toc to generate anchor links cleanly without innerHTML.'
    ]
  },
  {
    id: 'elements-layout-forms',
    module: '10. Elements & Bindings How-To',
    track: 'Elements',
    number: '24',
    title: 'Layout Containers, Typography & Validated Form Elements',
    duration: '6 min',
    summary: 'Compose nested grids, headings, accessible inputs, selects, and spam-protected form rows.',
    steps: [
      'Nest cards inside Containers or Two/Three/Four-Column Grids so drag-and-drop snapping targets siblings cleanly.',
      'Always provide aria-label or placeholder on Inputs, Textareas, and Selects to satisfy Enterprise Readiness Audits.',
      'Pair Anti-Spam Honeypot Fields and Email/Phone/VAT inputs with matching Form validation logic blocks.'
    ]
  },
  {
    id: 'elements-data-media-fallbacks',
    module: '10. Elements & Bindings How-To',
    track: 'Elements',
    number: '25',
    title: 'Data Tables, KPI Tiles & Fallback-Protected Media',
    duration: '6 min',
    summary: 'Present metrics cleanly with tabular numerals and prevent broken media frames offline.',
    steps: [
      'Use Data & Charts tables (Audit Logs, Invoices, Service Latency) or KPI Tiles for concise operational readouts.',
      'Pro and Enterprise image elements include data-kaalon-fallback-src pointing to embedded SVG placeholders; htmlCodec compiles an automatic error swap listener into app.js.',
      'Check Media Drawer in the left rail to upload local PNG/JPG/WebP/SVG files, MP4/WebM videos, or embed privacy-enhanced YouTube/Vimeo players.'
    ]
  },
  {
    id: 'elements-api-cms-bindings',
    module: '10. Elements & Bindings How-To',
    track: 'Elements',
    number: '26',
    title: 'API, Database & Static CMS JSON Element Bindings',
    duration: '7 min',
    summary: 'Connect any element directly to REST, GraphQL, Supabase, Firebase, PHP/Laravel, or local /data/*.json files.',
    steps: [
      'Select an API Widget or container element and expand Element API & Database Connector in the Inspector.',
      'Choose Source (REST, GraphQL, Supabase, Firebase, PHP, Laravel, Ruby, WebSocket), set Endpoint (e.g. data/posts.json or /api/health), and configure Fallback Text.',
      'Kaalon compiles safe runtime fetch logic with fallback rendering into app.js without hardcoding secrets.'
    ]
  },
  {
    id: 'logic-defensive-fallbacks',
    module: '11. Visual Logic Reference Guide',
    track: 'Visual Logic',
    number: '27',
    title: 'Defensive Try/Catch Fallbacks & Form / DOM Blocks',
    duration: '7 min',
    summary: 'Write resilient browser flows where failed selectors, malformed inputs, or offline APIs never crash unrelated page scripts.',
    steps: [
      'Every compiled stack and every Pro/Enterprise block wraps execution inside try { ... } catch (_kaalonBlockErr) with graceful fallback behavior.',
      'Pair Form & Input blocks (email, phone, HTTPS URL, VAT check, draft save/restore) with Inline Form Error banners.',
      'Use DOM & A11y blocks (aria-expanded toggle, dialog focus trap, table CSV export, keyboard "/" search focus) to keep interactions accessible.'
    ],
    snippet: `// Generated per-block & stack safety wrapper
try {
  const _ok = new RegExp("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$").test(_raw);
  if (_out) _out.textContent = _ok ? "Valid email" : "Invalid email";
} catch (_kaalonBlockErr) {
  console.warn('[Kaalon Logic Fallback]', _kaalonBlockErr);
}`
  },
  {
    id: 'logic-network-edge-commerce',
    module: '11. Visual Logic Reference Guide',
    track: 'Visual Logic',
    number: '28',
    title: 'Resilient Fetch, Offline Queues & Cloudflare/Backend Actions',
    duration: '7 min',
    summary: 'Combine AbortController timeouts, retry/backup endpoints, dead-letter queues, and Cloudflare D1/KV/Turnstile logic.',
    steps: [
      'Use Fetch JSON with Timeout + Fallback or Primary/Backup Fallback Chain for external endpoints that might time out or go offline.',
      'Queue failed payloads cleanly in localStorage (wf-dlq-save) and replay them when back online (wf-queue-flush).',
      'Wire Turnstile Reset, D1 Paginated queries, KV Purge, or PHP/Laravel/Rails/FastAPI POST blocks directly to button submit events.'
    ]
  },
  {
    id: 'logic-enterprise-9-domains',
    module: '11. Visual Logic Reference Guide',
    track: 'Visual Logic',
    number: '29',
    title: 'CRM, Booking (.ics), Billing, CMS, Telemetry & Ops Blocks',
    duration: '8 min',
    summary: 'Operate complete multi-domain business workflows directly from Visual Logic stacks.',
    steps: [
      'CRM & Scheduling: Compute lead scores, merge contact tokens, download RFC 5545 .ics calendar invites, and check weekday hours.',
      'Billing & CMS: Calculate mid-cycle seat proration, switch monthly/annual pricing, generate reading time and safe DOM heading TOCs, and swap i18n bundles.',
      'Analytics, PWA & Ops: Capture UTM params, track 25/50/75/100% scroll milestones, export tables to CSV, inspect rate-limit headers, and calculate 30-day SLA uptime.'
    ]
  },
  {
    id: 'enterprise-design-tokens',
    module: '12. Enterprise Site Suite',
    track: 'Enterprise',
    number: '30',
    title: 'Global CSS Design Tokens & Theme Presets',
    duration: '5 min',
    summary: 'Define sanitized :root CSS variables once and compile them automatically across every exported page.',
    steps: [
      'Open Enterprise Suite from the left rail or press Ctrl+Shift+E -> Design Tokens.',
      'Pick a starting preset (Obsidian Slate, Architectural Light, Nordic Ice, Forest Editorial, Industrial Steel) or add custom --token variables.',
      'Kaalon sanitizes token names and values strictly before writing :root variables at the top of styles.css.'
    ]
  },
  {
    id: 'enterprise-components-snapshots',
    module: '12. Enterprise Site Suite',
    track: 'Enterprise',
    number: '31',
    title: 'Reusable Components, Sync & Version Snapshots',
    duration: '6 min',
    summary: 'Promote any node into a reusable master component, update instances across pages, and safeguard work with snapshots.',
    steps: [
      'Select any section, card, or form on the canvas and click Save as Reusable Component in the Inspector or Right-Click Menu.',
      'Open Enterprise Suite -> Components to insert fresh instances onto any page or click Sync All Instances to push updates everywhere.',
      'Before major edits, visit Snapshots & Audit to save a named Project Snapshot; restoring automatically creates a pre-restore backup first.'
    ]
  },
  {
    id: 'enterprise-seo-cms-audit',
    module: '12. Enterprise Site Suite',
    track: 'Enterprise',
    number: '32',
    title: 'SEO, JSON-LD, Sitemaps, CMS JSON & Readiness Audits',
    duration: '7 min',
    summary: 'Ship search-ready static archives with structured JSON collections and verified WCAG/link health.',
    steps: [
      'In SEO & Redirects, enter your Production Base URL, per-page meta descriptions, canonical overrides, Schema.org JSON-LD type, robots.txt policy, and 301/302 rules.',
      'In CMS Collections, define structured rows (e.g. changelog, docs, team) and click Insert Bound Grid—builds export data/<slug>.json and window.__KAALON_CMS__.',
      'In Snapshots & Audit, run the readiness score checker and click Auto-Fix Safe Issues to patch missing alt text, lazy loading, field labels, rel="noopener noreferrer", and titles.'
    ]
  },
  {
    id: 'inline-edit-diagnostics',
    module: '1. Studio Workspace',
    track: 'Foundations',
    number: '33',
    title: 'Double-Click Text Editing & Board Diagnostics',
    duration: '4 min',
    summary: 'Edit copy directly on canvas and resolve duplicate headers or footers in one undoable click.',
    steps: [
      'Double-click any heading, paragraph, link, button, or card label on the editor board to edit its text live.',
      'Press Enter on single-line controls (or Ctrl+Enter inside paragraphs) to commit changes, or Escape to revert.',
      'Watch the Board Diagnostics bar above the stage for duplicate <header>, <footer>, <main>, or <nav> landmarks and click Fix Duplicates (reversible via Ctrl+Z).'
    ]
  },
  {
    id: 'site-suite-live-sync',
    module: '7. Production Deployment',
    track: 'Deployment',
    number: '34',
    title: 'Visitor Right-Click Menus, Domains & Live Preview Sync',
    duration: '6 min',
    summary: 'Customize visitor right-click behavior, configure multi-domain exports, and stream live preview edits.',
    steps: [
      'Open Site Suite from the top Workspace menu or left rail and select Visitor Right-Click to customize context menus or enable media/copy guards.',
      'Configure Domains & Subdomains to export domains.json, nginx-domains.conf, Caddyfile, and CORS _headers alongside HTML output.',
      'Enable automatic preview sync in Settings so open Live Preview windows and Desktop Host tabs reload whenever the page updates.'
    ]
  },
  {
    id: 'crm-multi-tenant-rls',
    module: '13. Multi-Tenant CRM & SaaS',
    track: 'CRM & SaaS',
    number: '35',
    title: 'Multi-Tenant CRM Architecture (PostgreSQL RLS & MySQL Views)',
    duration: '8 min',
    summary: 'Isolate every organization inside shared or partitioned SQL databases using tenant policies and parameterized queries.',
    steps: [
      'Start from the Atlas Enterprise CRM template or open Site Suite -> CRM Infrastructure and enable Bundle CRM backend & migrations on export.',
      'Choose PostgreSQL 16 (Strict Row-Level Security) to emit ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY, and tenant_isolation policies bound to app.current_org_id.',
      'Or select MySQL 8.4 to emit InnoDB tables keyed by org_id alongside CREATE OR REPLACE VIEW v_tenant_* isolation views.',
      'Define custom CRM objects such as Account, Deal, or Subscription with typed columns (text, integer, numeric, boolean, timestamptz, uuid, jsonb) and export 002_custom_objects.sql.'
    ],
    snippet: `ALTER TABLE crm_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_tickets FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON crm_tickets
  USING (org_id = current_setting('app.current_org_id', true)::uuid);`
  },
  {
    id: 'crm-roles-workflows-forecast',
    module: '13. Multi-Tenant CRM & SaaS',
    track: 'CRM & SaaS',
    number: '36',
    title: 'Role Hierarchies, Territories, Formulas & Server Workflows',
    duration: '7 min',
    summary: 'Configure role trees, regional sales territories, multi-currency pipeline rollups, and declarative workflow rules.',
    steps: [
      'Enable Role Hierarchy & Territories in Site Suite -> CRM Infrastructure to generate crm_roles, crm_territories, and crm_record_shares tables.',
      'Enable Multi-Currency Pipeline Forecasting to generate crm_currencies, weighted crm_pipeline_stages, and crm_forecasts ledger tables.',
      'Enable Declarative Formulas & Server Workflows to emit server/crm/workflowEngine.ts with evaluateFormulaExpression and evaluateWorkflowRules using safe AST evaluation rather than eval().',
      'Inspect 003_enterprise_crm_commerce.sql and server/crm/apiRoutes.ts directly inside the live preview pane before exporting your backend bundle.'
    ]
  },
  {
    id: 'crm-saml-scim-sla-mail',
    module: '13. Multi-Tenant CRM & SaaS',
    track: 'CRM & SaaS',
    number: '37',
    title: 'SAML 2.0 SSO, SCIM 2.0 Provisioning & SLA Escalation Workers',
    duration: '7 min',
    summary: 'Connect corporate identity providers, monitor P1/P2/P3 response deadlines, and rate-limit transactional notifications.',
    steps: [
      'Configure your SAML Entity ID, ACS callback URL, and /scim/v2 base path inside CRM Infrastructure -> SAML 2.0 SSO & SCIM 2.0 Provisioning.',
      'Generated server/crm/samlScimRouter.ts emits SP metadata XML and validates SCIM bearer secrets using constant-time crypto.timingSafeEqual.',
      'Set cron schedules and P1/P2/P3 thresholds to generate server/crm/slaWorker.ts with SKIP LOCKED queue queries for breach detection.',
      'Configure SMTP, SES, Postmark, or Cloudflare Email delivery limits in Mail Routing, then verify SPF, DKIM, and DMARC TXT records on your domain before production mail send.'
    ]
  },
  {
    id: 'commerce-saas-billing',
    module: '14. Commerce & SaaS Billing',
    track: 'Commerce',
    number: '38',
    title: 'Shopping Storefronts, Inventory & PCI-Safe SaaS Billing',
    duration: '7 min',
    summary: 'Pair storefront product grids and cart logic blocks with integer-cent server order calculation and signed webhooks.',
    steps: [
      'Build product grids, cart drawers, and checkout forms using Commerce sections or start from Meridian Marketplace.',
      'Enable Commerce & SaaS Billing Backend in Site Suite -> CRM Infrastructure to generate shop_products, shop_orders, shop_order_items, saas_subscriptions, and billing_webhook_events tables.',
      'Exported server/crm/commerceRouter.ts exposes recalculateOrderTotalsCents() so totals are computed strictly server-side from product unit prices rather than browser payloads.',
      'Verify incoming payment processor webhooks using verifyPaymentWebhookHmac() with timingSafeEqual and gate subscription seats with hasActiveEntitlement().'
    ]
  },
  {
    id: 'dashboards-enterprise-portals',
    module: '14. Commerce & SaaS Billing',
    track: 'Enterprise',
    number: '39',
    title: 'Executive Dashboards & Multi-Department Corporate Portals',
    duration: '6 min',
    summary: 'Combine free-roam canvas layout, shared regions, and multi-page folders for large websites and internal consoles.',
    steps: [
      'Start from Helix Global Enterprise or Vanguard SaaS to structure department portals, trust centers, KPI grids, and filterable directories.',
      'Lock global navigation headers and footers as Shared Regions in Site Suite so links update consistently across dozens of pages and nested routes.',
      'Use Free-Roam Arrow Key nudges and broken-line pixel measurements on the canvas to fine-tune dense tables, KPI tiles, and form groups.',
      'Export clean static bundles (.zip) or full-stack backend archives (Express, FastAPI, Laravel, PHP, Rails, Sinatra, Go) paired with Docker Compose.'
    ]
  },
  {
    id: 'kaalon-sdk-and-cli',
    module: '15. kaalon-sdk & CLI',
    track: 'Deployment',
    number: '40',
    title: 'Installing kaalon-sdk and Running kaalon CLI Migrations',
    duration: '6 min',
    summary: 'Use the open-source kaalon-sdk package and kaalon CLI in external Node.js, TypeScript, and browser applications.',
    steps: [
      'Install the SDK package with npm install kaalon-sdk (or npm install ./packages/kaalon-sdk inside the Kaalon workspace) and import subpath modules kaalon-sdk/ui, /runtime, /api, /crypto, and /crm.',
      'Run npx kaalon init ./my-app to scaffold kaalon.crm.schema.json and a typed multi-tenant client starter kaalon.client.ts.',
      'Run npx kaalon crm:migrate ./kaalon.crm.schema.json --dialect postgresql --out ./db/migrations to generate 001_tenant_core.sql and 002_custom_objects.sql from JSON schemas.',
      'Run npx kaalon verify ./bundle.kaalon to inspect SHA-256 checksums and decrypt KAALON01 AES-256-GCM project archives cleanly.'
    ],
    snippet: `npx kaalon init ./my-crm
npx kaalon crm:migrate ./my-crm/kaalon.crm.schema.json --dialect postgresql --out ./db/migrations
npx kaalon verify ./bundle.kaalon --passphrase "$KAALON_PASSPHRASE"`
  }
];

const COMPLETED_KEY = 'kaalon.academy.completed.v1';
const THEME_KEY = 'kaalon.docs.theme';

function loadCompleted(): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveCompleted(set: Set<string>): void {
  try {
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage errors
  }
}

function initCoursePage(): void {
  const root = document.getElementById('course-root');
  if (!root) return;

  const isEmbedded =
    new URLSearchParams(window.location.search).get('embedded') === '1' ||
    window.self !== window.top ||
    Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

  const savedTheme = localStorage.getItem(THEME_KEY) === 'obsidian' ? 'obsidian' : 'light';
  document.documentElement.dataset.theme = savedTheme;

  const completed = loadCompleted();
  let activeTrack: Track = 'all';
  const hashLesson = window.location.hash.replace('#', '');
  let activeId = LESSONS.some((l) => l.id === hashLesson) ? hashLesson : LESSONS[0].id;

  const header = document.createElement('header');
  header.className = 'docs-header';
  const headerInner = document.createElement('div');
  headerInner.className = 'docs-header-inner';

  const brand = document.createElement(isEmbedded ? 'div' : 'a');
  brand.className = 'docs-brand';
  if (!isEmbedded && brand instanceof HTMLAnchorElement) {
    brand.href = '../landing/index.html';
  }
  brand.appendChild(createKaalonLogo(32));
  const brandLabel = document.createElement('span');
  brandLabel.textContent = 'Kaalon';
  brand.appendChild(brandLabel);

  const nav = document.createElement('nav');
  nav.className = 'docs-nav';
  const suffix = isEmbedded ? '?embedded=1' : '';
  const links = isEmbedded
    ? [
        { label: 'Academy', href: `./index.html${suffix}`, active: true },
        { label: 'Help & FAQ', href: `../help/index.html${suffix}`, active: false },
      ]
    : [
        { label: 'Studio', href: '../index.html', active: false },
        { label: 'Overview', href: '../landing/index.html', active: false },
        { label: 'Academy', href: './index.html', active: true },
        { label: 'Help & FAQ', href: '../help/index.html', active: false },
      ];
  for (const l of links) {
    const a = document.createElement('a');
    a.className = 'docs-nav-link' + (l.active ? ' active' : '');
    a.href = l.href;
    a.textContent = l.label;
    nav.appendChild(a);
  }

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'docs-theme-btn';
  themeBtn.textContent = savedTheme === 'light' ? 'Dark' : 'Light';
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'obsidian' : 'light';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    themeBtn.textContent = next === 'light' ? 'Dark' : 'Light';
  });
  nav.appendChild(themeBtn);
  headerInner.append(brand, nav);
  header.appendChild(headerInner);

  const hero = document.createElement('section');
  hero.className = 'docs-hero';
  const h1 = document.createElement('h1');
  h1.textContent = 'Kaalon Academy';
  const heroDesc = document.createElement('p');
  heroDesc.textContent = 'Structured hands-on lessons and live catalog reference covering every Section, Element, Visual Logic block, Site Suite tool, and Hosting workflow.';

  const progressRow = document.createElement('div');
  progressRow.className = 'docs-progress-row';

  const pillsWrap = document.createElement('div');
  pillsWrap.className = 'docs-track-pills';

  const meterWrap = document.createElement('div');
  meterWrap.className = 'docs-progress-meter';
  const meterText = document.createElement('span');
  const meterTrack = document.createElement('div');
  meterTrack.className = 'docs-progress-track';
  const meterFill = document.createElement('div');
  meterFill.className = 'docs-progress-fill';
  meterTrack.appendChild(meterFill);
  meterWrap.append(meterText, meterTrack);

  progressRow.append(pillsWrap, meterWrap);
  hero.append(h1, heroDesc, progressRow);

  const shell = document.createElement('main');
  shell.className = 'course-shell';
  const sidebar = document.createElement('aside');
  sidebar.className = 'course-sidebar';
  const contentWrap = document.createElement('div');
  shell.append(sidebar, contentWrap);

  if (isEmbedded) {
    root.replaceChildren(header, hero, shell);
  } else {
    const footer = document.createElement('footer');
    footer.className = 'docs-footer';
    const footerInner = document.createElement('div');
    footerInner.className = 'docs-footer-inner';
    const fLeft = document.createElement('span');
    fLeft.textContent = 'Kaalon Open-Source Website Builder (MIT License)';
    const fRight = document.createElement('div');
    fRight.style.display = 'flex';
    fRight.style.gap = '16px';
    const fHelp = document.createElement('a');
    fHelp.href = '../help/index.html';
    fHelp.textContent = 'Help Center & FAQ';
    const fStudio = document.createElement('a');
    fStudio.href = '../index.html';
    fStudio.textContent = 'Open Studio';
    fRight.append(fHelp, fStudio);
    footerInner.append(fLeft, fRight);
    footer.appendChild(footerInner);
    root.replaceChildren(header, hero, shell, footer);
  }

  const render = () => {
    const visibleLessons = activeTrack === 'all' ? LESSONS : LESSONS.filter((l) => l.track === activeTrack);
    if (!visibleLessons.some((l) => l.id === activeId) && visibleLessons.length > 0) {
      activeId = visibleLessons[0].id;
    }

    const pct = Math.round((completed.size / LESSONS.length) * 100);
    meterText.textContent = `${completed.size}/${LESSONS.length} completed (${pct}%)`;
    meterFill.style.width = `${pct}%`;

    pillsWrap.replaceChildren();
    const tracks: { id: Track; label: string }[] = [
      { id: 'all', label: 'All Tracks' },
      { id: 'Foundations', label: 'Foundations & UX' },
      { id: 'Sections', label: 'Sections' },
      { id: 'Elements', label: 'Elements' },
      { id: 'Visual Logic', label: 'Visual Logic' },
      { id: 'Enterprise', label: 'Enterprise Suite' },
      { id: 'CRM & SaaS', label: 'CRM & SaaS' },
      { id: 'Commerce', label: 'Commerce & Billing' },
      { id: 'Branding', label: 'Branding & Favicon' },
      { id: 'Deployment', label: 'Hosting & SDK' },
      { id: 'Reference', label: 'Catalog Reference (1,664)' },
    ];
    for (const tr of tracks) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'docs-pill-btn' + (activeTrack === tr.id ? ' active' : '');
      btn.textContent = tr.label;
      btn.addEventListener('click', () => {
        activeTrack = tr.id;
        render();
      });
      pillsWrap.appendChild(btn);
    }

    if (activeTrack === 'Reference') {
      renderReferenceMode();
      return;
    }

    sidebar.hidden = false;
    shell.classList.remove('is-reference-mode');

    sidebar.replaceChildren();
    const modules = Array.from(new Set(visibleLessons.map((l) => l.module)));
    for (const mod of modules) {
      const modBox = document.createElement('div');
      modBox.className = 'course-module';
      const modTitle = document.createElement('div');
      modTitle.className = 'course-module-title';
      modTitle.textContent = mod;
      modBox.appendChild(modTitle);

      for (const lesson of visibleLessons.filter((l) => l.module === mod)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'course-lesson-btn' + (lesson.id === activeId ? ' active' : '');
        const txt = document.createElement('span');
        txt.textContent = `${lesson.number}. ${lesson.title}`;
        const chk = document.createElement('span');
        chk.className = 'lesson-status-check' + (completed.has(lesson.id) ? ' done' : '');
        chk.textContent = completed.has(lesson.id) ? '✓' : '';
        btn.append(txt, chk);
        btn.addEventListener('click', () => {
          activeId = lesson.id;
          window.history.replaceState(null, '', `#${lesson.id}`);
          render();
          contentWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        modBox.appendChild(btn);
      }
      sidebar.appendChild(modBox);
    }

    const activeIdx = visibleLessons.findIndex((l) => l.id === activeId);
    const lesson = visibleLessons[activeIdx] || visibleLessons[0];
    contentWrap.replaceChildren();
    if (!lesson) return;

    const article = document.createElement('article');
    article.className = 'course-article';

    const metaBar = document.createElement('div');
    metaBar.className = 'lesson-meta-bar';
    const metaLeft = document.createElement('span');
    metaLeft.textContent = `${lesson.module} — Lesson ${lesson.number}`;
    const metaRight = document.createElement('span');
    metaRight.textContent = `${lesson.track} | ${lesson.duration}`;
    metaBar.append(metaLeft, metaRight);

    const h2 = document.createElement('h2');
    h2.textContent = lesson.title;

    const summary = document.createElement('p');
    summary.className = 'lesson-summary';
    summary.textContent = lesson.summary;

    const stepsTitle = document.createElement('div');
    stepsTitle.className = 'lesson-section-heading';
    stepsTitle.textContent = 'Walkthrough Steps';

    const ol = document.createElement('ol');
    ol.className = 'lesson-steps';
    for (const s of lesson.steps) {
      const li = document.createElement('li');
      li.textContent = s;
      ol.appendChild(li);
    }

    article.append(metaBar, h2, summary, stepsTitle, ol);

    if (lesson.snippet) {
      const codeHeading = document.createElement('div');
      codeHeading.className = 'lesson-section-heading';
      codeHeading.textContent = 'Reference Output';
      const pre = document.createElement('pre');
      pre.className = 'lesson-code-box';
      pre.textContent = lesson.snippet;
      article.append(codeHeading, pre);
    }

    const foot = document.createElement('div');
    foot.className = 'lesson-footer';

    const isDone = completed.has(lesson.id);
    const toggleDoneBtn = document.createElement('button');
    toggleDoneBtn.type = 'button';
    toggleDoneBtn.className = 'docs-btn' + (isDone ? '' : ' docs-btn-primary');
    toggleDoneBtn.textContent = isDone ? 'Completed (Click to Reset)' : 'Mark Lesson Completed';
    toggleDoneBtn.addEventListener('click', () => {
      if (completed.has(lesson.id)) completed.delete(lesson.id);
      else completed.add(lesson.id);
      saveCompleted(completed);
      render();
    });

    const navBtns = document.createElement('div');
    navBtns.style.display = 'flex';
    navBtns.style.gap = '8px';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'docs-btn';
    prevBtn.textContent = '← Previous';
    prevBtn.disabled = activeIdx <= 0;
    prevBtn.addEventListener('click', () => {
      if (activeIdx > 0) {
        activeId = visibleLessons[activeIdx - 1].id;
        window.history.replaceState(null, '', `#${activeId}`);
        render();
      }
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'docs-btn';
    nextBtn.textContent = 'Next →';
    nextBtn.disabled = activeIdx < 0 || activeIdx >= visibleLessons.length - 1;
    nextBtn.addEventListener('click', () => {
      if (activeIdx >= 0 && activeIdx < visibleLessons.length - 1) {
        activeId = visibleLessons[activeIdx + 1].id;
        window.history.replaceState(null, '', `#${activeId}`);
        render();
      }
    });

    navBtns.append(prevBtn, nextBtn);
    foot.append(toggleDoneBtn, navBtns);
    article.appendChild(foot);
    contentWrap.appendChild(article);
  };

  let refScope: 'sections' | 'elements' | 'logic' = 'sections';
  let refCat = 'All';
  let refQuery = '';
  let refLimit = 36;

  function renderReferenceMode(): void {
    sidebar.hidden = true;
    shell.classList.add('is-reference-mode');
    contentWrap.replaceChildren();

    const wrap = document.createElement('article');
    wrap.className = 'course-article course-ref-panel';

    const head = document.createElement('div');
    head.className = 'course-ref-head';
    const h2 = document.createElement('h2');
    h2.textContent = 'Sections, Elements & Visual Logic How-To Reference';
    const sub = document.createElement('p');
    sub.className = 'lesson-summary';
    sub.textContent = `Search across all ${SECTION_DEFINITIONS.length} Sections, ${BLOCK_DEFINITIONS.length} Elements, and ${LOGIC_BLOCK_SPECS.length} Visual Logic Blocks with inspector properties and wiring instructions.`;
    head.append(h2, sub);

    const controls = document.createElement('div');
    controls.className = 'course-ref-controls';

    const scopeSeg = document.createElement('div');
    scopeSeg.className = 'course-ref-scope';
    for (const sc of [
      { id: 'sections' as const, label: `Sections (${SECTION_DEFINITIONS.length})` },
      { id: 'elements' as const, label: `Elements (${BLOCK_DEFINITIONS.length})` },
      { id: 'logic' as const, label: `Visual Logic (${LOGIC_BLOCK_SPECS.length})` },
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'docs-pill-btn' + (refScope === sc.id ? ' active' : '');
      b.textContent = sc.label;
      b.addEventListener('click', () => {
        refScope = sc.id;
        refCat = 'All';
        refLimit = 36;
        renderReferenceMode();
      });
      scopeSeg.appendChild(b);
    }

    const searchInp = document.createElement('input');
    searchInp.type = 'search';
    searchInp.className = 'course-ref-input';
    searchInp.placeholder = 'Search by name, category, tag, or how-to keyword...';
    searchInp.value = refQuery;

    const catSel = document.createElement('select');
    catSel.className = 'course-ref-select';
    const allCategories =
      refScope === 'sections'
        ? SECTION_CATEGORIES
        : refScope === 'elements'
          ? BLOCK_CATEGORIES
          : Array.from(new Set(LOGIC_BLOCK_SPECS.map((s) => s.category)));
    for (const c of ['All', ...allCategories]) {
      const o = document.createElement('option');
      o.value = c;
      o.textContent = c === 'All' ? 'All Categories' : c;
      o.selected = refCat === c;
      catSel.appendChild(o);
    }
    catSel.addEventListener('change', () => {
      refCat = catSel.value;
      refLimit = 36;
      renderGrid();
    });

    controls.append(scopeSeg, catSel, searchInp);

    const countInfo = document.createElement('div');
    countInfo.className = 'lesson-section-heading';

    const grid = document.createElement('div');
    grid.className = 'course-ref-grid';

    const moreWrap = document.createElement('div');
    moreWrap.className = 'course-ref-more';

    const renderGrid = () => {
      grid.replaceChildren();
      moreWrap.replaceChildren();
      const q = refQuery.trim().toLowerCase();

      interface RefCardData {
        title: string;
        badge: string;
        summary: string;
        howto: string;
        recipe: string;
      }

      const matches: RefCardData[] = [];
      if (refScope === 'sections') {
        for (const s of SECTION_DEFINITIONS) {
          if (refCat !== 'All' && s.category !== refCat) continue;
          if (q && !`${s.label} ${s.category} ${s.summary} ${s.id}`.toLowerCase().includes(q)) continue;
          const doc = getBlockDoc(s.id);
          matches.push({
            title: s.label,
            badge: `${s.category} | Section`,
            summary: doc?.overview || s.summary,
            howto: `Drag onto canvas or click to choose Before / After / Top / Bottom. Properties: ${(doc?.keyProperties ?? ['Layout', 'Spacing']).slice(0, 2).join(', ')}.`,
            recipe: doc?.logicRecipe || 'Bind click/submit triggers in Visual Logic Studio.',
          });
        }
      } else if (refScope === 'elements') {
        for (const b of BLOCK_DEFINITIONS) {
          if (refCat !== 'All' && b.category !== refCat) continue;
          if (q && !`${b.label} ${b.category} ${b.tag} ${b.id}`.toLowerCase().includes(q)) continue;
          const doc = getBlockDoc(b.id);
          matches.push({
            title: b.label,
            badge: `${b.category} | <${b.tag}>`,
            summary: doc?.overview || `Configurable <${b.tag}> UI element.`,
            howto: `Place inside any container or section; inspect Layout, Visibility Gates, Glass Optics, or API Connector.`,
            recipe: doc?.logicRecipe || 'Target by element selector in Visual Logic Blocks.',
          });
        }
      } else {
        for (const sp of LOGIC_BLOCK_SPECS) {
          if (refCat !== 'All' && sp.category !== refCat) continue;
          if (q && !`${sp.label} ${sp.category} ${sp.kind} ${sp.description ?? ''}`.toLowerCase().includes(q)) continue;
          matches.push({
            title: sp.label,
            badge: `${sp.category} | ${sp.shape}`,
            summary: getLogicBlockDescription(sp),
            howto:
              sp.fields.length > 0
                ? `Configure parameters: ${sp.fields.map((f) => f.label || f.key).join(', ')}.`
                : 'Runs with zero extra input configuration.',
            recipe: sp.example || 'Snap inside any Event Hat or C-Block control; wrapped automatically in try/catch isolation.',
          });
        }
      }

      countInfo.textContent = q
        ? `${matches.length} matching item(s)`
        : `Showing ${Math.min(refLimit, matches.length)} of ${matches.length} entries`;

      for (const item of matches.slice(0, refLimit)) {
        const card = document.createElement('div');
        card.className = 'course-ref-card';
        const cTop = document.createElement('div');
        cTop.className = 'course-ref-card-top';
        const cTitle = document.createElement('strong');
        cTitle.textContent = item.title;
        const cBadge = document.createElement('span');
        cBadge.className = 'course-ref-badge';
        cBadge.textContent = item.badge;
        cTop.append(cTitle, cBadge);

        const cSum = document.createElement('p');
        cSum.className = 'course-ref-text';
        cSum.textContent = item.summary;

        const cHow = document.createElement('div');
        cHow.className = 'course-ref-howto';
        cHow.textContent = `How-to: ${item.howto}`;

        const cRec = document.createElement('div');
        cRec.className = 'course-ref-recipe';
        cRec.textContent = `Usage: ${item.recipe}`;

        card.append(cTop, cSum, cHow, cRec);
        grid.appendChild(card);
      }

      if (refLimit < matches.length) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'docs-btn docs-btn-primary';
        moreBtn.textContent = 'Load More Entries';
        moreBtn.addEventListener('click', () => {
          refLimit += 48;
          renderGrid();
        });
        moreWrap.appendChild(moreBtn);
      }
    };

    searchInp.addEventListener('input', () => {
      refQuery = searchInp.value;
      refLimit = 36;
      renderGrid();
    });

    renderGrid();
    wrap.append(head, controls, countInfo, grid, moreWrap);
    contentWrap.appendChild(wrap);
  }

  render();
}

initCoursePage();
