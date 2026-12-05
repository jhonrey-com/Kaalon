# Kaalon SDK & Enterprise CRM Reference Manual

Complete technical specification for `kaalon-sdk` (`v1.0.0`), the `kaalon` CLI, Kaalon Multi-Tenant Enterprise CRM Infrastructure, and Kaalon Studio Element, Section, and Visual Logic Block catalogs.

Generated directly from TypeScript source definitions in this repository.

## Table of Contents

1. [Package Overview & Installation](#1-package-overview--installation)
2. [Subpath Exports & Module Architecture](#2-subpath-exports--module-architecture)
3. [UI Primitives Reference (`kaalon-sdk/ui`)](#3-ui-primitives-reference-kaalon-sdkui)
4. [Reactive State & DOM Runtime (`kaalon-sdk/runtime`)](#4-reactive-state--dom-runtime-kaalon-sdkruntime)
5. [Multi-Tenant API, Webhooks & SCIM (`kaalon-sdk/api`)](#5-multi-tenant-api-webhooks--scim-kaalon-sdkapi)
6. [Encrypted Archive Codecs (`kaalon-sdk/crypto`)](#6-encrypted-archive-codecs-kaalon-sdkcrypto)
7. [CRM SQL DDL & SLA Evaluator (`kaalon-sdk/crm`)](#7-crm-sql-ddl--sla-evaluator-kaalon-sdkcrm)
8. [Command-Line Interface (`kaalon`)](#8-command-line-interface-kaalon)
9. [Enterprise Multi-Tenant CRM Infrastructure Specification](#9-enterprise-multi-tenant-crm-infrastructure-specification)
10. [PostgreSQL 16 Strict Row-Level Security Schema](#10-postgresql-16-strict-row-level-security-schema)
11. [MySQL 8.4 Composite Keys & Tenant Views Schema](#11-mysql-84-composite-keys--tenant-views-schema)
12. [Generated CRM Server Modules (Tenant Guard, SAML/SCIM, SLA Worker, Mail Router)](#12-generated-crm-server-modules)
13. [Deployment Containers & Environment Configuration](#13-deployment-containers--environment-configuration)
14. [Kaalon Studio Element Catalog (1226 Elements)](#14-kaalon-studio-element-catalog)
15. [Kaalon Studio Section Catalog (298 Sections)](#15-kaalon-studio-section-catalog)
16. [Kaalon Visual Logic Block Catalog (787 Blocks)](#16-kaalon-visual-logic-block-catalog)

---

## 1. Package Overview & Installation

`kaalon-sdk` provides client UI controls, reactive client persistence, tenant-scoped HTTP helpers, WebCrypto AES-256-GCM codecs for `.kaalon` archives, SQL schema generators, and the `kaalon` CLI binary.

### Requirements

- Node.js 20.0.0 or later (global WebCrypto `crypto.subtle` and `fetch` required)
- TypeScript 5.2+ when consuming `.d.ts` declarations directly
- Zero third-party runtime dependencies

### Installation Methods

```bash
# From npm registry
npm install kaalon-sdk

# Direct local workspace install inside the Kaalon repository
npm install ./packages/kaalon-sdk
```

### TypeScript Configuration Recommendation

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true
  }
}
```

---

## 2. Subpath Exports & Module Architecture

| Import Path | Target Bundle | Purpose |
| --- | --- | --- |
| `kaalon-sdk` | `./dist/index.js` | Re-exports all modules cleanly |
| `kaalon-sdk/ui` | `./dist/ui.js` | Accessible toasts, dialogs, drawers, tabs, accordions, selects, palette tokens |
| `kaalon-sdk/runtime` | `./dist/runtime.js` | Local reactive store, offline mutation outbox, scoped context menu, intersection reveal |
| `kaalon-sdk/api` | `./dist/api.js` | Tenant header fetch wrapper, HMAC-SHA256 webhook helpers, SCIM 2.0 user payload builder |
| `kaalon-sdk/crypto` | `./dist/crypto.js` | SHA-256 hex digest and `KAALON01` PBKDF2 + AES-256-GCM envelope codecs |
| `kaalon-sdk/crm` | `./dist/crm.js` | SQL identifier sanitizer, PostgreSQL RLS DDL, MySQL tenant view DDL, SLA breach evaluator |

### Full Entrypoint Type Declarations (`dist/index.d.ts`)

```ts
export * from './ui.js';
export * from './runtime.js';
export * from './api.js';
export * from './crypto.js';
export * from './crm.js';
//# sourceMappingURL=index.d.ts.map
```

---

## 3. UI Primitives Reference (`kaalon-sdk/ui`)

All widgets render with native DOM APIs (`document.createElement`, `textContent`) rather than HTML string concatenation so untrusted strings never execute scripts.

### Type Declarations (`dist/ui.d.ts`)

```ts
export interface ToastOptions {
    message: string;
    variant?: 'default' | 'success' | 'warning' | 'error';
    durationMs?: number;
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-center';
}
export interface DialogOptions {
    title: string;
    body: string | HTMLElement;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}
export interface DrawerOptions {
    title: string;
    side?: 'left' | 'right';
    content: HTMLElement | string;
    widthPx?: number;
}
export interface TabItem {
    id: string;
    label: string;
    content: HTMLElement | string;
}
export interface AccordionItem {
    id: string;
    title: string;
    content: HTMLElement | string;
    open?: boolean;
}
export interface SelectOption {
    value: string;
    label: string;
    group?: string;
    disabled?: boolean;
}
export interface KaalonPaletteTokens {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    border: string;
}
/** Shows a non-blocking, accessible status toast without using HTML string injection. */
export declare function createToast(opts: ToastOptions): HTMLDivElement;
/** Creates and opens an accessible modal dialog with Escape key dismissal. */
export declare function createDialog(opts: DialogOptions): {
    close: () => void;
    element: HTMLDialogElement;
};
/** Creates an accessible slide-over drawer attached to the viewport edge. */
export declare function createDrawer(opts: DrawerOptions): {
    open: () => void;
    close: () => void;
    element: HTMLElement;
};
/** Builds an accessible WAI-ARIA tablist component. */
export declare function createTabs(items: TabItem[], initialId?: string): HTMLElement;
/** Builds a native semantic <details>/<summary> accordion group. */
export declare function createAccordion(items: AccordionItem[]): HTMLElement;
/** Creates an accessible custom select trigger & filterable listbox. */
export declare function createCustomSelect(opts: {
    options: SelectOption[];
    value?: string;
    placeholder?: string;
    onChange: (value: string) => void;
}): HTMLElement;
/** Applies Kaalon CSS palette custom properties to any document or container root. */
export declare function applyKaalonPalette(target: HTMLElement, tokens: KaalonPaletteTokens): void;
/** Mounts a fixed 3px top scroll progress bar respecting prefers-reduced-motion. */
export declare function createScrollProgress(): {
    element: HTMLDivElement;
    destroy: () => void;
};
//# sourceMappingURL=ui.d.ts.map
```

### Usage Guide: Notifications (`createToast`)

- Displays a fixed viewport notification with `role="status"` and `aria-live="polite"`.
- Auto-removes after `durationMs` (clamped to a minimum of `800ms`, default `2800ms`).
- Supports four corner/top placements: `bottom-right`, `bottom-left`, `top-right`, `top-center`.

```ts
import { createToast } from 'kaalon-sdk/ui';

createToast({
  message: 'Saved custom object migration',
  variant: 'success',
  durationMs: 3200,
  position: 'bottom-right',
});
```

### Usage Guide: Modal Confirmation (`createDialog`)

- Opens a native `<dialog>` element via `.showModal()` with Escape dismissal and backdrop focus handling.
- Accepts either plain text or a pre-built `HTMLElement` as `body`.

```ts
import { createDialog } from 'kaalon-sdk/ui';

const modal = createDialog({
  title: 'Rotate SCIM Bearer Token',
  body: 'Existing identity provider sync jobs using the previous secret will fail until updated.',
  confirmLabel: 'Rotate Token',
  cancelLabel: 'Keep Current',
  onConfirm: () => console.log("Confirmed"),
});
```

### Usage Guide: Slide-Over Drawer (`createDrawer`)

```ts
import { createDrawer } from 'kaalon-sdk/ui';

const drawer = createDrawer({
  title: 'Ticket Details',
  side: 'right',
  widthPx: 420,
  content: 'Select any record row to inspect SLA deadlines and tenant metadata.',
});
drawer.open();
```

### Usage Guide: Accessible Tabs & Accordions (`createTabs`, `createAccordion`)

```ts
import { createTabs, createAccordion } from 'kaalon-sdk/ui';

const tabs = createTabs([
  { id: 'overview', label: 'Overview', content: 'Primary metrics summary' },
  { id: 'audit', label: 'Audit Log', content: 'Tenant access records' },
], 'overview');

const faq = createAccordion([
  { id: 'rls', title: 'How does PostgreSQL isolate rows?', content: 'Via app.current_org_id policy checks.', open: true },
  { id: 'scim', title: 'How are SCIM updates authenticated?', content: 'Timing-safe Bearer secret comparison.' },
]);
```

### Usage Guide: Custom Select & Palette Tokens (`createCustomSelect`, `applyKaalonPalette`, `createScrollProgress`)

```ts
import { createCustomSelect, applyKaalonPalette, createScrollProgress } from 'kaalon-sdk/ui';

applyKaalonPalette(document.documentElement, {
  bg: '#08080a',
  surface: '#14161d',
  ink: '#f3f4f6',
  muted: '#9ca3af',
  accent: '#3b82f6',
  border: '#252834',
});

const selectEl = createCustomSelect({
  placeholder: 'Choose dialect',
  value: 'postgresql',
  options: [
    { value: 'postgresql', label: 'PostgreSQL 16 (Strict RLS)' },
    { value: 'mysql', label: 'MySQL 8.4 (Tenant Views)' },
  ],
  onChange: (next) => console.log(next),
});

const progress = createScrollProgress();
// Later on unmount:
progress.destroy();
```

---

## 4. Reactive State & DOM Runtime (`kaalon-sdk/runtime`)

### Type Declarations (`dist/runtime.d.ts`)

```ts
export interface OutboxMutation {
    id: string;
    endpoint: string;
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body: unknown;
    createdAt: string;
}
export interface ScopedContextAction {
    id: string;
    label: string;
    onSelect: (target: HTMLElement) => void;
}
/** Minimal observable key/value store with localStorage persistence. */
export declare class KaalonStateStore<T extends Record<string, unknown>> {
    private readonly storageKey?;
    private state;
    private listeners;
    constructor(initial: T, storageKey?: string | undefined);
    get(): T;
    set(patch: Partial<T>): void;
    subscribe(fn: (next: T) => void): () => void;
}
/** Binds JSON records from an endpoint cleanly onto textContent targets with offline fallback. */
export declare function bindDataSource<T>(opts: {
    url: string;
    fallback: T;
    onData: (data: T) => void;
}): Promise<T>;
/** Offline-first mutation outbox queuing failed writes and flushing when back online. */
export declare function createOfflineOutbox(storageKey?: string, transport?: (url: string, init: RequestInit) => Promise<Response>): {
    list: () => OutboxMutation[];
    enqueue: (endpoint: string, method: OutboxMutation["method"], body: unknown) => OutboxMutation;
    flush: () => Promise<{
        sent: number;
        remaining: number;
    }>;
};
/** Attaches a scoped right-click menu to matching DOM containers using synchronous replacement. */
export declare function applyScopedContextMenu(root: HTMLElement, selector: string, actions: ScopedContextAction[]): () => void;
/** Adds `.is-revealed` cleanly when elements enter the viewport, honoring prefers-reduced-motion. */
export declare function observeScrollReveal(selector?: string): () => void;
//# sourceMappingURL=runtime.d.ts.map
```

### Persistent State Store (`KaalonStateStore`)

- Automatically hydrates initial state from `localStorage` when a `storageKey` is supplied.
- Safe to instantiate inside Node SSR or test environments where `localStorage` is absent.

```ts
import { KaalonStateStore } from 'kaalon-sdk/runtime';

const crmUiStore = new KaalonStateStore(
  { tenantId: "org_default", page: 1, pageSize: 25 },
  "crm.ui.state.v1",
);
const unsub = crmUiStore.subscribe((next) => console.log(next.page));
crmUiStore.set({ page: 2 });
unsub();
```

### Offline Mutation Outbox (`createOfflineOutbox`)

- Queues failed write mutations in `localStorage` so slow or flaky connections never drop user edits.
- Accepts a custom `transport` function for testing or signing outbound requests.

```ts
import { createOfflineOutbox } from 'kaalon-sdk/runtime';

const outbox = createOfflineOutbox("crm.outbox.v1");
outbox.enqueue("/api/crm/tickets", "POST", { subject: "SAML cert expiring", priority: "P1" });
const result = await outbox.flush();
console.log(result.sent, result.remaining);
```

### Scoped Context Menus & Scroll Reveal (`applyScopedContextMenu`, `observeScrollReveal`)

- Right-clicking anywhere inside elements matching `selector` replaces any prior open context menu synchronously with zero stale delay.
- `observeScrollReveal` respects `prefers-reduced-motion: reduce` and adds `.is-revealed` immediately when reduced motion is enabled.

---

## 5. Multi-Tenant API, Webhooks & SCIM (`kaalon-sdk/api`)

### Type Declarations (`dist/api.d.ts`)

```ts
export interface ApiClientConfig {
    baseUrl: string;
    tenantId?: string;
    tenantHeader?: string;
    bearerToken?: string;
    maxRetries?: number;
    minIntervalMs?: number;
    fetcher?: typeof fetch;
}
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}
/** Multi-tenant API client with tenant header enforcement, cooldown throttling, and bounded retries. */
export declare function createKaalonApiClient(cfg: ApiClientConfig): {
    request: <T>(path: string, init?: RequestInit) => Promise<T>;
    list: <T>(resource: string, page?: number, pageSize?: number) => Promise<PaginatedResponse<T>>;
    create: <T>(resource: string, payload: unknown) => Promise<T>;
    update: <T>(resource: string, id: string, payload: unknown) => Promise<T>;
    remove: (resource: string, id: string) => Promise<void>;
};
/** Signs a JSON payload using WebCrypto HMAC-SHA256 for outbound CRM webhooks. */
export declare function signWebhookPayload(payload: string, secret: string): Promise<string>;
/** Constant-time verification of an HMAC-SHA256 webhook signature header. */
export declare function verifyWebhookSignature(payload: string, secret: string, expectedHex: string): Promise<boolean>;
/** Builds a SCIM 2.0 User provisioning JSON payload compatible with /scim/v2/Users. */
export declare function buildScimUserPayload(input: {
    externalId: string;
    email: string;
    displayName?: string;
    active?: boolean;
}): {
    schemas: string[];
    externalId: string;
    userName: string;
    displayName: string;
    active: boolean;
    emails: {
        value: string;
        primary: boolean;
    }[];
};
//# sourceMappingURL=api.d.ts.map
```

### API Client Usage (`createKaalonApiClient`)

- Injects `Content-Type: application/json`, optional `Bearer` authorization, and configurable tenant header (`X-Tenant-Id` by default).
- Enforces bounded retries (`0..4`) on HTTP 5xx or network faults and optional client request cooldown (`minIntervalMs`).

```ts
import { createKaalonApiClient } from 'kaalon-sdk/api';

const api = createKaalonApiClient({
  baseUrl: 'https://crm.example.com',
  tenantId: '00000000-0000-4000-8000-000000000001',
  tenantHeader: 'X-Tenant-Id',
  maxRetries: 2,
});

const tickets = await api.list<{ id: string; subject: string }>("/api/crm/tickets", 1, 25);
```

### Webhook Signing & Verification (`signWebhookPayload`, `verifyWebhookSignature`)

- Uses WebCrypto HMAC-SHA256 (`crypto.subtle`) and performs constant-time signature string comparison.

### SCIM 2.0 User Payload Builder (`buildScimUserPayload`)

- Formats compliant `urn:ietf:params:scim:schemas:core:2.0:User` JSON payloads for `/scim/v2/Users` endpoints.

---

## 6. Encrypted Archive Codecs (`kaalon-sdk/crypto`)

### Type Declarations (`dist/crypto.d.ts`)

```ts
/** Computes lowercase hex SHA-256 digest of text bytes using WebCrypto. */
export declare function sha256Hex(input: string): Promise<string>;
/** Encrypts UTF-8 archive bytes into a self-contained KAALON01 AES-256-GCM envelope. */
export declare function sealKaalonBytes(plain: Uint8Array, passphrase: string): Promise<Uint8Array>;
/** Decrypts a KAALON01 AES-256-GCM archive envelope or throws on bad key/tamper. */
export declare function openKaalonBytes(sealed: Uint8Array, passphrase: string): Promise<Uint8Array>;
//# sourceMappingURL=crypto.d.ts.map
```

### `KAALON01` Envelope Layout

| Offset | Size | Field | Description |
| --- | --- | --- | --- |
| `0` | 8 bytes | Magic Header | ASCII `KAALON01` |
| `8` | 16 bytes | PBKDF2 Salt | Cryptographically random 128-bit salt |
| `24` | 12 bytes | AES-GCM IV | Cryptographically random 96-bit nonce |
| `36` | Variable | Ciphertext + Tag | AES-256-GCM ciphertext with 128-bit authentication tag |

- Key derivation: `PBKDF2` (`SHA-256`, `150,000` iterations) generating a non-extractable `AES-GCM` 256-bit `CryptoKey`.
- Minimum passphrase length: 4 characters (recommended 20+ random characters in production).

---

## 7. CRM SQL DDL & SLA Evaluator (`kaalon-sdk/crm`)

### Type Declarations (`dist/crm.d.ts`)

```ts
export type SdkSqlDialect = 'postgresql' | 'mysql';
export type SdkFieldType = 'text' | 'integer' | 'numeric' | 'boolean' | 'timestamptz' | 'uuid' | 'jsonb';
export interface SdkCustomField {
    name: string;
    type: SdkFieldType;
    required?: boolean;
    indexed?: boolean;
}
export interface SdkCustomObjectSchema {
    tableName: string;
    fields: SdkCustomField[];
}
export declare function sanitizeIdentifier(raw: string, fallback?: string): string;
/** Generates multi-tenant organization, user, and ticket core SQL with RLS (PG) or tenant views (MySQL). */
export declare function generateTenantCoreSql(dialect: SdkSqlDialect): string;
/** Generates SQL DDL migrations with tenant isolation policies for custom CRM objects. */
export declare function generateCustomObjectSql(schema: SdkCustomObjectSchema, dialect: SdkSqlDialect): string;
/** Evaluates open tickets against current wall clock to determine SLA breaches cleanly. */
export declare function evaluateSlaBreach(ticket: {
    status: string;
    slaDueAt: string;
    breached?: boolean;
}, nowMs?: number): boolean;
//# sourceMappingURL=crm.d.ts.map
```

### Identifier Sanitization Rules (`sanitizeIdentifier`)

- Trims whitespace, lowercases characters, replaces non-`[a-z0-9_]` runs with `_`, strips leading/trailing underscores, prefixes numeric-leading identifiers with `t_`, and truncates to 56 characters.
- Prevents SQL injection via table or column identifiers before constructing DDL strings.

---

## 8. Command-Line Interface (`kaalon`)

### Available Subcommands

1. `kaalon init [dir]`
   - Creates `kaalon.crm.schema.json` with starter `account` and `deal` CRM tables.
   - Creates `kaalon.client.ts` pre-wired with palette tokens, state store, and API client.
2. `kaalon crm:migrate <schema.json> [--dialect postgresql|mysql] [--out <dir>]`
   - Validates and sanitizes every object/field identifier in `<schema.json>`.
   - Writes `001_tenant_core.sql` and `002_custom_objects.sql` into `--out` (default `./migrations`).
3. `kaalon verify <archive.kaalon> [--passphrase <secret>]`
   - Computes SHA-256 digest of any `.kaalon` file.
   - Detects `KAALON01` AES-256-GCM encrypted archives and decrypts when `--passphrase` or `$KAALON_PASSPHRASE` is set.
4. `kaalon --version` / `kaalon --help`

---

## 9. Enterprise Multi-Tenant CRM Infrastructure Specification

Static site output alone cannot safely host shared multi-tenant CRM data, SSO assertions, scheduled escalation jobs, or bulk mail delivery. Kaalon enables dedicated CRM backend & migration output in **Site Suite -> CRM Infrastructure** (`crmInfra` config on `KaalonProject`), integrated directly into `compileBackendBundle(...)`.

### Default CRM Infrastructure Config JSON

```json
{
  "enabled": false,
  "database": "postgresql",
  "multiTenantMode": "strict-rls",
  "tenantHeader": "X-Tenant-Id",
  "samlEnabled": true,
  "samlEntityId": "https://crm.example.com/saml/metadata",
  "samlAcsUrl": "https://crm.example.com/saml/acs",
  "scimEnabled": true,
  "scimEndpointPath": "/scim/v2",
  "slaWorkerEnabled": true,
  "slaCronExpr": "*/5 * * * *",
  "slaEscalationMinutesP1": 15,
  "slaEscalationMinutesP2": 120,
  "slaEscalationMinutesP3": 480,
  "mailEnabled": true,
  "mailProvider": "smtp",
  "mailFromAddress": "notifications@example.com",
  "mailRatePerMinute": 1200,
  "rbacTerritoriesEnabled": true,
  "formulasWorkflowsEnabled": true,
  "multiCurrencyEnabled": true,
  "commerceBillingEnabled": true,
  "customObjects": [
    {
      "id": "cobj-accounts",
      "name": "Account",
      "tableName": "crm_accounts",
      "description": "Organization accounts owned per tenant.",
      "fields": [
        {
          "name": "company_name",
          "type": "text",
          "required": true,
          "indexed": true
        },
        {
          "name": "domain",
          "type": "text",
          "required": false,
          "indexed": true
        },
        {
          "name": "arr_cents",
          "type": "integer",
          "required": false,
          "indexed": false
        },
        {
          "name": "tier",
          "type": "text",
          "required": true,
          "indexed": true
        },
        {
          "name": "renewal_date",
          "type": "timestamptz",
          "required": false,
          "indexed": true
        }
      ]
    },
    {
      "id": "cobj-deals",
      "name": "Deal",
      "tableName": "crm_deals",
      "description": "Sales pipeline opportunities and stage values.",
      "fields": [
        {
          "name": "title",
          "type": "text",
          "required": true,
          "indexed": false
        },
        {
          "name": "stage",
          "type": "text",
          "required": true,
          "indexed": true
        },
        {
          "name": "amount_cents",
          "type": "integer",
          "required": true,
          "indexed": false
        },
        {
          "name": "close_date",
          "type": "timestamptz",
          "required": false,
          "indexed": true
        },
        {
          "name": "metadata",
          "type": "jsonb",
          "required": false,
          "indexed": false
        }
      ]
    }
  ]
}
```

---

## 10. PostgreSQL 16 Strict Row-Level Security Schema

### `db/migrations/001_tenant_core.sql` (PostgreSQL)

```sql
-- Kaalon Enterprise CRM Core Schema (PostgreSQL + Strict Row-Level Security)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS crm_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  plan_tier TEXT NOT NULL DEFAULT 'enterprise',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS crm_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  external_scim_id TEXT,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, email)
);
CREATE INDEX IF NOT EXISTS idx_crm_users_org ON crm_users (org_id);
ALTER TABLE crm_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_users FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_users;
CREATE POLICY tenant_isolation ON crm_users USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  requester_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'P2' CHECK (priority IN ('P1', 'P2', 'P3')),
  status TEXT NOT NULL DEFAULT 'open',
  sla_due_at TIMESTAMPTZ NOT NULL,
  breached BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_tickets_sla ON crm_tickets (org_id, status, breached, sla_due_at);
ALTER TABLE crm_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_tickets FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_tickets;
CREATE POLICY tenant_isolation ON crm_tickets USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_sla_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  ticket_id UUID NOT NULL REFERENCES crm_tickets(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  escalated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ticket_id, event_type)
);
ALTER TABLE crm_sla_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_sla_events FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_sla_events;
CREATE POLICY tenant_isolation ON crm_sla_events USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_mail_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  template_key TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'queued',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_retry_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_mail_due ON crm_mail_queue (status, next_retry_at, org_id);
ALTER TABLE crm_mail_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_mail_queue FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_mail_queue;
CREATE POLICY tenant_isolation ON crm_mail_queue USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);
```

### `db/migrations/002_custom_objects.sql` (PostgreSQL Sample Objects: `Account`, `Deal`)

```sql
-- Kaalon Custom Object Schema Migrations (postgresql)
CREATE TABLE IF NOT EXISTS crm_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  arr_usd NUMERIC(18, 4),
  owner_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_accounts_org ON crm_accounts (org_id);
ALTER TABLE crm_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_accounts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_accounts;
CREATE POLICY tenant_isolation ON crm_accounts USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  stage TEXT NOT NULL,
  value_cents BIGINT,
  close_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_deals_org ON crm_deals (org_id);
ALTER TABLE crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_deals FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_deals;
CREATE POLICY tenant_isolation ON crm_deals USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);
```

### `db/migrations/003_enterprise_crm_commerce.sql` (PostgreSQL Roles, Territories, Forecasts, Commerce & Billing)

```sql
-- Kaalon Enterprise CRM, Forecasting & Commerce Schema (PostgreSQL 16 Strict RLS)
CREATE TABLE IF NOT EXISTS crm_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  parent_role_id UUID REFERENCES crm_roles(id) ON DELETE SET NULL,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_roles_org ON crm_roles (org_id);
ALTER TABLE crm_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_roles FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_roles;
CREATE POLICY tenant_isolation ON crm_roles USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_territories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  region_name TEXT NOT NULL,
  parent_territory_id UUID REFERENCES crm_territories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_territories_org ON crm_territories (org_id);
ALTER TABLE crm_territories ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_territories FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_territories;
CREATE POLICY tenant_isolation ON crm_territories USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_record_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  object_table TEXT NOT NULL,
  record_id UUID NOT NULL,
  subject_type TEXT NOT NULL,
  subject_id UUID NOT NULL,
  access_level TEXT NOT NULL DEFAULT 'read',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_record_shares_org ON crm_record_shares (org_id);
ALTER TABLE crm_record_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_record_shares FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_record_shares;
CREATE POLICY tenant_isolation ON crm_record_shares USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_currencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  iso_code TEXT NOT NULL,
  rate_to_base NUMERIC(18, 6) NOT NULL DEFAULT 1.000000,
  is_base BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_currencies_org ON crm_currencies (org_id);
ALTER TABLE crm_currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_currencies FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_currencies;
CREATE POLICY tenant_isolation ON crm_currencies USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_pipeline_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  probability_pct INT NOT NULL DEFAULT 10,
  is_closed BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS idx_crm_pipeline_stages_org ON crm_pipeline_stages (org_id);
ALTER TABLE crm_pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_pipeline_stages FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_pipeline_stages;
CREATE POLICY tenant_isolation ON crm_pipeline_stages USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS crm_forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  period_label TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  committed_cents BIGINT NOT NULL DEFAULT 0,
  best_case_cents BIGINT NOT NULL DEFAULT 0,
  closed_won_cents BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_crm_forecasts_org ON crm_forecasts (org_id);
ALTER TABLE crm_forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_forecasts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON crm_forecasts;
CREATE POLICY tenant_isolation ON crm_forecasts USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS shop_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  title TEXT NOT NULL,
  unit_price_cents BIGINT NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  stock_qty INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_shop_products_org ON shop_products (org_id);
ALTER TABLE shop_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_products FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON shop_products;
CREATE POLICY tenant_isolation ON shop_products USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS shop_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  customer_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  subtotal_cents BIGINT NOT NULL DEFAULT 0,
  tax_cents BIGINT NOT NULL DEFAULT 0,
  total_cents BIGINT NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_shop_orders_org ON shop_orders (org_id);
ALTER TABLE shop_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_orders FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON shop_orders;
CREATE POLICY tenant_isolation ON shop_orders USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS shop_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES shop_orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES shop_products(id) ON DELETE RESTRICT,
  quantity INT NOT NULL DEFAULT 1,
  unit_price_cents BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_shop_order_items_org ON shop_order_items (org_id);
ALTER TABLE shop_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_order_items FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON shop_order_items;
CREATE POLICY tenant_isolation ON shop_order_items USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS saas_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  seat_limit INT NOT NULL DEFAULT 5,
  current_period_end TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_saas_subscriptions_org ON saas_subscriptions (org_id);
ALTER TABLE saas_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE saas_subscriptions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON saas_subscriptions;
CREATE POLICY tenant_isolation ON saas_subscriptions USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);

CREATE TABLE IF NOT EXISTS billing_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_billing_webhook_events_org ON billing_webhook_events (org_id);
ALTER TABLE billing_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_webhook_events FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON billing_webhook_events;
CREATE POLICY tenant_isolation ON billing_webhook_events USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);
```

---

## 11. MySQL 8.4 Composite Keys & Tenant Views Schema

### `db/migrations/001_tenant_core.sql` (MySQL)

```sql
-- Kaalon Enterprise CRM Core Schema (MySQL 8+ Multi-Tenant)
CREATE TABLE IF NOT EXISTS crm_organizations (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  plan_tier VARCHAR(64) NOT NULL DEFAULT 'enterprise',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS crm_users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  external_scim_id VARCHAR(191),
  email VARCHAR(255) NOT NULL,
  role VARCHAR(48) NOT NULL DEFAULT 'member',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY uq_crm_users_org_email (org_id, email),
  KEY idx_crm_users_org (org_id),
  CONSTRAINT fk_crm_users_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS crm_tickets (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  requester_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  priority ENUM('P1', 'P2', 'P3') NOT NULL DEFAULT 'P2',
  status VARCHAR(32) NOT NULL DEFAULT 'open',
  sla_due_at DATETIME(6) NOT NULL,
  breached TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_crm_tickets_sla (org_id, status, breached, sla_due_at),
  CONSTRAINT fk_crm_tickets_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS crm_sla_events (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  ticket_id CHAR(36) NOT NULL,
  event_type VARCHAR(48) NOT NULL,
  escalated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY uq_sla_once (ticket_id, event_type),
  KEY idx_sla_org (org_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS crm_mail_queue (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  recipient VARCHAR(255) NOT NULL,
  template_key VARCHAR(120) NOT NULL,
  payload JSON NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'queued',
  attempts INT NOT NULL DEFAULT 0,
  next_retry_at DATETIME(6) NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_mail_status (status, next_retry_at, org_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tenant-scoped SQL view relying on SET @app_current_org_id per pooled transaction
CREATE OR REPLACE VIEW v_tenant_tickets AS
  SELECT * FROM crm_tickets WHERE org_id = @app_current_org_id;
CREATE OR REPLACE VIEW v_tenant_users AS
  SELECT * FROM crm_users WHERE org_id = @app_current_org_id;
```

### `db/migrations/002_custom_objects.sql` (MySQL Sample Objects: `Account`, `Deal`)

```sql
-- Kaalon Custom Object Schema Migrations (mysql)
CREATE TABLE IF NOT EXISTS crm_accounts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  name VARCHAR(512) NOT NULL,
  industry VARCHAR(512),
  arr_usd NUMERIC(18, 4),
  owner_email VARCHAR(512),
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_accounts_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_accounts AS SELECT * FROM crm_accounts WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_deals (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  title VARCHAR(512) NOT NULL,
  stage VARCHAR(512) NOT NULL,
  value_cents BIGINT,
  close_at DATETIME(6),
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_deals_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_deals AS SELECT * FROM crm_deals WHERE org_id = @app_current_org_id;
```

### `db/migrations/003_enterprise_crm_commerce.sql` (MySQL Roles, Territories, Forecasts, Commerce & Billing)

```sql
-- Kaalon Enterprise CRM, Forecasting & Commerce Schema (MySQL 8.4 Tenant Views)
CREATE TABLE IF NOT EXISTS crm_roles (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  parent_role_id CHAR(36),
  permissions JSON NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_roles_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_roles AS SELECT * FROM crm_roles WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_territories (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  code VARCHAR(64) NOT NULL,
  region_name VARCHAR(191) NOT NULL,
  parent_territory_id CHAR(36),
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_territories_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_territories AS SELECT * FROM crm_territories WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_record_shares (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  object_table VARCHAR(64) NOT NULL,
  record_id CHAR(36) NOT NULL,
  subject_type VARCHAR(32) NOT NULL,
  subject_id CHAR(36) NOT NULL,
  access_level VARCHAR(16) NOT NULL DEFAULT 'read',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_record_shares_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_record_shares AS SELECT * FROM crm_record_shares WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_currencies (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  iso_code CHAR(3) NOT NULL,
  rate_to_base DECIMAL(18, 6) NOT NULL DEFAULT 1.000000,
  is_base TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_currencies_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_currencies AS SELECT * FROM crm_currencies WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_pipeline_stages (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  probability_pct INT NOT NULL DEFAULT 10,
  is_closed TINYINT(1) NOT NULL DEFAULT 0,
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_pipeline_stages_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_pipeline_stages AS SELECT * FROM crm_pipeline_stages WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS crm_forecasts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  period_label VARCHAR(48) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'USD',
  committed_cents BIGINT NOT NULL DEFAULT 0,
  best_case_cents BIGINT NOT NULL DEFAULT 0,
  closed_won_cents BIGINT NOT NULL DEFAULT 0,
  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_crm_forecasts_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_crm_forecasts AS SELECT * FROM crm_forecasts WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS shop_products (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  sku VARCHAR(96) NOT NULL,
  title VARCHAR(255) NOT NULL,
  unit_price_cents BIGINT NOT NULL DEFAULT 0,
  currency_code CHAR(3) NOT NULL DEFAULT 'USD',
  stock_qty INT NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_shop_products_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_shop_products AS SELECT * FROM shop_products WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS shop_orders (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  subtotal_cents BIGINT NOT NULL DEFAULT 0,
  tax_cents BIGINT NOT NULL DEFAULT 0,
  total_cents BIGINT NOT NULL DEFAULT 0,
  currency_code CHAR(3) NOT NULL DEFAULT 'USD',
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_shop_orders_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_shop_orders AS SELECT * FROM shop_orders WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS shop_order_items (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  order_id CHAR(36) NOT NULL,
  product_id CHAR(36) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price_cents BIGINT NOT NULL DEFAULT 0,
  KEY idx_org (org_id),
  CONSTRAINT fk_shop_order_items_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_shop_order_items AS SELECT * FROM shop_order_items WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS saas_subscriptions (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  plan_code VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  seat_limit INT NOT NULL DEFAULT 5,
  current_period_end DATETIME(6) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_saas_subscriptions_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_saas_subscriptions AS SELECT * FROM saas_subscriptions WHERE org_id = @app_current_org_id;

CREATE TABLE IF NOT EXISTS billing_webhook_events (
  id CHAR(36) NOT NULL PRIMARY KEY,
  org_id CHAR(36) NOT NULL,
  provider_event_id VARCHAR(191) NOT NULL,
  event_type VARCHAR(120) NOT NULL,
  payload JSON NOT NULL,
  received_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY idx_org (org_id),
  CONSTRAINT fk_billing_webhook_events_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE OR REPLACE VIEW v_tenant_billing_webhook_events AS SELECT * FROM billing_webhook_events WHERE org_id = @app_current_org_id;
```

---

## 12. Generated CRM Server Modules

### Tenant Resolution & Transaction Session Variable Binding (`server/crm/tenantMiddleware.ts`)

```ts
// Kaalon Multi-Tenant Isolation Middleware
export interface TenantContext { orgId: string; actorId?: string; roles: string[] }
export interface DbSession { query: (sql: string, params?: unknown[]) => Promise<unknown> }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function resolveVerifiedTenantId(headers: Record<string, string | undefined>, claimOrgId?: string): string {
  const headerVal = headers['x-tenant-id'] ?? headers['X-Tenant-Id'];
  const candidate = (claimOrgId || headerVal || '').trim();
  if (!UUID_RE.test(candidate)) throw new Error('Missing or invalid tenant UUID');
  if (claimOrgId && headerVal && claimOrgId !== headerVal) throw new Error('Tenant claim mismatch');
  return candidate;
}

export async function withTenantTransaction<T>(
  db: DbSession,
  orgId: string,
  fn: (session: DbSession) => Promise<T>
): Promise<T> {
  if (!UUID_RE.test(orgId)) throw new Error('Invalid orgId UUID');
  await db.query('BEGIN');
  try {
    await db.query('SELECT set_config($1, $2, true)', ['app.current_org_id', orgId]);
    const out = await fn(db);
    await db.query('COMMIT');
    return out;
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  }
}
```

### SAML 2.0 Metadata/ACS & SCIM 2.0 Provisioning Endpoints (`server/crm/samlScimRouter.ts`)

```ts
// Kaalon SAML 2.0 Assertion & SCIM 2.0 Provisioning Handlers
import { timingSafeEqual } from 'node:crypto';

export function verifyScimBearer(authHeader: string | undefined, expectedToken: string): boolean {
  if (!expectedToken || !authHeader?.startsWith('Bearer ')) return false;
  const got = Buffer.from(authHeader.slice(7).trim(), 'utf8');
  const exp = Buffer.from(expectedToken, 'utf8');
  return got.length === exp.length && timingSafeEqual(got, exp);
}

export function buildSamlMetadataXml(): string {
  const entity = 'https://crm.example.com/saml/metadata';
  const acs = 'https://crm.example.com/saml/acs';
  return `<?xml version="1.0"?>\n<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${entity}">\n  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">\n    <AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${acs}" index="1"/>\n  </SPSSODescriptor>\n</EntityDescriptor>`;
}

export interface ScimUserResource { id?: string; userName: string; active?: boolean; emails?: { value: string; primary?: boolean }[] }
export function normalizeScimUser(body: ScimUserResource): { email: string; externalId: string; active: boolean } {
  const primaryEmail = body.emails?.find((e) => e.primary)?.value ?? body.emails?.[0]?.value ?? body.userName;
  return { email: primaryEmail.trim().toLowerCase(), externalId: (body.id || body.userName).trim(), active: body.active !== false };
}
```

### P1/P2/P3 SLA Escalation Queue Worker (`server/crm/slaWorker.ts`)

```ts
// Background Cron SLA Escalation Worker (*/5 * * * *)
export const SLA_WINDOWS_MIN = { P1: 15, P2: 120, P3: 480 } as const;

export interface TicketRecord { id: string; org_id: string; priority: 'P1' | 'P2' | 'P3'; status: string; sla_due_at: string; breached: boolean }
export function findBreachedTickets(tickets: TicketRecord[], nowMs = Date.now()): TicketRecord[] {
  return tickets.filter((t) => !t.breached && t.status !== 'closed' && Date.parse(t.sla_due_at) <= nowMs);
}

export const SLA_SCAN_SQL = `
  SELECT id, org_id, priority, requester_email, subject FROM crm_tickets WHERE breached = false AND status <> 'closed' AND sla_due_at <= now() FOR UPDATE SKIP LOCKED LIMIT 100
`;

export const SLA_RECORD_BREACH_SQL = `
  INSERT INTO crm_sla_events (org_id, ticket_id, event_type) VALUES ($1, $2, 'breach_escalated') ON CONFLICT (ticket_id, event_type) DO NOTHING
`;
```

### Bulk Transactional Mail Router & Rate Limiter (`server/crm/mailRouter.ts`)

```ts
// Bulk Transactional Mail Router (provider: smtp, rateLimit: 1200/min)
export interface MailJob { orgId: string; to: string; subject: string; text: string; listUnsubscribeUrl: string }

export class TokenBucketRateLimiter {
  private tokens: number;
  private lastRefill = Date.now();
  constructor(private readonly maxPerMinute = 1200) { this.tokens = maxPerMinute; }
  allow(): boolean {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 60000;
    this.tokens = Math.min(this.maxPerMinute, this.tokens + elapsed * this.maxPerMinute);
    this.lastRefill = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

export function buildTransactionalHeaders(job: MailJob): Record<string, string> {
  return { From: 'notifications@example.com', To: job.to, 'List-Unsubscribe': `<${job.listUnsubscribeUrl}>`, 'X-Kaalon-Org': job.orgId };
}
```

### Declarative Formula Evaluator & Server Workflow Engine (`server/crm/workflowEngine.ts`)

```ts
// Declarative CRM Formula Evaluator & Workflow Rule Runner
export type WorkflowOp = 'eq' | 'neq' | 'gt' | 'lt' | 'contains';
export interface WorkflowCondition { field: string; op: WorkflowOp; value: string | number | boolean }
export interface WorkflowAction {
  type: 'set_field' | 'enqueue_mail' | 'escalate_sla' | 'emit_webhook';
  target: string;
  value?: string | number | boolean;
}
export interface WorkflowRule { id: string; name: string; active: boolean; conditions: WorkflowCondition[]; actions: WorkflowAction[] }

/** Evaluates safe binary arithmetic/comparison formulas (e.g. amount_cents * 0.1) without dynamic code execution. */
export function evaluateFormulaExpression(expr: string, record: Record<string, unknown>): number {
  const parts = expr.trim().split(/\s+/);
  const readNum = (tok: string): number => {
    if (/^-?\d+(\.\d+)?$/.test(tok)) return Number(tok);
    const raw = record[tok];
    return typeof raw === 'number' ? raw : Number(raw ?? 0) || 0;
  };
  if (parts.length === 1) return readNum(parts[0]);
  if (parts.length === 3) {
    const a = readNum(parts[0]);
    const b = readNum(parts[2]);
    if (parts[1] === '+') return a + b;
    if (parts[1] === '-') return a - b;
    if (parts[1] === '*') return a * b;
    if (parts[1] === '/') return b === 0 ? 0 : a / b;
  }
  return 0;
}

export function evaluateWorkflowRules(rules: WorkflowRule[], record: Record<string, unknown>): WorkflowAction[] {
  const triggered: WorkflowAction[] = [];
  for (const rule of rules) {
    if (!rule.active) continue;
    const matched = rule.conditions.every((cond) => {
      const actual = record[cond.field];
      switch (cond.op) {
        case 'eq': return actual === cond.value;
        case 'neq': return actual !== cond.value;
        case 'gt': return Number(actual) > Number(cond.value);
        case 'lt': return Number(actual) < Number(cond.value);
        case 'contains': return String(actual ?? '').toLowerCase().includes(String(cond.value).toLowerCase());
      }
    });
    if (matched) triggered.push(...rule.actions);
  }
  return triggered;
}
```

### PCI-Safe Server Commerce & SaaS Billing Helpers (`server/crm/commerceRouter.ts`)

```ts
// PCI-Safe Server Commerce & SaaS Billing Helpers
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface CartLine { productId: string; quantity: number; unitPriceCents: number }
export interface SubscriptionRecord { planCode: string; status: 'active' | 'trialing' | 'past_due' | 'canceled' }

/** Recomputes integer-cent totals strictly server-side; client prices are never trusted. */
export function recalculateOrderTotalsCents(lines: CartLine[], taxBps = 0): { subtotalCents: number; taxCents: number; totalCents: number } {
  let subtotalCents = 0;
  for (const line of lines) {
    const qty = Math.max(0, Math.floor(line.quantity));
    const price = Math.max(0, Math.floor(line.unitPriceCents));
    subtotalCents += qty * price;
  }
  const taxCents = Math.round((subtotalCents * Math.max(0, taxBps)) / 10000);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}

export function verifyPaymentWebhookHmac(rawBody: string, signatureHex: string, secret: string): boolean {
  if (!secret || !signatureHex) return false;
  const expectedHex = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  const a = Buffer.from(signatureHex.trim(), 'utf8');
  const b = Buffer.from(expectedHex, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hasActiveEntitlement(sub: SubscriptionRecord | null | undefined, requiredPlan?: string): boolean {
  if (!sub) return false;
  if (sub.status !== 'active' && sub.status !== 'trialing') return false;
  return requiredPlan ? sub.planCode === requiredPlan : true;
}
```

### Parameterized Multi-Tenant CRUD Endpoints (`server/crm/apiRoutes.ts`)

```ts
// Kaalon Reference CRM Parameterized CRM REST Endpoints

export const ROUTE_CRM_ACCOUNTS = {
  path: '/api/crm/crm_accounts',
  listSql: 'SELECT * FROM crm_accounts WHERE org_id = current_setting(\'app.current_org_id\', true)::uuid ORDER BY created_at DESC LIMIT $1 OFFSET $2',
};

export const ROUTE_CRM_DEALS = {
  path: '/api/crm/crm_deals',
  listSql: 'SELECT * FROM crm_deals WHERE org_id = current_setting(\'app.current_org_id\', true)::uuid ORDER BY created_at DESC LIMIT $1 OFFSET $2',
};
```

---

## 13. Deployment Containers & Environment Configuration

### `server/crm/docker-compose.crm.yml`

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: kaalon_crm
      POSTGRES_USER: ${CRM_DB_USER}
      POSTGRES_PASSWORD: ${CRM_DB_PASSWORD}
      POSTGRES_HOST_AUTH_METHOD: scram-sha-256
    volumes:
      - pg_data:/var/lib/postgresql/data
  redis:
    image: redis:7-alpine
volumes:
  pg_data:
```

### `server/crm/.env.crm.example`

```dotenv
CRM_DATABASE_DIALECT=postgresql
CRM_DATABASE_URL=postgres://user:replace-me@127.0.0.1:5432/kaalon_crm
REDIS_URL=redis://127.0.0.1:6379
SCIM_BEARER_TOKEN=replace-with-random-secret
SAML_IDP_CERT_PEM=replace-with-idp-cert
PAYMENT_WEBHOOK_SECRET=replace-with-webhook-signing-secret
DEFAULT_CURRENCY_CODE=USD
MAIL_PROVIDER=smtp
MAIL_API_KEY=replace-with-mail-secret
# Configure DNS TXT SPF, DKIM selector, and DMARC records on your sending domain before production mail delivery.
```

---

## 14. Kaalon Studio Element Catalog

Total Elements Registered: **1226**

| Element ID | Label | Category | Default Tag |
| --- | --- | --- | --- |
| `section` | Section | Layout | `div` |
| `container` | Container | Layout | `div` |
| `card` | Card Box | Layout | `div` |
| `grid-2` | 2-Col Grid | Layout | `div` |
| `grid-3` | 3-Col Grid | Layout | `div` |
| `grid-4` | 4-Col Grid | Layout | `div` |
| `flex-row` | Flex Row | Layout | `div` |
| `flex-col` | Flex Stack | Layout | `div` |
| `spacer` | Spacer | Layout | `div` |
| `divider` | Divider | Layout | `div` |
| `heading` | Heading H1 | Typography | `div` |
| `subheading` | Heading H2 | Typography | `div` |
| `h3` | Heading H3 | Typography | `div` |
| `paragraph` | Paragraph | Typography | `div` |
| `quote` | Blockquote | Typography | `div` |
| `code-snippet` | Code Snippet | Typography | `div` |
| `link` | Link | Typography | `div` |
| `list` | Bullet List | Typography | `div` |
| `ordered-list` | Numbered List | Typography | `div` |
| `badge` | Tag Label | Typography | `div` |
| `button` | Primary Button | Interactive | `div` |
| `secondary-button` | Outline Button | Interactive | `div` |
| `form` | Form | Interactive | `div` |
| `input` | Text Input | Interactive | `div` |
| `textarea` | Textarea | Interactive | `div` |
| `select` | Dropdown Select | Interactive | `div` |
| `checkbox` | Checkbox | Interactive | `div` |
| `radio-group` | Radio Group | Interactive | `div` |
| `toggle-switch` | Toggle Switch | Interactive | `div` |
| `accordion` | Accordion | Interactive | `div` |
| `progress-bar` | Progress Bar | Interactive | `div` |
| `image` | Image | Media | `div` |
| `figure-caption` | Figure & Caption | Media | `div` |
| `video` | Video | Media | `div` |
| `audio` | Audio | Media | `div` |
| `svg-box` | Logo / SVG | Media | `div` |
| `iframe` | Embed Frame | Media | `div` |
| `data-table` | Data Table | Media | `div` |
| `header` | Header Bar | Navigation | `div` |
| `footer` | Footer Region | Navigation | `div` |
| `breadcrumbs` | Breadcrumbs | Navigation | `div` |
| `tabs` | Tab Strip | Navigation | `div` |
| `pagination` | Pagination | Navigation | `div` |
| `kpi-metric` | KPI Metric Card | Layout | `div` |
| `pricing-card` | Pricing Plan Card | Layout | `div` |
| `timeline-row` | Timeline Row | Layout | `div` |
| `alert-callout` | Alert Callout | Typography | `div` |
| `kbd-shortcut` | Keyboard Key | Typography | `div` |
| `stat-badge` | Status Tag | Typography | `div` |
| `avatar-chip` | Author Avatar Chip | Media | `div` |
| `search-input` | Search Input | Interactive | `div` |
| `range-slider` | Range Slider | Interactive | `div` |
| `modal-trigger` | Action Trigger Button | Interactive | `div` |
| `analytics-chart` | Analytics Bar Chart | Media | `div` |
| `sidebar-nav` | Sidebar Navigation | Navigation | `div` |
| `login-form` | Sign-In Form | Interactive | `div` |
| `product-card` | Store Product Card | Layout | `div` |
| `chat-bubble` | Chat Message Bubble | Typography | `div` |
| `filter-bar` | Filter Toolbar | Interactive | `div` |
| `code-block-copy` | Install Command Box | Code | `div` |
| `empty-state` | Empty State Panel | Layout | `div` |
| `scroll-3d-card` | 3D Scroll Card | Layout | `div` |
| `youtube-player` | YouTube / Vimeo | Media | `div` |
| `math-equation` | Math Formula | Typography | `div` |
| `custom-dialog` | Custom Dialog | Interactive | `div` |
| `anchor-marker` | Anchor Marker | Navigation | `div` |
| `donation-button` | Donate Button | Interactive | `div` |
| `promo-code-box` | Promo Coupon Box | Interactive | `div` |
| `lock-gate` | Private Lock Gate | Interactive | `div` |
| `social-post-card` | Social Post Card | Layout | `div` |
| `social-reaction-bar` | Reaction Bar | Interactive | `div` |
| `matrix-cell-grid` | Data Matrix Cell | Layout | `div` |
| `email-form-field` | Email Field | Interactive | `div` |
| `file-upload-field` | File Upload Field | Interactive | `div` |
| `hover-box` | Hovering Lift Box | Layout | `div` |
| `floating-dock` | Floating Corner Box | Layout | `div` |
| `hover-reveal-card` | Hover Reveal Card | Interactive | `div` |
| `sticky-float-bar` | Sticky Floating Bar | Navigation | `div` |
| `tooltip-trigger` | Hover Tooltip Box | Interactive | `div` |
| `popover-card` | Interactive Popover | Interactive | `div` |
| `comparison-pill` | Before / After Card | Layout | `div` |
| `marquee-strip` | Ticker Notice Strip | Typography | `div` |
| `stepper-progress` | Step Progress Bar | Navigation | `div` |
| `rating-stars` | Rating Score Row | Typography | `div` |
| `share-link-bar` | Share & Shortlink Bar | Interactive | `div` |
| `scroll-progress-bar` | Scroll Progress Bar | Navigation | `div` |
| `shortcut-hint-bar` | Shortcut Reference Bar | Interactive | `div` |
| `ssl-trust-badge` | HTTPS / TLS Badge | Interactive | `div` |
| `api-live-card` | API Live Data Card | Code | `div` |
| `auth-session-bar` | Auth Session Status | Navigation | `div` |
| `domain-status-chip` | Domain Connector Chip | Interactive | `div` |
| `back-to-top-btn` | Back to Top Button | Navigation | `div` |
| `custom-code` | Custom Code | Code | `div` |
| `split-50-50` | Two Column Split | Layout | `div` |
| `sidebar-layout-grid` | Sidebar Layout Box | Layout | `div` |
| `sticky-bar` | Sticky Top Strip | Layout | `div` |
| `aspect-16-9` | 16:9 Frame Box | Layout | `div` |
| `center-stack` | Centered Stack | Layout | `div` |
| `bento-2x2` | 2x2 Bento Panel | Layout | `div` |
| `masonry-3` | Three Card Row | Layout | `div` |
| `glass-panel` | Frosted Panel | Layout | `div` |
| `scroll-snap-row` | Horizontal Snap Row | Layout | `div` |
| `fieldset-box` | Form Fieldset Box | Layout | `div` |
| `callout-note` | Documentation Callout | Layout | `div` |
| `empty-state-box` | Empty State Box | Layout | `div` |
| `display-title` | Display Title | Typography | `div` |
| `eyebrow-tag` | Section Label | Typography | `div` |
| `lead-copy` | Lead Paragraph | Typography | `div` |
| `checklist-ul` | Checklist Items | Typography | `div` |
| `key-cap` | Keyboard Shortcut Chip | Typography | `div` |
| `inline-code` | Inline Code Token | Typography | `div` |
| `time-stamp` | Publish Timestamp | Typography | `div` |
| `price-figure` | Price Display | Typography | `div` |
| `small-caption` | Fine Print Caption | Typography | `div` |
| `pre-terminal` | Terminal Output Box | Typography | `div` |
| `email-input` | Email Input | Forms & Input | `div` |
| `password-input` | Password Input | Forms & Input | `div` |
| `docs-search-input` | Search Input | Forms & Input | `div` |
| `number-input` | Number Stepper | Forms & Input | `div` |
| `url-input` | Website URL Input | Forms & Input | `div` |
| `tel-input` | Phone Number Input | Forms & Input | `div` |
| `date-input` | Date Picker | Forms & Input | `div` |
| `time-input` | Time Picker | Forms & Input | `div` |
| `color-input` | Color Swatch Input | Forms & Input | `div` |
| `numeric-range-slider` | Range Slider | Forms & Input | `div` |
| `file-upload-input` | File Upload Field | Forms & Input | `div` |
| `field-label` | Input Field Label | Forms & Input | `div` |
| `submit-btn` | Submit Button | Forms & Input | `div` |
| `otp-input` | Verification Code Input | Forms & Input | `div` |
| `consent-checkbox` | Terms Checkbox Row | Forms & Input | `div` |
| `pill-btn` | Pill Action Button | Interactive | `div` |
| `outline-btn` | Outline Button | Interactive | `div` |
| `ghost-btn` | Ghost Action Button | Interactive | `div` |
| `toast-trigger-btn` | Alert Trigger Button | Interactive | `div` |
| `copy-code-chip` | Copy Snippet Pill | Interactive | `div` |
| `notification-bell` | Notification Counter | Interactive | `div` |
| `filter-pill` | Filter Chip Button | Interactive | `div` |
| `step-pager` | Step Indicator Row | Interactive | `div` |
| `info-tooltip-btn` | Hover Tooltip Trigger | Interactive | `div` |
| `review-rating-chip` | Rating Row | Interactive | `div` |
| `theme-toggle-btn` | Theme Switch Button | Interactive | `div` |
| `download-cta` | Download Link Button | Interactive | `div` |
| `countdown-chip` | Countdown Timer Chip | Interactive | `div` |
| `status-banner-strip` | Inline Status Strip | Interactive | `div` |
| `kpi-card` | KPI Metric Card | Data & Charts | `div` |
| `bar-chart-row` | Horizontal Progress Bar | Data & Charts | `div` |
| `key-value-row` | Key Value Metadata | Data & Charts | `div` |
| `timeline-entry` | Changelog Item | Data & Charts | `div` |
| `data-grid-3col` | 3-Row Comparison List | Data & Charts | `div` |
| `meter-gauge` | HTML Meter Gauge | Data & Charts | `div` |
| `definition-list` | Spec Definition List | Data & Charts | `div` |
| `formula-card` | Math Output Block | Data & Charts | `div` |
| `csv-export-btn` | CSV Export Action | Data & Charts | `div` |
| `audit-log-row` | Audit Event Entry | Data & Charts | `div` |
| `quota-pill` | Usage Counter Pill | Data & Charts | `div` |
| `latency-readout` | Latency Readout Chip | Data & Charts | `div` |
| `rest-feed-card` | REST GET Feed Widget | API & Database | `div` |
| `rest-post-form` | REST POST Trigger Card | API & Database | `div` |
| `graphql-viewer` | GraphQL Query Viewer | API & Database | `div` |
| `supabase-table-widget` | Supabase Table Feed | API & Database | `div` |
| `supabase-auth-box` | Supabase Auth Endpoint | API & Database | `div` |
| `firebase-live-tile` | Firebase Firestore Doc | API & Database | `div` |
| `firebase-counter` | Firebase RTDB Reader | API & Database | `div` |
| `ws-live-ticker` | WebSocket Live Stream | API & Database | `div` |
| `webhook-trigger-btn` | Webhook Dispatch Card | API & Database | `div` |
| `php-form-card` | PHP Handler Connector | API & Database | `div` |
| `laravel-csrf-form` | Laravel Route Connector | API & Database | `div` |
| `ruby-rails-card` | Ruby on Rails Connector | API & Database | `div` |
| `sqlite-query-card` | Local SQLite Connector | API & Database | `div` |
| `postgres-conn-card` | Postgres Pool Status | API & Database | `div` |
| `api-latency-chip` | API Health Badge | API & Database | `div` |
| `env-status-row` | Env Variable Reference | API & Database | `div` |
| `product-badge` | Stock Availability Pill | Commerce | `div` |
| `add-cart-btn` | Add to Cart Button | Commerce | `div` |
| `discount-pill` | Promo Code Tag | Commerce | `div` |
| `qty-selector` | Quantity Input | Commerce | `div` |
| `order-line-item` | Order Line Summary | Commerce | `div` |
| `currency-chip` | Currency Switcher | Commerce | `div` |
| `guarantee-note` | Refund Policy Note | Commerce | `div` |
| `checkout-btn` | Proceed to Checkout | Commerce | `div` |
| `plan-tier-pill` | Tier Badge | Commerce | `div` |
| `donation-amount-btn` | Preset Amount Chip | Commerce | `div` |
| `session-user-chip` | Signed-in User Chip | Auth & Security | `div` |
| `signout-btn` | Sign Out Button | Auth & Security | `div` |
| `role-badge` | Access Role Pill | Auth & Security | `div` |
| `api-key-mask` | Masked API Key Row | Auth & Security | `div` |
| `twofa-notice` | Two-Factor Status Box | Auth & Security | `div` |
| `csrf-meta-note` | CSRF Protection Chip | Auth & Security | `div` |
| `sso-google-btn` | Continue with OAuth SSO | Auth & Security | `div` |
| `sso-github-btn` | Continue with GitHub | Auth & Security | `div` |
| `author-byline` | Author Byline Row | Social & Content | `div` |
| `post-card-compact` | Compact Feed Post | Social & Content | `div` |
| `like-counter-btn` | Like Counter Button | Social & Content | `div` |
| `tag-list-row` | Topic Tag Group | Social & Content | `div` |
| `testimonial-card` | Quote Review Card | Social & Content | `div` |
| `faq-details` | Expandable FAQ Item | Social & Content | `div` |
| `read-time-pill` | Reading Time Badge | Social & Content | `div` |
| `avatar-initial` | Initials Avatar Badge | Social & Content | `div` |
| `poster-frame` | Hero Media Frame | Media | `div` |
| `brand-svg-mark` | Inline SVG Container | Media | `div` |
| `gallery-strip` | 3-Photo Media Strip | Media | `div` |
| `audio-podcast-bar` | Audio Track Card | Media | `div` |
| `map-embed-frame` | Map Embed Container | Media | `div` |
| `logo-row-strip` | Partner Logo Row | Media | `div` |
| `sidebar-nav-link` | Sidebar Nav Link | Navigation | `div` |
| `toc-anchor-list` | Table of Contents Nav | Navigation | `div` |
| `pagination-row` | Pagination Controls | Navigation | `div` |
| `skip-to-main` | Skip Navigation Link | Navigation | `div` |
| `dropdown-nav-group` | Quick Menu Links | Navigation | `div` |
| `footer-col-list` | Footer Link Column | Navigation | `div` |
| `floating-action-link` | Floating Corner CTA | Navigation | `div` |
| `anchor-link-pill` | Anchor Jump Pill | Navigation | `div` |
| `json-preview-box` | Formatted JSON Block | Code | `div` |
| `php-blade-snippet` | PHP / Laravel Partial Slot | Code | `div` |
| `ruby-erb-slot` | Ruby ERB Partial Slot | Code | `div` |
| `webhook-log-view` | Webhook Payload Box | Code | `div` |
| `sql-preview-box` | SQL Query Reference | Code | `div` |
| `css-var-token-box` | Design Token Box | Code | `div` |
| `builder-canvas-stage` | Builder Drag Canvas | Builder Kit | `div` |
| `builder-component-palette` | Widget Component Drawer | Builder Kit | `div` |
| `builder-inspector-bar` | Widget Inspector Bar | Builder Kit | `div` |
| `builder-theme-preset-bar` | Theme Switcher Strip | Builder Kit | `div` |
| `builder-device-frame` | Responsive Preview Shell | Builder Kit | `div` |
| `builder-domain-check-row` | Domain Availability Search Row | Builder Kit | `div` |
| `plat-wa-chat-bubble` | Direct Message Bubble | Platforms & Apps | `div` |
| `plat-notification-toast-item` | App Notification Row | Platforms & Apps | `div` |
| `plat-search-omnibox` | Clean Web Search Bar | Platforms & Apps | `div` |
| `plat-mail-message-row` | Inbox Message Row | Platforms & Apps | `div` |
| `plat-store-location-card` | Store Location Card | Platforms & Apps | `div` |
| `plat-book-chapter-header` | Story / Chapter Header | Platforms & Apps | `div` |
| `plat-dns-record-row` | DNS Record Table Row | Platforms & Apps | `div` |
| `comm-currency-switcher` | Currency Switcher Pill | Commerce | `div` |
| `comm-wallet-card` | Digital Wallet Balance Card | Commerce | `div` |
| `comm-coupon-apply-bar` | Coupon Promo Code Input | Commerce | `div` |
| `comm-card-tokenized-form` | Payment Card Form (PCI-Safe) | Commerce | `div` |
| `ai-byok-chat-box` | AI Chat Interface (BYOK) | AI & LLM | `div` |
| `ai-command-palette-bar` | Command Palette Input | AI & LLM | `div` |
| `ai-doc-summary-card` | Article Summary Drawer | AI & LLM | `div` |
| `ai-rag-results-list` | Knowledge Base Search Card | AI & LLM | `div` |
| `sec-turnstile-box` | Cloudflare Turnstile Mount | Auth & Security | `div` |
| `sec-mfa-otp-box` | MFA 6-Digit Code Form | Auth & Security | `div` |
| `editorial-clap-bar` | Editorial Clap & Save Bar | Social & Content | `div` |
| `editorial-byline` | Editorial Author Byline | Social & Content | `div` |
| `editorial-reading-progress` | Reading Progress Strip | Interactive | `div` |
| `forum-vote-thread` | Forum Thread & Upvote Row | Social & Content | `div` |
| `forum-reply-composer` | Forum Reply Composer | Social & Content | `div` |
| `wattpad-chapter-card` | Serialized Book Shelf Card | Platforms & Apps | `div` |
| `wattpad-chapter-nav` | Chapter Navigation Strip | Navigation | `div` |
| `custom-dialog-shell` | Custom Dialog Overlay | Interactive | `div` |
| `pro-split-shell` | Two-Pane App Shell | Layout | `div` |
| `pro-three-col-rack` | Three-Column Feature Rack | Layout | `div` |
| `pro-bento-tile` | Bordered Surface Panel | Layout | `div` |
| `pro-sticky-aside` | Sticky Side Column | Layout | `div` |
| `pro-masonry-card` | Compact Mosaic Tile | Layout | `div` |
| `pro-empty-fallback-box` | Empty State Fallback Box | Layout | `div` |
| `pro-skeleton-card` | Loading Placeholder Block | Layout | `div` |
| `pro-callout-notice` | Inline Notice Frame | Layout | `div` |
| `pro-keyvalue-row` | Key-Value Summary Row | Layout | `div` |
| `pro-step-container` | Sequential Step Box | Layout | `div` |
| `pro-header-cluster` | Toolbar Action Cluster | Layout | `div` |
| `pro-inset-frame` | Nested Sub-Panel | Layout | `div` |
| `pro-card-stack` | Stacked List Container | Layout | `div` |
| `pro-footer-mini-box` | Compact Footer Strip | Layout | `div` |
| `pro-display-h1` | Display Title H1 | Typography | `div` |
| `pro-section-h2` | Section Heading H2 | Typography | `div` |
| `pro-lead-copy` | Lead Summary Paragraph | Typography | `div` |
| `pro-kbd-combo` | Shortcut Hint Pill | Typography | `div` |
| `pro-version-tag` | Release Version Pill | Typography | `div` |
| `pro-status-pill` | System Status Pill | Typography | `div` |
| `pro-legal-caption` | Fine Print Caption | Typography | `div` |
| `pro-quote-attribution` | Customer Quote Block | Typography | `div` |
| `pro-stat-highlight` | Inline Stat Pair | Typography | `div` |
| `pro-changelog-entry` | Release Note Entry | Typography | `div` |
| `pro-code-inline-label` | Monospace Endpoint Tag | Typography | `div` |
| `pro-faq-answer-text` | FAQ Question & Answer Item | Typography | `div` |
| `pro-input-email-req` | Validated Email Input | Forms & Input | `div` |
| `pro-input-phone-intl` | Phone Number Input | Forms & Input | `div` |
| `pro-input-url-https` | HTTPS Website URL Input | Forms & Input | `div` |
| `pro-input-password-new` | Password Input (New) | Forms & Input | `div` |
| `pro-input-otp-six` | 6-Digit Verification Input | Forms & Input | `div` |
| `pro-input-search-filter` | Live Filter Search Box | Forms & Input | `div` |
| `pro-input-date-picker` | Calendar Date Picker | Forms & Input | `div` |
| `pro-input-number-qty` | Numeric Quantity Box | Forms & Input | `div` |
| `pro-input-slug-field` | URL Slug Input | Forms & Input | `div` |
| `pro-input-promo-code` | Discount Promo Input | Forms & Input | `div` |
| `pro-select-country` | Country Selector | Forms & Input | `div` |
| `pro-select-language` | Language Selector | Forms & Input | `div` |
| `pro-select-timezone` | Timezone Selector | Forms & Input | `div` |
| `pro-select-role` | Member Role Selector | Forms & Input | `div` |
| `pro-form-newsletter-safe` | Newsletter Subscribe Form | Forms & Input | `div` |
| `pro-form-waitlist-safe` | Early Access Waitlist Form | Forms & Input | `div` |
| `pro-form-support-ticket` | Support Request Row | Forms & Input | `div` |
| `pro-form-feedback-inline` | Page Feedback Bar | Forms & Input | `div` |
| `pro-form-domain-lookup` | Domain Lookup Bar | Forms & Input | `div` |
| `pro-form-honeypot-hidden` | Anti-Spam Honeypot Field | Forms & Input | `div` |
| `pro-btn-primary-cta` | Primary Action Button | Interactive | `div` |
| `pro-btn-secondary-ghost` | Secondary Ghost Button | Interactive | `div` |
| `pro-btn-load-more` | Load More Pagination Btn | Interactive | `div` |
| `pro-btn-copy-snippet` | Copy to Clipboard Button | Interactive | `div` |
| `pro-btn-scroll-top` | Scroll Top Floating Pill | Interactive | `div` |
| `pro-btn-drawer-toggle` | Drawer Trigger Button | Interactive | `div` |
| `pro-tabs-header-strip` | Accessible Tab Strip | Interactive | `div` |
| `pro-accordion-item` | Collapsible FAQ Disclosure | Interactive | `div` |
| `pro-stepper-header` | Multi-Step Indicator | Interactive | `div` |
| `pro-filter-chip-group` | Category Filter Chips | Interactive | `div` |
| `pro-toast-mount` | Live Status Notice Mount | Interactive | `div` |
| `pro-modal-backdrop-box` | Dialog Overlay Container | Interactive | `div` |
| `pro-confirm-action-bar` | Confirm / Cancel Strip | Interactive | `div` |
| `pro-theme-mode-btn` | Light / Dark Toggle Button | Interactive | `div` |
| `pro-kpi-mrr` | KPI Monthly Revenue Card | Data & Charts | `div` |
| `pro-kpi-users` | KPI Active Accounts Card | Data & Charts | `div` |
| `pro-kpi-latency` | KPI Edge Latency Card | Data & Charts | `div` |
| `pro-kpi-conversion` | KPI Conversion Rate Card | Data & Charts | `div` |
| `pro-table-audit-log` | Security Audit Log Table | Data & Charts | `div` |
| `pro-table-invoices` | Billing Invoices Table | Data & Charts | `div` |
| `pro-table-endpoints` | API Routes Status Table | Data & Charts | `div` |
| `pro-table-members` | Workspace Members Table | Data & Charts | `div` |
| `pro-table-inventory` | Product Stock Table | Data & Charts | `div` |
| `pro-chart-bar-summary` | Bar Chart Summary Card | Data & Charts | `div` |
| `pro-chart-quota-meter` | Storage Quota Progress | Data & Charts | `div` |
| `pro-matrix-sla-uptime` | Regional SLA Matrix Row | Data & Charts | `div` |
| `pro-calc-result-readout` | Estimator Output Display | Data & Charts | `div` |
| `pro-csv-preview-box` | Parsed CSV Rows Container | Data & Charts | `div` |
| `pro-api-health-badge` | Live API Health Indicator | API & Database | `div` |
| `pro-api-json-viewer` | Live JSON Response Box | API & Database | `div` |
| `pro-api-d1-list` | Cloudflare D1 Rows Feed | API & Database | `div` |
| `pro-api-kv-banner` | Cloudflare KV Notice Banner | API & Database | `div` |
| `pro-api-r2-download` | Cloudflare R2 File Link Box | API & Database | `div` |
| `pro-api-supa-feed` | Supabase Table Feed Card | API & Database | `div` |
| `pro-api-firebase-card` | Firebase Sync Card | API & Database | `div` |
| `pro-api-postgres-card` | PostgreSQL Query Tile | API & Database | `div` |
| `pro-api-mysql-card` | MySQL Query Tile | API & Database | `div` |
| `pro-api-mongo-card` | MongoDB Document Tile | API & Database | `div` |
| `pro-api-sqlite-card` | SQLite Local Query Tile | API & Database | `div` |
| `pro-api-php-status` | PHP Endpoint Response Card | API & Database | `div` |
| `pro-api-laravel-card` | Laravel API Feed Card | API & Database | `div` |
| `pro-api-rails-card` | Ruby on Rails Resource Card | API & Database | `div` |
| `pro-api-graphql-card` | GraphQL Data Card | API & Database | `div` |
| `pro-api-offline-sync` | Offline Outbox Queue Bar | API & Database | `div` |
| `pro-shop-product-mini` | Product Card with Fallback Image | Commerce | `div` |
| `pro-shop-price-tier-std` | Standard Plan Price Card | Commerce | `div` |
| `pro-shop-price-tier-pro` | Team Plan Price Card | Commerce | `div` |
| `pro-shop-price-tier-ent` | Enterprise Contract Card | Commerce | `div` |
| `pro-shop-cart-drawer-row` | Cart Line Item Row | Commerce | `div` |
| `pro-shop-cart-summary` | Subtotal Tax Shipping Card | Commerce | `div` |
| `pro-shop-shipping-meter` | Free Shipping Progress Box | Commerce | `div` |
| `pro-shop-wishlist-btn` | Save to Wishlist Button | Commerce | `div` |
| `pro-shop-stock-status` | Inventory Status Chip | Commerce | `div` |
| `pro-shop-loyalty-card` | Loyalty Points Summary | Commerce | `div` |
| `pro-shop-gift-card-box` | Gift Note Input Box | Commerce | `div` |
| `pro-shop-donation-tier` | Sponsor Contribution Pill | Commerce | `div` |
| `pro-shop-invoice-box` | Order Receipt Summary | Commerce | `div` |
| `pro-shop-order-track-form` | Order Tracking Form | Commerce | `div` |
| `pro-shop-refund-form` | Refund Request Form | Commerce | `div` |
| `pro-shop-tip-selector` | Optional Tip Preset Strip | Commerce | `div` |
| `pro-sec-signin-card` | Clean Email Sign-In Card | Auth & Security | `div` |
| `pro-sec-signup-card` | Account Registration Card | Auth & Security | `div` |
| `pro-sec-reset-pw-card` | Password Recovery Card | Auth & Security | `div` |
| `pro-sec-passkey-btn` | Sign in with Passkey Button | Auth & Security | `div` |
| `pro-sec-sso-btn` | SSO Provider Button | Auth & Security | `div` |
| `pro-sec-consent-bar` | Privacy Consent Banner | Auth & Security | `div` |
| `pro-sec-session-pill` | Session Timeout Notice | Auth & Security | `div` |
| `pro-sec-age-gate-card` | Age Verification Box | Auth & Security | `div` |
| `pro-sec-member-passcode` | Member Passcode Row | Auth & Security | `div` |
| `pro-sec-rbac-admin-bar` | Role-Gated Admin Toolbar | Auth & Security | `div` |
| `pro-sec-masked-email` | Masked Account Email Row | Auth & Security | `div` |
| `pro-sec-pw-meter-bar` | Password Strength Meter | Auth & Security | `div` |
| `pro-sec-csp-status-tile` | CSP & HTTPS Compliance Tile | Auth & Security | `div` |
| `pro-sec-signout-btn` | Sign Out & Clear Session Btn | Auth & Security | `div` |
| `pro-sec-geo-lock-notice` | Regional Access Fallback Box | Auth & Security | `div` |
| `pro-sec-wallet-gate-notice` | Wallet Required Gate Box | Auth & Security | `div` |
| `pro-soc-comment-box` | Discussion Comment Card | Social & Content | `div` |
| `pro-soc-author-bio` | Author Profile Card | Social & Content | `div` |
| `pro-soc-post-composer` | Plain Text Post Composer | Social & Content | `div` |
| `pro-soc-upvote-btn` | Upvote / Bookmark Pill | Social & Content | `div` |
| `pro-soc-share-row` | Copy Share URL Strip | Social & Content | `div` |
| `pro-soc-testimonial-row` | Verified Review Tile | Social & Content | `div` |
| `pro-soc-event-card` | Scheduled Event Card | Social & Content | `div` |
| `pro-soc-poll-box` | Simple Visitor Poll Box | Social & Content | `div` |
| `pro-soc-newsletter-card` | Editorial Digest Card | Social & Content | `div` |
| `pro-soc-follow-badge` | Creator Follow Pill | Social & Content | `div` |
| `pro-soc-toc-item` | Article Section Anchor Link | Social & Content | `div` |
| `pro-soc-tag-cluster` | Topic Tag List | Social & Content | `div` |
| `pro-plat-chat-header` | Messenger Thread Header | Platforms & Apps | `div` |
| `pro-plat-chat-incoming` | Incoming Chat Message Bubble | Platforms & Apps | `div` |
| `pro-plat-chat-typing` | Typing Indicator Pill | Platforms & Apps | `div` |
| `pro-plat-mail-toolbar` | Inbox Filter & Compose Bar | Platforms & Apps | `div` |
| `pro-plat-mail-compose-box` | Email Compose Form | Platforms & Apps | `div` |
| `pro-plat-search-result-item` | Search Result Snippet Card | Platforms & Apps | `div` |
| `pro-plat-search-recent` | Recent Searches Pill Strip | Platforms & Apps | `div` |
| `pro-plat-store-filter` | Store City / ZIP Search | Platforms & Apps | `div` |
| `pro-plat-store-hours-badge` | Open / Closed Hours Pill | Platforms & Apps | `div` |
| `pro-plat-book-controls` | Reader Font Size & Progress Bar | Platforms & Apps | `div` |
| `pro-plat-book-composer` | Chapter Draft Textarea Card | Platforms & Apps | `div` |
| `pro-plat-whois-result` | Domain TLD Suggestions List | Platforms & Apps | `div` |
| `pro-plat-ssl-cert-card` | TLS Certificate Status Row | Platforms & Apps | `div` |
| `pro-plat-vpn-node-card` | Region Tunnel Health Tile | Platforms & Apps | `div` |
| `pro-ai-prompt-template` | Saved Prompt Preset Chip | AI & LLM | `div` |
| `pro-ai-token-counter` | Prompt Token Budget Pill | AI & LLM | `div` |
| `pro-ai-user-bubble` | AI Conversation User Bubble | AI & LLM | `div` |
| `pro-ai-assistant-bubble` | AI Conversation Reply Bubble | AI & LLM | `div` |
| `pro-ai-clear-chat-btn` | Clear Chat Memory Button | AI & LLM | `div` |
| `pro-ai-translate-select` | Target Translation Language | AI & LLM | `div` |
| `pro-ai-intent-pill` | Detected Intent Badge | AI & LLM | `div` |
| `pro-ai-json-output` | Extracted JSON Preview Box | AI & LLM | `div` |
| `pro-ai-consent-toggle` | Visitor AI Consent Notice | AI & LLM | `div` |
| `pro-ai-byok-key-notice` | BYOK Key Setup Box | AI & LLM | `div` |
| `pro-ai-fallback-banner` | AI Offline Fallback Card | AI & LLM | `div` |
| `pro-ai-model-picker` | Model Preset Dropdown | AI & LLM | `div` |
| `pro-bld-grid-toggle` | Builder Column Switcher | Builder Kit | `div` |
| `pro-bld-layer-row` | User Builder Layer Item | Builder Kit | `div` |
| `pro-bld-color-row` | Color Token Swatch Bar | Builder Kit | `div` |
| `pro-bld-undo-redo` | Undo / Redo Action Pair | Builder Kit | `div` |
| `pro-bld-publish-btn` | Publish Draft CTA Button | Builder Kit | `div` |
| `pro-bld-preview-btn` | Live Preview Button | Builder Kit | `div` |
| `pro-bld-page-tab` | Page Switcher Strip | Builder Kit | `div` |
| `pro-bld-viewport-bar` | Desktop / Mobile Preview Strip | Builder Kit | `div` |
| `pro-bld-json-export` | Export Blueprint JSON Btn | Builder Kit | `div` |
| `pro-bld-empty-slot` | Empty Widget Slot Placeholder | Builder Kit | `div` |
| `pro-bld-seo-preview` | Search Snippet Preview Box | Builder Kit | `div` |
| `pro-bld-domain-badge` | Connected Domain Status Pill | Builder Kit | `div` |
| `pro-med-safe-banner` | Resilient Image w/ Fallback | Media | `div` |
| `pro-med-avatar-safe` | Avatar Image w/ Fallback | Media | `div` |
| `pro-med-gallery-pair` | Two-Image Comparison Pair | Media | `div` |
| `pro-med-video-controls` | Custom Video Seek & Speed Bar | Media | `div` |
| `pro-med-caption-frame` | Captioned Figure Container | Media | `div` |
| `pro-med-logo-grid` | Partner Vector Logo Row | Media | `div` |
| `pro-med-svg-card` | Vector Graphic Badge Box | Media | `div` |
| `pro-med-podcast-row` | Audio Episode Player Card | Media | `div` |
| `pro-med-pdf-resource` | Downloadable Document Row | Media | `div` |
| `pro-med-lightbox-thumb` | Thumbnail Trigger Tile | Media | `div` |
| `pro-nav-crumb-bar` | Structured Breadcrumb Trail | Navigation | `div` |
| `pro-nav-prev-next` | Docs Prev / Next Footer Links | Navigation | `div` |
| `pro-nav-skip-link` | Accessibility Skip to Content | Navigation | `div` |
| `pro-nav-anchor-pill` | Section Jump Anchor Pill | Navigation | `div` |
| `pro-nav-external-safe` | Safe External Link (noopener) | Navigation | `div` |
| `pro-nav-side-toc` | On-This-Page Link List | Navigation | `div` |
| `pro-nav-mobile-drawer` | Mobile Menu Drawer Panel | Navigation | `div` |
| `pro-nav-lang-links` | Locale Route Links | Navigation | `div` |
| `pro-nav-status-link` | Footer System Status Link | Navigation | `div` |
| `pro-nav-top-banner` | Dismissible Top Notice Strip | Navigation | `div` |
| `pro-code-curl-box` | Copyable CLI Command Block | Code | `div` |
| `pro-code-json-config` | Wrangler Config Snippet | Code | `div` |
| `pro-code-env-sample` | .env.example Safe Template | Code | `div` |
| `pro-code-nginx-conf` | Nginx Reverse Proxy Block | Code | `div` |
| `pro-code-caddy-conf` | Caddy HTTPS Config Block | Code | `div` |
| `pro-code-sql-schema` | D1 / SQLite Schema Block | Code | `div` |
| `pro-code-webhook-payload` | Webhook JSON Example Block | Code | `div` |
| `pro-code-csp-policy` | Cloudflare _headers Snippet | Code | `div` |
| `ent-lay-sidebar-pane` | Fixed Left Workspace Pane | Layout | `div` |
| `ent-lay-split-inspector` | Two-Column Detail Split | Layout | `div` |
| `ent-lay-four-col-bar` | Four-Metric Grid Row | Layout | `div` |
| `ent-lay-command-bar` | Sticky Action Toolbar | Layout | `div` |
| `ent-lay-drawer-shell` | Slide-Over Detail Drawer | Layout | `div` |
| `ent-lay-empty-state` | No Records Empty Box | Layout | `div` |
| `ent-lay-subnav-rail` | Vertical Settings Nav Box | Layout | `div` |
| `ent-lay-status-banner` | Inline Maintenance Notice | Layout | `div` |
| `ent-lay-kv-table` | Metadata Summary Card | Layout | `div` |
| `ent-lay-tab-surface` | Tabbed Content Frame | Layout | `div` |
| `ent-lay-accordion-stack` | Accordion Group Frame | Layout | `div` |
| `ent-lay-scroll-feed` | Bounded Scrollable Feed | Layout | `div` |
| `ent-lay-action-footer` | Sticky Dialog Footer Row | Layout | `div` |
| `ent-lay-inset-warning` | Danger Zone Frame | Layout | `div` |
| `ent-typ-page-title` | Enterprise Page Title H1 | Typography | `div` |
| `ent-typ-section-title` | Section Subheading H2 | Typography | `div` |
| `ent-typ-mono-id` | Monospace Record ID Label | Typography | `div` |
| `ent-typ-kpi-delta` | Positive Trend Label | Typography | `div` |
| `ent-typ-sla-note` | Uptime Compliance Line | Typography | `div` |
| `ent-typ-legal-clause` | Plain Policy Summary Text | Typography | `div` |
| `ent-typ-changelog-tag` | Release Version Pill | Typography | `div` |
| `ent-typ-doc-callout` | Technical Reference Note | Typography | `div` |
| `ent-typ-stat-caption` | Tabular Metric Caption | Typography | `div` |
| `ent-typ-kbd-hint` | Keyboard Shortcut Pill | Typography | `div` |
| `ent-typ-empty-hint` | Muted Secondary Hint | Typography | `div` |
| `ent-typ-timestamp` | ISO Timestamp Badge | Typography | `div` |
| `ent-frm-vat-input` | EU VAT Number Field | Forms & Input | `div` |
| `ent-frm-tz-select` | IANA Timezone Selector | Forms & Input | `div` |
| `ent-frm-slug-input` | URL Slug Input Field | Forms & Input | `div` |
| `ent-frm-webhook-url` | Webhook Endpoint Input | Forms & Input | `div` |
| `ent-frm-seat-count` | Workspace Seat Number Input | Forms & Input | `div` |
| `ent-frm-date-slot` | Appointment Date Input | Forms & Input | `div` |
| `ent-frm-role-select` | Member Role Selector | Forms & Input | `div` |
| `ent-frm-sla-select` | Ticket Priority Selector | Forms & Input | `div` |
| `ent-frm-invite-row` | Team Member Invite Form | Forms & Input | `div` |
| `ent-frm-coupon-row` | Billing Promo Code Form | Forms & Input | `div` |
| `ent-frm-waitlist-row` | Capacity Waitlist Form | Forms & Input | `div` |
| `ent-frm-ticket-note` | Support Note Composer | Forms & Input | `div` |
| `ent-frm-ip-cidr` | IP Allowlist CIDR Input | Forms & Input | `div` |
| `ent-frm-locale-select` | Site Locale Selector | Forms & Input | `div` |
| `ent-frm-order-lookup` | Order Reference Search | Forms & Input | `div` |
| `ent-frm-support-triage` | Incident Triage Form Row | Forms & Input | `div` |
| `ent-int-export-csv` | Export CSV Action Button | Interactive | `div` |
| `ent-int-download-ics` | Add to Calendar (.ics) Btn | Interactive | `div` |
| `ent-int-print-pdf` | Print / Save PDF Button | Interactive | `div` |
| `ent-int-share-native` | Share Page Native Button | Interactive | `div` |
| `ent-int-escalate-btn` | Escalate Ticket Button | Interactive | `div` |
| `ent-int-approve-btn` | Approve Workflow Button | Interactive | `div` |
| `ent-int-billing-toggle` | Monthly / Annual Toggle | Interactive | `div` |
| `ent-int-rtl-switch` | LTR / RTL Direction Btn | Interactive | `div` |
| `ent-int-fullscreen-btn` | Fullscreen Stage Button | Interactive | `div` |
| `ent-int-wakelock-btn` | Screen Wake Lock Toggle | Interactive | `div` |
| `ent-int-gdpr-btn` | Download My Data JSON Btn | Interactive | `div` |
| `ent-int-replay-dlq` | Replay Offline Queue Btn | Interactive | `div` |
| `ent-int-ping-health` | Run Health Check Button | Interactive | `div` |
| `ent-int-copy-bundle` | Copy Diagnostics Button | Interactive | `div` |
| `ent-dat-lead-score` | CRM Lead Score Tile | Data & Charts | `div` |
| `ent-dat-sla-uptime` | Rolling Uptime Percentage | Data & Charts | `div` |
| `ent-dat-weighted-arr` | Weighted Pipeline Forecast | Data & Charts | `div` |
| `ent-dat-queue-depth` | Open Tickets Queue Count | Data & Charts | `div` |
| `ent-dat-csat-score` | Customer Satisfaction Avg | Data & Charts | `div` |
| `ent-dat-quota-bar` | Metered Usage Progress Bar | Data & Charts | `div` |
| `ent-dat-funnel-rows` | Conversion Funnel Breakdown | Data & Charts | `div` |
| `ent-dat-crm-table` | Active Deals Pipeline Table | Data & Charts | `div` |
| `ent-dat-ticket-table` | Support SLA Queue Table | Data & Charts | `div` |
| `ent-dat-booking-table` | Upcoming Bookings Table | Data & Charts | `div` |
| `ent-dat-invoice-table` | Billing History Table | Data & Charts | `div` |
| `ent-dat-service-table` | Service Latency Table | Data & Charts | `div` |
| `ent-dat-cms-table` | CMS Collection Entries Table | Data & Charts | `div` |
| `ent-dat-audit-table` | Admin Action Audit Table | Data & Charts | `div` |
| `ent-dat-utm-card` | UTM Attribution Summary | Data & Charts | `div` |
| `ent-dat-vitals-card` | Browser Nav Timing Readout | Data & Charts | `div` |
| `ent-dat-quota-card` | Storage Estimate Readout | Data & Charts | `div` |
| `ent-dat-ab-split-tile` | Experiment Assignment Tile | Data & Charts | `div` |
| `ent-api-cms-grid` | CMS JSON Collection Feed | API & Database | `div` |
| `ent-api-crm-sync` | CRM Deals Sync Card | API & Database | `div` |
| `ent-api-slots-feed` | Calendar Slots Live Card | API & Database | `div` |
| `ent-api-billing-usage` | Metered Usage Live Tile | API & Database | `div` |
| `ent-api-flags-panel` | Remote Feature Flags Card | API & Database | `div` |
| `ent-api-health-probe` | Service Health Live Card | API & Database | `div` |
| `ent-api-webhook-outbox` | Webhook Outbox Queue Card | API & Database | `div` |
| `ent-api-supa-profiles` | Supabase Profiles Card | API & Database | `div` |
| `ent-api-d1-invoices` | Cloudflare D1 Invoices Box | API & Database | `div` |
| `ent-api-kv-notices` | Cloudflare KV Banner Feed | API & Database | `div` |
| `ent-api-r2-artifacts` | Cloudflare R2 Exports Card | API & Database | `div` |
| `ent-api-pg-metrics` | PostgreSQL Summary Tile | API & Database | `div` |
| `ent-api-mysql-orders` | MySQL Orders Live Feed | API & Database | `div` |
| `ent-api-mongo-logs` | MongoDB Activity Tile | API & Database | `div` |
| `ent-api-php-leads` | PHP Leads Handler Tile | API & Database | `div` |
| `ent-api-laravel-jobs` | Laravel Queue Status Card | API & Database | `div` |
| `ent-api-rails-audit` | Rails Audit Events Feed | API & Database | `div` |
| `ent-api-fastapi-eval` | FastAPI Worker Task Tile | API & Database | `div` |
| `ent-shp-seat-proration` | Seat Proration Summary Box | Commerce | `div` |
| `ent-shp-vat-field-box` | B2B Tax & VAT Exemption Box | Commerce | `div` |
| `ent-shp-annual-card` | Annual Discount Tier Card | Commerce | `div` |
| `ent-shp-enterprise-sla` | Enterprise SLA Quote Card | Commerce | `div` |
| `ent-shp-overage-notice` | Usage Overage Rate Card | Commerce | `div` |
| `ent-shp-trial-badge` | Free Trial Days Left Pill | Commerce | `div` |
| `ent-shp-dunning-bar` | Past-Due Payment Alert Bar | Commerce | `div` |
| `ent-shp-credit-balance` | Account Credit Balance Tile | Commerce | `div` |
| `ent-shp-portal-cta` | Manage Billing Portal Btn | Commerce | `div` |
| `ent-shp-invoice-receipt` | Printable Invoice Block | Commerce | `div` |
| `ent-shp-bundle-sku` | Hardware + Cloud Bundle Card | Commerce | `div` |
| `ent-shp-seat-stepper` | Team Seats Counter Row | Commerce | `div` |
| `ent-shp-currency-pill` | Multi-Currency Price Tag | Commerce | `div` |
| `ent-shp-sla-addon` | Priority Support Add-On | Commerce | `div` |
| `ent-shp-refund-window` | 30-Day Refund Guarantee Note | Commerce | `div` |
| `ent-shp-upsell-banner` | Quota Upgrade Prompt Box | Commerce | `div` |
| `ent-shp-checkout-trust` | Encrypted Checkout Note | Commerce | `div` |
| `ent-shp-renewal-chip` | Next Renewal Date Chip | Commerce | `div` |
| `ent-sec-sso-saml-card` | Enterprise SAML SSO Card | Auth & Security | `div` |
| `ent-sec-mfa-enroll` | TOTP Authenticator Enroll Box | Auth & Security | `div` |
| `ent-sec-recovery-codes` | Backup Recovery Codes Box | Auth & Security | `div` |
| `ent-sec-api-key-row` | Scoped API Key Display Row | Auth & Security | `div` |
| `ent-sec-session-row` | Active Device Session Card | Auth & Security | `div` |
| `ent-sec-cookie-matrix` | Granular Privacy Matrix | Auth & Security | `div` |
| `ent-sec-gdpr-box` | GDPR Self-Export Card | Auth & Security | `div` |
| `ent-sec-rbac-role-chip` | RBAC Role Assignment Pill | Auth & Security | `div` |
| `ent-sec-audit-badge` | Audit Trail Active Pill | Auth & Security | `div` |
| `ent-sec-csp-report-card` | Strict CSP Policy Card | Auth & Security | `div` |
| `ent-sec-turnstile-box` | Turnstile Bot Check Slot | Auth & Security | `div` |
| `ent-sec-passkey-list` | Registered Passkeys List | Auth & Security | `div` |
| `ent-sec-ip-policy-box` | IP Allowlist Guard Notice | Auth & Security | `div` |
| `ent-sec-rate-limit-pill` | API Rate-Limit Status Pill | Auth & Security | `div` |
| `ent-sec-revoke-all-btn` | Revoke All Sessions Button | Auth & Security | `div` |
| `ent-sec-incident-box` | Security Advisory Notice | Auth & Security | `div` |
| `ent-soc-case-study` | Customer Case Study Card | Social & Content | `div` |
| `ent-soc-toc-widget` | Article Table of Contents | Social & Content | `div` |
| `ent-soc-reading-pill` | Estimated Reading Time Chip | Social & Content | `div` |
| `ent-soc-cms-article` | Headless CMS Entry Card | Social & Content | `div` |
| `ent-soc-release-entry` | Changelog Release Entry | Social & Content | `div` |
| `ent-soc-speaker-tile` | Conference Speaker Tile | Social & Content | `div` |
| `ent-soc-webinar-card` | Live Workshop Card | Social & Content | `div` |
| `ent-soc-press-quote` | Editorial Review Excerpt | Social & Content | `div` |
| `ent-soc-doc-feedback` | Was This Helpful Prompt | Social & Content | `div` |
| `ent-soc-thread-reply` | Nested Comment Reply Row | Social & Content | `div` |
| `ent-soc-tag-filter` | Editorial Tag Filter Row | Social & Content | `div` |
| `ent-soc-author-strip` | Byline & Verified Date Row | Social & Content | `div` |
| `ent-soc-archive-month` | Monthly Archive Link Tile | Social & Content | `div` |
| `ent-soc-cta-digest` | Quarterly Engineering Digest | Social & Content | `div` |
| `ent-plt-cal-day-slot` | Bookable 30-Min Time Slot | Platforms & Apps | `div` |
| `ent-plt-cal-summary` | Booking Confirmation Card | Platforms & Apps | `div` |
| `ent-plt-crm-deal-card` | Kanban Deal Stage Card | Platforms & Apps | `div` |
| `ent-plt-sla-ticket-card` | Priority Ticket Card | Platforms & Apps | `div` |
| `ent-plt-status-region` | Edge Region Uptime Row | Platforms & Apps | `div` |
| `ent-plt-pwa-offline` | Offline Mode Status Pill | Platforms & Apps | `div` |
| `ent-plt-collab-pill` | Live Tab Sync Status Pill | Platforms & Apps | `div` |
| `ent-plt-wf-node-card` | Workflow Step Status Tile | Platforms & Apps | `div` |
| `ent-plt-dlq-counter` | Offline Retry Queue Pill | Platforms & Apps | `div` |
| `ent-plt-dns-txt-row` | DNS TXT Verification Card | Platforms & Apps | `div` |
| `ent-plt-mail-dkim` | Email SPF / DKIM Check Row | Platforms & Apps | `div` |
| `ent-plt-store-pickup` | Pickup Window Selector | Platforms & Apps | `div` |
| `ent-plt-reader-chapter` | Book Chapter Nav Footer | Platforms & Apps | `div` |
| `ent-plt-search-facet` | Search Filter Sidebar Card | Platforms & Apps | `div` |
| `ent-plt-inbox-thread` | Support Thread Preview Row | Platforms & Apps | `div` |
| `ent-plt-incident-row` | Status Incident Timeline Row | Platforms & Apps | `div` |
| `ent-ai-guardrail-pill` | PII Redaction Active Pill | AI & LLM | `div` |
| `ent-ai-eval-score` | Prompt Eval Accuracy Card | AI & LLM | `div` |
| `ent-ai-model-picker` | BYOK Model Endpoint Select | AI & LLM | `div` |
| `ent-ai-citation-card` | Grounded Source Citation Box | AI & LLM | `div` |
| `ent-ai-stream-holder` | Streaming Output Stage | AI & LLM | `div` |
| `ent-ai-cost-budget` | Daily Session Token Budget | AI & LLM | `div` |
| `ent-ai-system-preset` | System Prompt Preset Box | AI & LLM | `div` |
| `ent-ai-rag-chunk` | Indexed Document Snippet | AI & LLM | `div` |
| `ent-ai-feedback-row` | Model Output Rating Strip | AI & LLM | `div` |
| `ent-ai-retry-banner` | Rate Limit Cooldown Notice | AI & LLM | `div` |
| `ent-ai-export-chat` | Export Transcript Markdown | AI & LLM | `div` |
| `ent-ai-optout-toggle` | Local-Only No-Send Notice | AI & LLM | `div` |
| `ent-kit-token-swatch` | Design Token Color Chip | Builder Kit | `div` |
| `ent-kit-cmp-slot` | Synced Component Container | Builder Kit | `div` |
| `ent-kit-seo-preview` | Search Snippet Preview Box | Builder Kit | `div` |
| `ent-kit-sitemap-list` | Published Routes List Box | Builder Kit | `div` |
| `ent-kit-grid-preset` | 12-Column Architectural Row | Builder Kit | `div` |
| `ent-kit-snapshot-card` | Version Checkpoint Note | Builder Kit | `div` |
| `ent-kit-readiness-tile` | WCAG & SEO Audit Badge | Builder Kit | `div` |
| `ent-kit-cms-schema` | CMS Fields Mapping Row | Builder Kit | `div` |
| `ent-kit-layer-callout` | Canvas Structure Guide Box | Builder Kit | `div` |
| `ent-kit-redirect-row` | Static 301 Redirect Summary | Builder Kit | `div` |
| `ent-med-diagram-frame` | Architecture Diagram Card | Media | `div` |
| `ent-med-showcase-shot` | Product Frame with Fallback | Media | `div` |
| `ent-med-aspect-16x9` | 16:9 Responsive Media Box | Media | `div` |
| `ent-med-avatar-row` | Team Member Portrait Card | Media | `div` |
| `ent-med-gallery-duo` | Side-by-Side Visual Pair | Media | `div` |
| `ent-med-video-poster` | Deferred Video Poster Tile | Media | `div` |
| `ent-med-audio-brief` | Audio Briefing Note Card | Media | `div` |
| `ent-med-brand-mark` | Borderless SVG Brand Tile | Media | `div` |
| `ent-med-press-kit-row` | Press Asset Download Row | Media | `div` |
| `ent-med-dimension-tag` | Image Resolution Meta Pill | Media | `div` |
| `ent-nav-mega-col` | Multi-Link Nav Column | Navigation | `div` |
| `ent-nav-crumb-schema` | Breadcrumb Schema Row | Navigation | `div` |
| `ent-nav-pager-bar` | Numbered Table Pagination | Navigation | `div` |
| `ent-nav-env-switcher` | Environment Route Switch | Navigation | `div` |
| `ent-nav-sticky-toc` | Right-Rail Docs TOC Box | Navigation | `div` |
| `ent-nav-back-top` | Back to Top Anchor Link | Navigation | `div` |
| `ent-nav-skip-main` | WCAG Skip Navigation Link | Navigation | `div` |
| `ent-nav-status-page` | External System Status Link | Navigation | `div` |
| `ent-nav-quick-links` | Footer Utility Link Strip | Navigation | `div` |
| `ent-nav-locale-bar` | Language Selector Strip | Navigation | `div` |
| `ent-nav-version-link` | Versioned Docs Link Pill | Navigation | `div` |
| `ent-nav-anchor-index` | Section Index Pill Row | Navigation | `div` |
| `ent-cod-robots-txt` | robots.txt Policy Snippet | Code | `div` |
| `ent-cod-redirects` | Cloudflare _redirects Block | Code | `div` |
| `ent-cod-json-ld` | Schema.org JSON-LD Sample | Code | `div` |
| `ent-cod-tokens-css` | Design Tokens CSS Block | Code | `div` |
| `ent-cod-cms-json` | Static CMS JSON Payload | Code | `div` |
| `ent-cod-wrangler-d1` | Wrangler D1 & R2 Config | Code | `div` |
| `ent-cod-csp-strict` | Strict CSP _headers Block | Code | `div` |
| `ent-cod-webhook-hmac` | Webhook Signature Header | Code | `div` |
| `ent-cod-postgres-idx` | Postgres Composite Index SQL | Code | `div` |
| `ent-cod-docker-multi` | Minimal Nginx Dockerfile | Code | `div` |
| `u-mot-r-fade-up` | Scroll Fade-Up Reveal | Motion & Scroll | `div` |
| `u-mot-r-fade-down` | Scroll Fade-Down Reveal | Motion & Scroll | `div` |
| `u-mot-r-slide-left` | Scroll Slide-Left Item | Motion & Scroll | `div` |
| `u-mot-r-slide-right` | Scroll Slide-Right Item | Motion & Scroll | `div` |
| `u-mot-r-zoom-in` | Scroll Scale Reveal | Motion & Scroll | `div` |
| `u-mot-r-stagger-tile` | Staggered Grid Tile | Motion & Scroll | `div` |
| `u-mot-r-parallax-frame` | Parallax Media Container | Motion & Scroll | `div` |
| `u-mot-r-sticky-card` | Sticky Pinned Narrative Card | Motion & Scroll | `div` |
| `u-mot-r-tilt-surface` | 3D Pointer Tilt Card | Motion & Scroll | `div` |
| `u-mot-r-hover-border-glow` | Hairline Rim Lift Card | Motion & Scroll | `div` |
| `u-mot-r-clip-curtain` | Horizontal Curtain Reveal | Motion & Scroll | `div` |
| `u-mot-r-dock-floating` | Floating Bottom Action Dock | Motion & Scroll | `div` |
| `u-mot-r-accordion-spring` | Collapsible Smooth Drawer | Motion & Scroll | `div` |
| `u-mot-r-modal-scale-box` | Scale-In Overlay Box | Motion & Scroll | `div` |
| `u-mot-r-skeleton-card` | Loading Shimmer Card | Motion & Scroll | `div` |
| `u-mot-r-tooltip-popover` | Hover Reference Popover | Motion & Scroll | `div` |
| `u-mot-r-hero-kinetic` | Kinetic Display Wrapper | Motion & Scroll | `div` |
| `u-mot-r-split-pane-reveal` | Split Column Entrance | Motion & Scroll | `div` |
| `u-mot-r-carousel-slide` | Scroll-Snap Gallery Slide | Motion & Scroll | `div` |
| `u-mot-r-view-transition-card` | Page Transition Link Card | Motion & Scroll | `div` |
| `u-mot-c-cnt-uptime` | Animated Uptime Counter | Motion & Scroll | `div` |
| `u-mot-c-cnt-latency` | Animated Edge Latency | Motion & Scroll | `div` |
| `u-mot-c-cnt-users` | Animated Member Counter | Motion & Scroll | `div` |
| `u-mot-c-cnt-orders` | Animated Orders Counter | Motion & Scroll | `div` |
| `u-mot-c-cnt-domains` | Registered Domains Ticker | Motion & Scroll | `div` |
| `u-mot-c-cnt-chapters` | Published Chapters Count | Motion & Scroll | `div` |
| `u-mot-c-cnt-threads` | Resolved Forum Threads | Motion & Scroll | `div` |
| `u-mot-c-cnt-coins` | Distributed Reward Coins | Motion & Scroll | `div` |
| `u-mot-c-cnt-commits` | Deployments This Week | Motion & Scroll | `div` |
| `u-mot-c-cnt-score` | Accessibility Audit Score | Motion & Scroll | `div` |
| `u-mot-c-cnt-conversion` | Checkout Completion Rate | Motion & Scroll | `div` |
| `u-mot-c-cnt-retention` | Cohort 90-Day Retention | Motion & Scroll | `div` |
| `u-mot-c-cnt-queries` | Queries Per Second | Motion & Scroll | `div` |
| `u-mot-c-cnt-storage` | Asset Bundle Size | Motion & Scroll | `div` |
| `u-mot-c-cnt-sla` | Incident Resolution Mean | Motion & Scroll | `div` |
| `u-mot-p-prog-scroll` | Top Scroll Reading Gauge | Motion & Scroll | `div` |
| `u-mot-p-prog-checkout` | Checkout Step Progress | Motion & Scroll | `div` |
| `u-mot-p-prog-course` | Course Completion Meter | Motion & Scroll | `div` |
| `u-mot-p-prog-chapter` | Book Chapter Progress | Motion & Scroll | `div` |
| `u-mot-p-prog-quota` | Storage Quota Utilization | Motion & Scroll | `div` |
| `u-mot-p-prog-goal` | Fundraising Goal Track | Motion & Scroll | `div` |
| `u-mot-p-prog-upload` | Media Upload Meter | Motion & Scroll | `div` |
| `u-mot-p-prog-sla` | SLA Budget Remaining | Motion & Scroll | `div` |
| `u-mot-p-prog-onboarding` | Workspace Setup Progress | Motion & Scroll | `div` |
| `u-mot-p-prog-streak` | Weekly Writing Target | Motion & Scroll | `div` |
| `u-mot-p-prog-sync` | Offline Outbox Sync Bar | Motion & Scroll | `div` |
| `u-mot-p-prog-ssl` | TLS Renewal Window Bar | Motion & Scroll | `div` |
| `u-mot-m-marq-stack` | Tech Architecture Marquee | Motion & Scroll | `div` |
| `u-mot-m-marq-metrics` | Live Telemetry Ticker | Motion & Scroll | `div` |
| `u-mot-m-marq-topics` | Editorial Topics Strip | Motion & Scroll | `div` |
| `u-mot-m-marq-currencies` | FX Currencies Strip | Motion & Scroll | `div` |
| `u-mot-m-marq-tlds` | Registrar TLD Rates Strip | Motion & Scroll | `div` |
| `u-mot-m-marq-releases` | Release Changelog Marquee | Motion & Scroll | `div` |
| `u-mot-m-marq-security` | Compliance Standards Track | Motion & Scroll | `div` |
| `u-mot-m-marq-integrations` | Connector Protocols Track | Motion & Scroll | `div` |
| `u-mot-cmp-cmp-before-after` | Before/After Visual Slider | Motion & Scroll | `div` |
| `u-mot-cmp-cmp-scroll-speed` | Parallax Speed Scrubber | Motion & Scroll | `div` |
| `u-mot-cmp-cmp-blur-intensity` | Glass Blur Intensity Range | Motion & Scroll | `div` |
| `u-mot-cmp-cmp-font-scale` | Typography Measure Slider | Motion & Scroll | `div` |
| `u-mot-cmp-cmp-radius-scale` | Corner Radius Scale Range | Motion & Scroll | `div` |
| `u-crm-d-deal-inbound` | Inbound Enterprise Deal | CRM & Pipelines | `div` |
| `u-crm-d-deal-qualified` | Qualified Opportunity Card | CRM & Pipelines | `div` |
| `u-crm-d-deal-proposal` | Proposal Review Deal Card | CRM & Pipelines | `div` |
| `u-crm-d-deal-negotiation` | Contract Redline Deal Card | CRM & Pipelines | `div` |
| `u-crm-d-deal-closed-won` | Closed Won Deal Card | CRM & Pipelines | `div` |
| `u-crm-d-deal-renewal` | Annual Renewal Card | CRM & Pipelines | `div` |
| `u-crm-d-lead-hot` | High-Intent Lead Card | CRM & Pipelines | `div` |
| `u-crm-d-lead-trial` | Active Trial Account Card | CRM & Pipelines | `div` |
| `u-crm-d-lead-partner` | Partner Referral Lead | CRM & Pipelines | `div` |
| `u-crm-d-ticket-p1` | Priority P1 Support Card | CRM & Pipelines | `div` |
| `u-crm-d-ticket-billing` | Billing Adjustment Ticket | CRM & Pipelines | `div` |
| `u-crm-d-ticket-feature` | Customer Feature Request | CRM & Pipelines | `div` |
| `u-crm-d-acct-vip` | Strategic Account Card | CRM & Pipelines | `div` |
| `u-crm-d-acct-risk` | At-Risk Renewal Card | CRM & Pipelines | `div` |
| `u-crm-d-contact-dm` | Decision Maker Contact Card | CRM & Pipelines | `div` |
| `u-crm-d-contact-finance` | Procurement Contact Card | CRM & Pipelines | `div` |
| `u-crm-d-seq-step1` | Outreach Sequence Step 1 | CRM & Pipelines | `div` |
| `u-crm-d-seq-step2` | Outreach Sequence Step 2 | CRM & Pipelines | `div` |
| `u-crm-d-quote-draft` | Custom Quote Draft #Q-108 | CRM & Pipelines | `div` |
| `u-crm-d-contract-signed` | Executed MSA Record | CRM & Pipelines | `div` |
| `u-crm-k-kpi-mrr` | Monthly Recurring Revenue | CRM & Pipelines | `div` |
| `u-crm-k-kpi-pipeline` | Open Weighted Pipeline | CRM & Pipelines | `div` |
| `u-crm-k-kpi-winrate` | Opportunity Win Rate | CRM & Pipelines | `div` |
| `u-crm-k-kpi-acv` | Average Contract Value | CRM & Pipelines | `div` |
| `u-crm-k-kpi-ndr` | Net Dollar Retention | CRM & Pipelines | `div` |
| `u-crm-k-kpi-cycle` | Median Sales Cycle | CRM & Pipelines | `div` |
| `u-crm-k-kpi-csat` | Support CSAT Rating | CRM & Pipelines | `div` |
| `u-crm-k-kpi-frt` | First Response Time | CRM & Pipelines | `div` |
| `u-crm-k-kpi-churn` | Monthly Logo Churn | CRM & Pipelines | `div` |
| `u-crm-k-kpi-cac` | Blended Payback Window | CRM & Pipelines | `div` |
| `u-crm-k-kpi-leads` | Qualified Leads (30d) | CRM & Pipelines | `div` |
| `u-crm-k-kpi-quota` | Team Quota Attainment | CRM & Pipelines | `div` |
| `u-crm-k-kpi-nps` | Account NPS Score | CRM & Pipelines | `div` |
| `u-crm-k-kpi-meetings` | Booked Discovery Calls | CRM & Pipelines | `div` |
| `u-crm-k-kpi-upsells` | Expansion Upgrades | CRM & Pipelines | `div` |
| `u-crm-a-act-call` | Logged Discovery Call | CRM & Pipelines | `div` |
| `u-crm-a-act-email` | Sent Custom Pricing Quote | CRM & Pipelines | `div` |
| `u-crm-a-act-meeting` | Technical Architecture Review | CRM & Pipelines | `div` |
| `u-crm-a-act-note` | Pinned Account Context Note | CRM & Pipelines | `div` |
| `u-crm-a-act-stage` | Stage Moved to Proposal | CRM & Pipelines | `div` |
| `u-crm-a-act-task` | Follow-Up Task Due | CRM & Pipelines | `div` |
| `u-crm-a-act-support` | Escalation Resolved | CRM & Pipelines | `div` |
| `u-crm-a-act-invoice` | Invoice Paid via Wire | CRM & Pipelines | `div` |
| `u-crm-a-act-seat` | Added 12 Team Seats | CRM & Pipelines | `div` |
| `u-crm-a-act-renewal` | Renewal Reminder Dispatched | CRM & Pipelines | `div` |
| `u-crm-a-act-health` | Account Health Recalculated | CRM & Pipelines | `div` |
| `u-crm-a-act-demo` | Recorded Product Walkthrough | CRM & Pipelines | `div` |
| `u-crm-a-act-tag` | Tagged Priority Vertical | CRM & Pipelines | `div` |
| `u-crm-a-act-webhook` | Synced CRM Lead via Webhook | CRM & Pipelines | `div` |
| `u-crm-a-act-export` | Exported Q3 Pipeline Report | CRM & Pipelines | `div` |
| `u-crm-f-form-lead-capture` | Lead Intake Quick Row | CRM & Pipelines | `div` |
| `u-crm-f-form-note-add` | Timeline Note Quick Add | CRM & Pipelines | `div` |
| `u-crm-f-form-deal-search` | Pipeline Filter Search | CRM & Pipelines | `div` |
| `u-crm-f-form-ticket-create` | Support Ticket Quick Row | CRM & Pipelines | `div` |
| `u-crm-f-form-sequence-enroll` | Add Contact to Sequence | CRM & Pipelines | `div` |
| `u-crm-f-form-csat-comment` | Post-Support Feedback Box | CRM & Pipelines | `div` |
| `u-crm-f-form-crm-tag` | Quick Tag Assignment Input | CRM & Pipelines | `div` |
| `u-crm-f-form-meeting-link` | Book Consultation Slot | CRM & Pipelines | `div` |
| `u-crm-f-form-quote-calc` | Custom Seat Quote Input | CRM & Pipelines | `div` |
| `u-crm-f-form-import-csv` | CSV Paste Import Field | CRM & Pipelines | `div` |
| `u-crm-f-form-owner-assign` | Owner Routing Override | CRM & Pipelines | `div` |
| `u-crm-f-form-territory-zip` | Territory Lookup Field | CRM & Pipelines | `div` |
| `u-crm-f-form-contract-signer` | Contract Signer Input | CRM & Pipelines | `div` |
| `u-crm-f-form-escalation-note` | P1 Escalation Reason Field | CRM & Pipelines | `div` |
| `u-crm-f-form-renewal-opt` | Renewal Preference Note | CRM & Pipelines | `div` |
| `u-dns-r-rec-a` | DNS A Record (Apex IPv4) | Domains & DNS | `div` |
| `u-dns-r-rec-aaaa` | DNS AAAA Record (IPv6) | Domains & DNS | `div` |
| `u-dns-r-rec-cname` | DNS CNAME Subdomain Row | Domains & DNS | `div` |
| `u-dns-r-rec-mx1` | DNS MX Primary Mail Exchange | Domains & DNS | `div` |
| `u-dns-r-rec-mx2` | DNS MX Backup Mail Exchange | Domains & DNS | `div` |
| `u-dns-r-rec-txt-spf` | DNS TXT SPF Policy Row | Domains & DNS | `div` |
| `u-dns-r-rec-txt-dmarc` | DNS TXT DMARC Rule Row | Domains & DNS | `div` |
| `u-dns-r-rec-txt-dkim` | DNS TXT DKIM Selector Row | Domains & DNS | `div` |
| `u-dns-r-rec-srv` | DNS SRV Service Locator | Domains & DNS | `div` |
| `u-dns-r-rec-caa` | DNS CAA Cert Authority Row | Domains & DNS | `div` |
| `u-dns-r-rec-ns1` | Authoritative NS1 Row | Domains & DNS | `div` |
| `u-dns-r-rec-ns2` | Authoritative NS2 Row | Domains & DNS | `div` |
| `u-dns-r-rec-wildcard` | Wildcard *.Subdomain Row | Domains & DNS | `div` |
| `u-dns-r-rec-verify` | Domain Ownership TXT Row | Domains & DNS | `div` |
| `u-dns-r-rec-ptr` | Reverse PTR Pointer Row | Domains & DNS | `div` |
| `u-dns-r-rec-redirect` | HTTP 301 Forward Rule Row | Domains & DNS | `div` |
| `u-dns-r-rec-api-sub` | API Subdomain Origin Row | Domains & DNS | `div` |
| `u-dns-r-rec-cdn-sub` | Assets CDN Subdomain Row | Domains & DNS | `div` |
| `u-dns-r-rec-stage-sub` | Staging Preview Subdomain | Domains & DNS | `div` |
| `u-dns-r-rec-mail-sub` | Custom Webmail Subdomain | Domains & DNS | `div` |
| `u-dns-s-lookup-single` | Domain Name Availability Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-bulk` | Bulk Domain Check Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-transfer` | Domain Transfer Auth Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-whois` | WHOIS / RDAP Lookup Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-dns-prop` | Global Propagation Probe Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-ssl` | TLS Certificate Inspector Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-spf` | Email Auth (SPF/DMARC) Bar | Domains & DNS | `div` |
| `u-dns-s-lookup-subdomain` | Create Subdomain Input Row | Domains & DNS | `div` |
| `u-dns-s-lookup-nameserver` | Update Nameservers Form Row | Domains & DNS | `div` |
| `u-dns-s-lookup-purge` | Purge Edge Cache URL Bar | Domains & DNS | `div` |
| `u-dns-b-ssl-tls13` | TLS 1.3 Certificate | Domains & DNS | `div` |
| `u-dns-b-ssl-hsts` | HSTS Preload Header | Domains & DNS | `div` |
| `u-dns-b-ssl-dnssec` | DNSSEC Signing (DS) | Domains & DNS | `div` |
| `u-dns-b-ssl-lock` | Registrar Transfer Lock | Domains & DNS | `div` |
| `u-dns-b-ssl-whois` | WHOIS Contact Privacy | Domains & DNS | `div` |
| `u-dns-b-ssl-autorenew` | Domain Auto-Renewal | Domains & DNS | `div` |
| `u-dns-b-ssl-flatten` | Apex CNAME Flattening | Domains & DNS | `div` |
| `u-dns-b-ssl-wildcard` | Wildcard Edge Cert (*.host) | Domains & DNS | `div` |
| `u-dns-b-ssl-dmarc` | DMARC Quarantine Policy | Domains & DNS | `div` |
| `u-dns-b-ssl-anycast` | Anycast Edge Routing | Domains & DNS | `div` |
| `u-dns-b-ssl-http3` | HTTP/3 & QUIC Transport | Domains & DNS | `div` |
| `u-dns-b-ssl-caa` | CAA Issuer Restriction | Domains & DNS | `div` |
| `u-dns-b-ssl-ipv6` | Dual-Stack IPv6 Ready | Domains & DNS | `div` |
| `u-dns-b-ssl-failover` | Origin Failover Health | Domains & DNS | `div` |
| `u-dns-b-ssl-zone-ok` | Zone Syntax Validation | Domains & DNS | `div` |
| `u-fin-fx-fx-usd-eur` | USD to EUR Converter Box | Finance & Currency | `div` |
| `u-fin-fx-fx-usd-gbp` | USD to GBP Converter Box | Finance & Currency | `div` |
| `u-fin-fx-fx-usd-jpy` | USD to JPY Converter Box | Finance & Currency | `div` |
| `u-fin-fx-fx-usd-php` | USD to PHP Converter Box | Finance & Currency | `div` |
| `u-fin-fx-fx-eur-usd` | EUR to USD Settlement Box | Finance & Currency | `div` |
| `u-fin-fx-fx-tax-vat` | EU VAT Estimator Row | Finance & Currency | `div` |
| `u-fin-fx-fx-tax-sales` | US State Sales Tax Row | Finance & Currency | `div` |
| `u-fin-fx-fx-margin` | Gross Margin Readout Box | Finance & Currency | `div` |
| `u-fin-fx-fx-proration` | Seat Upgrade Proration Row | Finance & Currency | `div` |
| `u-fin-fx-fx-split` | Creator Payout Split Row | Finance & Currency | `div` |
| `u-fin-fx-fx-escrow` | Milestone Escrow Balance | Finance & Currency | `div` |
| `u-fin-fx-fx-installment` | 4x Zero-Interest Split Row | Finance & Currency | `div` |
| `u-fin-fx-fx-compound` | Treasury Yield Projection | Finance & Currency | `div` |
| `u-fin-fx-fx-fee` | Settlement Processing Fee | Finance & Currency | `div` |
| `u-fin-fx-fx-refund` | Proportional Refund Credit | Finance & Currency | `div` |
| `u-fin-coin-coin-wallet` | Site Coin Balance | Finance & Currency | `div` |
| `u-fin-coin-coin-reward` | Loyalty Points Chip | Finance & Currency | `div` |
| `u-fin-coin-coin-voucher` | Store Credit Balance | Finance & Currency | `div` |
| `u-fin-coin-coin-gold` | Gold Tier Cashback | Finance & Currency | `div` |
| `u-fin-coin-coin-reading` | Reader Appreciation Tokens | Finance & Currency | `div` |
| `u-fin-coin-coin-escrow` | Escrow Release Chip | Finance & Currency | `div` |
| `u-fin-coin-coin-referral` | Referral Bonus Credit | Finance & Currency | `div` |
| `u-fin-coin-coin-gift` | Gift Balance Remaining | Finance & Currency | `div` |
| `u-fin-coin-coin-streak` | Daily Check-In Bonus | Finance & Currency | `div` |
| `u-fin-coin-coin-payout` | Pending Creator Payout | Finance & Currency | `div` |
| `u-fin-coin-coin-tax-id` | Verified Tax ID Badge | Finance & Currency | `div` |
| `u-fin-coin-coin-currency` | Display Currency Badge | Finance & Currency | `div` |
| `u-fin-coin-coin-annual` | Annual Savings Tag | Finance & Currency | `div` |
| `u-fin-coin-coin-free-ship` | Free Shipping Threshold | Finance & Currency | `div` |
| `u-fin-coin-coin-verified` | Hosted PCI-Safe Checkout | Finance & Currency | `div` |
| `u-fin-shop-sku-chair` | Architectural Task Chair | Finance & Currency | `div` |
| `u-fin-shop-sku-desk` | Solid Ash Studio Desk | Finance & Currency | `div` |
| `u-fin-shop-sku-lamp` | Anodized Aluminum Desk Lamp | Finance & Currency | `div` |
| `u-fin-shop-sku-pack` | Minimalist UI Kit License | Finance & Currency | `div` |
| `u-fin-shop-sku-keycap` | Monochrome Keycap Set | Finance & Currency | `div` |
| `u-fin-shop-sku-audio` | Reference Studio Monitors | Finance & Currency | `div` |
| `u-fin-shop-sku-plan-pro` | Team Pro Subscription (10 Seats) | Finance & Currency | `div` |
| `u-fin-shop-sku-domain-com` | .com Domain Registration (1 Yr) | Finance & Currency | `div` |
| `u-fin-shop-sku-domain-dev` | .dev Domain Registration (1 Yr) | Finance & Currency | `div` |
| `u-fin-shop-sku-ebook` | Local-First Systems Handbook | Finance & Currency | `div` |
| `u-fin-shop-sku-coin-pack` | 500 Creator Support Coins | Finance & Currency | `div` |
| `u-fin-shop-sku-workshop` | Full-Stack Security Workshop | Finance & Currency | `div` |
| `u-fin-shop-sku-gift-50` | Digital Gift Voucher ($50) | Finance & Currency | `div` |
| `u-fin-shop-sku-ship-express` | Express Courier Upgrade | Finance & Currency | `div` |
| `u-fin-shop-sku-care-plus` | Extended 3-Year Hardware Care | Finance & Currency | `div` |
| `u-fin-inv-inv-license` | Annual Platform Seat License (x12) | Finance & Currency | `div` |
| `u-fin-inv-inv-domain` | Domain Registration & DNSSEC (.dev) | Finance & Currency | `div` |
| `u-fin-inv-inv-storage` | Asset Object Storage (250 GB) | Finance & Currency | `div` |
| `u-fin-inv-inv-support` | Priority SLA Support Add-On | Finance & Currency | `div` |
| `u-fin-inv-inv-tax` | Estimated VAT / Regional Tax | Finance & Currency | `div` |
| `u-fin-inv-inv-discount` | Annual Commitment Credit (-15%) | Finance & Currency | `div` |
| `u-fin-inv-inv-shipping` | Insured Courier Delivery | Finance & Currency | `div` |
| `u-fin-inv-inv-subtotal` | Order Subtotal Before Tax | Finance & Currency | `div` |
| `u-fin-inv-inv-grand` | Invoice Total Due | Finance & Currency | `div` |
| `u-fin-inv-inv-paid` | Payment Settled (Hosted Checkout) | Finance & Currency | `div` |
| `u-mat-g-mat-pricing` | Pricing Tier Feature Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-compat` | Browser & Runtime Support Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-sla` | Service Availability SLA Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-api-endpoints` | REST Endpoint Reference Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-shipping` | Regional Shipping Rate Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-tld-pricing` | Domain TLD Renewal Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-fx-rates` | Cross-Currency FX Rate Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-compliance` | Security Controls Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-shortcuts` | Keyboard Shortcuts Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-breakpoints` | Responsive Viewport Breakpoints Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-db-adapters` | Database Adapter Feature Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-webhook-log` | Webhook Delivery Status Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-inventory` | Warehouse Stock SKU Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-quota` | Plan Resource Limits Matrix | Matrices & Grids | `div` |
| `u-mat-g-mat-schedule` | On-Call Rotation Matrix | Matrices & Grids | `div` |
| `u-mat-r-rbac-pages` | Pages & Layout Editing Permission | Matrices & Grids | `div` |
| `u-mat-r-rbac-logic` | Visual Logic Publishing Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-billing` | Billing & Invoice Admin Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-domains` | DNS & Domain Management Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-secrets` | API Keys & Secrets Rotation Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-cms` | CMS Collection Write Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-audit` | Security Audit Log Read Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-ai` | AI Assistant Action Permissions | Matrices & Grids | `div` |
| `u-mat-r-rbac-export` | Encrypted Archive Export Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-members` | Team Member Invite & Role Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-crm-deals` | CRM Pipeline Edit Permission | Matrices & Grids | `div` |
| `u-mat-r-rbac-support` | Customer Ticket Escalation Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-commerce` | Catalog & Inventory Write Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-chrome` | UI Chrome & Palette Lock Scope | Matrices & Grids | `div` |
| `u-mat-r-rbac-deploy` | Production Publish Gate Scope | Matrices & Grids | `div` |
| `u-mat-h-heat-jan` | January Retention Cohort Row | Matrices & Grids | `div` |
| `u-mat-h-heat-feb` | February Retention Cohort Row | Matrices & Grids | `div` |
| `u-mat-h-heat-mar` | March Retention Cohort Row | Matrices & Grids | `div` |
| `u-mat-h-heat-traffic` | Hourly Traffic Intensity Row | Matrices & Grids | `div` |
| `u-mat-h-heat-latency` | Regional Edge Latency Row | Matrices & Grids | `div` |
| `u-mat-h-heat-errors` | HTTP Status Error Heatmap | Matrices & Grids | `div` |
| `u-mat-h-heat-reading` | Story Completion Funnel Row | Matrices & Grids | `div` |
| `u-mat-h-heat-chapters` | Chapter Drop-Off Heatmap | Matrices & Grids | `div` |
| `u-mat-h-heat-sla-q1` | Q1 Uptime Heatmap Row | Matrices & Grids | `div` |
| `u-mat-h-heat-sales` | Pipeline Velocity Quartiles | Matrices & Grids | `div` |
| `u-sec-btn-passkey` | Sign in with Hardware Passkey | Auth & Security | `div` |
| `u-sec-btn-magic-link` | Email Me a One-Time Sign-In Link | Auth & Security | `div` |
| `u-sec-btn-sso-saml` | Continue with Enterprise SAML SSO | Auth & Security | `div` |
| `u-sec-btn-sso-oidc` | Continue with OpenID Connect | Auth & Security | `div` |
| `u-sec-btn-totp-verify` | Verify 6-Digit Authenticator Code | Auth & Security | `div` |
| `u-sec-btn-revoke-sessions` | Sign Out All Other Devices | Auth & Security | `div` |
| `u-sec-btn-rotate-key` | Generate Scoped Read/Write Key | Auth & Security | `div` |
| `u-sec-btn-export-gdpr` | Download My Account Data (.json) | Auth & Security | `div` |
| `u-sec-btn-unlock-passcode` | Open Protected Page Content | Auth & Security | `div` |
| `u-sec-btn-consent-accept` | Save Privacy Preferences | Auth & Security | `div` |
| `u-sec-row-key-prod` | Production Read/Write Token | Auth & Security | `div` |
| `u-sec-row-key-ci` | CI/CD Deployment Token | Auth & Security | `div` |
| `u-sec-row-key-wh` | Webhook Signing Secret (HMAC) | Auth & Security | `div` |
| `u-sec-row-epp-code` | Domain EPP Transfer Authorization | Auth & Security | `div` |
| `u-sec-row-totp-secret` | Authenticator Manual Setup Key | Auth & Security | `div` |
| `u-sec-row-recovery-1` | Backup Recovery Code #1 | Auth & Security | `div` |
| `u-sec-row-ip-cidr` | Allowed Office CIDR Range | Auth & Security | `div` |
| `u-sec-row-csp-nonce` | CSP Strict Script Policy Digest | Auth & Security | `div` |
| `u-sec-row-tls-fp` | SHA-256 Certificate Pin Fingerprint | Auth & Security | `div` |
| `u-sec-row-session-id` | Current Device Session Fingerprints | Auth & Security | `div` |
| `u-sec-chip-scope-read` | Scope: read:collections | Auth & Security | `div` |
| `u-sec-chip-scope-write` | Scope: write:stories | Auth & Security | `div` |
| `u-sec-chip-scope-admin` | Role: Workspace Owner | Auth & Security | `div` |
| `u-sec-chip-scope-csrf` | CSRF Double-Submit Guard | Auth & Security | `div` |
| `u-sec-chip-scope-ratelimit` | Rate Limit: 60 req/min | Auth & Security | `div` |
| `u-sec-chip-scope-hsts` | HSTS max-age=31536000 | Auth & Security | `div` |
| `u-sec-chip-scope-samesite` | Cookie: HttpOnly; SameSite=Strict | Auth & Security | `div` |
| `u-sec-chip-scope-xframe` | X-Frame-Options: DENY | Auth & Security | `div` |
| `u-sec-chip-scope-turnstile` | Bot Challenge Verification | Auth & Security | `div` |
| `u-sec-chip-scope-aes` | AES-256-GCM Encrypted Archive | Auth & Security | `div` |
| `u-media-p-pod-ep1` | Podcast Ep. 12: Local-First Sync | Media | `div` |
| `u-media-p-pod-ep2` | Podcast Ep. 13: Readable Typography | Media | `div` |
| `u-media-p-audio-narration` | Narrated Story Audio Bar | Media | `div` |
| `u-media-p-chapter-audio` | Serialized Chapter Audiobook Strip | Media | `div` |
| `u-media-p-lesson-video` | Course Walkthrough Video Row | Media | `div` |
| `u-media-p-demo-clip` | Product Feature Clip Controls | Media | `div` |
| `u-media-p-voice-note` | Forum Thread Voice Note | Media | `div` |
| `u-media-p-ambient-focus` | Writing Room Ambient Loop | Media | `div` |
| `u-media-p-webinar-replay` | Quarterly Architecture Replay | Media | `div` |
| `u-media-p-changelog-clip` | Release Highlight Preview | Media | `div` |
| `u-code-b-nginx-vhost` | Nginx Multi-Domain Server Block | Code | `div` |
| `u-code-b-caddy-file` | Caddy Automatic TLS Config | Code | `div` |
| `u-code-b-headers-csp` | Security _headers Policy File | Code | `div` |
| `u-code-b-sqlite-schema` | SQLite Collection Schema SQL | Code | `div` |
| `u-code-b-postgres-rls` | Postgres Row-Level Security SQL | Code | `div` |
| `u-code-b-edge-worker` | Edge Worker JSON Handler | Code | `div` |
| `u-code-b-dockerfile` | Static Site Containerfile | Code | `div` |
| `u-code-b-github-ci` | Static Build Workflow YAML | Code | `div` |
| `u-code-b-robots-txt` | Search Crawler robots.txt Block | Code | `div` |
| `u-code-b-custom-sb-css` | Custom Scrollbar CSS Snippet | Code | `div` |
| `u-code-b-scroll-obs-js` | Scroll Reveal Observer JS Snippet | Code | `div` |
| `u-code-b-palette-vars` | Palette CSS Variables Snippet | Code | `div` |
| `u-code-b-jsonld-article` | Article JSON-LD Schema Snippet | Code | `div` |
| `u-code-b-sitemap-xml` | XML Sitemap Entry Block | Code | `div` |
| `u-code-b-api-curl` | API Endpoint Request Example | Code | `div` |
| `u-api-w-stories-feed` | Stories Collection Endpoint | API & Database | `div` |
| `u-api-w-forum-feed` | Forum Threads Endpoint | API & Database | `div` |
| `u-api-w-books-feed` | Serialized Books Endpoint | API & Database | `div` |
| `u-api-w-crm-deals` | CRM Deals API Connector | API & Database | `div` |
| `u-api-w-dns-zones` | DNS Zone API Connector | API & Database | `div` |
| `u-api-w-fx-rates` | Live FX Rates API Widget | API & Database | `div` |
| `u-api-w-wallet-bal` | Wallet & Coins API Card | API & Database | `div` |
| `u-api-w-cart-sync` | Persisted Cart API Widget | API & Database | `div` |
| `u-api-w-inventory-check` | Live Stock Availability API | API & Database | `div` |
| `u-api-w-health-status` | Service Health Monitor API | API & Database | `div` |
| `u-api-w-audit-stream` | Audit Log Feed Widget | API & Database | `div` |
| `u-api-w-search-index` | Instant Search Endpoint | API & Database | `div` |
| `u-api-w-webhook-status` | Webhook Delivery API Card | API & Database | `div` |
| `u-api-w-metrics-usage` | Usage & Quota API Card | API & Database | `div` |
| `u-api-w-course-prog` | Learner Progress API Card | API & Database | `div` |
| `u-pub-e-essay-lead` | Featured Long-Form Essay Card | Social & Content | `div` |
| `u-pub-e-essay-digest` | Weekly Digest Issue Card | Social & Content | `div` |
| `u-pub-e-essay-pullquote` | Editorial Callout Blockquote | Social & Content | `div` |
| `u-pub-e-forum-pin` | Pinned Community Announcement | Social & Content | `div` |
| `u-pub-e-forum-solved` | Solved Q&A Thread Card | Social & Content | `div` |
| `u-pub-e-book-shelf-card` | Serialized Book Shelf Card | Social & Content | `div` |
| `u-pub-e-chapter-preview` | Chapter Excerpt Card | Social & Content | `div` |
| `u-pub-e-author-bio-box` | Author Profile Summary Card | Social & Content | `div` |
| `u-pub-e-pub-masthead` | Publication Directory Card | Social & Content | `div` |
| `u-pub-e-reading-note` | Saved Reading Highlight Card | Social & Content | `div` |
| `u-pub-e-lesson-card` | Course Module Lesson Card | Social & Content | `div` |
| `u-pub-e-faq-item-box` | Support FAQ Answer Card | Social & Content | `div` |
| `u-pub-e-changelog-note` | Product Release Summary Card | Social & Content | `div` |
| `u-pub-e-case-study` | Customer Architecture Case Card | Social & Content | `div` |
| `u-pub-e-minimal-callout` | Architectural Info Callout | Social & Content | `div` |
| `u-lay-m-bento-2col` | 2-Column Asymmetric Content Pair | Layout | `div` |
| `u-lay-m-bento-3col` | 3-Column Minimal Feature Row | Layout | `div` |
| `u-lay-m-split-sidebar` | Fixed 260px Sidebar Shell | Layout | `div` |
| `u-lay-m-prose-680` | Centered 680px Prose Column | Layout | `div` |
| `u-lay-m-sticky-split` | Sticky Narrative + Scroll Column | Layout | `div` |
| `u-lay-m-header-spacer` | Hairline Horizontal Rule Divider | Layout | `div` |
| `u-lay-m-stack-tight` | Compact Vertical Stack (8px gap) | Layout | `div` |
| `u-lay-m-stack-loose` | Editorial Section Stack (32px gap) | Layout | `div` |
| `u-lay-m-grid-responsive` | Auto-Fit Card Grid (min 260px) | Layout | `div` |
| `u-lay-m-centered-dialog` | Custom Modal Container Shell | Layout | `div` |
| `u-x-nav-crumb-trail` | Breadcrumb Navigation Trail | Navigation | `div` |
| `u-x-nav-toc-sticky` | Sticky Table of Contents Box | Navigation | `div` |
| `u-x-nav-pager-prev-next` | Article Prev/Next Footer Pager | Navigation | `div` |
| `u-x-nav-tab-underline` | Minimal Underline Tab Strip | Navigation | `div` |
| `u-x-nav-pill-filter-row` | Horizontal Category Filter Bar | Navigation | `div` |
| `u-x-nav-lang-switcher` | Locale Language Switcher Menu | Navigation | `div` |
| `u-x-nav-version-badge-nav` | Docs Version Selector | Navigation | `div` |
| `u-x-nav-mega-menu-col` | Structured Mega-Menu Column | Navigation | `div` |
| `u-x-nav-mobile-drawer-list` | Mobile Navigation Stack | Navigation | `div` |
| `u-x-nav-skip-to-main` | Accessible Skip-to-Main Link | Navigation | `div` |
| `u-x-nav-back-to-top-btn` | Floating Back-to-Top Action | Navigation | `div` |
| `u-x-nav-workspace-switcher` | Multi-Workspace Menu Row | Navigation | `div` |
| `u-x-frm-newsletter-inline` | Single-Line Newsletter Bar | Forms & Input | `div` |
| `u-x-frm-search-cmd` | Search Input with "/" Hint | Forms & Input | `div` |
| `u-x-frm-otp-code` | 6-Digit MFA Verification Row | Forms & Input | `div` |
| `u-x-frm-coupon-bar` | Promo & Voucher Apply Row | Forms & Input | `div` |
| `u-x-frm-date-range` | Analytics Date Range Input | Forms & Input | `div` |
| `u-x-frm-url-shortener` | Custom Redirect Shortlink Bar | Forms & Input | `div` |
| `u-x-frm-passcode-unlock` | Gated Page Passcode Form | Forms & Input | `div` |
| `u-x-frm-waitlist-signup` | Early Access Waitlist Input | Forms & Input | `div` |
| `u-x-frm-feedback-nps` | Quick NPS Score Comment Box | Forms & Input | `div` |
| `u-x-frm-book-comment` | Chapter Note Composer Row | Forms & Input | `div` |
| `u-x-frm-forum-reply-box` | Forum Inline Reply Row | Forms & Input | `div` |
| `u-x-frm-support-lookup` | Help Center Search Bar | Forms & Input | `div` |
| `u-x-frm-tag-create` | Tag / Topic Add Input | Forms & Input | `div` |
| `u-x-frm-webhook-test` | Webhook URL Ping Input | Forms & Input | `div` |
| `u-x-frm-custom-url-slug` | Custom Page Route Slug Row | Forms & Input | `div` |
| `u-x-plat-cal-slot-am` | Morning Booking Slot (09:30) | Platforms & Apps | `div` |
| `u-x-plat-cal-slot-pm` | Afternoon Booking Slot (14:00) | Platforms & Apps | `div` |
| `u-x-plat-cal-booked` | Confirmed Calendar Booking Card | Platforms & Apps | `div` |
| `u-x-plat-lms-module-1` | Course Module 1: Visual Layout | Platforms & Apps | `div` |
| `u-x-plat-lms-quiz-q` | Interactive Lesson Check Card | Platforms & Apps | `div` |
| `u-x-plat-lms-cert` | Completion Certificate Badge | Platforms & Apps | `div` |
| `u-x-plat-job-eng` | Systems Engineer Role Card | Platforms & Apps | `div` |
| `u-x-plat-job-design` | Product Designer Role Card | Platforms & Apps | `div` |
| `u-x-plat-status-api` | API Gateway Operational Row | Platforms & Apps | `div` |
| `u-x-plat-status-db` | Primary Database Operational Row | Platforms & Apps | `div` |
| `u-x-plat-status-edge` | Global CDN Nodes Operational | Platforms & Apps | `div` |
| `u-x-plat-event-keynote` | Live Workshop Session Card | Platforms & Apps | `div` |
| `u-x-plat-dir-partner` | Agency Partner Listing Card | Platforms & Apps | `div` |
| `u-x-plat-chat-inbox-row` | Support Thread Summary Row | Platforms & Apps | `div` |
| `u-x-plat-mail-draft-row` | Scheduled Newsletter Draft | Platforms & Apps | `div` |
| `u-x-ai-byok-chat` | BYOK Assistant Chat Pane | AI & LLM | `div` |
| `u-x-ai-doc-summarize` | Article Summary Card (BYOK) | AI & LLM | `div` |
| `u-x-ai-semantic-search` | Vector Documentation Search | AI & LLM | `div` |
| `u-x-ai-intent-router` | Support Intent Classifier Card | AI & LLM | `div` |
| `u-x-ai-prompt-preset` | Saved Prompt Template Pill | AI & LLM | `div` |
| `u-x-ai-token-budget` | Session Token Cap Readout | AI & LLM | `div` |
| `u-x-ai-code-explain` | Code Snippet Explainer Card | AI & LLM | `div` |
| `u-x-ai-alt-gen` | Image Alt-Text Helper Card | AI & LLM | `div` |
| `u-x-ai-seo-meta-gen` | SEO Description Helper Card | AI & LLM | `div` |
| `u-x-ai-diff-review` | Security & Diff Review Box | AI & LLM | `div` |
| `u-x-bldr-pal-swatch` | Theme Palette Swatch Row | Builder Kit | `div` |
| `u-x-bldr-viewport-toggle` | Responsive Width Switcher | Builder Kit | `div` |
| `u-x-bldr-grid-overlay` | 12-Column Alignment Guide | Builder Kit | `div` |
| `u-x-bldr-spacing-token` | Spacing Scale Reference Card | Builder Kit | `div` |
| `u-x-bldr-type-scale` | Typography Hierarchy Preview | Builder Kit | `div` |
| `u-x-bldr-export-zip-btn` | Static Bundle Export Action | Builder Kit | `div` |
| `u-x-bldr-chrome-sb-demo` | Custom Scrollbar Preview Box | Builder Kit | `div` |
| `u-x-bldr-chrome-toast-demo` | Toast Notification Preview | Builder Kit | `div` |
| `u-x-bldr-chrome-dlg-demo` | Modal Overlay Trigger Card | Builder Kit | `div` |
| `u-x-bldr-diag-clean-pill` | Diagnostics Status Pill | Builder Kit | `div` |
| `u-v-crm-lead-source-attribution-pill` | Lead Source Attribution Pill | CRM & Pipelines | `div` |
| `u-v-crm-account-executive-scorecard` | Account Executive Scorecard | CRM & Pipelines | `div` |
| `u-v-crm-renewal-forecast-tile` | Renewal Forecast Tile | CRM & Pipelines | `div` |
| `u-v-crm-support-queue-priority-tag` | Support Queue Priority Tag | CRM & Pipelines | `div` |
| `u-v-crm-contract-term-badge` | Contract Term Badge | CRM & Pipelines | `div` |
| `u-v-crm-customer-onboarding-milestone` | Customer Onboarding Milestone | CRM & Pipelines | `div` |
| `u-v-crm-nps-detractor-follow-up-card` | NPS Detractor Follow-Up Card | CRM & Pipelines | `div` |
| `u-v-crm-demo-request-alert-row` | Demo Request Alert Row | CRM & Pipelines | `div` |
| `u-v-crm-opportunity-competitor-note` | Opportunity Competitor Note | CRM & Pipelines | `div` |
| `u-v-crm-account-seat-utilization-box` | Account Seat Utilization Box | CRM & Pipelines | `div` |
| `u-v-crm-churn-risk-alert-banner` | Churn Risk Alert Banner | CRM & Pipelines | `div` |
| `u-v-crm-quarter-end-close-tracker` | Quarter-End Close Tracker | CRM & Pipelines | `div` |
| `u-v-crm-partner-commission-row` | Partner Commission Row | CRM & Pipelines | `div` |
| `u-v-crm-territory-assignment-pill` | Territory Assignment Pill | CRM & Pipelines | `div` |
| `u-v-crm-inbound-call-disposition-card` | Inbound Call Disposition Card | CRM & Pipelines | `div` |
| `u-v-crm-email-bounce-recovery-note` | Email Bounce Recovery Note | CRM & Pipelines | `div` |
| `u-v-crm-lead-enrichment-status-chip` | Lead Enrichment Status Chip | CRM & Pipelines | `div` |
| `u-v-crm-approval-workflow-gate-card` | Approval Workflow Gate Card | CRM & Pipelines | `div` |
| `u-v-crm-sla-breach-escalation-pill` | SLA Breach Escalation Pill | CRM & Pipelines | `div` |
| `u-v-crm-customer-health-trend-box` | Customer Health Trend Box | CRM & Pipelines | `div` |
| `u-v-dns-primary-apex-route` | Primary Apex Route | Domains & DNS | `div` |
| `u-v-dns-cdn-edge-cname` | CDN Edge CNAME | Domains & DNS | `div` |
| `u-v-dns-mail-verification-txt` | Mail Verification TXT | Domains & DNS | `div` |
| `u-v-dns-bimicertificate-svg-row` | BIMICertificate SVG Row | Domains & DNS | `div` |
| `u-v-dns-dkim-key-selector-2` | DKIM Key Selector 2 | Domains & DNS | `div` |
| `u-v-dns-subdomain-blog-route` | Subdomain Blog Route | Domains & DNS | `div` |
| `u-v-dns-subdomain-forum-route` | Subdomain Forum Route | Domains & DNS | `div` |
| `u-v-dns-subdomain-storefront-route` | Subdomain Storefront Route | Domains & DNS | `div` |
| `u-v-dns-docs-portal-subdomain` | Docs Portal Subdomain | Domains & DNS | `div` |
| `u-v-dns-staging-sandbox-subdomain` | Staging Sandbox Subdomain | Domains & DNS | `div` |
| `u-v-dns-webhook-receiver-subdomain` | Webhook Receiver Subdomain | Domains & DNS | `div` |
| `u-v-dns-status-page-subdomain` | Status Page Subdomain | Domains & DNS | `div` |
| `u-v-dns-ipv6aaaa-ingress-row` | IPv6AAAA Ingress Row | Domains & DNS | `div` |
| `u-v-dns-caa-strict-policy-row` | CAA Strict Policy Row | Domains & DNS | `div` |
| `u-v-dns-registrar-transfer-lock-row` | Registrar Transfer Lock Row | Domains & DNS | `div` |
| `u-v-dns-zero-ttl-failover-entry` | Zero-TTL Failover Entry | Domains & DNS | `div` |
| `u-v-dns-geo-routed-eu-node-row` | Geo-Routed EU Node Row | Domains & DNS | `div` |
| `u-v-dns-geo-routed-apac-node-row` | Geo-Routed APAC Node Row | Domains & DNS | `div` |
| `u-v-dns-internal-service-srv-row` | Internal Service SRV Row | Domains & DNS | `div` |
| `u-v-dns-root-redirect-forwarding-row` | Root Redirect Forwarding Row | Domains & DNS | `div` |
| `u-v-fin-multi-currency-price-tag` | Multi-Currency Price Tag | Finance & Currency | `div` |
| `u-v-fin-usd-cad-settlement-preview` | USD/CAD Settlement Preview | Finance & Currency | `div` |
| `u-v-fin-usd-aud-settlement-preview` | USD/AUD Settlement Preview | Finance & Currency | `div` |
| `u-v-fin-eur-gbp-exchange-card` | EUR/GBP Exchange Card | Finance & Currency | `div` |
| `u-v-fin-coin-reward-earn-preview` | Coin Reward Earn Preview | Finance & Currency | `div` |
| `u-v-fin-escrow-release-countdown` | Escrow Release Countdown | Finance & Currency | `div` |
| `u-v-fin-tiered-volume-discount-box` | Tiered Volume Discount Box | Finance & Currency | `div` |
| `u-v-fin-marketplace-royalty-split` | Marketplace Royalty Split | Finance & Currency | `div` |
| `u-v-fin-annual-billing-savings-row` | Annual Billing Savings Row | Finance & Currency | `div` |
| `u-v-fin-invoice-due-date-summary` | Invoice Due Date Summary | Finance & Currency | `div` |
| `u-v-fin-tax-exempt-certificate-row` | Tax-Exempt Certificate Row | Finance & Currency | `div` |
| `u-v-fin-pre-order-deposit-card` | Pre-Order Deposit Card | Finance & Currency | `div` |
| `u-v-fin-loyalty-cashback-summary` | Loyalty Cashback Summary | Finance & Currency | `div` |
| `u-v-fin-shipping-cost-estimator-box` | Shipping Cost Estimator Box | Finance & Currency | `div` |
| `u-v-fin-gift-card-balance-preview` | Gift Card Balance Preview | Finance & Currency | `div` |
| `u-v-fin-seat-proration-credit-box` | Seat Proration Credit Box | Finance & Currency | `div` |
| `u-v-fin-subscription-pause-notice` | Subscription Pause Notice | Finance & Currency | `div` |
| `u-v-fin-credit-memo-line-summary` | Credit Memo Line Summary | Finance & Currency | `div` |
| `u-v-fin-payout-bank-routing-status` | Payout Bank Routing Status | Finance & Currency | `div` |
| `u-v-fin-audit-export-statement-row` | Audit Export Statement Row | Finance & Currency | `div` |
| `u-v-mot-reveal-headline-left` | Reveal Headline Left | Motion & Scroll | `div` |
| `u-v-mot-reveal-subcopy-delay-100` | Reveal Subcopy Delay-100 | Motion & Scroll | `div` |
| `u-v-mot-reveal-card-stagger-1` | Reveal Card Stagger-1 | Motion & Scroll | `div` |
| `u-v-mot-reveal-card-stagger-2` | Reveal Card Stagger-2 | Motion & Scroll | `div` |
| `u-v-mot-reveal-card-stagger-3` | Reveal Card Stagger-3 | Motion & Scroll | `div` |
| `u-v-mot-parallax-foreground-layer` | Parallax Foreground Layer | Motion & Scroll | `div` |
| `u-v-mot-parallax-background-grid` | Parallax Background Grid | Motion & Scroll | `div` |
| `u-v-mot-sticky-feature-caption` | Sticky Feature Caption | Motion & Scroll | `div` |
| `u-v-mot-scroll-linked-metric-box` | Scroll-Linked Metric Box | Motion & Scroll | `div` |
| `u-v-mot-viewport-counter-wrapper` | Viewport Counter Wrapper | Motion & Scroll | `div` |
| `u-v-mot-smooth-section-divider` | Smooth Section Divider | Motion & Scroll | `div` |
| `u-v-mot-kinetic-pull-quote-frame` | Kinetic Pull-Quote Frame | Motion & Scroll | `div` |
| `u-v-mot-drawer-slide-container` | Drawer Slide Container | Motion & Scroll | `div` |
| `u-v-mot-overlay-backdrop-fade` | Overlay Backdrop Fade | Motion & Scroll | `div` |
| `u-v-mot-floating-nav-pill-shell` | Floating Nav Pill Shell | Motion & Scroll | `div` |
| `u-v-mot-horizontal-snap-card` | Horizontal Snap Card | Motion & Scroll | `div` |
| `u-v-mot-reduced-motion-safe-card` | Reduced-Motion Safe Card | Motion & Scroll | `div` |
| `u-v-mot-interactive-step-highlight` | Interactive Step Highlight | Motion & Scroll | `div` |
| `u-v-mot-image-caption-lift-box` | Image Caption Lift Box | Motion & Scroll | `div` |
| `u-v-mot-footer-cta-reveal-box` | Footer CTA Reveal Box | Motion & Scroll | `div` |
| `u-v-mat-tier-limits-matrix` | Tier Limits Matrix | Matrices & Grids | `div` |
| `u-v-mat-security-controls-grid` | Security Controls Grid | Matrices & Grids | `div` |
| `u-v-mat-api-rate-quotas-matrix` | API Rate Quotas Matrix | Matrices & Grids | `div` |
| `u-v-mat-browser-support-matrix` | Browser Support Matrix | Matrices & Grids | `div` |
| `u-v-mat-shipping-zones-grid` | Shipping Zones Grid | Matrices & Grids | `div` |
| `u-v-mat-tld-pricing-grid` | TLD Pricing Grid | Matrices & Grids | `div` |
| `u-v-mat-compliance-standards-matrix` | Compliance Standards Matrix | Matrices & Grids | `div` |
| `u-v-mat-feature-diff-matrix` | Feature Diff Matrix | Matrices & Grids | `div` |
| `u-v-mat-cohort-activity-grid` | Cohort Activity Grid | Matrices & Grids | `div` |
| `u-v-mat-regional-latency-grid` | Regional Latency Grid | Matrices & Grids | `div` |
| `u-v-mat-team-shift-coverage-matrix` | Team Shift Coverage Matrix | Matrices & Grids | `div` |
| `u-v-mat-inventory-sku-stock-grid` | Inventory SKU Stock Grid | Matrices & Grids | `div` |
| `u-v-mat-course-syllabus-matrix` | Course Syllabus Matrix | Matrices & Grids | `div` |
| `u-v-mat-permission-roles-grid` | Permission Roles Grid | Matrices & Grids | `div` |
| `u-v-mat-webhook-events-matrix` | Webhook Events Matrix | Matrices & Grids | `div` |
| `u-v-mat-export-formats-matrix` | Export Formats Matrix | Matrices & Grids | `div` |
| `u-v-mat-payment-methods-matrix` | Payment Methods Matrix | Matrices & Grids | `div` |
| `u-v-mat-dns-record-types-matrix` | DNS Record Types Matrix | Matrices & Grids | `div` |
| `u-v-mat-error-codes-reference-grid` | Error Codes Reference Grid | Matrices & Grids | `div` |
| `u-v-mat-font-scale-tokens-grid` | Font Scale Tokens Grid | Matrices & Grids | `div` |
| `u-v-sec-scope-write-domains` | Scope: write:domains | Auth & Security | `div` |
| `u-v-sec-scope-read-invoices` | Scope: read:invoices | Auth & Security | `div` |
| `u-v-sec-scope-write-crm` | Scope: write:crm | Auth & Security | `div` |
| `u-v-sec-scope-read-analytics` | Scope: read:analytics | Auth & Security | `div` |
| `u-v-sec-scope-admin-roles` | Scope: admin:roles | Auth & Security | `div` |
| `u-v-sec-scope-publish-site` | Scope: publish:site | Auth & Security | `div` |
| `u-v-sec-policy-password-min-12` | Policy: Password Min 12 | Auth & Security | `div` |
| `u-v-sec-policy-mfa-enforced` | Policy: MFA Enforced | Auth & Security | `div` |
| `u-v-sec-policy-idle-timeout-30m` | Policy: Idle Timeout 30m | Auth & Security | `div` |
| `u-v-sec-policy-ip-allowlist-on` | Policy: IP Allowlist On | Auth & Security | `div` |
| `u-v-sec-policy-https-strict` | Policy: HTTPS Strict | Auth & Security | `div` |
| `u-v-sec-policy-csp-nonce` | Policy: CSP Nonce | Auth & Security | `div` |
| `u-v-sec-policy-referrer-strict` | Policy: Referrer Strict | Auth & Security | `div` |
| `u-v-sec-policy-zero-inline-js` | Policy: Zero Inline JS | Auth & Security | `div` |
| `u-v-sec-policy-cookie-minimal` | Policy: Cookie Minimal | Auth & Security | `div` |
| `u-v-sec-policy-audit-retention-1y` | Policy: Audit Retention 1y | Auth & Security | `div` |
| `u-v-sec-policy-bot-check-active` | Policy: Bot Check Active | Auth & Security | `div` |
| `u-v-sec-policy-brute-force-lock` | Policy: Brute-Force Lock | Auth & Security | `div` |
| `u-v-sec-policy-token-rotation-24h` | Policy: Token Rotation 24h | Auth & Security | `div` |
| `u-v-sec-policy-backup-encrypted` | Policy: Backup Encrypted | Auth & Security | `div` |
| `html-main` | Main Landmark (<main>) | Layout | `div` |
| `html-article` | Article (<article>) | Layout | `div` |
| `html-aside` | Aside (<aside>) | Layout | `div` |
| `html-li` | List Item (<li>) | Typography | `div` |
| `html-strong` | Strong Text (<strong>) | Typography | `div` |
| `html-em` | Emphasis (<em>) | Typography | `div` |
| `html-mark` | Highlight (<mark>) | Typography | `div` |
| `html-summary` | Disclosure Summary (<summary>) | Interactive | `div` |
| `html-option` | Select Option (<option>) | Forms & Input | `div` |
| `html-optgroup` | Option Group (<optgroup>) | Forms & Input | `div` |
| `html-legend` | Fieldset Legend (<legend>) | Forms & Input | `div` |
| `html-output` | Form Output (<output>) | Forms & Input | `div` |
| `html-datalist` | Input Datalist (<datalist>) | Forms & Input | `div` |
| `html-thead` | Table Head (<thead>) | Data & Charts | `div` |
| `html-tbody` | Table Body (<tbody>) | Data & Charts | `div` |
| `html-tfoot` | Table Foot (<tfoot>) | Data & Charts | `div` |
| `html-tr` | Table Row (<tr>) | Data & Charts | `div` |
| `html-th` | Table Header Cell (<th>) | Data & Charts | `div` |
| `html-td` | Table Data Cell (<td>) | Data & Charts | `div` |
| `html-caption` | Table Caption (<caption>) | Data & Charts | `div` |
| `html-figcaption` | Figure Caption (<figcaption>) | Media | `div` |
| `html-picture` | Picture Container (<picture>) | Media | `div` |
| `html-source` | Media Source (<source>) | Media | `div` |
| `html-canvas` | HTML5 Canvas (<canvas>) | Media | `div` |
| `html-dialog` | Native Dialog (<dialog>) | Interactive | `div` |

### Element Specifications & DOM Structures

#### `section` — Section

- **Category:** `Layout`
- **Icon Token:** `section`
- **Root Tag:** `<div>`

#### `container` — Container

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `card` — Card Box

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `grid-2` — 2-Col Grid

- **Category:** `Layout`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `grid-3` — 3-Col Grid

- **Category:** `Layout`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `grid-4` — 4-Col Grid

- **Category:** `Layout`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `flex-row` — Flex Row

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `flex-col` — Flex Stack

- **Category:** `Layout`
- **Icon Token:** `flex-col`
- **Root Tag:** `<div>`

#### `spacer` — Spacer

- **Category:** `Layout`
- **Icon Token:** `spacer`
- **Root Tag:** `<div>`

#### `divider` — Divider

- **Category:** `Layout`
- **Icon Token:** `divider`
- **Root Tag:** `<div>`

#### `heading` — Heading H1

- **Category:** `Typography`
- **Icon Token:** `heading`
- **Root Tag:** `<div>`

#### `subheading` — Heading H2

- **Category:** `Typography`
- **Icon Token:** `subheading`
- **Root Tag:** `<div>`

#### `h3` — Heading H3

- **Category:** `Typography`
- **Icon Token:** `h3`
- **Root Tag:** `<div>`

#### `paragraph` — Paragraph

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `quote` — Blockquote

- **Category:** `Typography`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `code-snippet` — Code Snippet

- **Category:** `Typography`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `link` — Link

- **Category:** `Typography`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `list` — Bullet List

- **Category:** `Typography`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ordered-list` — Numbered List

- **Category:** `Typography`
- **Icon Token:** `ordered-list`
- **Root Tag:** `<div>`

#### `badge` — Tag Label

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `button` — Primary Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `secondary-button` — Outline Button

- **Category:** `Interactive`
- **Icon Token:** `secondary-button`
- **Root Tag:** `<div>`

#### `form` — Form

- **Category:** `Interactive`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `input` — Text Input

- **Category:** `Interactive`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `textarea` — Textarea

- **Category:** `Interactive`
- **Icon Token:** `textarea`
- **Root Tag:** `<div>`

#### `select` — Dropdown Select

- **Category:** `Interactive`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `checkbox` — Checkbox

- **Category:** `Interactive`
- **Icon Token:** `checkbox`
- **Root Tag:** `<div>`

#### `radio-group` — Radio Group

- **Category:** `Interactive`
- **Icon Token:** `radio-group`
- **Root Tag:** `<div>`

#### `toggle-switch` — Toggle Switch

- **Category:** `Interactive`
- **Icon Token:** `toggle-switch`
- **Root Tag:** `<div>`

#### `accordion` — Accordion

- **Category:** `Interactive`
- **Icon Token:** `accordion`
- **Root Tag:** `<div>`

#### `progress-bar` — Progress Bar

- **Category:** `Interactive`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `image` — Image

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `figure-caption` — Figure & Caption

- **Category:** `Media`
- **Icon Token:** `figure`
- **Root Tag:** `<div>`

#### `video` — Video

- **Category:** `Media`
- **Icon Token:** `video`
- **Root Tag:** `<div>`

#### `audio` — Audio

- **Category:** `Media`
- **Icon Token:** `audio`
- **Root Tag:** `<div>`

#### `svg-box` — Logo / SVG

- **Category:** `Media`
- **Icon Token:** `svg-box`
- **Root Tag:** `<div>`

#### `iframe` — Embed Frame

- **Category:** `Media`
- **Icon Token:** `iframe`
- **Root Tag:** `<div>`

#### `data-table` — Data Table

- **Category:** `Media`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `header` — Header Bar

- **Category:** `Navigation`
- **Icon Token:** `header`
- **Root Tag:** `<div>`

#### `footer` — Footer Region

- **Category:** `Navigation`
- **Icon Token:** `footer`
- **Root Tag:** `<div>`

#### `breadcrumbs` — Breadcrumbs

- **Category:** `Navigation`
- **Icon Token:** `breadcrumbs`
- **Root Tag:** `<div>`

#### `tabs` — Tab Strip

- **Category:** `Navigation`
- **Icon Token:** `tabs`
- **Root Tag:** `<div>`

#### `pagination` — Pagination

- **Category:** `Navigation`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `kpi-metric` — KPI Metric Card

- **Category:** `Layout`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pricing-card` — Pricing Plan Card

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `timeline-row` — Timeline Row

- **Category:** `Layout`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `alert-callout` — Alert Callout

- **Category:** `Typography`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `kbd-shortcut` — Keyboard Key

- **Category:** `Typography`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `stat-badge` — Status Tag

- **Category:** `Typography`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `avatar-chip` — Author Avatar Chip

- **Category:** `Media`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `search-input` — Search Input

- **Category:** `Interactive`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `range-slider` — Range Slider

- **Category:** `Interactive`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `modal-trigger` — Action Trigger Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `analytics-chart` — Analytics Bar Chart

- **Category:** `Media`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `sidebar-nav` — Sidebar Navigation

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `login-form` — Sign-In Form

- **Category:** `Interactive`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `product-card` — Store Product Card

- **Category:** `Layout`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `chat-bubble` — Chat Message Bubble

- **Category:** `Typography`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `filter-bar` — Filter Toolbar

- **Category:** `Interactive`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `code-block-copy` — Install Command Box

- **Category:** `Code`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `empty-state` — Empty State Panel

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `scroll-3d-card` — 3D Scroll Card

- **Category:** `Layout`
- **Icon Token:** `cube-3d`
- **Root Tag:** `<div>`

#### `youtube-player` — YouTube / Vimeo

- **Category:** `Media`
- **Icon Token:** `media`
- **Root Tag:** `<div>`

#### `math-equation` — Math Formula

- **Category:** `Typography`
- **Icon Token:** `sigma`
- **Root Tag:** `<div>`

#### `custom-dialog` — Custom Dialog

- **Category:** `Interactive`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `anchor-marker` — Anchor Marker

- **Category:** `Navigation`
- **Icon Token:** `anchor`
- **Root Tag:** `<div>`

#### `donation-button` — Donate Button

- **Category:** `Interactive`
- **Icon Token:** `heart`
- **Root Tag:** `<div>`

#### `promo-code-box` — Promo Coupon Box

- **Category:** `Interactive`
- **Icon Token:** `discount`
- **Root Tag:** `<div>`

#### `lock-gate` — Private Lock Gate

- **Category:** `Interactive`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `social-post-card` — Social Post Card

- **Category:** `Layout`
- **Icon Token:** `users`
- **Root Tag:** `<div>`

#### `social-reaction-bar` — Reaction Bar

- **Category:** `Interactive`
- **Icon Token:** `heart`
- **Root Tag:** `<div>`

#### `matrix-cell-grid` — Data Matrix Cell

- **Category:** `Layout`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `email-form-field` — Email Field

- **Category:** `Interactive`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `file-upload-field` — File Upload Field

- **Category:** `Interactive`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `hover-box` — Hovering Lift Box

- **Category:** `Layout`
- **Icon Token:** `cube-3d`
- **Root Tag:** `<div>`

#### `floating-dock` — Floating Corner Box

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `hover-reveal-card` — Hover Reveal Card

- **Category:** `Interactive`
- **Icon Token:** `eye`
- **Root Tag:** `<div>`

#### `sticky-float-bar` — Sticky Floating Bar

- **Category:** `Navigation`
- **Icon Token:** `header`
- **Root Tag:** `<div>`

#### `tooltip-trigger` — Hover Tooltip Box

- **Category:** `Interactive`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `popover-card` — Interactive Popover

- **Category:** `Interactive`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `comparison-pill` — Before / After Card

- **Category:** `Layout`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `marquee-strip` — Ticker Notice Strip

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `stepper-progress` — Step Progress Bar

- **Category:** `Navigation`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `rating-stars` — Rating Score Row

- **Category:** `Typography`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `share-link-bar` — Share & Shortlink Bar

- **Category:** `Interactive`
- **Icon Token:** `link-chain`
- **Root Tag:** `<div>`

#### `scroll-progress-bar` — Scroll Progress Bar

- **Category:** `Navigation`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `shortcut-hint-bar` — Shortcut Reference Bar

- **Category:** `Interactive`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `ssl-trust-badge` — HTTPS / TLS Badge

- **Category:** `Interactive`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `api-live-card` — API Live Data Card

- **Category:** `Code`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `auth-session-bar` — Auth Session Status

- **Category:** `Navigation`
- **Icon Token:** `users`
- **Root Tag:** `<div>`

#### `domain-status-chip` — Domain Connector Chip

- **Category:** `Interactive`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `back-to-top-btn` — Back to Top Button

- **Category:** `Navigation`
- **Icon Token:** `up`
- **Root Tag:** `<div>`

#### `custom-code` — Custom Code

- **Category:** `Code`
- **Icon Token:** `custom-code`
- **Root Tag:** `<div>`

#### `split-50-50` — Two Column Split

- **Category:** `Layout`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `sidebar-layout-grid` — Sidebar Layout Box

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `sticky-bar` — Sticky Top Strip

- **Category:** `Layout`
- **Icon Token:** `header`
- **Root Tag:** `<div>`

#### `aspect-16-9` — 16:9 Frame Box

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `center-stack` — Centered Stack

- **Category:** `Layout`
- **Icon Token:** `flex-col`
- **Root Tag:** `<div>`

#### `bento-2x2` — 2x2 Bento Panel

- **Category:** `Layout`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `masonry-3` — Three Card Row

- **Category:** `Layout`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `glass-panel` — Frosted Panel

- **Category:** `Layout`
- **Icon Token:** `surface`
- **Root Tag:** `<div>`

#### `scroll-snap-row` — Horizontal Snap Row

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `fieldset-box` — Form Fieldset Box

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `callout-note` — Documentation Callout

- **Category:** `Layout`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `empty-state-box` — Empty State Box

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `display-title` — Display Title

- **Category:** `Typography`
- **Icon Token:** `heading`
- **Root Tag:** `<div>`

#### `eyebrow-tag` — Section Label

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `lead-copy` — Lead Paragraph

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `checklist-ul` — Checklist Items

- **Category:** `Typography`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `key-cap` — Keyboard Shortcut Chip

- **Category:** `Typography`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `inline-code` — Inline Code Token

- **Category:** `Typography`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `time-stamp` — Publish Timestamp

- **Category:** `Typography`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `price-figure` — Price Display

- **Category:** `Typography`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `small-caption` — Fine Print Caption

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `pre-terminal` — Terminal Output Box

- **Category:** `Typography`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `email-input` — Email Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `password-input` — Password Input

- **Category:** `Forms & Input`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `docs-search-input` — Search Input

- **Category:** `Forms & Input`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `number-input` — Number Stepper

- **Category:** `Forms & Input`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `url-input` — Website URL Input

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `tel-input` — Phone Number Input

- **Category:** `Forms & Input`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `date-input` — Date Picker

- **Category:** `Forms & Input`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `time-input` — Time Picker

- **Category:** `Forms & Input`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `color-input` — Color Swatch Input

- **Category:** `Forms & Input`
- **Icon Token:** `pen-tool`
- **Root Tag:** `<div>`

#### `numeric-range-slider` — Range Slider

- **Category:** `Forms & Input`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `file-upload-input` — File Upload Field

- **Category:** `Forms & Input`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `field-label` — Input Field Label

- **Category:** `Forms & Input`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `submit-btn` — Submit Button

- **Category:** `Forms & Input`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `otp-input` — Verification Code Input

- **Category:** `Forms & Input`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `consent-checkbox` — Terms Checkbox Row

- **Category:** `Forms & Input`
- **Icon Token:** `checkbox`
- **Root Tag:** `<div>`

#### `pill-btn` — Pill Action Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `outline-btn` — Outline Button

- **Category:** `Interactive`
- **Icon Token:** `secondary-button`
- **Root Tag:** `<div>`

#### `ghost-btn` — Ghost Action Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `toast-trigger-btn` — Alert Trigger Button

- **Category:** `Interactive`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `copy-code-chip` — Copy Snippet Pill

- **Category:** `Interactive`
- **Icon Token:** `copy`
- **Root Tag:** `<div>`

#### `notification-bell` — Notification Counter

- **Category:** `Interactive`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `filter-pill` — Filter Chip Button

- **Category:** `Interactive`
- **Icon Token:** `tabs`
- **Root Tag:** `<div>`

#### `step-pager` — Step Indicator Row

- **Category:** `Interactive`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `info-tooltip-btn` — Hover Tooltip Trigger

- **Category:** `Interactive`
- **Icon Token:** `help`
- **Root Tag:** `<div>`

#### `review-rating-chip` — Rating Row

- **Category:** `Interactive`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `theme-toggle-btn` — Theme Switch Button

- **Category:** `Interactive`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `download-cta` — Download Link Button

- **Category:** `Interactive`
- **Icon Token:** `export`
- **Root Tag:** `<div>`

#### `countdown-chip` — Countdown Timer Chip

- **Category:** `Interactive`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `status-banner-strip` — Inline Status Strip

- **Category:** `Interactive`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `kpi-card` — KPI Metric Card

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `bar-chart-row` — Horizontal Progress Bar

- **Category:** `Data & Charts`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `key-value-row` — Key Value Metadata

- **Category:** `Data & Charts`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `timeline-entry` — Changelog Item

- **Category:** `Data & Charts`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `data-grid-3col` — 3-Row Comparison List

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `meter-gauge` — HTML Meter Gauge

- **Category:** `Data & Charts`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `definition-list` — Spec Definition List

- **Category:** `Data & Charts`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `formula-card` — Math Output Block

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `csv-export-btn` — CSV Export Action

- **Category:** `Data & Charts`
- **Icon Token:** `export`
- **Root Tag:** `<div>`

#### `audit-log-row` — Audit Event Entry

- **Category:** `Data & Charts`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `quota-pill` — Usage Counter Pill

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `latency-readout` — Latency Readout Chip

- **Category:** `Data & Charts`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `rest-feed-card` — REST GET Feed Widget

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `rest-post-form` — REST POST Trigger Card

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `graphql-viewer` — GraphQL Query Viewer

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `supabase-table-widget` — Supabase Table Feed

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `supabase-auth-box` — Supabase Auth Endpoint

- **Category:** `API & Database`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `firebase-live-tile` — Firebase Firestore Doc

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `firebase-counter` — Firebase RTDB Reader

- **Category:** `API & Database`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ws-live-ticker` — WebSocket Live Stream

- **Category:** `API & Database`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `webhook-trigger-btn` — Webhook Dispatch Card

- **Category:** `API & Database`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `php-form-card` — PHP Handler Connector

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `laravel-csrf-form` — Laravel Route Connector

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ruby-rails-card` — Ruby on Rails Connector

- **Category:** `API & Database`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `sqlite-query-card` — Local SQLite Connector

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `postgres-conn-card` — Postgres Pool Status

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `api-latency-chip` — API Health Badge

- **Category:** `API & Database`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `env-status-row` — Env Variable Reference

- **Category:** `API & Database`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `product-badge` — Stock Availability Pill

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `add-cart-btn` — Add to Cart Button

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `discount-pill` — Promo Code Tag

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `qty-selector` — Quantity Input

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `order-line-item` — Order Line Summary

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `currency-chip` — Currency Switcher

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `guarantee-note` — Refund Policy Note

- **Category:** `Commerce`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `checkout-btn` — Proceed to Checkout

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `plan-tier-pill` — Tier Badge

- **Category:** `Commerce`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `donation-amount-btn` — Preset Amount Chip

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `session-user-chip` — Signed-in User Chip

- **Category:** `Auth & Security`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `signout-btn` — Sign Out Button

- **Category:** `Auth & Security`
- **Icon Token:** `unlock`
- **Root Tag:** `<div>`

#### `role-badge` — Access Role Pill

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `api-key-mask` — Masked API Key Row

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `twofa-notice` — Two-Factor Status Box

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `csrf-meta-note` — CSRF Protection Chip

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `sso-google-btn` — Continue with OAuth SSO

- **Category:** `Auth & Security`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `sso-github-btn` — Continue with GitHub

- **Category:** `Auth & Security`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `author-byline` — Author Byline Row

- **Category:** `Social & Content`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `post-card-compact` — Compact Feed Post

- **Category:** `Social & Content`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `like-counter-btn` — Like Counter Button

- **Category:** `Social & Content`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `tag-list-row` — Topic Tag Group

- **Category:** `Social & Content`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `testimonial-card` — Quote Review Card

- **Category:** `Social & Content`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `faq-details` — Expandable FAQ Item

- **Category:** `Social & Content`
- **Icon Token:** `accordion`
- **Root Tag:** `<div>`

#### `read-time-pill` — Reading Time Badge

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `avatar-initial` — Initials Avatar Badge

- **Category:** `Social & Content`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `poster-frame` — Hero Media Frame

- **Category:** `Media`
- **Icon Token:** `figure`
- **Root Tag:** `<div>`

#### `brand-svg-mark` — Inline SVG Container

- **Category:** `Media`
- **Icon Token:** `svg-box`
- **Root Tag:** `<div>`

#### `gallery-strip` — 3-Photo Media Strip

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `audio-podcast-bar` — Audio Track Card

- **Category:** `Media`
- **Icon Token:** `audio`
- **Root Tag:** `<div>`

#### `map-embed-frame` — Map Embed Container

- **Category:** `Media`
- **Icon Token:** `iframe`
- **Root Tag:** `<div>`

#### `logo-row-strip` — Partner Logo Row

- **Category:** `Media`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `sidebar-nav-link` — Sidebar Nav Link

- **Category:** `Navigation`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `toc-anchor-list` — Table of Contents Nav

- **Category:** `Navigation`
- **Icon Token:** `breadcrumbs`
- **Root Tag:** `<div>`

#### `pagination-row` — Pagination Controls

- **Category:** `Navigation`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `skip-to-main` — Skip Navigation Link

- **Category:** `Navigation`
- **Icon Token:** `up`
- **Root Tag:** `<div>`

#### `dropdown-nav-group` — Quick Menu Links

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `footer-col-list` — Footer Link Column

- **Category:** `Navigation`
- **Icon Token:** `footer`
- **Root Tag:** `<div>`

#### `floating-action-link` — Floating Corner CTA

- **Category:** `Navigation`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `anchor-link-pill` — Anchor Jump Pill

- **Category:** `Navigation`
- **Icon Token:** `anchor-node`
- **Root Tag:** `<div>`

#### `json-preview-box` — Formatted JSON Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `php-blade-snippet` — PHP / Laravel Partial Slot

- **Category:** `Code`
- **Icon Token:** `custom-code`
- **Root Tag:** `<div>`

#### `ruby-erb-slot` — Ruby ERB Partial Slot

- **Category:** `Code`
- **Icon Token:** `custom-code`
- **Root Tag:** `<div>`

#### `webhook-log-view` — Webhook Payload Box

- **Category:** `Code`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `sql-preview-box` — SQL Query Reference

- **Category:** `Code`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `css-var-token-box` — Design Token Box

- **Category:** `Code`
- **Icon Token:** `pen-tool`
- **Root Tag:** `<div>`

#### `builder-canvas-stage` — Builder Drag Canvas

- **Category:** `Builder Kit`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `builder-component-palette` — Widget Component Drawer

- **Category:** `Builder Kit`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `builder-inspector-bar` — Widget Inspector Bar

- **Category:** `Builder Kit`
- **Icon Token:** `settings`
- **Root Tag:** `<div>`

#### `builder-theme-preset-bar` — Theme Switcher Strip

- **Category:** `Builder Kit`
- **Icon Token:** `surface`
- **Root Tag:** `<div>`

#### `builder-device-frame` — Responsive Preview Shell

- **Category:** `Builder Kit`
- **Icon Token:** `desktop`
- **Root Tag:** `<div>`

#### `builder-domain-check-row` — Domain Availability Search Row

- **Category:** `Builder Kit`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `plat-wa-chat-bubble` — Direct Message Bubble

- **Category:** `Platforms & Apps`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `plat-notification-toast-item` — App Notification Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `plat-search-omnibox` — Clean Web Search Bar

- **Category:** `Platforms & Apps`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `plat-mail-message-row` — Inbox Message Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `plat-store-location-card` — Store Location Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `plat-book-chapter-header` — Story / Chapter Header

- **Category:** `Platforms & Apps`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `plat-dns-record-row` — DNS Record Table Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `comm-currency-switcher` — Currency Switcher Pill

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `comm-wallet-card` — Digital Wallet Balance Card

- **Category:** `Commerce`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `comm-coupon-apply-bar` — Coupon Promo Code Input

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `comm-card-tokenized-form` — Payment Card Form (PCI-Safe)

- **Category:** `Commerce`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ai-byok-chat-box` — AI Chat Interface (BYOK)

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `ai-command-palette-bar` — Command Palette Input

- **Category:** `AI & LLM`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `ai-doc-summary-card` — Article Summary Drawer

- **Category:** `AI & LLM`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `ai-rag-results-list` — Knowledge Base Search Card

- **Category:** `AI & LLM`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `sec-turnstile-box` — Cloudflare Turnstile Mount

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `sec-mfa-otp-box` — MFA 6-Digit Code Form

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `editorial-clap-bar` — Editorial Clap & Save Bar

- **Category:** `Social & Content`
- **Icon Token:** `heart`
- **Root Tag:** `<div>`

#### `editorial-byline` — Editorial Author Byline

- **Category:** `Social & Content`
- **Icon Token:** `users`
- **Root Tag:** `<div>`

#### `editorial-reading-progress` — Reading Progress Strip

- **Category:** `Interactive`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `forum-vote-thread` — Forum Thread & Upvote Row

- **Category:** `Social & Content`
- **Icon Token:** `up`
- **Root Tag:** `<div>`

#### `forum-reply-composer` — Forum Reply Composer

- **Category:** `Social & Content`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `wattpad-chapter-card` — Serialized Book Shelf Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `wattpad-chapter-nav` — Chapter Navigation Strip

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `custom-dialog-shell` — Custom Dialog Overlay

- **Category:** `Interactive`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `pro-split-shell` — Two-Pane App Shell

- **Category:** `Layout`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `pro-three-col-rack` — Three-Column Feature Rack

- **Category:** `Layout`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `pro-bento-tile` — Bordered Surface Panel

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `pro-sticky-aside` — Sticky Side Column

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `pro-masonry-card` — Compact Mosaic Tile

- **Category:** `Layout`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `pro-empty-fallback-box` — Empty State Fallback Box

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `pro-skeleton-card` — Loading Placeholder Block

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `pro-callout-notice` — Inline Notice Frame

- **Category:** `Layout`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `pro-keyvalue-row` — Key-Value Summary Row

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `pro-step-container` — Sequential Step Box

- **Category:** `Layout`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-header-cluster` — Toolbar Action Cluster

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `pro-inset-frame` — Nested Sub-Panel

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `pro-card-stack` — Stacked List Container

- **Category:** `Layout`
- **Icon Token:** `flex-col`
- **Root Tag:** `<div>`

#### `pro-footer-mini-box` — Compact Footer Strip

- **Category:** `Layout`
- **Icon Token:** `footer`
- **Root Tag:** `<div>`

#### `pro-display-h1` — Display Title H1

- **Category:** `Typography`
- **Icon Token:** `heading`
- **Root Tag:** `<div>`

#### `pro-section-h2` — Section Heading H2

- **Category:** `Typography`
- **Icon Token:** `subheading`
- **Root Tag:** `<div>`

#### `pro-lead-copy` — Lead Summary Paragraph

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `pro-kbd-combo` — Shortcut Hint Pill

- **Category:** `Typography`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `pro-version-tag` — Release Version Pill

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-status-pill` — System Status Pill

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-legal-caption` — Fine Print Caption

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `pro-quote-attribution` — Customer Quote Block

- **Category:** `Typography`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `pro-stat-highlight` — Inline Stat Pair

- **Category:** `Typography`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-changelog-entry` — Release Note Entry

- **Category:** `Typography`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `pro-code-inline-label` — Monospace Endpoint Tag

- **Category:** `Typography`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-faq-answer-text` — FAQ Question & Answer Item

- **Category:** `Typography`
- **Icon Token:** `help`
- **Root Tag:** `<div>`

#### `pro-input-email-req` — Validated Email Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-input-phone-intl` — Phone Number Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-input-url-https` — HTTPS Website URL Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-input-password-new` — Password Input (New)

- **Category:** `Forms & Input`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-input-otp-six` — 6-Digit Verification Input

- **Category:** `Forms & Input`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-input-search-filter` — Live Filter Search Box

- **Category:** `Forms & Input`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `pro-input-date-picker` — Calendar Date Picker

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-input-number-qty` — Numeric Quantity Box

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-input-slug-field` — URL Slug Input

- **Category:** `Forms & Input`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `pro-input-promo-code` — Discount Promo Input

- **Category:** `Forms & Input`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-select-country` — Country Selector

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-select-language` — Language Selector

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-select-timezone` — Timezone Selector

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-select-role` — Member Role Selector

- **Category:** `Forms & Input`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-form-newsletter-safe` — Newsletter Subscribe Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-form-waitlist-safe` — Early Access Waitlist Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-form-support-ticket` — Support Request Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-form-feedback-inline` — Page Feedback Bar

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-form-domain-lookup` — Domain Lookup Bar

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-form-honeypot-hidden` — Anti-Spam Honeypot Field

- **Category:** `Forms & Input`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-btn-primary-cta` — Primary Action Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `pro-btn-secondary-ghost` — Secondary Ghost Button

- **Category:** `Interactive`
- **Icon Token:** `secondary-button`
- **Root Tag:** `<div>`

#### `pro-btn-load-more` — Load More Pagination Btn

- **Category:** `Interactive`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `pro-btn-copy-snippet` — Copy to Clipboard Button

- **Category:** `Interactive`
- **Icon Token:** `copy`
- **Root Tag:** `<div>`

#### `pro-btn-scroll-top` — Scroll Top Floating Pill

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `pro-btn-drawer-toggle` — Drawer Trigger Button

- **Category:** `Interactive`
- **Icon Token:** `panel-left`
- **Root Tag:** `<div>`

#### `pro-tabs-header-strip` — Accessible Tab Strip

- **Category:** `Interactive`
- **Icon Token:** `tabs`
- **Root Tag:** `<div>`

#### `pro-accordion-item` — Collapsible FAQ Disclosure

- **Category:** `Interactive`
- **Icon Token:** `accordion`
- **Root Tag:** `<div>`

#### `pro-stepper-header` — Multi-Step Indicator

- **Category:** `Interactive`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-filter-chip-group` — Category Filter Chips

- **Category:** `Interactive`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `pro-toast-mount` — Live Status Notice Mount

- **Category:** `Interactive`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `pro-modal-backdrop-box` — Dialog Overlay Container

- **Category:** `Interactive`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `pro-confirm-action-bar` — Confirm / Cancel Strip

- **Category:** `Interactive`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `pro-theme-mode-btn` — Light / Dark Toggle Button

- **Category:** `Interactive`
- **Icon Token:** `toggle-switch`
- **Root Tag:** `<div>`

#### `pro-kpi-mrr` — KPI Monthly Revenue Card

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-kpi-users` — KPI Active Accounts Card

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-kpi-latency` — KPI Edge Latency Card

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-kpi-conversion` — KPI Conversion Rate Card

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-table-audit-log` — Security Audit Log Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-table-invoices` — Billing Invoices Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-table-endpoints` — API Routes Status Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-table-members` — Workspace Members Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-table-inventory` — Product Stock Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-chart-bar-summary` — Bar Chart Summary Card

- **Category:** `Data & Charts`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `pro-chart-quota-meter` — Storage Quota Progress

- **Category:** `Data & Charts`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `pro-matrix-sla-uptime` — Regional SLA Matrix Row

- **Category:** `Data & Charts`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `pro-calc-result-readout` — Estimator Output Display

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-csv-preview-box` — Parsed CSV Rows Container

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `pro-api-health-badge` — Live API Health Indicator

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-json-viewer` — Live JSON Response Box

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-api-d1-list` — Cloudflare D1 Rows Feed

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-kv-banner` — Cloudflare KV Notice Banner

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `pro-api-r2-download` — Cloudflare R2 File Link Box

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `pro-api-supa-feed` — Supabase Table Feed Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-firebase-card` — Firebase Sync Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-postgres-card` — PostgreSQL Query Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-mysql-card` — MySQL Query Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-mongo-card` — MongoDB Document Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-sqlite-card` — SQLite Local Query Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-php-status` — PHP Endpoint Response Card

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-api-laravel-card` — Laravel API Feed Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-rails-card` — Ruby on Rails Resource Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-api-graphql-card` — GraphQL Data Card

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-api-offline-sync` — Offline Outbox Queue Bar

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `pro-shop-product-mini` — Product Card with Fallback Image

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-price-tier-std` — Standard Plan Price Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-price-tier-pro` — Team Plan Price Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-price-tier-ent` — Enterprise Contract Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-cart-drawer-row` — Cart Line Item Row

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-cart-summary` — Subtotal Tax Shipping Card

- **Category:** `Commerce`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-shop-shipping-meter` — Free Shipping Progress Box

- **Category:** `Commerce`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `pro-shop-wishlist-btn` — Save to Wishlist Button

- **Category:** `Commerce`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `pro-shop-stock-status` — Inventory Status Chip

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-shop-loyalty-card` — Loyalty Points Summary

- **Category:** `Commerce`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `pro-shop-gift-card-box` — Gift Note Input Box

- **Category:** `Commerce`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `pro-shop-donation-tier` — Sponsor Contribution Pill

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `pro-shop-invoice-box` — Order Receipt Summary

- **Category:** `Commerce`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-shop-order-track-form` — Order Tracking Form

- **Category:** `Commerce`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `pro-shop-refund-form` — Refund Request Form

- **Category:** `Commerce`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-shop-tip-selector` — Optional Tip Preset Strip

- **Category:** `Commerce`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `pro-sec-signin-card` — Clean Email Sign-In Card

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-sec-signup-card` — Account Registration Card

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-sec-reset-pw-card` — Password Recovery Card

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `pro-sec-passkey-btn` — Sign in with Passkey Button

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-sso-btn` — SSO Provider Button

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-consent-bar` — Privacy Consent Banner

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-session-pill` — Session Timeout Notice

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-sec-age-gate-card` — Age Verification Box

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-member-passcode` — Member Passcode Row

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `pro-sec-rbac-admin-bar` — Role-Gated Admin Toolbar

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-masked-email` — Masked Account Email Row

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-sec-pw-meter-bar` — Password Strength Meter

- **Category:** `Auth & Security`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `pro-sec-csp-status-tile` — CSP & HTTPS Compliance Tile

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-sec-signout-btn` — Sign Out & Clear Session Btn

- **Category:** `Auth & Security`
- **Icon Token:** `unlock`
- **Root Tag:** `<div>`

#### `pro-sec-geo-lock-notice` — Regional Access Fallback Box

- **Category:** `Auth & Security`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-sec-wallet-gate-notice` — Wallet Required Gate Box

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `pro-soc-comment-box` — Discussion Comment Card

- **Category:** `Social & Content`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `pro-soc-author-bio` — Author Profile Card

- **Category:** `Social & Content`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `pro-soc-post-composer` — Plain Text Post Composer

- **Category:** `Social & Content`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `pro-soc-upvote-btn` — Upvote / Bookmark Pill

- **Category:** `Social & Content`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `pro-soc-share-row` — Copy Share URL Strip

- **Category:** `Social & Content`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `pro-soc-testimonial-row` — Verified Review Tile

- **Category:** `Social & Content`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `pro-soc-event-card` — Scheduled Event Card

- **Category:** `Social & Content`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `pro-soc-poll-box` — Simple Visitor Poll Box

- **Category:** `Social & Content`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-soc-newsletter-card` — Editorial Digest Card

- **Category:** `Social & Content`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `pro-soc-follow-badge` — Creator Follow Pill

- **Category:** `Social & Content`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `pro-soc-toc-item` — Article Section Anchor Link

- **Category:** `Social & Content`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-soc-tag-cluster` — Topic Tag List

- **Category:** `Social & Content`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-plat-chat-header` — Messenger Thread Header

- **Category:** `Platforms & Apps`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `pro-plat-chat-incoming` — Incoming Chat Message Bubble

- **Category:** `Platforms & Apps`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `pro-plat-chat-typing` — Typing Indicator Pill

- **Category:** `Platforms & Apps`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `pro-plat-mail-toolbar` — Inbox Filter & Compose Bar

- **Category:** `Platforms & Apps`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `pro-plat-mail-compose-box` — Email Compose Form

- **Category:** `Platforms & Apps`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `pro-plat-search-result-item` — Search Result Snippet Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `pro-plat-search-recent` — Recent Searches Pill Strip

- **Category:** `Platforms & Apps`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `pro-plat-store-filter` — Store City / ZIP Search

- **Category:** `Platforms & Apps`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-plat-store-hours-badge` — Open / Closed Hours Pill

- **Category:** `Platforms & Apps`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-plat-book-controls` — Reader Font Size & Progress Bar

- **Category:** `Platforms & Apps`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `pro-plat-book-composer` — Chapter Draft Textarea Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `pro-plat-whois-result` — Domain TLD Suggestions List

- **Category:** `Platforms & Apps`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-plat-ssl-cert-card` — TLS Certificate Status Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-plat-vpn-node-card` — Region Tunnel Health Tile

- **Category:** `Platforms & Apps`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-ai-prompt-template` — Saved Prompt Preset Chip

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `pro-ai-token-counter` — Prompt Token Budget Pill

- **Category:** `AI & LLM`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `pro-ai-user-bubble` — AI Conversation User Bubble

- **Category:** `AI & LLM`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `pro-ai-assistant-bubble` — AI Conversation Reply Bubble

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `pro-ai-clear-chat-btn` — Clear Chat Memory Button

- **Category:** `AI & LLM`
- **Icon Token:** `trash`
- **Root Tag:** `<div>`

#### `pro-ai-translate-select` — Target Translation Language

- **Category:** `AI & LLM`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-ai-intent-pill` — Detected Intent Badge

- **Category:** `AI & LLM`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `pro-ai-json-output` — Extracted JSON Preview Box

- **Category:** `AI & LLM`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-ai-consent-toggle` — Visitor AI Consent Notice

- **Category:** `AI & LLM`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `pro-ai-byok-key-notice` — BYOK Key Setup Box

- **Category:** `AI & LLM`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `pro-ai-fallback-banner` — AI Offline Fallback Card

- **Category:** `AI & LLM`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `pro-ai-model-picker` — Model Preset Dropdown

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `pro-bld-grid-toggle` — Builder Column Switcher

- **Category:** `Builder Kit`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `pro-bld-layer-row` — User Builder Layer Item

- **Category:** `Builder Kit`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `pro-bld-color-row` — Color Token Swatch Bar

- **Category:** `Builder Kit`
- **Icon Token:** `surface`
- **Root Tag:** `<div>`

#### `pro-bld-undo-redo` — Undo / Redo Action Pair

- **Category:** `Builder Kit`
- **Icon Token:** `undo`
- **Root Tag:** `<div>`

#### `pro-bld-publish-btn` — Publish Draft CTA Button

- **Category:** `Builder Kit`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `pro-bld-preview-btn` — Live Preview Button

- **Category:** `Builder Kit`
- **Icon Token:** `eye`
- **Root Tag:** `<div>`

#### `pro-bld-page-tab` — Page Switcher Strip

- **Category:** `Builder Kit`
- **Icon Token:** `files`
- **Root Tag:** `<div>`

#### `pro-bld-viewport-bar` — Desktop / Mobile Preview Strip

- **Category:** `Builder Kit`
- **Icon Token:** `desktop`
- **Root Tag:** `<div>`

#### `pro-bld-json-export` — Export Blueprint JSON Btn

- **Category:** `Builder Kit`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-bld-empty-slot` — Empty Widget Slot Placeholder

- **Category:** `Builder Kit`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `pro-bld-seo-preview` — Search Snippet Preview Box

- **Category:** `Builder Kit`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `pro-bld-domain-badge` — Connected Domain Status Pill

- **Category:** `Builder Kit`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-med-safe-banner` — Resilient Image w/ Fallback

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `pro-med-avatar-safe` — Avatar Image w/ Fallback

- **Category:** `Media`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `pro-med-gallery-pair` — Two-Image Comparison Pair

- **Category:** `Media`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `pro-med-video-controls` — Custom Video Seek & Speed Bar

- **Category:** `Media`
- **Icon Token:** `video`
- **Root Tag:** `<div>`

#### `pro-med-caption-frame` — Captioned Figure Container

- **Category:** `Media`
- **Icon Token:** `figure`
- **Root Tag:** `<div>`

#### `pro-med-logo-grid` — Partner Vector Logo Row

- **Category:** `Media`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `pro-med-svg-card` — Vector Graphic Badge Box

- **Category:** `Media`
- **Icon Token:** `svg-box`
- **Root Tag:** `<div>`

#### `pro-med-podcast-row` — Audio Episode Player Card

- **Category:** `Media`
- **Icon Token:** `audio`
- **Root Tag:** `<div>`

#### `pro-med-pdf-resource` — Downloadable Document Row

- **Category:** `Media`
- **Icon Token:** `files`
- **Root Tag:** `<div>`

#### `pro-med-lightbox-thumb` — Thumbnail Trigger Tile

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `pro-nav-crumb-bar` — Structured Breadcrumb Trail

- **Category:** `Navigation`
- **Icon Token:** `breadcrumbs`
- **Root Tag:** `<div>`

#### `pro-nav-prev-next` — Docs Prev / Next Footer Links

- **Category:** `Navigation`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `pro-nav-skip-link` — Accessibility Skip to Content

- **Category:** `Navigation`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `pro-nav-anchor-pill` — Section Jump Anchor Pill

- **Category:** `Navigation`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `pro-nav-external-safe` — Safe External Link (noopener)

- **Category:** `Navigation`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `pro-nav-side-toc` — On-This-Page Link List

- **Category:** `Navigation`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `pro-nav-mobile-drawer` — Mobile Menu Drawer Panel

- **Category:** `Navigation`
- **Icon Token:** `panel-right`
- **Root Tag:** `<div>`

#### `pro-nav-lang-links` — Locale Route Links

- **Category:** `Navigation`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-nav-status-link` — Footer System Status Link

- **Category:** `Navigation`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `pro-nav-top-banner` — Dismissible Top Notice Strip

- **Category:** `Navigation`
- **Icon Token:** `bell`
- **Root Tag:** `<div>`

#### `pro-code-curl-box` — Copyable CLI Command Block

- **Category:** `Code`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `pro-code-json-config` — Wrangler Config Snippet

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `pro-code-env-sample` — .env.example Safe Template

- **Category:** `Code`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-code-nginx-conf` — Nginx Reverse Proxy Block

- **Category:** `Code`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-code-caddy-conf` — Caddy HTTPS Config Block

- **Category:** `Code`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `pro-code-sql-schema` — D1 / SQLite Schema Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `pro-code-webhook-payload` — Webhook JSON Example Block

- **Category:** `Code`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `pro-code-csp-policy` — Cloudflare _headers Snippet

- **Category:** `Code`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-lay-sidebar-pane` — Fixed Left Workspace Pane

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `ent-lay-split-inspector` — Two-Column Detail Split

- **Category:** `Layout`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `ent-lay-four-col-bar` — Four-Metric Grid Row

- **Category:** `Layout`
- **Icon Token:** `grid-4`
- **Root Tag:** `<div>`

#### `ent-lay-command-bar` — Sticky Action Toolbar

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `ent-lay-drawer-shell` — Slide-Over Detail Drawer

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `ent-lay-empty-state` — No Records Empty Box

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `ent-lay-subnav-rail` — Vertical Settings Nav Box

- **Category:** `Layout`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ent-lay-status-banner` — Inline Maintenance Notice

- **Category:** `Layout`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-lay-kv-table` — Metadata Summary Card

- **Category:** `Layout`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `ent-lay-tab-surface` — Tabbed Content Frame

- **Category:** `Layout`
- **Icon Token:** `tabs`
- **Root Tag:** `<div>`

#### `ent-lay-accordion-stack` — Accordion Group Frame

- **Category:** `Layout`
- **Icon Token:** `accordion`
- **Root Tag:** `<div>`

#### `ent-lay-scroll-feed` — Bounded Scrollable Feed

- **Category:** `Layout`
- **Icon Token:** `flex-col`
- **Root Tag:** `<div>`

#### `ent-lay-action-footer` — Sticky Dialog Footer Row

- **Category:** `Layout`
- **Icon Token:** `flex-row`
- **Root Tag:** `<div>`

#### `ent-lay-inset-warning` — Danger Zone Frame

- **Category:** `Layout`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-typ-page-title` — Enterprise Page Title H1

- **Category:** `Typography`
- **Icon Token:** `heading`
- **Root Tag:** `<div>`

#### `ent-typ-section-title` — Section Subheading H2

- **Category:** `Typography`
- **Icon Token:** `subheading`
- **Root Tag:** `<div>`

#### `ent-typ-mono-id` — Monospace Record ID Label

- **Category:** `Typography`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `ent-typ-kpi-delta` — Positive Trend Label

- **Category:** `Typography`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-typ-sla-note` — Uptime Compliance Line

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `ent-typ-legal-clause` — Plain Policy Summary Text

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `ent-typ-changelog-tag` — Release Version Pill

- **Category:** `Typography`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `ent-typ-doc-callout` — Technical Reference Note

- **Category:** `Typography`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `ent-typ-stat-caption` — Tabular Metric Caption

- **Category:** `Typography`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `ent-typ-kbd-hint` — Keyboard Shortcut Pill

- **Category:** `Typography`
- **Icon Token:** `kbd`
- **Root Tag:** `<div>`

#### `ent-typ-empty-hint` — Muted Secondary Hint

- **Category:** `Typography`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `ent-typ-timestamp` — ISO Timestamp Badge

- **Category:** `Typography`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-frm-vat-input` — EU VAT Number Field

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `ent-frm-tz-select` — IANA Timezone Selector

- **Category:** `Forms & Input`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `ent-frm-slug-input` — URL Slug Input Field

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `ent-frm-webhook-url` — Webhook Endpoint Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `ent-frm-seat-count` — Workspace Seat Number Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `ent-frm-date-slot` — Appointment Date Input

- **Category:** `Forms & Input`
- **Icon Token:** `input`
- **Root Tag:** `<div>`

#### `ent-frm-role-select` — Member Role Selector

- **Category:** `Forms & Input`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `ent-frm-sla-select` — Ticket Priority Selector

- **Category:** `Forms & Input`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `ent-frm-invite-row` — Team Member Invite Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `ent-frm-coupon-row` — Billing Promo Code Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `ent-frm-waitlist-row` — Capacity Waitlist Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `ent-frm-ticket-note` — Support Note Composer

- **Category:** `Forms & Input`
- **Icon Token:** `textarea`
- **Root Tag:** `<div>`

#### `ent-frm-ip-cidr` — IP Allowlist CIDR Input

- **Category:** `Forms & Input`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-frm-locale-select` — Site Locale Selector

- **Category:** `Forms & Input`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-frm-order-lookup` — Order Reference Search

- **Category:** `Forms & Input`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `ent-frm-support-triage` — Incident Triage Form Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `ent-int-export-csv` — Export CSV Action Button

- **Category:** `Interactive`
- **Icon Token:** `export`
- **Root Tag:** `<div>`

#### `ent-int-download-ics` — Add to Calendar (.ics) Btn

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `ent-int-print-pdf` — Print / Save PDF Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `ent-int-share-native` — Share Page Native Button

- **Category:** `Interactive`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `ent-int-escalate-btn` — Escalate Ticket Button

- **Category:** `Interactive`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-int-approve-btn` — Approve Workflow Button

- **Category:** `Interactive`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `ent-int-billing-toggle` — Monthly / Annual Toggle

- **Category:** `Interactive`
- **Icon Token:** `toggle-switch`
- **Root Tag:** `<div>`

#### `ent-int-rtl-switch` — LTR / RTL Direction Btn

- **Category:** `Interactive`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-int-fullscreen-btn` — Fullscreen Stage Button

- **Category:** `Interactive`
- **Icon Token:** `zoom-in`
- **Root Tag:** `<div>`

#### `ent-int-wakelock-btn` — Screen Wake Lock Toggle

- **Category:** `Interactive`
- **Icon Token:** `eye`
- **Root Tag:** `<div>`

#### `ent-int-gdpr-btn` — Download My Data JSON Btn

- **Category:** `Interactive`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-int-replay-dlq` — Replay Offline Queue Btn

- **Category:** `Interactive`
- **Icon Token:** `redo`
- **Root Tag:** `<div>`

#### `ent-int-ping-health` — Run Health Check Button

- **Category:** `Interactive`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-int-copy-bundle` — Copy Diagnostics Button

- **Category:** `Interactive`
- **Icon Token:** `copy`
- **Root Tag:** `<div>`

#### `ent-dat-lead-score` — CRM Lead Score Tile

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-sla-uptime` — Rolling Uptime Percentage

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-weighted-arr` — Weighted Pipeline Forecast

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-queue-depth` — Open Tickets Queue Count

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-csat-score` — Customer Satisfaction Avg

- **Category:** `Data & Charts`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `ent-dat-quota-bar` — Metered Usage Progress Bar

- **Category:** `Data & Charts`
- **Icon Token:** `progress-bar`
- **Root Tag:** `<div>`

#### `ent-dat-funnel-rows` — Conversion Funnel Breakdown

- **Category:** `Data & Charts`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `ent-dat-crm-table` — Active Deals Pipeline Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-ticket-table` — Support SLA Queue Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-booking-table` — Upcoming Bookings Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-invoice-table` — Billing History Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-service-table` — Service Latency Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-cms-table` — CMS Collection Entries Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-audit-table` — Admin Action Audit Table

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-dat-utm-card` — UTM Attribution Summary

- **Category:** `Data & Charts`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `ent-dat-vitals-card` — Browser Nav Timing Readout

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-quota-card` — Storage Estimate Readout

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-dat-ab-split-tile` — Experiment Assignment Tile

- **Category:** `Data & Charts`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-api-cms-grid` — CMS JSON Collection Feed

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-crm-sync` — CRM Deals Sync Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-slots-feed` — Calendar Slots Live Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-billing-usage` — Metered Usage Live Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-flags-panel` — Remote Feature Flags Card

- **Category:** `API & Database`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `ent-api-health-probe` — Service Health Live Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-webhook-outbox` — Webhook Outbox Queue Card

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `ent-api-supa-profiles` — Supabase Profiles Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-d1-invoices` — Cloudflare D1 Invoices Box

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-kv-notices` — Cloudflare KV Banner Feed

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `ent-api-r2-artifacts` — Cloudflare R2 Exports Card

- **Category:** `API & Database`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `ent-api-pg-metrics` — PostgreSQL Summary Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-mysql-orders` — MySQL Orders Live Feed

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-mongo-logs` — MongoDB Activity Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-php-leads` — PHP Leads Handler Tile

- **Category:** `API & Database`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ent-api-laravel-jobs` — Laravel Queue Status Card

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-rails-audit` — Rails Audit Events Feed

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-api-fastapi-eval` — FastAPI Worker Task Tile

- **Category:** `API & Database`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-shp-seat-proration` — Seat Proration Summary Box

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-vat-field-box` — B2B Tax & VAT Exemption Box

- **Category:** `Commerce`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-shp-annual-card` — Annual Discount Tier Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-enterprise-sla` — Enterprise SLA Quote Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-overage-notice` — Usage Overage Rate Card

- **Category:** `Commerce`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-shp-trial-badge` — Free Trial Days Left Pill

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-shp-dunning-bar` — Past-Due Payment Alert Bar

- **Category:** `Commerce`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-shp-credit-balance` — Account Credit Balance Tile

- **Category:** `Commerce`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-shp-portal-cta` — Manage Billing Portal Btn

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-invoice-receipt` — Printable Invoice Block

- **Category:** `Commerce`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ent-shp-bundle-sku` — Hardware + Cloud Bundle Card

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-seat-stepper` — Team Seats Counter Row

- **Category:** `Commerce`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `ent-shp-currency-pill` — Multi-Currency Price Tag

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-shp-sla-addon` — Priority Support Add-On

- **Category:** `Commerce`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `ent-shp-refund-window` — 30-Day Refund Guarantee Note

- **Category:** `Commerce`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-shp-upsell-banner` — Quota Upgrade Prompt Box

- **Category:** `Commerce`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-shp-checkout-trust` — Encrypted Checkout Note

- **Category:** `Commerce`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `ent-shp-renewal-chip` — Next Renewal Date Chip

- **Category:** `Commerce`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-sec-sso-saml-card` — Enterprise SAML SSO Card

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-mfa-enroll` — TOTP Authenticator Enroll Box

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `ent-sec-recovery-codes` — Backup Recovery Codes Box

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `ent-sec-api-key-row` — Scoped API Key Display Row

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `ent-sec-session-row` — Active Device Session Card

- **Category:** `Auth & Security`
- **Icon Token:** `desktop`
- **Root Tag:** `<div>`

#### `ent-sec-cookie-matrix` — Granular Privacy Matrix

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-gdpr-box` — GDPR Self-Export Card

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-rbac-role-chip` — RBAC Role Assignment Pill

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `ent-sec-audit-badge` — Audit Trail Active Pill

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-csp-report-card` — Strict CSP Policy Card

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-turnstile-box` — Turnstile Bot Check Slot

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-sec-passkey-list` — Registered Passkeys List

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `ent-sec-ip-policy-box` — IP Allowlist Guard Notice

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `ent-sec-rate-limit-pill` — API Rate-Limit Status Pill

- **Category:** `Auth & Security`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-sec-revoke-all-btn` — Revoke All Sessions Button

- **Category:** `Auth & Security`
- **Icon Token:** `unlock`
- **Root Tag:** `<div>`

#### `ent-sec-incident-box` — Security Advisory Notice

- **Category:** `Auth & Security`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-soc-case-study` — Customer Case Study Card

- **Category:** `Social & Content`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `ent-soc-toc-widget` — Article Table of Contents

- **Category:** `Social & Content`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ent-soc-reading-pill` — Estimated Reading Time Chip

- **Category:** `Social & Content`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-soc-cms-article` — Headless CMS Entry Card

- **Category:** `Social & Content`
- **Icon Token:** `paragraph`
- **Root Tag:** `<div>`

#### `ent-soc-release-entry` — Changelog Release Entry

- **Category:** `Social & Content`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `ent-soc-speaker-tile` — Conference Speaker Tile

- **Category:** `Social & Content`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `ent-soc-webinar-card` — Live Workshop Card

- **Category:** `Social & Content`
- **Icon Token:** `video`
- **Root Tag:** `<div>`

#### `ent-soc-press-quote` — Editorial Review Excerpt

- **Category:** `Social & Content`
- **Icon Token:** `quote`
- **Root Tag:** `<div>`

#### `ent-soc-doc-feedback` — Was This Helpful Prompt

- **Category:** `Social & Content`
- **Icon Token:** `help`
- **Root Tag:** `<div>`

#### `ent-soc-thread-reply` — Nested Comment Reply Row

- **Category:** `Social & Content`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `ent-soc-tag-filter` — Editorial Tag Filter Row

- **Category:** `Social & Content`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `ent-soc-author-strip` — Byline & Verified Date Row

- **Category:** `Social & Content`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `ent-soc-archive-month` — Monthly Archive Link Tile

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `ent-soc-cta-digest` — Quarterly Engineering Digest

- **Category:** `Social & Content`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `ent-plt-cal-day-slot` — Bookable 30-Min Time Slot

- **Category:** `Platforms & Apps`
- **Icon Token:** `button`
- **Root Tag:** `<div>`

#### `ent-plt-cal-summary` — Booking Confirmation Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `ent-plt-crm-deal-card` — Kanban Deal Stage Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `card`
- **Root Tag:** `<div>`

#### `ent-plt-sla-ticket-card` — Priority Ticket Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-plt-status-region` — Edge Region Uptime Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-plt-pwa-offline` — Offline Mode Status Pill

- **Category:** `Platforms & Apps`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-plt-collab-pill` — Live Tab Sync Status Pill

- **Category:** `Platforms & Apps`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `ent-plt-wf-node-card` — Workflow Step Status Tile

- **Category:** `Platforms & Apps`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `ent-plt-dlq-counter` — Offline Retry Queue Pill

- **Category:** `Platforms & Apps`
- **Icon Token:** `cloud-upload`
- **Root Tag:** `<div>`

#### `ent-plt-dns-txt-row` — DNS TXT Verification Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-plt-mail-dkim` — Email SPF / DKIM Check Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `mail`
- **Root Tag:** `<div>`

#### `ent-plt-store-pickup` — Pickup Window Selector

- **Category:** `Platforms & Apps`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `ent-plt-reader-chapter` — Book Chapter Nav Footer

- **Category:** `Platforms & Apps`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `ent-plt-search-facet` — Search Filter Sidebar Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `ent-plt-inbox-thread` — Support Thread Preview Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `message`
- **Root Tag:** `<div>`

#### `ent-plt-incident-row` — Status Incident Timeline Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `ent-ai-guardrail-pill` — PII Redaction Active Pill

- **Category:** `AI & LLM`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-ai-eval-score` — Prompt Eval Accuracy Card

- **Category:** `AI & LLM`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-ai-model-picker` — BYOK Model Endpoint Select

- **Category:** `AI & LLM`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `ent-ai-citation-card` — Grounded Source Citation Box

- **Category:** `AI & LLM`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `ent-ai-stream-holder` — Streaming Output Stage

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `ent-ai-cost-budget` — Daily Session Token Budget

- **Category:** `AI & LLM`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `ent-ai-system-preset` — System Prompt Preset Box

- **Category:** `AI & LLM`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ent-ai-rag-chunk` — Indexed Document Snippet

- **Category:** `AI & LLM`
- **Icon Token:** `files`
- **Root Tag:** `<div>`

#### `ent-ai-feedback-row` — Model Output Rating Strip

- **Category:** `AI & LLM`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `ent-ai-retry-banner` — Rate Limit Cooldown Notice

- **Category:** `AI & LLM`
- **Icon Token:** `alert`
- **Root Tag:** `<div>`

#### `ent-ai-export-chat` — Export Transcript Markdown

- **Category:** `AI & LLM`
- **Icon Token:** `export`
- **Root Tag:** `<div>`

#### `ent-ai-optout-toggle` — Local-Only No-Send Notice

- **Category:** `AI & LLM`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `ent-kit-token-swatch` — Design Token Color Chip

- **Category:** `Builder Kit`
- **Icon Token:** `surface`
- **Root Tag:** `<div>`

#### `ent-kit-cmp-slot` — Synced Component Container

- **Category:** `Builder Kit`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `ent-kit-seo-preview` — Search Snippet Preview Box

- **Category:** `Builder Kit`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `ent-kit-sitemap-list` — Published Routes List Box

- **Category:** `Builder Kit`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-kit-grid-preset` — 12-Column Architectural Row

- **Category:** `Builder Kit`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `ent-kit-snapshot-card` — Version Checkpoint Note

- **Category:** `Builder Kit`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `ent-kit-readiness-tile` — WCAG & SEO Audit Badge

- **Category:** `Builder Kit`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-kit-cms-schema` — CMS Fields Mapping Row

- **Category:** `Builder Kit`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `ent-kit-layer-callout` — Canvas Structure Guide Box

- **Category:** `Builder Kit`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `ent-kit-redirect-row` — Static 301 Redirect Summary

- **Category:** `Builder Kit`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `ent-med-diagram-frame` — Architecture Diagram Card

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `ent-med-showcase-shot` — Product Frame with Fallback

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `ent-med-aspect-16x9` — 16:9 Responsive Media Box

- **Category:** `Media`
- **Icon Token:** `video`
- **Root Tag:** `<div>`

#### `ent-med-avatar-row` — Team Member Portrait Card

- **Category:** `Media`
- **Icon Token:** `avatar`
- **Root Tag:** `<div>`

#### `ent-med-gallery-duo` — Side-by-Side Visual Pair

- **Category:** `Media`
- **Icon Token:** `grid-2`
- **Root Tag:** `<div>`

#### `ent-med-video-poster` — Deferred Video Poster Tile

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `ent-med-audio-brief` — Audio Briefing Note Card

- **Category:** `Media`
- **Icon Token:** `audio`
- **Root Tag:** `<div>`

#### `ent-med-brand-mark` — Borderless SVG Brand Tile

- **Category:** `Media`
- **Icon Token:** `svg-box`
- **Root Tag:** `<div>`

#### `ent-med-press-kit-row` — Press Asset Download Row

- **Category:** `Media`
- **Icon Token:** `export`
- **Root Tag:** `<div>`

#### `ent-med-dimension-tag` — Image Resolution Meta Pill

- **Category:** `Media`
- **Icon Token:** `badge`
- **Root Tag:** `<div>`

#### `ent-nav-mega-col` — Multi-Link Nav Column

- **Category:** `Navigation`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ent-nav-crumb-schema` — Breadcrumb Schema Row

- **Category:** `Navigation`
- **Icon Token:** `breadcrumbs`
- **Root Tag:** `<div>`

#### `ent-nav-pager-bar` — Numbered Table Pagination

- **Category:** `Navigation`
- **Icon Token:** `pagination`
- **Root Tag:** `<div>`

#### `ent-nav-env-switcher` — Environment Route Switch

- **Category:** `Navigation`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-nav-sticky-toc` — Right-Rail Docs TOC Box

- **Category:** `Navigation`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `ent-nav-back-top` — Back to Top Anchor Link

- **Category:** `Navigation`
- **Icon Token:** `up`
- **Root Tag:** `<div>`

#### `ent-nav-skip-main` — WCAG Skip Navigation Link

- **Category:** `Navigation`
- **Icon Token:** `link`
- **Root Tag:** `<div>`

#### `ent-nav-status-page` — External System Status Link

- **Category:** `Navigation`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-nav-quick-links` — Footer Utility Link Strip

- **Category:** `Navigation`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `ent-nav-locale-bar` — Language Selector Strip

- **Category:** `Navigation`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `ent-nav-version-link` — Versioned Docs Link Pill

- **Category:** `Navigation`
- **Icon Token:** `changelog`
- **Root Tag:** `<div>`

#### `ent-nav-anchor-index` — Section Index Pill Row

- **Category:** `Navigation`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `ent-cod-robots-txt` — robots.txt Policy Snippet

- **Category:** `Code`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ent-cod-redirects` — Cloudflare _redirects Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `ent-cod-json-ld` — Schema.org JSON-LD Sample

- **Category:** `Code`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ent-cod-tokens-css` — Design Tokens CSS Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `ent-cod-cms-json` — Static CMS JSON Payload

- **Category:** `Code`
- **Icon Token:** `code`
- **Root Tag:** `<div>`

#### `ent-cod-wrangler-d1` — Wrangler D1 & R2 Config

- **Category:** `Code`
- **Icon Token:** `server`
- **Root Tag:** `<div>`

#### `ent-cod-csp-strict` — Strict CSP _headers Block

- **Category:** `Code`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `ent-cod-webhook-hmac` — Webhook Signature Header

- **Category:** `Code`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `ent-cod-postgres-idx` — Postgres Composite Index SQL

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `ent-cod-docker-multi` — Minimal Nginx Dockerfile

- **Category:** `Code`
- **Icon Token:** `terminal`
- **Root Tag:** `<div>`

#### `u-mot-r-fade-up` — Scroll Fade-Up Reveal

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-fade-down` — Scroll Fade-Down Reveal

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-slide-left` — Scroll Slide-Left Item

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-slide-right` — Scroll Slide-Right Item

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-zoom-in` — Scroll Scale Reveal

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-stagger-tile` — Staggered Grid Tile

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-parallax-frame` — Parallax Media Container

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-sticky-card` — Sticky Pinned Narrative Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-tilt-surface` — 3D Pointer Tilt Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-hover-border-glow` — Hairline Rim Lift Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-clip-curtain` — Horizontal Curtain Reveal

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-dock-floating` — Floating Bottom Action Dock

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-accordion-spring` — Collapsible Smooth Drawer

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-modal-scale-box` — Scale-In Overlay Box

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-skeleton-card` — Loading Shimmer Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-tooltip-popover` — Hover Reference Popover

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-hero-kinetic` — Kinetic Display Wrapper

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-split-pane-reveal` — Split Column Entrance

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-carousel-slide` — Scroll-Snap Gallery Slide

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-r-view-transition-card` — Page Transition Link Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-uptime` — Animated Uptime Counter

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-latency` — Animated Edge Latency

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-users` — Animated Member Counter

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-orders` — Animated Orders Counter

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-domains` — Registered Domains Ticker

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-chapters` — Published Chapters Count

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-threads` — Resolved Forum Threads

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-coins` — Distributed Reward Coins

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-commits` — Deployments This Week

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-score` — Accessibility Audit Score

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-conversion` — Checkout Completion Rate

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-retention` — Cohort 90-Day Retention

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-queries` — Queries Per Second

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-storage` — Asset Bundle Size

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-c-cnt-sla` — Incident Resolution Mean

- **Category:** `Motion & Scroll`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-scroll` — Top Scroll Reading Gauge

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-checkout` — Checkout Step Progress

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-course` — Course Completion Meter

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-chapter` — Book Chapter Progress

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-quota` — Storage Quota Utilization

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-goal` — Fundraising Goal Track

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-upload` — Media Upload Meter

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-sla` — SLA Budget Remaining

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-onboarding` — Workspace Setup Progress

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-streak` — Weekly Writing Target

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-sync` — Offline Outbox Sync Bar

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-p-prog-ssl` — TLS Renewal Window Bar

- **Category:** `Motion & Scroll`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-stack` — Tech Architecture Marquee

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-metrics` — Live Telemetry Ticker

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-topics` — Editorial Topics Strip

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-currencies` — FX Currencies Strip

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-tlds` — Registrar TLD Rates Strip

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-releases` — Release Changelog Marquee

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-security` — Compliance Standards Track

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-m-marq-integrations` — Connector Protocols Track

- **Category:** `Motion & Scroll`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-mot-cmp-cmp-before-after` — Before/After Visual Slider

- **Category:** `Motion & Scroll`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-mot-cmp-cmp-scroll-speed` — Parallax Speed Scrubber

- **Category:** `Motion & Scroll`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-mot-cmp-cmp-blur-intensity` — Glass Blur Intensity Range

- **Category:** `Motion & Scroll`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-mot-cmp-cmp-font-scale` — Typography Measure Slider

- **Category:** `Motion & Scroll`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-mot-cmp-cmp-radius-scale` — Corner Radius Scale Range

- **Category:** `Motion & Scroll`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-inbound` — Inbound Enterprise Deal

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-qualified` — Qualified Opportunity Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-proposal` — Proposal Review Deal Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-negotiation` — Contract Redline Deal Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-closed-won` — Closed Won Deal Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-deal-renewal` — Annual Renewal Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-lead-hot` — High-Intent Lead Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-lead-trial` — Active Trial Account Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-lead-partner` — Partner Referral Lead

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-ticket-p1` — Priority P1 Support Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-ticket-billing` — Billing Adjustment Ticket

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-ticket-feature` — Customer Feature Request

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-acct-vip` — Strategic Account Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-acct-risk` — At-Risk Renewal Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-contact-dm` — Decision Maker Contact Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-contact-finance` — Procurement Contact Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-seq-step1` — Outreach Sequence Step 1

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-seq-step2` — Outreach Sequence Step 2

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-quote-draft` — Custom Quote Draft #Q-108

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-d-contract-signed` — Executed MSA Record

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-mrr` — Monthly Recurring Revenue

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-pipeline` — Open Weighted Pipeline

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-winrate` — Opportunity Win Rate

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-acv` — Average Contract Value

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-ndr` — Net Dollar Retention

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-cycle` — Median Sales Cycle

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-csat` — Support CSAT Rating

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-frt` — First Response Time

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-churn` — Monthly Logo Churn

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-cac` — Blended Payback Window

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-leads` — Qualified Leads (30d)

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-quota` — Team Quota Attainment

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-nps` — Account NPS Score

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-meetings` — Booked Discovery Calls

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-k-kpi-upsells` — Expansion Upgrades

- **Category:** `CRM & Pipelines`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-crm-a-act-call` — Logged Discovery Call

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-email` — Sent Custom Pricing Quote

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-meeting` — Technical Architecture Review

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-note` — Pinned Account Context Note

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-stage` — Stage Moved to Proposal

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-task` — Follow-Up Task Due

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-support` — Escalation Resolved

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-invoice` — Invoice Paid via Wire

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-seat` — Added 12 Team Seats

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-renewal` — Renewal Reminder Dispatched

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-health` — Account Health Recalculated

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-demo` — Recorded Product Walkthrough

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-tag` — Tagged Priority Vertical

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-webhook` — Synced CRM Lead via Webhook

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-a-act-export` — Exported Q3 Pipeline Report

- **Category:** `CRM & Pipelines`
- **Icon Token:** `info-circle`
- **Root Tag:** `<div>`

#### `u-crm-f-form-lead-capture` — Lead Intake Quick Row

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-note-add` — Timeline Note Quick Add

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-deal-search` — Pipeline Filter Search

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-ticket-create` — Support Ticket Quick Row

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-sequence-enroll` — Add Contact to Sequence

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-csat-comment` — Post-Support Feedback Box

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-crm-tag` — Quick Tag Assignment Input

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-meeting-link` — Book Consultation Slot

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-quote-calc` — Custom Seat Quote Input

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-import-csv` — CSV Paste Import Field

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-owner-assign` — Owner Routing Override

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-territory-zip` — Territory Lookup Field

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-contract-signer` — Contract Signer Input

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-escalation-note` — P1 Escalation Reason Field

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-crm-f-form-renewal-opt` — Renewal Preference Note

- **Category:** `CRM & Pipelines`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-a` — DNS A Record (Apex IPv4)

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-aaaa` — DNS AAAA Record (IPv6)

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-cname` — DNS CNAME Subdomain Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-mx1` — DNS MX Primary Mail Exchange

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-mx2` — DNS MX Backup Mail Exchange

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-txt-spf` — DNS TXT SPF Policy Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-txt-dmarc` — DNS TXT DMARC Rule Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-txt-dkim` — DNS TXT DKIM Selector Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-srv` — DNS SRV Service Locator

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-caa` — DNS CAA Cert Authority Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-ns1` — Authoritative NS1 Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-ns2` — Authoritative NS2 Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-wildcard` — Wildcard *.Subdomain Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-verify` — Domain Ownership TXT Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-ptr` — Reverse PTR Pointer Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-redirect` — HTTP 301 Forward Rule Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-api-sub` — API Subdomain Origin Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-cdn-sub` — Assets CDN Subdomain Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-stage-sub` — Staging Preview Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-r-rec-mail-sub` — Custom Webmail Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-single` — Domain Name Availability Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-bulk` — Bulk Domain Check Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-transfer` — Domain Transfer Auth Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-whois` — WHOIS / RDAP Lookup Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-dns-prop` — Global Propagation Probe Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-ssl` — TLS Certificate Inspector Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-spf` — Email Auth (SPF/DMARC) Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-subdomain` — Create Subdomain Input Row

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-nameserver` — Update Nameservers Form Row

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-s-lookup-purge` — Purge Edge Cache URL Bar

- **Category:** `Domains & DNS`
- **Icon Token:** `search`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-tls13` — TLS 1.3 Certificate

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-hsts` — HSTS Preload Header

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-dnssec` — DNSSEC Signing (DS)

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-lock` — Registrar Transfer Lock

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-whois` — WHOIS Contact Privacy

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-autorenew` — Domain Auto-Renewal

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-flatten` — Apex CNAME Flattening

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-wildcard` — Wildcard Edge Cert (*.host)

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-dmarc` — DMARC Quarantine Policy

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-anycast` — Anycast Edge Routing

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-http3` — HTTP/3 & QUIC Transport

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-caa` — CAA Issuer Restriction

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-ipv6` — Dual-Stack IPv6 Ready

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-failover` — Origin Failover Health

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-dns-b-ssl-zone-ok` — Zone Syntax Validation

- **Category:** `Domains & DNS`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-usd-eur` — USD to EUR Converter Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-usd-gbp` — USD to GBP Converter Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-usd-jpy` — USD to JPY Converter Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-usd-php` — USD to PHP Converter Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-eur-usd` — EUR to USD Settlement Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-tax-vat` — EU VAT Estimator Row

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-tax-sales` — US State Sales Tax Row

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-margin` — Gross Margin Readout Box

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-proration` — Seat Upgrade Proration Row

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-split` — Creator Payout Split Row

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-escrow` — Milestone Escrow Balance

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-installment` — 4x Zero-Interest Split Row

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-compound` — Treasury Yield Projection

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-fee` — Settlement Processing Fee

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-fx-fx-refund` — Proportional Refund Credit

- **Category:** `Finance & Currency`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-wallet` — Site Coin Balance

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-reward` — Loyalty Points Chip

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-voucher` — Store Credit Balance

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-gold` — Gold Tier Cashback

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-reading` — Reader Appreciation Tokens

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-escrow` — Escrow Release Chip

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-referral` — Referral Bonus Credit

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-gift` — Gift Balance Remaining

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-streak` — Daily Check-In Bonus

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-payout` — Pending Creator Payout

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-tax-id` — Verified Tax ID Badge

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-currency` — Display Currency Badge

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-annual` — Annual Savings Tag

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-free-ship` — Free Shipping Threshold

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-coin-coin-verified` — Hosted PCI-Safe Checkout

- **Category:** `Finance & Currency`
- **Icon Token:** `star`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-chair` — Architectural Task Chair

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-desk` — Solid Ash Studio Desk

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-lamp` — Anodized Aluminum Desk Lamp

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-pack` — Minimalist UI Kit License

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-keycap` — Monochrome Keycap Set

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-audio` — Reference Studio Monitors

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-plan-pro` — Team Pro Subscription (10 Seats)

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-domain-com` — .com Domain Registration (1 Yr)

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-domain-dev` — .dev Domain Registration (1 Yr)

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-ebook` — Local-First Systems Handbook

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-coin-pack` — 500 Creator Support Coins

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-workshop` — Full-Stack Security Workshop

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-gift-50` — Digital Gift Voucher ($50)

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-ship-express` — Express Courier Upgrade

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-shop-sku-care-plus` — Extended 3-Year Hardware Care

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-license` — Annual Platform Seat License (x12)

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-domain` — Domain Registration & DNSSEC (.dev)

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-storage` — Asset Object Storage (250 GB)

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-support` — Priority SLA Support Add-On

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-tax` — Estimated VAT / Regional Tax

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-discount` — Annual Commitment Credit (-15%)

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-shipping` — Insured Courier Delivery

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-subtotal` — Order Subtotal Before Tax

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-grand` — Invoice Total Due

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-fin-inv-inv-paid` — Payment Settled (Hosted Checkout)

- **Category:** `Finance & Currency`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-pricing` — Pricing Tier Feature Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-compat` — Browser & Runtime Support Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-sla` — Service Availability SLA Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-api-endpoints` — REST Endpoint Reference Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-shipping` — Regional Shipping Rate Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-tld-pricing` — Domain TLD Renewal Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-fx-rates` — Cross-Currency FX Rate Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-compliance` — Security Controls Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-shortcuts` — Keyboard Shortcuts Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-breakpoints` — Responsive Viewport Breakpoints Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-db-adapters` — Database Adapter Feature Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-webhook-log` — Webhook Delivery Status Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-inventory` — Warehouse Stock SKU Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-quota` — Plan Resource Limits Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-g-mat-schedule` — On-Call Rotation Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-pages` — Pages & Layout Editing Permission

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-logic` — Visual Logic Publishing Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-billing` — Billing & Invoice Admin Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-domains` — DNS & Domain Management Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-secrets` — API Keys & Secrets Rotation Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-cms` — CMS Collection Write Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-audit` — Security Audit Log Read Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-ai` — AI Assistant Action Permissions

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-export` — Encrypted Archive Export Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-members` — Team Member Invite & Role Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-crm-deals` — CRM Pipeline Edit Permission

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-support` — Customer Ticket Escalation Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-commerce` — Catalog & Inventory Write Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-chrome` — UI Chrome & Palette Lock Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-r-rbac-deploy` — Production Publish Gate Scope

- **Category:** `Matrices & Grids`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-jan` — January Retention Cohort Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-feb` — February Retention Cohort Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-mar` — March Retention Cohort Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-traffic` — Hourly Traffic Intensity Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-latency` — Regional Edge Latency Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-errors` — HTTP Status Error Heatmap

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-reading` — Story Completion Funnel Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-chapters` — Chapter Drop-Off Heatmap

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-sla-q1` — Q1 Uptime Heatmap Row

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-mat-h-heat-sales` — Pipeline Velocity Quartiles

- **Category:** `Matrices & Grids`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `u-sec-btn-passkey` — Sign in with Hardware Passkey

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-magic-link` — Email Me a One-Time Sign-In Link

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-sso-saml` — Continue with Enterprise SAML SSO

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-sso-oidc` — Continue with OpenID Connect

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-totp-verify` — Verify 6-Digit Authenticator Code

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-revoke-sessions` — Sign Out All Other Devices

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-rotate-key` — Generate Scoped Read/Write Key

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-export-gdpr` — Download My Account Data (.json)

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-unlock-passcode` — Open Protected Page Content

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-btn-consent-accept` — Save Privacy Preferences

- **Category:** `Auth & Security`
- **Icon Token:** `key`
- **Root Tag:** `<div>`

#### `u-sec-row-key-prod` — Production Read/Write Token

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-key-ci` — CI/CD Deployment Token

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-key-wh` — Webhook Signing Secret (HMAC)

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-epp-code` — Domain EPP Transfer Authorization

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-totp-secret` — Authenticator Manual Setup Key

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-recovery-1` — Backup Recovery Code #1

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-ip-cidr` — Allowed Office CIDR Range

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-csp-nonce` — CSP Strict Script Policy Digest

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-tls-fp` — SHA-256 Certificate Pin Fingerprint

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-row-session-id` — Current Device Session Fingerprints

- **Category:** `Auth & Security`
- **Icon Token:** `lock`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-read` — Scope: read:collections

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-write` — Scope: write:stories

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-admin` — Role: Workspace Owner

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-csrf` — CSRF Double-Submit Guard

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-ratelimit` — Rate Limit: 60 req/min

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-hsts` — HSTS max-age=31536000

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-samesite` — Cookie: HttpOnly; SameSite=Strict

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-xframe` — X-Frame-Options: DENY

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-turnstile` — Bot Challenge Verification

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-sec-chip-scope-aes` — AES-256-GCM Encrypted Archive

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-media-p-pod-ep1` — Podcast Ep. 12: Local-First Sync

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-pod-ep2` — Podcast Ep. 13: Readable Typography

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-audio-narration` — Narrated Story Audio Bar

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-chapter-audio` — Serialized Chapter Audiobook Strip

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-lesson-video` — Course Walkthrough Video Row

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-demo-clip` — Product Feature Clip Controls

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-voice-note` — Forum Thread Voice Note

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-ambient-focus` — Writing Room Ambient Loop

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-webinar-replay` — Quarterly Architecture Replay

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-media-p-changelog-clip` — Release Highlight Preview

- **Category:** `Media`
- **Icon Token:** `play`
- **Root Tag:** `<div>`

#### `u-code-b-nginx-vhost` — Nginx Multi-Domain Server Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-caddy-file` — Caddy Automatic TLS Config

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-headers-csp` — Security _headers Policy File

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-sqlite-schema` — SQLite Collection Schema SQL

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-postgres-rls` — Postgres Row-Level Security SQL

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-edge-worker` — Edge Worker JSON Handler

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-dockerfile` — Static Site Containerfile

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-github-ci` — Static Build Workflow YAML

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-robots-txt` — Search Crawler robots.txt Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-custom-sb-css` — Custom Scrollbar CSS Snippet

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-scroll-obs-js` — Scroll Reveal Observer JS Snippet

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-palette-vars` — Palette CSS Variables Snippet

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-jsonld-article` — Article JSON-LD Schema Snippet

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-sitemap-xml` — XML Sitemap Entry Block

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-code-b-api-curl` — API Endpoint Request Example

- **Category:** `Code`
- **Icon Token:** `code-snippet`
- **Root Tag:** `<div>`

#### `u-api-w-stories-feed` — Stories Collection Endpoint

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-forum-feed` — Forum Threads Endpoint

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-books-feed` — Serialized Books Endpoint

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-crm-deals` — CRM Deals API Connector

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-dns-zones` — DNS Zone API Connector

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-fx-rates` — Live FX Rates API Widget

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-wallet-bal` — Wallet & Coins API Card

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-cart-sync` — Persisted Cart API Widget

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-inventory-check` — Live Stock Availability API

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-health-status` — Service Health Monitor API

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-audit-stream` — Audit Log Feed Widget

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-search-index` — Instant Search Endpoint

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-webhook-status` — Webhook Delivery API Card

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-metrics-usage` — Usage & Quota API Card

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-api-w-course-prog` — Learner Progress API Card

- **Category:** `API & Database`
- **Icon Token:** `endpoint`
- **Root Tag:** `<div>`

#### `u-pub-e-essay-lead` — Featured Long-Form Essay Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-essay-digest` — Weekly Digest Issue Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-essay-pullquote` — Editorial Callout Blockquote

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-forum-pin` — Pinned Community Announcement

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-forum-solved` — Solved Q&A Thread Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-book-shelf-card` — Serialized Book Shelf Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-chapter-preview` — Chapter Excerpt Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-author-bio-box` — Author Profile Summary Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-pub-masthead` — Publication Directory Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-reading-note` — Saved Reading Highlight Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-lesson-card` — Course Module Lesson Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-faq-item-box` — Support FAQ Answer Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-changelog-note` — Product Release Summary Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-case-study` — Customer Architecture Case Card

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-pub-e-minimal-callout` — Architectural Info Callout

- **Category:** `Social & Content`
- **Icon Token:** `book`
- **Root Tag:** `<div>`

#### `u-lay-m-bento-2col` — 2-Column Asymmetric Content Pair

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-bento-3col` — 3-Column Minimal Feature Row

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-split-sidebar` — Fixed 260px Sidebar Shell

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-prose-680` — Centered 680px Prose Column

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-sticky-split` — Sticky Narrative + Scroll Column

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-header-spacer` — Hairline Horizontal Rule Divider

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-stack-tight` — Compact Vertical Stack (8px gap)

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-stack-loose` — Editorial Section Stack (32px gap)

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-grid-responsive` — Auto-Fit Card Grid (min 260px)

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-lay-m-centered-dialog` — Custom Modal Container Shell

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `u-x-nav-crumb-trail` — Breadcrumb Navigation Trail

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-toc-sticky` — Sticky Table of Contents Box

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-pager-prev-next` — Article Prev/Next Footer Pager

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-tab-underline` — Minimal Underline Tab Strip

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-pill-filter-row` — Horizontal Category Filter Bar

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-lang-switcher` — Locale Language Switcher Menu

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-version-badge-nav` — Docs Version Selector

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-mega-menu-col` — Structured Mega-Menu Column

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-mobile-drawer-list` — Mobile Navigation Stack

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-skip-to-main` — Accessible Skip-to-Main Link

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-back-to-top-btn` — Floating Back-to-Top Action

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-nav-workspace-switcher` — Multi-Workspace Menu Row

- **Category:** `Navigation`
- **Icon Token:** `layers`
- **Root Tag:** `<div>`

#### `u-x-frm-newsletter-inline` — Single-Line Newsletter Bar

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-search-cmd` — Search Input with "/" Hint

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-otp-code` — 6-Digit MFA Verification Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-coupon-bar` — Promo & Voucher Apply Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-date-range` — Analytics Date Range Input

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-url-shortener` — Custom Redirect Shortlink Bar

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-passcode-unlock` — Gated Page Passcode Form

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-waitlist-signup` — Early Access Waitlist Input

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-feedback-nps` — Quick NPS Score Comment Box

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-book-comment` — Chapter Note Composer Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-forum-reply-box` — Forum Inline Reply Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-support-lookup` — Help Center Search Bar

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-tag-create` — Tag / Topic Add Input

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-webhook-test` — Webhook URL Ping Input

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-frm-custom-url-slug` — Custom Page Route Slug Row

- **Category:** `Forms & Input`
- **Icon Token:** `form`
- **Root Tag:** `<div>`

#### `u-x-plat-cal-slot-am` — Morning Booking Slot (09:30)

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-cal-slot-pm` — Afternoon Booking Slot (14:00)

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-cal-booked` — Confirmed Calendar Booking Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-lms-module-1` — Course Module 1: Visual Layout

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-lms-quiz-q` — Interactive Lesson Check Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-lms-cert` — Completion Certificate Badge

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-job-eng` — Systems Engineer Role Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-job-design` — Product Designer Role Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-status-api` — API Gateway Operational Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-status-db` — Primary Database Operational Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-status-edge` — Global CDN Nodes Operational

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-event-keynote` — Live Workshop Session Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-dir-partner` — Agency Partner Listing Card

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-chat-inbox-row` — Support Thread Summary Row

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-plat-mail-draft-row` — Scheduled Newsletter Draft

- **Category:** `Platforms & Apps`
- **Icon Token:** `blocks`
- **Root Tag:** `<div>`

#### `u-x-ai-byok-chat` — BYOK Assistant Chat Pane

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-doc-summarize` — Article Summary Card (BYOK)

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-semantic-search` — Vector Documentation Search

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-intent-router` — Support Intent Classifier Card

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-prompt-preset` — Saved Prompt Template Pill

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-token-budget` — Session Token Cap Readout

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-code-explain` — Code Snippet Explainer Card

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-alt-gen` — Image Alt-Text Helper Card

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-seo-meta-gen` — SEO Description Helper Card

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-ai-diff-review` — Security & Diff Review Box

- **Category:** `AI & LLM`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-x-bldr-pal-swatch` — Theme Palette Swatch Row

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-viewport-toggle` — Responsive Width Switcher

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-grid-overlay` — 12-Column Alignment Guide

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-spacing-token` — Spacing Scale Reference Card

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-type-scale` — Typography Hierarchy Preview

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-export-zip-btn` — Static Bundle Export Action

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-chrome-sb-demo` — Custom Scrollbar Preview Box

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-chrome-toast-demo` — Toast Notification Preview

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-chrome-dlg-demo` — Modal Overlay Trigger Card

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-x-bldr-diag-clean-pill` — Diagnostics Status Pill

- **Category:** `Builder Kit`
- **Icon Token:** `slider`
- **Root Tag:** `<div>`

#### `u-v-crm-lead-source-attribution-pill` — Lead Source Attribution Pill

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-account-executive-scorecard` — Account Executive Scorecard

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-renewal-forecast-tile` — Renewal Forecast Tile

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-support-queue-priority-tag` — Support Queue Priority Tag

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-contract-term-badge` — Contract Term Badge

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-customer-onboarding-milestone` — Customer Onboarding Milestone

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-nps-detractor-follow-up-card` — NPS Detractor Follow-Up Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-demo-request-alert-row` — Demo Request Alert Row

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-opportunity-competitor-note` — Opportunity Competitor Note

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-account-seat-utilization-box` — Account Seat Utilization Box

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-churn-risk-alert-banner` — Churn Risk Alert Banner

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-quarter-end-close-tracker` — Quarter-End Close Tracker

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-partner-commission-row` — Partner Commission Row

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-territory-assignment-pill` — Territory Assignment Pill

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-inbound-call-disposition-card` — Inbound Call Disposition Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-email-bounce-recovery-note` — Email Bounce Recovery Note

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-lead-enrichment-status-chip` — Lead Enrichment Status Chip

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-approval-workflow-gate-card` — Approval Workflow Gate Card

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-sla-breach-escalation-pill` — SLA Breach Escalation Pill

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-crm-customer-health-trend-box` — Customer Health Trend Box

- **Category:** `CRM & Pipelines`
- **Icon Token:** `team`
- **Root Tag:** `<div>`

#### `u-v-dns-primary-apex-route` — Primary Apex Route

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-cdn-edge-cname` — CDN Edge CNAME

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-mail-verification-txt` — Mail Verification TXT

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-bimicertificate-svg-row` — BIMICertificate SVG Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-dkim-key-selector-2` — DKIM Key Selector 2

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-subdomain-blog-route` — Subdomain Blog Route

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-subdomain-forum-route` — Subdomain Forum Route

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-subdomain-storefront-route` — Subdomain Storefront Route

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-docs-portal-subdomain` — Docs Portal Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-staging-sandbox-subdomain` — Staging Sandbox Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-webhook-receiver-subdomain` — Webhook Receiver Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-status-page-subdomain` — Status Page Subdomain

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-ipv6aaaa-ingress-row` — IPv6AAAA Ingress Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-caa-strict-policy-row` — CAA Strict Policy Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-registrar-transfer-lock-row` — Registrar Transfer Lock Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-zero-ttl-failover-entry` — Zero-TTL Failover Entry

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-geo-routed-eu-node-row` — Geo-Routed EU Node Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-geo-routed-apac-node-row` — Geo-Routed APAC Node Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-internal-service-srv-row` — Internal Service SRV Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-dns-root-redirect-forwarding-row` — Root Redirect Forwarding Row

- **Category:** `Domains & DNS`
- **Icon Token:** `globe`
- **Root Tag:** `<div>`

#### `u-v-fin-multi-currency-price-tag` — Multi-Currency Price Tag

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-usd-cad-settlement-preview` — USD/CAD Settlement Preview

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-usd-aud-settlement-preview` — USD/AUD Settlement Preview

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-eur-gbp-exchange-card` — EUR/GBP Exchange Card

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-coin-reward-earn-preview` — Coin Reward Earn Preview

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-escrow-release-countdown` — Escrow Release Countdown

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-tiered-volume-discount-box` — Tiered Volume Discount Box

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-marketplace-royalty-split` — Marketplace Royalty Split

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-annual-billing-savings-row` — Annual Billing Savings Row

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-invoice-due-date-summary` — Invoice Due Date Summary

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-tax-exempt-certificate-row` — Tax-Exempt Certificate Row

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-pre-order-deposit-card` — Pre-Order Deposit Card

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-loyalty-cashback-summary` — Loyalty Cashback Summary

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-shipping-cost-estimator-box` — Shipping Cost Estimator Box

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-gift-card-balance-preview` — Gift Card Balance Preview

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-seat-proration-credit-box` — Seat Proration Credit Box

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-subscription-pause-notice` — Subscription Pause Notice

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-credit-memo-line-summary` — Credit Memo Line Summary

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-payout-bank-routing-status` — Payout Bank Routing Status

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-fin-audit-export-statement-row` — Audit Export Statement Row

- **Category:** `Finance & Currency`
- **Icon Token:** `cart`
- **Root Tag:** `<div>`

#### `u-v-mot-reveal-headline-left` — Reveal Headline Left

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-reveal-subcopy-delay-100` — Reveal Subcopy Delay-100

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-reveal-card-stagger-1` — Reveal Card Stagger-1

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-reveal-card-stagger-2` — Reveal Card Stagger-2

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-reveal-card-stagger-3` — Reveal Card Stagger-3

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-parallax-foreground-layer` — Parallax Foreground Layer

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-parallax-background-grid` — Parallax Background Grid

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-sticky-feature-caption` — Sticky Feature Caption

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-scroll-linked-metric-box` — Scroll-Linked Metric Box

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-viewport-counter-wrapper` — Viewport Counter Wrapper

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-smooth-section-divider` — Smooth Section Divider

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-kinetic-pull-quote-frame` — Kinetic Pull-Quote Frame

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-drawer-slide-container` — Drawer Slide Container

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-overlay-backdrop-fade` — Overlay Backdrop Fade

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-floating-nav-pill-shell` — Floating Nav Pill Shell

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-horizontal-snap-card` — Horizontal Snap Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-reduced-motion-safe-card` — Reduced-Motion Safe Card

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-interactive-step-highlight` — Interactive Step Highlight

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-image-caption-lift-box` — Image Caption Lift Box

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mot-footer-cta-reveal-box` — Footer CTA Reveal Box

- **Category:** `Motion & Scroll`
- **Icon Token:** `flash`
- **Root Tag:** `<div>`

#### `u-v-mat-tier-limits-matrix` — Tier Limits Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-security-controls-grid` — Security Controls Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-api-rate-quotas-matrix` — API Rate Quotas Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-browser-support-matrix` — Browser Support Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-shipping-zones-grid` — Shipping Zones Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-tld-pricing-grid` — TLD Pricing Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-compliance-standards-matrix` — Compliance Standards Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-feature-diff-matrix` — Feature Diff Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-cohort-activity-grid` — Cohort Activity Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-regional-latency-grid` — Regional Latency Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-team-shift-coverage-matrix` — Team Shift Coverage Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-inventory-sku-stock-grid` — Inventory SKU Stock Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-course-syllabus-matrix` — Course Syllabus Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-permission-roles-grid` — Permission Roles Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-webhook-events-matrix` — Webhook Events Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-export-formats-matrix` — Export Formats Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-payment-methods-matrix` — Payment Methods Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-dns-record-types-matrix` — DNS Record Types Matrix

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-error-codes-reference-grid` — Error Codes Reference Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-mat-font-scale-tokens-grid` — Font Scale Tokens Grid

- **Category:** `Matrices & Grids`
- **Icon Token:** `grid-3`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-write-domains` — Scope: write:domains

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-read-invoices` — Scope: read:invoices

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-write-crm` — Scope: write:crm

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-read-analytics` — Scope: read:analytics

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-admin-roles` — Scope: admin:roles

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-scope-publish-site` — Scope: publish:site

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-password-min-12` — Policy: Password Min 12

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-mfa-enforced` — Policy: MFA Enforced

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-idle-timeout-30m` — Policy: Idle Timeout 30m

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-ip-allowlist-on` — Policy: IP Allowlist On

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-https-strict` — Policy: HTTPS Strict

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-csp-nonce` — Policy: CSP Nonce

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-referrer-strict` — Policy: Referrer Strict

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-zero-inline-js` — Policy: Zero Inline JS

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-cookie-minimal` — Policy: Cookie Minimal

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-audit-retention-1y` — Policy: Audit Retention 1y

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-bot-check-active` — Policy: Bot Check Active

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-brute-force-lock` — Policy: Brute-Force Lock

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-token-rotation-24h` — Policy: Token Rotation 24h

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `u-v-sec-policy-backup-encrypted` — Policy: Backup Encrypted

- **Category:** `Auth & Security`
- **Icon Token:** `shield`
- **Root Tag:** `<div>`

#### `html-main` — Main Landmark (<main>)

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `html-article` — Article (<article>)

- **Category:** `Layout`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

#### `html-aside` — Aside (<aside>)

- **Category:** `Layout`
- **Icon Token:** `layout`
- **Root Tag:** `<div>`

#### `html-li` — List Item (<li>)

- **Category:** `Typography`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `html-strong` — Strong Text (<strong>)

- **Category:** `Typography`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `html-em` — Emphasis (<em>)

- **Category:** `Typography`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `html-mark` — Highlight (<mark>)

- **Category:** `Typography`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `html-summary` — Disclosure Summary (<summary>)

- **Category:** `Interactive`
- **Icon Token:** `accordion`
- **Root Tag:** `<div>`

#### `html-option` — Select Option (<option>)

- **Category:** `Forms & Input`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `html-optgroup` — Option Group (<optgroup>)

- **Category:** `Forms & Input`
- **Icon Token:** `select`
- **Root Tag:** `<div>`

#### `html-legend` — Fieldset Legend (<legend>)

- **Category:** `Forms & Input`
- **Icon Token:** `typography`
- **Root Tag:** `<div>`

#### `html-output` — Form Output (<output>)

- **Category:** `Forms & Input`
- **Icon Token:** `metric`
- **Root Tag:** `<div>`

#### `html-datalist` — Input Datalist (<datalist>)

- **Category:** `Forms & Input`
- **Icon Token:** `list`
- **Root Tag:** `<div>`

#### `html-thead` — Table Head (<thead>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-tbody` — Table Body (<tbody>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-tfoot` — Table Foot (<tfoot>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-tr` — Table Row (<tr>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-th` — Table Header Cell (<th>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-td` — Table Data Cell (<td>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-caption` — Table Caption (<caption>)

- **Category:** `Data & Charts`
- **Icon Token:** `table`
- **Root Tag:** `<div>`

#### `html-figcaption` — Figure Caption (<figcaption>)

- **Category:** `Media`
- **Icon Token:** `figure`
- **Root Tag:** `<div>`

#### `html-picture` — Picture Container (<picture>)

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `html-source` — Media Source (<source>)

- **Category:** `Media`
- **Icon Token:** `image`
- **Root Tag:** `<div>`

#### `html-canvas` — HTML5 Canvas (<canvas>)

- **Category:** `Media`
- **Icon Token:** `chart`
- **Root Tag:** `<div>`

#### `html-dialog` — Native Dialog (<dialog>)

- **Category:** `Interactive`
- **Icon Token:** `container`
- **Root Tag:** `<div>`

---

## 15. Kaalon Studio Section Catalog

Total Sections Registered: **298**

| Section ID | Label | Category | Description |
| --- | --- | --- | --- |
| `navbar-pro` | Navigation Bar | Navigation |  |
| `navbar-centered` | Centered Header | Navigation |  |
| `hero-centered` | Centered Hero | Hero |  |
| `hero-split` | Split Hero | Hero |  |
| `features-2col` | 2-Col Feature Grid | Content |  |
| `features-3col` | 3-Col Feature Grid | Content |  |
| `bento-grid` | Asymmetric 2+1 Grid | Content |  |
| `media-split` | Media & Copy Split | Content |  |
| `steps-timeline` | Workflow Steps | Content |  |
| `gallery-grid` | Media Gallery Grid | Content |  |
| `stats-strip` | Metrics Strip | Proof & Data |  |
| `testimonial-grid` | Quote Cards | Proof & Data |  |
| `pricing-tiers` | Comparison Tiers | Proof & Data |  |
| `comparison-table` | Spec Table Section | Proof & Data |  |
| `faq-stack` | FAQ Accordion | Forms & CTA |  |
| `contact-split` | Contact & Form | Forms & CTA |  |
| `newsletter-band` | Subscribe Row | Forms & CTA |  |
| `cta-band` | Action Band | Forms & CTA |  |
| `team-grid` | Team Members Grid | Content |  |
| `changelog-list` | Release Changelog | Content |  |
| `logo-cloud` | Partner Logo Strip | Proof & Data |  |
| `cta-split` | Split CTA Banner | Forms & CTA |  |
| `sidebar-shell` | App Sidebar & Shell | Navigation |  |
| `showcase-product` | Hardware Showcase Hero | Hero |  |
| `search-portal` | Centered Search Portal | Hero |  |
| `dashboard-analytics` | Analytics Dashboard | SaaS & Dashboard |  |
| `control-panel` | Admin Control Panel | SaaS & Dashboard |  |
| `user-management-table` | Member Roles Table | SaaS & Dashboard |  |
| `chat-workspace` | Prompt & Chat Thread (BYOK) | SaaS & Dashboard |  |
| `auth-login` | Login Form Card | Auth & Account |  |
| `auth-signup` | Create Account Card | Auth & Account |  |
| `store-product-grid` | Commerce Store Grid | Commerce & Shop |  |
| `checkout-summary` | Cart & Order Checkout | Commerce & Shop |  |
| `footer-columns` | Structured Footer | Footer |  |
| `scroll-3d-stage` | 3D Scroll Perspective Stage | 3D & Motion |  |
| `parallax-depth-hero` | Parallax Depth Hero | 3D & Motion |  |
| `payment-checkout-full` | Payment & Promo Checkout | Payments & Members |  |
| `donation-campaign` | Donation & Sponsor Block | Payments & Members |  |
| `discount-offer-banner` | Discount & Coupon Strip | Payments & Members |  |
| `membership-tiers` | Membership Plans & Perks | Payments & Members |  |
| `private-content-lock` | Private Access & Member Lock | Payments & Members |  |
| `social-profile-header` | Social Profile Header | Social & Community |  |
| `social-feed-composer` | Social Feed & Post Composer | Social & Community |  |
| `social-story-bar` | Story & Highlight Strip | Social & Community |  |
| `social-dm-inbox` | Direct Messages & Threads | Social & Community |  |
| `math-paper-section` | Mathematical Formula & Theorem | Math & Data |  |
| `math-calculator-section` | Interactive Formula Calculator | Math & Data |  |
| `data-entry-form` | Structured Data Entry Form | Math & Data |  |
| `email-contact-hub` | Email Relay & Message Builder | Math & Data |  |
| `live-matrix-dashboard` | Live Data Matrix & Telemetry | Math & Data |  |
| `api-webhook-console` | API Endpoint & Webhook Tester | Math & Data |  |
| `video-cinema-section` | Video & YouTube Showcase | Media & Embeds |  |
| `media-masonry-gallery` | Responsive Media Gallery | Media & Embeds |  |
| `custom-dialog-showcase` | Custom Dialog & Modal Section | Media & Embeds |  |
| `anchor-sticky-nav` | Sticky Section Anchor Strip | Navigation |  |
| `multi-page-directory` | Multi-Page Sitemap Hub | Navigation |  |
| `hover-box-showcase` | Hovering Cards & Reveal Grid | 3D & Motion |  |
| `floating-cta-dock` | Floating Corner Widget | Forms & CTA |  |
| `bento-feature-mosaic` | Asymmetric Feature Grid | Content |  |
| `comparison-matrix` | Plan Comparison Table | Proof & Data |  |
| `timeline-roadmap` | Release Milestone Roadmap | Content |  |
| `split-media-story` | Split Media & Spec List | Media & Embeds |  |
| `faq-two-column` | Two-Column FAQ Hub | Content |  |
| `announcement-floating-bar` | Floating Notice Bar | Navigation |  |
| `nav-split-utility` | Utility Top Navigation | Navigation |  |
| `nav-docs-search-bar` | Docs Header Bar | Navigation |  |
| `nav-storefront-bar` | Storefront Header | Navigation |  |
| `nav-saas-console` | SaaS Console Header | Navigation |  |
| `nav-agency-minimal` | Minimal Studio Bar | Navigation |  |
| `nav-transparent-overlay` | Glass Overlay Header | Navigation |  |
| `hero-cli-launch` | Developer CLI Hero | Hero |  |
| `hero-api-platform` | API Infrastructure Hero | Hero |  |
| `hero-commerce-flagship` | Catalog Flagship Hero | Hero |  |
| `hero-laravel-stack` | Laravel App Starter Hero | Hero |  |
| `hero-ruby-rails-stack` | Ruby on Rails Starter Hero | Hero |  |
| `hero-three-pillars` | Hero With Three Tracks | Hero |  |
| `hero-release-spotlight` | Release v1.3.0 Spotlight | Hero |  |
| `api-supabase-starter` | Supabase Connected Dashboard | API & Database |  |
| `api-firebase-suite` | Firebase Connected Grid | API & Database |  |
| `api-rest-inspector` | REST API Live Consumer | API & Database |  |
| `api-webhook-tester` | Webhook & Event Sender | API & Database |  |
| `api-graphql-explorer` | GraphQL Schema Section | API & Database |  |
| `api-websocket-telemetry` | WebSocket Live Ticker Row | API & Database |  |
| `api-php-endpoint-form` | PHP Handler Form Section | API & Database |  |
| `api-laravel-route-form` | Laravel Controller Form | API & Database |  |
| `api-ruby-rails-form` | Ruby on Rails Form Section | API & Database |  |
| `api-local-db-desktop` | Desktop Local Database Suite | API & Database |  |
| `saas-kpi-overview` | Analytics KPI Strip | SaaS & Dashboard |  |
| `saas-feature-bento` | Modular Capabilities Bento | SaaS & Dashboard |  |
| `saas-pricing-3tier` | Three-Tier SaaS Pricing | SaaS & Dashboard |  |
| `saas-audit-activity` | Recent Audit Events | SaaS & Dashboard |  |
| `saas-team-roster` | Team Roles & Access Grid | SaaS & Dashboard |  |
| `saas-workspace-create` | Create Workspace Wizard | SaaS & Dashboard |  |
| `saas-integration-list` | Connected Services Row | SaaS & Dashboard |  |
| `saas-quota-usage` | Resource Quota Monitor | SaaS & Dashboard |  |
| `shop-featured-grid` | Featured Products Grid | Commerce & Shop |  |
| `shop-product-detail` | Product Detail & Specs | Commerce & Shop |  |
| `shop-promo-newsletter` | Launch Waitlist & Coupon | Commerce & Shop |  |
| `shop-shipping-policy` | Shipping & Returns Strip | Commerce & Shop |  |
| `shop-bundle-tiers` | Software License Bundles | Commerce & Shop |  |
| `shop-donation-goal` | Open-Source Sponsor Goal | Commerce & Shop |  |
| `shop-invoice-lookup` | Order Invoice Lookup | Commerce & Shop |  |
| `auth-signup-split` | Split Registration Form | Auth & Account |  |
| `auth-password-reset` | Password Reset Flow | Auth & Account |  |
| `auth-otp-verify` | 2FA / OTP Verification | Auth & Account |  |
| `auth-security-posture` | Account Security Overview | Auth & Account |  |
| `auth-profile-settings` | Profile & Preferences Form | Auth & Account |  |
| `auth-api-token-create` | Personal Access Token Form | Auth & Account |  |
| `docs-quickstart-steps` | Quickstart Three-Step Guide | Docs & Knowledge |  |
| `docs-api-reference-row` | API Endpoint Reference Row | Docs & Knowledge |  |
| `docs-sdk-matrix` | Runtime Compatibility Matrix | Docs & Knowledge |  |
| `docs-faq-accordion-grid` | FAQ Knowledge Cards | Docs & Knowledge |  |
| `docs-changelog-feed` | Release Notes Timeline | Docs & Knowledge |  |
| `docs-cli-cheatsheet` | CLI Command Cheatsheet | Docs & Knowledge |  |
| `port-case-studies` | Case Studies Three-Up | Portfolio & Agency |  |
| `port-services-offerings` | Agency Services Grid | Portfolio & Agency |  |
| `port-process-phases` | Delivery Process Row | Portfolio & Agency |  |
| `port-founder-bio` | Studio Principal Profile | Portfolio & Agency |  |
| `port-client-quotes` | Client Endorsements | Portfolio & Agency |  |
| `port-project-brief` | Client Project Inquiry | Portfolio & Agency |  |
| `admin-collections-grid` | CMS Collections Overview | Admin & CMS |  |
| `admin-post-editor` | Quick Entry Publisher | Admin & CMS |  |
| `admin-moderation-queue` | Content Review Queue | Admin & CMS |  |
| `admin-role-permissions` | RBAC Permission Matrix | Admin & CMS |  |
| `admin-webhook-rule` | CMS Webhook Rule Builder | Admin & CMS |  |
| `admin-media-audit` | Asset Optimization Strip | Admin & CMS |  |
| `devops-deployment-targets` | Supported Server Targets | Backend & DevOps |  |
| `devops-caddy-nginx-guide` | TLS 1.3 & Domain Provisioning | Backend & DevOps |  |
| `devops-health-checks` | Service Health Grid | Backend & DevOps |  |
| `devops-incident-banner` | Status Incident Publisher | Backend & DevOps |  |
| `devops-rails-puma-deploy` | Ruby on Rails + Puma Config | Backend & DevOps |  |
| `devops-laravel-octane-deploy` | PHP 8 & Laravel Export Guide | Backend & DevOps |  |
| `sec-builder-studio-kit` | Visual Page Builder Workbench | Builder Kit |  |
| `sec-registrar-domain-hub` | Domain Registrar & DNS Console | Platforms & Apps |  |
| `sec-google-search-portal` | Search Portal & Instant Index | Platforms & Apps |  |
| `sec-gmail-inbox-workspace` | Cloud Mail & Inbox Client | Platforms & Apps |  |
| `sec-whatsapp-messaging-hub` | Team Messaging & Support Chat Hub | Platforms & Apps |  |
| `sec-store-locator-grid` | Interactive Store & Branch Locator | Platforms & Apps |  |
| `sec-wattpad-reader-writer` | Serialized Book Reader & Chapter Studio | Platforms & Apps |  |
| `sec-wallet-currency-checkout` | Multi-Currency Wallet, Coupons & Card Checkout | Commerce & Shop |  |
| `sec-byok-ai-workspace` | BYOK AI Assistant Workspace | AI & LLM |  |
| `sec-cloudflare-security-gate` | Cloudflare Turnstile & MFA Security Gate | Auth & Account |  |
| `sec-medium-editorial-feed` | Editorial Publication Story Feed | Social & Community |  |
| `sec-medium-story-reader` | Long-Form Editorial Article Reader | Content |  |
| `sec-medium-writer-studio` | Distraction-Free Story & Chapter Writer | Social & Community |  |
| `sec-forum-community-hub` | Community Discussion Forum Hub | Social & Community |  |
| `sec-wattpad-serialized-shelf` | Serialized Fiction Shelf | Platforms & Apps |  |
| `pro-hero-split-api` | Split Hero with API Status | Hero |  |
| `pro-hero-centered-cta` | Centered Launch Hero | Hero |  |
| `pro-nav-sticky-brand` | Sticky Header with CTA | Navigation |  |
| `pro-nav-storefront` | Storefront Nav with Cart Pill | Navigation |  |
| `pro-table-rest-endpoints` | REST Endpoints Catalog Table | API & Database |  |
| `pro-table-webhook-events` | Signed Webhook Delivery Log | API & Database |  |
| `pro-media-depth-cards` | Perspective Feature Stage | 3D & Motion |  |
| `pro-media-glass-dock` | Liquid Glass Floating Dock | 3D & Motion |  |
| `pro-dash-kpi-overview` | SaaS KPI Summary Grid | SaaS & Dashboard |  |
| `pro-dash-usage-billing` | Usage & Quota Overview | SaaS & Dashboard |  |
| `pro-auth-login-split` | Sign-In with Passkey & Email | Auth & Account |  |
| `pro-auth-mfa-challenge` | 6-Digit MFA Verification Box | Auth & Account |  |
| `pro-price-three-tier` | Three-Tier Membership Pricing | Payments & Members |  |
| `pro-price-annual-toggle` | Monthly / Annual Toggle Pricing | Payments & Members |  |
| `pro-shop-catalog-grid` | Filterable Product Catalog Grid | Commerce & Shop |  |
| `pro-shop-cart-page` | Full Cart & Order Summary | Commerce & Shop |  |
| `pro-soc-forum-threads` | Community Forum Thread List | Social & Community |  |
| `pro-soc-feed-stream` | Member Updates Stream | Social & Community |  |
| `pro-grid-registrar-home` | Domain Search & TLD Matrix | Platforms & Apps |  |
| `pro-docs-wattpad-shelf` | Book Library & Chapter Index | Platforms & Apps |  |
| `pro-grid-ai-assistant` | BYOK AI Chat Workspace | AI & LLM |  |
| `pro-docs-ai-rag-hub` | Docs Q&A Search Console | AI & LLM |  |
| `pro-grid-builder-themes` | User Theme Customizer Stage | Builder Kit |  |
| `pro-form-builder-seo` | SEO Meta & Open Graph Editor | Builder Kit |  |
| `pro-docs-quickstart-steps` | Step-by-Step Quickstart Guide | Docs & Knowledge |  |
| `pro-docs-api-sidebar` | Two-Column API Reference | Docs & Knowledge |  |
| `pro-media-case-studies` | Selected Project Grid | Portfolio & Agency |  |
| `pro-form-project-brief` | Project Scope Intake Form | Portfolio & Agency |  |
| `pro-table-cms-articles` | CMS Articles Management Table | Admin & CMS |  |
| `pro-table-cms-redirects` | 301 / 302 Redirect Rules Table | Admin & CMS |  |
| `pro-dash-cf-workers` | Cloudflare Workers Deploy Stage | Backend & DevOps |  |
| `pro-dash-security-posture` | Security Headers & CSP Report | Backend & DevOps |  |
| `pro-form-roi-calculator` | ROI & Savings Estimator | Math & Data |  |
| `pro-form-fx-converter` | Multi-Currency FX Estimator | Math & Data |  |
| `pro-media-hero-video` | Video Demo Stage w/ Controls | Media & Embeds |  |
| `pro-media-gallery-3col` | Three-Column Visual Gallery | Media & Embeds |  |
| `pro-docs-longform-article` | Longform Editorial Column | Content |  |
| `pro-grid-faq-split` | Side-by-Side FAQ & Contact Link | Content |  |
| `pro-table-competitor-diff` | Feature Comparison Matrix | Proof & Data |  |
| `pro-dash-uptime-history` | 90-Day Incident & Uptime Log | Proof & Data |  |
| `pro-form-contact-validated` | Validated Contact Form Stage | Forms & CTA |  |
| `pro-grid-final-cta` | Bottom Conversion Banner | Forms & CTA |  |
| `pro-foot-four-column` | Four-Column Product Footer | Footer |  |
| `pro-foot-compact-bar` | Single-Row Minimal Footer | Footer |  |
| `ent-nav-enterprise-bar` | Enterprise Multi-Product Header | Navigation |  |
| `ent-nav-crm-topbar` | CRM Operations Top Navigation | Navigation |  |
| `ent-hero-platform-ops` | Infrastructure Platform Hero | Hero |  |
| `ent-hero-compliance` | Security & Audit Readiness Hero | Hero |  |
| `ent-3d-layers-stage` | Layered UI Perspective Showcase | 3D & Motion |  |
| `ent-3d-reduced-motion` | Accessible Motion Showcase | 3D & Motion |  |
| `ent-api-d1-analytics` | Cloudflare D1 Query Workspace | API & Database |  |
| `ent-api-webhook-dlq` | Webhook Delivery & Dead-Letter Log | API & Database |  |
| `ent-saas-exec-kpi` | Executive Revenue & Churn KPI Row | SaaS & Dashboard |  |
| `ent-saas-sla-queue` | Support Ticket SLA Monitor | SaaS & Dashboard |  |
| `ent-auth-saml-sso` | Enterprise SAML / OIDC Sign-In | Auth & Account |  |
| `ent-auth-rbac-matrix` | Role Permission Matrix Table | Auth & Account |  |
| `ent-pay-b2b-vat-form` | B2B Invoice & VAT Checkout Details | Payments & Members |  |
| `ent-pay-enterprise-sla` | Custom SLA & Dedicated Support Tier | Payments & Members |  |
| `ent-shp-spec-sheet` | Hardware Specification Comparison | Commerce & Shop |  |
| `ent-shp-stock-matrix` | Regional Warehouse Stock Table | Commerce & Shop |  |
| `ent-soc-events-cal` | Upcoming Workshops & Schedule | Social & Community |  |
| `ent-soc-comment-thread` | Plain-Text Discussion Section | Social & Community |  |
| `ent-plt-booking-portal` | Consultation Scheduler Layout | Platforms & Apps |  |
| `ent-plt-status-board` | Public Infrastructure Status Page | Platforms & Apps |  |
| `ent-ai-eval-matrix` | Model Benchmark Comparison Table | AI & LLM |  |
| `ent-ai-safety-gates` | Client Guardrails & Redaction Grid | AI & LLM |  |
| `ent-kit-token-palette` | Design Token Reference Grid | Builder Kit |  |
| `ent-kit-audit-clean` | Accessible Baseline Section | Builder Kit |  |
| `ent-doc-toc-article` | Two-Column Docs + Live TOC | Docs & Knowledge |  |
| `ent-doc-api-errors` | HTTP Status & Error Code Table | Docs & Knowledge |  |
| `ent-prt-case-grid` | Client Systems Architecture Grid | Portfolio & Agency |  |
| `ent-prt-intake-form` | Enterprise Engagement Intake Form | Portfolio & Agency |  |
| `ent-adm-collection-list` | CMS Collection Entries Manager | Admin & CMS |  |
| `ent-adm-redirects-table` | Edge HTTP Redirect Manager Table | Admin & CMS |  |
| `ent-ops-vps-deploy` | VPS Self-Hosting Architecture | Backend & DevOps |  |
| `ent-ops-csp-audit` | HTTP Security Headers Matrix | Backend & DevOps |  |
| `ent-mth-uptime-sla` | Downtime to SLA Percentage Table | Math & Data |  |
| `ent-mth-tax-brackets` | Regional VAT / GST Rate Matrix | Math & Data |  |
| `ent-med-diagram-gallery` | System Architecture Visual Grid | Media & Embeds |  |
| `ent-med-video-walkthrough` | Product Walkthrough Split Media | Media & Embeds |  |
| `ent-cnt-before-after` | Workflow Comparison Columns | Content |  |
| `ent-cnt-security-faq` | Compliance & Encryption Q&A | Content |  |
| `ent-prf-bench-table` | Build Speed & Bundle Benchmark | Proof & Data |  |
| `ent-prf-security-checks` | Pre-Publish Audit Checklist | Proof & Data |  |
| `ent-frm-sales-contact` | Enterprise Sales Intake Section | Forms & CTA |  |
| `ent-frm-security-req` | Security Questionnaire Request | Forms & CTA |  |
| `ent-ft-multi-col` | Enterprise Four-Column Footer | Footer |  |
| `ent-ft-b2b-compliance` | Compliance & SOC Notes Footer | Footer |  |
| `u-sec-crm-sales-pipeline-kanban-overview` | Sales Pipeline Kanban Overview | CRM & Pipelines |  |
| `u-sec-crm-executive-revenue-kpi-strip` | Executive Revenue KPI Strip | CRM & Pipelines |  |
| `u-sec-crm-lead-intake-qualification-desk` | Lead Intake & Qualification Desk | CRM & Pipelines |  |
| `u-sec-crm-account-health-renewal-monitor` | Account Health & Renewal Monitor | CRM & Pipelines |  |
| `u-sec-crm-support-desk-queue-csat-split` | Support Desk Queue & CSAT Split | CRM & Pipelines |  |
| `u-sec-dns-domain-availability-registrar-desk` | Domain Availability & Registrar Desk | Domains & DNS |  |
| `u-sec-dns-full-dns-zone-record-editor` | Full DNS Zone Record Editor | Domains & DNS |  |
| `u-sec-dns-email-authentication-studio-spf-dkim-dmarc` | Email Authentication Studio (SPF/DKIM/DMARC) | Domains & DNS |  |
| `u-sec-dns-ssl-tls-certificate-hsts-console` | SSL/TLS Certificate & HSTS Console | Domains & DNS |  |
| `u-sec-dns-tld-pricing-multi-year-matrix` | TLD Pricing & Multi-Year Matrix | Domains & DNS |  |
| `u-sec-fin-full-storefront-catalog-quick-add` | Full Storefront Catalog & Quick Add | Finance & Currency |  |
| `u-sec-fin-multi-currency-storefront-switcher` | Multi-Currency Storefront Switcher | Finance & Currency |  |
| `u-sec-fin-coins-virtual-credits-wallet-hub` | Coins & Virtual Credits Wallet Hub | Finance & Currency |  |
| `u-sec-fin-escrow-milestone-payout-workbench` | Escrow Milestone Payout Workbench | Finance & Currency |  |
| `u-sec-fin-itemized-invoice-receipt-builder` | Itemized Invoice & Receipt Builder | Finance & Currency |  |
| `u-sec-mot-scroll-reveal-staggered-feature-grid` | Scroll-Reveal Staggered Feature Grid | Motion & Scroll |  |
| `u-sec-mot-parallax-split-narrative-showcase` | Parallax Split Narrative Showcase | Motion & Scroll |  |
| `u-sec-mot-kinetic-counter-milestone-band` | Kinetic Counter & Milestone Band | Motion & Scroll |  |
| `u-sec-mot-sticky-reading-progress-chapter-bar` | Sticky Reading Progress & Chapter Bar | Motion & Scroll |  |
| `u-sec-mot-before-after-interactive-comparison-band` | Before/After Interactive Comparison Band | Motion & Scroll |  |
| `u-sec-mat-plan-feature-comparison-matrix-section` | Plan Feature Comparison Matrix Section | Matrices & Grids |  |
| `u-sec-mat-rbac-workspace-permissions-matrix` | RBAC Workspace Permissions Matrix | Matrices & Grids |  |
| `u-sec-mat-retention-cohort-percentage-heatmap` | Retention Cohort Percentage Heatmap | Matrices & Grids |  |
| `u-sec-mat-security-controls-compliance-matrix` | Security Controls & Compliance Matrix | Matrices & Grids |  |
| `u-sec-auth-passkey-passwordless-portal` | Passkey & Passwordless Portal | Auth & Account |  |
| `u-sec-auth-two-factor-totp-enrollment-flow` | Two-Factor TOTP Enrollment Flow | Auth & Account |  |
| `u-sec-auth-api-keys-token-rotation-manager` | API Keys & Token Rotation Manager | Auth & Account |  |
| `u-sec-auth-granular-privacy-consent-manager` | Granular Privacy & Consent Manager | Auth & Account |  |
| `u-sec-hero-architectural-monochrome-hero` | Architectural Monochrome Hero | Hero |  |
| `u-sec-hero-split-editorial-publication-hero` | Split Editorial Publication Hero | Hero |  |
| `u-sec-hero-commerce-collection-launch-hero` | Commerce Collection Launch Hero | Hero |  |
| `u-sec-hero-serialized-fiction-shelf-hero` | Serialized Fiction Shelf Hero | Hero |  |
| `u-sec-ed-minimalist-staff-picks-grid` | Minimalist Staff Picks Grid | Social & Community |  |
| `u-sec-ed-topic-directory-follow-band` | Topic Directory & Follow Band | Social & Community |  |
| `u-sec-ed-solved-community-q-a-strip` | Solved Community Q&A Strip | Social & Community |  |
| `u-sec-ed-serialized-chapter-release-tracker` | Serialized Chapter Release Tracker | Social & Community |  |
| `u-sec-db-connected-local-first-sync-showcase` | Connected Local-First Sync Showcase | API & Database |  |
| `u-sec-db-edge-sql-worker-query-console` | Edge SQL & Worker Query Console | API & Database |  |
| `u-sec-db-graphql-websocket-live-feed-grid` | GraphQL & WebSocket Live Feed Grid | API & Database |  |
| `u-sec-db-cms-seeded-collections-directory` | CMS Seeded Collections Directory | API & Database |  |
| `u-sec-saas-minimalist-analytics-command-overview` | Minimalist Analytics Command Overview | SaaS & Dashboard |  |
| `u-sec-saas-engineering-release-pipeline-board` | Engineering Release Pipeline Board | SaaS & Dashboard |  |
| `u-sec-saas-team-seats-workspace-governance` | Team Seats & Workspace Governance | SaaS & Dashboard |  |
| `u-sec-saas-audit-trail-compliance-export-desk` | Audit Trail & Compliance Export Desk | SaaS & Dashboard |  |
| `u-sec-foot-minimal-single-row-editorial-footer` | Minimal Single-Row Editorial Footer | Footer |  |
| `u-sec-foot-architectural-hairline-saas-footer` | Architectural Hairline SaaS Footer | Footer |  |
| `u-sec-foot-commerce-storefront-guarantee-footer` | Commerce Storefront Guarantee Footer | Footer |  |
| `u-sec-min-long-form-reading-column-toc-1` | Long-Form Reading Column & TOC | Content |  |
| `u-sec-min-two-column-architectural-spec-split-2` | Two-Column Architectural Spec Split | Content |  |
| `u-sec-min-clean-two-column-faq-pair-3` | Clean Two-Column FAQ Pair | Content |  |
| `u-sec-min-w-palette-swatch-live-preview-strip-1` | Palette & Swatch Live Preview Strip | Builder Kit |  |
| `u-sec-min-w-scrollbar-ui-chrome-customizer-preview-2` | Scrollbar & UI Chrome Customizer Preview | Builder Kit |  |
| `u-sec-min-w-responsive-viewport-frame-showcase-3` | Responsive Viewport Frame Showcase | Builder Kit |  |
| `u-sec-min-g-3-metric-architectural-proof-row-1` | 3-Metric Architectural Proof Row | Proof & Data |  |
| `u-sec-min-g-three-pillar-system-guarantees-2` | Three-Pillar System Guarantees | Proof & Data |  |
| `u-sec-min-f-concise-call-to-action-footer-band-1` | Concise Call-to-Action Footer Band | Forms & CTA |  |
| `u-sec-min-f-technical-consultation-request-strip-2` | Technical Consultation Request Strip | Forms & CTA |  |
| `u-sec-ind-podcast-show` | Podcast Season & Episode Index | Media & Embeds |  |
| `u-sec-ind-real-estate` | Architectural Property Listing Grid | Platforms & Apps |  |
| `u-sec-ind-research-lab` | Academic Research Papers Archive | Docs & Knowledge |  |
| `u-sec-ind-event-schedule` | Multi-Track Conference Schedule | Social & Community |  |
| `u-sec-ind-telemetry-bench` | Zero-Dependency Performance Report | Math & Data |  |
| `u-sec-ind-print-edition` | Print-Friendly Long Essay Layout | Content |  |

### Section Specifications & Composed Child Elements

#### `navbar-pro` — Navigation Bar

- **Category:** `Navigation`
- **Summary:** 

#### `navbar-centered` — Centered Header

- **Category:** `Navigation`
- **Summary:** 

#### `hero-centered` — Centered Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-split` — Split Hero

- **Category:** `Hero`
- **Summary:** 

#### `features-2col` — 2-Col Feature Grid

- **Category:** `Content`
- **Summary:** 

#### `features-3col` — 3-Col Feature Grid

- **Category:** `Content`
- **Summary:** 

#### `bento-grid` — Asymmetric 2+1 Grid

- **Category:** `Content`
- **Summary:** 

#### `media-split` — Media & Copy Split

- **Category:** `Content`
- **Summary:** 

#### `steps-timeline` — Workflow Steps

- **Category:** `Content`
- **Summary:** 

#### `gallery-grid` — Media Gallery Grid

- **Category:** `Content`
- **Summary:** 

#### `stats-strip` — Metrics Strip

- **Category:** `Proof & Data`
- **Summary:** 

#### `testimonial-grid` — Quote Cards

- **Category:** `Proof & Data`
- **Summary:** 

#### `pricing-tiers` — Comparison Tiers

- **Category:** `Proof & Data`
- **Summary:** 

#### `comparison-table` — Spec Table Section

- **Category:** `Proof & Data`
- **Summary:** 

#### `faq-stack` — FAQ Accordion

- **Category:** `Forms & CTA`
- **Summary:** 

#### `contact-split` — Contact & Form

- **Category:** `Forms & CTA`
- **Summary:** 

#### `newsletter-band` — Subscribe Row

- **Category:** `Forms & CTA`
- **Summary:** 

#### `cta-band` — Action Band

- **Category:** `Forms & CTA`
- **Summary:** 

#### `team-grid` — Team Members Grid

- **Category:** `Content`
- **Summary:** 

#### `changelog-list` — Release Changelog

- **Category:** `Content`
- **Summary:** 

#### `logo-cloud` — Partner Logo Strip

- **Category:** `Proof & Data`
- **Summary:** 

#### `cta-split` — Split CTA Banner

- **Category:** `Forms & CTA`
- **Summary:** 

#### `sidebar-shell` — App Sidebar & Shell

- **Category:** `Navigation`
- **Summary:** 

#### `showcase-product` — Hardware Showcase Hero

- **Category:** `Hero`
- **Summary:** 

#### `search-portal` — Centered Search Portal

- **Category:** `Hero`
- **Summary:** 

#### `dashboard-analytics` — Analytics Dashboard

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `control-panel` — Admin Control Panel

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `user-management-table` — Member Roles Table

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `chat-workspace` — Prompt & Chat Thread (BYOK)

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `auth-login` — Login Form Card

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-signup` — Create Account Card

- **Category:** `Auth & Account`
- **Summary:** 

#### `store-product-grid` — Commerce Store Grid

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `checkout-summary` — Cart & Order Checkout

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `footer-columns` — Structured Footer

- **Category:** `Footer`
- **Summary:** 

#### `scroll-3d-stage` — 3D Scroll Perspective Stage

- **Category:** `3D & Motion`
- **Summary:** 

#### `parallax-depth-hero` — Parallax Depth Hero

- **Category:** `3D & Motion`
- **Summary:** 

#### `payment-checkout-full` — Payment & Promo Checkout

- **Category:** `Payments & Members`
- **Summary:** 

#### `donation-campaign` — Donation & Sponsor Block

- **Category:** `Payments & Members`
- **Summary:** 

#### `discount-offer-banner` — Discount & Coupon Strip

- **Category:** `Payments & Members`
- **Summary:** 

#### `membership-tiers` — Membership Plans & Perks

- **Category:** `Payments & Members`
- **Summary:** 

#### `private-content-lock` — Private Access & Member Lock

- **Category:** `Payments & Members`
- **Summary:** 

#### `social-profile-header` — Social Profile Header

- **Category:** `Social & Community`
- **Summary:** 

#### `social-feed-composer` — Social Feed & Post Composer

- **Category:** `Social & Community`
- **Summary:** 

#### `social-story-bar` — Story & Highlight Strip

- **Category:** `Social & Community`
- **Summary:** 

#### `social-dm-inbox` — Direct Messages & Threads

- **Category:** `Social & Community`
- **Summary:** 

#### `math-paper-section` — Mathematical Formula & Theorem

- **Category:** `Math & Data`
- **Summary:** 

#### `math-calculator-section` — Interactive Formula Calculator

- **Category:** `Math & Data`
- **Summary:** 

#### `data-entry-form` — Structured Data Entry Form

- **Category:** `Math & Data`
- **Summary:** 

#### `email-contact-hub` — Email Relay & Message Builder

- **Category:** `Math & Data`
- **Summary:** 

#### `live-matrix-dashboard` — Live Data Matrix & Telemetry

- **Category:** `Math & Data`
- **Summary:** 

#### `api-webhook-console` — API Endpoint & Webhook Tester

- **Category:** `Math & Data`
- **Summary:** 

#### `video-cinema-section` — Video & YouTube Showcase

- **Category:** `Media & Embeds`
- **Summary:** 

#### `media-masonry-gallery` — Responsive Media Gallery

- **Category:** `Media & Embeds`
- **Summary:** 

#### `custom-dialog-showcase` — Custom Dialog & Modal Section

- **Category:** `Media & Embeds`
- **Summary:** 

#### `anchor-sticky-nav` — Sticky Section Anchor Strip

- **Category:** `Navigation`
- **Summary:** 

#### `multi-page-directory` — Multi-Page Sitemap Hub

- **Category:** `Navigation`
- **Summary:** 

#### `hover-box-showcase` — Hovering Cards & Reveal Grid

- **Category:** `3D & Motion`
- **Summary:** 

#### `floating-cta-dock` — Floating Corner Widget

- **Category:** `Forms & CTA`
- **Summary:** 

#### `bento-feature-mosaic` — Asymmetric Feature Grid

- **Category:** `Content`
- **Summary:** 

#### `comparison-matrix` — Plan Comparison Table

- **Category:** `Proof & Data`
- **Summary:** 

#### `timeline-roadmap` — Release Milestone Roadmap

- **Category:** `Content`
- **Summary:** 

#### `split-media-story` — Split Media & Spec List

- **Category:** `Media & Embeds`
- **Summary:** 

#### `faq-two-column` — Two-Column FAQ Hub

- **Category:** `Content`
- **Summary:** 

#### `announcement-floating-bar` — Floating Notice Bar

- **Category:** `Navigation`
- **Summary:** 

#### `nav-split-utility` — Utility Top Navigation

- **Category:** `Navigation`
- **Summary:** 

#### `nav-docs-search-bar` — Docs Header Bar

- **Category:** `Navigation`
- **Summary:** 

#### `nav-storefront-bar` — Storefront Header

- **Category:** `Navigation`
- **Summary:** 

#### `nav-saas-console` — SaaS Console Header

- **Category:** `Navigation`
- **Summary:** 

#### `nav-agency-minimal` — Minimal Studio Bar

- **Category:** `Navigation`
- **Summary:** 

#### `nav-transparent-overlay` — Glass Overlay Header

- **Category:** `Navigation`
- **Summary:** 

#### `hero-cli-launch` — Developer CLI Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-api-platform` — API Infrastructure Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-commerce-flagship` — Catalog Flagship Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-laravel-stack` — Laravel App Starter Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-ruby-rails-stack` — Ruby on Rails Starter Hero

- **Category:** `Hero`
- **Summary:** 

#### `hero-three-pillars` — Hero With Three Tracks

- **Category:** `Hero`
- **Summary:** 

#### `hero-release-spotlight` — Release v1.3.0 Spotlight

- **Category:** `Hero`
- **Summary:** 

#### `api-supabase-starter` — Supabase Connected Dashboard

- **Category:** `API & Database`
- **Summary:** 

#### `api-firebase-suite` — Firebase Connected Grid

- **Category:** `API & Database`
- **Summary:** 

#### `api-rest-inspector` — REST API Live Consumer

- **Category:** `API & Database`
- **Summary:** 

#### `api-webhook-tester` — Webhook & Event Sender

- **Category:** `API & Database`
- **Summary:** 

#### `api-graphql-explorer` — GraphQL Schema Section

- **Category:** `API & Database`
- **Summary:** 

#### `api-websocket-telemetry` — WebSocket Live Ticker Row

- **Category:** `API & Database`
- **Summary:** 

#### `api-php-endpoint-form` — PHP Handler Form Section

- **Category:** `API & Database`
- **Summary:** 

#### `api-laravel-route-form` — Laravel Controller Form

- **Category:** `API & Database`
- **Summary:** 

#### `api-ruby-rails-form` — Ruby on Rails Form Section

- **Category:** `API & Database`
- **Summary:** 

#### `api-local-db-desktop` — Desktop Local Database Suite

- **Category:** `API & Database`
- **Summary:** 

#### `saas-kpi-overview` — Analytics KPI Strip

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-feature-bento` — Modular Capabilities Bento

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-pricing-3tier` — Three-Tier SaaS Pricing

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-audit-activity` — Recent Audit Events

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-team-roster` — Team Roles & Access Grid

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-workspace-create` — Create Workspace Wizard

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-integration-list` — Connected Services Row

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `saas-quota-usage` — Resource Quota Monitor

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `shop-featured-grid` — Featured Products Grid

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-product-detail` — Product Detail & Specs

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-promo-newsletter` — Launch Waitlist & Coupon

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-shipping-policy` — Shipping & Returns Strip

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-bundle-tiers` — Software License Bundles

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-donation-goal` — Open-Source Sponsor Goal

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `shop-invoice-lookup` — Order Invoice Lookup

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `auth-signup-split` — Split Registration Form

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-password-reset` — Password Reset Flow

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-otp-verify` — 2FA / OTP Verification

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-security-posture` — Account Security Overview

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-profile-settings` — Profile & Preferences Form

- **Category:** `Auth & Account`
- **Summary:** 

#### `auth-api-token-create` — Personal Access Token Form

- **Category:** `Auth & Account`
- **Summary:** 

#### `docs-quickstart-steps` — Quickstart Three-Step Guide

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `docs-api-reference-row` — API Endpoint Reference Row

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `docs-sdk-matrix` — Runtime Compatibility Matrix

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `docs-faq-accordion-grid` — FAQ Knowledge Cards

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `docs-changelog-feed` — Release Notes Timeline

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `docs-cli-cheatsheet` — CLI Command Cheatsheet

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `port-case-studies` — Case Studies Three-Up

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `port-services-offerings` — Agency Services Grid

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `port-process-phases` — Delivery Process Row

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `port-founder-bio` — Studio Principal Profile

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `port-client-quotes` — Client Endorsements

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `port-project-brief` — Client Project Inquiry

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `admin-collections-grid` — CMS Collections Overview

- **Category:** `Admin & CMS`
- **Summary:** 

#### `admin-post-editor` — Quick Entry Publisher

- **Category:** `Admin & CMS`
- **Summary:** 

#### `admin-moderation-queue` — Content Review Queue

- **Category:** `Admin & CMS`
- **Summary:** 

#### `admin-role-permissions` — RBAC Permission Matrix

- **Category:** `Admin & CMS`
- **Summary:** 

#### `admin-webhook-rule` — CMS Webhook Rule Builder

- **Category:** `Admin & CMS`
- **Summary:** 

#### `admin-media-audit` — Asset Optimization Strip

- **Category:** `Admin & CMS`
- **Summary:** 

#### `devops-deployment-targets` — Supported Server Targets

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `devops-caddy-nginx-guide` — TLS 1.3 & Domain Provisioning

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `devops-health-checks` — Service Health Grid

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `devops-incident-banner` — Status Incident Publisher

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `devops-rails-puma-deploy` — Ruby on Rails + Puma Config

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `devops-laravel-octane-deploy` — PHP 8 & Laravel Export Guide

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `sec-builder-studio-kit` — Visual Page Builder Workbench

- **Category:** `Builder Kit`
- **Summary:** 

#### `sec-registrar-domain-hub` — Domain Registrar & DNS Console

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-google-search-portal` — Search Portal & Instant Index

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-gmail-inbox-workspace` — Cloud Mail & Inbox Client

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-whatsapp-messaging-hub` — Team Messaging & Support Chat Hub

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-store-locator-grid` — Interactive Store & Branch Locator

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-wattpad-reader-writer` — Serialized Book Reader & Chapter Studio

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `sec-wallet-currency-checkout` — Multi-Currency Wallet, Coupons & Card Checkout

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `sec-byok-ai-workspace` — BYOK AI Assistant Workspace

- **Category:** `AI & LLM`
- **Summary:** 

#### `sec-cloudflare-security-gate` — Cloudflare Turnstile & MFA Security Gate

- **Category:** `Auth & Account`
- **Summary:** 

#### `sec-medium-editorial-feed` — Editorial Publication Story Feed

- **Category:** `Social & Community`
- **Summary:** 

#### `sec-medium-story-reader` — Long-Form Editorial Article Reader

- **Category:** `Content`
- **Summary:** 

#### `sec-medium-writer-studio` — Distraction-Free Story & Chapter Writer

- **Category:** `Social & Community`
- **Summary:** 

#### `sec-forum-community-hub` — Community Discussion Forum Hub

- **Category:** `Social & Community`
- **Summary:** 

#### `sec-wattpad-serialized-shelf` — Serialized Fiction Shelf

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `pro-hero-split-api` — Split Hero with API Status

- **Category:** `Hero`
- **Summary:** 

#### `pro-hero-centered-cta` — Centered Launch Hero

- **Category:** `Hero`
- **Summary:** 

#### `pro-nav-sticky-brand` — Sticky Header with CTA

- **Category:** `Navigation`
- **Summary:** 

#### `pro-nav-storefront` — Storefront Nav with Cart Pill

- **Category:** `Navigation`
- **Summary:** 

#### `pro-table-rest-endpoints` — REST Endpoints Catalog Table

- **Category:** `API & Database`
- **Summary:** 

#### `pro-table-webhook-events` — Signed Webhook Delivery Log

- **Category:** `API & Database`
- **Summary:** 

#### `pro-media-depth-cards` — Perspective Feature Stage

- **Category:** `3D & Motion`
- **Summary:** 

#### `pro-media-glass-dock` — Liquid Glass Floating Dock

- **Category:** `3D & Motion`
- **Summary:** 

#### `pro-dash-kpi-overview` — SaaS KPI Summary Grid

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `pro-dash-usage-billing` — Usage & Quota Overview

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `pro-auth-login-split` — Sign-In with Passkey & Email

- **Category:** `Auth & Account`
- **Summary:** 

#### `pro-auth-mfa-challenge` — 6-Digit MFA Verification Box

- **Category:** `Auth & Account`
- **Summary:** 

#### `pro-price-three-tier` — Three-Tier Membership Pricing

- **Category:** `Payments & Members`
- **Summary:** 

#### `pro-price-annual-toggle` — Monthly / Annual Toggle Pricing

- **Category:** `Payments & Members`
- **Summary:** 

#### `pro-shop-catalog-grid` — Filterable Product Catalog Grid

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `pro-shop-cart-page` — Full Cart & Order Summary

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `pro-soc-forum-threads` — Community Forum Thread List

- **Category:** `Social & Community`
- **Summary:** 

#### `pro-soc-feed-stream` — Member Updates Stream

- **Category:** `Social & Community`
- **Summary:** 

#### `pro-grid-registrar-home` — Domain Search & TLD Matrix

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `pro-docs-wattpad-shelf` — Book Library & Chapter Index

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `pro-grid-ai-assistant` — BYOK AI Chat Workspace

- **Category:** `AI & LLM`
- **Summary:** 

#### `pro-docs-ai-rag-hub` — Docs Q&A Search Console

- **Category:** `AI & LLM`
- **Summary:** 

#### `pro-grid-builder-themes` — User Theme Customizer Stage

- **Category:** `Builder Kit`
- **Summary:** 

#### `pro-form-builder-seo` — SEO Meta & Open Graph Editor

- **Category:** `Builder Kit`
- **Summary:** 

#### `pro-docs-quickstart-steps` — Step-by-Step Quickstart Guide

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `pro-docs-api-sidebar` — Two-Column API Reference

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `pro-media-case-studies` — Selected Project Grid

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `pro-form-project-brief` — Project Scope Intake Form

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `pro-table-cms-articles` — CMS Articles Management Table

- **Category:** `Admin & CMS`
- **Summary:** 

#### `pro-table-cms-redirects` — 301 / 302 Redirect Rules Table

- **Category:** `Admin & CMS`
- **Summary:** 

#### `pro-dash-cf-workers` — Cloudflare Workers Deploy Stage

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `pro-dash-security-posture` — Security Headers & CSP Report

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `pro-form-roi-calculator` — ROI & Savings Estimator

- **Category:** `Math & Data`
- **Summary:** 

#### `pro-form-fx-converter` — Multi-Currency FX Estimator

- **Category:** `Math & Data`
- **Summary:** 

#### `pro-media-hero-video` — Video Demo Stage w/ Controls

- **Category:** `Media & Embeds`
- **Summary:** 

#### `pro-media-gallery-3col` — Three-Column Visual Gallery

- **Category:** `Media & Embeds`
- **Summary:** 

#### `pro-docs-longform-article` — Longform Editorial Column

- **Category:** `Content`
- **Summary:** 

#### `pro-grid-faq-split` — Side-by-Side FAQ & Contact Link

- **Category:** `Content`
- **Summary:** 

#### `pro-table-competitor-diff` — Feature Comparison Matrix

- **Category:** `Proof & Data`
- **Summary:** 

#### `pro-dash-uptime-history` — 90-Day Incident & Uptime Log

- **Category:** `Proof & Data`
- **Summary:** 

#### `pro-form-contact-validated` — Validated Contact Form Stage

- **Category:** `Forms & CTA`
- **Summary:** 

#### `pro-grid-final-cta` — Bottom Conversion Banner

- **Category:** `Forms & CTA`
- **Summary:** 

#### `pro-foot-four-column` — Four-Column Product Footer

- **Category:** `Footer`
- **Summary:** 

#### `pro-foot-compact-bar` — Single-Row Minimal Footer

- **Category:** `Footer`
- **Summary:** 

#### `ent-nav-enterprise-bar` — Enterprise Multi-Product Header

- **Category:** `Navigation`
- **Summary:** 

#### `ent-nav-crm-topbar` — CRM Operations Top Navigation

- **Category:** `Navigation`
- **Summary:** 

#### `ent-hero-platform-ops` — Infrastructure Platform Hero

- **Category:** `Hero`
- **Summary:** 

#### `ent-hero-compliance` — Security & Audit Readiness Hero

- **Category:** `Hero`
- **Summary:** 

#### `ent-3d-layers-stage` — Layered UI Perspective Showcase

- **Category:** `3D & Motion`
- **Summary:** 

#### `ent-3d-reduced-motion` — Accessible Motion Showcase

- **Category:** `3D & Motion`
- **Summary:** 

#### `ent-api-d1-analytics` — Cloudflare D1 Query Workspace

- **Category:** `API & Database`
- **Summary:** 

#### `ent-api-webhook-dlq` — Webhook Delivery & Dead-Letter Log

- **Category:** `API & Database`
- **Summary:** 

#### `ent-saas-exec-kpi` — Executive Revenue & Churn KPI Row

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `ent-saas-sla-queue` — Support Ticket SLA Monitor

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `ent-auth-saml-sso` — Enterprise SAML / OIDC Sign-In

- **Category:** `Auth & Account`
- **Summary:** 

#### `ent-auth-rbac-matrix` — Role Permission Matrix Table

- **Category:** `Auth & Account`
- **Summary:** 

#### `ent-pay-b2b-vat-form` — B2B Invoice & VAT Checkout Details

- **Category:** `Payments & Members`
- **Summary:** 

#### `ent-pay-enterprise-sla` — Custom SLA & Dedicated Support Tier

- **Category:** `Payments & Members`
- **Summary:** 

#### `ent-shp-spec-sheet` — Hardware Specification Comparison

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `ent-shp-stock-matrix` — Regional Warehouse Stock Table

- **Category:** `Commerce & Shop`
- **Summary:** 

#### `ent-soc-events-cal` — Upcoming Workshops & Schedule

- **Category:** `Social & Community`
- **Summary:** 

#### `ent-soc-comment-thread` — Plain-Text Discussion Section

- **Category:** `Social & Community`
- **Summary:** 

#### `ent-plt-booking-portal` — Consultation Scheduler Layout

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `ent-plt-status-board` — Public Infrastructure Status Page

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `ent-ai-eval-matrix` — Model Benchmark Comparison Table

- **Category:** `AI & LLM`
- **Summary:** 

#### `ent-ai-safety-gates` — Client Guardrails & Redaction Grid

- **Category:** `AI & LLM`
- **Summary:** 

#### `ent-kit-token-palette` — Design Token Reference Grid

- **Category:** `Builder Kit`
- **Summary:** 

#### `ent-kit-audit-clean` — Accessible Baseline Section

- **Category:** `Builder Kit`
- **Summary:** 

#### `ent-doc-toc-article` — Two-Column Docs + Live TOC

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `ent-doc-api-errors` — HTTP Status & Error Code Table

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `ent-prt-case-grid` — Client Systems Architecture Grid

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `ent-prt-intake-form` — Enterprise Engagement Intake Form

- **Category:** `Portfolio & Agency`
- **Summary:** 

#### `ent-adm-collection-list` — CMS Collection Entries Manager

- **Category:** `Admin & CMS`
- **Summary:** 

#### `ent-adm-redirects-table` — Edge HTTP Redirect Manager Table

- **Category:** `Admin & CMS`
- **Summary:** 

#### `ent-ops-vps-deploy` — VPS Self-Hosting Architecture

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `ent-ops-csp-audit` — HTTP Security Headers Matrix

- **Category:** `Backend & DevOps`
- **Summary:** 

#### `ent-mth-uptime-sla` — Downtime to SLA Percentage Table

- **Category:** `Math & Data`
- **Summary:** 

#### `ent-mth-tax-brackets` — Regional VAT / GST Rate Matrix

- **Category:** `Math & Data`
- **Summary:** 

#### `ent-med-diagram-gallery` — System Architecture Visual Grid

- **Category:** `Media & Embeds`
- **Summary:** 

#### `ent-med-video-walkthrough` — Product Walkthrough Split Media

- **Category:** `Media & Embeds`
- **Summary:** 

#### `ent-cnt-before-after` — Workflow Comparison Columns

- **Category:** `Content`
- **Summary:** 

#### `ent-cnt-security-faq` — Compliance & Encryption Q&A

- **Category:** `Content`
- **Summary:** 

#### `ent-prf-bench-table` — Build Speed & Bundle Benchmark

- **Category:** `Proof & Data`
- **Summary:** 

#### `ent-prf-security-checks` — Pre-Publish Audit Checklist

- **Category:** `Proof & Data`
- **Summary:** 

#### `ent-frm-sales-contact` — Enterprise Sales Intake Section

- **Category:** `Forms & CTA`
- **Summary:** 

#### `ent-frm-security-req` — Security Questionnaire Request

- **Category:** `Forms & CTA`
- **Summary:** 

#### `ent-ft-multi-col` — Enterprise Four-Column Footer

- **Category:** `Footer`
- **Summary:** 

#### `ent-ft-b2b-compliance` — Compliance & SOC Notes Footer

- **Category:** `Footer`
- **Summary:** 

#### `u-sec-crm-sales-pipeline-kanban-overview` — Sales Pipeline Kanban Overview

- **Category:** `CRM & Pipelines`
- **Summary:** 

#### `u-sec-crm-executive-revenue-kpi-strip` — Executive Revenue KPI Strip

- **Category:** `CRM & Pipelines`
- **Summary:** 

#### `u-sec-crm-lead-intake-qualification-desk` — Lead Intake & Qualification Desk

- **Category:** `CRM & Pipelines`
- **Summary:** 

#### `u-sec-crm-account-health-renewal-monitor` — Account Health & Renewal Monitor

- **Category:** `CRM & Pipelines`
- **Summary:** 

#### `u-sec-crm-support-desk-queue-csat-split` — Support Desk Queue & CSAT Split

- **Category:** `CRM & Pipelines`
- **Summary:** 

#### `u-sec-dns-domain-availability-registrar-desk` — Domain Availability & Registrar Desk

- **Category:** `Domains & DNS`
- **Summary:** 

#### `u-sec-dns-full-dns-zone-record-editor` — Full DNS Zone Record Editor

- **Category:** `Domains & DNS`
- **Summary:** 

#### `u-sec-dns-email-authentication-studio-spf-dkim-dmarc` — Email Authentication Studio (SPF/DKIM/DMARC)

- **Category:** `Domains & DNS`
- **Summary:** 

#### `u-sec-dns-ssl-tls-certificate-hsts-console` — SSL/TLS Certificate & HSTS Console

- **Category:** `Domains & DNS`
- **Summary:** 

#### `u-sec-dns-tld-pricing-multi-year-matrix` — TLD Pricing & Multi-Year Matrix

- **Category:** `Domains & DNS`
- **Summary:** 

#### `u-sec-fin-full-storefront-catalog-quick-add` — Full Storefront Catalog & Quick Add

- **Category:** `Finance & Currency`
- **Summary:** 

#### `u-sec-fin-multi-currency-storefront-switcher` — Multi-Currency Storefront Switcher

- **Category:** `Finance & Currency`
- **Summary:** 

#### `u-sec-fin-coins-virtual-credits-wallet-hub` — Coins & Virtual Credits Wallet Hub

- **Category:** `Finance & Currency`
- **Summary:** 

#### `u-sec-fin-escrow-milestone-payout-workbench` — Escrow Milestone Payout Workbench

- **Category:** `Finance & Currency`
- **Summary:** 

#### `u-sec-fin-itemized-invoice-receipt-builder` — Itemized Invoice & Receipt Builder

- **Category:** `Finance & Currency`
- **Summary:** 

#### `u-sec-mot-scroll-reveal-staggered-feature-grid` — Scroll-Reveal Staggered Feature Grid

- **Category:** `Motion & Scroll`
- **Summary:** 

#### `u-sec-mot-parallax-split-narrative-showcase` — Parallax Split Narrative Showcase

- **Category:** `Motion & Scroll`
- **Summary:** 

#### `u-sec-mot-kinetic-counter-milestone-band` — Kinetic Counter & Milestone Band

- **Category:** `Motion & Scroll`
- **Summary:** 

#### `u-sec-mot-sticky-reading-progress-chapter-bar` — Sticky Reading Progress & Chapter Bar

- **Category:** `Motion & Scroll`
- **Summary:** 

#### `u-sec-mot-before-after-interactive-comparison-band` — Before/After Interactive Comparison Band

- **Category:** `Motion & Scroll`
- **Summary:** 

#### `u-sec-mat-plan-feature-comparison-matrix-section` — Plan Feature Comparison Matrix Section

- **Category:** `Matrices & Grids`
- **Summary:** 

#### `u-sec-mat-rbac-workspace-permissions-matrix` — RBAC Workspace Permissions Matrix

- **Category:** `Matrices & Grids`
- **Summary:** 

#### `u-sec-mat-retention-cohort-percentage-heatmap` — Retention Cohort Percentage Heatmap

- **Category:** `Matrices & Grids`
- **Summary:** 

#### `u-sec-mat-security-controls-compliance-matrix` — Security Controls & Compliance Matrix

- **Category:** `Matrices & Grids`
- **Summary:** 

#### `u-sec-auth-passkey-passwordless-portal` — Passkey & Passwordless Portal

- **Category:** `Auth & Account`
- **Summary:** 

#### `u-sec-auth-two-factor-totp-enrollment-flow` — Two-Factor TOTP Enrollment Flow

- **Category:** `Auth & Account`
- **Summary:** 

#### `u-sec-auth-api-keys-token-rotation-manager` — API Keys & Token Rotation Manager

- **Category:** `Auth & Account`
- **Summary:** 

#### `u-sec-auth-granular-privacy-consent-manager` — Granular Privacy & Consent Manager

- **Category:** `Auth & Account`
- **Summary:** 

#### `u-sec-hero-architectural-monochrome-hero` — Architectural Monochrome Hero

- **Category:** `Hero`
- **Summary:** 

#### `u-sec-hero-split-editorial-publication-hero` — Split Editorial Publication Hero

- **Category:** `Hero`
- **Summary:** 

#### `u-sec-hero-commerce-collection-launch-hero` — Commerce Collection Launch Hero

- **Category:** `Hero`
- **Summary:** 

#### `u-sec-hero-serialized-fiction-shelf-hero` — Serialized Fiction Shelf Hero

- **Category:** `Hero`
- **Summary:** 

#### `u-sec-ed-minimalist-staff-picks-grid` — Minimalist Staff Picks Grid

- **Category:** `Social & Community`
- **Summary:** 

#### `u-sec-ed-topic-directory-follow-band` — Topic Directory & Follow Band

- **Category:** `Social & Community`
- **Summary:** 

#### `u-sec-ed-solved-community-q-a-strip` — Solved Community Q&A Strip

- **Category:** `Social & Community`
- **Summary:** 

#### `u-sec-ed-serialized-chapter-release-tracker` — Serialized Chapter Release Tracker

- **Category:** `Social & Community`
- **Summary:** 

#### `u-sec-db-connected-local-first-sync-showcase` — Connected Local-First Sync Showcase

- **Category:** `API & Database`
- **Summary:** 

#### `u-sec-db-edge-sql-worker-query-console` — Edge SQL & Worker Query Console

- **Category:** `API & Database`
- **Summary:** 

#### `u-sec-db-graphql-websocket-live-feed-grid` — GraphQL & WebSocket Live Feed Grid

- **Category:** `API & Database`
- **Summary:** 

#### `u-sec-db-cms-seeded-collections-directory` — CMS Seeded Collections Directory

- **Category:** `API & Database`
- **Summary:** 

#### `u-sec-saas-minimalist-analytics-command-overview` — Minimalist Analytics Command Overview

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `u-sec-saas-engineering-release-pipeline-board` — Engineering Release Pipeline Board

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `u-sec-saas-team-seats-workspace-governance` — Team Seats & Workspace Governance

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `u-sec-saas-audit-trail-compliance-export-desk` — Audit Trail & Compliance Export Desk

- **Category:** `SaaS & Dashboard`
- **Summary:** 

#### `u-sec-foot-minimal-single-row-editorial-footer` — Minimal Single-Row Editorial Footer

- **Category:** `Footer`
- **Summary:** 

#### `u-sec-foot-architectural-hairline-saas-footer` — Architectural Hairline SaaS Footer

- **Category:** `Footer`
- **Summary:** 

#### `u-sec-foot-commerce-storefront-guarantee-footer` — Commerce Storefront Guarantee Footer

- **Category:** `Footer`
- **Summary:** 

#### `u-sec-min-long-form-reading-column-toc-1` — Long-Form Reading Column & TOC

- **Category:** `Content`
- **Summary:** 

#### `u-sec-min-two-column-architectural-spec-split-2` — Two-Column Architectural Spec Split

- **Category:** `Content`
- **Summary:** 

#### `u-sec-min-clean-two-column-faq-pair-3` — Clean Two-Column FAQ Pair

- **Category:** `Content`
- **Summary:** 

#### `u-sec-min-w-palette-swatch-live-preview-strip-1` — Palette & Swatch Live Preview Strip

- **Category:** `Builder Kit`
- **Summary:** 

#### `u-sec-min-w-scrollbar-ui-chrome-customizer-preview-2` — Scrollbar & UI Chrome Customizer Preview

- **Category:** `Builder Kit`
- **Summary:** 

#### `u-sec-min-w-responsive-viewport-frame-showcase-3` — Responsive Viewport Frame Showcase

- **Category:** `Builder Kit`
- **Summary:** 

#### `u-sec-min-g-3-metric-architectural-proof-row-1` — 3-Metric Architectural Proof Row

- **Category:** `Proof & Data`
- **Summary:** 

#### `u-sec-min-g-three-pillar-system-guarantees-2` — Three-Pillar System Guarantees

- **Category:** `Proof & Data`
- **Summary:** 

#### `u-sec-min-f-concise-call-to-action-footer-band-1` — Concise Call-to-Action Footer Band

- **Category:** `Forms & CTA`
- **Summary:** 

#### `u-sec-min-f-technical-consultation-request-strip-2` — Technical Consultation Request Strip

- **Category:** `Forms & CTA`
- **Summary:** 

#### `u-sec-ind-podcast-show` — Podcast Season & Episode Index

- **Category:** `Media & Embeds`
- **Summary:** 

#### `u-sec-ind-real-estate` — Architectural Property Listing Grid

- **Category:** `Platforms & Apps`
- **Summary:** 

#### `u-sec-ind-research-lab` — Academic Research Papers Archive

- **Category:** `Docs & Knowledge`
- **Summary:** 

#### `u-sec-ind-event-schedule` — Multi-Track Conference Schedule

- **Category:** `Social & Community`
- **Summary:** 

#### `u-sec-ind-telemetry-bench` — Zero-Dependency Performance Report

- **Category:** `Math & Data`
- **Summary:** 

#### `u-sec-ind-print-edition` — Print-Friendly Long Essay Layout

- **Category:** `Content`
- **Summary:** 

---

## 16. Kaalon Visual Logic Block Catalog

Total Visual Logic Blocks Registered: **787**

### Summary Index

| Block Kind | Category | Label | Fields |
| --- | --- | --- | --- |
| `event-load` | `Event` | On page load | 0 |
| `event-click` | `Event` | On click | 1 |
| `event-submit` | `Event` | On form submit | 1 |
| `event-input` | `Event` | On input change | 1 |
| `event-scroll` | `Event` | On page scroll | 0 |
| `event-keydown` | `Event` | On key press | 1 |
| `event-hashchange` | `Event` | On route hash change | 0 |
| `event-define` | `Event` | Define | 1 |
| `event-hover` | `Event` | On pointer hover | 1 |
| `event-intersect` | `Event` | On scroll into view | 1 |
| `event-timer` | `Event` | On timer tick | 1 |
| `event-custom` | `Event` | On custom event | 1 |
| `control-repeat` | `Control` | repeat | 1 |
| `control-if` | `Control` | if | 2 |
| `control-if-else` | `Control` | if not equal | 2 |
| `control-foreach` | `Control` | for each | 2 |
| `control-wait` | `Control` | wait (ms) | 1 |
| `control-debounce` | `Control` | debounce (ms) | 2 |
| `control-interval` | `Control` | every (ms) | 1 |
| `control-try` | `Control` | try / catch error | 1 |
| `source-direct` | `Source` | add source directly | 1 |
| `action-set-text` | `View` | setText | 2 |
| `action-load-url` | `View` | loadUrl | 2 |
| `action-toggle-class` | `View` | toggleClass | 2 |
| `action-set-style` | `View` | setStyle | 3 |
| `action-set-visible` | `View` | setVisible | 2 |
| `action-scroll-to` | `View` | scrollTo | 1 |
| `action-navigate` | `View` | navigateTo | 1 |
| `action-toast` | `View` | showNotice | 1 |
| `action-call-fn` | `View` | callFunction | 1 |
| `action-set-var` | `Variable` | set | 2 |
| `action-inc-var` | `Variable` | change | 2 |
| `action-storage-save` | `Variable` | saveStorage | 2 |
| `list-create` | `List` | createList | 2 |
| `list-add` | `List` | add | 2 |
| `list-delete-at` | `List` | delete at | 2 |
| `list-clear` | `List` | clear | 1 |
| `action-copy-clipboard` | `View` | copy text | 1 |
| `action-toggle-attr` | `View` | toggle attr | 2 |
| `action-storage-load` | `Variable` | load storage | 2 |
| `action-console-log` | `Source` | console log | 1 |
| `action-fetch` | `Network` | fetch | 3 |
| `action-fetch-json` | `Network` | fetch JSON API | 3 |
| `action-ws-connect` | `Network` | WebSocket listen | 2 |
| `action-auth-guard` | `Auth` | require auth key | 2 |
| `action-filter-list` | `View` | filter elements | 2 |
| `action-cart-add` | `Commerce` | add to cart | 2 |
| `action-form-validate` | `View` | validate input | 2 |
| `action-open-dialog` | `View` | open dialog modal | 1 |
| `action-close-dialog` | `View` | close dialog modal | 1 |
| `action-scroll-anchor` | `View` | scroll to anchor | 1 |
| `action-apply-discount` | `Commerce` | apply promo discount | 4 |
| `action-math-eval` | `Operator` | compute math formula | 4 |
| `action-unlock-content` | `Auth` | unlock private section | 3 |
| `action-social-post` | `List` | publish social post | 3 |
| `action-send-email` | `Network` | send email form | 2 |
| `action-add-class` | `View` | addClass | 2 |
| `action-remove-class` | `View` | removeClass | 2 |
| `action-set-attr` | `View` | setAttribute | 3 |
| `action-focus` | `View` | focus element | 1 |
| `action-dispatch-event` | `Source` | dispatch custom event | 1 |
| `action-media-control` | `Media` | control video/audio | 2 |
| `action-toggle-theme` | `View` | toggle page theme | 1 |
| `action-share-link` | `View` | share page URL | 2 |
| `action-shortlink` | `Network` | copy shortlink | 3 |
| `action-api-connect` | `Network` | API Connect (JSON) | 4 |
| `action-url-params` | `Variable` | read URL query param | 3 |
| `action-auth-session` | `Auth` | manage auth session | 3 |
| `action-shortcut-bind` | `Control` | on shortcut Ctrl+ | 1 |
| `action-scroll-progress` | `View` | update scroll progress | 2 |
| `api-rest-get` | `Network` | REST GET endpoint | 3 |
| `api-rest-post` | `Network` | REST POST JSON | 4 |
| `api-rest-put` | `Network` | REST PUT update | 3 |
| `api-rest-patch` | `Network` | REST PATCH fields | 3 |
| `api-rest-delete` | `Network` | REST DELETE resource | 2 |
| `api-graphql-query` | `Cloud` | GraphQL query | 4 |
| `api-graphql-mutate` | `Cloud` | GraphQL mutation | 4 |
| `api-webhook-send` | `Cloud` | send webhook JSON | 3 |
| `api-sse-subscribe` | `Network` | subscribe SSE stream | 3 |
| `api-set-auth-header` | `Auth` | set API auth bearer token | 2 |
| `api-poll-endpoint` | `Network` | poll API on interval | 4 |
| `api-upload-multipart` | `Network` | upload file FormData | 3 |
| `db-query-endpoint` | `Database` | DB query table endpoint | 5 |
| `db-insert-row` | `Database` | DB insert row | 4 |
| `db-update-row` | `Database` | DB update row by ID | 4 |
| `db-delete-row` | `Database` | DB delete row by ID | 3 |
| `db-paginate-list` | `Database` | DB paginate records | 4 |
| `db-search-records` | `Database` | DB search records | 3 |
| `db-indexeddb-save` | `Database` | IndexedDB save record | 3 |
| `db-indexeddb-load` | `Database` | IndexedDB load record | 3 |
| `db-indexeddb-delete` | `Database` | IndexedDB delete key | 2 |
| `db-cache-ttl` | `Database` | cache API with TTL | 3 |
| `supabase-init` | `Database` | Supabase connect project | 2 |
| `supabase-select` | `Database` | Supabase select rows | 5 |
| `supabase-insert` | `Database` | Supabase insert row | 3 |
| `supabase-update` | `Database` | Supabase update rows | 3 |
| `supabase-delete` | `Database` | Supabase delete rows | 2 |
| `supabase-auth-signin` | `Auth` | Supabase sign in password | 3 |
| `supabase-auth-signup` | `Auth` | Supabase sign up user | 2 |
| `supabase-storage-upload` | `Cloud` | Supabase upload to bucket | 3 |
| `firebase-init` | `Cloud` | Firebase connect project | 2 |
| `firebase-firestore-get` | `Database` | Firestore get document | 4 |
| `firebase-firestore-set` | `Database` | Firestore write document | 3 |
| `firebase-firestore-query` | `Database` | Firestore list collection | 3 |
| `firebase-rtdb-read` | `Database` | Firebase RTDB read JSON | 4 |
| `firebase-rtdb-write` | `Database` | Firebase RTDB write JSON | 3 |
| `firebase-auth-signin` | `Auth` | Firebase sign in email | 3 |
| `firebase-analytics-log` | `Cloud` | log analytics metric | 2 |
| `backend-php-call` | `Cloud` | call PHP handler | 4 |
| `backend-laravel-action` | `Cloud` | call Laravel API route | 4 |
| `backend-laravel-csrf` | `Auth` | sync Laravel / Rails CSRF | 1 |
| `backend-ruby-rails-call` | `Cloud` | call Ruby / Rails route | 4 |
| `backend-fastapi-call` | `Cloud` | call FastAPI / Python route | 4 |
| `backend-stripe-checkout` | `Commerce` | create hosted checkout session | 2 |
| `backend-resend-email` | `Cloud` | send transactional email API | 3 |
| `data-json-parse` | `Data` | parse JSON variable | 2 |
| `data-json-stringify` | `Data` | stringify JSON to text | 3 |
| `data-json-path` | `Data` | extract JSON path | 4 |
| `data-template-render` | `Data` | render template string | 2 |
| `data-string-format` | `Data` | format text case | 2 |
| `data-array-sort` | `List` | sort list items | 2 |
| `data-array-map-render` | `Data` | render list into container | 3 |
| `data-csv-export` | `Data` | export list as CSV | 2 |
| `date-format-now` | `Device` | write formatted timestamp | 2 |
| `date-countdown-start` | `Device` | start countdown timer | 2 |
| `device-geolocation` | `Device` | request visitor coordinates | 1 |
| `device-online-check` | `Device` | check network status | 2 |
| `device-notification` | `Device` | show browser notification | 2 |
| `device-download-file` | `Device` | download state as text file | 2 |
| `device-print-page` | `Device` | print / export PDF dialog | 0 |
| `device-fullscreen-toggle` | `Device` | toggle fullscreen stage | 1 |
| `analytics-track-event` | `Variable` | track custom metric | 2 |
| `analytics-page-view` | `Variable` | record page view count | 2 |
| `storage-cookie-set` | `Auth` | set SameSite cookie | 3 |
| `storage-cookie-get` | `Auth` | read cookie into var | 2 |
| `storage-session-save` | `Variable` | save sessionStorage value | 2 |
| `storage-session-load` | `Variable` | load sessionStorage value | 2 |
| `editorial-clap-increment` | `Platform` | increment editorial clap (+1..50) | 3 |
| `forum-upvote-toggle` | `Platform` | toggle forum upvote | 2 |
| `wattpad-chapter-switch` | `Platform` | switch serialized chapter | 3 |
| `ui-show-custom-toast` | `View` | show custom chrome toast | 1 |
| `ui-open-custom-dialog` | `View` | open/close custom dialog | 2 |
| `db-mock-collection-query` | `Database` | query connected DB or mock data | 4 |
| `cf-worker-fetch` | `Cloudflare` | Cloudflare Worker fetch | 4 |
| `cf-turnstile-verify` | `Cloudflare` | Verify Turnstile token | 3 |
| `cf-kv-read` | `Cloudflare` | Cloudflare KV get | 4 |
| `cf-kv-write` | `Cloudflare` | Cloudflare KV put | 4 |
| `cf-d1-query` | `Cloudflare` | Cloudflare D1 query | 4 |
| `cf-r2-presign` | `Cloudflare` | Cloudflare R2 upload URL | 3 |
| `cf-pages-deploy-hook` | `Cloudflare` | Trigger Pages deploy hook | 2 |
| `cf-waf-challenge-check` | `Cloudflare` | Render Turnstile / WAF box | 3 |
| `cf-geo-country-read` | `Cloudflare` | Read visitor CF country | 3 |
| `cf-cache-purge` | `Cloudflare` | Trigger edge cache purge | 3 |
| `sec-password-strength` | `Security` | Score password strength | 3 |
| `sec-hash-sha256` | `Security` | Hash text with SHA-256 | 2 |
| `sec-rate-limit-client` | `Security` | Client action throttle | 3 |
| `sec-sanitize-html` | `Security` | Sanitize plain text to DOM | 2 |
| `sec-csrf-attach` | `Security` | Attach CSRF header token | 2 |
| `sec-lock-screen-pin` | `Security` | Validate 6-digit PIN / MFA | 3 |
| `sec-session-timeout` | `Security` | Idle session timeout lock | 3 |
| `sec-card-luhn-validate` | `Security` | Validate card number (Luhn) | 3 |
| `sec-payment-tokenize` | `Security` | Call payment checkout session | 3 |
| `sec-wallet-balance-check` | `Security` | Check wallet balance threshold | 3 |
| `sec-geo-block-country` | `Security` | Gate block by country code | 3 |
| `sec-ip-allowlist-check` | `Security` | Verify IP allowlist API | 3 |
| `llm-chat-complete` | `AI & LLM` | Call BYOK LLM completion | 4 |
| `llm-stream-response` | `AI & LLM` | Stream LLM response chunks | 3 |
| `llm-summarize-element` | `AI & LLM` | Summarize element via BYOK | 3 |
| `llm-translate-text` | `AI & LLM` | Translate element via BYOK API | 3 |
| `llm-classify-intent` | `AI & LLM` | Classify input intent | 3 |
| `llm-extract-json` | `AI & LLM` | Parse JSON from LLM reply | 2 |
| `llm-embeddings-search` | `AI & LLM` | Query docs index endpoint | 4 |
| `llm-moderate-input` | `AI & LLM` | Check input length & safety | 2 |
| `llm-prompt-template` | `AI & LLM` | Build prompt from template | 3 |
| `llm-memory-append` | `AI & LLM` | Append chat turn to memory | 3 |
| `llm-memory-clear` | `AI & LLM` | Clear AI chat memory | 1 |
| `llm-fallback-router` | `AI & LLM` | Try primary then backup LLM | 4 |
| `app-chat-send` | `Platform` | Send team chat webhook | 4 |
| `app-search-autocorrect` | `Platform` | Live filter page list | 2 |
| `app-currency-convert` | `Platform` | Convert price currency (FX) | 4 |
| `app-language-switch` | `Platform` | Switch visitor language | 2 |
| `app-book-chapter-load` | `Platform` | Load book chapter endpoint | 3 |
| `app-book-bookmark-save` | `Platform` | Save reading progress | 3 |
| `app-locator-nearest` | `Platform` | Filter store locator cards | 2 |
| `app-domain-whois-check` | `Platform` | Check domain availability API | 3 |
| `app-builder-add-widget` | `Platform` | Clone builder widget template | 2 |
| `app-custom-db-adapter` | `Platform` | Custom SQL/DB API query | 4 |
| `form-validate-email` | `Control` | Validate email (with fallback) | 4 |
| `form-validate-phone` | `Control` | Validate phone number | 4 |
| `form-validate-url` | `Control` | Validate HTTPS URL | 4 |
| `form-validate-range` | `Control` | Validate numeric range | 4 |
| `form-validate-match` | `Control` | Check two fields match | 4 |
| `form-sanitize-trim` | `Variable` | Trim & normalize whitespace | 3 |
| `form-char-counter` | `View` | Update live character count | 3 |
| `form-mask-phone` | `View` | Format phone digits (XXX) | 1 |
| `form-mask-date` | `View` | Format date MM/YY | 1 |
| `form-mask-currency` | `Commerce` | Format numeric input to 2 decimals | 2 |
| `form-disable-submit` | `Control` | Disable button during submit | 2 |
| `form-enable-submit` | `Control` | Re-enable submit button | 2 |
| `form-reset-clean` | `Control` | Reset form fields cleanly | 1 |
| `form-serialize-json` | `Data` | Serialize form to JSON state | 2 |
| `form-autosave-draft` | `Data` | Autosave form draft locally | 2 |
| `form-restore-draft` | `Data` | Restore saved form draft | 2 |
| `form-clear-draft` | `Data` | Clear stored form draft | 1 |
| `form-step-next` | `Control` | Advance multi-step index | 2 |
| `form-step-prev` | `Control` | Go back multi-step index | 1 |
| `form-inline-error` | `View` | Show / clear inline form error | 2 |
| `dom-toggle-attribute` | `View` | Toggle HTML attribute on node | 2 |
| `dom-set-aria-expanded` | `View` | Toggle aria-expanded state | 1 |
| `dom-trap-focus` | `View` | Move keyboard focus into dialog | 1 |
| `dom-scroll-top` | `View` | Smooth scroll to page top | 0 |
| `dom-scroll-bottom` | `View` | Scroll container to bottom | 1 |
| `dom-toggle-accordion` | `View` | Toggle <details> accordion item | 1 |
| `dom-activate-tab` | `View` | Switch active tab panel index | 2 |
| `dom-swap-text-pair` | `View` | Toggle element text between A / B | 3 |
| `dom-count-up-number` | `View` | Animate metric counter to target | 3 |
| `dom-copy-node-text` | `Device` | Copy element text with fallback notice | 2 |
| `dom-theme-apply-accent` | `View` | Set live CSS accent variable | 1 |
| `dom-sticky-shadow` | `View` | Apply navbar shadow on scroll | 1 |
| `dom-lazy-img-fallback` | `Media` | Swap broken <img> to fallback SVG | 1 |
| `dom-empty-state-toggle` | `View` | Show empty state when list is empty | 2 |
| `dom-skeleton-hide` | `View` | Hide skeleton loader & reveal body | 2 |
| `dom-badge-pulse-set` | `View` | Update numeric count badge | 2 |
| `dom-filter-by-data` | `List` | Filter cards by category value | 2 |
| `dom-sort-children-az` | `List` | Sort list items A-Z / Z-A | 2 |
| `dom-drawer-open` | `View` | Open slide-over drawer safely | 1 |
| `dom-drawer-close` | `View` | Close slide-over drawer cleanly | 1 |
| `calc-add` | `Operator` | Add variable + number | 3 |
| `calc-sub` | `Operator` | Subtract variable - number | 3 |
| `calc-mul` | `Operator` | Multiply variable * factor | 3 |
| `calc-div-safe` | `Operator` | Divide safely (zero-guarded) | 4 |
| `calc-percent-of` | `Operator` | Calculate percentage value | 3 |
| `calc-clamp-range` | `Operator` | Clamp number inside min..max | 3 |
| `calc-round-fixed` | `Operator` | Round number to N decimals | 3 |
| `calc-format-number` | `View` | Format localized number cleanly | 3 |
| `calc-format-date-iso` | `Data` | Format today ISO / locale date | 2 |
| `calc-slugify-text` | `Variable` | Convert text to URL slug | 3 |
| `calc-uppercase` | `Variable` | Transform text to UPPERCASE | 2 |
| `calc-lowercase` | `Variable` | Transform text to lowercase | 2 |
| `calc-list-sort` | `List` | Sort list items cleanly | 2 |
| `calc-list-unique` | `List` | Deduplicate list items | 1 |
| `calc-list-filter-text` | `List` | Filter list by substring into target list | 3 |
| `calc-state-merge` | `Variable` | Merge JSON fields into state.payload | 2 |
| `calc-state-toggle-bool` | `Variable` | Flip boolean state variable | 1 |
| `calc-state-reset-key` | `Variable` | Reset state variable to default | 2 |
| `calc-read-storage-json` | `Variable` | Read JSON key with fallback | 3 |
| `calc-write-storage-json` | `Variable` | Save state JSON to localStorage | 2 |
| `net-fetch-timeout-fallback` | `Network` | Fetch JSON with timeout & fallback | 4 |
| `net-fetch-retry-backoff` | `Network` | Retry fetch cleanly (up to 3x) | 4 |
| `net-cache-first-fetch` | `Network` | Stale-while-revalidate GET cache | 3 |
| `net-offline-queue-save` | `Network` | Queue payload when offline | 2 |
| `net-offline-queue-flush` | `Network` | Flush queued offline submissions | 2 |
| `net-health-ping-badge` | `Network` | Check endpoint health badge | 4 |
| `net-circuit-breaker-get` | `Network` | Circuit-breaker guarded fetch | 3 |
| `net-fallback-mirror-fetch` | `Network` | Fetch primary URL or backup mirror | 3 |
| `net-graphql-safe-query` | `Cloud` | Safe GraphQL query with error guard | 4 |
| `net-webhook-signed-post` | `Network` | POST signed JSON event with timestamp | 3 |
| `net-sse-stream-safe` | `Network` | Connect EventSource with auto-fallback | 3 |
| `net-ws-reconnect-send` | `Network` | Send message over safe WebSocket | 2 |
| `net-beacon-analytics` | `Data` | Send privacy-safe navigator beacon | 2 |
| `net-upload-size-check` | `Media` | Validate upload file size MB limit | 4 |
| `net-download-blob-json` | `Data` | Download state JSON file | 2 |
| `net-clear-api-cache` | `Network` | Invalidate cached API responses | 1 |
| `net-parse-csv-rows` | `Data` | Parse CSV string into state list | 2 |
| `net-map-response-field` | `Data` | Extract nested field with fallback | 4 |
| `net-status-banner-sync` | `Device` | Update offline / online status banner | 2 |
| `net-cors-proxy-fallback` | `Network` | Fetch endpoint with same-origin proxy fallback | 3 |
| `guard-require-auth-redirect` | `Security` | Require session or redirect safely | 2 |
| `guard-check-role-hide` | `Security` | Hide UI unless role matches | 2 |
| `guard-consent-banner-accept` | `Security` | Save privacy consent & hide banner | 2 |
| `guard-consent-check-var` | `Security` | Read privacy consent preference | 2 |
| `guard-revoke-session-clean` | `Auth` | Sign out & wipe session storage | 2 |
| `guard-mask-email-display` | `Security` | Mask email address for display | 3 |
| `guard-escape-url-safe` | `Security` | Allow only https:// in link URL | 3 |
| `guard-honeypot-check` | `Security` | Verify anti-spam honeypot field empty | 2 |
| `guard-csrf-meta-sync` | `Security` | Read <meta name="csrf-token"> tag | 1 |
| `guard-password-match-check` | `Auth` | Verify password & confirm match | 3 |
| `guard-otp-countdown` | `Auth` | Start resend OTP cooldown timer | 2 |
| `guard-ip-rate-cooldown` | `Security` | Throttle repeated clicks with notice | 3 |
| `guard-domain-allow-check` | `Security` | Verify approved embed hostname | 2 |
| `guard-age-gate-verify` | `Auth` | Save age-gate verification cookie | 2 |
| `guard-passcode-unlock-box` | `Auth` | Validate member passcode gate | 3 |
| `guard-redact-log-safe` | `Security` | Redact sensitive patterns before display | 2 |
| `guard-token-expiry-warn` | `Auth` | Warn visitor if session expires soon | 2 |
| `guard-device-biometric-hint` | `Device` | Detect WebAuthn passkey support | 2 |
| `guard-audit-user-action` | `Security` | Record non-PII action event locally | 1 |
| `guard-clear-sensitive-inputs` | `Security` | Wipe card & password fields after submit | 1 |
| `shop-cart-totals` | `Commerce` | Compute cart item count & subtotal | 3 |
| `shop-cart-inc-qty` | `Commerce` | Increment cart item quantity | 2 |
| `shop-cart-dec-qty` | `Commerce` | Decrement cart item quantity (min 0) | 1 |
| `shop-cart-remove-item` | `Commerce` | Remove item cleanly from cart | 1 |
| `shop-cart-clear-safe` | `Commerce` | Clear shopping cart & saved state | 1 |
| `shop-tax-calc-rate` | `Commerce` | Compute estimated sales tax | 3 |
| `shop-shipping-tier-fee` | `Commerce` | Calculate free-shipping threshold | 3 |
| `shop-coupon-tier-apply` | `Commerce` | Validate multi-code promo discount | 4 |
| `shop-currency-format-node` | `Commerce` | Format element number in currency | 3 |
| `shop-wishlist-toggle` | `Commerce` | Toggle saved wishlist item | 2 |
| `shop-stock-badge-sync` | `Commerce` | Update inventory availability pill | 2 |
| `shop-subscription-toggle` | `Commerce` | Switch Monthly / Annual plan price | 3 |
| `shop-invoice-preview-text` | `Commerce` | Render plain-text order summary | 2 |
| `shop-loyalty-points-add` | `Commerce` | Add loyalty points to local balance | 2 |
| `shop-tip-percent-calc` | `Commerce` | Compute optional gratuity / tip | 2 |
| `shop-gift-note-attach` | `Commerce` | Attach trimmed gift note (max 200) | 1 |
| `shop-checkout-validate-all` | `Commerce` | Verify cart & customer fields ready | 3 |
| `shop-donation-progress-bar` | `Commerce` | Update donation goal progress bar | 3 |
| `shop-refund-request-post` | `Commerce` | POST refund request safely | 3 |
| `shop-order-track-lookup` | `Commerce` | Look up order tracking status | 4 |
| `edge-d1-paginated` | `Cloudflare` | Fetch paginated D1 rows | 4 |
| `edge-d1-insert-safe` | `Cloudflare` | Insert row into Cloudflare D1 API | 3 |
| `edge-kv-cache-read` | `Cloudflare` | Read edge KV JSON with default | 3 |
| `edge-kv-cache-purge` | `Cloudflare` | Invalidate Worker KV key | 2 |
| `edge-r2-upload-metadata` | `Cloudflare` | Fetch R2 object metadata JSON | 3 |
| `edge-turnstile-reset` | `Cloudflare` | Reset Cloudflare Turnstile widget | 0 |
| `edge-worker-ab-split` | `Cloudflare` | Deterministic A/B variant split | 2 |
| `edge-feature-flag-check` | `Cloudflare` | Check remote feature flag route | 3 |
| `edge-supabase-select` | `Database` | Query Supabase REST rows (safe) | 3 |
| `edge-supabase-insert` | `Database` | Insert Supabase REST row (safe) | 3 |
| `edge-firebase-doc-read` | `Database` | Read Firebase document API | 3 |
| `edge-firebase-doc-write` | `Database` | Write Firebase document API | 3 |
| `edge-php-endpoint-post` | `Cloud` | POST form data to PHP handler | 3 |
| `edge-laravel-csrf-fetch` | `Cloud` | POST JSON to Laravel w/ CSRF token | 3 |
| `edge-rails-form-patch` | `Cloud` | PATCH JSON to Ruby on Rails | 3 |
| `edge-postgres-rpc-call` | `Database` | Call PostgreSQL query API cleanly | 3 |
| `edge-mysql-query-post` | `Database` | Call MySQL query API cleanly | 3 |
| `edge-mongodb-find-post` | `Database` | Query MongoDB collection API | 3 |
| `edge-sqlite-backup-export` | `Database` | Request SQLite JSON snapshot | 2 |
| `edge-fastapi-json-rpc` | `Cloud` | Call Python FastAPI JSON endpoint | 3 |
| `kit-ai-prompt-fallback` | `AI & LLM` | Send BYOK AI prompt with fallback | 4 |
| `kit-ai-stream-append` | `AI & LLM` | Append user + pending AI chat bubbles | 2 |
| `kit-ai-system-preset` | `AI & LLM` | Set system instruction preset | 1 |
| `kit-ai-token-estimate` | `AI & LLM` | Estimate prompt word/token budget | 2 |
| `kit-ai-safety-trim` | `AI & LLM` | Clamp prompt length cleanly | 2 |
| `kit-search-highlight-count` | `Platform` | Update live matching results counter | 2 |
| `kit-search-recent-save` | `Platform` | Save recent search term locally | 2 |
| `kit-search-recent-clear` | `Platform` | Clear recent search history | 1 |
| `kit-chat-typing-indicator` | `Platform` | Toggle temporary typing indicator | 2 |
| `kit-chat-mark-read` | `Platform` | Mark chat conversation as read | 1 |
| `kit-mail-draft-compose` | `Platform` | Open safe prefilled mailto draft | 2 |
| `kit-store-hours-status` | `Platform` | Display Open / Closed store status | 3 |
| `kit-book-font-size-step` | `Platform` | Adjust reader font size (px) | 2 |
| `kit-book-progress-pct` | `Platform` | Compute chapter reading progress % | 1 |
| `kit-video-seek-seconds` | `Media` | Jump video +/- N seconds | 2 |
| `kit-video-playback-rate` | `Media` | Set media playback speed (1.5x) | 2 |
| `kit-audio-mute-toggle` | `Media` | Toggle media mute & label | 2 |
| `kit-builder-grid-snap` | `Platform` | Toggle builder grid columns cleanly | 2 |
| `kit-domain-tld-suggest` | `Platform` | Generate clean TLD domain variants | 2 |
| `kit-notification-badge-clear` | `Platform` | Dismiss notification list cleanly | 2 |
| `crm-lead-score` | `Data` | Compute lead score | 4 |
| `crm-ticket-priority` | `Control` | Classify ticket priority | 3 |
| `crm-sla-timer` | `View` | Render SLA countdown badge | 2 |
| `crm-pipeline-stage` | `Data` | Update deal pipeline stage | 3 |
| `crm-contact-dedupe` | `List` | Deduplicate CRM contacts list | 1 |
| `crm-weighted-forecast` | `Operator` | Compute weighted deal value | 3 |
| `crm-pin-note` | `Data` | Save pinned account note | 3 |
| `crm-escalate-ticket` | `Network` | Escalate support ticket POST | 3 |
| `crm-csat-submit` | `Network` | Submit CSAT rating response | 3 |
| `crm-assign-owner` | `Data` | Assign ticket owner round-robin | 3 |
| `crm-tag-contact` | `List` | Append tag to active contact | 2 |
| `crm-merge-fields` | `Operator` | Interpolate CRM merge tokens | 2 |
| `crm-deal-probability` | `Operator` | Map stage to win probability | 3 |
| `crm-churn-flag` | `Control` | Flag low engagement churn risk | 3 |
| `crm-renewal-reminder` | `View` | Compute contract days to renewal | 2 |
| `crm-activity-log` | `List` | Append CRM timeline event | 2 |
| `crm-filter-pipeline` | `View` | Filter board cards by stage | 2 |
| `crm-export-leads` | `Data` | Download CRM leads JSON | 2 |
| `crm-queue-depth` | `View` | Display support queue depth | 2 |
| `crm-sla-badge` | `View` | Highlight overdue SLA item | 3 |
| `cal-slot-filter` | `View` | Filter booking slots by period | 2 |
| `cal-timezone-convert` | `Operator` | Format time in visitor timezone | 3 |
| `cal-end-time-calc` | `Operator` | Add duration minutes to time | 2 |
| `cal-conflict-guard` | `Control` | Check slot overlap conflict | 3 |
| `cal-booking-token` | `Data` | Generate booking confirmation ID | 3 |
| `cal-recurring-preview` | `View` | Preview next 4 weekly occurrences | 2 |
| `cal-cancel-cutoff` | `Control` | Enforce 24h cancellation window | 3 |
| `cal-capacity-badge` | `View` | Update event seats left badge | 3 |
| `cal-waitlist-join` | `Network` | Submit event waitlist email | 3 |
| `cal-download-ics` | `Device` | Download .ics calendar invite | 2 |
| `cal-business-hours` | `Control` | Check Mon-Fri business hours | 3 |
| `cal-buffer-minutes` | `Operator` | Add prep buffer to duration | 3 |
| `cal-blackout-date` | `Control` | Reject holiday blackout date | 3 |
| `cal-duration-format` | `Operator` | Format minutes as Xh Ym | 2 |
| `cal-attendee-limit` | `Control` | Clamp attendee count to max | 3 |
| `cal-reschedule-link` | `View` | Build safe reschedule URL | 3 |
| `cal-reminder-offset` | `Data` | Store reminder lead preference | 2 |
| `cal-week-align` | `Operator` | Get Monday date of current week | 2 |
| `cal-day-label` | `Operator` | Format weekday name from date | 2 |
| `cal-slot-lock` | `Data` | Hold selected slot for 5 minutes | 3 |
| `bill-seat-proration` | `Commerce` | Estimate mid-cycle seat cost | 4 |
| `bill-usage-overage` | `Commerce` | Calculate metered overage fee | 4 |
| `bill-cycle-toggle` | `Commerce` | Switch monthly / annual pricing | 3 |
| `bill-quota-guard` | `Control` | Guard action against plan quota | 3 |
| `bill-metered-counter` | `View` | Update usage meter width & pct | 3 |
| `bill-vat-check` | `Control` | Validate EU VAT prefix format | 3 |
| `bill-invoice-sum` | `Commerce` | Sum invoice line items cleanly | 1 |
| `bill-trial-countdown` | `View` | Render trial days left label | 2 |
| `bill-plan-gate` | `Auth` | Show element for paid plan tier | 2 |
| `bill-dunning-banner` | `View` | Display payment past-due banner | 1 |
| `bill-credit-apply` | `Commerce` | Subtract account credit from due | 3 |
| `bill-currency-tier` | `Commerce` | Scale SaaS tier price by currency | 3 |
| `bill-tier-badge` | `View` | Update active workspace plan pill | 1 |
| `bill-seat-bounds` | `Control` | Clamp workspace seat stepper | 4 |
| `bill-renewal-date` | `View` | Compute next monthly billing date | 1 |
| `bill-portal-link` | `Network` | Request customer billing portal URL | 2 |
| `bill-receipt-print` | `Device` | Print / save PDF invoice | 0 |
| `bill-overage-alert` | `View` | Highlight >=80% quota warning | 3 |
| `bill-promo-check` | `Commerce` | Verify annual billing promo code | 2 |
| `bill-mrr-estimate` | `Operator` | Calculate seats x price MRR total | 3 |
| `cms-reading-time` | `Operator` | Calculate article reading time | 2 |
| `cms-heading-toc` | `View` | Build safe Table of Contents | 2 |
| `cms-tag-filter` | `View` | Filter CMS cards by category tag | 2 |
| `cms-status-badge` | `View` | Display Draft / Published status | 2 |
| `cms-i18n-swap` | `View` | Switch localized UI text bundle | 2 |
| `cms-rtl-toggle` | `View` | Switch LTR / RTL document direction | 1 |
| `cms-canonical-sync` | `View` | Update canonical link href | 1 |
| `cms-og-preview` | `View` | Update meta description dynamically | 1 |
| `cms-prose-render` | `View` | Render plain multi-paragraph prose | 2 |
| `cms-pagination-slice` | `View` | Paginate collection items slice | 3 |
| `cms-sort-date` | `View` | Sort CMS cards newest-first | 1 |
| `cms-search-highlight` | `View` | Filter & mark search matches safely | 2 |
| `cms-author-filter` | `View` | Filter posts by author attribute | 2 |
| `cms-related-posts` | `View` | Show top N related collection rows | 2 |
| `cms-featured-toggle` | `View` | Filter featured-only collection | 1 |
| `cms-archive-group` | `View` | Count entries inside collection grid | 2 |
| `cms-excerpt-trim` | `Operator` | Truncate long text cleanly to excerpt | 2 |
| `cms-slug-generate` | `Operator` | Generate clean URL slug from title | 2 |
| `cms-word-counter` | `View` | Live word count from input or prose | 2 |
| `cms-collection-bind` | `Network` | Load static CMS collection JSON | 2 |
| `ana-capture-utm` | `Data` | Capture UTM query parameters | 1 |
| `ana-funnel-step` | `Data` | Record funnel milestone locally | 1 |
| `ana-scroll-milestone` | `Data` | Track 25/50/75/100% scroll depth | 1 |
| `ana-cta-attribution` | `Data` | Save clicked CTA attribution tag | 1 |
| `ana-session-timer` | `View` | Display active session seconds | 1 |
| `ana-form-dropoff` | `Data` | Log last focused form field | 1 |
| `ana-nav-timing` | `Device` | Read DOM load timing (ms) | 1 |
| `ana-error-counter` | `Data` | Increment client error counter | 1 |
| `ana-ab-exposure` | `Data` | Log experiment exposure once | 1 |
| `ana-consent-beacon` | `Network` | Send consent-gated analytics beacon | 2 |
| `ana-outbound-link` | `Data` | Record outbound link destination | 1 |
| `ana-video-milestone` | `Media` | Compute video completion percent | 2 |
| `ana-search-query` | `List` | Record site search query history | 1 |
| `ana-rage-guard` | `Control` | Prevent duplicate rapid clicks | 2 |
| `ana-viewport-bucket` | `Device` | Classify mobile / tablet / desktop | 1 |
| `ana-referrer-classify` | `Data` | Classify document.referrer source | 1 |
| `ana-conversion-val` | `Commerce` | Record conversion value in state | 2 |
| `ana-clear-attrib` | `Data` | Reset stored UTM attribution | 1 |
| `ana-pageview-count` | `Data` | Increment session pageview counter | 1 |
| `ana-vitals-hint` | `Device` | Report first-paint timing metric | 1 |
| `pwa-online-status` | `Device` | Show Online / Offline banner status | 1 |
| `pwa-install-bind` | `Device` | Trigger captured PWA install prompt | 1 |
| `pwa-wakelock-toggle` | `Device` | Request screen wake lock safely | 1 |
| `pwa-web-share` | `Device` | Web Share API with clipboard fallback | 2 |
| `pwa-file-drop-guard` | `Security` | Validate dropped / selected file type | 3 |
| `pwa-image-dimensions` | `Media` | Display natural image pixel dimensions | 2 |
| `pwa-export-table-csv` | `Data` | Export HTML <table> rows to CSV | 2 |
| `pwa-print-trigger` | `Device` | Trigger clean page print dialog | 0 |
| `pwa-network-hint` | `Device` | Read effective network connection tier | 1 |
| `pwa-fullscreen-toggle` | `Device` | Toggle fullscreen for element | 1 |
| `pwa-vibrate-pulse` | `Device` | Trigger subtle haptic pulse | 1 |
| `pwa-storage-quota` | `Device` | Check browser storage estimate | 1 |
| `pwa-orientation-hint` | `Device` | Detect portrait vs landscape layout | 1 |
| `pwa-clipboard-read` | `Device` | Paste text from clipboard safely | 1 |
| `pwa-reorder-save` | `Data` | Persist container child order IDs | 2 |
| `pwa-dark-listen` | `View` | Sync with OS color-scheme preference | 1 |
| `pwa-shortcut-bind` | `Control` | Bind keyboard focus shortcut | 1 |
| `pwa-idle-detect` | `Data` | Record last user interaction time | 1 |
| `pwa-tab-pause` | `Media` | Pause media when tab becomes hidden | 1 |
| `pwa-badge-count` | `Device` | Set installed app icon badge count | 1 |
| `wf-rule-router` | `Control` | Route state value to target branch | 4 |
| `wf-approval-step` | `Control` | Advance approval workflow state | 2 |
| `wf-batch-map` | `List` | Normalize items across state list | 1 |
| `wf-rate-cooldown` | `Control` | Client cooldown gate (per key) | 3 |
| `wf-idempotency-uuid` | `Data` | Generate idempotency request key | 1 |
| `wf-dlq-save` | `Data` | Queue failed payload to dead-letter list | 2 |
| `wf-schedule-check` | `Control` | Check active campaign date window | 3 |
| `wf-diff-summary` | `Operator` | Compare old vs new draft values | 3 |
| `wf-schema-check` | `Control` | Verify required JSON keys exist | 3 |
| `wf-retry-counter` | `Control` | Increment bounded retry counter | 3 |
| `wf-circuit-reset` | `Data` | Reset API circuit breaker flag | 2 |
| `wf-step-progress` | `View` | Compute pipeline step completion % | 3 |
| `wf-webhook-header` | `Network` | POST signed idempotency webhook | 3 |
| `wf-payload-sanitize` | `Security` | Strip angle brackets from input | 2 |
| `wf-template-interp` | `Operator` | Format confirmation summary text | 3 |
| `wf-fallback-chain` | `Network` | Fetch primary endpoint with backup | 3 |
| `wf-debounce-submit` | `Control` | Disable button briefly on click | 2 |
| `wf-lock-submit` | `Control` | Toggle form busy attribute | 1 |
| `wf-queue-flush` | `Network` | Replay saved local dead-letter queue | 3 |
| `wf-audit-append` | `Data` | Append local audit trail item | 1 |
| `collab-broadcast-sync` | `Data` | Broadcast state update across tabs | 2 |
| `collab-optimistic-roll` | `Network` | Optimistic label update + rollback | 3 |
| `collab-unread-badge` | `View` | Update unread notification badge | 2 |
| `collab-notify-fallback` | `View` | Desktop notification with notice fallback | 2 |
| `collab-presence-ping` | `Network` | Send active workspace heartbeat | 1 |
| `collab-comment-append` | `View` | Append plain comment row safely | 2 |
| `collab-typing-clear` | `View` | Hide typing indicator safely | 1 |
| `collab-cursor-pill` | `View` | Display active editor role chip | 2 |
| `collab-version-check` | `Control` | Detect revision mismatch warning | 3 |
| `collab-activity-prepend` | `View` | Prepend entry to activity stream | 2 |
| `collab-mention-parse` | `Operator` | Extract @mentions from draft text | 1 |
| `collab-reaction-toggle` | `View` | Toggle upvote / reaction counter | 1 |
| `collab-thread-collapse` | `View` | Collapse or expand reply thread | 1 |
| `collab-read-receipt` | `Data` | Mark message thread read timestamp | 1 |
| `collab-draft-sync` | `Data` | Mirror composer draft across tabs | 2 |
| `collab-edit-lock` | `Control` | Toggle read-only editing lock | 1 |
| `collab-avatar-list` | `View` | Update active collaborators count | 2 |
| `collab-filter-unread` | `View` | Show only unread thread items | 1 |
| `collab-mute-channel` | `Data` | Toggle muted notifications flag | 1 |
| `collab-pin-message` | `View` | Pin selected notice text to banner | 2 |
| `ops-service-aggregate` | `Cloud` | Summarize multi-service health | 2 |
| `ops-maint-countdown` | `View` | Display maintenance notice timer | 2 |
| `ops-region-ping` | `Network` | Measure round-trip latency (ms) | 2 |
| `ops-gdpr-export` | `Security` | Download user local preferences JSON | 1 |
| `ops-cookie-matrix` | `Security` | Save granular cookie preference map | 2 |
| `ops-sec-header-note` | `Security` | Inspect browser protocol HTTPS check | 1 |
| `ops-killswitch-read` | `Cloudflare` | Poll remote kill-switch flag | 2 |
| `ops-cache-bust` | `Operator` | Append cache-bust timestamp to src | 1 |
| `ops-backup-download` | `Data` | Export runtime state snapshot JSON | 1 |
| `ops-dismiss-incident` | `View` | Dismiss incident banner by ID | 2 |
| `ops-health-retry` | `Network` | Probe health URL and update chip | 2 |
| `ops-uptime-calc` | `Operator` | Calculate SLA uptime percentage | 2 |
| `ops-env-badge` | `View` | Detect localhost vs production host | 1 |
| `ops-log-filter` | `View` | Filter log rows by severity level | 2 |
| `ops-support-bundle` | `Device` | Copy safe diagnostic info summary | 1 |
| `ops-release-banner` | `View` | Show release note banner once | 2 |
| `ops-sla-chip` | `View` | Format latency threshold status pill | 2 |
| `ops-failover-switch` | `Network` | Switch active API base URL | 2 |
| `ops-diag-ping` | `Network` | Check CDN edge status endpoint | 2 |
| `ops-ratelimit-read` | `Network` | Inspect API rate-limit remaining header | 2 |
| `u-mot-scroll-reveal` | `View` | animate element on scroll entry | 2 |
| `u-mot-parallax-layer` | `View` | bind scroll parallax offset | 2 |
| `u-mot-counter-animate` | `View` | count number up on reveal | 3 |
| `u-mot-scroll-progress` | `View` | update scroll reading progress | 1 |
| `u-mot-sticky-pin` | `View` | pin element sticky on scroll | 2 |
| `u-mot-horizontal-track` | `View` | scroll horizontal card track | 2 |
| `u-mot-marquee-toggle` | `View` | toggle ticker marquee motion | 1 |
| `u-mot-card-tilt` | `View` | enable subtle 3D pointer tilt | 1 |
| `u-mot-stagger-children` | `View` | stagger child reveal delays | 2 |
| `u-mot-split-compare` | `View` | update before/after split slider | 2 |
| `u-mot-smooth-scroll-top` | `Control` | scroll page smoothly to top | 1 |
| `u-mot-reduced-motion-guard` | `Control` | check prefers-reduced-motion | 1 |
| `u-mot-scroll-snap-next` | `View` | advance horizontal snap slide | 2 |
| `u-mot-scroll-snap-prev` | `View` | rewind horizontal snap slide | 2 |
| `u-mot-section-spy` | `View` | highlight active nav link on scroll | 2 |
| `u-mot-header-shrink` | `View` | compact sticky header on scroll | 2 |
| `u-mot-fade-on-leave` | `View` | fade panel opacity smoothly | 1 |
| `u-mot-scale-on-scroll` | `View` | scale visual frame on scroll | 2 |
| `u-mot-typewriter-run` | `View` | reveal headline words sequentially | 1 |
| `u-mot-number-roller` | `View` | roll currency/KPI figure up | 2 |
| `u-mot-drawer-slide` | `View` | toggle slide-over drawer panel | 1 |
| `u-mot-tab-indicator-glide` | `View` | glide active tab underline | 1 |
| `u-mot-accord-spring` | `View` | toggle accordion section open | 1 |
| `u-mot-backdrop-dim` | `View` | dim modal backdrop overlay | 1 |
| `u-mot-hover-elevate` | `View` | toggle card lift highlight | 1 |
| `u-mot-magnetic-nudge` | `View` | reset interactive CTA position | 1 |
| `u-mot-carousel-auto` | `View` | start timed slide advance | 1 |
| `u-mot-carousel-pause` | `View` | pause timed slide advance | 1 |
| `u-mot-skeleton-resolve` | `View` | swap loading skeleton for content | 1 |
| `u-mot-progress-ring` | `View` | update circular progress ring | 1 |
| `u-mot-scroll-unlock-cta` | `View` | enable CTA once bottom reached | 1 |
| `u-mot-anchor-offset-scroll` | `View` | scroll to anchor below sticky bar | 1 |
| `u-mot-image-zoom-hover` | `Media` | toggle lightbox image zoom | 1 |
| `u-mot-timeline-scrub` | `View` | step vertical timeline marker | 1 |
| `u-mot-floating-dock-hide` | `View` | auto-hide bottom dock on down scroll | 1 |
| `u-mot-view-transition-go` | `Control` | navigate with View Transition API | 1 |
| `u-crm-lead-qualify` | `Data` | qualify CRM lead against rules | 2 |
| `u-crm-deal-advance` | `Data` | advance deal to next pipeline stage | 2 |
| `u-crm-deal-retreat` | `Data` | move deal back one stage | 2 |
| `u-crm-pipeline-sum` | `Data` | sum active pipeline deal values | 2 |
| `u-crm-weighted-forecast` | `Data` | calculate weighted revenue forecast | 3 |
| `u-crm-assign-owner` | `Data` | assign account owner to record | 2 |
| `u-crm-add-tag` | `List` | append CRM tag to contact | 2 |
| `u-crm-remove-tag` | `List` | remove tag from CRM contact | 2 |
| `u-crm-log-call` | `Data` | log completed sales call | 2 |
| `u-crm-log-email` | `Data` | log outbound client email | 2 |
| `u-crm-log-meeting` | `Data` | record discovery meeting notes | 1 |
| `u-crm-schedule-followup` | `Data` | schedule next follow-up task | 2 |
| `u-crm-sla-countdown` | `Data` | update support SLA response timer | 2 |
| `u-crm-account-health` | `Data` | compute account health score | 1 |
| `u-crm-churn-risk-eval` | `Data` | flag inactive renewal risk | 1 |
| `u-crm-contact-dedupe` | `List` | deduplicate contacts by email | 1 |
| `u-crm-territory-route` | `Control` | route lead by region territory | 1 |
| `u-crm-round-robin` | `Control` | rotate owner via round-robin index | 1 |
| `u-crm-quote-approve` | `Commerce` | mark sales quote approved | 2 |
| `u-crm-contract-send` | `Network` | dispatch agreement signature packet | 1 |
| `u-crm-ticket-escalate` | `Data` | escalate priority support ticket | 1 |
| `u-crm-ticket-resolve` | `Data` | resolve & close support ticket | 1 |
| `u-crm-csat-record` | `Data` | save CSAT feedback rating | 1 |
| `u-crm-nps-classify` | `Operator` | classify NPS promoter/detractor | 1 |
| `u-crm-filter-stage` | `View` | filter pipeline cards by stage | 2 |
| `u-crm-filter-owner` | `View` | filter deals by account owner | 1 |
| `u-crm-sort-deal-value` | `List` | sort opportunities by deal value | 2 |
| `u-crm-sequence-enroll` | `Data` | enroll contact in email sequence | 1 |
| `u-crm-sequence-pause` | `Data` | pause sequence on contact reply | 1 |
| `u-crm-export-leads-csv` | `Device` | download leads list as CSV | 1 |
| `u-crm-import-contacts-json` | `Data` | parse JSON contacts import | 1 |
| `u-crm-merge-records` | `Data` | merge secondary contact into primary | 1 |
| `u-crm-pin-note` | `View` | pin note to top of timeline | 1 |
| `u-crm-win-loss-reason` | `Data` | record closed-deal outcome reason | 1 |
| `u-crm-quota-progress` | `View` | update quarterly quota bar width | 1 |
| `u-crm-task-complete` | `View` | toggle CRM follow-up checkbox | 1 |
| `u-dns-domain-validate` | `Operator` | validate FQDN domain format | 2 |
| `u-dns-availability-fetch` | `Network` | check domain availability API | 3 |
| `u-dns-tld-price-calc` | `Commerce` | compute multi-year TLD price | 3 |
| `u-dns-bulk-domain-parse` | `Data` | parse bulk domain list lines | 2 |
| `u-dns-record-add` | `Data` | append DNS resource record row | 3 |
| `u-dns-record-delete` | `Data` | remove DNS record from zone | 2 |
| `u-dns-record-export-zone` | `Device` | download BIND zone file (.txt) | 1 |
| `u-dns-spf-build` | `Operator` | compose valid SPF TXT record | 1 |
| `u-dns-dmarc-build` | `Security` | compose DMARC enforcement policy | 1 |
| `u-dns-dkim-check` | `Network` | verify DKIM public key TXT | 2 |
| `u-dns-mx-preset-apply` | `Data` | insert standard mail MX priority rows | 1 |
| `u-dns-nameserver-save` | `Network` | save custom authoritative nameservers | 1 |
| `u-dns-dnssec-toggle` | `Security` | toggle DNSSEC signing DS status | 1 |
| `u-dns-transfer-lock` | `Security` | toggle registrar transfer lock | 1 |
| `u-dns-epp-reveal` | `Security` | toggle masked EPP transfer code | 1 |
| `u-dns-whois-privacy-toggle` | `Security` | toggle WHOIS privacy redaction | 1 |
| `u-dns-ssl-status-check` | `Security` | check SSL/TLS certificate status | 2 |
| `u-dns-cert-renew-alert` | `Security` | flag expiring TLS certificates (<14d) | 1 |
| `u-dns-subdomain-route` | `Network` | bind subdomain route target | 2 |
| `u-dns-wildcard-enable` | `Network` | configure *.domain wildcard CNAME | 1 |
| `u-dns-redirect-rule-add` | `Control` | add domain forwarding 301 rule | 1 |
| `u-dns-ttl-normalize` | `Operator` | set zone record TTL seconds | 1 |
| `u-dns-cname-flatten` | `Network` | flatten root apex ALIAS/CNAME | 1 |
| `u-dns-caa-record-set` | `Security` | add CAA certificate issuer restriction | 1 |
| `u-dns-propagation-probe` | `Network` | poll global DNS resolver status | 2 |
| `u-dns-multi-year-discount` | `Commerce` | apply multi-year renewal savings | 1 |
| `u-dns-auto-renew-toggle` | `Commerce` | toggle domain auto-renewal | 1 |
| `u-dns-portfolio-filter` | `View` | filter domain portfolio by TLD/status | 1 |
| `u-dns-expiry-sort` | `List` | sort domains by expiration date | 1 |
| `u-dns-edge-cache-purge` | `Network` | purge edge CDN cache for host | 1 |
| `u-dns-geo-route-set` | `Network` | map geo region to nearest origin | 1 |
| `u-dns-failover-origin-swap` | `Network` | switch active origin to backup node | 1 |
| `u-fin-fx-convert` | `Commerce` | convert amount via FX exchange rate | 3 |
| `u-fin-currency-format` | `Commerce` | format Intl.NumberFormat currency | 2 |
| `u-fin-coins-credit` | `Commerce` | credit virtual coins to wallet | 3 |
| `u-fin-coins-debit` | `Commerce` | spend coins with balance guard | 3 |
| `u-fin-coins-balance-sync` | `Commerce` | sync coin balance from storage | 1 |
| `u-fin-wallet-transfer` | `Commerce` | transfer wallet balance between pools | 1 |
| `u-fin-loyalty-points-calc` | `Commerce` | compute loyalty reward points | 1 |
| `u-fin-cashback-tier` | `Commerce` | evaluate tier cashback rate | 1 |
| `u-fin-cart-add-sku` | `Commerce` | add product SKU to shopping cart | 3 |
| `u-fin-cart-remove-sku` | `Commerce` | remove SKU from shopping cart | 2 |
| `u-fin-cart-qty-set` | `Commerce` | update cart line item quantity | 1 |
| `u-fin-cart-subtotal` | `Commerce` | recalculate cart subtotal | 1 |
| `u-fin-tax-estimate` | `Commerce` | estimate VAT/sales tax by region | 2 |
| `u-fin-shipping-rate` | `Commerce` | calculate tiered shipping fee | 1 |
| `u-fin-coupon-validate` | `Commerce` | validate discount promo code | 2 |
| `u-fin-giftcard-redeem` | `Commerce` | redeem gift voucher credit | 1 |
| `u-fin-escrow-hold` | `Commerce` | place order funds into escrow | 1 |
| `u-fin-escrow-release` | `Commerce` | release escrow milestone payout | 1 |
| `u-fin-split-payout` | `Commerce` | compute marketplace split payout | 1 |
| `u-fin-invoice-line-add` | `Commerce` | append invoice line row | 1 |
| `u-fin-invoice-total` | `Commerce` | compute invoice grand total | 1 |
| `u-fin-proration-estimate` | `Commerce` | estimate mid-cycle seat upgrade cost | 1 |
| `u-fin-seat-cost-calc` | `Commerce` | compute team license total by seats | 2 |
| `u-fin-mrr-compute` | `Data` | compute monthly recurring revenue | 1 |
| `u-fin-arr-compute` | `Data` | compute annual recurring revenue | 1 |
| `u-fin-margin-calc` | `Operator` | calculate gross margin percent | 1 |
| `u-fin-compound-interest` | `Operator` | compute compound savings projection | 1 |
| `u-fin-installment-plan` | `Commerce` | split checkout total into 4 payments | 1 |
| `u-fin-budget-threshold` | `Data` | warn when spend exceeds cap | 1 |
| `u-fin-ledger-append` | `Database` | append immutable ledger entry | 1 |
| `u-fin-ledger-filter` | `View` | filter ledger by credit/debit type | 1 |
| `u-fin-ledger-export` | `Device` | export financial ledger as CSV | 1 |
| `u-fin-wishlist-toggle` | `Commerce` | toggle product in saved wishlist | 1 |
| `u-fin-compare-products` | `Commerce` | add SKU to product compare tray | 1 |
| `u-fin-variant-select` | `Commerce` | switch product size/finish variant | 1 |
| `u-fin-stock-guard` | `Commerce` | disable checkout if out of stock | 1 |
| `u-fin-preorder-queue` | `Commerce` | join serialized launch preorder list | 1 |
| `u-fin-order-status-step` | `Commerce` | advance order fulfillment tracker | 1 |
| `u-fin-refund-request` | `Commerce` | submit order refund RMA request | 1 |
| `u-fin-billing-cycle-switch` | `Commerce` | toggle monthly / annual billing prices | 1 |
| `u-mat-table-sort-col` | `View` | sort data grid column A-Z / 0-9 | 1 |
| `u-mat-table-filter-text` | `View` | filter grid rows live by query | 2 |
| `u-mat-table-paginate` | `View` | switch data grid page slice | 1 |
| `u-mat-row-select-toggle` | `View` | toggle grid row selection checkbox | 1 |
| `u-mat-bulk-row-action` | `List` | apply action across selected matrix rows | 1 |
| `u-mat-inline-cell-edit` | `View` | commit inline matrix cell value | 1 |
| `u-mat-col-visibility` | `View` | toggle matrix column visibility | 1 |
| `u-mat-col-pin` | `View` | pin primary matrix column left | 1 |
| `u-mat-rbac-perm-toggle` | `Auth` | toggle RBAC role permission cell | 1 |
| `u-mat-rbac-role-clone` | `Auth` | duplicate RBAC role permissions row | 1 |
| `u-mat-feature-diff-only` | `View` | show differences only in comparison matrix | 1 |
| `u-mat-feature-highlight-plan` | `View` | highlight recommended column in matrix | 1 |
| `u-mat-sla-uptime-calc` | `Data` | calculate 30-day uptime SLA percentage | 1 |
| `u-mat-heatmap-threshold` | `View` | color heatmap cells by threshold | 1 |
| `u-mat-cohort-percent` | `Operator` | format retention cohort percentages | 1 |
| `u-mat-compat-filter` | `View` | filter compatibility matrix by OS/runtime | 1 |
| `u-mat-pivot-group` | `List` | group table rows by category key | 1 |
| `u-mat-sum-column` | `Operator` | sum numeric grid column footer | 1 |
| `u-mat-avg-column` | `Operator` | average numeric column values | 1 |
| `u-mat-csv-download` | `Device` | download matrix view as CSV | 1 |
| `u-mat-tsv-copy` | `Device` | copy matrix rows as spreadsheet TSV | 1 |
| `u-mat-json-export` | `Device` | export grid records as JSON | 1 |
| `u-mat-frozen-header-sync` | `View` | lock table header sticky top | 1 |
| `u-mat-density-toggle` | `View` | switch grid compact / comfortable spacing | 1 |
| `u-mat-status-pill-count` | `Data` | tally rows per status pill | 1 |
| `u-mat-audit-severity-filter` | `Security` | filter audit matrix by severity | 1 |
| `u-mat-webhook-retry-row` | `Network` | retry failed webhook delivery row | 1 |
| `u-mat-quota-matrix-bar` | `View` | update quota cell bar fill | 1 |
| `u-mat-pricing-matrix-annual` | `Commerce` | switch pricing matrix annual/monthly | 1 |
| `u-mat-dep-graph-highlight` | `View` | highlight connected matrix row & col | 1 |
| `u-mat-shift-schedule-assign` | `Data` | assign shift cell to team member | 1 |
| `u-mat-inventory-sku-matrix` | `Commerce` | update SKU stock cell across warehouses | 1 |
| `u-sec-passkey-begin` | `Auth` | start WebAuthn passkey check | 1 |
| `u-sec-magic-link-send` | `Auth` | send passwordless email login link | 2 |
| `u-sec-otp-step-focus` | `Auth` | auto-advance 6-digit MFA input | 1 |
| `u-sec-totp-verify` | `Auth` | verify 6-digit TOTP authenticator code | 1 |
| `u-sec-session-revoke-one` | `Security` | revoke selected device session | 1 |
| `u-sec-session-revoke-all` | `Security` | sign out all other active sessions | 1 |
| `u-sec-api-key-rotate` | `Security` | rotate scoped API token cleanly | 1 |
| `u-sec-api-key-mask-toggle` | `Security` | reveal/mask API token preview | 1 |
| `u-sec-scope-check` | `Security` | check user permission scope before action | 1 |
| `u-sec-rbac-route-guard` | `Auth` | redirect if required role missing | 1 |
| `u-sec-csrf-header-attach` | `Security` | attach X-CSRF-Token header to fetch | 1 |
| `u-sec-rate-limit-check` | `Security` | enforce client cooldown rate limit | 1 |
| `u-sec-ip-cidr-validate` | `Security` | validate IPv4/CIDR allowlist entry | 2 |
| `u-sec-password-entropy` | `Security` | meter password strength cleanly | 2 |
| `u-sec-password-match` | `Forms & Auth` | verify confirm password matches | 1 |
| `u-sec-email-disposable-warn` | `Security` | warn on disposable test email domains | 2 |
| `u-sec-sanitize-plain-text` | `Security` | strip HTML tags from user string | 2 |
| `u-sec-url-https-enforce` | `Security` | upgrade or reject insecure URLs | 2 |
| `u-sec-consent-save` | `Security` | save granular cookie consent preferences | 1 |
| `u-sec-consent-revoke` | `Security` | withdraw optional tracking consent | 1 |
| `u-sec-gdpr-archive-download` | `Security` | download personal workspace JSON export | 1 |
| `u-sec-account-lock-idle` | `Security` | lock sensitive panel after idle minutes | 1 |
| `u-sec-bot-gate-verify` | `Security` | verify bot challenge token before POST | 1 |
| `u-sec-hmac-sign-preview` | `Security` | hash payload preview via WebCrypto SHA-256 | 2 |
| `u-sec-jwt-claims-decode` | `Security` | inspect JWT payload claims safely | 1 |
| `u-sec-token-expiry-watch` | `Security` | monitor auth token expiration time | 1 |
| `u-sec-token-refresh-post` | `Network` | refresh session token silently | 1 |
| `u-sec-device-trust-toggle` | `Security` | mark current browser trusted 30d | 1 |
| `u-sec-audit-event-push` | `Security` | append security event to audit log | 1 |
| `u-sec-secret-blur-toggle` | `Security` | blur/unblur sensitive credential row | 1 |
| `u-sec-sso-redirect` | `Auth` | redirect to configured OIDC/SAML URL | 1 |
| `u-sec-org-switch` | `Auth` | switch active organization workspace | 1 |
| `u-sec-invite-token-accept` | `Auth` | validate team invite token format | 1 |
| `u-sec-recovery-codes-copy` | `Device` | copy backup recovery codes safely | 1 |
| `u-sec-csp-status-badge` | `Security` | verify HTTPS & frame protection status | 1 |
| `u-sec-passcode-page-unlock` | `Auth` | open gated page via SHA-256 check | 2 |
| `u-db-idb-open-store` | `Database` | initialize IndexedDB local database | 2 |
| `u-db-idb-put-record` | `Database` | upsert record in IndexedDB | 2 |
| `u-db-idb-get-record` | `Database` | read record from IndexedDB | 1 |
| `u-db-idb-delete-record` | `Database` | delete record from IndexedDB | 1 |
| `u-db-idb-list-all` | `Database` | load all local IndexedDB items | 1 |
| `u-db-outbox-enqueue` | `Database` | queue mutation in offline outbox | 1 |
| `u-db-outbox-flush` | `Network` | sync queued outbox items on reconnect | 1 |
| `u-db-optimistic-patch` | `Database` | apply optimistic UI update immediately | 1 |
| `u-db-optimistic-rollback` | `Control` | rollback state if API write fails | 1 |
| `u-db-rest-paginated-next` | `Network` | load next REST API page cursor | 2 |
| `u-db-rest-cursor-fetch` | `Network` | fetch cursor-paginated feed | 1 |
| `u-db-rest-retry-backoff` | `Network` | retry failed GET with backoff | 1 |
| `u-db-graphql-var-bind` | `Network` | bind dynamic variable into GraphQL | 1 |
| `u-db-ws-connect-channel` | `Network` | subscribe to WebSocket topic channel | 1 |
| `u-db-ws-send-json` | `Network` | send JSON frame over WebSocket | 1 |
| `u-db-sse-listen-stream` | `Network` | connect Server-Sent Events feed | 1 |
| `u-db-worker-route-call` | `Cloud` | invoke edge Worker API route | 2 |
| `u-db-kv-cache-get` | `Cloud` | read key from edge KV endpoint | 1 |
| `u-db-kv-cache-set` | `Cloud` | write key to edge KV endpoint | 1 |
| `u-db-signed-upload-put` | `Cloud` | upload selected file via signed URL | 1 |
| `u-db-search-index-build` | `Data` | index collection rows for search | 2 |
| `u-db-search-index-query` | `Data` | filter indexed records instantaneously | 2 |
| `u-db-seed-mock-to-state` | `Data` | hydrate page from window.__KAALON_CMS__ | 2 |
| `u-db-snapshot-export-json` | `Device` | download full local state as JSON | 1 |
| `u-db-health-ping-ms` | `Network` | measure endpoint round-trip latency | 1 |
| `u-db-circuit-breaker-eval` | `Control` | open fallback on 3 consecutive errors | 1 |
| `u-db-batch-submit` | `Network` | submit multi-row batch API payload | 1 |
| `u-db-webhook-sign-post` | `Security` | attach timestamp & signature to webhook | 1 |
| `u-ui-palette-switch` | `View` | switch page color palette at runtime | 3 |
| `u-ui-scrollbar-class-set` | `View` | switch scrollbar preset class live | 1 |
| `u-ui-toast-custom-fire` | `View` | show custom chrome toast notice | 1 |
| `u-ui-dialog-confirm-run` | `View` | open custom modal dialog safely | 1 |
| `u-ui-drawer-toggle-side` | `View` | toggle slide-out navigation drawer | 1 |
| `u-ui-cmd-palette-open` | `Control` | open site quick command search | 1 |
| `u-ui-kbd-shortcut-bind` | `Control` | handle "/" or Escape keyboard shortcut | 2 |
| `u-ui-copy-code-block` | `Device` | copy formatted code snippet to clipboard | 1 |
| `u-ui-reading-mode-size` | `View` | adjust long-form prose font size | 2 |
| `u-ui-reading-bookmark` | `Platform` | save article/book to reading list | 1 |
| `u-ui-chapter-prev-next` | `Platform` | navigate previous or next chapter | 2 |
| `u-ui-forum-sort-threads` | `Platform` | sort forum threads by votes or newest | 2 |
| `u-ui-forum-filter-cat` | `Platform` | filter discussion list by category | 2 |
| `u-ui-comment-append-live` | `Platform` | append reader reply node safely | 2 |
| `u-ui-audio-speed-cycle` | `Media` | cycle audio playback rate (1x-2x) | 1 |
| `u-ui-video-chapter-seek` | `Media` | jump media player to timestamp | 2 |
| `u-ui-print-clean-view` | `Device` | open clean printable view dialog | 0 |
| `u-ui-share-native-link` | `Device` | share URL or copy link fallback | 0 |
| `u-ui-tab-remember-state` | `View` | persist active tab across reloads | 1 |
| `u-ui-custom-code-eval-safe` | `Source` | dispatch custom DOM CustomEvent hook | 2 |

### Complete Per-Block Specifications

#### `event-load` — On page load

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{}`
- **Input Fields:** None

#### `event-click` — On click

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Element, shape: `chip`, placeholder: `element`)

#### `event-submit` — On form submit

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Form, shape: `chip`, placeholder: `form`)

#### `event-input` — On input change

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Input, shape: `chip`, placeholder: `input`)

#### `event-scroll` — On page scroll

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{}`
- **Input Fields:** None

#### `event-keydown` — On key press

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"key":"Escape"}`
- **Input Fields:**
  - `key` (Key, shape: `chip`, placeholder: `Escape`)

#### `event-hashchange` — On route hash change

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{}`
- **Input Fields:** None

#### `event-define` — Define

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"fnName":"Shuffle"}`
- **Input Fields:**
  - `fnName` (Function, shape: `rect`, placeholder: `Shuffle`)

#### `event-hover` — On pointer hover

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Element, shape: `chip`, placeholder: `element`)

#### `event-intersect` — On scroll into view

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Section, shape: `chip`, placeholder: `section`)

#### `event-timer` — On timer tick

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"ms":"5000"}`
- **Input Fields:**
  - `ms` (ms, shape: `pill`, placeholder: `5000`)

#### `event-custom` — On custom event

- **Category:** `Event`
- **Color:** `auto`
- **Description:** 
- **Shape:** `hat`
- **Default Params:** `{"eventName":"kaalon:ready"}`
- **Input Fields:**
  - `eventName` (Event, shape: `rect`, placeholder: `kaalon:ready`)

#### `control-repeat` — repeat

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"times":"52"}`
- **Input Fields:**
  - `times` (Count, shape: `pill`, placeholder: `10`)

#### `control-if` — if

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"varName":"count","expected":"1"}`
- **Input Fields:**
  - `varName` (Var, shape: `chip`, placeholder: `count`)
  - `expected` (==, shape: `pill`, placeholder: `1`)

#### `control-if-else` — if not equal

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"varName":"count","expected":"0"}`
- **Input Fields:**
  - `varName` (Var, shape: `chip`, placeholder: `count`)
  - `expected` (!=, shape: `pill`, placeholder: `0`)

#### `control-foreach` — for each

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"itemVar":"item","listName":"deck"}`
- **Input Fields:**
  - `itemVar` (Item, shape: `chip`, placeholder: `item`)
  - `listName` (in, shape: `chip`, placeholder: `deck`)

#### `control-wait` — wait (ms)

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"ms":"400"}`
- **Input Fields:**
  - `ms` (ms, shape: `pill`, placeholder: `400`)

#### `control-debounce` — debounce (ms)

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"key":"search","ms":"250"}`
- **Input Fields:**
  - `key` (Key, shape: `chip`, placeholder: `search`)
  - `ms` (ms, shape: `pill`, placeholder: `250`)

#### `control-interval` — every (ms)

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"ms":"1000"}`
- **Input Fields:**
  - `ms` (ms, shape: `pill`, placeholder: `1000`)

#### `control-try` — try / catch error

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"fallbackNotice":"Action failed gracefully"}`
- **Input Fields:**
  - `fallbackNotice` (Fallback, shape: `rect`, placeholder: `Error notice`)

#### `source-direct` — add source directly

- **Category:** `Source`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"code":"console.log('Kaalon ready');"}`
- **Input Fields:**
  - `code` (JS, shape: `wide`, placeholder: `document.title = "Ready";`)

#### `action-set-text` — setText

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","text":"Updated text"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `text` (text, shape: `rect`, placeholder: `Updated text`)

#### `action-load-url` — loadUrl

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","url":"https://example.com"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `frame`)
  - `url` (url, shape: `rect`, placeholder: `https://example.com`)

#### `action-toggle-class` — toggleClass

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `className` (class, shape: `rect`, placeholder: `is-active`)

#### `action-set-style` — setStyle

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","prop":"color","value":"#3b82f6"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `prop` (prop, shape: `rect`, placeholder: `color`)
  - `value` (val, shape: `rect`, placeholder: `#3b82f6`)

#### `action-set-visible` — setVisible

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"toggle"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `mode` (mode, shape: `rect`, placeholder: `toggle`)

#### `action-scroll-to` — scrollTo

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `section`)

#### `action-navigate` — navigateTo

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"url":"index.html"}`
- **Input Fields:**
  - `url` (url, shape: `rect`, placeholder: `about.html`)

#### `action-toast` — showNotice

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"message":"Action completed"}`
- **Input Fields:**
  - `message` (msg, shape: `rect`, placeholder: `Action completed`)

#### `action-call-fn` — callFunction

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"fnName":"Shuffle"}`
- **Input Fields:**
  - `fnName` (fn, shape: `rect`, placeholder: `Shuffle`)

#### `action-set-var` — set

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"name":"random","expr":"random(0, 51)"}`
- **Input Fields:**
  - `name` (Var, shape: `chip`, placeholder: `random`)
  - `expr` (to, shape: `wide`, placeholder: `0 or random(0, 51)`)

#### `action-inc-var` — change

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"name":"count","delta":"1"}`
- **Input Fields:**
  - `name` (Var, shape: `chip`, placeholder: `count`)
  - `delta` (by, shape: `pill`, placeholder: `1`)

#### `action-storage-save` — saveStorage

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_pref","value":"saved"}`
- **Input Fields:**
  - `key` (key, shape: `rect`, placeholder: `kaalon_pref`)
  - `value` (val, shape: `rect`, placeholder: `saved`)

#### `list-create` — createList

- **Category:** `List`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"listName":"deck","items":"A, B, C"}`
- **Input Fields:**
  - `listName` (List, shape: `chip`, placeholder: `deck`)
  - `items` (items, shape: `rect`, placeholder: `A, B, C`)

#### `list-add` — add

- **Category:** `List`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"value":"getAt(deck, random)","listName":"shuffled"}`
- **Input Fields:**
  - `value` (value, shape: `rect`, placeholder: `item or getAt(deck, random)`)
  - `listName` (to, shape: `chip`, placeholder: `shuffled`)

#### `list-delete-at` — delete at

- **Category:** `List`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"index":"random","listName":"deck"}`
- **Input Fields:**
  - `index` (index, shape: `pill`, placeholder: `0 or random`)
  - `listName` (of, shape: `chip`, placeholder: `deck`)

#### `list-clear` — clear

- **Category:** `List`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"listName":"deck"}`
- **Input Fields:**
  - `listName` (List, shape: `chip`, placeholder: `deck`)

#### `action-copy-clipboard` — copy text

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"text":"https://kaalon.org"}`
- **Input Fields:**
  - `text` (Value, shape: `rect`, placeholder: `Text to copy`)

#### `action-toggle-attr` — toggle attr

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","attr":"open"}`
- **Input Fields:**
  - `targetId` (Element, shape: `chip`, placeholder: `element`)
  - `attr` (attr, shape: `rect`, placeholder: `open`)

#### `action-storage-load` — load storage

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"varName":"saved","key":"kaalon_key"}`
- **Input Fields:**
  - `varName` (Into Var, shape: `chip`, placeholder: `saved`)
  - `key` (Key, shape: `rect`, placeholder: `kaalon_key`)

#### `action-console-log` — console log

- **Category:** `Source`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"value":"count"}`
- **Input Fields:**
  - `value` (Expr, shape: `rect`, placeholder: `count`)

#### `action-fetch` — fetch

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"method":"GET","endpoint":"/api/status","targetId":""}`
- **Input Fields:**
  - `method` (method, shape: `pill`, placeholder: `GET`)
  - `endpoint` (url, shape: `rect`, placeholder: `/api/status`)
  - `targetId` (into, shape: `chip`, placeholder: `element`)

#### `action-fetch-json` — fetch JSON API

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/data","varName":"apiData","authKey":""}`
- **Input Fields:**
  - `endpoint` (url, shape: `rect`, placeholder: `/api/data`)
  - `varName` (Var, shape: `chip`, placeholder: `apiData`)
  - `authKey` (TokenKey, shape: `rect`, placeholder: `api_token`)

#### `action-ws-connect` — WebSocket listen

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"url":"wss://example.com/ws","targetId":""}`
- **Input Fields:**
  - `url` (ws url, shape: `rect`, placeholder: `wss://...`)
  - `targetId` (into, shape: `chip`, placeholder: `element`)

#### `action-auth-guard` — require auth key

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_auth_token","redirectUrl":"login.html"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_auth_token`)
  - `redirectUrl` (else goto, shape: `rect`, placeholder: `login.html`)

#### `action-filter-list` — filter elements

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-filter-item]","queryVar":"inputValue"}`
- **Input Fields:**
  - `selector` (Selector, shape: `rect`, placeholder: `[data-filter-item]`)
  - `queryVar` (By Var, shape: `chip`, placeholder: `inputValue`)

#### `action-cart-add` — add to cart

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"item":"Product Item","price":"49"}`
- **Input Fields:**
  - `item` (Item, shape: `rect`, placeholder: `Product`)
  - `price` ($, shape: `pill`, placeholder: `49`)

#### `action-form-validate` — validate input

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","minLen":"3"}`
- **Input Fields:**
  - `targetId` (Input, shape: `chip`, placeholder: `input`)
  - `minLen` (min, shape: `pill`, placeholder: `3`)

#### `action-open-dialog` — open dialog modal

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Dialog, shape: `chip`, placeholder: `dialog`)

#### `action-close-dialog` — close dialog modal

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Dialog, shape: `chip`, placeholder: `dialog`)

#### `action-scroll-anchor` — scroll to anchor

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"anchor":"#overview"}`
- **Input Fields:**
  - `anchor` (#Anchor, shape: `rect`, placeholder: `#overview`)

#### `action-apply-discount` — apply promo discount

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"codeInputId":"","totalVar":"total","code":"SAVE20","percent":"20","outputId":""}`
- **Input Fields:**
  - `codeInputId` (Input, shape: `chip`, placeholder: `input`)
  - `code` (Code, shape: `rect`, placeholder: `SAVE20`)
  - `percent` (% Off, shape: `pill`, placeholder: `20`)
  - `outputId` (Display, shape: `chip`, placeholder: `element`)

#### `action-math-eval` — compute math formula

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"expr":"(a * b) + 10","aId":"","bId":"","outputId":"","varName":"mathResult"}`
- **Input Fields:**
  - `expr` (Expr, shape: `rect`, placeholder: `(a * b) + 10`)
  - `aId` (Var a, shape: `chip`, placeholder: `input A`)
  - `bId` (Var b, shape: `chip`, placeholder: `input B`)
  - `outputId` (Result, shape: `chip`, placeholder: `target`)

#### `action-unlock-content` — unlock private section

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","passcode":"MEMBER2026","targetId":""}`
- **Input Fields:**
  - `inputId` (Pass Input, shape: `chip`, placeholder: `input`)
  - `passcode` (Code, shape: `rect`, placeholder: `MEMBER2026`)
  - `targetId` (Reveal, shape: `chip`, placeholder: `section`)

#### `action-social-post` — publish social post

- **Category:** `List`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","feedId":"","author":"@member"}`
- **Input Fields:**
  - `inputId` (Composer, shape: `chip`, placeholder: `textarea`)
  - `feedId` (Feed, shape: `chip`, placeholder: `stream`)
  - `author` (Handle, shape: `rect`, placeholder: `@member`)

#### `action-send-email` — send email form

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/mail","formId":""}`
- **Input Fields:**
  - `endpoint` (Relay URL, shape: `rect`, placeholder: `/api/mail`)
  - `formId` (Form, shape: `chip`, placeholder: `form`)

#### `action-add-class` — addClass

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-open"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `className` (class, shape: `rect`, placeholder: `is-open`)

#### `action-remove-class` — removeClass

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-open"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `className` (class, shape: `rect`, placeholder: `is-open`)

#### `action-set-attr` — setAttribute

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","attr":"aria-expanded","value":"true"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `attr` (attr, shape: `rect`, placeholder: `aria-expanded`)
  - `value` (val, shape: `pill`, placeholder: `true`)

#### `action-focus` — focus element

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Element, shape: `chip`, placeholder: `input`)

#### `action-dispatch-event` — dispatch custom event

- **Category:** `Source`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"eventName":"kaalon:ready"}`
- **Input Fields:**
  - `eventName` (Event, shape: `rect`, placeholder: `kaalon:ready`)

#### `action-media-control` — control video/audio

- **Category:** `Media`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","command":"toggle"}`
- **Input Fields:**
  - `targetId` (Media, shape: `chip`, placeholder: `video/audio`)
  - `command` (cmd, shape: `pill`, placeholder: `play \| pause \| toggle`)

#### `action-toggle-theme` — toggle page theme

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"site_theme"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `site_theme`)

#### `action-share-link` — share page URL

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"title":"Check this out","url":""}`
- **Input Fields:**
  - `title` (Title, shape: `rect`, placeholder: `Share title`)
  - `url` (URL, shape: `rect`, placeholder: `current page if empty`)

#### `action-shortlink` — copy shortlink

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"baseDomain":"https://sho.rt","slug":"launch","outputId":""}`
- **Input Fields:**
  - `baseDomain` (Domain, shape: `rect`, placeholder: `https://sho.rt`)
  - `slug` (Slug, shape: `pill`, placeholder: `launch`)
  - `outputId` (Display, shape: `chip`, placeholder: `element`)

#### `action-api-connect` — API Connect (JSON)

- **Category:** `Network`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"method":"POST","endpoint":"/api/v1/submit","bodyVar":"payload","authKey":"api_token","targetId":""}`
- **Input Fields:**
  - `method` (Method, shape: `pill`, placeholder: `POST`)
  - `endpoint` (URL, shape: `rect`, placeholder: `/api/v1/submit`)
  - `bodyVar` (Var, shape: `chip`, placeholder: `payload`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `action-url-params` — read URL query param

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"param":"ref","varName":"urlParam","targetId":""}`
- **Input Fields:**
  - `param` (Key, shape: `pill`, placeholder: `ref`)
  - `varName` (Into Var, shape: `chip`, placeholder: `urlParam`)
  - `targetId` (Display, shape: `chip`, placeholder: `optional element`)

#### `action-auth-session` — manage auth session

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"action":"set","storageKey":"kaalon_session","value":"active","redirectUrl":""}`
- **Input Fields:**
  - `action` (Op, shape: `pill`, placeholder: `set \| clear`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_session`)
  - `redirectUrl` (Redirect, shape: `rect`, placeholder: `dashboard.html`)

#### `action-shortcut-bind` — on shortcut Ctrl+

- **Category:** `Control`
- **Color:** `auto`
- **Description:** 
- **Shape:** `c-block`
- **Default Params:** `{"key":"b"}`
- **Input Fields:**
  - `key` (Key, shape: `pill`, placeholder: `b`)

#### `action-scroll-progress` — update scroll progress

- **Category:** `View`
- **Color:** `auto`
- **Description:** 
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"width"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `progress bar`)
  - `mode` (Mode, shape: `pill`, placeholder: `width \| text`)

#### `api-rest-get` — REST GET endpoint

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send an HTTP GET request, parse JSON, and store the response in state or write it to an element.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"https://jsonplaceholder.typicode.com/todos/1","varName":"apiData","targetId":""}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `https://api.example.com/items`)
  - `varName` (Var, shape: `rect`, placeholder: `apiData`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `api-rest-post` — REST POST JSON

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send a JSON POST request using current form inputs or a named state payload.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/submit","bodyVar":"payload","varName":"postResult","targetId":""}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/submit`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `postResult`)
  - `targetId` (Output, shape: `chip`, placeholder: `status label`)

#### `api-rest-put` — REST PUT update

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Replace an existing remote resource via HTTP PUT with JSON body.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/items/1","bodyVar":"payload","varName":"putResult"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/items/1`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `putResult`)

#### `api-rest-patch` — REST PATCH fields

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Apply partial field updates to a remote resource via HTTP PATCH.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/profile","bodyVar":"payload","varName":"patchResult"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/profile`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `patchResult`)

#### `api-rest-delete` — REST DELETE resource

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send an HTTP DELETE request to remove a remote item.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/items/1","varName":"deleteResult"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/items/1`)
  - `varName` (Result Var, shape: `rect`, placeholder: `deleteResult`)

#### `api-graphql-query` — GraphQL query

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Post a GraphQL query operation to an endpoint and store response.data.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/graphql","query":"{ items { id name } }","varName":"gqlData","targetId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `rect`, placeholder: `/graphql`)
  - `query` (Query, shape: `wide`, placeholder: `{ viewer { id } }`)
  - `varName` (Var, shape: `rect`, placeholder: `gqlData`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `api-graphql-mutate` — GraphQL mutation

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send a GraphQL mutation with variables serialized from state.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/graphql","query":"mutation { ping }","varsVar":"payload","varName":"gqlMutation"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `rect`, placeholder: `/graphql`)
  - `query` (Mutation, shape: `wide`, placeholder: `mutation { ... }`)
  - `varsVar` (Vars State, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `gqlMutation`)

#### `api-webhook-send` — send webhook JSON

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Dispatch an outbound webhook payload to any configured JSON endpoint or automation receiver.
- **Shape:** `stack`
- **Default Params:** `{"url":"/api/webhook","eventName":"site.event","varName":"webhookRes"}`
- **Input Fields:**
  - `url` (Webhook URL, shape: `wide`, placeholder: `https://hooks.example.com/...`)
  - `eventName` (Event, shape: `rect`, placeholder: `order.paid`)
  - `varName` (Result Var, shape: `rect`, placeholder: `webhookRes`)

#### `api-sse-subscribe` — subscribe SSE stream

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Open an EventSource Server-Sent Events stream and update a target element in real time.
- **Shape:** `stack`
- **Default Params:** `{"url":"/api/events","targetId":"","varName":"lastEvent"}`
- **Input Fields:**
  - `url` (Stream URL, shape: `wide`, placeholder: `/api/events`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)
  - `varName` (Var, shape: `rect`, placeholder: `lastEvent`)

#### `api-set-auth-header` — set API auth bearer token

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Persist an Authorization bearer token in localStorage and state for subsequent API requests.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_api_token","tokenExpr":"state.inputValue"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_api_token`)
  - `tokenExpr` (Token, shape: `wide`, placeholder: `state.inputValue`)

#### `api-poll-endpoint` — poll API on interval

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Repeatedly fetch JSON from an endpoint on a fixed millisecond interval and render status text.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/health","ms":"10000","varName":"polledData","targetId":""}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/health`)
  - `ms` (Interval ms, shape: `pill`, placeholder: `10000`)
  - `varName` (Var, shape: `rect`, placeholder: `polledData`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `api-upload-multipart` — upload file FormData

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Read a file input element and upload via multipart/form-data POST.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/upload","varName":"uploadRes"}`
- **Input Fields:**
  - `inputId` (File Input, shape: `chip`, placeholder: `file input`)
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/upload`)
  - `varName` (Var, shape: `rect`, placeholder: `uploadRes`)

#### `db-query-endpoint` — DB query table endpoint

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Query rows from your backend table endpoint with filter parameters.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/query","table":"items","filter":"","varName":"rows","targetId":""}`
- **Input Fields:**
  - `endpoint` (API URL, shape: `rect`, placeholder: `/api/db/query`)
  - `table` (Table, shape: `rect`, placeholder: `items`)
  - `filter` (Filter, shape: `rect`, placeholder: `status=active`)
  - `varName` (Store Var, shape: `rect`, placeholder: `rows`)
  - `targetId` (Render Target, shape: `chip`, placeholder: `list container`)

#### `db-insert-row` — DB insert row

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Insert a record into a remote database API table via POST.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/insert","table":"items","bodyVar":"payload","varName":"insertedRow"}`
- **Input Fields:**
  - `endpoint` (API URL, shape: `rect`, placeholder: `/api/db/insert`)
  - `table` (Table, shape: `rect`, placeholder: `items`)
  - `bodyVar` (Row Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `insertedRow`)

#### `db-update-row` — DB update row by ID

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Update an existing record matching rowId via HTTP PATCH.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/update","table":"items","rowId":"1","bodyVar":"payload"}`
- **Input Fields:**
  - `endpoint` (API URL, shape: `rect`, placeholder: `/api/db/update`)
  - `table` (Table, shape: `rect`, placeholder: `items`)
  - `rowId` (ID, shape: `pill`, placeholder: `1`)
  - `bodyVar` (Fields Var, shape: `rect`, placeholder: `payload`)

#### `db-delete-row` — DB delete row by ID

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Remove a record from a backend table via HTTP DELETE.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/delete","table":"items","rowId":"1"}`
- **Input Fields:**
  - `endpoint` (API URL, shape: `rect`, placeholder: `/api/db/delete`)
  - `table` (Table, shape: `rect`, placeholder: `items`)
  - `rowId` (ID, shape: `pill`, placeholder: `1`)

#### `db-paginate-list` — DB paginate records

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Fetch a specific page and limit of records and store in a list variable.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/list","page":"1","limit":"20","listName":"records"}`
- **Input Fields:**
  - `endpoint` (API URL, shape: `rect`, placeholder: `/api/db/list`)
  - `page` (Page, shape: `pill`, placeholder: `1`)
  - `limit` (Limit, shape: `pill`, placeholder: `20`)
  - `listName` (List, shape: `chip`, placeholder: `records`)

#### `db-search-records` — DB search records

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Send a search query string (from state.inputValue) to a search API and store matching items.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/search","queryVar":"inputValue","listName":"results"}`
- **Input Fields:**
  - `endpoint` (Search URL, shape: `wide`, placeholder: `/api/search`)
  - `queryVar` (Query Var, shape: `rect`, placeholder: `inputValue`)
  - `listName` (Results List, shape: `chip`, placeholder: `results`)

#### `db-indexeddb-save` — IndexedDB save record

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Persist structured data locally in browser IndexedDB for offline-capable apps.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","key":"record_1","varName":"payload"}`
- **Input Fields:**
  - `dbName` (DB Name, shape: `rect`, placeholder: `kaalon_local`)
  - `key` (Key, shape: `rect`, placeholder: `record_1`)
  - `varName` (Value Var, shape: `rect`, placeholder: `payload`)

#### `db-indexeddb-load` — IndexedDB load record

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Read a stored object back out of browser IndexedDB into a state variable.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","key":"record_1","varName":"cached"}`
- **Input Fields:**
  - `dbName` (DB Name, shape: `rect`, placeholder: `kaalon_local`)
  - `key` (Key, shape: `rect`, placeholder: `record_1`)
  - `varName` (Target Var, shape: `rect`, placeholder: `cached`)

#### `db-indexeddb-delete` — IndexedDB delete key

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Remove an entry from local browser IndexedDB storage.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","key":"record_1"}`
- **Input Fields:**
  - `dbName` (DB Name, shape: `rect`, placeholder: `kaalon_local`)
  - `key` (Key, shape: `rect`, placeholder: `record_1`)

#### `db-cache-ttl` — cache API with TTL

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Save or reuse a timestamped localStorage JSON cache for N seconds to reduce API calls.
- **Shape:** `stack`
- **Default Params:** `{"cacheKey":"kaalon_cache","ttlSec":"300","varName":"apiData"}`
- **Input Fields:**
  - `cacheKey` (Key, shape: `rect`, placeholder: `kaalon_cache`)
  - `ttlSec` (TTL sec, shape: `pill`, placeholder: `300`)
  - `varName` (Var, shape: `rect`, placeholder: `apiData`)

#### `supabase-init` — Supabase connect project

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Configure your Supabase project URL and public anon key in runtime state.
- **Shape:** `stack`
- **Default Params:** `{"url":"https://YOUR_PROJECT.supabase.co","anonKey":"YOUR_SUPABASE_ANON_KEY"}`
- **Input Fields:**
  - `url` (Project URL, shape: `wide`, placeholder: `https://xyz.supabase.co`)
  - `anonKey` (Anon Key, shape: `wide`, placeholder: `sb_publishable_...`)

#### `supabase-select` — Supabase select rows

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Query rows via Supabase PostgREST (/rest/v1/table?select=...) and store in a list.
- **Shape:** `stack`
- **Default Params:** `{"table":"items","select":"*","filter":"limit=20","listName":"supaRows","targetId":""}`
- **Input Fields:**
  - `table` (Table, shape: `rect`, placeholder: `items`)
  - `select` (Select, shape: `rect`, placeholder: `*`)
  - `filter` (Query, shape: `rect`, placeholder: `limit=20`)
  - `listName` (List, shape: `chip`, placeholder: `supaRows`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `supabase-insert` — Supabase insert row

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Insert a new row into a Supabase table via REST with Prefer: return=representation.
- **Shape:** `stack`
- **Default Params:** `{"table":"leads","bodyVar":"payload","varName":"supaInserted"}`
- **Input Fields:**
  - `table` (Table, shape: `rect`, placeholder: `leads`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `supaInserted`)

#### `supabase-update` — Supabase update rows

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Patch matching Supabase rows using PostgREST filter syntax (e.g. id=eq.1).
- **Shape:** `stack`
- **Default Params:** `{"table":"tasks","match":"id=eq.1","bodyVar":"payload"}`
- **Input Fields:**
  - `table` (Table, shape: `rect`, placeholder: `tasks`)
  - `match` (Match, shape: `rect`, placeholder: `id=eq.1`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)

#### `supabase-delete` — Supabase delete rows

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Delete rows matching a PostgREST filter from a Supabase table.
- **Shape:** `stack`
- **Default Params:** `{"table":"tasks","match":"id=eq.1"}`
- **Input Fields:**
  - `table` (Table, shape: `rect`, placeholder: `tasks`)
  - `match` (Match, shape: `rect`, placeholder: `id=eq.1`)

#### `supabase-auth-signin` — Supabase sign in password

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Authenticate via Supabase GoTrue /auth/v1/token?grant_type=password and store session token.
- **Shape:** `stack`
- **Default Params:** `{"emailInputId":"","passwordInputId":"","redirectUrl":"dashboard.html"}`
- **Input Fields:**
  - `emailInputId` (Email, shape: `chip`, placeholder: `email input`)
  - `passwordInputId` (Password, shape: `chip`, placeholder: `password input`)
  - `redirectUrl` (Redirect, shape: `rect`, placeholder: `dashboard.html`)

#### `supabase-auth-signup` — Supabase sign up user

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Register a new user account via Supabase GoTrue /auth/v1/signup.
- **Shape:** `stack`
- **Default Params:** `{"emailInputId":"","passwordInputId":""}`
- **Input Fields:**
  - `emailInputId` (Email, shape: `chip`, placeholder: `email input`)
  - `passwordInputId` (Password, shape: `chip`, placeholder: `password input`)

#### `supabase-storage-upload` — Supabase upload to bucket

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Upload a selected file into a Supabase Storage bucket path.
- **Shape:** `stack`
- **Default Params:** `{"bucket":"uploads","path":"asset.png","inputId":""}`
- **Input Fields:**
  - `bucket` (Bucket, shape: `rect`, placeholder: `uploads`)
  - `path` (Path, shape: `rect`, placeholder: `asset.png`)
  - `inputId` (File Input, shape: `chip`, placeholder: `file input`)

#### `firebase-init` — Firebase connect project

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Store your Firebase Project ID and Web API Key in state for Firestore and Auth REST calls.
- **Shape:** `stack`
- **Default Params:** `{"projectId":"YOUR_FIREBASE_PROJECT_ID","apiKey":"YOUR_FIREBASE_API_KEY"}`
- **Input Fields:**
  - `projectId` (Project ID, shape: `rect`, placeholder: `my-app-123`)
  - `apiKey` (API Key, shape: `wide`, placeholder: `Web API key`)

#### `firebase-firestore-get` — Firestore get document

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Fetch a Cloud Firestore document over REST API v1 and store parsed JSON in state.
- **Shape:** `stack`
- **Default Params:** `{"collection":"posts","docId":"welcome","varName":"fbDoc","targetId":""}`
- **Input Fields:**
  - `collection` (Collection, shape: `rect`, placeholder: `posts`)
  - `docId` (Doc ID, shape: `rect`, placeholder: `welcome`)
  - `varName` (Var, shape: `rect`, placeholder: `fbDoc`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `firebase-firestore-set` — Firestore write document

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Create or patch a Cloud Firestore document using state payload values.
- **Shape:** `stack`
- **Default Params:** `{"collection":"messages","docId":"item-1","bodyVar":"payload"}`
- **Input Fields:**
  - `collection` (Collection, shape: `rect`, placeholder: `messages`)
  - `docId` (Doc ID, shape: `rect`, placeholder: `item-1`)
  - `bodyVar` (Data Var, shape: `rect`, placeholder: `payload`)

#### `firebase-firestore-query` — Firestore list collection

- **Category:** `Database`
- **Color:** `auto`
- **Description:** List documents in a Cloud Firestore collection and store them in a list variable.
- **Shape:** `stack`
- **Default Params:** `{"collection":"products","pageSize":"25","listName":"fbList"}`
- **Input Fields:**
  - `collection` (Collection, shape: `rect`, placeholder: `products`)
  - `pageSize` (Limit, shape: `pill`, placeholder: `25`)
  - `listName` (List, shape: `chip`, placeholder: `fbList`)

#### `firebase-rtdb-read` — Firebase RTDB read JSON

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Read a JSON path from Firebase Realtime Database (.json REST endpoint).
- **Shape:** `stack`
- **Default Params:** `{"dbUrl":"https://YOUR_DB.firebaseio.com","path":"metrics","varName":"rtdbVal","targetId":""}`
- **Input Fields:**
  - `dbUrl` (RTDB URL, shape: `wide`, placeholder: `https://app.firebaseio.com`)
  - `path` (Path, shape: `rect`, placeholder: `metrics`)
  - `varName` (Var, shape: `rect`, placeholder: `rtdbVal`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `firebase-rtdb-write` — Firebase RTDB write JSON

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Write JSON state payload to a Firebase Realtime Database path via PUT.
- **Shape:** `stack`
- **Default Params:** `{"dbUrl":"https://YOUR_DB.firebaseio.com","path":"status","bodyVar":"payload"}`
- **Input Fields:**
  - `dbUrl` (RTDB URL, shape: `wide`, placeholder: `https://app.firebaseio.com`)
  - `path` (Path, shape: `rect`, placeholder: `status`)
  - `bodyVar` (Data Var, shape: `rect`, placeholder: `payload`)

#### `firebase-auth-signin` — Firebase sign in email

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Authenticate a user against Firebase Identity Toolkit signInWithPassword REST API.
- **Shape:** `stack`
- **Default Params:** `{"emailInputId":"","passwordInputId":"","redirectUrl":"dashboard.html"}`
- **Input Fields:**
  - `emailInputId` (Email, shape: `chip`, placeholder: `email input`)
  - `passwordInputId` (Password, shape: `chip`, placeholder: `password input`)
  - `redirectUrl` (Redirect, shape: `rect`, placeholder: `dashboard.html`)

#### `firebase-analytics-log` — log analytics metric

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Dispatch a structured analytics event to window.gtag or your configured collector.
- **Shape:** `stack`
- **Default Params:** `{"eventName":"cta_click","detail":"hero"}`
- **Input Fields:**
  - `eventName` (Event, shape: `rect`, placeholder: `cta_click`)
  - `detail` (Label, shape: `rect`, placeholder: `hero`)

#### `backend-php-call` — call PHP handler

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Submit JSON or FormData to a PHP script endpoint (e.g. /api/contact.php).
- **Shape:** `stack`
- **Default Params:** `{"scriptUrl":"/api/handler.php","formId":"","varName":"phpRes","targetId":""}`
- **Input Fields:**
  - `scriptUrl` (PHP URL, shape: `rect`, placeholder: `/api/handler.php`)
  - `formId` (Form, shape: `chip`, placeholder: `form element`)
  - `varName` (Var, shape: `rect`, placeholder: `phpRes`)
  - `targetId` (Output, shape: `chip`, placeholder: `result element`)

#### `backend-laravel-action` — call Laravel API route

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send a CSRF-aware JSON request to a Laravel controller route (/api/... or /action).
- **Shape:** `stack`
- **Default Params:** `{"route":"/api/action","method":"POST","bodyVar":"payload","varName":"laravelRes"}`
- **Input Fields:**
  - `method` (Method, shape: `pill`, placeholder: `POST`)
  - `route` (Route, shape: `wide`, placeholder: `/api/action`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `laravelRes`)

#### `backend-laravel-csrf` — sync Laravel / Rails CSRF

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Read meta[name="csrf-token"] from the exported template and store in state.csrfToken.
- **Shape:** `stack`
- **Default Params:** `{"metaName":"csrf-token"}`
- **Input Fields:**
  - `metaName` (Meta Tag, shape: `rect`, placeholder: `csrf-token`)

#### `backend-ruby-rails-call` — call Ruby / Rails route

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send a JSON request with X-CSRF-Token header to a Ruby on Rails or Sinatra route.
- **Shape:** `stack`
- **Default Params:** `{"method":"POST","route":"/api/records","bodyVar":"payload","varName":"railsRes"}`
- **Input Fields:**
  - `method` (Method, shape: `pill`, placeholder: `POST`)
  - `route` (Route, shape: `wide`, placeholder: `/api/records`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `railsRes`)

#### `backend-fastapi-call` — call FastAPI / Python route

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send a JSON request to a Python FastAPI / Flask endpoint and save typed JSON result.
- **Shape:** `stack`
- **Default Params:** `{"method":"POST","route":"/api/v1/submit","bodyVar":"payload","varName":"pyRes"}`
- **Input Fields:**
  - `method` (Method, shape: `pill`, placeholder: `POST`)
  - `route` (Route, shape: `wide`, placeholder: `/api/v1/submit`)
  - `bodyVar` (Body Var, shape: `rect`, placeholder: `payload`)
  - `varName` (Result Var, shape: `rect`, placeholder: `pyRes`)

#### `backend-stripe-checkout` — create hosted checkout session

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** POST a priceId to your backend checkout route and redirect to the returned hosted checkout URL.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/checkout","priceId":"price_starter"}`
- **Input Fields:**
  - `endpoint` (Server Route, shape: `rect`, placeholder: `/api/checkout`)
  - `priceId` (Price ID, shape: `rect`, placeholder: `price_starter`)

#### `backend-resend-email` — send transactional email API

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** POST email recipient, subject, and message to your backend email relay route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/mail","subject":"Contact Inquiry","formId":""}`
- **Input Fields:**
  - `endpoint` (Mail Route, shape: `rect`, placeholder: `/api/mail`)
  - `subject` (Subject, shape: `rect`, placeholder: `Contact Inquiry`)
  - `formId` (Form, shape: `chip`, placeholder: `email form`)

#### `data-json-parse` — parse JSON variable

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Safely parse a JSON string from a state variable into an object.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"apiResponse","destVar":"parsed"}`
- **Input Fields:**
  - `sourceVar` (Source, shape: `rect`, placeholder: `apiResponse`)
  - `destVar` (Save As, shape: `rect`, placeholder: `parsed`)

#### `data-json-stringify` — stringify JSON to text

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Format a JavaScript object or list in state as indented JSON and render into an element.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"apiData","targetId":"","destVar":"jsonText"}`
- **Input Fields:**
  - `sourceVar` (Var, shape: `rect`, placeholder: `apiData`)
  - `destVar` (Save Text, shape: `rect`, placeholder: `jsonText`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `data-json-path` — extract JSON path

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Read nested properties using dot path syntax (e.g. data.user.email) and save or render.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"apiData","path":"title","destVar":"extracted","targetId":""}`
- **Input Fields:**
  - `sourceVar` (Source, shape: `rect`, placeholder: `apiData`)
  - `path` (Path, shape: `rect`, placeholder: `data.user.name`)
  - `destVar` (Var, shape: `rect`, placeholder: `extracted`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `data-template-render` — render template string

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Replace {{var}} placeholders with state values safely into an element textContent.
- **Shape:** `stack`
- **Default Params:** `{"template":"Loaded: {{apiData}}","targetId":""}`
- **Input Fields:**
  - `template` (Template, shape: `wide`, placeholder: `Hello {{name}}`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `data-string-format` — format text case

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Normalize a state string (upper, lower, trim, slug) and save back to state.
- **Shape:** `stack`
- **Default Params:** `{"varName":"inputValue","mode":"trim"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `inputValue`)
  - `mode` (Mode, shape: `rect`, placeholder: `trim \| upper \| lower \| slug`)

#### `data-array-sort` — sort list items

- **Category:** `List`
- **Color:** `auto`
- **Description:** Sort a named list in ascending (asc) or descending (desc) order.
- **Shape:** `stack`
- **Default Params:** `{"listName":"records","order":"asc"}`
- **Input Fields:**
  - `listName` (List, shape: `chip`, placeholder: `records`)
  - `order` (Order, shape: `pill`, placeholder: `asc \| desc`)

#### `data-array-map-render` — render list into container

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Safely create DOM rows inside a container element for every item in a list variable.
- **Shape:** `stack`
- **Default Params:** `{"listName":"records","field":"name","targetId":""}`
- **Input Fields:**
  - `listName` (List, shape: `chip`, placeholder: `records`)
  - `field` (Field, shape: `rect`, placeholder: `name`)
  - `targetId` (Container, shape: `chip`, placeholder: `container`)

#### `data-csv-export` — export list as CSV

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Download any list in memory as a clean RFC-4180 CSV spreadsheet file.
- **Shape:** `stack`
- **Default Params:** `{"listName":"records","filename":"kaalon-export.csv"}`
- **Input Fields:**
  - `listName` (List, shape: `chip`, placeholder: `records`)
  - `filename` (File, shape: `rect`, placeholder: `kaalon-export.csv`)

#### `date-format-now` — write formatted timestamp

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Write the current localized date/time string to state and an optional element.
- **Shape:** `stack`
- **Default Params:** `{"varName":"nowLabel","targetId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `nowLabel`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `date-countdown-start` — start countdown timer

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Start a live 1-second countdown for N seconds targeting a text element.
- **Shape:** `stack`
- **Default Params:** `{"seconds":"60","targetId":""}`
- **Input Fields:**
  - `seconds` (Seconds, shape: `pill`, placeholder: `60`)
  - `targetId` (Target, shape: `chip`, placeholder: `timer badge`)

#### `device-geolocation` — request visitor coordinates

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Request browser Geolocation coordinates with explicit user permission prompt.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Output, shape: `chip`, placeholder: `location label`)

#### `device-online-check` — check network status

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Check navigator.onLine and reflect Online or Offline status on a target element.
- **Shape:** `stack`
- **Default Params:** `{"varName":"isOnline","targetId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `isOnline`)
  - `targetId` (Status El, shape: `chip`, placeholder: `status chip`)

#### `device-notification` — show browser notification

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Request Notification permission if needed and display a desktop browser notification.
- **Shape:** `stack`
- **Default Params:** `{"title":"Notice","body":"Action completed."}`
- **Input Fields:**
  - `title` (Title, shape: `rect`, placeholder: `Notice`)
  - `body` (Body, shape: `wide`, placeholder: `Message text`)

#### `device-download-file` — download state as text file

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Generate and download a text/JSON Blob directly in the browser.
- **Shape:** `stack`
- **Default Params:** `{"varName":"apiData","filename":"output.json"}`
- **Input Fields:**
  - `varName` (Source Var, shape: `rect`, placeholder: `apiData`)
  - `filename` (File, shape: `rect`, placeholder: `output.json`)

#### `device-print-page` — print / export PDF dialog

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Trigger window.print() so visitors can print or save an invoice or report as PDF.
- **Shape:** `stack`
- **Default Params:** `{}`
- **Input Fields:** None

#### `device-fullscreen-toggle` — toggle fullscreen stage

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Toggle browser Fullscreen API on a target element or document root.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element or blank`)

#### `analytics-track-event` — track custom metric

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Increment a local analytics counter and dispatch an optional /api/track beacon.
- **Shape:** `stack`
- **Default Params:** `{"eventName":"action_triggered","endpoint":""}`
- **Input Fields:**
  - `eventName` (Event, shape: `rect`, placeholder: `plan_selected`)
  - `endpoint` (Beacon URL, shape: `wide`, placeholder: `optional /api/track`)

#### `analytics-page-view` — record page view count

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Increment a local view count in state and display it in a counter element.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_views","targetId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_views`)
  - `targetId` (Counter El, shape: `chip`, placeholder: `counter element`)

#### `storage-cookie-set` — set SameSite cookie

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Write a SameSite=Lax browser cookie with configurable max-age days.
- **Shape:** `stack`
- **Default Params:** `{"name":"kaalon_pref","value":"enabled","days":"30"}`
- **Input Fields:**
  - `name` (Name, shape: `rect`, placeholder: `kaalon_pref`)
  - `value` (Value, shape: `rect`, placeholder: `enabled`)
  - `days` (Days, shape: `pill`, placeholder: `30`)

#### `storage-cookie-get` — read cookie into var

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Read a named browser cookie value into state.
- **Shape:** `stack`
- **Default Params:** `{"name":"kaalon_pref","varName":"cookieVal"}`
- **Input Fields:**
  - `name` (Name, shape: `rect`, placeholder: `kaalon_pref`)
  - `varName` (Save Var, shape: `rect`, placeholder: `cookieVal`)

#### `storage-session-save` — save sessionStorage value

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Save a value scoped to the current browser tab via sessionStorage.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_tab","expr":"state.inputValue"}`
- **Input Fields:**
  - `key` (Key, shape: `rect`, placeholder: `kaalon_tab`)
  - `expr` (Value, shape: `wide`, placeholder: `state.inputValue`)

#### `storage-session-load` — load sessionStorage value

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Restore a sessionStorage key back into a named state variable.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_tab","varName":"tabVal"}`
- **Input Fields:**
  - `key` (Key, shape: `rect`, placeholder: `kaalon_tab`)
  - `varName` (Var, shape: `rect`, placeholder: `tabVal`)

#### `editorial-clap-increment` — increment editorial clap (+1..50)

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Increment an editorial applause counter persisted in localStorage with a 50-clap cap.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"folio_claps","maxClaps":"50","targetId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `folio_claps`)
  - `maxClaps` (Max, shape: `pill`, placeholder: `50`)
  - `targetId` (Counter, shape: `chip`, placeholder: `count element`)

#### `forum-upvote-toggle` — toggle forum upvote

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Toggle upvote state on a discussion thread and update the persisted vote count.
- **Shape:** `stack`
- **Default Params:** `{"threadKey":"thr_default","targetId":""}`
- **Input Fields:**
  - `threadKey` (Thread Key, shape: `rect`, placeholder: `thr_default`)
  - `targetId` (Badge, shape: `chip`, placeholder: `vote badge`)

#### `wattpad-chapter-switch` — switch serialized chapter

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Load and render a serialized book chapter into target title and prose elements.
- **Shape:** `stack`
- **Default Params:** `{"bookKey":"harbor-lights","chapterIndex":"1","targetId":""}`
- **Input Fields:**
  - `bookKey` (Book Slug, shape: `rect`, placeholder: `harbor-lights`)
  - `chapterIndex` (Chapter #, shape: `pill`, placeholder: `1`)
  - `targetId` (Body, shape: `chip`, placeholder: `chapter body`)

#### `ui-show-custom-toast` — show custom chrome toast

- **Category:** `View`
- **Color:** `auto`
- **Description:** Trigger the site custom-styled toast notification (styled in Site Suite -> UI Chrome).
- **Shape:** `stack`
- **Default Params:** `{"message":"Saved to reading list"}`
- **Input Fields:**
  - `message` (Message, shape: `wide`, placeholder: `Saved to reading list`)

#### `ui-open-custom-dialog` — open/close custom dialog

- **Category:** `View`
- **Color:** `auto`
- **Description:** Open or close a Kaalon Custom Dialog modal overlay by element ID.
- **Shape:** `stack`
- **Default Params:** `{"action":"open","targetId":""}`
- **Input Fields:**
  - `action` (Action, shape: `pill`, placeholder: `open / close`)
  - `targetId` (Dialog, shape: `chip`, placeholder: `dialog element`)

#### `db-mock-collection-query` — query connected DB or mock data

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Fetch rows from a connected REST/DB endpoint and fall back to window.__KAALON_CMS__ or data/<slug>.json.
- **Shape:** `stack`
- **Default Params:** `{"slug":"stories","endpoint":"","varName":"collectionRows","targetId":""}`
- **Input Fields:**
  - `slug` (Collection, shape: `rect`, placeholder: `stories`)
  - `endpoint` (DB Endpoint, shape: `wide`, placeholder: `optional live API URL`)
  - `varName` (Save Var, shape: `rect`, placeholder: `collectionRows`)
  - `targetId` (Mount, shape: `chip`, placeholder: `list container`)

#### `cf-worker-fetch` — Cloudflare Worker fetch

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Call a Cloudflare Worker route with JSON headers and store the response in state or an element.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/edge/health","method":"GET","varName":"workerRes","targetId":""}`
- **Input Fields:**
  - `method` (Method, shape: `pill`, placeholder: `GET`)
  - `endpoint` (Route, shape: `wide`, placeholder: `/api/edge/health`)
  - `varName` (Var, shape: `rect`, placeholder: `workerRes`)
  - `targetId` (Target, shape: `chip`, placeholder: `output element`)

#### `cf-turnstile-verify` — Verify Turnstile token

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** POST a Turnstile response token to a backend route for server-side Siteverify validation.
- **Shape:** `stack`
- **Default Params:** `{"verifyEndpoint":"/api/turnstile/verify","tokenVar":"turnstileToken","varName":"turnstileValid"}`
- **Input Fields:**
  - `verifyEndpoint` (Verify API, shape: `wide`, placeholder: `/api/turnstile/verify`)
  - `tokenVar` (Token Var, shape: `rect`, placeholder: `turnstileToken`)
  - `varName` (Result Var, shape: `rect`, placeholder: `turnstileValid`)

#### `cf-kv-read` — Cloudflare KV get

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Read a key from a Workers KV endpoint into state and an optional target element.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv","key":"homepage_banner","varName":"kvValue","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/kv`)
  - `key` (Key, shape: `rect`, placeholder: `homepage_banner`)
  - `varName` (Var, shape: `rect`, placeholder: `kvValue`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `cf-kv-write` — Cloudflare KV put

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Write a key-value pair to a Workers KV backend endpoint.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv","key":"announcement","value":"Updated","varName":"kvStatus"}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/kv`)
  - `key` (Key, shape: `rect`, placeholder: `announcement`)
  - `value` (Value, shape: `wide`, placeholder: `Updated`)
  - `varName` (Var, shape: `rect`, placeholder: `kvStatus`)

#### `cf-d1-query` — Cloudflare D1 query

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Send a parameterized query name to a Worker backed by Cloudflare D1.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/d1","queryKey":"listOrders","varName":"d1Rows","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/d1`)
  - `queryKey` (Query, shape: `rect`, placeholder: `listOrders`)
  - `varName` (Var, shape: `rect`, placeholder: `d1Rows`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `cf-r2-presign` — Cloudflare R2 upload URL

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Request a signed R2 object URL for direct browser upload.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/r2/sign","filenameVar":"uploadName","varName":"r2UploadUrl"}`
- **Input Fields:**
  - `endpoint` (Sign API, shape: `wide`, placeholder: `/api/r2/sign`)
  - `filenameVar` (File Var, shape: `rect`, placeholder: `uploadName`)
  - `varName` (URL Var, shape: `rect`, placeholder: `r2UploadUrl`)

#### `cf-pages-deploy-hook` — Trigger Pages deploy hook

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** POST to a Cloudflare Pages deploy hook endpoint to rebuild a static release.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/cf/deploy","varName":"deployStatus"}`
- **Input Fields:**
  - `endpoint` (Deploy API, shape: `wide`, placeholder: `/api/cf/deploy`)
  - `varName` (Status Var, shape: `rect`, placeholder: `deployStatus`)

#### `cf-waf-challenge-check` — Render Turnstile / WAF box

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Mount Cloudflare Turnstile challenge inside a container using a public site key.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","siteKey":"1x00000000000000000000AA","varName":"turnstileToken"}`
- **Input Fields:**
  - `targetId` (Container, shape: `chip`, placeholder: `element`)
  - `siteKey` (Site Key, shape: `wide`, placeholder: `1x0000...`)
  - `varName` (Token Var, shape: `rect`, placeholder: `turnstileToken`)

#### `cf-geo-country-read` — Read visitor CF country

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Fetch visitor country code from a Worker /api/geo route or fall back to browser locale.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/geo","varName":"visitorCountry","targetId":""}`
- **Input Fields:**
  - `endpoint` (Geo API, shape: `rect`, placeholder: `/api/geo`)
  - `varName` (Var, shape: `rect`, placeholder: `visitorCountry`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `cf-cache-purge` — Trigger edge cache purge

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Call a backend admin route to purge edge-cached URLs on Cloudflare.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/cf/purge","path":"/","varName":"purgeRes"}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/cf/purge`)
  - `path` (Path, shape: `wide`, placeholder: `/`)
  - `varName` (Var, shape: `rect`, placeholder: `purgeRes`)

#### `sec-password-strength` — Score password strength

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check length (>=12), uppercase, lowercase, digits, and symbol variety without logging secrets.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"passwordScore"}`
- **Input Fields:**
  - `inputId` (Password Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Meter Label, shape: `chip`, placeholder: `label`)
  - `varName` (Score Var, shape: `rect`, placeholder: `passwordScore`)

#### `sec-hash-sha256` — Hash text with SHA-256

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Compute a hexadecimal SHA-256 digest via Web Crypto SubtleCrypto.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","varName":"valueDigest"}`
- **Input Fields:**
  - `sourceVar` (Input Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Digest Var, shape: `rect`, placeholder: `valueDigest`)

#### `sec-rate-limit-client` — Client action throttle

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Enforce a cooldown window in localStorage before allowing repeated submissions.
- **Shape:** `stack`
- **Default Params:** `{"key":"contact_submit","windowSec":"30","varName":"allowSubmit"}`
- **Input Fields:**
  - `key` (Bucket, shape: `rect`, placeholder: `contact_submit`)
  - `windowSec` (Cooldown (s), shape: `pill`, placeholder: `30`)
  - `varName` (Allowed Var, shape: `rect`, placeholder: `allowSubmit`)

#### `sec-sanitize-html` — Sanitize plain text to DOM

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Write untrusted strings using textContent so HTML/script tags never execute.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","targetId":""}`
- **Input Fields:**
  - `sourceVar` (Input Var, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `sec-csrf-attach` — Attach CSRF header token

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Generate or read a per-session CSRF token via Web Crypto and populate a hidden field.
- **Shape:** `stack`
- **Default Params:** `{"varName":"csrfToken","targetId":""}`
- **Input Fields:**
  - `varName` (Token Var, shape: `rect`, placeholder: `csrfToken`)
  - `targetId` (Hidden Input, shape: `chip`, placeholder: `optional input`)

#### `sec-lock-screen-pin` — Validate 6-digit PIN / MFA

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Verify a numeric PIN or 6-digit MFA code format before calling your backend verify route.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","varName":"pinReady","outputId":""}`
- **Input Fields:**
  - `inputId` (PIN Input, shape: `chip`, placeholder: `input`)
  - `varName` (Ready Var, shape: `rect`, placeholder: `pinReady`)
  - `outputId` (Status, shape: `chip`, placeholder: `element`)

#### `sec-session-timeout` — Idle session timeout lock

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Clear session storage and redirect after N minutes without pointer or key activity.
- **Shape:** `stack`
- **Default Params:** `{"minutes":"15","storageKey":"kaalon_session","redirectUrl":"login.html"}`
- **Input Fields:**
  - `minutes` (Idle (min), shape: `pill`, placeholder: `15`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_session`)
  - `redirectUrl` (Lock URL, shape: `rect`, placeholder: `login.html`)

#### `sec-card-luhn-validate` — Validate card number (Luhn)

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check card digit length and Luhn check digit client-side without storing raw card numbers.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","varName":"cardValid","outputId":""}`
- **Input Fields:**
  - `inputId` (Card Input, shape: `chip`, placeholder: `input`)
  - `varName` (Valid Var, shape: `rect`, placeholder: `cardValid`)
  - `outputId` (Status, shape: `chip`, placeholder: `element`)

#### `sec-payment-tokenize` — Call payment checkout session

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Create a server-side hosted provider checkout session instead of submitting card numbers to your server.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/payments/session","priceId":"pro_monthly","varName":"checkoutUrl"}`
- **Input Fields:**
  - `endpoint` (Session API, shape: `wide`, placeholder: `/api/payments/session`)
  - `priceId` (Plan/Price ID, shape: `rect`, placeholder: `pro_monthly`)
  - `varName` (URL Var, shape: `rect`, placeholder: `checkoutUrl`)

#### `sec-wallet-balance-check` — Check wallet balance threshold

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Verify saved or state wallet balance meets required minimum before checkout.
- **Shape:** `stack`
- **Default Params:** `{"minAmount":"10","varName":"hasBalance","outputId":""}`
- **Input Fields:**
  - `minAmount` (Minimum, shape: `pill`, placeholder: `10`)
  - `varName` (Valid Var, shape: `rect`, placeholder: `hasBalance`)
  - `outputId` (Status, shape: `chip`, placeholder: `element`)

#### `sec-geo-block-country` — Gate block by country code

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Hide a protected element and store blocked state when visitor country matches blocked code.
- **Shape:** `stack`
- **Default Params:** `{"blockedCountry":"XX","targetId":"","varName":"geoAllowed"}`
- **Input Fields:**
  - `blockedCountry` (Block CC, shape: `pill`, placeholder: `XX`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `varName` (Allowed Var, shape: `rect`, placeholder: `geoAllowed`)

#### `sec-ip-allowlist-check` — Verify IP allowlist API

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Query a server route to confirm client IP/VPN allowlist access before unlocking admin UI.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/security/ip-check","targetId":"","varName":"ipAllowed"}`
- **Input Fields:**
  - `endpoint` (Check API, shape: `wide`, placeholder: `/api/security/ip-check`)
  - `targetId` (Reveal, shape: `chip`, placeholder: `element`)
  - `varName` (Allowed Var, shape: `rect`, placeholder: `ipAllowed`)

#### `llm-chat-complete` — Call BYOK LLM completion

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Send a user prompt to the visitor/project BYOK LLM endpoint.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/chat","model":"gpt-4o-mini","promptVar":"inputValue","targetId":"","varName":"aiReply"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `rect`, placeholder: `/api/ai/chat`)
  - `model` (Model, shape: `pill`, placeholder: `gpt-4o-mini`)
  - `promptVar` (Prompt Var, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `llm-stream-response` — Stream LLM response chunks

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Read a streaming LLM endpoint progressively into state and an element.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/stream","promptVar":"inputValue","targetId":"","varName":"aiStreamText"}`
- **Input Fields:**
  - `endpoint` (Stream API, shape: `wide`, placeholder: `/api/ai/stream`)
  - `promptVar` (Prompt Var, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Stream To, shape: `chip`, placeholder: `element`)

#### `llm-summarize-element` — Summarize element via BYOK

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Read text from a source element, post to a summary API, and display in output element.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/summarize","sourceId":"","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/ai/summarize`)
  - `sourceId` (Source, shape: `chip`, placeholder: `article`)
  - `targetId` (Output, shape: `chip`, placeholder: `summary`)

#### `llm-translate-text` — Translate element via BYOK API

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Send target element text to a translation endpoint and replace its visible copy.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/translate","lang":"es","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/ai/translate`)
  - `lang` (Lang, shape: `pill`, placeholder: `es`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `llm-classify-intent` — Classify input intent

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Send input text to a classifier endpoint and store the intent category in state.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/classify","promptVar":"inputValue","varName":"detectedIntent"}`
- **Input Fields:**
  - `endpoint` (API, shape: `wide`, placeholder: `/api/ai/classify`)
  - `promptVar` (Input Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Intent Var, shape: `rect`, placeholder: `detectedIntent`)

#### `llm-extract-json` — Parse JSON from LLM reply

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Safely extract JSON object or array from an AI response string into state.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"aiReply","varName":"parsedData"}`
- **Input Fields:**
  - `sourceVar` (Source Var, shape: `rect`, placeholder: `aiReply`)
  - `varName` (JSON Var, shape: `rect`, placeholder: `parsedData`)

#### `llm-embeddings-search` — Query docs index endpoint

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Search a server-side vector or text index endpoint and store hits.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/rag/search","queryVar":"inputValue","varName":"ragHits","targetId":""}`
- **Input Fields:**
  - `endpoint` (Search API, shape: `wide`, placeholder: `/api/rag/search`)
  - `queryVar` (Query Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Hits Var, shape: `rect`, placeholder: `ragHits`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `llm-moderate-input` — Check input length & safety

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Validate non-empty prompt length before sending an LLM request.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","varName":"inputAllowed"}`
- **Input Fields:**
  - `sourceVar` (Input Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Allowed Var, shape: `rect`, placeholder: `inputAllowed`)

#### `llm-prompt-template` — Build prompt from template

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Format a template string replacing {{input}} with current state input into varName.
- **Shape:** `stack`
- **Default Params:** `{"template":"Answer clearly: {{input}}","sourceVar":"inputValue","varName":"formattedPrompt"}`
- **Input Fields:**
  - `template` (Template, shape: `wide`, placeholder: `Answer clearly: {{input}}`)
  - `sourceVar` (Input Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Out Var, shape: `rect`, placeholder: `formattedPrompt`)

#### `llm-memory-append` — Append chat turn to memory

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Push a role + text entry to lists.chatMemory and append a safe text bubble into feed.
- **Shape:** `stack`
- **Default Params:** `{"role":"assistant","textVar":"aiReply","feedId":""}`
- **Input Fields:**
  - `role` (Role, shape: `pill`, placeholder: `user \| assistant`)
  - `textVar` (Text Var, shape: `rect`, placeholder: `aiReply`)
  - `feedId` (Chat Feed, shape: `chip`, placeholder: `container`)

#### `llm-memory-clear` — Clear AI chat memory

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Reset lists.chatMemory and clear messages from the chat feed container.
- **Shape:** `stack`
- **Default Params:** `{"feedId":""}`
- **Input Fields:**
  - `feedId` (Chat Feed, shape: `chip`, placeholder: `container`)

#### `llm-fallback-router` — Try primary then backup LLM

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Call primary AI endpoint and fall back to backup endpoint if unavailable.
- **Shape:** `stack`
- **Default Params:** `{"primaryUrl":"/api/ai/primary","fallbackUrl":"/api/ai/backup","promptVar":"inputValue","varName":"aiReply"}`
- **Input Fields:**
  - `primaryUrl` (Primary, shape: `rect`, placeholder: `/api/ai/primary`)
  - `fallbackUrl` (Backup, shape: `rect`, placeholder: `/api/ai/backup`)
  - `promptVar` (Prompt Var, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Reply Var, shape: `rect`, placeholder: `aiReply`)

#### `app-chat-send` — Send team chat webhook

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** POST a chat notification payload to a backend messaging endpoint.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/messaging/whatsapp","textVar":"inputValue","feedId":"","varName":"msgStatus"}`
- **Input Fields:**
  - `endpoint` (Webhook, shape: `wide`, placeholder: `/api/messaging/whatsapp`)
  - `textVar` (Text Var, shape: `rect`, placeholder: `inputValue`)
  - `feedId` (Feed, shape: `chip`, placeholder: `chat feed`)
  - `varName` (Status Var, shape: `rect`, placeholder: `msgStatus`)

#### `app-search-autocorrect` — Live filter page list

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Filter cards or rows inside a list container matching a search input query.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","listId":""}`
- **Input Fields:**
  - `inputId` (Search Input, shape: `chip`, placeholder: `input`)
  - `listId` (List Container, shape: `chip`, placeholder: `grid/list`)

#### `app-currency-convert` — Convert price currency (FX)

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Convert price amount using an FX rate, store currency code, and format via Intl.NumberFormat.
- **Shape:** `stack`
- **Default Params:** `{"amount":"49","rate":"0.92","currency":"EUR","outputId":""}`
- **Input Fields:**
  - `amount` (Base, shape: `pill`, placeholder: `49`)
  - `rate` (FX Rate, shape: `pill`, placeholder: `0.92`)
  - `currency` (Currency, shape: `pill`, placeholder: `EUR`)
  - `outputId` (Display, shape: `chip`, placeholder: `element`)

#### `app-language-switch` — Switch visitor language

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Set active language in localStorage and document.documentElement.lang.
- **Shape:** `stack`
- **Default Params:** `{"lang":"en","outputId":""}`
- **Input Fields:**
  - `lang` (Locale, shape: `pill`, placeholder: `en \| es \| fr`)
  - `outputId` (Display, shape: `chip`, placeholder: `element`)

#### `app-book-chapter-load` — Load book chapter endpoint

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Fetch a chapter JSON or text payload and render safely into the reader container.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/chapters/ch-1.json","targetId":"","varName":"chapterData"}`
- **Input Fields:**
  - `endpoint` (Chapter URL, shape: `wide`, placeholder: `/chapters/ch-1.json`)
  - `targetId` (Reader El, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `chapterData`)

#### `app-book-bookmark-save` — Save reading progress

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Persist current book slug and chapter number in localStorage.
- **Shape:** `stack`
- **Default Params:** `{"bookSlug":"book-1","chapter":"1","outputId":""}`
- **Input Fields:**
  - `bookSlug` (Book, shape: `rect`, placeholder: `book-1`)
  - `chapter` (Chapter, shape: `pill`, placeholder: `1`)
  - `outputId` (Bookmark El, shape: `chip`, placeholder: `element`)

#### `app-locator-nearest` — Filter store locator cards

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Filter store location cards by region query from an input or state variable.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","listId":""}`
- **Input Fields:**
  - `inputId` (City/ZIP Input, shape: `chip`, placeholder: `input`)
  - `listId` (Store Grid, shape: `chip`, placeholder: `container`)

#### `app-domain-whois-check` — Check domain availability API

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Query a registrar availability endpoint and display result text.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/domains/check","domainVar":"inputValue","targetId":"","varName":"domainStatus"}`
- **Input Fields:**
  - `endpoint` (RDAP API, shape: `wide`, placeholder: `/api/domains/check`)
  - `domainVar` (Domain Var, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Result, shape: `chip`, placeholder: `element`)

#### `app-builder-add-widget` — Clone builder widget template

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Duplicate a hidden widget blueprint node cleanly into a workspace container.
- **Shape:** `stack`
- **Default Params:** `{"templateId":"","containerId":""}`
- **Input Fields:**
  - `templateId` (Blueprint, shape: `chip`, placeholder: `element`)
  - `containerId` (Canvas, shape: `chip`, placeholder: `container`)

#### `app-custom-db-adapter` — Custom SQL/DB API query

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Post a named action and payload to your custom PostgreSQL, MySQL, MongoDB, or SQLite adapter endpoint.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/query","action":"listUsers","varName":"dbRows","targetId":""}`
- **Input Fields:**
  - `endpoint` (DB API, shape: `rect`, placeholder: `/api/db/query`)
  - `action` (Action, shape: `rect`, placeholder: `listUsers`)
  - `varName` (Var, shape: `rect`, placeholder: `dbRows`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `form-validate-email` — Validate email (with fallback)

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Check email format and write a validation result or fallback hint cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"emailValid","fallback":"Invalid email address"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `emailValid`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `Invalid email address`)

#### `form-validate-phone` — Validate phone number

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Verify international or local phone digit count cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"phoneValid","fallback":"Enter 7-15 phone digits"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `phoneValid`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `Enter valid phone`)

#### `form-validate-url` — Validate HTTPS URL

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Ensure input starts with https:// or valid domain format.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"urlValid","fallback":"Must begin with https://"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `urlValid`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `Must begin with https://`)

#### `form-validate-range` — Validate numeric range

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Clamp or verify numeric input is inside min and max limits.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","min":"1","max":"100","varName":"rangeValid","fallback":"Out of range"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `min` (Min, shape: `pill`, placeholder: `1`)
  - `max` (Max, shape: `pill`, placeholder: `100`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `form-validate-match` — Check two fields match

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Confirm password confirmation or email confirmation matches primary field.
- **Shape:** `stack`
- **Default Params:** `{"aId":"","bId":"","outputId":"","varName":"fieldsMatch","fallback":"Fields do not match"}`
- **Input Fields:**
  - `aId` (Field A, shape: `chip`, placeholder: `element`)
  - `bId` (Field B, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Mismatch, shape: `wide`, placeholder: `Fields do not match`)

#### `form-sanitize-trim` — Trim & normalize whitespace

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Clean leading/trailing whitespace in an input field and save into varName.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","varName":"cleanInput","fallback":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `cleanInput`)
  - `fallback` (Fallback, shape: `rect`)

#### `form-char-counter` — Update live character count

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write current length / max characters safely into a counter element.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","maxChars":"280"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Counter, shape: `chip`, placeholder: `element`)
  - `maxChars` (Max, shape: `pill`, placeholder: `280`)

#### `form-mask-phone` — Format phone digits (XXX)

- **Category:** `View`
- **Color:** `auto`
- **Description:** Format numeric phone characters live inside an input control.
- **Shape:** `stack`
- **Default Params:** `{"inputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `form-mask-date` — Format date MM/YY

- **Category:** `View`
- **Color:** `auto`
- **Description:** Format numeric expiry or short date slashes cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `form-mask-currency` — Format numeric input to 2 decimals

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Normalize monetary input safely with fallback to 0.00 on NaN.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","fallback":"0.00"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `pill`, placeholder: `0.00`)

#### `form-disable-submit` — Disable button during submit

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Disable submit button and display busy label cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","busyText":"Submitting..."}`
- **Input Fields:**
  - `targetId` (Button, shape: `chip`, placeholder: `element`)
  - `busyText` (Busy Label, shape: `rect`, placeholder: `Submitting...`)

#### `form-enable-submit` — Re-enable submit button

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Restore clickable button state and label after request settles.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","readyText":"Submit"}`
- **Input Fields:**
  - `targetId` (Button, shape: `chip`, placeholder: `element`)
  - `readyText` (Label, shape: `rect`, placeholder: `Submit`)

#### `form-reset-clean` — Reset form fields cleanly

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Clear form inputs and remove custom validation error markers.
- **Shape:** `stack`
- **Default Params:** `{"formId":""}`
- **Input Fields:**
  - `formId` (Form, shape: `chip`, placeholder: `element`)

#### `form-serialize-json` — Serialize form to JSON state

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Read all named form controls into state.payload safely.
- **Shape:** `stack`
- **Default Params:** `{"formId":"","varName":"payload"}`
- **Input Fields:**
  - `formId` (Form, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `payload`)

#### `form-autosave-draft` — Autosave form draft locally

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Persist non-password form fields to localStorage against accidental reloads.
- **Shape:** `stack`
- **Default Params:** `{"formId":"","storageKey":"kaalon_draft"}`
- **Input Fields:**
  - `formId` (Form, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_draft`)

#### `form-restore-draft` — Restore saved form draft

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Hydrate saved non-sensitive draft values cleanly on load.
- **Shape:** `stack`
- **Default Params:** `{"formId":"","storageKey":"kaalon_draft"}`
- **Input Fields:**
  - `formId` (Form, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_draft`)

#### `form-clear-draft` — Clear stored form draft

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Remove local draft storage after confirmed submission.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_draft"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_draft`)

#### `form-step-next` — Advance multi-step index

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Increment state.formStep up to maxStep.
- **Shape:** `stack`
- **Default Params:** `{"maxStep":"5","outputId":""}`
- **Input Fields:**
  - `maxStep` (Max Step, shape: `pill`, placeholder: `5`)
  - `outputId` (Badge, shape: `chip`, placeholder: `element`)

#### `form-step-prev` — Go back multi-step index

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Decrement state.formStep safely down to step 1.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Badge, shape: `chip`, placeholder: `element`)

#### `form-inline-error` — Show / clear inline form error

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display accessible ARIA error text inside an error banner element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","message":""}`
- **Input Fields:**
  - `targetId` (Banner, shape: `chip`, placeholder: `element`)
  - `message` (Error Message, shape: `wide`, placeholder: `Check required fields`)

#### `dom-toggle-attribute` — Toggle HTML attribute on node

- **Category:** `View`
- **Color:** `auto`
- **Description:** Switch a boolean attribute (e.g. hidden, disabled, open) on target element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","attr":"data-open"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `attr` (Attribute, shape: `rect`, placeholder: `data-open`)

#### `dom-set-aria-expanded` — Toggle aria-expanded state

- **Category:** `View`
- **Color:** `auto`
- **Description:** Flip aria-expanded true/false for accessible dropdowns and disclosures.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Trigger, shape: `chip`, placeholder: `element`)

#### `dom-trap-focus` — Move keyboard focus into dialog

- **Category:** `View`
- **Color:** `auto`
- **Description:** Focus the first interactive button or input inside a modal container.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Modal/Panel, shape: `chip`, placeholder: `element`)

#### `dom-scroll-top` — Smooth scroll to page top

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll viewport smoothly back to top edge.
- **Shape:** `stack`
- **Default Params:** `{}`
- **Input Fields:** None

#### `dom-scroll-bottom` — Scroll container to bottom

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll a feed or chat container cleanly to its latest message.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Container, shape: `chip`, placeholder: `element`)

#### `dom-toggle-accordion` — Toggle <details> accordion item

- **Category:** `View`
- **Color:** `auto`
- **Description:** Open or close an accordion <details> node or child items cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Accordion, shape: `chip`, placeholder: `element`)

#### `dom-activate-tab` — Switch active tab panel index

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show child panel matching numeric index and hide sibling panels cleanly.
- **Shape:** `stack`
- **Default Params:** `{"containerId":"","index":"0"}`
- **Input Fields:**
  - `containerId` (Tab Panels, shape: `chip`, placeholder: `element`)
  - `index` (Index, shape: `pill`, placeholder: `0`)

#### `dom-swap-text-pair` — Toggle element text between A / B

- **Category:** `View`
- **Color:** `auto`
- **Description:** Alternate button or status text cleanly on each click (e.g. Show / Hide).
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","textA":"Show Details","textB":"Hide Details"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `textA` (Label A, shape: `rect`, placeholder: `Show Details`)
  - `textB` (Label B, shape: `rect`, placeholder: `Hide Details`)

#### `dom-count-up-number` — Animate metric counter to target

- **Category:** `View`
- **Color:** `auto`
- **Description:** Count smoothly up to a target integer with reduced-motion fallback.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","toValue":"100","suffix":"%"}`
- **Input Fields:**
  - `targetId` (Metric, shape: `chip`, placeholder: `element`)
  - `toValue` (End Value, shape: `pill`, placeholder: `100`)
  - `suffix` (Suffix, shape: `pill`, placeholder: `%`)

#### `dom-copy-node-text` — Copy element text with fallback notice

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Copy visible text from a node into clipboard cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","fallback":"Copied!"}`
- **Input Fields:**
  - `targetId` (Source, shape: `chip`, placeholder: `element`)
  - `fallback` (Notice, shape: `rect`, placeholder: `Copied!`)

#### `dom-theme-apply-accent` — Set live CSS accent variable

- **Category:** `View`
- **Color:** `auto`
- **Description:** Update --accent custom CSS property and store preference safely.
- **Shape:** `stack`
- **Default Params:** `{"color":"#2563eb"}`
- **Input Fields:**
  - `color` (Hex, shape: `pill`, placeholder: `#2563eb`)

#### `dom-sticky-shadow` — Apply navbar shadow on scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Add subtle elevation border/shadow when window.scrollY > 12.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Header, shape: `chip`, placeholder: `element`)

#### `dom-lazy-img-fallback` — Swap broken <img> to fallback SVG

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Attach safe placeholder image swap on image load error.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Image, shape: `chip`, placeholder: `element`)

#### `dom-empty-state-toggle` — Show empty state when list is empty

- **Category:** `View`
- **Color:** `auto`
- **Description:** Reveal fallback empty-state block automatically if list has zero visible rows.
- **Shape:** `stack`
- **Default Params:** `{"listId":"","emptyId":""}`
- **Input Fields:**
  - `listId` (List, shape: `chip`, placeholder: `element`)
  - `emptyId` (Empty Box, shape: `chip`, placeholder: `element`)

#### `dom-skeleton-hide` — Hide skeleton loader & reveal body

- **Category:** `View`
- **Color:** `auto`
- **Description:** Swap loading placeholder out and reveal live container cleanly.
- **Shape:** `stack`
- **Default Params:** `{"loaderId":"","contentId":""}`
- **Input Fields:**
  - `loaderId` (Skeleton, shape: `chip`, placeholder: `element`)
  - `contentId` (Content, shape: `chip`, placeholder: `element`)

#### `dom-badge-pulse-set` — Update numeric count badge

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write non-negative integer count to badge and hide cleanly at 0.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","varName":"unreadCount"}`
- **Input Fields:**
  - `targetId` (Badge, shape: `chip`, placeholder: `element`)
  - `varName` (Count Var, shape: `rect`, placeholder: `unreadCount`)

#### `dom-filter-by-data` — Filter cards by category value

- **Category:** `List`
- **Color:** `auto`
- **Description:** Show child items matching active category attribute or "all".
- **Shape:** `stack`
- **Default Params:** `{"containerId":"","category":"all"}`
- **Input Fields:**
  - `containerId` (Cards, shape: `chip`, placeholder: `element`)
  - `category` (Category, shape: `rect`, placeholder: `all`)

#### `dom-sort-children-az` — Sort list items A-Z / Z-A

- **Category:** `List`
- **Color:** `auto`
- **Description:** Sort container child elements alphabetically by visible label.
- **Shape:** `stack`
- **Default Params:** `{"containerId":"","direction":"asc"}`
- **Input Fields:**
  - `containerId` (Container, shape: `chip`, placeholder: `element`)
  - `direction` (Dir, shape: `pill`, placeholder: `asc \| desc`)

#### `dom-drawer-open` — Open slide-over drawer safely

- **Category:** `View`
- **Color:** `auto`
- **Description:** Reveal off-canvas drawer panel and restore inert visibility.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Drawer, shape: `chip`, placeholder: `element`)

#### `dom-drawer-close` — Close slide-over drawer cleanly

- **Category:** `View`
- **Color:** `auto`
- **Description:** Hide drawer panel without throwing if already closed.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Drawer, shape: `chip`, placeholder: `element`)

#### `calc-add` — Add variable + number

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Add two numeric values cleanly with 0 fallback on NaN.
- **Shape:** `stack`
- **Default Params:** `{"a":"total","b":"1","varName":"total"}`
- **Input Fields:**
  - `a` (Var/Num A, shape: `rect`, placeholder: `total`)
  - `b` (+ Value, shape: `pill`, placeholder: `1`)
  - `varName` (Into Var, shape: `rect`, placeholder: `total`)

#### `calc-sub` — Subtract variable - number

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Subtract right operand cleanly with 0 fallback on NaN.
- **Shape:** `stack`
- **Default Params:** `{"a":"total","b":"1","varName":"total"}`
- **Input Fields:**
  - `a` (Var/Num A, shape: `rect`, placeholder: `total`)
  - `b` (- Value, shape: `pill`, placeholder: `1`)
  - `varName` (Into Var, shape: `rect`, placeholder: `total`)

#### `calc-mul` — Multiply variable * factor

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute product cleanly into state variable.
- **Shape:** `stack`
- **Default Params:** `{"a":"price","b":"1.1","varName":"total"}`
- **Input Fields:**
  - `a` (Var/Num A, shape: `rect`, placeholder: `price`)
  - `b` (* Factor, shape: `pill`, placeholder: `1.1`)
  - `varName` (Into Var, shape: `rect`, placeholder: `total`)

#### `calc-div-safe` — Divide safely (zero-guarded)

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Divide A / B returning fallback value when divisor is zero or NaN.
- **Shape:** `stack`
- **Default Params:** `{"a":"total","b":"2","fallback":"0","varName":"quotient"}`
- **Input Fields:**
  - `a` (Numerator, shape: `rect`, placeholder: `total`)
  - `b` (Divisor, shape: `pill`, placeholder: `2`)
  - `fallback` (Fallback, shape: `pill`, placeholder: `0`)
  - `varName` (Into, shape: `rect`, placeholder: `quotient`)

#### `calc-percent-of` — Calculate percentage value

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute P% of base variable safely.
- **Shape:** `stack`
- **Default Params:** `{"baseVar":"subtotal","percent":"15","varName":"percentVal"}`
- **Input Fields:**
  - `baseVar` (Base Var, shape: `rect`, placeholder: `subtotal`)
  - `percent` (%, shape: `pill`, placeholder: `15`)
  - `varName` (Into, shape: `rect`, placeholder: `percentVal`)

#### `calc-clamp-range` — Clamp number inside min..max

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Constrain state numeric value within lower and upper bounds.
- **Shape:** `stack`
- **Default Params:** `{"varName":"qty","min":"1","max":"99"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `qty`)
  - `min` (Min, shape: `pill`, placeholder: `1`)
  - `max` (Max, shape: `pill`, placeholder: `99`)

#### `calc-round-fixed` — Round number to N decimals

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Round numeric variable cleanly to fixed decimal places.
- **Shape:** `stack`
- **Default Params:** `{"varName":"total","decimals":"2","outputId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `total`)
  - `decimals` (Decimals, shape: `pill`, placeholder: `2`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `calc-format-number` — Format localized number cleanly

- **Category:** `View`
- **Color:** `auto`
- **Description:** Format numeric variable using Intl.NumberFormat into target element.
- **Shape:** `stack`
- **Default Params:** `{"varName":"total","targetId":"","fallback":"0"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `total`)
  - `targetId` (Display, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `pill`, placeholder: `0`)

#### `calc-format-date-iso` — Format today ISO / locale date

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store current formatted date string cleanly in state and optional element.
- **Shape:** `stack`
- **Default Params:** `{"varName":"todayLabel","targetId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `todayLabel`)
  - `targetId` (Display, shape: `chip`, placeholder: `element`)

#### `calc-slugify-text` — Convert text to URL slug

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Normalize input string to lowercase hyphen-separated URL slug.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","varName":"slug","targetId":""}`
- **Input Fields:**
  - `sourceVar` (Source, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Slug Var, shape: `rect`, placeholder: `slug`)
  - `targetId` (Display, shape: `chip`, placeholder: `element`)

#### `calc-uppercase` — Transform text to UPPERCASE

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Store uppercase string into variable safely.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","varName":"upperText"}`
- **Input Fields:**
  - `sourceVar` (Source, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Out Var, shape: `rect`, placeholder: `upperText`)

#### `calc-lowercase` — Transform text to lowercase

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Store normalized lowercase string into variable safely.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","varName":"lowerText"}`
- **Input Fields:**
  - `sourceVar` (Source, shape: `rect`, placeholder: `inputValue`)
  - `varName` (Out Var, shape: `rect`, placeholder: `lowerText`)

#### `calc-list-sort` — Sort list items cleanly

- **Category:** `List`
- **Color:** `auto`
- **Description:** Sort named list array safely without crashing on empty lists.
- **Shape:** `stack`
- **Default Params:** `{"listName":"deck","direction":"asc"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `deck`)
  - `direction` (Dir, shape: `pill`, placeholder: `asc \| desc`)

#### `calc-list-unique` — Deduplicate list items

- **Category:** `List`
- **Color:** `auto`
- **Description:** Keep only unique items inside a named state list.
- **Shape:** `stack`
- **Default Params:** `{"listName":"deck"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `deck`)

#### `calc-list-filter-text` — Filter list by substring into target list

- **Category:** `List`
- **Color:** `auto`
- **Description:** Copy matching list entries safely into a filtered output list.
- **Shape:** `stack`
- **Default Params:** `{"sourceList":"items","destList":"filteredItems","queryVar":"inputValue"}`
- **Input Fields:**
  - `sourceList` (From, shape: `rect`, placeholder: `items`)
  - `destList` (Into, shape: `rect`, placeholder: `filteredItems`)
  - `queryVar` (Query Var, shape: `rect`, placeholder: `inputValue`)

#### `calc-state-merge` — Merge JSON fields into state.payload

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Safely assign key = value inside state.payload.
- **Shape:** `stack`
- **Default Params:** `{"key":"source","value":"web"}`
- **Input Fields:**
  - `key` (Field, shape: `rect`, placeholder: `source`)
  - `value` (Value, shape: `rect`, placeholder: `web`)

#### `calc-state-toggle-bool` — Flip boolean state variable

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Invert true/false boolean flag in state.
- **Shape:** `stack`
- **Default Params:** `{"varName":"isOpen"}`
- **Input Fields:**
  - `varName` (Bool Var, shape: `rect`, placeholder: `isOpen`)

#### `calc-state-reset-key` — Reset state variable to default

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Reset named state key cleanly back to a fallback value.
- **Shape:** `stack`
- **Default Params:** `{"varName":"statusText","fallback":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `statusText`)
  - `fallback` (Default, shape: `rect`)

#### `calc-read-storage-json` — Read JSON key with fallback

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Parse localStorage JSON cleanly with safe default object fallback.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_prefs","varName":"prefs","fallback":"{}"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_prefs`)
  - `varName` (Var, shape: `rect`, placeholder: `prefs`)
  - `fallback` (Fallback JSON, shape: `rect`, placeholder: `{}`)

#### `calc-write-storage-json` — Save state JSON to localStorage

- **Category:** `Variable`
- **Color:** `auto`
- **Description:** Serialize state variable into localStorage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_prefs","varName":"prefs"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_prefs`)
  - `varName` (Var, shape: `rect`, placeholder: `prefs`)

#### `net-fetch-timeout-fallback` — Fetch JSON with timeout & fallback

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Abort slow requests cleanly after timeoutMs and write fallback text on failure.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/data","timeoutMs":"5000","varName":"apiData","targetId":"","fallback":"Offline fallback active"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/data`)
  - `timeoutMs` (Timeout ms, shape: `pill`, placeholder: `5000`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback Text, shape: `wide`, placeholder: `Offline fallback active`)

#### `net-fetch-retry-backoff` — Retry fetch cleanly (up to 3x)

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Retry transient failed GET requests before falling back safely.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/status","retries":"2","varName":"retryRes","targetId":"","fallback":"Service temporarily unreachable"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/status`)
  - `retries` (Retries, shape: `pill`, placeholder: `2`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `Unavailable`)

#### `net-cache-first-fetch` — Stale-while-revalidate GET cache

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Render cached localStorage JSON immediately, then refresh cleanly in background.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/feed","cacheKey":"kl_cache_feed","targetId":""}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/feed`)
  - `cacheKey` (Cache Key, shape: `rect`, placeholder: `kl_cache_feed`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `net-offline-queue-save` — Queue payload when offline

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Save unsent JSON submission to localStorage queue for later retry.
- **Shape:** `stack`
- **Default Params:** `{"queueKey":"kl_outbox","payloadVar":"payload"}`
- **Input Fields:**
  - `queueKey` (Queue Key, shape: `rect`, placeholder: `kl_outbox`)
  - `payloadVar` (Payload Var, shape: `rect`, placeholder: `payload`)

#### `net-offline-queue-flush` — Flush queued offline submissions

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Replay queued payloads cleanly when browser reports navigator.onLine.
- **Shape:** `stack`
- **Default Params:** `{"queueKey":"kl_outbox","endpoint":"/api/submit"}`
- **Input Fields:**
  - `queueKey` (Queue Key, shape: `rect`, placeholder: `kl_outbox`)
  - `endpoint` (POST URL, shape: `wide`, placeholder: `/api/submit`)

#### `net-health-ping-badge` — Check endpoint health badge

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Ping health endpoint and update badge to Online or Degraded fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/health","targetId":"","okText":"Online","errText":"Degraded"}`
- **Input Fields:**
  - `endpoint` (Health URL, shape: `wide`, placeholder: `/api/health`)
  - `targetId` (Badge, shape: `chip`, placeholder: `element`)
  - `okText` (OK, shape: `rect`, placeholder: `Online`)
  - `errText` (Fallback, shape: `rect`, placeholder: `Degraded`)

#### `net-circuit-breaker-get` — Circuit-breaker guarded fetch

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Skip calls briefly when recent failure count tripped state.circuitOpen.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/data","varName":"apiData","fallback":"Cached fallback data"}`
- **Input Fields:**
  - `endpoint` (URL, shape: `wide`, placeholder: `/api/data`)
  - `varName` (Var, shape: `rect`, placeholder: `apiData`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `Cached fallback`)

#### `net-fallback-mirror-fetch` — Fetch primary URL or backup mirror

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Request primaryUrl and transparently fall back to backupUrl if non-200.
- **Shape:** `stack`
- **Default Params:** `{"primaryUrl":"/api/v1/items","backupUrl":"/data/items.json","varName":"mirrorData","targetId":""}`
- **Input Fields:**
  - `primaryUrl` (Primary, shape: `rect`, placeholder: `/api/v1/items`)
  - `backupUrl` (Backup, shape: `rect`, placeholder: `/data/items.json`)
  - `targetId` (Display, shape: `chip`, placeholder: `element`)

#### `net-graphql-safe-query` — Safe GraphQL query with error guard

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Execute GraphQL query and catch network or errors[] cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/graphql","query":"{ health { ok } }","varName":"gqlRes","fallback":"Query unavailable"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `rect`, placeholder: `/graphql`)
  - `query` (Query, shape: `wide`, placeholder: `{ health { ok } }`)
  - `varName` (Var, shape: `rect`, placeholder: `gqlRes`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `Query unavailable`)

#### `net-webhook-signed-post` — POST signed JSON event with timestamp

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send timestamped JSON event cleanly with offline catch fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/webhook","eventName":"site_event","varName":"hookOk"}`
- **Input Fields:**
  - `endpoint` (Webhook URL, shape: `wide`, placeholder: `/api/webhook`)
  - `eventName` (Event, shape: `rect`, placeholder: `site_event`)
  - `varName` (OK Var, shape: `rect`, placeholder: `hookOk`)

#### `net-sse-stream-safe` — Connect EventSource with auto-fallback

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Subscribe to SSE channel and write fallback label if closed.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/events","targetId":"","fallback":"Reconnecting..."}`
- **Input Fields:**
  - `endpoint` (SSE URL, shape: `wide`, placeholder: `/api/events`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `Reconnecting...`)

#### `net-ws-reconnect-send` — Send message over safe WebSocket

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send JSON message when socket is open or fall back to state queue.
- **Shape:** `stack`
- **Default Params:** `{"url":"wss://echo.websocket.events","textVar":"inputValue"}`
- **Input Fields:**
  - `url` (WS URL, shape: `wide`, placeholder: `wss://echo.websocket.events`)
  - `textVar` (Text Var, shape: `rect`, placeholder: `inputValue`)

#### `net-beacon-analytics` — Send privacy-safe navigator beacon

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Fire non-blocking navigator.sendBeacon page event cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/metrics","eventName":"page_action"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `rect`, placeholder: `/api/metrics`)
  - `eventName` (Event, shape: `rect`, placeholder: `page_action`)

#### `net-upload-size-check` — Validate upload file size MB limit

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Check selected file input bytes against maxMb limit cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","maxMb":"5","outputId":"","varName":"fileValid"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `maxMb` (Max MB, shape: `pill`, placeholder: `5`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `fileValid`)

#### `net-download-blob-json` — Download state JSON file

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Export clean formatted JSON from state directly as a browser download.
- **Shape:** `stack`
- **Default Params:** `{"varName":"payload","filename":"export.json"}`
- **Input Fields:**
  - `varName` (State Var, shape: `rect`, placeholder: `payload`)
  - `filename` (File, shape: `rect`, placeholder: `export.json`)

#### `net-clear-api-cache` — Invalidate cached API responses

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Delete cached API key from localStorage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"cacheKey":"kl_cache_feed"}`
- **Input Fields:**
  - `cacheKey` (Cache Key, shape: `rect`, placeholder: `kl_cache_feed`)

#### `net-parse-csv-rows` — Parse CSV string into state list

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Split CSV lines safely into structured array inside state.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","listName":"csvRows"}`
- **Input Fields:**
  - `sourceVar` (CSV Var, shape: `rect`, placeholder: `inputValue`)
  - `listName` (List, shape: `rect`, placeholder: `csvRows`)

#### `net-map-response-field` — Extract nested field with fallback

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Read top-level field cleanly from response object into element or state.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"apiData","field":"title","fallback":"No data","targetId":""}`
- **Input Fields:**
  - `sourceVar` (Source Var, shape: `rect`, placeholder: `apiData`)
  - `field` (Field Key, shape: `rect`, placeholder: `title`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `No data`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `net-status-banner-sync` — Update offline / online status banner

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Show offline fallback notice whenever navigator.onLine is false.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","offlineText":"Working offline — edits queued"}`
- **Input Fields:**
  - `targetId` (Banner, shape: `chip`, placeholder: `element`)
  - `offlineText` (Offline Text, shape: `wide`, placeholder: `Working offline`)

#### `net-cors-proxy-fallback` — Fetch endpoint with same-origin proxy fallback

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Try direct HTTPS fetch first and fall back to backend proxy route cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"https://api.example.com/public","proxyEndpoint":"/api/proxy","varName":"apiData"}`
- **Input Fields:**
  - `endpoint` (Direct URL, shape: `rect`, placeholder: `https://api.example.com/public`)
  - `proxyEndpoint` (Proxy, shape: `rect`, placeholder: `/api/proxy`)
  - `varName` (Var, shape: `rect`, placeholder: `apiData`)

#### `guard-require-auth-redirect` — Require session or redirect safely

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Redirect visitors without session key cleanly to login page.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_session","loginUrl":"login.html"}`
- **Input Fields:**
  - `storageKey` (Session Key, shape: `rect`, placeholder: `kaalon_session`)
  - `loginUrl` (Login URL, shape: `rect`, placeholder: `login.html`)

#### `guard-check-role-hide` — Hide UI unless role matches

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Ensure restricted panel stays hidden when visitor role differs.
- **Shape:** `stack`
- **Default Params:** `{"requiredRole":"admin","targetId":""}`
- **Input Fields:**
  - `requiredRole` (Role, shape: `pill`, placeholder: `admin`)
  - `targetId` (Section, shape: `chip`, placeholder: `element`)

#### `guard-consent-banner-accept` — Save privacy consent & hide banner

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Record visitor privacy consent choice cleanly and dismiss banner.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_consent","bannerId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_consent`)
  - `bannerId` (Banner, shape: `chip`, placeholder: `element`)

#### `guard-consent-check-var` — Read privacy consent preference

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Populate state.consentAccepted and reveal banner if unset.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_consent","bannerId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_consent`)
  - `bannerId` (Banner, shape: `chip`, placeholder: `element`)

#### `guard-revoke-session-clean` — Sign out & wipe session storage

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Remove local/session auth keys safely and redirect cleanly.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_session","redirectUrl":"index.html"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_session`)
  - `redirectUrl` (Exit URL, shape: `rect`, placeholder: `index.html`)

#### `guard-mask-email-display` — Mask email address for display

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Render u***@domain.com safely into target element without exposing full address.
- **Shape:** `stack`
- **Default Params:** `{"emailVar":"userEmail","targetId":"","fallback":"***@hidden"}`
- **Input Fields:**
  - `emailVar` (Email Var, shape: `rect`, placeholder: `userEmail`)
  - `targetId` (Display, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `***@hidden`)

#### `guard-escape-url-safe` — Allow only https:// in link URL

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Block javascript: or data: URIs before setting anchor href safely.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"inputValue","targetId":"","fallbackUrl":"#"}`
- **Input Fields:**
  - `sourceVar` (URL Var, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Link, shape: `chip`, placeholder: `element`)
  - `fallbackUrl` (Fallback, shape: `rect`, placeholder: `#`)

#### `guard-honeypot-check` — Verify anti-spam honeypot field empty

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Flag automated bot submissions if hidden honeypot input has text.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","varName":"humanCheckOk"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `varName` (OK Var, shape: `rect`, placeholder: `humanCheckOk`)

#### `guard-csrf-meta-sync` — Read <meta name="csrf-token"> tag

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Hydrate CSRF token cleanly from server-rendered meta tag or session fallback.
- **Shape:** `stack`
- **Default Params:** `{"varName":"csrfToken"}`
- **Input Fields:**
  - `varName` (Token Var, shape: `rect`, placeholder: `csrfToken`)

#### `guard-password-match-check` — Verify password & confirm match

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Compare password and confirm fields cleanly and show status label.
- **Shape:** `stack`
- **Default Params:** `{"aId":"","bId":"","outputId":"","varName":"passwordsMatch"}`
- **Input Fields:**
  - `aId` (Password, shape: `chip`, placeholder: `element`)
  - `bId` (Confirm, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `guard-otp-countdown` — Start resend OTP cooldown timer

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Disable resend button for N seconds with live countdown label.
- **Shape:** `stack`
- **Default Params:** `{"buttonId":"","seconds":"60"}`
- **Input Fields:**
  - `buttonId` (Resend Btn, shape: `chip`, placeholder: `element`)
  - `seconds` (Seconds, shape: `pill`, placeholder: `60`)

#### `guard-ip-rate-cooldown` — Throttle repeated clicks with notice

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Show notice fallback when action is triggered too rapidly.
- **Shape:** `stack`
- **Default Params:** `{"key":"btn_cooldown","sec":"10","fallback":"Please wait a few seconds"}`
- **Input Fields:**
  - `key` (Bucket, shape: `rect`, placeholder: `btn_cooldown`)
  - `sec` (Sec, shape: `pill`, placeholder: `10`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `Please wait`)

#### `guard-domain-allow-check` — Verify approved embed hostname

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Validate runtime location.hostname matches expected host or localhost.
- **Shape:** `stack`
- **Default Params:** `{"allowedHost":"example.com","varName":"hostTrusted"}`
- **Input Fields:**
  - `allowedHost` (Allowed Host, shape: `rect`, placeholder: `example.com`)
  - `varName` (Var, shape: `rect`, placeholder: `hostTrusted`)

#### `guard-age-gate-verify` — Save age-gate verification cookie

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Persist verified age gate confirmation and reveal gated wrapper.
- **Shape:** `stack`
- **Default Params:** `{"gateId":"","storageKey":"kaalon_age_ok"}`
- **Input Fields:**
  - `gateId` (Gate Overlay, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_age_ok`)

#### `guard-passcode-unlock-box` — Validate member passcode gate

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Check entered passcode against backend or configured hash and reveal target box.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","code":"2026","targetId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `code` (Code, shape: `pill`, placeholder: `2026`)
  - `targetId` (Locked Box, shape: `chip`, placeholder: `element`)

#### `guard-redact-log-safe` — Redact sensitive patterns before display

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Strip card numbers or bearer tokens before printing debug status.
- **Shape:** `stack`
- **Default Params:** `{"sourceVar":"debugText","outputId":""}`
- **Input Fields:**
  - `sourceVar` (Source Var, shape: `rect`, placeholder: `debugText`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `guard-token-expiry-warn` — Warn visitor if session expires soon

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Check saved token exp timestamp cleanly and show warning banner.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","fallback":"Session active"}`
- **Input Fields:**
  - `targetId` (Status, shape: `chip`, placeholder: `element`)
  - `fallback` (Default, shape: `rect`, placeholder: `Session active`)

#### `guard-device-biometric-hint` — Detect WebAuthn passkey support

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Check PublicKeyCredential availability and show/hide passkey button.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","varName":"passkeysSupported"}`
- **Input Fields:**
  - `targetId` (Passkey Btn, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `passkeysSupported`)

#### `guard-audit-user-action` — Record non-PII action event locally

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Append timestamped audit action entry into lists.auditLog cleanly.
- **Shape:** `stack`
- **Default Params:** `{"action":"profile_viewed"}`
- **Input Fields:**
  - `action` (Action Name, shape: `rect`, placeholder: `profile_viewed`)

#### `guard-clear-sensitive-inputs` — Wipe card & password fields after submit

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Clear sensitive form input values safely in browser memory.
- **Shape:** `stack`
- **Default Params:** `{"formId":""}`
- **Input Fields:**
  - `formId` (Form, shape: `chip`, placeholder: `element`)

#### `shop-cart-totals` — Compute cart item count & subtotal

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Sum lists.cart cleanly with zero fallback and write formatted total.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","countId":"","currency":"USD"}`
- **Input Fields:**
  - `outputId` (Subtotal, shape: `chip`, placeholder: `element`)
  - `countId` (Count, shape: `chip`, placeholder: `element`)
  - `currency` (Cur, shape: `pill`, placeholder: `USD`)

#### `shop-cart-inc-qty` — Increment cart item quantity

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Increase item quantity in lists.cart cleanly and persist.
- **Shape:** `stack`
- **Default Params:** `{"itemName":"Plan","price":"29"}`
- **Input Fields:**
  - `itemName` (Item, shape: `rect`, placeholder: `Plan`)
  - `price` (Price, shape: `pill`, placeholder: `29`)

#### `shop-cart-dec-qty` — Decrement cart item quantity (min 0)

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Decrease item quantity safely and remove when zero.
- **Shape:** `stack`
- **Default Params:** `{"itemName":"Plan"}`
- **Input Fields:**
  - `itemName` (Item, shape: `rect`, placeholder: `Plan`)

#### `shop-cart-remove-item` — Remove item cleanly from cart

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Filter item out of lists.cart cleanly.
- **Shape:** `stack`
- **Default Params:** `{"itemName":"Plan"}`
- **Input Fields:**
  - `itemName` (Item, shape: `rect`, placeholder: `Plan`)

#### `shop-cart-clear-safe` — Clear shopping cart & saved state

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Empty lists.cart cleanly and reset total to zero.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Subtotal, shape: `chip`, placeholder: `element`)

#### `shop-tax-calc-rate` — Compute estimated sales tax

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply cartSubtotal by tax rate percentage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"taxPercent":"8.5","outputId":"","currency":"USD"}`
- **Input Fields:**
  - `taxPercent` (Tax %, shape: `pill`, placeholder: `8.5`)
  - `outputId` (Tax Label, shape: `chip`, placeholder: `element`)
  - `currency` (Cur, shape: `pill`, placeholder: `USD`)

#### `shop-shipping-tier-fee` — Calculate free-shipping threshold

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Apply shipping fee below freeThreshold or $0 above threshold.
- **Shape:** `stack`
- **Default Params:** `{"freeThreshold":"75","fee":"9","outputId":"","currency":"USD"}`
- **Input Fields:**
  - `freeThreshold` (Free At, shape: `pill`, placeholder: `75`)
  - `fee` (Fee, shape: `pill`, placeholder: `9`)
  - `outputId` (Shipping, shape: `chip`, placeholder: `element`)

#### `shop-coupon-tier-apply` — Validate multi-code promo discount

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Check promo input against code and update state.couponPercent safely.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","code":"LAUNCH15","percent":"15","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `code` (Code, shape: `rect`, placeholder: `LAUNCH15`)
  - `percent` (%, shape: `pill`, placeholder: `15`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-currency-format-node` — Format element number in currency

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Read state numeric var and write locale-formatted currency text.
- **Shape:** `stack`
- **Default Params:** `{"varName":"cartSubtotal","currency":"USD","outputId":""}`
- **Input Fields:**
  - `varName` (Amount Var, shape: `rect`, placeholder: `cartSubtotal`)
  - `currency` (Cur, shape: `pill`, placeholder: `USD`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-wishlist-toggle` — Toggle saved wishlist item

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Add or remove product slug in localStorage wishlist array cleanly.
- **Shape:** `stack`
- **Default Params:** `{"sku":"prod-1","buttonId":""}`
- **Input Fields:**
  - `sku` (SKU, shape: `rect`, placeholder: `prod-1`)
  - `buttonId` (Button, shape: `chip`, placeholder: `element`)

#### `shop-stock-badge-sync` — Update inventory availability pill

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Write In Stock, Low Stock, or Sold Out safely from numeric inventory.
- **Shape:** `stack`
- **Default Params:** `{"stockVar":"inventoryCount","outputId":""}`
- **Input Fields:**
  - `stockVar` (Stock Var, shape: `rect`, placeholder: `inventoryCount`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-subscription-toggle` — Switch Monthly / Annual plan price

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Toggle annual billing flag and update displayed plan rate cleanly.
- **Shape:** `stack`
- **Default Params:** `{"monthly":"29","annual":"24","outputId":"","currency":"USD"}`
- **Input Fields:**
  - `monthly` (Monthly, shape: `pill`, placeholder: `29`)
  - `annual` (Annual, shape: `pill`, placeholder: `24`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-invoice-preview-text` — Render plain-text order summary

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Format order total and date cleanly into receipt summary element.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","varName":"cartSubtotal"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Total Var, shape: `rect`, placeholder: `cartSubtotal`)

#### `shop-loyalty-points-add` — Add loyalty points to local balance

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Accumulate reward points safely in state and localStorage.
- **Shape:** `stack`
- **Default Params:** `{"points":"50","outputId":""}`
- **Input Fields:**
  - `points` (Points, shape: `pill`, placeholder: `50`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-tip-percent-calc` — Compute optional gratuity / tip

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Add tip percentage onto state.cartSubtotal cleanly.
- **Shape:** `stack`
- **Default Params:** `{"percent":"10","outputId":"","currency":"USD"}`
- **Input Fields:**
  - `percent` (Tip %, shape: `pill`, placeholder: `10`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-gift-note-attach` — Attach trimmed gift note (max 200)

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Save safe plain-text gift note into state.payload cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `shop-checkout-validate-all` — Verify cart & customer fields ready

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Check cart non-empty and email non-empty before checkout API call.
- **Shape:** `stack`
- **Default Params:** `{"emailInputId":"","outputId":"","fallback":"Add items and valid email first"}`
- **Input Fields:**
  - `emailInputId` (Email, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `Check cart and email`)

#### `shop-donation-progress-bar` — Update donation goal progress bar

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Compute goal percentage cleanly and update bar width CSS.
- **Shape:** `stack`
- **Default Params:** `{"raisedVar":"raisedAmount","goal":"5000","targetId":""}`
- **Input Fields:**
  - `raisedVar` (Raised Var, shape: `rect`, placeholder: `raisedAmount`)
  - `goal` (Goal, shape: `pill`, placeholder: `5000`)
  - `targetId` (Progress Bar, shape: `chip`, placeholder: `element`)

#### `shop-refund-request-post` — POST refund request safely

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Send order reference to backend refund route with safe error fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/orders/refund","orderVar":"orderId","outputId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `wide`, placeholder: `/api/orders/refund`)
  - `orderVar` (Order Var, shape: `rect`, placeholder: `orderId`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `shop-order-track-lookup` — Look up order tracking status

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Fetch order status JSON safely and display fallback text if unknown.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/orders/track","inputId":"","outputId":"","fallback":"Order number not found"}`
- **Input Fields:**
  - `endpoint` (Track API, shape: `rect`, placeholder: `/api/orders/track`)
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `rect`, placeholder: `Order not found`)

#### `edge-d1-paginated` — Fetch paginated D1 rows

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Query Worker D1 page route with fallback empty list on error.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/d1/list","page":"1","limit":"20","varName":"d1Rows","targetId":""}`
- **Input Fields:**
  - `endpoint` (D1 API, shape: `rect`, placeholder: `/api/d1/list`)
  - `page` (Page, shape: `pill`, placeholder: `1`)
  - `limit` (Limit, shape: `pill`, placeholder: `20`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-d1-insert-safe` — Insert row into Cloudflare D1 API

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** POST validated JSON payload to Worker D1 insert endpoint safely.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/d1/insert","payloadVar":"payload","outputId":"","fallback":"Save queued"}`
- **Input Fields:**
  - `endpoint` (D1 API, shape: `wide`, placeholder: `/api/d1/insert`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-kv-cache-read` — Read edge KV JSON with default

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Load public config key from KV API with safe JSON fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv/get","key":"site_config","varName":"kvConfig"}`
- **Input Fields:**
  - `endpoint` (KV API, shape: `rect`, placeholder: `/api/kv/get`)
  - `key` (Key, shape: `rect`, placeholder: `site_config`)
  - `varName` (Var, shape: `rect`, placeholder: `kvConfig`)

#### `edge-kv-cache-purge` — Invalidate Worker KV key

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Request server DELETE on a KV key cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv/delete","key":"site_config"}`
- **Input Fields:**
  - `endpoint` (KV API, shape: `rect`, placeholder: `/api/kv/delete`)
  - `key` (Key, shape: `rect`, placeholder: `site_config`)

#### `edge-r2-upload-metadata` — Fetch R2 object metadata JSON

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Query Worker R2 metadata route safely with empty object fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/r2/meta","key":"manual.pdf","outputId":""}`
- **Input Fields:**
  - `endpoint` (R2 API, shape: `rect`, placeholder: `/api/r2/meta`)
  - `key` (Object Key, shape: `rect`, placeholder: `manual.pdf`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-turnstile-reset` — Reset Cloudflare Turnstile widget

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Safely invoke window.turnstile.reset() when available without throwing.
- **Shape:** `stack`
- **Default Params:** `{}`
- **Input Fields:** None

#### `edge-worker-ab-split` — Deterministic A/B variant split

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Assign persistent A or B cohort flag in localStorage.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_ab_variant","varName":"abVariant"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_ab_variant`)
  - `varName` (Var, shape: `rect`, placeholder: `abVariant`)

#### `edge-feature-flag-check` — Check remote feature flag route

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Fetch boolean feature flag JSON safely with false fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/flags","flag":"beta_ui","targetId":""}`
- **Input Fields:**
  - `endpoint` (Flag API, shape: `rect`, placeholder: `/api/flags`)
  - `flag` (Flag, shape: `rect`, placeholder: `beta_ui`)
  - `targetId` (Reveal, shape: `chip`, placeholder: `element`)

#### `edge-supabase-select` — Query Supabase REST rows (safe)

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Read Supabase REST table cleanly with empty-array fallback on failure.
- **Shape:** `stack`
- **Default Params:** `{"url":"/api/supabase/rows","table":"posts","varName":"supaRows","targetId":""}`
- **Input Fields:**
  - `url` (REST URL, shape: `rect`, placeholder: `/api/supabase/rows`)
  - `table` (Table, shape: `rect`, placeholder: `posts`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-supabase-insert` — Insert Supabase REST row (safe)

- **Category:** `Database`
- **Color:** `auto`
- **Description:** POST JSON row cleanly to Supabase proxy/REST endpoint.
- **Shape:** `stack`
- **Default Params:** `{"url":"/api/supabase/rows","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `url` (REST URL, shape: `wide`, placeholder: `/api/supabase/rows`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-firebase-doc-read` — Read Firebase document API

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Fetch document JSON safely from Firebase proxy or REST route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/firebase/doc","varName":"fbDoc","targetId":""}`
- **Input Fields:**
  - `endpoint` (Doc URL, shape: `wide`, placeholder: `/api/firebase/doc`)
  - `varName` (Var, shape: `rect`, placeholder: `fbDoc`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-firebase-doc-write` — Write Firebase document API

- **Category:** `Database`
- **Color:** `auto`
- **Description:** PATCH JSON fields cleanly to Firebase document route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/firebase/doc","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `endpoint` (Doc URL, shape: `wide`, placeholder: `/api/firebase/doc`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-php-endpoint-post` — POST form data to PHP handler

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Submit JSON cleanly to a PHP endpoint with offline fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"api/submit.php","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `endpoint` (PHP URL, shape: `wide`, placeholder: `api/submit.php`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-laravel-csrf-fetch` — POST JSON to Laravel w/ CSRF token

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Include X-CSRF-TOKEN automatically when calling Laravel web/API routes.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/records","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `endpoint` (Route, shape: `wide`, placeholder: `/api/records`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-rails-form-patch` — PATCH JSON to Ruby on Rails

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send CSRF-tagged PATCH request cleanly to a Rails resource.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/records/1.json","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `endpoint` (Rails URL, shape: `wide`, placeholder: `/records/1.json`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-postgres-rpc-call` — Call PostgreSQL query API cleanly

- **Category:** `Database`
- **Color:** `auto`
- **Description:** POST named query to Postgres API bridge with empty fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/postgres","queryName":"getSummary","varName":"pgRows","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/db/postgres`)
  - `queryName` (Query, shape: `rect`, placeholder: `getSummary`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-mysql-query-post` — Call MySQL query API cleanly

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Execute named MySQL backend query cleanly into state.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/mysql","queryName":"listItems","varName":"mysqlRows","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/db/mysql`)
  - `queryName` (Query, shape: `rect`, placeholder: `listItems`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-mongodb-find-post` — Query MongoDB collection API

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Post collection filter cleanly to MongoDB backend route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/mongo","collection":"entries","varName":"mongoDocs","targetId":""}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/db/mongo`)
  - `collection` (Collection, shape: `rect`, placeholder: `entries`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)

#### `edge-sqlite-backup-export` — Request SQLite JSON snapshot

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Download JSON table export safely from SQLite backend route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/db/sqlite/export","filename":"snapshot.json"}`
- **Input Fields:**
  - `endpoint` (Export API, shape: `wide`, placeholder: `/api/db/sqlite/export`)
  - `filename` (Filename, shape: `rect`, placeholder: `snapshot.json`)

#### `edge-fastapi-json-rpc` — Call Python FastAPI JSON endpoint

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Send JSON request to FastAPI route cleanly with error fallback.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/v1/action","payloadVar":"payload","varName":"pyRes","outputId":""}`
- **Input Fields:**
  - `endpoint` (FastAPI URL, shape: `wide`, placeholder: `/api/v1/action`)
  - `payloadVar` (Payload, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `kit-ai-prompt-fallback` — Send BYOK AI prompt with fallback

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Call user BYOK endpoint safely and display helpful offline fallback on failure.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/ai/chat","promptVar":"inputValue","targetId":"","fallback":"Add an API key or backend /api/ai/chat route to reply."}`
- **Input Fields:**
  - `endpoint` (API, shape: `rect`, placeholder: `/api/ai/chat`)
  - `promptVar` (Prompt, shape: `rect`, placeholder: `inputValue`)
  - `targetId` (Output, shape: `chip`, placeholder: `element`)
  - `fallback` (Fallback, shape: `wide`, placeholder: `API key required`)

#### `kit-ai-stream-append` — Append user + pending AI chat bubbles

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Create clean plain-text message nodes in chat feed cleanly.
- **Shape:** `stack`
- **Default Params:** `{"feedId":"","inputId":""}`
- **Input Fields:**
  - `feedId` (Chat Feed, shape: `chip`, placeholder: `element`)
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `kit-ai-system-preset` — Set system instruction preset

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Store selected assistant system instruction key in state.
- **Shape:** `stack`
- **Default Params:** `{"preset":"concise_support"}`
- **Input Fields:**
  - `preset` (Preset Key, shape: `rect`, placeholder: `concise_support`)

#### `kit-ai-token-estimate` — Estimate prompt word/token budget

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Compute rough token count cleanly (~4 chars per token) into badge.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `kit-ai-safety-trim` — Clamp prompt length cleanly

- **Category:** `AI & LLM`
- **Color:** `auto`
- **Description:** Truncate state.inputValue cleanly to maxChars before outbound AI calls.
- **Shape:** `stack`
- **Default Params:** `{"maxChars":"2000","varName":"inputValue"}`
- **Input Fields:**
  - `maxChars` (Max Chars, shape: `pill`, placeholder: `2000`)
  - `varName` (Var, shape: `rect`, placeholder: `inputValue`)

#### `kit-search-highlight-count` — Update live matching results counter

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Count visible filtered children inside listId cleanly.
- **Shape:** `stack`
- **Default Params:** `{"listId":"","outputId":""}`
- **Input Fields:**
  - `listId` (Results List, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `kit-search-recent-save` — Save recent search term locally

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Store up to 8 recent search terms cleanly in localStorage.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_recent_searches","queryVar":"inputValue"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_recent_searches`)
  - `queryVar` (Query Var, shape: `rect`, placeholder: `inputValue`)

#### `kit-search-recent-clear` — Clear recent search history

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Wipe saved recent search terms cleanly.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_recent_searches"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_recent_searches`)

#### `kit-chat-typing-indicator` — Toggle temporary typing indicator

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Reveal typing indicator briefly and hide cleanly after timeout.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","ms":"1500"}`
- **Input Fields:**
  - `targetId` (Indicator, shape: `chip`, placeholder: `element`)
  - `ms` (Duration ms, shape: `pill`, placeholder: `1500`)

#### `kit-chat-mark-read` — Mark chat conversation as read

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Reset unread state and hide notification dot cleanly.
- **Shape:** `stack`
- **Default Params:** `{"badgeId":""}`
- **Input Fields:**
  - `badgeId` (Unread Badge, shape: `chip`, placeholder: `element`)

#### `kit-mail-draft-compose` — Open safe prefilled mailto draft

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Launch system mail client cleanly without injecting unsafe HTML.
- **Shape:** `stack`
- **Default Params:** `{"to":"hello@example.com","subject":"Website inquiry"}`
- **Input Fields:**
  - `to` (To, shape: `rect`, placeholder: `hello@example.com`)
  - `subject` (Subject, shape: `rect`, placeholder: `Website inquiry`)

#### `kit-store-hours-status` — Display Open / Closed store status

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Compare local browser hour against openHour..closeHour safely.
- **Shape:** `stack`
- **Default Params:** `{"openHour":"9","closeHour":"20","outputId":""}`
- **Input Fields:**
  - `openHour` (Open (0-23), shape: `pill`, placeholder: `9`)
  - `closeHour` (Close (0-23), shape: `pill`, placeholder: `20`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `kit-book-font-size-step` — Adjust reader font size (px)

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Increase or decrease reader body text size safely (14px - 24px).
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","step":"2"}`
- **Input Fields:**
  - `targetId` (Article Body, shape: `chip`, placeholder: `element`)
  - `step` (Delta px, shape: `pill`, placeholder: `2`)

#### `kit-book-progress-pct` — Compute chapter reading progress %

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Read scroll ratio cleanly into reader progress bar width.
- **Shape:** `stack`
- **Default Params:** `{"barId":""}`
- **Input Fields:**
  - `barId` (Progress Bar, shape: `chip`, placeholder: `element`)

#### `kit-video-seek-seconds` — Jump video +/- N seconds

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Seek video or audio playback safely within 0..duration bounds.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaSec":"10"}`
- **Input Fields:**
  - `targetId` (Media, shape: `chip`, placeholder: `element`)
  - `deltaSec` (Seconds, shape: `pill`, placeholder: `10`)

#### `kit-video-playback-rate` — Set media playback speed (1.5x)

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Adjust playbackRate safely between 0.5x and 2.5x.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","rate":"1.5"}`
- **Input Fields:**
  - `targetId` (Media, shape: `chip`, placeholder: `element`)
  - `rate` (Speed, shape: `pill`, placeholder: `1.5`)

#### `kit-audio-mute-toggle` — Toggle media mute & label

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Flip muted flag cleanly on audio/video element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","labelId":""}`
- **Input Fields:**
  - `targetId` (Media, shape: `chip`, placeholder: `element`)
  - `labelId` (Button, shape: `chip`, placeholder: `element`)

#### `kit-builder-grid-snap` — Toggle builder grid columns cleanly

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Switch user-facing builder canvas between 1-col, 2-col, or 3-col grid.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","cols":"2"}`
- **Input Fields:**
  - `targetId` (Grid Canvas, shape: `chip`, placeholder: `element`)
  - `cols` (Columns, shape: `pill`, placeholder: `2`)

#### `kit-domain-tld-suggest` — Generate clean TLD domain variants

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Append .com/.io/.dev/.org variations cleanly into target list container.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Results, shape: `chip`, placeholder: `element`)

#### `kit-notification-badge-clear` — Dismiss notification list cleanly

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Clear unread counter and collapse notification drawer safely.
- **Shape:** `stack`
- **Default Params:** `{"listId":"","badgeId":""}`
- **Input Fields:**
  - `listId` (Feed, shape: `chip`, placeholder: `element`)
  - `badgeId` (Badge, shape: `chip`, placeholder: `element`)

#### `crm-lead-score` — Compute lead score

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Score incoming inquiry using company size and budget fields cleanly.
- **Shape:** `stack`
- **Default Params:** `{"budgetVar":"budget","sizeVar":"teamSize","varName":"leadScore","outputId":""}`
- **Input Fields:**
  - `budgetVar` (Budget Var, shape: `rect`, placeholder: `budget`)
  - `sizeVar` (Size Var, shape: `rect`, placeholder: `teamSize`)
  - `varName` (Var, shape: `rect`, placeholder: `leadScore`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-ticket-priority` — Classify ticket priority

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Assign P1/P2/P3 severity based on keyword or tier threshold.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"ticketPriority"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `ticketPriority`)

#### `crm-sla-timer` — Render SLA countdown badge

- **Category:** `View`
- **Color:** `auto`
- **Description:** Calculate minutes remaining against target SLA deadline safely.
- **Shape:** `stack`
- **Default Params:** `{"minutes":"60","outputId":""}`
- **Input Fields:**
  - `minutes` (SLA Mins, shape: `pill`, placeholder: `60`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-pipeline-stage` — Update deal pipeline stage

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Move active CRM deal record to a named funnel stage.
- **Shape:** `stack`
- **Default Params:** `{"stage":"Qualified","varName":"dealStage","outputId":""}`
- **Input Fields:**
  - `stage` (Stage, shape: `rect`, placeholder: `Qualified`)
  - `varName` (Var, shape: `rect`, placeholder: `dealStage`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-contact-dedupe` — Deduplicate CRM contacts list

- **Category:** `List`
- **Color:** `auto`
- **Description:** Filter duplicate contact rows cleanly by normalized email field.
- **Shape:** `stack`
- **Default Params:** `{"listName":"contacts"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `contacts`)

#### `crm-weighted-forecast` — Compute weighted deal value

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Multiply deal amount by probability percentage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"amountVar":"dealAmount","prob":"60","varName":"weightedValue","outputId":""}`
- **Input Fields:**
  - `amountVar` (Amount Var, shape: `rect`, placeholder: `dealAmount`)
  - `prob` (Prob %, shape: `pill`, placeholder: `60`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-pin-note` — Save pinned account note

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Persist an internal customer note into browser storage.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","storageKey":"kl_crm_note","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_crm_note`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-escalate-ticket` — Escalate support ticket POST

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send ticket escalation payload with fallback notice.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/tickets/escalate","ticketIdVar":"ticketId","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/tickets/escalate`)
  - `ticketIdVar` (Ticket Var, shape: `rect`, placeholder: `ticketId`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-csat-submit` — Submit CSAT rating response

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Record 1-5 satisfaction feedback locally and POST to backend.
- **Shape:** `stack`
- **Default Params:** `{"rating":"5","endpoint":"/api/csat","outputId":""}`
- **Input Fields:**
  - `rating` (Score, shape: `pill`, placeholder: `5`)
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/csat`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-assign-owner` — Assign ticket owner round-robin

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Select next owner from team list cleanly.
- **Shape:** `stack`
- **Default Params:** `{"ownersCsv":"Alex,Jordan,Sam","varName":"assignedOwner","outputId":""}`
- **Input Fields:**
  - `ownersCsv` (Owners, shape: `wide`, placeholder: `Alex,Jordan,Sam`)
  - `varName` (Var, shape: `rect`, placeholder: `assignedOwner`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-tag-contact` — Append tag to active contact

- **Category:** `List`
- **Color:** `auto`
- **Description:** Add a unique label tag to lists.contactTags.
- **Shape:** `stack`
- **Default Params:** `{"tag":"enterprise","listName":"contactTags"}`
- **Input Fields:**
  - `tag` (Tag, shape: `rect`, placeholder: `enterprise`)
  - `listName` (List, shape: `rect`, placeholder: `contactTags`)

#### `crm-merge-fields` — Interpolate CRM merge tokens

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Replace {{name}} and {{company}} placeholders with state values cleanly.
- **Shape:** `stack`
- **Default Params:** `{"template":"Hello {{name}}, review ready for {{company}}.","outputId":""}`
- **Input Fields:**
  - `template` (Template, shape: `wide`, placeholder: `Hello {{name}}`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-deal-probability` — Map stage to win probability

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Convert deal stage name into default win percentage.
- **Shape:** `stack`
- **Default Params:** `{"stageVar":"dealStage","varName":"winProb","outputId":""}`
- **Input Fields:**
  - `stageVar` (Stage Var, shape: `rect`, placeholder: `dealStage`)
  - `varName` (Var, shape: `rect`, placeholder: `winProb`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-churn-flag` — Flag low engagement churn risk

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Set state.churnRisk boolean when inactive days exceed threshold.
- **Shape:** `stack`
- **Default Params:** `{"daysVar":"inactiveDays","threshold":"30","outputId":""}`
- **Input Fields:**
  - `daysVar` (Days Var, shape: `rect`, placeholder: `inactiveDays`)
  - `threshold` (Max Days, shape: `pill`, placeholder: `30`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-renewal-reminder` — Compute contract days to renewal

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display days remaining before ISO renewal date.
- **Shape:** `stack`
- **Default Params:** `{"isoDate":"2027-01-15","outputId":""}`
- **Input Fields:**
  - `isoDate` (Renewal Date, shape: `rect`, placeholder: `2027-01-15`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-activity-log` — Append CRM timeline event

- **Category:** `List`
- **Color:** `auto`
- **Description:** Record timestamped activity entry into lists.crmTimeline.
- **Shape:** `stack`
- **Default Params:** `{"summary":"Status updated","targetId":""}`
- **Input Fields:**
  - `summary` (Event Note, shape: `wide`, placeholder: `Status updated`)
  - `targetId` (Feed, shape: `chip`, placeholder: `element`)

#### `crm-filter-pipeline` — Filter board cards by stage

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show/hide [data-stage] items matching filter text cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"All"}`
- **Input Fields:**
  - `targetId` (Board, shape: `chip`, placeholder: `element`)
  - `stage` (Stage, shape: `rect`, placeholder: `All`)

#### `crm-export-leads` — Download CRM leads JSON

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Export lists.leads cleanly as a downloadable JSON file.
- **Shape:** `stack`
- **Default Params:** `{"listName":"leads","filename":"leads.json"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `leads`)
  - `filename` (Filename, shape: `rect`, placeholder: `leads.json`)

#### `crm-queue-depth` — Display support queue depth

- **Category:** `View`
- **Color:** `auto`
- **Description:** Count visible queue rows and show count in target element.
- **Shape:** `stack`
- **Default Params:** `{"listId":"","outputId":""}`
- **Input Fields:**
  - `listId` (Queue List, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `crm-sla-badge` — Highlight overdue SLA item

- **Category:** `View`
- **Color:** `auto`
- **Description:** Set data-overdue="true" attribute when elapsed minutes exceed SLA.
- **Shape:** `stack`
- **Default Params:** `{"elapsedVar":"elapsedMins","sla":"60","targetId":""}`
- **Input Fields:**
  - `elapsedVar` (Elapsed Var, shape: `rect`, placeholder: `elapsedMins`)
  - `sla` (SLA, shape: `pill`, placeholder: `60`)
  - `targetId` (Badge, shape: `chip`, placeholder: `element`)

#### `cal-slot-filter` — Filter booking slots by period

- **Category:** `View`
- **Color:** `auto`
- **Description:** Filter time slot buttons matching morning/afternoon period.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","period":"all"}`
- **Input Fields:**
  - `targetId` (Slots Container, shape: `chip`, placeholder: `element`)
  - `period` (Period, shape: `rect`, placeholder: `am \| pm \| all`)

#### `cal-timezone-convert` — Format time in visitor timezone

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Format an ISO timestamp into a target Intl timezone string cleanly.
- **Shape:** `stack`
- **Default Params:** `{"iso":"2026-12-10T15:00:00Z","tz":"UTC","outputId":""}`
- **Input Fields:**
  - `iso` (ISO Time, shape: `rect`, placeholder: `2026-12-10T15:00:00Z`)
  - `tz` (TimeZone, shape: `rect`, placeholder: `America/New_York`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-end-time-calc` — Add duration minutes to time

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute meeting end timestamp from start ISO + duration.
- **Shape:** `stack`
- **Default Params:** `{"mins":"45","outputId":""}`
- **Input Fields:**
  - `mins` (Minutes, shape: `pill`, placeholder: `45`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-conflict-guard` — Check slot overlap conflict

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Check lists.bookedSlots before confirming a selected slot.
- **Shape:** `stack`
- **Default Params:** `{"slotVar":"selectedSlot","varName":"slotAvailable","outputId":""}`
- **Input Fields:**
  - `slotVar` (Slot Var, shape: `rect`, placeholder: `selectedSlot`)
  - `varName` (Var, shape: `rect`, placeholder: `slotAvailable`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-booking-token` — Generate booking confirmation ID

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Create a collision-safe short reservation reference code.
- **Shape:** `stack`
- **Default Params:** `{"prefix":"BK","varName":"bookingCode","outputId":""}`
- **Input Fields:**
  - `prefix` (Prefix, shape: `pill`, placeholder: `BK`)
  - `varName` (Var, shape: `rect`, placeholder: `bookingCode`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-recurring-preview` — Preview next 4 weekly occurrences

- **Category:** `View`
- **Color:** `auto`
- **Description:** Populate upcoming weekly meeting dates into target element.
- **Shape:** `stack`
- **Default Params:** `{"count":"4","outputId":""}`
- **Input Fields:**
  - `count` (Count, shape: `pill`, placeholder: `4`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-cancel-cutoff` — Enforce 24h cancellation window

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Check whether remaining hours allow self-service cancellation.
- **Shape:** `stack`
- **Default Params:** `{"hoursRequired":"24","varName":"canCancel","outputId":""}`
- **Input Fields:**
  - `hoursRequired` (Hours, shape: `pill`, placeholder: `24`)
  - `varName` (Var, shape: `rect`, placeholder: `canCancel`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-capacity-badge` — Update event seats left badge

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display remaining capacity and waitlist hint cleanly.
- **Shape:** `stack`
- **Default Params:** `{"total":"20","bookedVar":"bookedCount","outputId":""}`
- **Input Fields:**
  - `total` (Capacity, shape: `pill`, placeholder: `20`)
  - `bookedVar` (Booked Var, shape: `rect`, placeholder: `bookedCount`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-waitlist-join` — Submit event waitlist email

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Save attendee email to local waitlist queue and POST cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/waitlist","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/waitlist`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-download-ics` — Download .ics calendar invite

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Generate an RFC 5545 .ics calendar file download locally.
- **Shape:** `stack`
- **Default Params:** `{"title":"Consultation","durationMins":"30"}`
- **Input Fields:**
  - `title` (Event Title, shape: `rect`, placeholder: `Consultation`)
  - `durationMins` (Mins, shape: `pill`, placeholder: `30`)

#### `cal-business-hours` — Check Mon-Fri business hours

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Evaluate local weekday and hour range into state.inHours.
- **Shape:** `stack`
- **Default Params:** `{"startHr":"9","endHr":"17","outputId":""}`
- **Input Fields:**
  - `startHr` (Start, shape: `pill`, placeholder: `9`)
  - `endHr` (End, shape: `pill`, placeholder: `17`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-buffer-minutes` — Add prep buffer to duration

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Sum session length plus pre/post buffer minutes safely.
- **Shape:** `stack`
- **Default Params:** `{"duration":"30","buffer":"10","varName":"blockedMinutes"}`
- **Input Fields:**
  - `duration` (Mins, shape: `pill`, placeholder: `30`)
  - `buffer` (Buffer, shape: `pill`, placeholder: `10`)
  - `varName` (Var, shape: `rect`, placeholder: `blockedMinutes`)

#### `cal-blackout-date` — Reject holiday blackout date

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Compare picked date input against comma-separated blackout dates.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","holidaysCsv":"2026-12-25,2027-01-01","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `holidaysCsv` (Blackout CSV, shape: `wide`, placeholder: `2026-12-25,2027-01-01`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-duration-format` — Format minutes as Xh Ym

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Convert raw minute count to readable duration string.
- **Shape:** `stack`
- **Default Params:** `{"minsVar":"durationMins","outputId":""}`
- **Input Fields:**
  - `minsVar` (Mins Var, shape: `rect`, placeholder: `durationMins`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-attendee-limit` — Clamp attendee count to max

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Clamp integer guest count between 1 and maxGuests.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","maxGuests":"10","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `maxGuests` (Max, shape: `pill`, placeholder: `10`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-reschedule-link` — Build safe reschedule URL

- **Category:** `View`
- **Color:** `auto`
- **Description:** Construct query-encoded booking reschedule link into element.
- **Shape:** `stack`
- **Default Params:** `{"path":"/reschedule.html","codeVar":"bookingCode","outputId":""}`
- **Input Fields:**
  - `path` (Path, shape: `rect`, placeholder: `/reschedule.html`)
  - `codeVar` (Code Var, shape: `rect`, placeholder: `bookingCode`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-reminder-offset` — Store reminder lead preference

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Save selected reminder offset minutes cleanly in localStorage.
- **Shape:** `stack`
- **Default Params:** `{"mins":"15","storageKey":"kl_reminder_mins"}`
- **Input Fields:**
  - `mins` (Lead Mins, shape: `pill`, placeholder: `15`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_reminder_mins`)

#### `cal-week-align` — Get Monday date of current week

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Store ISO date string of Monday in current week.
- **Shape:** `stack`
- **Default Params:** `{"varName":"weekStartIso","outputId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `weekStartIso`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-day-label` — Format weekday name from date

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Convert date input value into localized weekday name.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cal-slot-lock` — Hold selected slot for 5 minutes

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store temporary hold expiry timestamp cleanly in sessionStorage.
- **Shape:** `stack`
- **Default Params:** `{"slotVar":"selectedSlot","holdMins":"5","outputId":""}`
- **Input Fields:**
  - `slotVar` (Slot Var, shape: `rect`, placeholder: `selectedSlot`)
  - `holdMins` (Hold Mins, shape: `pill`, placeholder: `5`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-seat-proration` — Estimate mid-cycle seat cost

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Compute prorated charge for added seats across remaining cycle days.
- **Shape:** `stack`
- **Default Params:** `{"seats":"2","unitPrice":"19","daysLeft":"15","outputId":""}`
- **Input Fields:**
  - `seats` (Seats, shape: `pill`, placeholder: `2`)
  - `unitPrice` (Seat $, shape: `pill`, placeholder: `19`)
  - `daysLeft` (Days Left, shape: `pill`, placeholder: `15`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-usage-overage` — Calculate metered overage fee

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply usage units exceeding plan quota by unit overage rate.
- **Shape:** `stack`
- **Default Params:** `{"usedVar":"usageCount","included":"1000","rate":"0.01","outputId":""}`
- **Input Fields:**
  - `usedVar` (Used Var, shape: `rect`, placeholder: `usageCount`)
  - `included` (Included, shape: `pill`, placeholder: `1000`)
  - `rate` (Rate, shape: `pill`, placeholder: `0.01`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-cycle-toggle` — Switch monthly / annual pricing

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Update state.billingAnnual and display discounted monthly price.
- **Shape:** `stack`
- **Default Params:** `{"baseMonthly":"49","discountPct":"20","outputId":""}`
- **Input Fields:**
  - `baseMonthly` (Monthly $, shape: `pill`, placeholder: `49`)
  - `discountPct` (Annual %, shape: `pill`, placeholder: `20`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-quota-guard` — Guard action against plan quota

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Block action and display upgrade banner when count meets max.
- **Shape:** `stack`
- **Default Params:** `{"usedVar":"usageCount","maxQuota":"100","outputId":""}`
- **Input Fields:**
  - `usedVar` (Used Var, shape: `rect`, placeholder: `usageCount`)
  - `maxQuota` (Max, shape: `pill`, placeholder: `100`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-metered-counter` — Update usage meter width & pct

- **Category:** `View`
- **Color:** `auto`
- **Description:** Set progress bar element width safely from current/max values.
- **Shape:** `stack`
- **Default Params:** `{"usedVar":"usageCount","maxQuota":"100","targetId":""}`
- **Input Fields:**
  - `usedVar` (Used Var, shape: `rect`, placeholder: `usageCount`)
  - `maxQuota` (Max, shape: `pill`, placeholder: `100`)
  - `targetId` (Bar, shape: `chip`, placeholder: `element`)

#### `bill-vat-check` — Validate EU VAT prefix format

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Check alphanumeric country-prefixed VAT tax ID format cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":"","varName":"vatValid"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `vatValid`)

#### `bill-invoice-sum` — Sum invoice line items cleanly

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Total numeric items in lists.invoiceLines and format USD.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-trial-countdown` — Render trial days left label

- **Category:** `View`
- **Color:** `auto`
- **Description:** Compute whole days remaining in trial cleanly into element.
- **Shape:** `stack`
- **Default Params:** `{"daysTotal":"14","outputId":""}`
- **Input Fields:**
  - `daysTotal` (Days, shape: `pill`, placeholder: `14`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-plan-gate` — Show element for paid plan tier

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Reveal target element only when state.plan matches required tier.
- **Shape:** `stack`
- **Default Params:** `{"requiredTier":"team","targetId":""}`
- **Input Fields:**
  - `requiredTier` (Tier, shape: `rect`, placeholder: `team`)
  - `targetId` (Feature, shape: `chip`, placeholder: `element`)

#### `bill-dunning-banner` — Display payment past-due banner

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle visibility of billing alert bar when state.pastDue is true.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Banner, shape: `chip`, placeholder: `element`)

#### `bill-credit-apply` — Subtract account credit from due

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Apply positive account credit safely without negative balance.
- **Shape:** `stack`
- **Default Params:** `{"dueVar":"cartSubtotal","credit":"15","outputId":""}`
- **Input Fields:**
  - `dueVar` (Due Var, shape: `rect`, placeholder: `cartSubtotal`)
  - `credit` (Credit $, shape: `pill`, placeholder: `15`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-currency-tier` — Scale SaaS tier price by currency

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Format plan amount cleanly in USD, EUR, or GBP.
- **Shape:** `stack`
- **Default Params:** `{"usdAmount":"49","currency":"USD","outputId":""}`
- **Input Fields:**
  - `usdAmount` (USD, shape: `pill`, placeholder: `49`)
  - `currency` (Currency, shape: `pill`, placeholder: `USD`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-tier-badge` — Update active workspace plan pill

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write current plan name into header badge cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-seat-bounds` — Clamp workspace seat stepper

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Keep seat count inside minSeats..maxSeats cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","minSeats":"1","maxSeats":"500","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `minSeats` (Min, shape: `pill`, placeholder: `1`)
  - `maxSeats` (Max, shape: `pill`, placeholder: `500`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-renewal-date` — Compute next monthly billing date

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display formatted date 30 days from today.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-portal-link` — Request customer billing portal URL

- **Category:** `Network`
- **Color:** `auto`
- **Description:** POST to billing portal route and redirect cleanly when URL returned.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/billing/portal","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/billing/portal`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-receipt-print` — Print / save PDF invoice

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Open browser print dialog for clean invoice receipt printing.
- **Shape:** `stack`
- **Default Params:** `{}`
- **Input Fields:** None

#### `bill-overage-alert` — Highlight >=80% quota warning

- **Category:** `View`
- **Color:** `auto`
- **Description:** Add warning border/data attribute when usage crosses threshold%.
- **Shape:** `stack`
- **Default Params:** `{"usedVar":"usageCount","maxQuota":"100","targetId":""}`
- **Input Fields:**
  - `usedVar` (Used Var, shape: `rect`, placeholder: `usageCount`)
  - `maxQuota` (Max, shape: `pill`, placeholder: `100`)
  - `targetId` (Meter Box, shape: `chip`, placeholder: `element`)

#### `bill-promo-check` — Verify annual billing promo code

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Require minimum term or annual cycle before applying code.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `bill-mrr-estimate` — Calculate seats x price MRR total

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute total recurring price from seat count and unit rate.
- **Shape:** `stack`
- **Default Params:** `{"seatsVar":"seats","rate":"19","outputId":""}`
- **Input Fields:**
  - `seatsVar` (Seats Var, shape: `rect`, placeholder: `seats`)
  - `rate` (Rate $, shape: `pill`, placeholder: `19`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-reading-time` — Calculate article reading time

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Estimate 220 WPM reading duration from article element text.
- **Shape:** `stack`
- **Default Params:** `{"sourceId":"","outputId":""}`
- **Input Fields:**
  - `sourceId` (Article, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-heading-toc` — Build safe Table of Contents

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scan h2/h3 headings inside container and render safe text links.
- **Shape:** `stack`
- **Default Params:** `{"sourceId":"","targetId":""}`
- **Input Fields:**
  - `sourceId` (Article, shape: `chip`, placeholder: `element`)
  - `targetId` (TOC List, shape: `chip`, placeholder: `element`)

#### `cms-tag-filter` — Filter CMS cards by category tag

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle visibility of children matching data-tag attribute.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","tag":"all"}`
- **Input Fields:**
  - `targetId` (Collection, shape: `chip`, placeholder: `element`)
  - `tag` (Tag, shape: `rect`, placeholder: `all`)

#### `cms-status-badge` — Display Draft / Published status

- **Category:** `View`
- **Color:** `auto`
- **Description:** Update editorial workflow pill safely via textContent.
- **Shape:** `stack`
- **Default Params:** `{"status":"Published","outputId":""}`
- **Input Fields:**
  - `status` (Status, shape: `rect`, placeholder: `Published`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-i18n-swap` — Switch localized UI text bundle

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply language preference and update [data-i18n-en/es/fr] nodes.
- **Shape:** `stack`
- **Default Params:** `{"lang":"en","storageKey":"kl_lang"}`
- **Input Fields:**
  - `lang` (Lang, shape: `pill`, placeholder: `en`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_lang`)

#### `cms-rtl-toggle` — Switch LTR / RTL document direction

- **Category:** `View`
- **Color:** `auto`
- **Description:** Update document.documentElement.dir cleanly between ltr and rtl.
- **Shape:** `stack`
- **Default Params:** `{"dir":"auto"}`
- **Input Fields:**
  - `dir` (Dir, shape: `pill`, placeholder: `ltr \| rtl \| auto`)

#### `cms-canonical-sync` — Update canonical link href

- **Category:** `View`
- **Color:** `auto`
- **Description:** Keep rel="canonical" link synchronized with active route.
- **Shape:** `stack`
- **Default Params:** `{"path":""}`
- **Input Fields:**
  - `path` (Path, shape: `rect`, placeholder: `/article.html`)

#### `cms-og-preview` — Update meta description dynamically

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write safe text into meta[name="description"] for client state.
- **Shape:** `stack`
- **Default Params:** `{"summary":"Product overview"}`
- **Input Fields:**
  - `summary` (Summary, shape: `wide`, placeholder: `Product overview`)

#### `cms-prose-render` — Render plain multi-paragraph prose

- **Category:** `View`
- **Color:** `auto`
- **Description:** Split double-newline prose into safe <p> textContent blocks.
- **Shape:** `stack`
- **Default Params:** `{"varName":"articleBody","targetId":""}`
- **Input Fields:**
  - `varName` (Body Var, shape: `rect`, placeholder: `articleBody`)
  - `targetId` (Prose Box, shape: `chip`, placeholder: `element`)

#### `cms-pagination-slice` — Paginate collection items slice

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show page N slice of collection children cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","pageSize":"6","pageVar":"cmsPage"}`
- **Input Fields:**
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)
  - `pageSize` (Size, shape: `pill`, placeholder: `6`)
  - `pageVar` (Page Var, shape: `rect`, placeholder: `cmsPage`)

#### `cms-sort-date` — Sort CMS cards newest-first

- **Category:** `View`
- **Color:** `auto`
- **Description:** Reorder collection child nodes by data-date attribute descending.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)

#### `cms-search-highlight` — Filter & mark search matches safely

- **Category:** `View`
- **Color:** `auto`
- **Description:** Filter cards matching search input text without HTML injection.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","targetId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)

#### `cms-author-filter` — Filter posts by author attribute

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle collection children matching data-author value.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","author":""}`
- **Input Fields:**
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)
  - `author` (Author, shape: `rect`)

#### `cms-related-posts` — Show top N related collection rows

- **Category:** `View`
- **Color:** `auto`
- **Description:** Cap visible secondary collection items to clean limit.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","limit":"3"}`
- **Input Fields:**
  - `targetId` (Related Grid, shape: `chip`, placeholder: `element`)
  - `limit` (Limit, shape: `pill`, placeholder: `3`)

#### `cms-featured-toggle` — Filter featured-only collection

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display only children marked data-featured="true".
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)

#### `cms-archive-group` — Count entries inside collection grid

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display total collection count safely inside badge element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","outputId":""}`
- **Input Fields:**
  - `targetId` (Grid, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-excerpt-trim` — Truncate long text cleanly to excerpt

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Trim long paragraph text to maxChars with clean ellipsis.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","maxChars":"140"}`
- **Input Fields:**
  - `targetId` (Paragraph, shape: `chip`, placeholder: `element`)
  - `maxChars` (Max Chars, shape: `pill`, placeholder: `140`)

#### `cms-slug-generate` — Generate clean URL slug from title

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Normalize heading text into lowercase hyphenated URL slug.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-word-counter` — Live word count from input or prose

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write live word tally from text input into counter element.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `cms-collection-bind` — Load static CMS collection JSON

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Fetch data/<slug>.json with window.__KAALON_CMS__ offline fallback.
- **Shape:** `stack`
- **Default Params:** `{"slug":"posts","targetId":""}`
- **Input Fields:**
  - `slug` (Collection Slug, shape: `rect`, placeholder: `posts`)
  - `targetId` (Container, shape: `chip`, placeholder: `element`)

#### `ana-capture-utm` — Capture UTM query parameters

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Read utm_source, utm_medium, and utm_campaign into state & sessionStorage.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_utm"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_utm`)

#### `ana-funnel-step` — Record funnel milestone locally

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Append timestamped funnel stage event to lists.funnelEvents.
- **Shape:** `stack`
- **Default Params:** `{"stepName":"pricing_viewed"}`
- **Input Fields:**
  - `stepName` (Step, shape: `rect`, placeholder: `pricing_viewed`)

#### `ana-scroll-milestone` — Track 25/50/75/100% scroll depth

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Record highest scroll percentage quartile reached cleanly.
- **Shape:** `stack`
- **Default Params:** `{"varName":"maxScrollPct"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `maxScrollPct`)

#### `ana-cta-attribution` — Save clicked CTA attribution tag

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store most recent CTA name cleanly in state.lastCta.
- **Shape:** `stack`
- **Default Params:** `{"ctaName":"hero_primary"}`
- **Input Fields:**
  - `ctaName` (CTA Name, shape: `rect`, placeholder: `hero_primary`)

#### `ana-session-timer` — Display active session seconds

- **Category:** `View`
- **Color:** `auto`
- **Description:** Compute seconds elapsed since page load cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-form-dropoff` — Log last focused form field

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Record active input name to identify multi-step dropoff points.
- **Shape:** `stack`
- **Default Params:** `{"fieldName":"email"}`
- **Input Fields:**
  - `fieldName` (Field Name, shape: `rect`, placeholder: `email`)

#### `ana-nav-timing` — Read DOM load timing (ms)

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Read Navigation Timing API load duration safely without network calls.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-error-counter` — Increment client error counter

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Maintain safe local error tally inside state.errorCount.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-ab-exposure` — Log experiment exposure once

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Ensure A/B test exposure event records once per session.
- **Shape:** `stack`
- **Default Params:** `{"expId":"hero_copy_v2"}`
- **Input Fields:**
  - `expId` (Experiment, shape: `rect`, placeholder: `hero_copy_v2`)

#### `ana-consent-beacon` — Send consent-gated analytics beacon

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send analytics beacon only if kl_consent === "granted".
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/events","eventName":"cta_click"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/events`)
  - `eventName` (Event, shape: `rect`, placeholder: `cta_click`)

#### `ana-outbound-link` — Record outbound link destination

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Log destination domain hostname safely in state.lastOutbound.
- **Shape:** `stack`
- **Default Params:** `{"url":"https://example.com"}`
- **Input Fields:**
  - `url` (URL, shape: `wide`, placeholder: `https://example.com`)

#### `ana-video-milestone` — Compute video completion percent

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Store currentTime / duration percentage of target media element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","outputId":""}`
- **Input Fields:**
  - `targetId` (Video, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-search-query` — Record site search query history

- **Category:** `List`
- **Color:** `auto`
- **Description:** Append non-empty query string cleanly into lists.searchLogs.
- **Shape:** `stack`
- **Default Params:** `{"inputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `ana-rage-guard` — Prevent duplicate rapid clicks

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Ignore clicks faster than windowMs cooldown cleanly.
- **Shape:** `stack`
- **Default Params:** `{"windowMs":"800","targetId":""}`
- **Input Fields:**
  - `windowMs` (Ms, shape: `pill`, placeholder: `800`)
  - `targetId` (Button, shape: `chip`, placeholder: `element`)

#### `ana-viewport-bucket` — Classify mobile / tablet / desktop

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Write current breakpoint bucket cleanly into state.viewportBucket.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-referrer-classify` — Classify document.referrer source

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Categorize Direct, Same-Site, or External referral cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-conversion-val` — Record conversion value in state

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Store formatted conversion amount for analytics checkout step.
- **Shape:** `stack`
- **Default Params:** `{"amountVar":"cartSubtotal","currency":"USD"}`
- **Input Fields:**
  - `amountVar` (Amount Var, shape: `rect`, placeholder: `cartSubtotal`)
  - `currency` (Currency, shape: `pill`, placeholder: `USD`)

#### `ana-clear-attrib` — Reset stored UTM attribution

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Clear UTM and referral tracking keys cleanly on opt-out.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_utm"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_utm`)

#### `ana-pageview-count` — Increment session pageview counter

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Track pages visited in sessionStorage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ana-vitals-hint` — Report first-paint timing metric

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Read browser paint performance entries cleanly if supported.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-online-status` — Show Online / Offline banner status

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Reflect navigator.onLine status safely into element.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-install-bind` — Trigger captured PWA install prompt

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Show native install prompt if captured, else show status hint.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-wakelock-toggle` — Request screen wake lock safely

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Keep device screen awake during reader or presentation views.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-web-share` — Web Share API with clipboard fallback

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Share URL natively or copy cleanly when Web Share is absent.
- **Shape:** `stack`
- **Default Params:** `{"title":"Shared Page","outputId":""}`
- **Input Fields:**
  - `title` (Title, shape: `rect`, placeholder: `Shared Page`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-file-drop-guard` — Validate dropped / selected file type

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Verify file input extension & max byte size cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","maxMb":"5","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `maxMb` (Max MB, shape: `pill`, placeholder: `5`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-image-dimensions` — Display natural image pixel dimensions

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Read naturalWidth x naturalHeight of an image element.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","outputId":""}`
- **Input Fields:**
  - `targetId` (Image, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-export-table-csv` — Export HTML <table> rows to CSV

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Serialize table cells cleanly and trigger local CSV download.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","filename":"export.csv"}`
- **Input Fields:**
  - `targetId` (Table, shape: `chip`, placeholder: `element`)
  - `filename` (Filename, shape: `rect`, placeholder: `export.csv`)

#### `pwa-print-trigger` — Trigger clean page print dialog

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Invoke window.print() cleanly from any button.
- **Shape:** `stack`
- **Default Params:** `{}`
- **Input Fields:** None

#### `pwa-network-hint` — Read effective network connection tier

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Read navigator.connection effectiveType safely with fallback.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-fullscreen-toggle` — Toggle fullscreen for element

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Enter or exit fullscreen cleanly on target stage.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Stage, shape: `chip`, placeholder: `element`)

#### `pwa-vibrate-pulse` — Trigger subtle haptic pulse

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Call navigator.vibrate safely if device supports haptics.
- **Shape:** `stack`
- **Default Params:** `{"ms":"25"}`
- **Input Fields:**
  - `ms` (Duration ms, shape: `pill`, placeholder: `25`)

#### `pwa-storage-quota` — Check browser storage estimate

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Read navigator.storage.estimate() safely and show MB used.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-orientation-hint` — Detect portrait vs landscape layout

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Store screen orientation string into state and output element.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `pwa-clipboard-read` — Paste text from clipboard safely

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Read clipboard text into input/element when user clicks Paste.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Input/Box, shape: `chip`, placeholder: `element`)

#### `pwa-reorder-save` — Persist container child order IDs

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Save data-kaalon-id order array cleanly into localStorage.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","storageKey":"kl_item_order"}`
- **Input Fields:**
  - `targetId` (List Container, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_item_order`)

#### `pwa-dark-listen` — Sync with OS color-scheme preference

- **Category:** `View`
- **Color:** `auto`
- **Description:** Detect prefers-color-scheme: dark cleanly on page load.
- **Shape:** `stack`
- **Default Params:** `{"varName":"osPrefersDark"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `osPrefersDark`)

#### `pwa-shortcut-bind` — Bind keyboard focus shortcut

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Focus search input cleanly when visitor presses "/" key.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Search Input, shape: `chip`, placeholder: `element`)

#### `pwa-idle-detect` — Record last user interaction time

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store timestamp of active user click or keypress in state.
- **Shape:** `stack`
- **Default Params:** `{"varName":"lastActiveAt"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `lastActiveAt`)

#### `pwa-tab-pause` — Pause media when tab becomes hidden

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Listen for visibilitychange and pause target audio/video cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Media, shape: `chip`, placeholder: `element`)

#### `pwa-badge-count` — Set installed app icon badge count

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Call navigator.setAppBadge cleanly when PWA supports badging.
- **Shape:** `stack`
- **Default Params:** `{"count":"1"}`
- **Input Fields:**
  - `count` (Count, shape: `pill`, placeholder: `1`)

#### `wf-rule-router` — Route state value to target branch

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Evaluate value equality and write matched route label.
- **Shape:** `stack`
- **Default Params:** `{"varName":"status","expected":"approved","routeOut":"next_step","outputId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `status`)
  - `expected` (Match, shape: `rect`, placeholder: `approved`)
  - `routeOut` (Result, shape: `rect`, placeholder: `next_step`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-approval-step` — Advance approval workflow state

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Move workflow status cleanly through Draft -> Review -> Approved.
- **Shape:** `stack`
- **Default Params:** `{"varName":"approvalState","outputId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `approvalState`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-batch-map` — Normalize items across state list

- **Category:** `List`
- **Color:** `auto`
- **Description:** Trim string rows in a named state list safely.
- **Shape:** `stack`
- **Default Params:** `{"listName":"batchItems"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `batchItems`)

#### `wf-rate-cooldown` — Client cooldown gate (per key)

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Track timestamp cooldown cleanly and skip if invoked too soon.
- **Shape:** `stack`
- **Default Params:** `{"key":"submit_cooldown","seconds":"10","outputId":""}`
- **Input Fields:**
  - `key` (Key, shape: `rect`, placeholder: `submit_cooldown`)
  - `seconds` (Seconds, shape: `pill`, placeholder: `10`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-idempotency-uuid` — Generate idempotency request key

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Generate crypto.randomUUID() with timestamp fallback safely.
- **Shape:** `stack`
- **Default Params:** `{"varName":"idempotencyKey"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `idempotencyKey`)

#### `wf-dlq-save` — Queue failed payload to dead-letter list

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Persist failed workflow payload locally for later replay.
- **Shape:** `stack`
- **Default Params:** `{"payloadVar":"payload","storageKey":"kl_dlq"}`
- **Input Fields:**
  - `payloadVar` (Payload Var, shape: `rect`, placeholder: `payload`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_dlq`)

#### `wf-schedule-check` — Check active campaign date window

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Set state.campaignActive true only between start and end ISO dates.
- **Shape:** `stack`
- **Default Params:** `{"startIso":"2026-01-01","endIso":"2027-12-31","outputId":""}`
- **Input Fields:**
  - `startIso` (Start, shape: `rect`, placeholder: `2026-01-01`)
  - `endIso` (End, shape: `rect`, placeholder: `2027-12-31`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-diff-summary` — Compare old vs new draft values

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Report changed field count cleanly between two state variables.
- **Shape:** `stack`
- **Default Params:** `{"aVar":"draftPrev","bVar":"draftNext","outputId":""}`
- **Input Fields:**
  - `aVar` (Prev Var, shape: `rect`, placeholder: `draftPrev`)
  - `bVar` (Next Var, shape: `rect`, placeholder: `draftNext`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-schema-check` — Verify required JSON keys exist

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Ensure payload contains comma-separated required keys.
- **Shape:** `stack`
- **Default Params:** `{"payloadVar":"payload","keysCsv":"email,name","outputId":""}`
- **Input Fields:**
  - `payloadVar` (Var, shape: `rect`, placeholder: `payload`)
  - `keysCsv` (Required Keys, shape: `wide`, placeholder: `email,name`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-retry-counter` — Increment bounded retry counter

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Track retry attempts safely up to maxAttempts limit.
- **Shape:** `stack`
- **Default Params:** `{"varName":"retries","maxAttempts":"3","outputId":""}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `retries`)
  - `maxAttempts` (Max, shape: `pill`, placeholder: `3`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-circuit-reset` — Reset API circuit breaker flag

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Clear open circuit breaker state after recovery.
- **Shape:** `stack`
- **Default Params:** `{"varName":"circuitOpen","outputId":""}`
- **Input Fields:**
  - `varName` (Flag Var, shape: `rect`, placeholder: `circuitOpen`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-step-progress` — Compute pipeline step completion %

- **Category:** `View`
- **Color:** `auto`
- **Description:** Calculate percent complete from step/total and update width.
- **Shape:** `stack`
- **Default Params:** `{"stepVar":"formStep","totalSteps":"5","targetId":""}`
- **Input Fields:**
  - `stepVar` (Step Var, shape: `rect`, placeholder: `formStep`)
  - `totalSteps` (Total, shape: `pill`, placeholder: `5`)
  - `targetId` (Progress Bar, shape: `chip`, placeholder: `element`)

#### `wf-webhook-header` — POST signed idempotency webhook

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send JSON POST with X-Idempotency-Key header cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/webhook","payloadVar":"payload","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/webhook`)
  - `payloadVar` (Payload Var, shape: `rect`, placeholder: `payload`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-payload-sanitize` — Strip angle brackets from input

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Sanitize plain text input cleanly before saving into state.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","varName":"cleanText"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `varName` (Var, shape: `rect`, placeholder: `cleanText`)

#### `wf-template-interp` — Format confirmation summary text

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Join current state values into clean status text.
- **Shape:** `stack`
- **Default Params:** `{"prefix":"Saved record","varName":"idempotencyKey","outputId":""}`
- **Input Fields:**
  - `prefix` (Prefix, shape: `rect`, placeholder: `Saved record`)
  - `varName` (Var, shape: `rect`, placeholder: `idempotencyKey`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-fallback-chain` — Fetch primary endpoint with backup

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Try primary URL and fall back automatically to secondary URL.
- **Shape:** `stack`
- **Default Params:** `{"primary":"/api/v1/feed","backup":"/data/fallback.json","outputId":""}`
- **Input Fields:**
  - `primary` (Primary, shape: `wide`, placeholder: `/api/v1/feed`)
  - `backup` (Backup, shape: `wide`, placeholder: `/data/fallback.json`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-debounce-submit` — Disable button briefly on click

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Lock submit trigger for ms milliseconds to stop double submits.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","ms":"1500"}`
- **Input Fields:**
  - `targetId` (Button, shape: `chip`, placeholder: `element`)
  - `ms` (Lock ms, shape: `pill`, placeholder: `1500`)

#### `wf-lock-submit` — Toggle form busy attribute

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Set aria-busy="true" and disable inputs during submission.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Form, shape: `chip`, placeholder: `element`)

#### `wf-queue-flush` — Replay saved local dead-letter queue

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Flush queued payloads cleanly when browser returns online.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/sync","storageKey":"kl_dlq","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/sync`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_dlq`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `wf-audit-append` — Append local audit trail item

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Record timestamped operator action cleanly into lists.auditLog.
- **Shape:** `stack`
- **Default Params:** `{"action":"settings_saved"}`
- **Input Fields:**
  - `action` (Action, shape: `rect`, placeholder: `settings_saved`)

#### `collab-broadcast-sync` — Broadcast state update across tabs

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Post message across same-origin browser tabs via BroadcastChannel.
- **Shape:** `stack`
- **Default Params:** `{"channel":"kaalon_sync","message":"refresh"}`
- **Input Fields:**
  - `channel` (Channel, shape: `rect`, placeholder: `kaalon_sync`)
  - `message` (Message, shape: `rect`, placeholder: `refresh`)

#### `collab-optimistic-roll` — Optimistic label update + rollback

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Update element text optimistically and revert cleanly if POST fails.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","nextText":"Saved","endpoint":"/api/save"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `nextText` (Next Text, shape: `rect`, placeholder: `Saved`)
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/save`)

#### `collab-unread-badge` — Update unread notification badge

- **Category:** `View`
- **Color:** `auto`
- **Description:** Increment or set badge count and toggle hidden attribute cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","delta":"1"}`
- **Input Fields:**
  - `targetId` (Badge, shape: `chip`, placeholder: `element`)
  - `delta` (Delta, shape: `pill`, placeholder: `1`)

#### `collab-notify-fallback` — Desktop notification with notice fallback

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show status notice without crashing if Notification API is denied.
- **Shape:** `stack`
- **Default Params:** `{"message":"Update received","outputId":""}`
- **Input Fields:**
  - `message` (Message, shape: `wide`, placeholder: `Update received`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `collab-presence-ping` — Send active workspace heartbeat

- **Category:** `Network`
- **Color:** `auto`
- **Description:** POST lightweight presence heartbeat silently with safe error catch.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/presence"}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/presence`)

#### `collab-comment-append` — Append plain comment row safely

- **Category:** `View`
- **Color:** `auto`
- **Description:** Create safe DOM comment paragraph inside feed container (no innerHTML).
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","targetId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `targetId` (Comment Feed, shape: `chip`, placeholder: `element`)

#### `collab-typing-clear` — Hide typing indicator safely

- **Category:** `View`
- **Color:** `auto`
- **Description:** Mark typing indicator element hidden when input clears.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Indicator, shape: `chip`, placeholder: `element`)

#### `collab-cursor-pill` — Display active editor role chip

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write active collaborator label cleanly into chip element.
- **Shape:** `stack`
- **Default Params:** `{"memberName":"Editor","outputId":""}`
- **Input Fields:**
  - `memberName` (Name, shape: `rect`, placeholder: `Editor`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `collab-version-check` — Detect revision mismatch warning

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Compare local version against server version cleanly.
- **Shape:** `stack`
- **Default Params:** `{"localVar":"localRev","remoteVar":"remoteRev","outputId":""}`
- **Input Fields:**
  - `localVar` (Local Var, shape: `rect`, placeholder: `localRev`)
  - `remoteVar` (Remote Var, shape: `rect`, placeholder: `remoteRev`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `collab-activity-prepend` — Prepend entry to activity stream

- **Category:** `View`
- **Color:** `auto`
- **Description:** Insert newest plain text activity line at top of container.
- **Shape:** `stack`
- **Default Params:** `{"message":"Member joined workspace","targetId":""}`
- **Input Fields:**
  - `message` (Entry, shape: `wide`, placeholder: `Member joined workspace`)
  - `targetId` (Stream, shape: `chip`, placeholder: `element`)

#### `collab-mention-parse` — Extract @mentions from draft text

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Parse clean @handle tokens from input into lists.mentions.
- **Shape:** `stack`
- **Default Params:** `{"inputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)

#### `collab-reaction-toggle` — Toggle upvote / reaction counter

- **Category:** `View`
- **Color:** `auto`
- **Description:** Flip pressed state and adjust numeric counter cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Counter Btn, shape: `chip`, placeholder: `element`)

#### `collab-thread-collapse` — Collapse or expand reply thread

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle hidden attribute cleanly on thread container.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Thread Box, shape: `chip`, placeholder: `element`)

#### `collab-read-receipt` — Mark message thread read timestamp

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store current ISO timestamp in localStorage under thread key.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kl_thread_read"}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_thread_read`)

#### `collab-draft-sync` — Mirror composer draft across tabs

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Persist composer text into localStorage on input cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","storageKey":"kl_shared_draft"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `element`)
  - `storageKey` (Key, shape: `rect`, placeholder: `kl_shared_draft`)

#### `collab-edit-lock` — Toggle read-only editing lock

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Flip disabled attribute on target form control cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Field, shape: `chip`, placeholder: `element`)

#### `collab-avatar-list` — Update active collaborators count

- **Category:** `View`
- **Color:** `auto`
- **Description:** Format collaborator list length cleanly into pill badge.
- **Shape:** `stack`
- **Default Params:** `{"listName":"members","outputId":""}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `members`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `collab-filter-unread` — Show only unread thread items

- **Category:** `View`
- **Color:** `auto`
- **Description:** Filter feed children where data-unread="true".
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Inbox List, shape: `chip`, placeholder: `element`)

#### `collab-mute-channel` — Toggle muted notifications flag

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Flip state.channelMuted boolean cleanly and update button label.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `collab-pin-message` — Pin selected notice text to banner

- **Category:** `View`
- **Color:** `auto`
- **Description:** Copy text from source element safely to pinned banner slot.
- **Shape:** `stack`
- **Default Params:** `{"sourceId":"","outputId":""}`
- **Input Fields:**
  - `sourceId` (Source, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-service-aggregate` — Summarize multi-service health

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Inspect child status indicators and display aggregate status.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","outputId":""}`
- **Input Fields:**
  - `targetId` (Services List, shape: `chip`, placeholder: `element`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-maint-countdown` — Display maintenance notice timer

- **Category:** `View`
- **Color:** `auto`
- **Description:** Render scheduled maintenance window countdown cleanly.
- **Shape:** `stack`
- **Default Params:** `{"minutes":"30","outputId":""}`
- **Input Fields:**
  - `minutes` (Minutes, shape: `pill`, placeholder: `30`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-region-ping` — Measure round-trip latency (ms)

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Time a HEAD/GET request cleanly with offline fallback readout.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/","outputId":""}`
- **Input Fields:**
  - `endpoint` (Probe URL, shape: `wide`, placeholder: `/`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-gdpr-export` — Download user local preferences JSON

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Export Kaalon site localStorage keys as downloadable JSON.
- **Shape:** `stack`
- **Default Params:** `{"filename":"my-data.json"}`
- **Input Fields:**
  - `filename` (Filename, shape: `rect`, placeholder: `my-data.json`)

#### `ops-cookie-matrix` — Save granular cookie preference map

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Persist analytics and preferences flags into localStorage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"analytics":"false","prefs":"true"}`
- **Input Fields:**
  - `analytics` (Analytics, shape: `pill`, placeholder: `false`)
  - `prefs` (Prefs, shape: `pill`, placeholder: `true`)

#### `ops-sec-header-note` — Inspect browser protocol HTTPS check

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Display TLS protocol state cleanly into compliance badge.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-killswitch-read` — Poll remote kill-switch flag

- **Category:** `Cloudflare`
- **Color:** `auto`
- **Description:** Fetch feature flag JSON cleanly and hide gated UI when disabled.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/flags","targetId":""}`
- **Input Fields:**
  - `endpoint` (Flags URL, shape: `wide`, placeholder: `/api/flags`)
  - `targetId` (Feature, shape: `chip`, placeholder: `element`)

#### `ops-cache-bust` — Append cache-bust timestamp to src

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Refresh an image or frame element URL safely without duplicate params.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Image/Frame, shape: `chip`, placeholder: `element`)

#### `ops-backup-download` — Export runtime state snapshot JSON

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Download current runtime state & lists cleanly as JSON.
- **Shape:** `stack`
- **Default Params:** `{"filename":"state-backup.json"}`
- **Input Fields:**
  - `filename` (Filename, shape: `rect`, placeholder: `state-backup.json`)

#### `ops-dismiss-incident` — Dismiss incident banner by ID

- **Category:** `View`
- **Color:** `auto`
- **Description:** Hide incident notice and persist dismissed incident ID.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","incidentId":"inc-1"}`
- **Input Fields:**
  - `targetId` (Banner, shape: `chip`, placeholder: `element`)
  - `incidentId` (Incident ID, shape: `rect`, placeholder: `inc-1`)

#### `ops-health-retry` — Probe health URL and update chip

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Check endpoint HTTP status cleanly and write Healthy / Degraded.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/health","outputId":""}`
- **Input Fields:**
  - `endpoint` (Health URL, shape: `wide`, placeholder: `/api/health`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-uptime-calc` — Calculate SLA uptime percentage

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute 30-day availability % from downtime minutes cleanly.
- **Shape:** `stack`
- **Default Params:** `{"downtimeMins":"12","outputId":""}`
- **Input Fields:**
  - `downtimeMins` (Down Mins, shape: `pill`, placeholder: `12`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-env-badge` — Detect localhost vs production host

- **Category:** `View`
- **Color:** `auto`
- **Description:** Write Preview vs Production environment label into badge element.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-log-filter` — Filter log rows by severity level

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show log items matching ERROR / WARN / ALL attribute.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","level":"ALL"}`
- **Input Fields:**
  - `targetId` (Log Feed, shape: `chip`, placeholder: `element`)
  - `level` (Level, shape: `pill`, placeholder: `ERROR \| WARN \| ALL`)

#### `ops-support-bundle` — Copy safe diagnostic info summary

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Copy viewport, URL path, and userAgent without secrets to clipboard.
- **Shape:** `stack`
- **Default Params:** `{"outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-release-banner` — Show release note banner once

- **Category:** `View`
- **Color:** `auto`
- **Description:** Reveal release strip unless version was already acknowledged.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","version":"2.2.0"}`
- **Input Fields:**
  - `targetId` (Banner, shape: `chip`, placeholder: `element`)
  - `version` (Version, shape: `pill`, placeholder: `2.2.0`)

#### `ops-sla-chip` — Format latency threshold status pill

- **Category:** `View`
- **Color:** `auto`
- **Description:** Label latency under 200ms as Normal, higher as Slow.
- **Shape:** `stack`
- **Default Params:** `{"msVar":"latencyMs","outputId":""}`
- **Input Fields:**
  - `msVar` (Latency Var, shape: `rect`, placeholder: `latencyMs`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-failover-switch` — Switch active API base URL

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Set state.apiBaseUrl to backup origin cleanly for manual failover.
- **Shape:** `stack`
- **Default Params:** `{"backupBase":"https://backup.example.com","outputId":""}`
- **Input Fields:**
  - `backupBase` (Backup URL, shape: `wide`, placeholder: `https://backup.example.com`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-diag-ping` — Check CDN edge status endpoint

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Fetch lightweight status endpoint and write HTTP code safely.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/cdn-cgi/trace","outputId":""}`
- **Input Fields:**
  - `endpoint` (Trace URL, shape: `wide`, placeholder: `/cdn-cgi/trace`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `ops-ratelimit-read` — Inspect API rate-limit remaining header

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Fetch endpoint and read X-RateLimit-Remaining cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/status","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/status`)
  - `outputId` (Output, shape: `chip`, placeholder: `element`)

#### `u-mot-scroll-reveal` — animate element on scroll entry

- **Category:** `View`
- **Color:** `auto`
- **Description:** Observe viewport intersection and apply reveal class when visible.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-kaalon-scroll-anim]","className":"is-inview"}`
- **Input Fields:**
  - `selector` (Selector, shape: `rect`, placeholder: `[data-kaalon-scroll-anim]`)
  - `className` (Class, shape: `pill`, placeholder: `is-inview`)

#### `u-mot-parallax-layer` — bind scroll parallax offset

- **Category:** `View`
- **Color:** `auto`
- **Description:** Translate layer vertically proportionally to scroll offset cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","speed":"0.25"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `speed` (Speed, shape: `pill`, placeholder: `0.25`)

#### `u-mot-counter-animate` — count number up on reveal

- **Category:** `View`
- **Color:** `auto`
- **Description:** Animate numeric counter smoothly from zero to target total.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","endValue":"420","durationMs":"700"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `endValue` (End #, shape: `pill`, placeholder: `420`)
  - `durationMs` (ms, shape: `pill`, placeholder: `700`)

#### `u-mot-scroll-progress` — update scroll reading progress

- **Category:** `View`
- **Color:** `auto`
- **Description:** Update element width percentage as visitor scrolls down page.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-sticky-pin` — pin element sticky on scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply position sticky at configured top offset.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"kaalon-sticky-pinned","styleProp":"position","styleVal":"sticky"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `className` (Class, shape: `pill`, placeholder: `kaalon-sticky-pinned`)

#### `u-mot-horizontal-track` — scroll horizontal card track

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll horizontal strip smoothly by configured pixel delta.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaX":"320"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `deltaX` (Delta px, shape: `pill`, placeholder: `320`)

#### `u-mot-marquee-toggle` — toggle ticker marquee motion

- **Category:** `View`
- **Color:** `auto`
- **Description:** Pause or resume scrolling marquee track animation state.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-card-tilt` — enable subtle 3D pointer tilt

- **Category:** `View`
- **Color:** `auto`
- **Description:** Bind pointer perspective tilt within 6 degrees when motion allowed.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"kaalon-tilt-active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-stagger-children` — stagger child reveal delays

- **Category:** `View`
- **Color:** `auto`
- **Description:** Assign incremental transition-delay across child elements.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-stagger] > *","className":"is-inview"}`
- **Input Fields:**
  - `selector` (Selector, shape: `rect`, placeholder: `[data-stagger] > *`)
  - `className` (Class, shape: `pill`, placeholder: `is-inview`)

#### `u-mot-split-compare` — update before/after split slider

- **Category:** `View`
- **Color:** `auto`
- **Description:** Adjust clip width percentage on before/after comparison layer.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"kaalon-split-updated"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `inputId` (Slider, shape: `chip`, placeholder: `input`)

#### `u-mot-smooth-scroll-top` — scroll page smoothly to top

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Scroll window smoothly back to top respecting reduced motion.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","top":"0"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-reduced-motion-guard` — check prefers-reduced-motion

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Store visitor reduced-motion preference boolean into state variable.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","varName":"reducedMotion"}`
- **Input Fields:**
  - `varName` (Var, shape: `rect`, placeholder: `reducedMotion`)

#### `u-mot-scroll-snap-next` — advance horizontal snap slide

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll snap container forward by one container width.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaX":"360"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `deltaX` (Step px, shape: `pill`, placeholder: `360`)

#### `u-mot-scroll-snap-prev` — rewind horizontal snap slide

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll snap container backward by one container width.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaX":"-360"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `deltaX` (Step px, shape: `pill`, placeholder: `-360`)

#### `u-mot-section-spy` — highlight active nav link on scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Watch section intersections and toggle active class on matching nav link.
- **Shape:** `stack`
- **Default Params:** `{"selector":"section[id]","className":"is-active"}`
- **Input Fields:**
  - `selector` (Sections, shape: `rect`, placeholder: `section[id]`)
  - `className` (Class, shape: `pill`, placeholder: `is-active`)

#### `u-mot-header-shrink` — compact sticky header on scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle compact scrolled class on header once scrollY passes 64px.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-scrolled"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `className` (Class, shape: `pill`, placeholder: `is-scrolled`)

#### `u-mot-fade-on-leave` — fade panel opacity smoothly

- **Category:** `View`
- **Color:** `auto`
- **Description:** Transition panel opacity smoothly to target value.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-faded"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-scale-on-scroll` — scale visual frame on scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply subtle scale ratio driven by viewport scroll ratio.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","speed":"0.12"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `speed` (Scale Factor, shape: `pill`, placeholder: `0.12`)

#### `u-mot-typewriter-run` — reveal headline words sequentially

- **Category:** `View`
- **Color:** `auto`
- **Description:** Render text characters smoothly into target headline.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","endValue":"100","durationMs":"450"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-number-roller` — roll currency/KPI figure up

- **Category:** `View`
- **Color:** `auto`
- **Description:** Format numeric counter target cleanly inside metric card.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","endValue":"1250","durationMs":"600"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `endValue` (Target #, shape: `pill`, placeholder: `1250`)

#### `u-mot-drawer-slide` — toggle slide-over drawer panel

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle open/closed state on side drawer panel.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-open"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-tab-indicator-glide` — glide active tab underline

- **Category:** `View`
- **Color:** `auto`
- **Description:** Move indicator pill cleanly under the clicked tab.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-accord-spring` — toggle accordion section open

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle expanded state cleanly on accordion item.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-expanded"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-backdrop-dim` — dim modal backdrop overlay

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle backdrop overlay visibility with smooth opacity.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-dimmed"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-hover-elevate` — toggle card lift highlight

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply surface lift class to focus selected item.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-lifted"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-magnetic-nudge` — reset interactive CTA position

- **Category:** `View`
- **Color:** `auto`
- **Description:** Clear offset transforms cleanly on mouse leave.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-aligned"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-carousel-auto` — start timed slide advance

- **Category:** `View`
- **Color:** `auto`
- **Description:** Register safe interval timer advancing target slide.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaX":"340"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-carousel-pause` — pause timed slide advance

- **Category:** `View`
- **Color:** `auto`
- **Description:** Mark carousel paused on pointer hover or focus.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-skeleton-resolve` — swap loading skeleton for content

- **Category:** `View`
- **Color:** `auto`
- **Description:** Remove skeleton placeholder class after data load completes.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-loaded"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-progress-ring` — update circular progress ring

- **Category:** `View`
- **Color:** `auto`
- **Description:** Set strokeDashoffset percentage on SVG progress ring.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-scroll-unlock-cta` — enable CTA once bottom reached

- **Category:** `View`
- **Color:** `auto`
- **Description:** Enable target action button once reader reaches article end.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-unlocked"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-anchor-offset-scroll` — scroll to anchor below sticky bar

- **Category:** `View`
- **Color:** `auto`
- **Description:** Scroll target element into view with sticky header offset.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","deltaX":"0"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-image-zoom-hover` — toggle lightbox image zoom

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Toggle enlarged zoom class on gallery image.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-zoomed"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-timeline-scrub` — step vertical timeline marker

- **Category:** `View`
- **Color:** `auto`
- **Description:** Advance active milestone marker along timeline track.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-floating-dock-hide` — auto-hide bottom dock on down scroll

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle compact state on floating bottom dock.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-dock-hidden"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mot-view-transition-go` — navigate with View Transition API

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Use document.startViewTransition when supported before navigating.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","url":"index.html"}`
- **Input Fields:**
  - `url` (Page URL, shape: `wide`, placeholder: `index.html`)

#### `u-crm-lead-qualify` — qualify CRM lead against rules

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Evaluate lead fit and set qualified status badge.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Qualified"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `stage` (Stage, shape: `rect`, placeholder: `Qualified`)

#### `u-crm-deal-advance` — advance deal to next pipeline stage

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Update deal stage label and record timestamp in state.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Proposal Sent"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `stage` (Next Stage, shape: `rect`, placeholder: `Proposal Sent`)

#### `u-crm-deal-retreat` — move deal back one stage

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Set deal stage backward cleanly for review.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Discovery"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `stage` (Stage, shape: `rect`, placeholder: `Discovery`)

#### `u-crm-pipeline-sum` — sum active pipeline deal values

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Sum numeric deal amounts in list variable and output total.
- **Shape:** `stack`
- **Default Params:** `{"listName":"deals","outputId":""}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `deals`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-weighted-forecast` — calculate weighted revenue forecast

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Multiply pipeline total by probability weight into output element.
- **Shape:** `stack`
- **Default Params:** `{"listName":"deals","weight":"0.6","outputId":""}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `deals`)
  - `weight` (Weight, shape: `pill`, placeholder: `0.6`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-assign-owner` — assign account owner to record

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Bind selected account owner name onto record badge.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Assigned: A. Rivera"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `stage` (Owner, shape: `rect`, placeholder: `Assigned: A. Rivera`)

#### `u-crm-add-tag` — append CRM tag to contact

- **Category:** `List`
- **Color:** `auto`
- **Description:** Push tag string cleanly into state.crmTags array.
- **Shape:** `stack`
- **Default Params:** `{"listName":"crmTags","value":"Enterprise-Fit"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `crmTags`)
  - `value` (Tag, shape: `rect`, placeholder: `Enterprise-Fit`)

#### `u-crm-remove-tag` — remove tag from CRM contact

- **Category:** `List`
- **Color:** `auto`
- **Description:** Filter specified tag out of state.crmTags.
- **Shape:** `stack`
- **Default Params:** `{"listName":"crmTags","value":"Cold"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `crmTags`)
  - `value` (Tag, shape: `rect`, placeholder: `Cold`)

#### `u-crm-log-call` — log completed sales call

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Append structured call outcome entry to activity stream.
- **Shape:** `stack`
- **Default Params:** `{"listName":"crmActivities","value":"Call completed"}`
- **Input Fields:**
  - `listName` (Feed, shape: `rect`, placeholder: `crmActivities`)
  - `value` (Summary, shape: `rect`, placeholder: `Call completed`)

#### `u-crm-log-email` — log outbound client email

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Record outbound email summary into contact timeline.
- **Shape:** `stack`
- **Default Params:** `{"listName":"crmActivities","value":"Follow-up sent"}`
- **Input Fields:**
  - `listName` (Feed, shape: `rect`, placeholder: `crmActivities`)
  - `value` (Note, shape: `rect`, placeholder: `Follow-up sent`)

#### `u-crm-log-meeting` — record discovery meeting notes

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Save meeting recap into CRM state activity list.
- **Shape:** `stack`
- **Default Params:** `{"listName":"crmActivities","value":"Demo completed"}`
- **Input Fields:**
  - `listName` (Feed, shape: `rect`, placeholder: `crmActivities`)

#### `u-crm-schedule-followup` — schedule next follow-up task

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Add follow-up due date task to CRM queue.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Follow-up scheduled for tomorrow 10:00"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)
  - `message` (Task, shape: `wide`, placeholder: `Follow-up scheduled`)

#### `u-crm-sla-countdown` — update support SLA response timer

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Render remaining SLA response minutes into badge.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"SLA: 42m remaining"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `stage` (Label, shape: `rect`, placeholder: `SLA: 42m remaining`)

#### `u-crm-account-health` — compute account health score

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Calculate account health grade (Healthy/At Risk) in target chip.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Health: 92 (Healthy)"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-churn-risk-eval` — flag inactive renewal risk

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Evaluate inactivity days and flag renewal watch badge.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Review Needed"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-contact-dedupe` — deduplicate contacts by email

- **Category:** `List`
- **Color:** `auto`
- **Description:** Remove duplicate email records cleanly inside list state.
- **Shape:** `stack`
- **Default Params:** `{"listName":"contacts"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `contacts`)

#### `u-crm-territory-route` — route lead by region territory

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Assign regional queue based on country/region field.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Region: APAC Desk"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-round-robin` — rotate owner via round-robin index

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Advance index through sales representative list.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Rep #2 Assigned"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-quote-approve` — mark sales quote approved

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Set quote status to Approved and trigger toast.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Quote #Q-402 Approved"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)
  - `message` (Notice, shape: `wide`, placeholder: `Quote Approved`)

#### `u-crm-contract-send` — dispatch agreement signature packet

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send agreement payload to configured signature webhook.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Agreement sent for review"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-ticket-escalate` — escalate priority support ticket

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Raise ticket priority to High (P1) and log escalation.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Priority: P1 High"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-ticket-resolve` — resolve & close support ticket

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Mark ticket Resolved and record resolution timestamp.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Status: Resolved"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-csat-record` — save CSAT feedback rating

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Persist 1-5 satisfaction score into feedback state.
- **Shape:** `stack`
- **Default Params:** `{"listName":"csatScores","value":"5"}`
- **Input Fields:**
  - `value` (Rating, shape: `pill`, placeholder: `5`)

#### `u-crm-nps-classify` — classify NPS promoter/detractor

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Categorize 0-10 score cleanly into Promoter, Passive, or Detractor.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","stage":"Promoter (9-10)"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-filter-stage` — filter pipeline cards by stage

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show only pipeline cards matching chosen stage attribute.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-stage]","value":""}`
- **Input Fields:**
  - `selector` (Cards, shape: `rect`, placeholder: `[data-stage]`)
  - `inputId` (Filter Input, shape: `chip`, placeholder: `input`)

#### `u-crm-filter-owner` — filter deals by account owner

- **Category:** `View`
- **Color:** `auto`
- **Description:** Filter CRM rows by owner attribute string.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-owner]","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `[data-owner]`)

#### `u-crm-sort-deal-value` — sort opportunities by deal value

- **Category:** `List`
- **Color:** `auto`
- **Description:** Order CRM opportunities descending by numeric value.
- **Shape:** `stack`
- **Default Params:** `{"listName":"deals","outputId":""}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `deals`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-sequence-enroll` — enroll contact in email sequence

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Add contact email to active multi-step outreach sequence.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Contact enrolled in 4-step sequence"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-sequence-pause` — pause sequence on contact reply

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Halt scheduled steps cleanly once inbound reply arrives.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Outreach sequence paused"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-export-leads-csv` — download leads list as CSV

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Serialize active leads array to downloadable CSV file.
- **Shape:** `stack`
- **Default Params:** `{"listName":"leads"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `leads`)

#### `u-crm-import-contacts-json` — parse JSON contacts import

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Read pasted JSON array into state.contacts cleanly.
- **Shape:** `stack`
- **Default Params:** `{"listName":"contacts","value":"Imported record"}`
- **Input Fields:**
  - `listName` (List, shape: `rect`, placeholder: `contacts`)

#### `u-crm-merge-records` — merge secondary contact into primary

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Combine non-empty fields from two contact records.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Merged duplicate contact fields"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-pin-note` — pin note to top of timeline

- **Category:** `View`
- **Color:** `auto`
- **Description:** Mark note pinned and update pinned summary banner.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Pinned note to top of account"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-crm-win-loss-reason` — record closed-deal outcome reason

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Store Win/Loss tag for quarterly pipeline report.
- **Shape:** `stack`
- **Default Params:** `{"listName":"winLossLog","value":"Fast onboarding"}`
- **Input Fields:**
  - `value` (Reason, shape: `rect`, placeholder: `Fast onboarding`)

#### `u-crm-quota-progress` — update quarterly quota bar width

- **Category:** `View`
- **Color:** `auto`
- **Description:** Compute attainment percentage toward quarterly quota.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-crm-task-complete` — toggle CRM follow-up checkbox

- **Category:** `View`
- **Color:** `auto`
- **Description:** Mark CRM task completed with strikethrough visual class.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-done"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-domain-validate` — validate FQDN domain format

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Verify domain syntax (labels, valid TLD) before lookup.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Domain Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-availability-fetch` — check domain availability API

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Query configured registrar endpoint for availability & pricing.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/domains/check","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `endpoint` (API, shape: `wide`, placeholder: `/api/domains/check`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-tld-price-calc` — compute multi-year TLD price

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply TLD renewal rate by registration years minus discount.
- **Shape:** `stack`
- **Default Params:** `{"amount":"12","rate":"2","outputId":""}`
- **Input Fields:**
  - `amount` (Base $, shape: `pill`, placeholder: `12`)
  - `rate` (Years, shape: `pill`, placeholder: `2`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-bulk-domain-parse` — parse bulk domain list lines

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Split comma/newline domain entries into clean array state.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-record-add` — append DNS resource record row

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Validate A/AAAA/CNAME/MX/TXT host and value then save to zone list.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"CNAME","host":"www","targetId":""}`
- **Input Fields:**
  - `recordType` (Type, shape: `pill`, placeholder: `CNAME`)
  - `host` (Host, shape: `rect`, placeholder: `www`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-record-delete` — remove DNS record from zone

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Remove specified record entry cleanly from pending zone list.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"TXT","host":"_verify","targetId":""}`
- **Input Fields:**
  - `host` (Host, shape: `rect`, placeholder: `_verify`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-record-export-zone` — download BIND zone file (.txt)

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Export current DNS records as standard RFC 1035 zone file.
- **Shape:** `stack`
- **Default Params:** `{"listName":"dnsRecords"}`
- **Input Fields:**
  - `listName` (Records, shape: `rect`, placeholder: `dnsRecords`)

#### `u-dns-spf-build` — compose valid SPF TXT record

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Assemble v=spf1 include directive string safely.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"TXT","host":"@","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-dmarc-build` — compose DMARC enforcement policy

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Generate v=DMARC1; p=quarantine TXT record string.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"TXT","host":"_dmarc","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-dkim-check` — verify DKIM public key TXT

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Probe mail selector DKIM key configuration via endpoint.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/dns/dkim","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-mx-preset-apply` — insert standard mail MX priority rows

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Populate primary & secondary MX records cleanly.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"MX","host":"@","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-nameserver-save` — save custom authoritative nameservers

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Validate NS1/NS2 hostnames and store nameserver set.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"NS","host":"ns1.example.net","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-dnssec-toggle` — toggle DNSSEC signing DS status

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Flip DNSSEC active/pending flag cleanly on domain row.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"DNSSEC: Signed (DS Active)"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-transfer-lock` — toggle registrar transfer lock

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Enable/disable clientTransferProhibited registrar lock.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"Transfer Lock: Enabled"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-epp-reveal` — toggle masked EPP transfer code

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Reveal or mask domain EPP authorization code cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"mask-toggle"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-whois-privacy-toggle` — toggle WHOIS privacy redaction

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Toggle contact redaction status cleanly for domain.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"WHOIS Privacy: Active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-ssl-status-check` — check SSL/TLS certificate status

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Inspect edge SSL issuance status from backend route.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/ssl/status","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-cert-renew-alert` — flag expiring TLS certificates (<14d)

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check cert expiry days and highlight urgent warning badge.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"TLS Cert Valid (82 days left)"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-subdomain-route` — bind subdomain route target

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Map subdomain label (app/docs/api) to origin target.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"CNAME","host":"app","targetId":""}`
- **Input Fields:**
  - `host` (Subdomain, shape: `rect`, placeholder: `app`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-wildcard-enable` — configure *.domain wildcard CNAME

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Add wildcard subdomain route cleanly to zone state.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"CNAME","host":"*","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-redirect-rule-add` — add domain forwarding 301 rule

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Append HTTP 301/302 redirect rule to forwarding list.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"URL","host":"/old","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-ttl-normalize` — set zone record TTL seconds

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Normalize TTL to standard 300s / 3600s edge cache value.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"TTL: 300s (5m)"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-cname-flatten` — flatten root apex ALIAS/CNAME

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Configure apex flattening compatibility flag cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"Apex CNAME Flattening On"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-caa-record-set` — add CAA certificate issuer restriction

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Specify allowed TLS certificate authority in CAA record.
- **Shape:** `stack`
- **Default Params:** `{"recordType":"CAA","host":"@","targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-propagation-probe` — poll global DNS resolver status

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Query resolver propagation progress across edge locations.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/dns/propagate","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-multi-year-discount` — apply multi-year renewal savings

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Compute discounted multi-year renewal total.
- **Shape:** `stack`
- **Default Params:** `{"amount":"12","rate":"0.85","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-auto-renew-toggle` — toggle domain auto-renewal

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Persist auto-renew preference flag safely.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"Auto-Renew: On"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-portfolio-filter` — filter domain portfolio by TLD/status

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show only domain rows matching selected TLD filter.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-domain-row]","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `[data-domain-row]`)

#### `u-dns-expiry-sort` — sort domains by expiration date

- **Category:** `List`
- **Color:** `auto`
- **Description:** Order portfolio list ascending by days until renewal.
- **Shape:** `stack`
- **Default Params:** `{"listName":"domains","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-edge-cache-purge` — purge edge CDN cache for host

- **Category:** `Network`
- **Color:** `auto`
- **Description:** POST cache purge request to CDN endpoint.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","endpoint":"/api/edge/purge","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-dns-geo-route-set` — map geo region to nearest origin

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Assign regional origin endpoint preference for visitor region.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"Geo-Route: Nearest POP"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-dns-failover-origin-swap` — switch active origin to backup node

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Flip primary/backup origin pointer on health failure.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","flagName":"Failover: Standby Active"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-fin-fx-convert` — convert amount via FX exchange rate

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply base currency amount by FX rate and format target output.
- **Shape:** `stack`
- **Default Params:** `{"amount":"100","rate":"0.92","outputId":""}`
- **Input Fields:**
  - `amount` (Amount, shape: `pill`, placeholder: `100`)
  - `rate` (FX Rate, shape: `pill`, placeholder: `0.92`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-currency-format` — format Intl.NumberFormat currency

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Render localized currency display with ISO code.
- **Shape:** `stack`
- **Default Params:** `{"amount":"49.99","rate":"1","outputId":""}`
- **Input Fields:**
  - `amount` (Value, shape: `pill`, placeholder: `49.99`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-coins-credit` — credit virtual coins to wallet

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Increment persisted coin wallet balance safely.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_coins","delta":"100","outputId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_coins`)
  - `delta` (+Coins, shape: `pill`, placeholder: `100`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-coins-debit` — spend coins with balance guard

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Deduct coins only when wallet balance covers amount.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_coins","delta":"-25","outputId":""}`
- **Input Fields:**
  - `storageKey` (Key, shape: `rect`, placeholder: `kaalon_coins`)
  - `delta` (-Coins, shape: `pill`, placeholder: `-25`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-coins-balance-sync` — sync coin balance from storage

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Read persisted coin total into wallet display badge.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_coins","delta":"0","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-wallet-transfer` — transfer wallet balance between pools

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Move specified amount cleanly between primary & reserve buckets.
- **Shape:** `stack`
- **Default Params:** `{"action":"Transferred to Reserve","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-loyalty-points-calc` — compute loyalty reward points

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Calculate 5% points earned from checkout order total.
- **Shape:** `stack`
- **Default Params:** `{"amount":"120","rate":"5","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-cashback-tier` — evaluate tier cashback rate

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Determine Silver/Gold/Platinum cashback rate by volume.
- **Shape:** `stack`
- **Default Params:** `{"action":"Tier: Gold (3% Cashback)","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-cart-add-sku` — add product SKU to shopping cart

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Push SKU item into persisted cart array and update count.
- **Shape:** `stack`
- **Default Params:** `{"sku":"item-101","price":"49","outputId":""}`
- **Input Fields:**
  - `sku` (SKU, shape: `rect`, placeholder: `item-101`)
  - `price` (Price, shape: `pill`, placeholder: `49`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-cart-remove-sku` — remove SKU from shopping cart

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Filter matching SKU out of persisted shopping cart.
- **Shape:** `stack`
- **Default Params:** `{"sku":"item-101","price":"0","outputId":""}`
- **Input Fields:**
  - `sku` (SKU, shape: `rect`, placeholder: `item-101`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-cart-qty-set` — update cart line item quantity

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Clamp item quantity 1..99 and recalculate line total.
- **Shape:** `stack`
- **Default Params:** `{"sku":"item-101","price":"49","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-cart-subtotal` — recalculate cart subtotal

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Sum price * qty across all persisted cart items.
- **Shape:** `stack`
- **Default Params:** `{"sku":"","price":"0","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-tax-estimate` — estimate VAT/sales tax by region

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply subtotal by regional tax rate and display total.
- **Shape:** `stack`
- **Default Params:** `{"amount":"100","rate":"0.08","outputId":""}`
- **Input Fields:**
  - `rate` (Tax Rate, shape: `pill`, placeholder: `0.08`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-shipping-rate` — calculate tiered shipping fee

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Apply free shipping threshold over $75 cleanly.
- **Shape:** `stack`
- **Default Params:** `{"action":"Standard Shipping: $0.00 (Free Tier)","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-coupon-validate` — validate discount promo code

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Verify code format and apply percentage discount cleanly.
- **Shape:** `stack`
- **Default Params:** `{"action":"Promo applied: -20%","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-giftcard-redeem` — redeem gift voucher credit

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Apply gift balance code onto order credit summary.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_gift_credit","delta":"50","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-escrow-hold` — place order funds into escrow

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Transition milestone payment state to Escrow Funded.
- **Shape:** `stack`
- **Default Params:** `{"action":"Escrow State: Funded & Held","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-escrow-release` — release escrow milestone payout

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Transition verified milestone to Released.
- **Shape:** `stack`
- **Default Params:** `{"action":"Escrow State: Released to Payee","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-split-payout` — compute marketplace split payout

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Separate platform fee from creator net payout cleanly.
- **Shape:** `stack`
- **Default Params:** `{"amount":"100","rate":"0.90","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-invoice-line-add` — append invoice line row

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Push description + amount line item into invoice state.
- **Shape:** `stack`
- **Default Params:** `{"listName":"invoiceLines","label":"Consulting","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-invoice-total` — compute invoice grand total

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Sum all invoice lines plus tax into invoice footer.
- **Shape:** `stack`
- **Default Params:** `{"sku":"","price":"0","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-proration-estimate` — estimate mid-cycle seat upgrade cost

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Prorate remaining billing days cleanly for seat additions.
- **Shape:** `stack`
- **Default Params:** `{"amount":"20","rate":"0.5","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-seat-cost-calc` — compute team license total by seats

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Multiply seat count input by per-seat tier rate.
- **Shape:** `stack`
- **Default Params:** `{"amount":"15","rate":"5","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-mrr-compute` — compute monthly recurring revenue

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Sum active monthly + annualized subscriptions into MRR.
- **Shape:** `stack`
- **Default Params:** `{"amount":"4200","rate":"1","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-arr-compute` — compute annual recurring revenue

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Multiply active MRR by 12 cleanly.
- **Shape:** `stack`
- **Default Params:** `{"amount":"4200","rate":"12","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-margin-calc` — calculate gross margin percent

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute (revenue - cost) / revenue percentage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"amount":"100","rate":"0.74","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-compound-interest` — compute compound savings projection

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Project balance cleanly across compounding periods.
- **Shape:** `stack`
- **Default Params:** `{"amount":"1000","rate":"1.05","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-installment-plan` — split checkout total into 4 payments

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Divide total by 4 equal installments cleanly.
- **Shape:** `stack`
- **Default Params:** `{"amount":"200","rate":"0.25","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-budget-threshold` — warn when spend exceeds cap

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Check spend total against cap threshold and set warning.
- **Shape:** `stack`
- **Default Params:** `{"action":"Within Monthly Budget","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-ledger-append` — append immutable ledger entry

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Record timestamped credit/debit transaction row in state.
- **Shape:** `stack`
- **Default Params:** `{"listName":"finLedger","label":"Credit +50","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-ledger-filter` — filter ledger by credit/debit type

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show matching transaction rows cleanly.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-tx-type]","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `[data-tx-type]`)

#### `u-fin-ledger-export` — export financial ledger as CSV

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Download transaction ledger history cleanly as CSV.
- **Shape:** `stack`
- **Default Params:** `{"listName":"finLedger"}`
- **Input Fields:**
  - `listName` (Ledger, shape: `rect`, placeholder: `finLedger`)

#### `u-fin-wishlist-toggle` — toggle product in saved wishlist

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Save or remove product slug inside localStorage wishlist.
- **Shape:** `stack`
- **Default Params:** `{"storageKey":"kaalon_wishlist","delta":"1","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-compare-products` — add SKU to product compare tray

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Append product ID into side-by-side comparison list.
- **Shape:** `stack`
- **Default Params:** `{"listName":"compareSkus","label":"Added to Compare","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-variant-select` — switch product size/finish variant

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Update active variant price & SKU display cleanly.
- **Shape:** `stack`
- **Default Params:** `{"action":"Variant: Matte Obsidian","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-stock-guard` — disable checkout if out of stock

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Check remaining inventory units and disable button if zero.
- **Shape:** `stack`
- **Default Params:** `{"action":"In Stock (14 left)","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-preorder-queue` — join serialized launch preorder list

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Register reservation token cleanly when item backordered.
- **Shape:** `stack`
- **Default Params:** `{"listName":"preorders","label":"Reserved #104","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-order-status-step` — advance order fulfillment tracker

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Move order step: Placed -> Packed -> Shipped -> Delivered.
- **Shape:** `stack`
- **Default Params:** `{"action":"Step: Shipped with Tracking","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-refund-request` — submit order refund RMA request

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Log refund ticket and set RMA Pending badge.
- **Shape:** `stack`
- **Default Params:** `{"action":"RMA Request Submitted","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-fin-billing-cycle-switch` — toggle monthly / annual billing prices

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Switch all visible plan prices between monthly and discounted annual.
- **Shape:** `stack`
- **Default Params:** `{"action":"Annual Billing (-20%)","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-table-sort-col` — sort data grid column A-Z / 0-9

- **Category:** `View`
- **Color:** `auto`
- **Description:** Sort table rows ascending/descending by clicked column index.
- **Shape:** `stack`
- **Default Params:** `{"selector":"tbody tr","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `tbody tr`)

#### `u-mat-table-filter-text` — filter grid rows live by query

- **Category:** `View`
- **Color:** `auto`
- **Description:** Hide rows that do not match search query text.
- **Shape:** `stack`
- **Default Params:** `{"selector":"tbody tr","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `tbody tr`)
  - `inputId` (Input, shape: `chip`, placeholder: `input`)

#### `u-mat-table-paginate` — switch data grid page slice

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display only rows belonging to selected page offset.
- **Shape:** `stack`
- **Default Params:** `{"selector":"tbody tr","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `tbody tr`)

#### `u-mat-row-select-toggle` — toggle grid row selection checkbox

- **Category:** `View`
- **Color:** `auto`
- **Description:** Track selected row IDs cleanly inside matrix state.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-selected"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-bulk-row-action` — apply action across selected matrix rows

- **Category:** `List`
- **Color:** `auto`
- **Description:** Run batch tag/archive across all checked grid rows.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Batch applied to checked rows"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-inline-cell-edit` — commit inline matrix cell value

- **Category:** `View`
- **Color:** `auto`
- **Description:** Store edited grid cell text into matrix dataset state.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Cell saved"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-col-visibility` — toggle matrix column visibility

- **Category:** `View`
- **Color:** `auto`
- **Description:** Show or hide optional grid columns cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-col-hidden"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-col-pin` — pin primary matrix column left

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle sticky left offset on identifier column.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-pinned"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-rbac-perm-toggle` — toggle RBAC role permission cell

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Flip Read/Write/Admin capability cell inside RBAC matrix.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-granted"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-rbac-role-clone` — duplicate RBAC role permissions row

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Copy capability set cleanly to a new custom role.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Cloned Role Capabilities"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-feature-diff-only` — show differences only in comparison matrix

- **Category:** `View`
- **Color:** `auto`
- **Description:** Hide identical feature rows to focus strictly on plan diffs.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-diff=\"same\"]","value":""}`
- **Input Fields:**
  - `selector` (Same Rows, shape: `rect`, placeholder: `[data-diff="same"]`)

#### `u-mat-feature-highlight-plan` — highlight recommended column in matrix

- **Category:** `View`
- **Color:** `auto`
- **Description:** Accent border & header pill on selected comparison column.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-highlighted"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-sla-uptime-calc` — calculate 30-day uptime SLA percentage

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Compute uptime percent from outage minutes cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"99.98% SLA"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-heatmap-threshold` — color heatmap cells by threshold

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply intensity classes cleanly based on numeric value.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"heat-high"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-cohort-percent` — format retention cohort percentages

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute retained % relative to cohort Day 0 baseline.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"64.2% Retained"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-compat-filter` — filter compatibility matrix by OS/runtime

- **Category:** `View`
- **Color:** `auto`
- **Description:** Display browser/runtime rows matching chosen filter.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-runtime]","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `[data-runtime]`)

#### `u-mat-pivot-group` — group table rows by category key

- **Category:** `List`
- **Color:** `auto`
- **Description:** Aggregate counts and totals per distinct category.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Grouped cleanly by Category"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-sum-column` — sum numeric grid column footer

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Add visible numeric cells in specified column cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Total: $14,820"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-avg-column` — average numeric column values

- **Category:** `Operator`
- **Color:** `auto`
- **Description:** Compute arithmetic mean across visible numeric column cells.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Avg: 28.4 ms"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-csv-download` — download matrix view as CSV

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Serialize table rows cleanly to UTF-8 CSV download.
- **Shape:** `stack`
- **Default Params:** `{"format":"csv","listName":"matrixRows"}`
- **Input Fields:**
  - `listName` (Rows, shape: `rect`, placeholder: `matrixRows`)

#### `u-mat-tsv-copy` — copy matrix rows as spreadsheet TSV

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Write tab-delimited table rows to clipboard cleanly.
- **Shape:** `stack`
- **Default Params:** `{"format":"tsv","listName":"matrixRows"}`
- **Input Fields:**
  - `listName` (Rows, shape: `rect`, placeholder: `matrixRows`)

#### `u-mat-json-export` — export grid records as JSON

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Serialize structured grid data into JSON download.
- **Shape:** `stack`
- **Default Params:** `{"format":"json","listName":"matrixRows"}`
- **Input Fields:**
  - `listName` (Rows, shape: `rect`, placeholder: `matrixRows`)

#### `u-mat-frozen-header-sync` — lock table header sticky top

- **Category:** `View`
- **Color:** `auto`
- **Description:** Keep table column titles pinned during vertical scroll.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-sticky-head"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-density-toggle` — switch grid compact / comfortable spacing

- **Category:** `View`
- **Color:** `auto`
- **Description:** Toggle compact cell padding across data grid.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-compact"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-status-pill-count` — tally rows per status pill

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Count active, pending, and failed rows into summary badges.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"18 Active | 2 Pending"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-audit-severity-filter` — filter audit matrix by severity

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Display Critical/Warn/Info log rows cleanly.
- **Shape:** `stack`
- **Default Params:** `{"selector":"[data-severity]","value":""}`
- **Input Fields:**
  - `selector` (Rows, shape: `rect`, placeholder: `[data-severity]`)

#### `u-mat-webhook-retry-row` — retry failed webhook delivery row

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Resend webhook event payload cleanly from delivery log.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Retry dispatched (200 OK)"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-quota-matrix-bar` — update quota cell bar fill

- **Category:** `View`
- **Color:** `auto`
- **Description:** Update resource utilization bar percentage cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":""}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-pricing-matrix-annual` — switch pricing matrix annual/monthly

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Update tier cells cleanly on annual toggle.
- **Shape:** `stack`
- **Default Params:** `{"action":"Annual Pricing Active","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-dep-graph-highlight` — highlight connected matrix row & col

- **Category:** `View`
- **Color:** `auto`
- **Description:** Add cross-hair focus class across active matrix row & col.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-crosshair"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-mat-shift-schedule-assign` — assign shift cell to team member

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Record shift slot coverage cleanly inside schedule matrix.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Coverage Assigned"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-mat-inventory-sku-matrix` — update SKU stock cell across warehouses

- **Category:** `Commerce`
- **Color:** `auto`
- **Description:** Adjust regional stock matrix count safely.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Stock Synced"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-passkey-begin` — start WebAuthn passkey check

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Verify navigator.credentials availability and initiate passkey challenge.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Passkey Challenge Ready"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-magic-link-send` — send passwordless email login link

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Validate email and POST magic-link request cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/auth/magic-link","outputId":""}`
- **Input Fields:**
  - `endpoint` (Route, shape: `wide`, placeholder: `/api/auth/magic-link`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-otp-step-focus` — auto-advance 6-digit MFA input

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Focus next OTP digit box on single-char entry cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"MFA Code Entered"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-totp-verify` — verify 6-digit TOTP authenticator code

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Validate 6 numeric digits before calling verification route.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"2FA Verified"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-session-revoke-one` — revoke selected device session

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Terminate single session row via POST /api/sessions/revoke.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/sessions/revoke","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-session-revoke-all` — sign out all other active sessions

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Clear remote session tokens and preserve active device.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Other Sessions Revoked"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-api-key-rotate` — rotate scoped API token cleanly

- **Category:** `Security`
- **Color:** `auto`
- **Description:** POST key rotation request and display new prefix safely.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/keys/rotate","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-api-key-mask-toggle` — reveal/mask API token preview

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Toggle masked bullets and reveal inside protected field.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"mask-toggle"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-scope-check` — check user permission scope before action

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Verify required scope string exists inside session role list.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Scope Verified"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-rbac-route-guard` — redirect if required role missing

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Check active role token and redirect unauthorized users cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Access Checked"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-csrf-header-attach` — attach X-CSRF-Token header to fetch

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Read meta csrf-token and store header map for requests.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"CSRF Header Prepared"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-rate-limit-check` — enforce client cooldown rate limit

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Block repeated clicks inside configured cooldown milliseconds.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Rate Limit Check Passed"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-ip-cidr-validate` — validate IPv4/CIDR allowlist entry

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Verify valid x.x.x.x/nn format before adding IP rule.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Valid CIDR Range"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-password-entropy` — meter password strength cleanly

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Score length, case, digits, and symbol diversity without storing input.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-password-match` — verify confirm password matches

- **Category:** `Forms & Auth`
- **Color:** `auto`
- **Description:** Compare primary & confirmation fields and show instant feedback.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Passwords Checked"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-email-disposable-warn` — warn on disposable test email domains

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check domain against common throwaway domain list.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Domain Checked"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-sanitize-plain-text` — strip HTML tags from user string

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Normalize string safely via textContent before state save.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-url-https-enforce` — upgrade or reject insecure URLs

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Allow only https:// or relative paths cleanly.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"HTTPS Verified"}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-consent-save` — save granular cookie consent preferences

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Persist essential/analytics/marketing flags cleanly.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_consent","value":"essential+analytics"}`
- **Input Fields:**
  - `value` (Policy, shape: `rect`, placeholder: `essential+analytics`)

#### `u-sec-consent-revoke` — withdraw optional tracking consent

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Reset non-essential consent flags and clear optional cookies.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_consent","value":"essential-only"}`
- **Input Fields:**
  - `value` (Policy, shape: `rect`, placeholder: `essential-only`)

#### `u-sec-gdpr-archive-download` — download personal workspace JSON export

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Bundle visitor local preferences into JSON download.
- **Shape:** `stack`
- **Default Params:** `{"format":"json","listName":"userPreferences"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-account-lock-idle` — lock sensitive panel after idle minutes

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Hide sensitive values cleanly when idle timer expires.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"mask"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-bot-gate-verify` — verify bot challenge token before POST

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Ensure challenge token field is populated prior to submission.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Bot Token Present"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-hmac-sign-preview` — hash payload preview via WebCrypto SHA-256

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Compute SHA-256 digest via crypto.subtle cleanly in browser.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-jwt-claims-decode` — inspect JWT payload claims safely

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Base64url decode middle segment strictly for non-secret inspection.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Claims Inspected"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-token-expiry-watch` — monitor auth token expiration time

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check exp claim and trigger refresh warning inside 5m.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Token Valid"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-token-refresh-post` — refresh session token silently

- **Category:** `Network`
- **Color:** `auto`
- **Description:** POST refresh request cleanly when token nears expiry.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/auth/refresh","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-device-trust-toggle` — mark current browser trusted 30d

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Store signed device-trust token cleanly.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_trusted_device","value":"trusted"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-audit-event-push` — append security event to audit log

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Record actor, timestamp, and action into local audit trail.
- **Shape:** `stack`
- **Default Params:** `{"listName":"auditLog","value":"Auth Check OK"}`
- **Input Fields:**
  - `value` (Event, shape: `rect`, placeholder: `Auth Check OK`)

#### `u-sec-secret-blur-toggle` — blur/unblur sensitive credential row

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Toggle blur filter safely on backup codes or secrets.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"mask-toggle"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-sso-redirect` — redirect to configured OIDC/SAML URL

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Validate HTTPS SSO URL before initiating redirect.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"SSO Redirect Ready"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-org-switch` — switch active organization workspace

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Store selected workspace slug cleanly and reload context.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_org","value":"default-org"}`
- **Input Fields:**
  - `value` (Org Slug, shape: `rect`, placeholder: `default-org`)

#### `u-sec-invite-token-accept` — validate team invite token format

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Check invite query parameter cleanly before signup POST.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Invite Ready"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-recovery-codes-copy` — copy backup recovery codes safely

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Write recovery block text to clipboard cleanly.
- **Shape:** `stack`
- **Default Params:** `{"format":"tsv","listName":"recoveryCodes"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-sec-csp-status-badge` — verify HTTPS & frame protection status

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Check location.protocol === https and update security chip.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"TLS Check Complete"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-sec-passcode-page-unlock` — open gated page via SHA-256 check

- **Category:** `Auth`
- **Color:** `auto`
- **Description:** Verify passcode hash against page protection gate cleanly.
- **Shape:** `stack`
- **Default Params:** `{"inputId":"","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-idb-open-store` — initialize IndexedDB local database

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Open browser IndexedDB object store safely for offline cache.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","storeName":"records","outputId":""}`
- **Input Fields:**
  - `dbName` (DB, shape: `rect`, placeholder: `kaalon_local`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-idb-put-record` — upsert record in IndexedDB

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Write state record into browser IndexedDB store.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","storeName":"records","outputId":""}`
- **Input Fields:**
  - `storeName` (Store, shape: `rect`, placeholder: `records`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-idb-get-record` — read record from IndexedDB

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Read record by key cleanly via IndexedDB request.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","storeName":"records","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-idb-delete-record` — delete record from IndexedDB

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Remove record by key cleanly from local IndexedDB.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","storeName":"records","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-idb-list-all` — load all local IndexedDB items

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Read local cached items into list variable cleanly.
- **Shape:** `stack`
- **Default Params:** `{"dbName":"kaalon_local","storeName":"records","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-outbox-enqueue` — queue mutation in offline outbox

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Append pending write mutation when visitor is offline.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_outbox","value":"Pending write"}`
- **Input Fields:**
  - `value` (Payload, shape: `rect`, placeholder: `Pending write`)

#### `u-db-outbox-flush` — sync queued outbox items on reconnect

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Flush queued local writes cleanly to sync endpoint.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/sync/outbox","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-optimistic-patch` — apply optimistic UI update immediately

- **Category:** `Database`
- **Color:** `auto`
- **Description:** Update target element immediately before network commit.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Saved locally & syncing..."}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-optimistic-rollback` — rollback state if API write fails

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Restore snapshot value cleanly on failed network mutation.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Reverted unsynced edit"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-rest-paginated-next` — load next REST API page cursor

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Increment page param and append fetched items cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/items?page=2","outputId":""}`
- **Input Fields:**
  - `endpoint` (Endpoint, shape: `wide`, placeholder: `/api/items?page=2`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-rest-cursor-fetch` — fetch cursor-paginated feed

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Request next cursor slice without duplicate rows.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/feed?cursor=next","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-rest-retry-backoff` — retry failed GET with backoff

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Retry safe idempotent fetch once after short timeout.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/health","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-graphql-var-bind` — bind dynamic variable into GraphQL

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Attach input value cleanly to GraphQL query payload.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/graphql","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-ws-connect-channel` — subscribe to WebSocket topic channel

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Open wss:// socket cleanly and store status indicator.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_ws_channel","value":"live-updates"}`
- **Input Fields:**
  - `value` (Channel, shape: `rect`, placeholder: `live-updates`)

#### `u-db-ws-send-json` — send JSON frame over WebSocket

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Serialize safe JSON frame on active WebSocket instance.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","message":"Sent live channel message"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-sse-listen-stream` — connect Server-Sent Events feed

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Listen cleanly to EventSource stream updates.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/events","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-worker-route-call` — invoke edge Worker API route

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** POST/GET edge Worker JSON route with fallback state.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/worker/run","outputId":""}`
- **Input Fields:**
  - `endpoint` (Worker URL, shape: `wide`, placeholder: `/api/worker/run`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-kv-cache-get` — read key from edge KV endpoint

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Fetch JSON key value from edge KV API route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv/get","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-kv-cache-set` — write key to edge KV endpoint

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** Persist JSON entry into edge KV route cleanly.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/kv/set","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-signed-upload-put` — upload selected file via signed URL

- **Category:** `Cloud`
- **Color:** `auto`
- **Description:** PUT selected File object cleanly to presigned storage route.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/storage/presign","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-search-index-build` — index collection rows for search

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Build lowercase search lookup cache in memory.
- **Shape:** `stack`
- **Default Params:** `{"listName":"stories","outputId":""}`
- **Input Fields:**
  - `listName` (Collection, shape: `rect`, placeholder: `stories`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-search-index-query` — filter indexed records instantaneously

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Filter memory index against search box text with zero lag.
- **Shape:** `stack`
- **Default Params:** `{"listName":"stories","outputId":""}`
- **Input Fields:**
  - `inputId` (Input, shape: `chip`, placeholder: `input`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-seed-mock-to-state` — hydrate page from window.__KAALON_CMS__

- **Category:** `Data`
- **Color:** `auto`
- **Description:** Copy pre-seeded collection rows into state list cleanly.
- **Shape:** `stack`
- **Default Params:** `{"listName":"stories","outputId":""}`
- **Input Fields:**
  - `listName` (Slug, shape: `rect`, placeholder: `stories`)
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-snapshot-export-json` — download full local state as JSON

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Export active client state store cleanly to JSON file.
- **Shape:** `stack`
- **Default Params:** `{"format":"json","listName":"stateBackup"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-db-health-ping-ms` — measure endpoint round-trip latency

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Time fetch HEAD/GET and display latency in milliseconds.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/health","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-circuit-breaker-eval` — open fallback on 3 consecutive errors

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Switch to local cache when remote error counter >= 3.
- **Shape:** `stack`
- **Default Params:** `{"outputId":"","label":"Circuit Closed (Healthy)"}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-batch-submit` — submit multi-row batch API payload

- **Category:** `Network`
- **Color:** `auto`
- **Description:** Send pending record batch cleanly to /api/batch.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/batch","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-db-webhook-sign-post` — attach timestamp & signature to webhook

- **Category:** `Security`
- **Color:** `auto`
- **Description:** Add X-Kaalon-Timestamp header before webhook POST.
- **Shape:** `stack`
- **Default Params:** `{"endpoint":"/api/webhook","outputId":""}`
- **Input Fields:**
  - `outputId` (Output, shape: `chip`, placeholder: `output`)

#### `u-ui-palette-switch` — switch page color palette at runtime

- **Category:** `View`
- **Color:** `auto`
- **Description:** Swap CSS --kaalon-* tokens cleanly between dark and light palettes.
- **Shape:** `stack`
- **Default Params:** `{"bg":"#ffffff","ink":"#111827","accent":"#1a8917"}`
- **Input Fields:**
  - `bg` (BG, shape: `pill`, placeholder: `#ffffff`)
  - `ink` (Ink, shape: `pill`, placeholder: `#111827`)
  - `accent` (Accent, shape: `pill`, placeholder: `#1a8917`)

#### `u-ui-scrollbar-class-set` — switch scrollbar preset class live

- **Category:** `View`
- **Color:** `auto`
- **Description:** Apply custom scrollbar thickness/accent class onto root.
- **Shape:** `stack`
- **Default Params:** `{"className":"kaalon-sb-editorial","targetId":""}`
- **Input Fields:**
  - `className` (Class, shape: `rect`, placeholder: `kaalon-sb-editorial`)

#### `u-ui-toast-custom-fire` — show custom chrome toast notice

- **Category:** `View`
- **Color:** `auto`
- **Description:** Trigger window.KaalonChrome.toast with custom message & duration.
- **Shape:** `stack`
- **Default Params:** `{"message":"Action completed","targetId":""}`
- **Input Fields:**
  - `message` (Message, shape: `wide`, placeholder: `Action completed`)

#### `u-ui-dialog-confirm-run` — open custom modal dialog safely

- **Category:** `View`
- **Color:** `auto`
- **Description:** Call window.KaalonChrome.openDialog for accessible focus.
- **Shape:** `stack`
- **Default Params:** `{"dialogId":"custom-modal","targetId":""}`
- **Input Fields:**
  - `dialogId` (Dialog, shape: `chip`, placeholder: `element`)

#### `u-ui-drawer-toggle-side` — toggle slide-out navigation drawer

- **Category:** `View`
- **Color:** `auto`
- **Description:** Open or close mobile/tablet drawer panel cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","className":"is-drawer-open"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-ui-cmd-palette-open` — open site quick command search

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Focus quick search box or open search modal dialog.
- **Shape:** `stack`
- **Default Params:** `{"dialogId":"search-modal","targetId":""}`
- **Input Fields:**
  - `dialogId` (Modal, shape: `chip`, placeholder: `element`)

#### `u-ui-kbd-shortcut-bind` — handle "/" or Escape keyboard shortcut

- **Category:** `Control`
- **Color:** `auto`
- **Description:** Focus search bar on "/" key cleanly outside text inputs.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","key":"/"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `key` (Key, shape: `pill`, placeholder: `/`)

#### `u-ui-copy-code-block` — copy formatted code snippet to clipboard

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Write code box textContent cleanly and notify user.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","message":"Copied snippet"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-ui-reading-mode-size` — adjust long-form prose font size

- **Category:** `View`
- **Color:** `auto`
- **Description:** Step reading font size between 15px and 23px cleanly.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","delta":"1"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `delta` (+/- px, shape: `pill`, placeholder: `1`)

#### `u-ui-reading-bookmark` — save article/book to reading list

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Toggle slug inside localStorage reading list array.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","storageKey":"folio_bookmarks"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-ui-chapter-prev-next` — navigate previous or next chapter

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Step current chapter index safely within book chapters.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","step":"1"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `step` (Step, shape: `pill`, placeholder: `1`)

#### `u-ui-forum-sort-threads` — sort forum threads by votes or newest

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Reorder visible thread items cleanly by score.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","sortBy":"votes"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `sortBy` (Sort, shape: `rect`, placeholder: `votes`)

#### `u-ui-forum-filter-cat` — filter discussion list by category

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Show only threads matching clicked category tag.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","category":"All"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `category` (Category, shape: `rect`, placeholder: `All`)

#### `u-ui-comment-append-live` — append reader reply node safely

- **Category:** `Platform`
- **Color:** `auto`
- **Description:** Create comment DOM node cleanly with textContent (zero innerHTML).
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","author":"Reader"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `inputId` (Comment, shape: `chip`, placeholder: `input`)

#### `u-ui-audio-speed-cycle` — cycle audio playback rate (1x-2x)

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Advance audio playbackRate cleanly (1.0 -> 1.25 -> 1.5 -> 2.0).
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","rate":"1.25"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

#### `u-ui-video-chapter-seek` — jump media player to timestamp

- **Category:** `Media`
- **Color:** `auto`
- **Description:** Seek video/audio currentTime cleanly to configured second.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","seconds":"45"}`
- **Input Fields:**
  - `targetId` (Target, shape: `chip`, placeholder: `element`)
  - `seconds` (Sec, shape: `pill`, placeholder: `45`)

#### `u-ui-print-clean-view` — open clean printable view dialog

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Invoke window.print() cleanly for article or invoice.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"print"}`
- **Input Fields:** None

#### `u-ui-share-native-link` — share URL or copy link fallback

- **Category:** `Device`
- **Color:** `auto`
- **Description:** Use navigator.share with clean clipboard fallback notice.
- **Shape:** `stack`
- **Default Params:** `{"targetId":"","mode":"share"}`
- **Input Fields:** None

#### `u-ui-tab-remember-state` — persist active tab across reloads

- **Category:** `View`
- **Color:** `auto`
- **Description:** Save active tab slug into sessionStorage and restore.
- **Shape:** `stack`
- **Default Params:** `{"key":"kaalon_active_tab","value":"overview"}`
- **Input Fields:**
  - `value` (Tab, shape: `rect`, placeholder: `overview`)

#### `u-ui-custom-code-eval-safe` — dispatch custom DOM CustomEvent hook

- **Category:** `Source`
- **Color:** `auto`
- **Description:** Emit named CustomEvent safely on target element for custom JS.
- **Shape:** `stack`
- **Default Params:** `{"eventName":"kaalon:custom","targetId":""}`
- **Input Fields:**
  - `eventName` (Event, shape: `rect`, placeholder: `kaalon:custom`)
  - `targetId` (Target, shape: `chip`, placeholder: `element`)

