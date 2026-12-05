# Contributing to Kaalon

Thanks for helping improve Kaalon.

## Development Workflow

1. Fork the repository and create a branch from `main`.
2. Install dependencies with `npm install`.
3. Run the development server with `npm run dev`.
4. Keep changes focused, modular, and free of third-party tracking or proprietary brand references.
5. Add or update unit tests in `tests/` when changing compiler, crypto, state, or server behavior.

## Verification Checklist

Run these checks before opening a pull request:

```bash
npm run typecheck
npm run test
npm run build:web
npm run build:desktop
```

If you modify Rust code in `src-tauri/`, also run:

```bash
cd src-tauri && cargo check
```

## Documentation Style

Keep README files, UI copy, and code comments concise, direct, and factual. Describe what the code or feature actually does.
