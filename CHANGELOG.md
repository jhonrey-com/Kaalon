# Changelog

All notable changes to Kaalon are documented in this file.

## [3.0.0] - 2026-12-05

### Added
- **First-Launch Studio Preferences Wizard (`src/ui/onboardingModal.ts`, `src/core/settings.ts`):** Added a 3-step setup dialog on initial launch to choose building profile, studio theme, accent color, control spacing, default website theme mode, preferred edge dock side, editor workspace view mode, canvas grid visibility, and safe auto-fix prompts. Can be reopened anytime from **Settings -> Appearance**.
- **Website Theme Switcher & Palette Compiler (`src/core/blocks.ts`, `src/core/htmlCodec.ts`, `src/ui/inspector.ts`, `src/ui/canvas.ts`):** Added atomic `theme-toggle` block (`data-kaalon-theme-toggle="true"`), **Website Theme Mode** selector (`dark` | `light` | `auto`), live Studio canvas preview, and exported `:root[data-kaalon-site-theme="dark" | "light"]` rules with vanilla JavaScript runtime persistence.
- **Draggable & Swappable Studio Drawers (`src/ui/drawerDrag.ts`, `src/ui/leftPanel.ts`, `src/ui/inspector.ts`):** Added pointer tear-off dragging on drawer headers to float panels inside the workspace, preview left/right dock zones, snap to either edge with automatic sibling swapping, and restore placement via re-dock button or header double-click.
- **Smart Magnetic Resizing & Structured Layout Containers (`src/ui/freeRoam.ts`, `src/ui/dragDrop.ts`, `src/core/state.ts`):** Added parent/sibling edge snapping with distance guides, `clampBounds`, `keepAspect`, and percentage-based constraint resolution (`parseConstraintPx`), plus structured `data-kaalon-layout` Grid/Flex drop routing with atomic `moveNodeIntoLayout`.
- **Self-Hosted VPS Control Panel & Installers (`src/ui/vpsPanelView.ts`, `server/index.mjs`, `deploy/`):** Upgraded the VPS control panel UI and customization flow inside Kaalon Studio alongside panel-only Linux, macOS, and Windows install scripts.

### Changed
- **Viewport-Locked Framed Workspace & Uncluttered Navigation (`src/styles/studio.css`, `src/ui/topbar.ts`, `src/ui/canvas.ts`):** Fixed `.kaalon-shell` to the active viewport bounds (`100dvh`) so all Studio pages keep consistent top/bottom spacing and `12px` rounded borders across laptop and desktop screen sizes, made fluid desktop fill the editor board edge-to-edge, toned down drawer shadows in dark and light modes, animated the **Details** diagnostics drawer from the top with inline code fix snippets (`src/core/diagnostics.ts`), and hid editor-only controls on Tools & Configuration pages.

## [2.5.0] - 2026-12-03

### Fixed
- **Sections & Elements Tab State Preservation (`src/ui/leftPanel.ts`):** Kept search queries, selected categories, pagination limits, and scroll positions separate per mode so toggling between Sections and Elements never resets user progress.
- **Transparent Security Audit Review (`src/core/securityScanner.ts`, `src/ui/securityModal.ts`):** Replaced opaque bulk replacements with explicit finding explanations (`whyItMatters`, `proposedFix`), per-finding approval buttons, batch checkboxes, and undoable `store.applyProjectMutator` integration.

### Added
- **Inline Text Editing & Undoable Board Diagnostics (`src/ui/canvas.ts`, `src/core/diagnostics.ts`, `src/styles/studio.css`):** Expanded double-click inline editing across text elements and icon+text buttons/links (`Enter`/`Ctrl+Enter`/`Escape`), highlighted duplicate `<header>`, `<footer>`, `<main>`, and `<nav>` landmarks on the stage, and added a 1-click **Fix Duplicates** action backed by Undo/Redo.
- **Compact Context Menus & Published Visitor Right-Click Builder (`src/ui/contextMenu.ts`, `src/core/types.ts`, `src/core/enterpriseSuite.ts`, `src/core/htmlCodec.ts`, `src/ui/enterpriseModal.ts`):** Replaced oversized grid menus with a 248px single-column native dropdown menu split cleanly between Web and Desktop editions, plus configurable published-site visitor right-click menus (`custom`, `disabled`, media/copy/selection restrictions).
- **Full-Page Views for Site Suite, Security, AI & Dedicated Settings (`src/main.ts`, `src/ui/enterpriseModal.ts`, `src/ui/securityModal.ts`, `src/ui/aiStudioPanel.ts`, `src/ui/settingsModal.ts`):** Converted modal dialogs into 2-column full-page workspace views and removed unnecessary label buzzwords.
- **New-Site Templates & Q&A Gating + 5 New Templates (`src/core/certifiedTemplates.ts`, `src/ui/templatesModal.ts`, `src/ui/dashboardView.ts`, `src/ui/setupView.ts`, `src/ui/topbar.ts`, `src/ui/studioRail.ts`):** Scoped Templates Gallery and Setup Q&A to creating a new website from the Dashboard and added `Basic Starter`, `Chronicle Blog`, `Townhall Forum`, `Codex Docs`, and `Monolith Portfolio`.
- **Illustrator-Grade Brand Studio, Personalized Guide & System-Browser Academy/Help (`src/ui/logoStudio.ts`, `src/core/guideRecommendations.ts`, `src/ui/elementsGuideView.ts`, `src-tauri/src/lib.rs`, `src/ui/docsModal.ts`, `src/pages/course.ts`, `src/pages/help.ts`):** Added single-key Illustrator shortcuts (`V`, `A`, `P`, `M`, `U`, `L`, `Y`, `\`, `T`, `I`, `H`, `Z`), radial gradients, and stroke caps; converted Guide into a personalized recommended landing page; and launched Academy and Help Center in the system browser on Desktop (`open_external_url`) and a new tab on Web.
- **Real-Time Live Preview & Hosting Auto-Sync (`src-tauri/src/server.rs`, `src/ui/serverModal.ts`, `src/core/settings.ts`, `src/main.ts`):** Added `/__kaalon_rev` live-reload script injection for Desktop Host previews, `BroadcastChannel` live DOM syncing for Web Preview windows, and optional VPS auto-publish / deploy webhook triggers.

## [2.4.0] - 2026-12-03

### Fixed
- **Desktop Startup & Dialog Scrollability (`src-tauri/tauri.conf.json`, `vite.desktop.config.ts`, `src/main.ts`, `src/styles/tokens.css`, `src/styles/studio.css`):** Prevented blank white desktop launches by adding a dark `#16181d` window background, updating Tauri CSP and `devCsp`, aliasing `dist-desktop/index.html` from `desktop.html`, wrapping bootstrap in a workspace recovery handler, defining `--bg-elevated` and `--accent-soft` theme tokens, and making `.studio-modal-body` cleanly scrollable inside bounded flex dialogs.
- **Drag Preview Stability (`src/ui/dragDrop.ts`, `src/styles/studio.css`):** Added ghost-rect deadzone checks, 110ms hover hysteresis cooldowns, suppressed competing line indicators, and bounded `.kaalon-inboard-drop-preview` height to stop fast pointer-oscillation flicker.
- **Unique Category-Matched Section & Element Vectors (`src/ui/sectionVectors.ts`, `src/ui/leftPanel.ts`):** Added category-specific SVG archetypes with deterministic per-ID variation across all sections and `createElementVectorGlyph` tiles in the Elements drawer.

### Added
- **Nested Page Folders, Access Control, Cookie Consent, Tracking & Searchable Media Library (`src/core/types.ts`, `src/core/state.ts`, `src/core/htmlCodec.ts`, `src/core/enterpriseSuite.ts`, `src/ui/leftPanel.ts`, `src/ui/enterpriseModal.ts`):** Supported `/` folder paths on pages with automatic relative `../` asset links, per-page `public`/`auth`/`passcode`/`private` gating, expiration timestamps, custom URL rewrites in `_redirects`, cookie policy banners (`SameSite`/`Secure`), DNT-aware telemetry, and a searchable Media Library filterable by asset kind.
- **Interconnected Domains & Subdomains (`src/core/enterpriseSuite.ts`, `src/core/htmlCodec.ts`, `src/ui/enterpriseModal.ts`):** Added Domain Network management for primary/linked domains and subdomain routes, exporting `domains.json`, `nginx-domains.conf`, `Caddyfile`, CORS `_headers`, and `window.__KAALON_DOMAINS__`.
- **Categorized Device/OS Simulator, Uncollapsible Context Panel & Redesigned Header (`src/core/devicePresets.ts`, `src/ui/contextMenu.ts`, `src/ui/canvas.ts`, `src/ui/topbar.ts`, `src/styles/studio.css`):** Categorized Desktop/Tablet/Phone/Custom WxH presets, added color-scheme/reduced-motion/touch-target toggles, replaced cascading submenus with a responsive 2-column/1-column opaque right-click menu, and moved `Sites`, `Setup Q&A`, and `Guide` into a clean Figma/Wix-style Workspace menu dropdown alongside distinct Web and Desktop titlebar layouts.

## [2.3.0] - 2026-12-03

### Added
- **In-Board Live Visual Drag Preview & Placement Prompt (`src/ui/dragDrop.ts`, `src/ui/insertPrompt.ts`, `src/ui/leftPanel.ts`, `src/ui/quickInsertOverlay.ts`):** Render style-accurate visual previews directly inside the canvas board at hovered insertion targets while dragging, show matching counts exclusively when searching in Left Panel, and prompt for explicit placement (`Before`, `Inside`, `After`, `Top`, `Bottom`, or `Disregard`) on click.
- **Website Trash Recovery, Confirmation Dialogs & Settings Preference (`src/core/workspaceRegistry.ts`, `src/core/settings.ts`, `src/ui/confirmDialog.ts`, `src/ui/dashboardView.ts`, `src/ui/settingsModal.ts`):** Move deleted sites into a recoverable Trash view by default, allow restoring or emptying Trash with explicit confirmation prompts, and configure Trash vs confirmed permanent delete in Settings.
- **Theme-Matched Studio Right-Click Menu & Device/OS Simulation (`src/core/devicePresets.ts`, `src/core/state.ts`, `src/ui/contextMenu.ts`, `src/ui/canvas.ts`, `src/ui/topbar.ts`):** Added right-click submenus across Web and Desktop matching Obsidian/Light themes, 8 device presets, portrait/landscape orientation, host/preset OS detection (`Auto`, `Windows`, `macOS`, `iOS`, `Android`, `Linux`), and live visibility-rule previewing.
- **Expanded Kaalon Academy Courses & Live Reference (`src/pages/course.ts`, `src/styles/docs.css`):** Expanded Academy to 32 structured lessons covering every Section, Element, Visual Logic domain, UX tool, and Enterprise Suite workflow, plus a searchable Catalog Reference over all `1,664` items.

## [2.2.0] - 2026-12-03

### Added
- **Enterprise Site Suite (`src/core/enterpriseSuite.ts`, `src/ui/enterpriseModal.ts`, `src/core/state.ts`, `src/core/htmlCodec.ts`, `src/ui/inspector.ts`):** Added Global CSS Design Tokens with 5 theme presets, Reusable Components with cross-page instance syncing, SEO & Redirects tooling (`meta` description, OpenGraph, Schema.org JSON-LD, `sitemap.xml`, `robots.txt`, `_redirects`), Headless CMS Collections exported to `data/<slug>.json` and `window.__KAALON_CMS__`, named Project Snapshots with non-destructive restore, and WCAG/SEO/Performance Readiness Audits with 1-click auto-fixes (`Ctrl+Shift+E`).
- **560 New Enterprise Catalog Items (`1,664` Total) (`src/core/catalog/logicEnterpriseKinds.ts`, `src/core/catalog/logicEnterpriseCatalog.ts`, `src/core/catalog/elementsEnterpriseCatalog.ts`, `src/core/catalog/sectionsEnterpriseCatalog.ts`, `src/ui/sectionVectors.ts`):** Added 180 Visual Logic blocks across CRM, Booking/Calendar, SaaS Billing, Headless CMS/i18n, Analytics/UTM, Browser/PWA, Workflows, Realtime Sync, and Edge Ops (`521` total), plus 200 Elements (`641` total) and 180 Sections (`502` total) with category-matched vector thumbnails and fallback assets.

## [2.1.0] - 2026-12-02

### Fixed
- **Studio Workspace Layout, Collapse & Split Code Bounds (`src/styles/studio.css`, `src/ui/canvas.ts`):** Unified `.kaalon-workspace` columns with CSS variables so left-collapsed, right-collapsed, Focus, Design, and responsive breakpoints (`<= 1360px` and `<= 1180px`) never clip controls or overflow horizontally, and bounded Split Code height within the center grid.
- **ResizeObserver & Floating Toolbar Stability (`src/ui/canvas.ts`):** Coalesced adaptive canvas scaling into `requestAnimationFrame` with memoized geometry keys to eliminate `ResizeObserver loop` browser warnings, and hid or clamped `.canvas-toolbar` when leaving the editor or scrolling off-screen.
- **Media Panel Upload/URL Controls, Blocks Pagination & Inspector Scroll (`src/ui/leftPanel.ts`, `src/ui/inspector.ts`):** Restored Image/Video upload and URL/YouTube embed forms above the Brand Library in the Media tab, replaced the wrapped blocks category grid with a sticky dropdown selector and 48-item pagination, skipped redundant block-list rebuilds on canvas clicks, and preserved Inspector scroll position across property edits.

### Added
- **540 New Pro Catalog Items (`1,104` Total) with Runtime Fallbacks (`src/core/catalog/logicProKinds.ts`, `src/core/catalog/logicProCatalog.ts`, `src/core/catalog/elementsProCatalog.ts`, `src/core/catalog/sectionsProCatalog.ts`, `src/core/logicCompiler.ts`, `src/core/htmlCodec.ts`, `src/ui/sectionVectors.ts`):** Added 160 Visual Logic blocks (`341` total) with stack-level and per-block `try/catch` error isolation, 200 Elements (`441` total), and 180 Sections (`322` total) with SVG thumbnail artwork and `data-kaalon-fallback-src` runtime image error recovery.

## [2.0.0] - 2026-12-02

### Added
- **Full-Page Template Setup Q&A & Brand Studio Library (`src/ui/setupView.ts`, `src/core/templateWizard.ts`, `src/core/brandLibrary.ts`, `src/ui/logoStudio.ts`, `src/ui/leftPanel.ts`):** Added a dedicated 5-step Setup Q&A page covering brand identity, uploaded or saved SVG logos and favicons, domain, language, currency, shared header/footer lock, auth mode, SQL/NoSQL database selection, Cloudflare edge bindings, payments, and BYOK endpoints, paired with a reusable Saved Brand Library.
- **Smooth Workspace Transitions, Field Icons, Glass/Feather & Visibility Gates (`src/styles/studio.css`, `src/ui/inspector.ts`, `src/core/htmlCodec.ts`, `src/ui/canvas.ts`):** Converted Focus, Design, and Split Code transitions to smooth CSS Grid animations; added icons on inspector labels; added 4-side Margin/Padding/Corner Radii, Liquid Glass presets, Feather Edge Fades, and responsive/OS/device/country/IP/language/currency/wallet/coupon visibility gates with generated runtime filtering.
- **Visual Logic v2.0 & Auto-Corrector (`src/core/catalog/securityCloudflareLogic.ts`, `src/core/logicCorrector.ts`, `src/ui/logicStudio.ts`):** Added 44 new blocks across `Cloudflare`, `Security`, `AI & LLM`, and `Platform` (`181` total), whole-stack Top Hat dragging, stack deletion by dropping onto Trash or the left palette column, and `Auto-Fix Logic` remediation for missing/deleted targets, defaults, and plain HTTP URLs.
- **Platform Blueprints & `Cloudflare & Custom DB` Tab (`src/core/catalog/platformBlocks.ts`, `src/core/blocks.ts`, `src/ui/sectionVectors.ts`, `src/ui/depsModal.ts`):** Added 38 UI blocks and section blueprints across Builder Kit, Registrar/DNS, Search Portal, Cloud Mail, Messaging, Store Locator, Book Reader/Writer, Multi-Currency Wallet/Coupons/Card Checkout, BYOK AI Workspace, and Turnstile/MFA gates, plus `wrangler.jsonc`, `_headers`, `_redirects`, and Pages Functions generation.
- **BYOK AI Controller & Panel, Admin Mode & 116 No-Code Tasks (`src/core/aiController.ts`, `src/ui/aiStudioPanel.ts`, `src/core/settings.ts`, `src/ui/settingsModal.ts`, `src/core/catalog/noCodeTasksCatalog.ts`, `src/core/taskRunner.ts`, `src/ui/terminalPanel.ts`, `src-tauri/src/lib.rs`):** Added non-blocking async Rust shell execution, timed/forever/per-site Admin Mode gating elevated terminal tasks, 116 searchable no-code tasks, 500-line batched shell scrollback, and a BYOK-only AI controller governed by per-tool permission locks.
- **Security & Vulnerability Scanner (`src/core/securityScanner.ts`, `src/ui/securityModal.ts`, `src-tauri/src/lib.rs`):** Added static project auditing, live HTTP header and `/.env` / `/.git/config` probing via Rust/fetch, and 1-click security remediation (`_headers`, `rel="noopener noreferrer"`, HTTPS link upgrades, dotfile stripping).

## [1.3.0] - 2026-12-02

### Added
- **Visual Logic Connected Stack-Tail Drag, Trash Zone, Modal Undo/Redo, Hover Docs & Advanced Properties (`src/ui/logicStudio.ts`, `src/core/state.ts`, `src/core/logicCompiler.ts`):** Dragging any block in a stack now moves all connected blocks below it together; added a bottom Trash drop zone with smooth opacity/transform transitions, modal header Undo/Redo buttons plus `Ctrl+Z` / `Ctrl+Y` shortcuts while open, hover `i` circle documentation popovers on palette items, and per-block Advanced Properties (bypass, delay ms, retry count, error policy, run-once, guard expression, result variable, async mode, developer note).
- **67 Extended Logic Blocks (`src/core/catalog/logicBlocksExtended.ts`):** Added `Database`, `Cloud`, `Data`, and `Device` categories covering REST (`GET`/`POST`/`PUT`/`PATCH`/`DELETE`), GraphQL, webhooks, SSE streams, Supabase REST/Auth/Storage, Firebase Firestore/RTDB/Auth, PHP/Laravel/Ruby/FastAPI backend actions, SQL/IndexedDB caching, JSON path extraction, CSV downloads, geolocation, notifications, and cookies/session storage (137 total logic blocks).
- **Shared Header & Footer Sync (`src/core/state.ts`, `src/ui/inspector.ts`, `src/ui/leftPanel.ts`):** Mark any `<header>`, `<footer>`, `<nav>`, or top-level `<section>` as a Shared Header or Shared Footer synced universally across all pages or only across checked target pages, with locked instance protection across synced routes.
- **Expanded Sections & Elements Catalog + Element API Connectors (`src/core/catalog/elementsExtended.ts`, `src/core/catalog/sectionsExtended.ts`, `src/ui/inspector.ts`, `src/core/htmlCodec.ts`):** Expanded to 208 elements and 132 sections (340 UI blocks + 137 visual logic blocks = 477 total blocks) with category filter pills, live element-level API/Database connectors (`REST`, `Supabase`, `Firebase`, `GraphQL`, `WebSocket`, `PHP`, `Laravel`, `Ruby`, `Local DB`), live connection tests, and automatic runtime generation in `app.js`.
- **PHP, Laravel, Ruby, FastAPI, Express & Go Backend Exporter (`src/core/backendExporter.ts`, `src/core/backendAdapters.ts`, `src/ui/depsModal.ts`, `src/core/io.ts`):** Export multi-page projects and shared headers/footers directly into idiomatic PHP 8 (`includes/header.php`), Laravel Blade (`resources/views/partials/`), Ruby on Rails ERB (`app/views/shared/`), Ruby Sinatra, Python FastAPI, Node Express, or Go `net/http` archives, with `.zip` download, in-project scaffolding, and Desktop folder export.

## [1.2.0] - 2026-12-02

### Added
- **Universal Canvas Re-Dragging, Delete-on-Drop & Shortcuts (`src/ui/dragDrop.ts`, `src/ui/canvas.ts`, `src/main.ts`):** Enabled re-dragging interactive canvas widgets (`<button>`, `<input>`, `<a>`, `<section>`) anywhere on the canvas, added a red danger drop zone on the left drawer/rail to delete elements on release, and wired `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`), `Ctrl+D` duplicate, `Alt+Up/Down` nudge, `Ctrl+Shift+L` Visual Logic, `Ctrl+Shift+G` Guides, and `Ctrl+S` archive export shortcuts.
- **Icon-Only Topbar Brand & Live Window Title (`src/ui/topbar.ts`, `src/main.ts`, `src-tauri/capabilities/default.json`):** Removed the redundant upper-left `Kaalon` wordmark leaving only the borderless vector logo, and synced both hover tooltip and desktop native window title to `Kaalon - <Website Name>`.
- **Button/Element Properties, 8 New Elements, Open-Source Animations & 7 Logic Blocks (`src/ui/inspector.ts`, `src/core/blocks.ts`, `src/core/htmlCodec.ts`, `src/core/logicCompiler.ts`):** Added button variants (`solid`, `outline`, `ghost`, `pill`), custom HTML attribute manager, scrollbar modes, scroll-progress hooks, 6 new CSS keyframes (`kaalon-fade-up`, `kaalon-slide-right`, `kaalon-zoom-in`, `kaalon-flip-in`, `kaalon-bounce-soft`, `kaalon-shimmer-subtle`), `share-link-bar`, `scroll-progress-bar`, `shortcut-hint-bar`, `ssl-trust-badge`, `api-live-card`, `auth-session-bar`, `domain-status-chip`, `back-to-top-btn`, plus `action-share-link`, `action-shortlink`, `action-api-connect`, `action-url-params`, `action-auth-session`, `action-shortcut-bind`, and `action-scroll-progress`.
- **Desktop Multi-Shell Terminal, SSL/HTTPS Generator & Workflow Guides (`src-tauri/src/lib.rs`, `src/ui/terminalPanel.ts`, `src/ui/serverModal.ts`, `src/core/elementDocs.ts`, `src/ui/elementsGuideView.ts`):** Added Desktop-only PowerShell, CMD, WSL/Linux Bash, SSH/VPS Remote, and Root/Sudo profiles alongside interactive Caddy/Nginx Let's Encrypt TLS 1.3 and OpenSSL config generators, private SSH tunnel scripts, and 7 step-by-step Workflow Guides.

### Fixed
- Aligned all 12 rows of the Visual Logic left category rail using a 4-column grid layout (`144px`) and eliminated leftover vertical seams between interlocking hat, stack, foot, and nested C-block SVG puzzle shapes.
- Fixed vertical/horizontal logo alignment and sizing inside the `Navigation Bar` section template and SVG embed renderer.

## [1.1.0] - 2026-12-02

### Added
- **Overhauled Visual Logic Studio (`src/ui/logicStudio.ts`, `src/core/logicCompiler.ts`, `src/ui/customSelect.ts`):** Added custom searchable persistent element/category/group dropdowns (`createCustomSelect`), interlocking top-and-bottom SVG jigsaw notches, unified pointer drag-and-drop for palette/blocks/reporters, Logic Groups with parent nesting/naming/categories/colors, and color-coded `Generated JS (app.js)` sections alongside 14 new blocks (`event-hover`, `event-intersect`, `event-timer`, `event-custom`, `control-if-else`, `control-try`, `control-debounce`, `action-add-class`, `action-remove-class`, `action-set-attr`, `action-focus`, `action-dispatch-event`, `action-media-control`, `action-toggle-theme`).
- **Studio Error Diagnostics (`src/core/diagnostics.ts`, `src/ui/canvas.ts`, `src/ui/logicStudio.ts`):** Added live validation across logic triggers/targets/C-blocks/functions and pages/sections/elements (`duplicate id`, empty sections, missing image src/alt, unresolved links, unwired forms) with jump-to-target popovers.
- **Detailed Pages & Project Files Drawer (`src/ui/leftPanel.ts`, `src/ui/codePanel.ts`, `src/core/state.ts`):** Added inline page editing (`renamePage`), page duplication (`duplicatePage`), node-count readouts, categorized collapsible file tree with byte sizes, and click-to-inspect file opening in Split Code mode.
- **Desktop vs. Web Edition Capabilities (`src/core/edition.ts`):** Clearly separated Desktop full-capability limits (native disk sync, OS terminal, Localhost/LAN/custom-domain hosting, `310k` PBKDF2 encryption, unlimited pages and logic stacks) from Web Studio browser limits.

### Fixed
- Fixed clicking an element dropdown inside Visual Logic Stacks closing immediately by replacing native `<select>` inside bubbling click handlers with `createCustomSelect` portal menus.
- Upgraded drag-and-drop canvas indicators with `.is-dragging-source` dim cues, live target labels inside `.kaalon-pointer-ghost`, top-clamped `.kaalon-drop-badge` labels, and `.kaalon-just-dropped` landing feedback.

## [1.0.0] - 2026-12-02

### Added
- **Enterprise Settings & Custom `.kaalon` Keys (`src/core/settings.ts`, `src/ui/settingsModal.ts`, `src/core/kaalonCrypto.ts`):** Customize white-label studio branding, accent colors, interface density, alignment grid visibility, custom `.kaalon` transfer key prefixes, PBKDF2-SHA256 KDF strength (`150k` / `250k` / `310k`), archive author/organization/license/version metadata, custom key-value properties, and strict CSP HTML export while keeping the `.kaalon` archive extension.
- **Hovering Boxes & Floating UI Catalog (`src/core/blocks.ts`, `src/ui/sectionVectors.ts`, `src/core/htmlCodec.ts`, `src/ui/inspector.ts`):** Added 8 new sections (`hover-box-showcase`, `floating-cta-dock`, `bento-feature-mosaic`, `comparison-matrix`, `timeline-roadmap`, `split-media-story`, `faq-two-column`, `announcement-floating-bar`) and 10 hovering/floating elements (`hover-box`, `floating-dock`, `hover-reveal-card`, `sticky-float-bar`, `tooltip-trigger`, `popover-card`, `comparison-pill`, `marquee-strip`, `stepper-progress`, `rating-stars`) with hover effect, tooltip, position, and z-index inspector controls.
- **Organized Layers Hierarchy (`src/ui/leftPanel.ts`, `src/core/state.ts`):** Added collapsible parent chevrons, vertical depth guides, live filter search, Expand/Collapse All, double-click inline rename, visibility toggle, lock toggle, duplicate, delete, and pointer drag-and-drop reordering.

### Changed & Fixed
- **Unified Pointer Drag-and-Drop (`src/ui/dragDrop.ts`, `src/ui/canvas.ts`, `src/ui/leftPanel.ts`, `src/ui/quickInsertOverlay.ts`, `src-tauri/tauri.conf.json`):** Replaced flaky HTML5 native drag events across both desktop WebView2 and web browsers with pointer-tracked drag previews, smart section-level snapping, container highlighting, and zero double-insert guards.
- **Clean Studio Drawer & Theme-Aware Vector Cards (`src/ui/leftPanel.ts`, `src/styles/studio.css`, `src/ui/sectionVectors.ts`):** Removed the duplicate top tab strip inside `.left-panel`, converted section thumbnail SVGs to theme tokens (`--vec-*`), and configured block `(i)` info icons to reveal smoothly only on hover or focus.

## [0.9.0] - 2026-12-02

### Added
- Full Studio UI/UX overhaul with Clean Light default theme paired with Graphite Dark mode, slim 44px adaptive topbar (`Sites`, `Editor`, `Brand Studio`, `Guide`), collapsible 48px vertical tool rail, and automatic `ResizeObserver` canvas zoom-to-fit scaling (`Fit`, `100%`, `75%`, `50%`).
- Workspace Dashboard (`src/core/workspaceRegistry.ts`, `src/ui/dashboardView.ts`) supporting saved website lists, blank starters, site duplication, collision-free site merging, cross-site navigation linking, Domain/VPS/GitHub configuration, and non-blocking no-code background automation (`src/core/taskRunner.ts`).
- Dedicated Full-Page Brand & Vector Logo Studio (`src/ui/logoStudio.ts`) with left vertical tool rail (`Select`, `Anchor`, `Pen Path`, `Rect`, `Ellipse`, `Polygon`, `Line`, `Type`, `Eyedropper`), px artboard rulers, and live SVG/PNG/favicon publishing.
- Components Reference Guide (`src/core/elementDocs.ts`, `src/ui/elementsGuideView.ts`) and clickable `(i)` inspection popovers on section cards and element tiles.
- Three-step Q&A Website Customization Wizard (`src/core/templateWizard.ts`, `src/ui/templatesModal.ts`) assembling branded layouts and pre-wired modules cleanly without AI.
- Media & Video Engine (`src/core/mediaTools.ts`, `leftPanel.ts` Media tab, `inspector.ts`) for local image/video uploads and validated YouTube/Vimeo embeds, plus 22 new sections, 14 elements, 8 Visual Logic blocks (safe zero-`eval` math parser, dialogs, promo discounts, passcode locks, social posts, email send, smooth anchors), and the 3D scroll perspective runtime.
- Multi-site `/api/sites` and rate-limited `/api/mail` endpoints in `server/index.mjs`, plus `--domain` and `--auto-node` flags in `deploy/install-vps.sh`.

### Fixed
- Removed the documentation footer and suppressed `Open Tab` popout links inside embedded desktop Academy and Help/FAQ views (`?embedded=1`) so clicking inside desktop Help or Academy no longer opens extra browser windows.

## [0.8.0] - 2026-12-02

### Added
- Immersive Quick-Insert overlay (`Ctrl+Shift+K`) with category filter pills, typo-tolerant fuzzy autocorrect (`src/core/fuzzySearch.ts`), pointer-draggable positioning, and transparent pass-through drag-and-drop onto any canvas target.
- Enterprise section and element catalog expansion (`SaaS & Dashboard`, `Auth & Account`, `Commerce & Shop`), including 11 new sections (`sidebar-shell`, `showcase-product`, `search-portal`, `dashboard-analytics`, `control-panel`, `user-management-table`, `chat-workspace`, `auth-login`, `auth-signup`, `store-product-grid`, `checkout-summary`) and 8 elements with vector schematic previews.
- Seven new Visual Logic blocks (`event-hashchange`, `action-fetch-json`, `action-ws-connect`, `action-auth-guard`, `action-filter-list`, `action-cart-add`, `action-form-validate`).
- Three new Kaalon-Certified multi-page templates (`Vanguard SaaS`, `Meridian Marketplace`, `Aperture Hardware Showcase`) bringing the certified catalog to 6 multi-page sites plus the official Kaalon Landing Page.
- Open-source `@kaalon/ui` design kit (`packages/kaalon-ui/`), dependency manager modal (`src/ui/depsModal.ts`), sanitized external CDN/npm package bundling (`package.json`), and Bring-Your-Own-Key external API/LLM connector scaffolding (`connectors.js` + `.env.example`) with zero bundled AI.
- Defensive project normalizer (`normalizeProject` in `src/core/state.ts`) protecting corrupted or partial imports and edits.

### Fixed
- Fixed Import and Export dropdown menus rendering clipped beneath the topbar by enabling `overflow: visible` on `.kaalon-topbar` and mounting fixed-position menus on `document.body` above canvas layers (`z-index: 260`).
- Fixed studio drag-and-drop reliability across empty canvas viewport space (`.canvas-viewport-scroll`), container blocks, layer tree rows, and desktop WebView2 using synchronized `ActiveDragPayload` + `text/plain` payloads and safe drag-ghost cleanup.

## [0.7.0] - 2026-12-02

### Added
- Integrated terminal drawer (`Ctrl+\``) executing real OS shell commands in Desktop (`run_terminal_command`) and workspace CLI commands in Web.
- Vector schematic SVG previews for every section block plus 4 new sections (`team-grid`, `changelog-list`, `logo-cloud`, `cta-split`) and 10 new elements (`kpi-metric`, `pricing-card`, `timeline-row`, `alert-callout`, `kbd-shortcut`, `stat-badge`, `avatar-chip`, `search-input`, `range-slider`, `modal-trigger`).
- Extended Visual Logic Blocks (`event-scroll`, `event-keydown`, `control-interval`, `action-copy-clipboard`, `action-storage-load`, `action-console-log`, `action-toggle-attr`, and 4 reporters) and Logo Studio (color presets, Flip H/V, Drop Shadow filter, font selector, Copy SVG).
- Three Kaalon-Certified customizable multi-page templates (`Northstar Cloud`, `Kestrel Studio`, `Solstice Press`) plus the official Kaalon Landing Page template.
- Localhost and Wi-Fi/LAN IP detection (`detect_lan_ip`) and copyable network preview URLs in both Desktop and server modes.
- Cross-platform installers (`deploy/install-windows.ps1`, `deploy/install-macos.sh`, `deploy/install-linux.sh`), `docs/INSTALL.md`, and GitHub Actions workflows for native releases and GitHub Pages.

### Fixed
- Bundled `/course/` and `/help/` into `dist-desktop/` and opened them inside an in-app documentation modal (`docsModal.ts`) so Academy and Help icon buttons work cleanly in the Desktop app.
- Removed edition labels from the topbar and Visual Logic header, and applied matching custom scrollbars across Studio, Docs, and compiled exports.

## [0.6.0] - 2026-12-02

### Added
- Self-hosted VPS mode (`server/index.mjs`) with live website serving at `/`, studio login at `/studio/`, scrypt + timing-safe password check, signed `HttpOnly` sessions, login rate limiting, project persistence, and one-click **Publish**.
- Docker (`Dockerfile`, `docker-compose.yml`), systemd (`deploy/install-vps.sh`, `deploy/kaalon.service`), Caddy, and Nginx deployment configs, plus `docs/SELF_HOSTING.md`, `CONTRIBUTING.md`, and `SECURITY.md`.
- Vectorized SVG hat domes, trapezoidal interlocking notches, category icons, 6-dot drag handles, and full drag-and-drop reordering and C-block nesting in Visual Logic Blocks.
- Transparent, borderless larger Kaalon brand mark across desktop icons, studio topbar, landing page, Academy, and Help Center.

### Changed
- Enforced minimum desktop studio window size (`1120x700`) with resizable responsive layouts for both desktop and web viewports while keeping Minimize, Maximize/Restore, and Close buttons intact.
- Converted Academy and Help topbar links into vector icon buttons and organized the topbar into three grouped sections with vertical dividers.

## [0.5.0] - 2026-12-02

### Added
- Kaalon Academy (`/course/`) and Help Center & FAQ (`/help/`) pages with smooth scrolling, live search, and progress persistence.
- Interactive Logo, Icon & Favicon Studio with pointer dragging, resize/rotation handles, gradient fills, backdrop switching, multi-size PNG export, and `Set as Site Favicon`.
- Resizable `.split-resizer` bar and RAF-throttled floating drag-and-drop insertion indicator.

### Fixed
- Eliminated double desktop title bar via `decorations: false` and Windows 11 DWM rounded border integration.
- Fixed `.code-panel` visibility bug when switching between Canvas, Split, and Full workspace modes.
