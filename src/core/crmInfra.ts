import type { CrmCustomFieldType, CrmCustomObjectDef, CrmInfraConfig } from './types';

export function sanitizeSqlIdent(raw: string, fallback = 'item'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `t_${cleaned}` : cleaned.slice(0, 56);
}

export function defaultCrmInfraConfig(): CrmInfraConfig {
  return {
    enabled: false,
    database: 'postgresql',
    multiTenantMode: 'strict-rls',
    tenantHeader: 'X-Tenant-Id',
    samlEnabled: true,
    samlEntityId: 'https://crm.example.com/saml/metadata',
    samlAcsUrl: 'https://crm.example.com/saml/acs',
    scimEnabled: true,
    scimEndpointPath: '/scim/v2',
    slaWorkerEnabled: true,
    slaCronExpr: '*/5 * * * *',
    slaEscalationMinutesP1: 15,
    slaEscalationMinutesP2: 120,
    slaEscalationMinutesP3: 480,
    mailEnabled: true,
    mailProvider: 'smtp',
    mailFromAddress: 'notifications@example.com',
    mailRatePerMinute: 1200,
    rbacTerritoriesEnabled: true,
    formulasWorkflowsEnabled: true,
    multiCurrencyEnabled: true,
    commerceBillingEnabled: true,
    customObjects: [
      {
        id: 'cobj-accounts',
        name: 'Account',
        tableName: 'crm_accounts',
        description: 'Organization accounts owned per tenant.',
        fields: [
          { name: 'company_name', type: 'text', required: true, indexed: true },
          { name: 'domain', type: 'text', required: false, indexed: true },
          { name: 'arr_cents', type: 'integer', required: false, indexed: false },
          { name: 'tier', type: 'text', required: true, indexed: true },
          { name: 'renewal_date', type: 'timestamptz', required: false, indexed: true },
        ],
      },
      {
        id: 'cobj-deals',
        name: 'Deal',
        tableName: 'crm_deals',
        description: 'Sales pipeline opportunities and stage values.',
        fields: [
          { name: 'title', type: 'text', required: true, indexed: false },
          { name: 'stage', type: 'text', required: true, indexed: true },
          { name: 'amount_cents', type: 'integer', required: true, indexed: false },
          { name: 'close_date', type: 'timestamptz', required: false, indexed: true },
          { name: 'metadata', type: 'jsonb', required: false, indexed: false },
        ],
      },
    ],
  };
}

function sqlColumnType(fieldType: CrmCustomFieldType, db: 'postgresql' | 'mysql'): string {
  switch (fieldType) {
    case 'text':
      return db === 'postgresql' ? 'TEXT' : 'VARCHAR(512)';
    case 'integer':
      return 'BIGINT';
    case 'numeric':
      return 'NUMERIC(18, 4)';
    case 'boolean':
      return db === 'postgresql' ? 'BOOLEAN' : 'TINYINT(1)';
    case 'timestamptz':
      return db === 'postgresql' ? 'TIMESTAMPTZ' : 'DATETIME(6)';
    case 'uuid':
      return db === 'postgresql' ? 'UUID' : 'CHAR(36)';
    case 'jsonb':
      return db === 'postgresql' ? 'JSONB' : 'JSON';
  }
}

export function generateTenantCoreSql(cfg: CrmInfraConfig): string {
  if (cfg.database === 'mysql') {
    return [
      '-- Kaalon Enterprise CRM Core Schema (MySQL 8+ Multi-Tenant)',
      'CREATE TABLE IF NOT EXISTS crm_organizations (',
      '  id CHAR(36) NOT NULL PRIMARY KEY,',
      '  slug VARCHAR(120) NOT NULL UNIQUE,',
      '  name VARCHAR(255) NOT NULL,',
      '  plan_tier VARCHAR(64) NOT NULL DEFAULT \'enterprise\',',
      '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
      '',
      'CREATE TABLE IF NOT EXISTS crm_users (',
      '  id CHAR(36) NOT NULL PRIMARY KEY,',
      '  org_id CHAR(36) NOT NULL,',
      '  external_scim_id VARCHAR(191),',
      '  email VARCHAR(255) NOT NULL,',
      '  role VARCHAR(48) NOT NULL DEFAULT \'member\',',
      '  active TINYINT(1) NOT NULL DEFAULT 1,',
      '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),',
      '  UNIQUE KEY uq_crm_users_org_email (org_id, email),',
      '  KEY idx_crm_users_org (org_id),',
      '  CONSTRAINT fk_crm_users_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE',
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
      '',
      'CREATE TABLE IF NOT EXISTS crm_tickets (',
      '  id CHAR(36) NOT NULL PRIMARY KEY,',
      '  org_id CHAR(36) NOT NULL,',
      '  requester_email VARCHAR(255) NOT NULL,',
      '  subject VARCHAR(255) NOT NULL,',
      '  priority ENUM(\'P1\', \'P2\', \'P3\') NOT NULL DEFAULT \'P2\',',
      '  status VARCHAR(32) NOT NULL DEFAULT \'open\',',
      '  sla_due_at DATETIME(6) NOT NULL,',
      '  breached TINYINT(1) NOT NULL DEFAULT 0,',
      '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),',
      '  KEY idx_crm_tickets_sla (org_id, status, breached, sla_due_at),',
      '  CONSTRAINT fk_crm_tickets_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE',
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
      '',
      'CREATE TABLE IF NOT EXISTS crm_sla_events (',
      '  id CHAR(36) NOT NULL PRIMARY KEY,',
      '  org_id CHAR(36) NOT NULL,',
      '  ticket_id CHAR(36) NOT NULL,',
      '  event_type VARCHAR(48) NOT NULL,',
      '  escalated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),',
      '  UNIQUE KEY uq_sla_once (ticket_id, event_type),',
      '  KEY idx_sla_org (org_id)',
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
      '',
      'CREATE TABLE IF NOT EXISTS crm_mail_queue (',
      '  id CHAR(36) NOT NULL PRIMARY KEY,',
      '  org_id CHAR(36) NOT NULL,',
      '  recipient VARCHAR(255) NOT NULL,',
      '  template_key VARCHAR(120) NOT NULL,',
      '  payload JSON NOT NULL,',
      '  status VARCHAR(32) NOT NULL DEFAULT \'queued\',',
      '  attempts INT NOT NULL DEFAULT 0,',
      '  next_retry_at DATETIME(6) NULL,',
      '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),',
      '  KEY idx_mail_status (status, next_retry_at, org_id)',
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;',
      '',
      '-- Tenant-scoped SQL view relying on SET @app_current_org_id per pooled transaction',
      'CREATE OR REPLACE VIEW v_tenant_tickets AS',
      '  SELECT * FROM crm_tickets WHERE org_id = @app_current_org_id;',
      'CREATE OR REPLACE VIEW v_tenant_users AS',
      '  SELECT * FROM crm_users WHERE org_id = @app_current_org_id;',
    ].join('\n');
  }

  return [
    '-- Kaalon Enterprise CRM Core Schema (PostgreSQL + Strict Row-Level Security)',
    'CREATE EXTENSION IF NOT EXISTS pgcrypto;',
    '',
    'CREATE TABLE IF NOT EXISTS crm_organizations (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  slug TEXT NOT NULL UNIQUE,',
    '  name TEXT NOT NULL,',
    '  plan_tier TEXT NOT NULL DEFAULT \'enterprise\',',
    '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
    ');',
    '',
    'CREATE TABLE IF NOT EXISTS crm_users (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,',
    '  external_scim_id TEXT,',
    '  email TEXT NOT NULL,',
    '  role TEXT NOT NULL DEFAULT \'member\',',
    '  active BOOLEAN NOT NULL DEFAULT true,',
    '  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),',
    '  UNIQUE (org_id, email)',
    ');',
    'CREATE INDEX IF NOT EXISTS idx_crm_users_org ON crm_users (org_id);',
    'ALTER TABLE crm_users ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE crm_users FORCE ROW LEVEL SECURITY;',
    'DROP POLICY IF EXISTS tenant_isolation ON crm_users;',
    'CREATE POLICY tenant_isolation ON crm_users USING (org_id = current_setting(\'app.current_org_id\', true)::uuid) WITH CHECK (org_id = current_setting(\'app.current_org_id\', true)::uuid);',
    '',
    'CREATE TABLE IF NOT EXISTS crm_tickets (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,',
    '  requester_email TEXT NOT NULL,',
    '  subject TEXT NOT NULL,',
    '  priority TEXT NOT NULL DEFAULT \'P2\' CHECK (priority IN (\'P1\', \'P2\', \'P3\')),',
    '  status TEXT NOT NULL DEFAULT \'open\',',
    '  sla_due_at TIMESTAMPTZ NOT NULL,',
    '  breached BOOLEAN NOT NULL DEFAULT false,',
    '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
    ');',
    'CREATE INDEX IF NOT EXISTS idx_crm_tickets_sla ON crm_tickets (org_id, status, breached, sla_due_at);',
    'ALTER TABLE crm_tickets ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE crm_tickets FORCE ROW LEVEL SECURITY;',
    'DROP POLICY IF EXISTS tenant_isolation ON crm_tickets;',
    'CREATE POLICY tenant_isolation ON crm_tickets USING (org_id = current_setting(\'app.current_org_id\', true)::uuid) WITH CHECK (org_id = current_setting(\'app.current_org_id\', true)::uuid);',
    '',
    'CREATE TABLE IF NOT EXISTS crm_sla_events (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,',
    '  ticket_id UUID NOT NULL REFERENCES crm_tickets(id) ON DELETE CASCADE,',
    '  event_type TEXT NOT NULL,',
    '  escalated_at TIMESTAMPTZ NOT NULL DEFAULT now(),',
    '  UNIQUE (ticket_id, event_type)',
    ');',
    'ALTER TABLE crm_sla_events ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE crm_sla_events FORCE ROW LEVEL SECURITY;',
    'DROP POLICY IF EXISTS tenant_isolation ON crm_sla_events;',
    'CREATE POLICY tenant_isolation ON crm_sla_events USING (org_id = current_setting(\'app.current_org_id\', true)::uuid) WITH CHECK (org_id = current_setting(\'app.current_org_id\', true)::uuid);',
    '',
    'CREATE TABLE IF NOT EXISTS crm_mail_queue (',
    '  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),',
    '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE,',
    '  recipient TEXT NOT NULL,',
    '  template_key TEXT NOT NULL,',
    '  payload JSONB NOT NULL DEFAULT \'{}\'::jsonb,',
    '  status TEXT NOT NULL DEFAULT \'queued\',',
    '  attempts INTEGER NOT NULL DEFAULT 0,',
    '  next_retry_at TIMESTAMPTZ,',
    '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
    ');',
    'CREATE INDEX IF NOT EXISTS idx_crm_mail_due ON crm_mail_queue (status, next_retry_at, org_id);',
    'ALTER TABLE crm_mail_queue ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE crm_mail_queue FORCE ROW LEVEL SECURITY;',
    'DROP POLICY IF EXISTS tenant_isolation ON crm_mail_queue;',
    'CREATE POLICY tenant_isolation ON crm_mail_queue USING (org_id = current_setting(\'app.current_org_id\', true)::uuid) WITH CHECK (org_id = current_setting(\'app.current_org_id\', true)::uuid);',
  ].join('\n');
}

export function generateCustomObjectMigrationSql(
  objects: CrmCustomObjectDef[],
  db: 'postgresql' | 'mysql'
): string {
  if (objects.length === 0) {
    return `-- No custom objects configured (${db})\n`;
  }
  const chunks: string[] = [`-- Kaalon Custom Object Schema Migrations (${db})`];
  for (const obj of objects) {
    const tbl = sanitizeSqlIdent(obj.tableName || obj.name, 'custom_object');
    const cols: string[] =
      db === 'postgresql'
        ? [
            '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
            '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
          ]
        : [
            '  id CHAR(36) NOT NULL PRIMARY KEY',
            '  org_id CHAR(36) NOT NULL',
          ];

    const idxStmts: string[] = [];
    for (const f of obj.fields) {
      const col = sanitizeSqlIdent(f.name, 'field');
      const typ = sqlColumnType(f.type, db);
      cols.push(`  ${col} ${typ}${f.required ? ' NOT NULL' : ''}`);
      if (f.indexed) {
        if (db === 'postgresql') {
          idxStmts.push(`CREATE INDEX IF NOT EXISTS idx_${tbl}_${col} ON ${tbl} (org_id, ${col});`);
        } else {
          cols.push(`  KEY idx_${tbl}_${col} (org_id, ${col})`);
        }
      }
    }

    if (db === 'postgresql') {
      cols.push('  created_at TIMESTAMPTZ NOT NULL DEFAULT now()');
      cols.push('  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()');
      chunks.push(`CREATE TABLE IF NOT EXISTS ${tbl} (\n${cols.join(',\n')}\n);`);
      chunks.push(`CREATE INDEX IF NOT EXISTS idx_${tbl}_org ON ${tbl} (org_id);`);
      chunks.push(...idxStmts);
      chunks.push(`ALTER TABLE ${tbl} ENABLE ROW LEVEL SECURITY;`);
      chunks.push(`ALTER TABLE ${tbl} FORCE ROW LEVEL SECURITY;`);
      chunks.push(`DROP POLICY IF EXISTS tenant_isolation ON ${tbl};`);
      chunks.push(
        `CREATE POLICY tenant_isolation ON ${tbl} USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);`
      );
    } else {
      cols.push('  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)');
      cols.push('  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)');
      cols.push('  KEY idx_org (org_id)');
      cols.push(`  CONSTRAINT fk_${tbl}_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE`);
      chunks.push(`CREATE TABLE IF NOT EXISTS ${tbl} (\n${cols.join(',\n')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
      chunks.push(`CREATE OR REPLACE VIEW v_tenant_${tbl} AS SELECT * FROM ${tbl} WHERE org_id = @app_current_org_id;`);
    }
    chunks.push('');
  }
  return chunks.join('\n');
}

export function generateEnterpriseModulesSql(cfg: CrmInfraConfig): string {
  const db = cfg.database;
  const isPg = db === 'postgresql';
  const chunks: string[] = [
    `-- Kaalon Enterprise CRM, Forecasting & Commerce Schema (${isPg ? 'PostgreSQL 16 Strict RLS' : 'MySQL 8.4 Tenant Views'})`,
  ];

  const wrapTable = (name: string, columnsPg: string[], columnsMy: string[]): void => {
    if (isPg) {
      chunks.push(`CREATE TABLE IF NOT EXISTS ${name} (\n${columnsPg.join(',\n')}\n);`);
      chunks.push(`CREATE INDEX IF NOT EXISTS idx_${name}_org ON ${name} (org_id);`);
      chunks.push(`ALTER TABLE ${name} ENABLE ROW LEVEL SECURITY;`);
      chunks.push(`ALTER TABLE ${name} FORCE ROW LEVEL SECURITY;`);
      chunks.push(`DROP POLICY IF EXISTS tenant_isolation ON ${name};`);
      chunks.push(
        `CREATE POLICY tenant_isolation ON ${name} USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);`
      );
    } else {
      chunks.push(
        `CREATE TABLE IF NOT EXISTS ${name} (\n${columnsMy.join(',\n')},\n  KEY idx_org (org_id),\n  CONSTRAINT fk_${name}_org FOREIGN KEY (org_id) REFERENCES crm_organizations(id) ON DELETE CASCADE\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`
      );
      chunks.push(`CREATE OR REPLACE VIEW v_tenant_${name} AS SELECT * FROM ${name} WHERE org_id = @app_current_org_id;`);
    }
    chunks.push('');
  };

  if (cfg.rbacTerritoriesEnabled !== false) {
    wrapTable(
      'crm_roles',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  name TEXT NOT NULL',
        '  parent_role_id UUID REFERENCES crm_roles(id) ON DELETE SET NULL',
        "  permissions JSONB NOT NULL DEFAULT '{}'::jsonb",
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  name VARCHAR(120) NOT NULL',
        '  parent_role_id CHAR(36)',
        '  permissions JSON NOT NULL',
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'crm_territories',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  code TEXT NOT NULL',
        '  region_name TEXT NOT NULL',
        '  parent_territory_id UUID REFERENCES crm_territories(id) ON DELETE SET NULL',
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  code VARCHAR(64) NOT NULL',
        '  region_name VARCHAR(191) NOT NULL',
        '  parent_territory_id CHAR(36)',
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'crm_record_shares',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  object_table TEXT NOT NULL',
        '  record_id UUID NOT NULL',
        '  subject_type TEXT NOT NULL',
        '  subject_id UUID NOT NULL',
        "  access_level TEXT NOT NULL DEFAULT 'read'",
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  object_table VARCHAR(64) NOT NULL',
        '  record_id CHAR(36) NOT NULL',
        '  subject_type VARCHAR(32) NOT NULL',
        '  subject_id CHAR(36) NOT NULL',
        "  access_level VARCHAR(16) NOT NULL DEFAULT 'read'",
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
  }

  if (cfg.multiCurrencyEnabled !== false) {
    wrapTable(
      'crm_currencies',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  iso_code TEXT NOT NULL',
        '  rate_to_base NUMERIC(18, 6) NOT NULL DEFAULT 1.000000',
        '  is_base BOOLEAN NOT NULL DEFAULT false',
        '  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  iso_code CHAR(3) NOT NULL',
        '  rate_to_base DECIMAL(18, 6) NOT NULL DEFAULT 1.000000',
        '  is_base TINYINT(1) NOT NULL DEFAULT 0',
        '  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'crm_pipeline_stages',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  name TEXT NOT NULL',
        '  sort_order INT NOT NULL DEFAULT 0',
        '  probability_pct INT NOT NULL DEFAULT 10',
        '  is_closed BOOLEAN NOT NULL DEFAULT false',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  name VARCHAR(120) NOT NULL',
        '  sort_order INT NOT NULL DEFAULT 0',
        '  probability_pct INT NOT NULL DEFAULT 10',
        '  is_closed TINYINT(1) NOT NULL DEFAULT 0',
      ]
    );
    wrapTable(
      'crm_forecasts',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  period_label TEXT NOT NULL',
        "  currency_code TEXT NOT NULL DEFAULT 'USD'",
        '  committed_cents BIGINT NOT NULL DEFAULT 0',
        '  best_case_cents BIGINT NOT NULL DEFAULT 0',
        '  closed_won_cents BIGINT NOT NULL DEFAULT 0',
        '  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  period_label VARCHAR(48) NOT NULL',
        "  currency_code CHAR(3) NOT NULL DEFAULT 'USD'",
        '  committed_cents BIGINT NOT NULL DEFAULT 0',
        '  best_case_cents BIGINT NOT NULL DEFAULT 0',
        '  closed_won_cents BIGINT NOT NULL DEFAULT 0',
        '  updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)',
      ]
    );
  }

  if (cfg.commerceBillingEnabled !== false) {
    wrapTable(
      'shop_products',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  sku TEXT NOT NULL',
        '  title TEXT NOT NULL',
        '  unit_price_cents BIGINT NOT NULL DEFAULT 0',
        "  currency_code TEXT NOT NULL DEFAULT 'USD'",
        '  stock_qty INT NOT NULL DEFAULT 0',
        '  active BOOLEAN NOT NULL DEFAULT true',
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  sku VARCHAR(96) NOT NULL',
        '  title VARCHAR(255) NOT NULL',
        '  unit_price_cents BIGINT NOT NULL DEFAULT 0',
        "  currency_code CHAR(3) NOT NULL DEFAULT 'USD'",
        '  stock_qty INT NOT NULL DEFAULT 0',
        '  active TINYINT(1) NOT NULL DEFAULT 1',
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'shop_orders',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  customer_email TEXT NOT NULL',
        "  status TEXT NOT NULL DEFAULT 'pending'",
        '  subtotal_cents BIGINT NOT NULL DEFAULT 0',
        '  tax_cents BIGINT NOT NULL DEFAULT 0',
        '  total_cents BIGINT NOT NULL DEFAULT 0',
        "  currency_code TEXT NOT NULL DEFAULT 'USD'",
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  customer_email VARCHAR(255) NOT NULL',
        "  status VARCHAR(32) NOT NULL DEFAULT 'pending'",
        '  subtotal_cents BIGINT NOT NULL DEFAULT 0',
        '  tax_cents BIGINT NOT NULL DEFAULT 0',
        '  total_cents BIGINT NOT NULL DEFAULT 0',
        "  currency_code CHAR(3) NOT NULL DEFAULT 'USD'",
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'shop_order_items',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  order_id UUID NOT NULL REFERENCES shop_orders(id) ON DELETE CASCADE',
        '  product_id UUID NOT NULL REFERENCES shop_products(id) ON DELETE RESTRICT',
        '  quantity INT NOT NULL DEFAULT 1',
        '  unit_price_cents BIGINT NOT NULL DEFAULT 0',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  order_id CHAR(36) NOT NULL',
        '  product_id CHAR(36) NOT NULL',
        '  quantity INT NOT NULL DEFAULT 1',
        '  unit_price_cents BIGINT NOT NULL DEFAULT 0',
      ]
    );
    wrapTable(
      'saas_subscriptions',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  plan_code TEXT NOT NULL',
        "  status TEXT NOT NULL DEFAULT 'active'",
        '  seat_limit INT NOT NULL DEFAULT 5',
        '  current_period_end TIMESTAMPTZ NOT NULL',
        '  created_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  plan_code VARCHAR(64) NOT NULL',
        "  status VARCHAR(32) NOT NULL DEFAULT 'active'",
        '  seat_limit INT NOT NULL DEFAULT 5',
        '  current_period_end DATETIME(6) NOT NULL',
        '  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
    wrapTable(
      'billing_webhook_events',
      [
        '  id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
        '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE',
        '  provider_event_id TEXT NOT NULL',
        '  event_type TEXT NOT NULL',
        '  payload JSONB NOT NULL',
        '  received_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      ],
      [
        '  id CHAR(36) NOT NULL PRIMARY KEY',
        '  org_id CHAR(36) NOT NULL',
        '  provider_event_id VARCHAR(191) NOT NULL',
        '  event_type VARCHAR(120) NOT NULL',
        '  payload JSON NOT NULL',
        '  received_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)',
      ]
    );
  }

  return chunks.join('\n');
}

export function compileCrmInfraBundle(
  rawCfg: CrmInfraConfig | undefined,
  projectName = 'Kaalon CRM'
): Record<string, string> {
  const cfg = rawCfg ?? defaultCrmInfraConfig();
  const safeHeader = (cfg.tenantHeader || 'X-Tenant-Id').replace(/[^A-Za-z0-9-]/g, '');
  const isPg = cfg.database === 'postgresql';

  const tenantMiddlewareTs = [
    '// Kaalon Multi-Tenant Isolation Middleware',
    'export interface TenantContext { orgId: string; actorId?: string; roles: string[] }',
    'export interface DbSession { query: (sql: string, params?: unknown[]) => Promise<unknown> }',
    '',
    'const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;',
    '',
    `export function resolveVerifiedTenantId(headers: Record<string, string | undefined>, claimOrgId?: string): string {`,
    `  const headerVal = headers['${safeHeader.toLowerCase()}'] ?? headers['${safeHeader}'];`,
    '  const candidate = (claimOrgId || headerVal || \'\').trim();',
    '  if (!UUID_RE.test(candidate)) throw new Error(\'Missing or invalid tenant UUID\');',
    '  if (claimOrgId && headerVal && claimOrgId !== headerVal) throw new Error(\'Tenant claim mismatch\');',
    '  return candidate;',
    '}',
    '',
    'export async function withTenantTransaction<T>(',
    '  db: DbSession,',
    '  orgId: string,',
    '  fn: (session: DbSession) => Promise<T>',
    '): Promise<T> {',
    '  if (!UUID_RE.test(orgId)) throw new Error(\'Invalid orgId UUID\');',
    '  await db.query(\'BEGIN\');',
    '  try {',
    isPg
      ? '    await db.query(\'SELECT set_config($1, $2, true)\', [\'app.current_org_id\', orgId]);'
      : '    await db.query(\'SET @app_current_org_id = ?\', [orgId]);',
    '    const out = await fn(db);',
    '    await db.query(\'COMMIT\');',
    '    return out;',
    '  } catch (err) {',
    '    await db.query(\'ROLLBACK\');',
    '    throw err;',
    '  }',
    '}',
  ].join('\n');

  const samlScimTs = [
    '// Kaalon SAML 2.0 Assertion & SCIM 2.0 Provisioning Handlers',
    "import { timingSafeEqual } from 'node:crypto';",
    '',
    'export function verifyScimBearer(authHeader: string | undefined, expectedToken: string): boolean {',
    '  if (!expectedToken || !authHeader?.startsWith(\'Bearer \')) return false;',
    '  const got = Buffer.from(authHeader.slice(7).trim(), \'utf8\');',
    '  const exp = Buffer.from(expectedToken, \'utf8\');',
    '  return got.length === exp.length && timingSafeEqual(got, exp);',
    '}',
    '',
    'export function buildSamlMetadataXml(): string {',
    `  const entity = '${cfg.samlEntityId.replace(/'/g, '')}';`,
    `  const acs = '${cfg.samlAcsUrl.replace(/'/g, '')}';`,
    '  return `<?xml version="1.0"?>\\n<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${entity}">\\n  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">\\n    <AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${acs}" index="1"/>\\n  </SPSSODescriptor>\\n</EntityDescriptor>`;',
    '}',
    '',
    'export interface ScimUserResource { id?: string; userName: string; active?: boolean; emails?: { value: string; primary?: boolean }[] }',
    'export function normalizeScimUser(body: ScimUserResource): { email: string; externalId: string; active: boolean } {',
    '  const primaryEmail = body.emails?.find((e) => e.primary)?.value ?? body.emails?.[0]?.value ?? body.userName;',
    '  return { email: primaryEmail.trim().toLowerCase(), externalId: (body.id || body.userName).trim(), active: body.active !== false };',
    '}',
  ].join('\n');

  const slaWorkerTs = [
    `// Background Cron SLA Escalation Worker (${cfg.slaCronExpr})`,
    `export const SLA_WINDOWS_MIN = { P1: ${cfg.slaEscalationMinutesP1}, P2: ${cfg.slaEscalationMinutesP2}, P3: ${cfg.slaEscalationMinutesP3} } as const;`,
    '',
    'export interface TicketRecord { id: string; org_id: string; priority: \'P1\' | \'P2\' | \'P3\'; status: string; sla_due_at: string; breached: boolean }',
    'export function findBreachedTickets(tickets: TicketRecord[], nowMs = Date.now()): TicketRecord[] {',
    '  return tickets.filter((t) => !t.breached && t.status !== \'closed\' && Date.parse(t.sla_due_at) <= nowMs);',
    '}',
    '',
    'export const SLA_SCAN_SQL = `',
    isPg
      ? '  SELECT id, org_id, priority, requester_email, subject FROM crm_tickets WHERE breached = false AND status <> \'closed\' AND sla_due_at <= now() FOR UPDATE SKIP LOCKED LIMIT 100'
      : '  SELECT id, org_id, priority, requester_email, subject FROM crm_tickets WHERE breached = 0 AND status <> \'closed\' AND sla_due_at <= NOW() LIMIT 100 FOR UPDATE SKIP LOCKED',
    '`;',
    '',
    'export const SLA_RECORD_BREACH_SQL = `',
    isPg
      ? '  INSERT INTO crm_sla_events (org_id, ticket_id, event_type) VALUES ($1, $2, \'breach_escalated\') ON CONFLICT (ticket_id, event_type) DO NOTHING'
      : '  INSERT IGNORE INTO crm_sla_events (id, org_id, ticket_id, event_type) VALUES (UUID(), ?, ?, \'breach_escalated\')',
    '`;',
  ].join('\n');

  const mailRouterTs = [
    `// Bulk Transactional Mail Router (provider: ${cfg.mailProvider}, rateLimit: ${cfg.mailRatePerMinute}/min)`,
    'export interface MailJob { orgId: string; to: string; subject: string; text: string; listUnsubscribeUrl: string }',
    '',
    'export class TokenBucketRateLimiter {',
    '  private tokens: number;',
    '  private lastRefill = Date.now();',
    `  constructor(private readonly maxPerMinute = ${Math.max(10, cfg.mailRatePerMinute)}) { this.tokens = maxPerMinute; }`,
    '  allow(): boolean {',
    '    const now = Date.now();',
    '    const elapsed = (now - this.lastRefill) / 60000;',
    '    this.tokens = Math.min(this.maxPerMinute, this.tokens + elapsed * this.maxPerMinute);',
    '    this.lastRefill = now;',
    '    if (this.tokens < 1) return false;',
    '    this.tokens -= 1;',
    '    return true;',
    '  }',
    '}',
    '',
    'export function buildTransactionalHeaders(job: MailJob): Record<string, string> {',
    `  return { From: '${cfg.mailFromAddress.replace(/'/g, '')}', To: job.to, 'List-Unsubscribe': \`<\${job.listUnsubscribeUrl}>\`, 'X-Kaalon-Org': job.orgId };`,
    '}',
  ].join('\n');

  const apiRoutesTs = [
    `// ${projectName} Parameterized CRM REST Endpoints`,
    ...cfg.customObjects.map((obj) => {
      const tbl = sanitizeSqlIdent(obj.tableName || obj.name, 'custom_object');
      const endpoint = `/api/crm/${tbl}`;
      return [
        `export const ROUTE_${tbl.toUpperCase()} = {`,
        `  path: '${endpoint}',`,
        isPg
          ? `  listSql: 'SELECT * FROM ${tbl} WHERE org_id = current_setting(\\'app.current_org_id\\', true)::uuid ORDER BY created_at DESC LIMIT $1 OFFSET $2',`
          : `  listSql: 'SELECT * FROM ${tbl} WHERE org_id = @app_current_org_id ORDER BY created_at DESC LIMIT ? OFFSET ?',`,
        `};`,
      ].join('\n');
    }),
  ].join('\n\n');

  const composeYml = [
    'services:',
    isPg ? '  postgres:' : '  mysql:',
    isPg ? '    image: postgres:16-alpine' : '    image: mysql:8.4',
    '    environment:',
    isPg ? '      POSTGRES_DB: kaalon_crm' : '      MYSQL_DATABASE: kaalon_crm',
    isPg ? '      POSTGRES_USER: ${CRM_DB_USER}' : '      MYSQL_USER: ${CRM_DB_USER}',
    isPg ? '      POSTGRES_PASSWORD: ${CRM_DB_PASSWORD}' : '      MYSQL_PASSWORD: ${CRM_DB_PASSWORD}',
    isPg ? '      POSTGRES_HOST_AUTH_METHOD: scram-sha-256' : '      MYSQL_ROOT_PASSWORD: ${CRM_DB_PASSWORD}',
    '    volumes:',
    isPg ? '      - pg_data:/var/lib/postgresql/data' : '      - mysql_data:/var/lib/mysql',
    '  redis:',
    '    image: redis:7-alpine',
    'volumes:',
    isPg ? '  pg_data:' : '  mysql_data:',
  ].join('\n');

  const envExample = [
    `CRM_DATABASE_DIALECT=${cfg.database}`,
    'CRM_DATABASE_URL=postgres://user:replace-me@127.0.0.1:5432/kaalon_crm',
    'REDIS_URL=redis://127.0.0.1:6379',
    'SCIM_BEARER_TOKEN=replace-with-random-secret',
    'SAML_IDP_CERT_PEM=replace-with-idp-cert',
    'PAYMENT_WEBHOOK_SECRET=replace-with-webhook-signing-secret',
    'DEFAULT_CURRENCY_CODE=USD',
    `MAIL_PROVIDER=${cfg.mailProvider}`,
    'MAIL_API_KEY=replace-with-mail-secret',
    '# Configure DNS TXT SPF, DKIM selector, and DMARC records on your sending domain before production mail delivery.',
  ].join('\n');

  const out: Record<string, string> = {
    'db/migrations/001_tenant_core.sql': generateTenantCoreSql(cfg),
    'db/migrations/002_custom_objects.sql': generateCustomObjectMigrationSql(cfg.customObjects, cfg.database),
    'db/migrations/003_enterprise_crm_commerce.sql': generateEnterpriseModulesSql(cfg),
    'server/crm/tenantMiddleware.ts': tenantMiddlewareTs,
    'server/crm/samlScimRouter.ts': samlScimTs,
    'server/crm/slaWorker.ts': slaWorkerTs,
    'server/crm/mailRouter.ts': mailRouterTs,
    'server/crm/apiRoutes.ts': apiRoutesTs,
    'server/crm/docker-compose.crm.yml': composeYml,
    'server/crm/.env.crm.example': envExample,
  };

  if (cfg.formulasWorkflowsEnabled !== false) {
    out['server/crm/workflowEngine.ts'] = [
      '// Declarative CRM Formula Evaluator & Workflow Rule Runner',
      'export type WorkflowOp = \'eq\' | \'neq\' | \'gt\' | \'lt\' | \'contains\';',
      'export interface WorkflowCondition { field: string; op: WorkflowOp; value: string | number | boolean }',
      'export interface WorkflowAction {',
      '  type: \'set_field\' | \'enqueue_mail\' | \'escalate_sla\' | \'emit_webhook\';',
      '  target: string;',
      '  value?: string | number | boolean;',
      '}',
      'export interface WorkflowRule { id: string; name: string; active: boolean; conditions: WorkflowCondition[]; actions: WorkflowAction[] }',
      '',
      '/** Evaluates safe binary arithmetic/comparison formulas (e.g. amount_cents * 0.1) without dynamic code execution. */',
      'export function evaluateFormulaExpression(expr: string, record: Record<string, unknown>): number {',
      '  const parts = expr.trim().split(/\\s+/);',
      '  const readNum = (tok: string): number => {',
      '    if (/^-?\\d+(\\.\\d+)?$/.test(tok)) return Number(tok);',
      '    const raw = record[tok];',
      '    return typeof raw === \'number\' ? raw : Number(raw ?? 0) || 0;',
      '  };',
      '  if (parts.length === 1) return readNum(parts[0]);',
      '  if (parts.length === 3) {',
      '    const a = readNum(parts[0]);',
      '    const b = readNum(parts[2]);',
      '    if (parts[1] === \'+\') return a + b;',
      '    if (parts[1] === \'-\') return a - b;',
      '    if (parts[1] === \'*\') return a * b;',
      '    if (parts[1] === \'/\') return b === 0 ? 0 : a / b;',
      '  }',
      '  return 0;',
      '}',
      '',
      'export function evaluateWorkflowRules(rules: WorkflowRule[], record: Record<string, unknown>): WorkflowAction[] {',
      '  const triggered: WorkflowAction[] = [];',
      '  for (const rule of rules) {',
      '    if (!rule.active) continue;',
      '    const matched = rule.conditions.every((cond) => {',
      '      const actual = record[cond.field];',
      '      switch (cond.op) {',
      '        case \'eq\': return actual === cond.value;',
      '        case \'neq\': return actual !== cond.value;',
      '        case \'gt\': return Number(actual) > Number(cond.value);',
      '        case \'lt\': return Number(actual) < Number(cond.value);',
      '        case \'contains\': return String(actual ?? \'\').toLowerCase().includes(String(cond.value).toLowerCase());',
      '      }',
      '    });',
      '    if (matched) triggered.push(...rule.actions);',
      '  }',
      '  return triggered;',
      '}',
    ].join('\n');
  }

  if (cfg.commerceBillingEnabled !== false) {
    out['server/crm/commerceRouter.ts'] = [
      '// PCI-Safe Server Commerce & SaaS Billing Helpers',
      "import { createHmac, timingSafeEqual } from 'node:crypto';",
      '',
      'export interface CartLine { productId: string; quantity: number; unitPriceCents: number }',
      'export interface SubscriptionRecord { planCode: string; status: \'active\' | \'trialing\' | \'past_due\' | \'canceled\' }',
      '',
      '/** Recomputes integer-cent totals strictly server-side; client prices are never trusted. */',
      'export function recalculateOrderTotalsCents(lines: CartLine[], taxBps = 0): { subtotalCents: number; taxCents: number; totalCents: number } {',
      '  let subtotalCents = 0;',
      '  for (const line of lines) {',
      '    const qty = Math.max(0, Math.floor(line.quantity));',
      '    const price = Math.max(0, Math.floor(line.unitPriceCents));',
      '    subtotalCents += qty * price;',
      '  }',
      '  const taxCents = Math.round((subtotalCents * Math.max(0, taxBps)) / 10000);',
      '  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };',
      '}',
      '',
      'export function verifyPaymentWebhookHmac(rawBody: string, signatureHex: string, secret: string): boolean {',
      '  if (!secret || !signatureHex) return false;',
      "  const expectedHex = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');",
      "  const a = Buffer.from(signatureHex.trim(), 'utf8');",
      "  const b = Buffer.from(expectedHex, 'utf8');",
      '  return a.length === b.length && timingSafeEqual(a, b);',
      '}',
      '',
      'export function hasActiveEntitlement(sub: SubscriptionRecord | null | undefined, requiredPlan?: string): boolean {',
      '  if (!sub) return false;',
      "  if (sub.status !== 'active' && sub.status !== 'trialing') return false;",
      '  return requiredPlan ? sub.planCode === requiredPlan : true;',
      '}',
    ].join('\n');
  }

  return out;
}
