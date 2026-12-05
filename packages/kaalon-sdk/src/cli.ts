#!/usr/bin/env node
/**
 * Kaalon SDK CLI (`kaalon`)
 * Commands:
 *   kaalon init [dir]
 *   kaalon verify <archive.kaalon> [--passphrase <key>]
 *   kaalon crm:migrate <schema.json> [--dialect postgresql|mysql] [--out <dir>]
 *   kaalon --version | --help
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { openKaalonBytes } from './crypto.js';
import {
  generateTenantCoreSql,
  generateCustomObjectSql,
  sanitizeIdentifier,
  type SdkCustomObjectSchema,
  type SdkSqlDialect,
} from './crm.js';

const CLI_VERSION = '1.0.0';

function printHelp(): void {
  const lines = [
    `kaalon-sdk CLI v${CLI_VERSION}`,
    '',
    'Usage:',
    '  kaalon init [dir]                                      Scaffold CRM & SDK config files',
    '  kaalon verify <file.kaalon> [--passphrase <secret>]    Inspect and decrypt .kaalon bundles',
    '  kaalon crm:migrate <schema.json> [--dialect postgresql|mysql] [--out <dir>]',
    '                                                         Generate tenant & custom object SQL',
    '  kaalon --version                                       Print installed CLI version',
    '  kaalon --help                                          Show this command reference',
  ];
  process.stdout.write(lines.join('\n') + '\n');
}

function getFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

async function bytesSha256Hex(raw: Uint8Array): Promise<string> {
  const copy = new Uint8Array(raw.byteLength);
  copy.set(raw);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function runInit(targetDir: string): void {
  const absDir = path.resolve(process.cwd(), targetDir || '.');
  fs.mkdirSync(absDir, { recursive: true });

  const schemaPath = path.join(absDir, 'kaalon.crm.schema.json');
  const starterSchema: { dialect: SdkSqlDialect; objects: SdkCustomObjectSchema[] } = {
    dialect: 'postgresql',
    objects: [
      {
        tableName: 'account',
        fields: [
          { name: 'display_name', type: 'text', required: true },
          { name: 'domain', type: 'text', required: false },
          { name: 'annual_contract_value', type: 'numeric', required: false },
        ],
      },
      {
        tableName: 'deal',
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'stage', type: 'text', required: true },
          { name: 'amount_cents', type: 'integer', required: false },
          { name: 'close_date', type: 'timestamptz', required: false },
        ],
      },
    ],
  };

  if (!fs.existsSync(schemaPath)) {
    fs.writeFileSync(schemaPath, JSON.stringify(starterSchema, null, 2) + '\n', 'utf8');
  }

  const bootstrapPath = path.join(absDir, 'kaalon.client.ts');
  if (!fs.existsSync(bootstrapPath)) {
    const clientStub = [
      "import { createKaalonApiClient, KaalonStateStore, applyKaalonPalette } from 'kaalon-sdk';",
      '',
      'if (typeof document !== "undefined") {',
      '  applyKaalonPalette(document.documentElement, {',
      "    bg: '#08080a',",
      "    surface: '#14161d',",
      "    ink: '#f3f4f6',",
      "    muted: '#9ca3af',",
      "    accent: '#3b82f6',",
      "    border: '#252834',",
      '  });',
      '}',
      '',
      "export const appStore = new KaalonStateStore({ activeTenantId: '' }, 'kaalon:app');",
      '',
      'export const api = createKaalonApiClient({',
      "  baseUrl: process.env.KAALON_API_BASE || 'http://127.0.0.1:4000',",
      "  tenantHeader: 'X-Tenant-Id',",
      '  tenantId: appStore.get().activeTenantId,',
      '});',
      '',
    ].join('\n');
    fs.writeFileSync(bootstrapPath, clientStub, 'utf8');
  }

  process.stdout.write(`Initialized Kaalon SDK files in ${absDir}\n`);
}

async function runVerify(args: string[]): Promise<void> {
  const fileArg = args.find((a) => !a.startsWith('-'));
  if (!fileArg) {
    process.stderr.write('Error: verify requires a path to a .kaalon file.\n');
    process.exitCode = 1;
    return;
  }

  const absFile = path.resolve(process.cwd(), fileArg);
  if (!fs.existsSync(absFile)) {
    process.stderr.write(`Error: File not found: ${absFile}\n`);
    process.exitCode = 1;
    return;
  }

  const raw = new Uint8Array(fs.readFileSync(absFile));
  const digest = await bytesSha256Hex(raw);
  const magic = new TextDecoder().decode(raw.subarray(0, 8));
  const passphrase = getFlag(args, '--passphrase') || process.env.KAALON_PASSPHRASE;

  if (magic === 'KAALON01') {
    if (!passphrase) {
      process.stdout.write(
        `Encrypted .kaalon bundle (${raw.byteLength} bytes, sha256=${digest}). Pass --passphrase to decrypt.\n`,
      );
      return;
    }
    const plain = await openKaalonBytes(raw, passphrase);
    const jsonText = new TextDecoder().decode(plain);
    const parsed = JSON.parse(jsonText) as { manifest?: { name?: string }; pages?: unknown[] };
    process.stdout.write(
      `Verified AES-256-GCM archive: name="${parsed.manifest?.name ?? 'unknown'}", pages=${Array.isArray(parsed.pages) ? parsed.pages.length : 0}, sha256=${digest}\n`,
    );
    return;
  }

  const text = new TextDecoder().decode(raw);
  const parsed = JSON.parse(text) as { manifest?: { name?: string }; pages?: unknown[] };
  process.stdout.write(
    `Verified plaintext .kaalon project: name="${parsed.manifest?.name ?? 'unknown'}", pages=${Array.isArray(parsed.pages) ? parsed.pages.length : 0}, sha256=${digest}\n`,
  );
}

function runCrmMigrate(args: string[]): void {
  const schemaArg = args.find((a) => !a.startsWith('-'));
  if (!schemaArg) {
    process.stderr.write('Error: crm:migrate requires a schema JSON file path.\n');
    process.exitCode = 1;
    return;
  }

  const absSchema = path.resolve(process.cwd(), schemaArg);
  if (!fs.existsSync(absSchema)) {
    process.stderr.write(`Error: Schema file not found: ${absSchema}\n`);
    process.exitCode = 1;
    return;
  }

  const dialectFlag = getFlag(args, '--dialect');
  const outFlag = getFlag(args, '--out') || 'migrations';
  const parsed = JSON.parse(fs.readFileSync(absSchema, 'utf8')) as {
    dialect?: SdkSqlDialect;
    objects?: Array<{ tableName?: string; name?: string; fields?: SdkCustomObjectSchema['fields'] }>;
  };

  const dialect: SdkSqlDialect =
    dialectFlag === 'mysql' || (!dialectFlag && parsed.dialect === 'mysql') ? 'mysql' : 'postgresql';
  const outDir = path.resolve(process.cwd(), outFlag);
  fs.mkdirSync(outDir, { recursive: true });

  const coreSql = generateTenantCoreSql(dialect);
  fs.writeFileSync(path.join(outDir, '001_tenant_core.sql'), coreSql, 'utf8');

  const objects = Array.isArray(parsed.objects) ? parsed.objects : [];
  const customParts = objects.map((obj) => {
    const cleanObj: SdkCustomObjectSchema = {
      tableName: sanitizeIdentifier(obj.tableName || obj.name || 'custom_record', 'custom_record'),
      fields: Array.isArray(obj.fields) ? obj.fields : [],
    };
    return generateCustomObjectSql(cleanObj, dialect);
  });

  const customSql = customParts.length > 0 ? customParts.join('\n\n') : '-- No custom objects defined\n';
  fs.writeFileSync(path.join(outDir, '002_custom_objects.sql'), customSql, 'utf8');

  process.stdout.write(`Wrote 001_tenant_core.sql and 002_custom_objects.sql (${dialect}) to ${outDir}\n`);
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }
  if (argv.includes('--version') || argv.includes('-v')) {
    process.stdout.write(`${CLI_VERSION}\n`);
    return;
  }

  const [command, ...rest] = argv;
  if (command === 'init') {
    runInit(rest[0] || '.');
  } else if (command === 'verify') {
    await runVerify(rest);
  } else if (command === 'crm:migrate') {
    runCrmMigrate(rest);
  } else {
    process.stderr.write(`Unknown command: ${command}\n`);
    printHelp();
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`CLI error: ${msg}\n`);
  process.exitCode = 1;
});
