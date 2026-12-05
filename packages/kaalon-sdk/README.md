# `kaalon-sdk`

Client UI primitives, reactive state persistence, multi-tenant API client, AES-256-GCM `.kaalon` archive codecs, CRM SQL migration generators, and the `kaalon` CLI for applications built with Kaalon Studio.

## Installation

Install from npm or directly from the cloned workspace:

```bash
npm install kaalon-sdk
```

From the repository root:

```bash
npm install ./packages/kaalon-sdk
```

## Subpath Exports

| Import Path | Contents |
| --- | --- |
| `kaalon-sdk` | All public SDK modules re-exported |
| `kaalon-sdk/ui` | Toasts, dialogs, drawers, tabs, accordions, custom `<select>` controls, palette tokens, and scroll progress bars |
| `kaalon-sdk/runtime` | Persistent reactive state store, JSON endpoint binding, offline outbox queue, scoped context menus, and reveal observer |
| `kaalon-sdk/api` | Multi-tenant fetch client (`X-Tenant-Id`), HMAC-SHA256 webhook signing/verification, and SCIM 2.0 user payload builder |
| `kaalon-sdk/crypto` | WebCrypto SHA-256 hashing and `KAALON01` PBKDF2 + AES-256-GCM seal/open codecs |
| `kaalon-sdk/crm` | PostgreSQL RLS and MySQL view SQL generators, identifier sanitizers, and SLA breach evaluator |

## Quick Example

```ts
import {
  applyKaalonPalette,
  createKaalonApiClient,
  createToast,
  generateCustomObjectSql,
  KaalonStateStore,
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

| Command | Action |
| --- | --- |
| `npx kaalon init ./my-crm` | Scaffold starter CRM schema files |
| `npx kaalon crm:migrate ./kaalon.crm.schema.json --dialect postgresql --out ./db/migrations` | Generate SQL migration files for PostgreSQL or MySQL |
| `npx kaalon verify ./bundle.kaalon --passphrase "$KAALON_PASSPHRASE"` | Verify integrity and decrypt a `.kaalon` archive |
| `npx kaalon --version` | Print installed `kaalon-sdk` CLI version |

## Full Technical Reference

See [docs/SDK_REFERENCE.md](docs/SDK_REFERENCE.md) for type definitions, UI widget contracts, PostgreSQL RLS and MySQL isolation schemas, SAML/SCIM identity routing, SLA escalation workers, transactional mail routing, CLI recipes, and complete Kaalon block catalogs.

## License

Released under the [MIT License](../../LICENSE).
