<p align="center">
  <img src="public/kaalon-logo.svg" alt="Kaalon" width="48" height="48">
</p>

<h1 align="center">Kaalon</h1>

<p align="center">
  Open-source visual website builder, logic editor, and self-hosted VPS control panel for desktop and web.
</p>

<p align="center">
  <a href="https://jhonrey-com.github.io/Kaalon/">Web Studio</a> |
  <a href="https://github.com/jhonrey-com/Kaalon/releases/tag/v3.0.0">Download v3.0.0</a> |
  <a href="docs/INSTALL.md">Install Guide</a> |
  <a href="docs/SELF_HOSTING.md">Self-Hosting</a> |
  <a href="CHANGELOG.md">Changelog</a>
</p>

---

Kaalon compiles websites into clean HTML, CSS, JavaScript, and optional backend bundles with no vendor lock-in. It runs directly in modern browsers, natively on Windows, macOS, and Linux via Tauri 2, or as a persistent self-hosted control panel on any Linux VPS.

## Downloads (`v3.0.0`)

| Platform | Target / Format | Direct Link |
| --- | --- | --- |
| **Web Studio** | GitHub Pages (Desktop Browsers) | [Launch Kaalon Web Studio](https://jhonrey-com.github.io/Kaalon/) |
| **Windows** | Installer (`.exe`) | [`Kaalon_3.0.0_x64-setup.exe`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_x64-setup.exe) |
| **Windows** | Windows Package (`.msi`) | [`Kaalon_3.0.0_x64_en-US.msi`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_x64_en-US.msi) |
| **macOS** | Universal Disk Image (`.dmg`) | [`Kaalon_3.0.0_universal.dmg`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_universal.dmg) |
| **macOS** | Signed Bundle Archive (`.tar.gz`) | [`Kaalon_universal.app.tar.gz`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_universal.app.tar.gz) |
| **Linux** | Portable Executable (`.AppImage`) | [`Kaalon_3.0.0_amd64.AppImage`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_amd64.AppImage) |
| **Linux** | Debian / Ubuntu Package (`.deb`) | [`Kaalon_3.0.0_amd64.deb`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon_3.0.0_amd64.deb) |
| **Linux** | Fedora / RHEL Package (`.rpm`) | [`Kaalon-3.0.0-1.x86_64.rpm`](https://github.com/jhonrey-com/Kaalon/releases/download/v3.0.0/Kaalon-3.0.0-1.x86_64.rpm) |

## Capabilities

### Visual Studio & Layout
- **Free Roam & Structured Containers:** Place elements with pixel coordinates, 3x3 edge docking pins, magnetic sibling snapping, aspect/bound locks, or drop directly into responsive CSS Grid and Flexbox layout containers.
- **1,664 Built-In Blocks (`1,143` UI + `521` Logic):** Assemble multi-page websites using categorized sections, forms, commerce/CRM flows, reader/wallet UIs, media players, and Quick-Insert search (`Ctrl+Shift+K`).
- **Inline Text Editing & Multi-Page Sync:** Double-click elements directly on the stage to edit copy, bind master headers and footers across selected pages, and organize nested URL folders (`blog/post.html`).
- **Workspace Customization:** Configure first-launch studio preferences, tear off and dock the Blocks and Inspector drawers to either side edge, toggle Obsidian Dark or Light mode, and preview Tablet (`768px`), Mobile (`390px`), OS flags, and reduced-motion states.

### Design, Branding & Theming
- **Website Theme System:** Choose Light, Dark, or System Auto site defaults and drop interactive **Theme Toggle Switch** buttons that persist state in exported HTML and CSS variables.
- **Site Suite & Design Tokens (`Ctrl+Shift+E`):** Manage 18 color palette presets, custom palette overrides, multi-page theme rules, reusable components, SEO/OpenGraph metadata, JSON-LD, `sitemap.xml`, `robots.txt`, and Headless CMS JSON collections.
- **Brand & Vector Studio:** Dedicated SVG vector canvas with Illustrator-style tools (`V`, `A`, `P`, `M`, `U`, `L`, `Y`, `\`, `T`, `I`, `H`, `Z`), radial gradients, pixel rulers, and SVG/PNG/favicon export.
- **Starter Templates & Setup Q&A:** Start from certified multi-page templates (`Northstar Cloud`, `Kestrel Studio`, `Solstice Press`, `Vanguard SaaS`, `Meridian Marketplace`, `Aperture Hardware Showcase`) or customize structure through interactive setup questions.

### Visual Logic, Diagnostics & Security
- **Node-Free Logic Studio (`Ctrl+Shift+L`):** Build event triggers, conditions, API/GraphQL/Supabase/Firebase/WebSocket calls, form handlers, and custom functions with live JavaScript output and `try/catch` safety wrappers.
- **Diagnostics & Code Repair:** Inspect structural, accessibility, responsive unit, CSS brace, JS delimiter, and routing warnings from the animated top **Details** drawer with inline repair snippets and undoable auto-fixes.
- **Security Scanner & Visitor Protections:** Scan projects for XSS patterns, insecure links, and missing policies; configure per-page access rules (`public`, `auth`, `passcode`, `private`), custom visitor right-click menus, and optional BYOK endpoint locks.

### Export, Desktop & Self-Hosting
- **Clean Output Formats:** Export standalone `.html`, multi-page `.zip` archives, native local project folders (Desktop), `.kaalon` archives encrypted with AES-256-GCM + PBKDF2-SHA256 (`150k` to `310k` iterations), or PHP 8, Laravel Blade, Ruby on Rails, Sinatra, FastAPI, Express, and Go server bundles.
- **Built-In Local Server & Terminal:** Run live-reloading localhost and LAN previews directly from Desktop mode (`Host`) or launch commands inside the integrated multi-shell terminal (`Ctrl+\``).
- **VPS Control Panel Mode:** Host the builder studio at `/studio/` and publish live static output to `/` on your own server.

## Quick Start

### Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:1421/` for Kaalon Studio, `/course/` for the **32-lesson** Kaalon Academy, and `/help/` for the Help Center.

### Typecheck, Tests & Production Builds

```bash
npm run build:sdk
npm run typecheck
npm run test
npm run build:web
npm run build:desktop
```

### Native Desktop Build (Requires Rust & Cargo)

```bash
npm run tauri:dev
npm run tauri:build
```

### One-Line Panel Install (Linux VPS / VPN Host)

Install the Kaalon VPS Control Panel standalone without modifying existing proxies, databases, or firewall rules:

```bash
curl -fsSL https://raw.githubusercontent.com/jhonrey-com/Kaalon/main/infra/vps/kaalon-install.sh | \
  sudo bash -s -- --repo https://github.com/jhonrey-com/Kaalon.git --bind 0.0.0.0 --port 8083 --hostname panel.example.com
```

See [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) and [infra/vps/README.md](infra/vps/README.md) for Docker Compose, VPN binding, Caddy, and Nginx configuration.

## Repository Structure

| Path | Role |
| --- | --- |
| `src/core/` | State store, 1,664-block catalog, HTML/CSS/JS compiler, Visual Logic compiler, AES-256-GCM crypto, diagnostics, and VPS client |
| `src/ui/` | Viewport-locked shell, topbar, draggable drawers, Free Roam canvas, Inspector, Brand Studio, Site Suite, Security, and Settings |
| `src/pages/` | Kaalon Academy (`course.ts`) and Help Center (`help.ts`) |
| `server/index.mjs` | Zero-dependency Node.js server for self-hosted site serving, auth sessions, persistence, and live publish |
| `src-tauri/` | Rust Tauri 2 backend for native dialogs, local HTTP preview server, and window integration |
| `packages/` | Open-source `@kaalon/ui` design kit (`packages/kaalon-ui`) and `kaalon-sdk` runtime + CLI (`packages/kaalon-sdk`) |
| `deploy/` & `infra/` | Docker, systemd, Caddy, Nginx, and multi-distro Linux/macOS/Windows installers |

## Documentation

| Document | Scope |
| --- | --- |
| [docs/INSTALL.md](docs/INSTALL.md) | Windows, macOS, Linux, Web Studio, and source installation |
| [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) | VPS routes, environment variables, Docker Compose, and TLS reverse proxies |
| [infra/vps/README.md](infra/vps/README.md) | Panel-only Linux VPS / VPN installer flags, upgrades, and uninstall commands |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branch workflow, test verification checklist, and documentation rules |
| [SECURITY.md](SECURITY.md) | Supported versions, disclosure process, encryption, and path safety notes |
| [CHANGELOG.md](CHANGELOG.md) | Release history from early milestones through `v3.0.0` |

## License

Released under the [MIT License](LICENSE).
