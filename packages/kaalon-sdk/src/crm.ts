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

export function sanitizeIdentifier(raw: string, fallback = 'field'): string {
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `t_${cleaned}` : cleaned.slice(0, 56);
}

/** Generates multi-tenant organization, user, and ticket core SQL with RLS (PG) or tenant views (MySQL). */
export function generateTenantCoreSql(dialect: SdkSqlDialect): string {
  if (dialect === 'mysql') {
    return [
      'CREATE TABLE IF NOT EXISTS crm_organizations (id CHAR(36) NOT NULL PRIMARY KEY, slug VARCHAR(120) NOT NULL UNIQUE, name VARCHAR(255) NOT NULL);',
      'CREATE TABLE IF NOT EXISTS crm_tickets (id CHAR(36) NOT NULL PRIMARY KEY, org_id CHAR(36) NOT NULL, priority ENUM(\'P1\',\'P2\',\'P3\') NOT NULL, status VARCHAR(32) NOT NULL, sla_due_at DATETIME(6) NOT NULL, breached TINYINT(1) NOT NULL DEFAULT 0, KEY idx_org_sla (org_id, breached, sla_due_at));',
      'CREATE OR REPLACE VIEW v_tenant_tickets AS SELECT * FROM crm_tickets WHERE org_id = @app_current_org_id;',
    ].join('\n');
  }
  return [
    'CREATE TABLE IF NOT EXISTS crm_organizations (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL);',
    'CREATE TABLE IF NOT EXISTS crm_tickets (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE, priority TEXT NOT NULL, status TEXT NOT NULL DEFAULT \'open\', sla_due_at TIMESTAMPTZ NOT NULL, breached BOOLEAN NOT NULL DEFAULT false);',
    'ALTER TABLE crm_tickets ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE crm_tickets FORCE ROW LEVEL SECURITY;',
    'CREATE POLICY tenant_isolation ON crm_tickets USING (org_id = current_setting(\'app.current_org_id\', true)::uuid) WITH CHECK (org_id = current_setting(\'app.current_org_id\', true)::uuid);',
  ].join('\n');
}

/** Generates SQL DDL migrations with tenant isolation policies for custom CRM objects. */
export function generateCustomObjectSql(schema: SdkCustomObjectSchema, dialect: SdkSqlDialect): string {
  const tbl = sanitizeIdentifier(schema.tableName, 'crm_custom');
  const typeMap: Record<SdkFieldType, string> =
    dialect === 'postgresql'
      ? { text: 'TEXT', integer: 'BIGINT', numeric: 'NUMERIC(18,4)', boolean: 'BOOLEAN', timestamptz: 'TIMESTAMPTZ', uuid: 'UUID', jsonb: 'JSONB' }
      : { text: 'VARCHAR(512)', integer: 'BIGINT', numeric: 'NUMERIC(18,4)', boolean: 'TINYINT(1)', timestamptz: 'DATETIME(6)', uuid: 'CHAR(36)', jsonb: 'JSON' };

  const cols =
    dialect === 'postgresql'
      ? ['  id UUID PRIMARY KEY DEFAULT gen_random_uuid()', '  org_id UUID NOT NULL REFERENCES crm_organizations(id) ON DELETE CASCADE']
      : ['  id CHAR(36) NOT NULL PRIMARY KEY', '  org_id CHAR(36) NOT NULL'];

  for (const f of schema.fields) {
    cols.push(`  ${sanitizeIdentifier(f.name)} ${typeMap[f.type]}${f.required ? ' NOT NULL' : ''}`);
  }
  const create = `CREATE TABLE IF NOT EXISTS ${tbl} (\n${cols.join(',\n')}\n);`;
  if (dialect === 'mysql') {
    return `${create}\nCREATE OR REPLACE VIEW v_tenant_${tbl} AS SELECT * FROM ${tbl} WHERE org_id = @app_current_org_id;`;
  }
  return [
    create,
    `ALTER TABLE ${tbl} ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE ${tbl} FORCE ROW LEVEL SECURITY;`,
    `CREATE POLICY tenant_isolation ON ${tbl} USING (org_id = current_setting('app.current_org_id', true)::uuid) WITH CHECK (org_id = current_setting('app.current_org_id', true)::uuid);`,
  ].join('\n');
}

/** Evaluates open tickets against current wall clock to determine SLA breaches cleanly. */
export function evaluateSlaBreach(ticket: { status: string; slaDueAt: string; breached?: boolean }, nowMs = Date.now()): boolean {
  if (ticket.breached || ticket.status === 'closed') return false;
  const due = Date.parse(ticket.slaDueAt);
  return Number.isFinite(due) && due <= nowMs;
}
