# Security Policy

## Supported Versions

| Version | Security Support |
| --- | --- |
| `3.x` | Supported (active fixes) |
| `< 3.0.0` | Upgrade to latest `3.x` |

## Reporting a Vulnerability

If you discover a vulnerability in `.kaalon` cryptography, HTML sanitization, diagnostics remediation, Tauri filesystem permissions, or the self-hosted VPS server (`server/index.mjs`), please avoid disclosing exploit details publicly before a fix is released.

Open a [Private Security Advisory](https://github.com/jhonrey-com/Kaalon/security/advisories/new) on GitHub with reproduction steps, affected version numbers, and minimal proof-of-concept details.

## Security Architecture

| Subsystem | Protection Model |
| --- | --- |
| **`.kaalon` Archives** | Client-side encryption using PBKDF2-SHA256 (`150k` to `310k` iterations) and AES-256-GCM authenticated encryption |
| **VPS Sessions & Auth** | Passwords verified with `scryptSync` + `timingSafeEqual`; signed HMAC-SHA256 `HttpOnly; SameSite=Strict` cookies; per-IP login rate limits |
| **Publish Path Safety** | Strict path normalization blocking traversal (`..`), leading slashes, Windows separators, and hidden dotfiles |
| **Visitor Security Policies** | Optional strict Content Security Policy export, `rel="noopener noreferrer"` auditing, HTTPS upgrade checks, and zero bundled telemetry |
