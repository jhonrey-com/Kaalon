# Contributing to Kaalon

Contributions to Kaalon Studio, the Visual Logic compiler, `@kaalon/ui`, `kaalon-sdk`, and platform installers are welcome.

## Development Workflow

1. Fork [jhonrey-com/Kaalon](https://github.com/jhonrey-com/Kaalon) and branch off `main`.
2. Install workspace dependencies with `npm install`.
3. Launch the local Studio development server with `npm run dev` (`http://localhost:1421/`).
4. Keep modules clean, typed, and free of third-party tracking scripts or proprietary brand references.
5. Add or update Vitest coverage in `tests/` or `src/ui/__tests__/` whenever modifying compilers, diagnostics, state, crypto, UI mechanics, or server routes.

## Verification Checklist

Run the full check suite before opening a pull request:

```bash
npm run build:sdk
npm run typecheck
npm run test
npm run build:web
npm run build:desktop
```

When modifying Rust code inside `src-tauri/`, also verify the desktop target:

```bash
cd src-tauri && cargo check
```

## Documentation Standards

- Write plain, direct descriptions explaining what each option, API, or command actually does.
- Avoid filler marketing copy, decorative badges, and unverified numbers.
- Keep `README.md`, `CHANGELOG.md`, and guides synchronized with `v*` version bumps.
