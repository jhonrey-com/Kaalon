# kaalon-sdk

Client UI widgets, reactive state runtime, multi-tenant API client, AES-256-GCM `.kaalon` archive codecs, CRM SQL migration generators, and the `kaalon` CLI for applications exported from or connected to Kaalon Studio.

## Installation

Install from npm or directly from GitHub:

```bash
npm install kaalon-sdk
```

From a cloned Kaalon workspace:

```bash
npm install ./packages/kaalon-sdk
```

## Subpath Exports

Import the full bundle or tree-shake by subsystem:

- `kaalon-sdk` — all modules re-exported
- `kaalon-sdk/ui` — toasts, dialogs, drawers, tabs, accordions, custom `<select>` controls, palette tokens, scroll progress bar
- `kaalon-sdk/runtime` — persistent reactive state store, JSON endpoint binding, offline outbox queue, scoped context menus, reveal observer
- `kaalon-sdk/api` — multi-tenant fetch client (`X-Tenant-Id`), HMAC-SHA256 webhook signing/verification, SCIM 2.0 user payload builder
- `kaalon-sdk/crypto` — WebCrypto SHA-256 hashing and `KAALON01` PBKDF2 + AES-256-GCM seal/open codecs
- `kaalon-sdk/crm` — PostgreSQL RLS and MySQL view SQL generators, identifier sanitizers, SLA breach evaluator

## Quick Usage

```ts
import {
  applyKaalonPalette,
  createKaalonApiClient,
  createToast,
  KaalonStateStore,
  generateCustomObjectSql,
} from 'kaalon-sdk';

applyKaalonPalette(document.documentElement, {
  bg: '#08080a',
  surface: '#14161d',
  ink: '#f3f4f6',
  muted: '#9ca3af',
  accent: '#3b82f6',
  border: '#252834',
});

const store = new KaalonStateStore({ tenantId: 'org_acme', filter: 'open' }, 'crm:state');

const client = createKaalonApiClient({
  baseUrl: 'https://api.example.com',
  tenantId: store.get().tenantId,
  tenantHeader: 'X-Tenant-Id',
});

const ddl = generateCustomObjectSql(
  {
    tableName: 'subscription',
    fields: [
      { name: 'plan_code', type: 'text', required: true },
      { name: 'mrr_cents', type: 'integer', required: true },
    ],
  },
  'postgresql',
);

createToast({ message: 'Loaded CRM client', variant: 'success' });
```

## CLI Commands

After installing `kaalon-sdk`, the `kaalon` binary is available:

```bash
npx kaalon init ./my-crm
npx kaalon crm:migrate ./kaalon.crm.schema.json --dialect postgresql --out ./db/migrations
npx kaalon verify ./bundle.kaalon --passphrase "$KAALON_PASSPHRASE"
npx kaalon --version
```

## Full Technical Reference

See [docs/SDK_REFERENCE.md](./docs/SDK_REFERENCE.md) for full type definitions, UI widget contracts, PostgreSQL RLS and MySQL isolation schemas, SAML/SCIM identity routing, SLA escalation worker configuration, bulk transactional mail routing, CLI recipes, and complete Kaalon element, section, and logic block catalogs.

## License

MIT
