# Kaalon

Open-source drag-and-drop website builder for desktop, web browsers, and self-hosted servers.

## What Kaalon Does

Kaalon lets you assemble multi-page websites visually, inspect and edit HTML, CSS, and JavaScript side by side, create vector logos and favicons, build visual logic stacks, and publish or export standard project files without vendor lock-in.

- **Multi-Page Shared Headers & Footers:** Mark any header, footer, or navigation section as a shared master synced across all pages or checked target pages with optional instance locking.
- **Inline Editing, Board Diagnostics, Full-Page Studios & Live Sync (`v2.5.0`):** Double-click text elements directly on the stage to edit inline; flag duplicate `<header>`, `<footer>`, `<main>`, and `<nav>` landmarks on the editor board with undoable 1-click fixes; preserve separate Sections and Elements queries, filters, and scroll positions when switching tabs; use compact Web and Desktop right-click menus alongside configurable visitor context menus and copy/media restrictions; open Site Suite, transparent Security Scanner (showing why each finding matters and exact proposed changes before applying), AI Controller, and Settings as dedicated full-page sections; restrict Templates Gallery (`Basic Starter`, `Chronicle Blog`, `Townhall Forum`, `Codex Docs`, `Monolith Portfolio`, SaaS, Commerce, Agency) and Setup Q&A strictly to creating new sites; draw in Brand Studio with Illustrator keyboard shortcuts, radial gradients, and stroke caps; browse personalized Guide recommendations; launch Academy and Help Center in the system browser (Desktop) or new tab (Web); and sync live preview tabs and local/LAN host servers automatically as you edit.
- **Nested Page Folders, Access Control, Cookies & Multi-Domain Routing (`v2.4.0`):** Organize pages in `/` URL folders (`blog/post.html`, `docs/api/auth.html`) with automatic relative asset paths; set per-page visibility (`public`, `auth`, `passcode`, `private`), expiration timestamps, and clean custom URLs; manage interactive cookie consent banners and DNT-respecting analytics tracking; index reusable assets in a searchable Media Library; configure primary/linked domains and subdomains with generated `domains.json`, `nginx-domains.conf`, `Caddyfile`, and CORS `_headers`; inspect categorized Desktop/Tablet/Phone/Custom WxH viewports alongside OS, color-scheme, reduced-motion, and touch-target simulations via an uncollapsible opaque right-click menu; navigate Web and Desktop workspaces through a compact Figma/Wix-style menu bar with Tauri window controls and dark bootstrap recovery; browse unique per-section/element vectors; and preview drag targets without flicker.
- **Interactive Canvas Editing, Device/OS Simulation & Context Menu (`v2.3.0`):** Dragging sections, elements, or canvas nodes renders a live style-accurate visual preview directly inside the hovered slot on the stage; clicking any block in the clean category drawer opens an explicit placement selector (`Before`, `Inside`, `After`, `Top`, `Bottom`, or `Disregard`); right-clicking anywhere in Web or Desktop opens a theme-matched context menu for element manipulation, theme/density switching, 8 Device Presets, Orientation rotation, and live Windows/macOS/iOS/Android/Linux OS visibility testing; Dashboard deletions move sites into a recoverable Trash tab by default (configurable to permanent deletion with confirmation in Settings); and Kaalon Academy provides **32 lessons** plus a searchable Catalog Reference across all **1,664** blocks.
- **1,143 UI Sections & Elements + 521 Visual Logic Blocks (`1,664` Total):** Assemble pages with 502 categorized section layouts and 641 HTML/UI elements (including Builder Kit, Domain Registrar/DNS, Search Portal, Inbox, WhatsApp Messaging, Store Locator, Book Reader/Writer, Wallet/Currency/Coupons/Cards, CRM/Booking/Billing portals, and BYOK AI Chat workspaces) with fallback media and SVG previews, connect REST, GraphQL, Supabase, Firebase, WebSocket, PHP, Laravel, Ruby, Cloudflare, and Custom SQL/NoSQL endpoints, and build event flows with defensive per-block and stack `try/catch` fallbacks, Top Hat whole-stack dragging, left-palette trash deletion, connected stack-tail dragging, 1-click Auto-Fix Logic, per-block advanced execution settings, and hover `i` documentation cards.
- **Enterprise Site Suite (`v2.2.0`):** Manage global CSS Design Tokens (`--site-*` presets and custom variables), save and sync Reusable Components across all pages, configure per-page SEO, OpenGraph, Schema.org JSON-LD, `sitemap.xml`, `robots.txt`, and static `_redirects`, author structured Headless CMS Collections exported to `data/*.json` and `window.__KAALON_CMS__`, save/restore project Snapshots, and run WCAG/SEO/Performance readiness audits with 1-click safe fixes (`Ctrl+Shift+E`).
- **Responsive Studio Workspace & Media Library (`v2.1.0`):** Navigate large catalogs with sticky category dropdowns and chunked pagination, preserve inspector scroll across property edits, prevent `ResizeObserver` feedback loops with animation-frame coalescing, keep Split Code rows bounded inside CSS Grid tracks, and upload images/videos or embed URLs directly from the Media drawer alongside saved Brand Library marks.
- **Full-Page Setup Q&A & Brand Studio Library (`v2.0.0`):** Customize complete website templates on a dedicated 5-step setup page (branding, favicon, domain, locale, currency, locked shared header/footer, auth, database, Cloudflare, payments, and BYOK API endpoints) and manage saved SVG marks across Logo Studio and the Media drawer.
- **Inspector Optics, Transitions & Visibility Gates:** Author Liquid Glass (`Subtle Frost`, `Smoked Liquid`, `Clear Specular`, `Adaptive Pill`), Feather Edge Fades, 4-side Margin/Padding/Corner Radii, smooth CSS Grid workspace transitions, and conditional visibility gates per Desktop/Tablet/Mobile viewport, Android/iOS/Windows/macOS, country codes, language, IP allowlist, active currency, wallet state, and coupon codes.
- **Security & Vulnerability Scanner, Admin Mode & BYOK AI Control:** Scan projects and live URLs for exposed secret patterns, XSS sinks, missing `rel="noopener noreferrer"`, plain `http://` links, and missing `_headers` policies with 1-click auto-remediation; manage Global (15m / 1h / Forever) or per-site Admin Mode alongside **116 categorized No-Code Tasks**; and enforce strict granular capability locks over optional BYOK LLM integrations (zero bundled keys).
- **PHP, Laravel, Ruby & Multi-Backend Export:** Export built sites with shared layout partials into PHP 8, Laravel Blade, Ruby on Rails ERB, Ruby Sinatra, Python FastAPI, Node Express, or Go `net/http` bundles.
- **Desktop App (Windows, macOS, Linux):** Runs natively via Tauri 2 with direct local folder open and save, a local HTTP preview server with localhost, Wi-Fi LAN IP sharing, and integrated HTTPS/SSL/TLS reverse-proxy config generation, an integrated multi-shell terminal (PowerShell, CMD, WSL/Linux Bash, SSH/VPS Remote, and Root helpers), `310,000`-iteration PBKDF2 archives, unlimited multi-page/logic projects, and a unified custom title bar (`Kaalon - <Website Name>`).
- **Web Studio (GitHub Pages):** Runs directly in desktop browsers with up to 10 pages and 16 visual logic stacks for layout editing, drag-to-reorder and drag-to-delete, breakpoint inspection, built-in workspace CLI, `.kaalon` encrypted project transfer, and `.zip` or standalone `.html` export.
- **Self-Hosted VPS Mode:** Runs as a persistent builder and public website server on your own server. Visitors load your published site at `/`, while admins sign in at `/studio/` to edit and publish changes directly to disk.
- **Workspace Dashboard & Multi-Site Management:** Manage recent websites alongside a blank project starter, duplicate/merge pages across sites, link navigation across multiple sites, configure custom domains/VPS/GitHub repositories, and trigger no-code background build/deploy tasks.
- **Full-Page Brand & Vector Studio:** Dedicated full-screen vector editor with an Illustrator-style left tool rail (Select, Direct Anchor, Pen Path, Rect, Ellipse, Polygon, Line, Text, Eyedropper), px rulers, gradient/stroke properties, and SVG/PNG/favicon export.
- **Q&A Template Customizer & Components Guide:** Customize templates via structured setup questions (palette, layout, modules, copy, hosting) without AI, inspect `(i)` usage cards on every block, and browse the full-page Sections & Elements Guide.
- **3D Scroll, Media, Math, Payments & Social:** Includes scroll-linked 3D perspective stages, uploaded image/video/YouTube embeds, safe mathematical evaluators, payment/donation/discount/membership locks, social feed builders, native dialogs, anchors, and rate-limited `/api/mail` form delivery.
- **Kaalon-Certified Multi-Page Templates:** Start from 6 complete multi-page websites (`Northstar Cloud`, `Kestrel Studio`, `Solstice Press`, `Vanguard SaaS`, `Meridian Marketplace`, `Aperture Hardware Showcase`) plus the official Kaalon landing page.
- **Immersive Quick-Insert Overlay (`Ctrl+Shift+K`):** Search categorized SaaS, Auth, Commerce, Marketing, and UI blocks with typo-tolerant autocorrect, then drag directly onto the canvas with automatic pass-through transparency.
- **Packages, `@kaalon/ui` & Bring-Your-Own-Key Connectors:** Bundle the open-source `@kaalon/ui` design kit (`packages/kaalon-ui/`), validated CDN/npm dependencies (`package.json` on export), and user-owned external API or LLM endpoint connectors (`connectors.js` + `.env.example`, zero bundled AI).
- **Encrypted `.kaalon` Files & Custom Enterprise Keys:** Export projects to AES-256-GCM encrypted `.kaalon` archives with configurable transfer key prefixes, PBKDF2-SHA256 iteration strength (`150k` / `250k` / `310k`), author/organization/license metadata, and custom properties for portable transfer across devices.
- **Hovering Boxes, Organized Layers & Studio Settings:** Build interactive hover-reveal cards, floating CTA docks, and pinned overlays, organize page elements in a collapsible layer tree with inline rename/hide/lock controls, and configure white-label studio branding, accent colors, and strict CSP export via Enterprise Settings (`Ctrl+,`).
- **Built-In Logo, Logic, and Documentation:** Author borderless SVG/PNG logos and favicons (`favicon.svg`), assemble JavaScript visually with interlocking vector blocks, and browse Kaalon Academy (`/course/`) and Help Center & FAQ (`/help/`).

See [docs/INSTALL.md](docs/INSTALL.md) for Windows, macOS, Linux, GitHub Pages, and VPS installation guides.

## Quick Start

### Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:1421/` for the Web Studio, `/course/` for Kaalon Academy, and `/help/` for the Help Center.

### Verification and Builds

```bash
npm run typecheck
npm run test
npm run build:web
npm run build:desktop
```

### Native Desktop Build

Requires Rust and Cargo:

```bash
npm run tauri:dev
npm run tauri:build
```

## Self-Hosting on a VPS or Website

Run Kaalon on your own server with Docker or systemd so visitors see your published site at `/` and you edit it at `/studio/`.

### Option A: Docker Compose

```bash
cp .env.example .env 2>/dev/null || true
export KAALON_ADMIN_PASSWORD="choose-a-strong-password"
docker compose up -d --build
```

### Option B: Node.js + systemd (Ubuntu / Debian)

```bash
npm install
npm run build:web
sudo bash deploy/install-vps.sh
```

See [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) for reverse-proxy setup with Caddy or Nginx, HTTPS configuration, and environment variables.

## Project Structure

- `src/core/`: State store, block catalog, HTML/CSS/JS compiler, Visual Logic compiler, `.kaalon` cryptography, and VPS client.
- `src/ui/`: Topbar, left blocks/layers/files panels, canvas stage, inspector, Logo Studio, Visual Logic Studio, and dialogs.
- `src/pages/`: Kaalon Academy (`course.ts`) and Help Center & FAQ (`help.ts`).
- `server/index.mjs`: Dependency-free Node.js server for self-hosted site serving, session auth, project persistence, and live publishing.
- `src-tauri/`: Rust backend for native filesystem access, local preview server, and window styling.

## License

MIT License. See [LICENSE](LICENSE).
