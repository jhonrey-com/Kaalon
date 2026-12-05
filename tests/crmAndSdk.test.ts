import { describe, expect, it } from 'vitest';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import {
  buildDefaultCustomPanelProject,
  restoreMissingPanelSlots,
  validateCustomPanelProject,
} from '../src/core/vpsPanelTemplate';
import {
  compileCrmInfraBundle,
  defaultCrmInfraConfig,
  sanitizeSqlIdent,
} from '../src/core/crmInfra';
import { compileBackendBundle } from '../src/core/backendExporter';
import { createEmptyProject, KaalonStore } from '../src/core/state';
import {
  buildScimUserPayload,
  createKaalonApiClient,
  createOfflineOutbox,
  evaluateSlaBreach,
  generateCustomObjectSql,
  generateTenantCoreSql,
  KaalonStateStore,
  openKaalonBytes,
  sealKaalonBytes,
  sha256Hex,
  signWebhookPayload,
  verifyWebhookSignature,
} from '../packages/kaalon-sdk/dist/index.js';

describe('Enterprise CRM Infrastructure', () => {
  it('sanitizes SQL identifiers safely', () => {
    expect(sanitizeSqlIdent('Customer Ticket! #1')).toBe('customer_ticket_1');
    expect(sanitizeSqlIdent('123bad_table')).toBe('t_123bad_table');
    expect(sanitizeSqlIdent('   ', 'fallback_tbl')).toBe('fallback_tbl');
    expect(sanitizeSqlIdent('a'.repeat(80)).length).toBeLessThanOrEqual(56);
  });

  it('generates PostgreSQL strict RLS core and custom object migrations plus server artifacts', () => {
    const cfg = defaultCrmInfraConfig();
    cfg.enabled = true;
    cfg.database = 'postgresql';
    cfg.multiTenantMode = 'strict-rls';
    cfg.customObjects = [
      {
        id: 'obj_sub',
        name: 'Subscription',
        tableName: 'crm_subscriptions',
        fields: [
          { name: 'plan_code', type: 'text', required: true },
          { name: 'seats', type: 'integer', required: true },
        ],
      },
    ];

    const files = compileCrmInfraBundle(cfg, 'EnterpriseCRM');
    expect(files['db/migrations/001_tenant_core.sql']).toContain('ENABLE ROW LEVEL SECURITY');
    expect(files['db/migrations/001_tenant_core.sql']).toContain('CREATE POLICY tenant_isolation');
    expect(files['db/migrations/002_custom_objects.sql']).toContain('CREATE TABLE IF NOT EXISTS');
    expect(files['db/migrations/002_custom_objects.sql']).toContain('crm_subscriptions');
    expect(files['db/migrations/002_custom_objects.sql']).toContain('plan_code TEXT NOT NULL');
    expect(files['server/crm/tenantMiddleware.ts']).toContain('app.current_org_id');
    expect(files['server/crm/samlScimRouter.ts']).toContain('timingSafeEqual');
    expect(files['server/crm/slaWorker.ts']).toContain('findBreachedTickets');
    expect(files['server/crm/slaWorker.ts']).toContain('SLA_SCAN_SQL');
    expect(files['server/crm/mailRouter.ts']).toContain('List-Unsubscribe');
    expect(files['server/crm/apiRoutes.ts']).toBeTruthy();
    expect(files['server/crm/docker-compose.crm.yml']).toContain('postgres:');
    expect(files['server/crm/.env.crm.example']).toContain('PAYMENT_WEBHOOK_SECRET');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('crm_roles');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('crm_territories');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('crm_currencies');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('shop_products');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('shop_orders');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('saas_subscriptions');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('ENABLE ROW LEVEL SECURITY');
    expect(files['server/crm/workflowEngine.ts']).toContain('evaluateWorkflowRules');
    expect(files['server/crm/workflowEngine.ts']).not.toContain('eval(');
    expect(files['server/crm/commerceRouter.ts']).toContain('recalculateOrderTotalsCents');
    expect(files['server/crm/commerceRouter.ts']).toContain('verifyPaymentWebhookHmac');
  });

  it('generates MySQL tenant views when mysql database is selected', () => {
    const cfg = defaultCrmInfraConfig();
    cfg.enabled = true;
    cfg.database = 'mysql';
    cfg.multiTenantMode = 'strict-rls';
    cfg.customObjects = [
      {
        id: 'obj_deal',
        name: 'Deal',
        tableName: 'crm_deals',
        fields: [{ name: 'amount_cents', type: 'integer', required: false }],
      },
    ];

    const files = compileCrmInfraBundle(cfg, 'MySqlCRM');
    expect(files['db/migrations/001_tenant_core.sql']).toContain('v_tenant_tickets');
    expect(files['db/migrations/002_custom_objects.sql']).toContain('v_tenant_crm_deals');
    expect(files['db/migrations/003_enterprise_crm_commerce.sql']).toContain('v_tenant_shop_orders');
  });

  it('provides Atlas Enterprise CRM and Helix Global Enterprise certified templates', () => {
    const atlas = CERTIFIED_TEMPLATES.find((t) => t.id === 'atlas-crm');
    const helix = CERTIFIED_TEMPLATES.find((t) => t.id === 'helix-enterprise');
    expect(atlas).toBeDefined();
    expect(helix).toBeDefined();
    const atlasProj = atlas!.build();
    const helixProj = helix!.build();
    expect(atlasProj.pages.length).toBe(4);
    expect(atlasProj.crmInfra?.enabled).toBe(true);
    expect(helixProj.pages.length).toBe(4);
  });

  it('validates and restores mandatory slots in custom VPS panel templates', () => {
    const project = buildDefaultCustomPanelProject();
    const valid = validateCustomPanelProject(project);
    expect(valid.valid).toBe(true);
    expect(valid.missingSlots).toEqual([]);

    const broken = structuredClone(project);
    broken.pages[0].root.children = [];
    const invalid = validateCustomPanelProject(broken);
    expect(invalid.valid).toBe(false);
    expect(invalid.missingSlots.length).toBe(9);

    const repaired = restoreMissingPanelSlots(broken);
    expect(validateCustomPanelProject(repaired).valid).toBe(true);
  });

  it('wires CRM infrastructure artifacts into compileBackendBundle when enabled in store', () => {
    const store = new KaalonStore(createEmptyProject('CrmExportApp'));
    const cfg = defaultCrmInfraConfig();
    cfg.enabled = true;
    store.setCrmInfraConfig(cfg);

    const bundle = compileBackendBundle(store.getState().project, 'node-express');
    expect(bundle['db/migrations/001_tenant_core.sql']).toContain('ENABLE ROW LEVEL SECURITY');
    expect(bundle['server/crm/slaWorker.ts']).toBeTruthy();
    expect(bundle['server.mjs']).toBeTruthy();
  });
});

describe('kaalon-sdk runtime, API, crypto, and CRM DDL', () => {
  it('supports KaalonStateStore subscriptions and OfflineOutbox queueing/flushing', async () => {
    const store = new KaalonStateStore({ tenantId: 'org_1', count: 0 });
    let seenCount = 0;
    const unsub = store.subscribe((next) => {
      seenCount = next.count;
    });
    store.set({ count: 3 });
    expect(store.get()).toEqual({ tenantId: 'org_1', count: 3 });
    expect(seenCount).toBe(3);
    unsub();

    const sentUrls: string[] = [];
    const outbox = createOfflineOutbox('test.outbox', async (url) => {
      sentUrls.push(url);
      return new Response('{"ok":true}', { status: 200 });
    });
    outbox.enqueue('/api/crm/tickets', 'POST', { subject: 'SSO check' });
    expect(outbox.list().length).toBe(1);
    const flushRes = await outbox.flush();
    expect(flushRes.sent).toBe(1);
    expect(flushRes.remaining).toBe(0);
    expect(sentUrls).toEqual(['/api/crm/tickets']);
  });

  it('sends tenant header in createKaalonApiClient, verifies HMAC signatures, and builds SCIM payloads', async () => {
    let capturedHeader = '';
    const client = createKaalonApiClient({
      baseUrl: 'https://crm.example.com/',
      tenantId: 'tenant-abc',
      tenantHeader: 'X-Tenant-Id',
      bearerToken: 'tok_demo',
      fetcher: (async (_url, init) => {
        const headers = new Headers(init?.headers);
        capturedHeader = headers.get('X-Tenant-Id') ?? '';
        return new Response(JSON.stringify({ items: [], total: 0, page: 1, pageSize: 10 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }) as typeof fetch,
    });

    const page = await client.list('/api/crm/tickets', 1, 10);
    expect(page.total).toBe(0);
    expect(capturedHeader).toBe('tenant-abc');

    const body = '{"event":"ticket.breached","id":"t1"}';
    const sig = await signWebhookPayload(body, 'whsec_test_123');
    expect(await verifyWebhookSignature(body, 'whsec_test_123', sig)).toBe(true);
    expect(await verifyWebhookSignature(body, 'wrong_secret', sig)).toBe(false);

    const scim = buildScimUserPayload({
      externalId: 'ext-42',
      email: 'Alice@Example.com',
      displayName: 'Alice Example',
    });
    expect(scim.userName).toBe('alice@example.com');
    expect(scim.schemas).toContain('urn:ietf:params:scim:schemas:core:2.0:User');
  });

  it('seals and opens KAALON01 AES-256-GCM envelopes and computes SHA-256', async () => {
    const hash = await sha256Hex('kaalon-sdk');
    expect(hash).toHaveLength(64);

    const payload = new TextEncoder().encode(JSON.stringify({ manifest: { name: 'SecTest' }, pages: [] }));
    const sealed = await sealKaalonBytes(payload, 'correct-horse-battery');
    expect(new TextDecoder().decode(sealed.subarray(0, 8))).toBe('KAALON01');

    const opened = await openKaalonBytes(sealed, 'correct-horse-battery');
    expect(new TextDecoder().decode(opened)).toContain('SecTest');
    await expect(openKaalonBytes(sealed, 'bad-passphrase')).rejects.toThrow();
  });

  it('generates SQL DDL and evaluates SLA breaches in kaalon-sdk/crm', () => {
    const pgSql = generateTenantCoreSql('postgresql');
    expect(pgSql).toContain('ENABLE ROW LEVEL SECURITY');
    const mysqlSql = generateTenantCoreSql('mysql');
    expect(mysqlSql).toContain('v_tenant_tickets');

    const customSql = generateCustomObjectSql(
      {
        tableName: 'Contract Record',
        fields: [{ name: 'Value Cents', type: 'integer', required: true }],
      },
      'postgresql',
    );
    expect(customSql).toContain('CREATE TABLE IF NOT EXISTS contract_record');
    expect(customSql).toContain('value_cents BIGINT NOT NULL');

    const now = Date.parse('2026-12-01T12:00:00Z');
    expect(evaluateSlaBreach({ status: 'open', slaDueAt: '2026-12-01T11:30:00Z' }, now)).toBe(true);
    expect(evaluateSlaBreach({ status: 'closed', slaDueAt: '2026-12-01T11:30:00Z' }, now)).toBe(false);
  });
});
