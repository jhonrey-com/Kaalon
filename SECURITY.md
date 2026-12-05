# Security Policy

## Reporting a Vulnerability

If you discover a security issue in Kaalon's `.kaalon` encryption, HTML sanitizer, Tauri filesystem handling, or VPS server (`server/index.mjs`), please avoid posting exploit details in public issues before a fix is available.

Open a private security advisory on GitHub or contact the repository maintainer directly with reproduction steps and affected versions.

## Security Design Notes

- **`.kaalon` Archives:** Encrypted client-side using PBKDF2-SHA256 (250,000 iterations) and AES-256-GCM authenticated encryption.
- **VPS Authentication:** Passwords are compared via `scryptSync` + `timingSafeEqual`. Sessions use HMAC-SHA256 signed `HttpOnly; SameSite=Strict` cookies and login attempts are rate-limited per IP.
- **Publish Path Safety:** All published paths are validated against directory traversal, leading slashes, Windows path separators, and dotfiles before writing to disk.
