import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

describe('kaalon CLI & documentation threshold', () => {
  it('prints CLI version, scaffolds starter schema, migrates SQL, and verifies docs >= 10,000 lines', () => {
    const cliPath = path.resolve(process.cwd(), 'packages/kaalon-sdk/dist/cli.js');
    const ver = execFileSync(process.execPath, [cliPath, '--version'], { encoding: 'utf8' }).trim();
    expect(ver).toBe('1.0.0');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaalon-cli-'));
    try {
      execFileSync(process.execPath, [cliPath, 'init', tmpDir], { encoding: 'utf8' });
      const schemaFile = path.join(tmpDir, 'kaalon.crm.schema.json');
      expect(fs.existsSync(schemaFile)).toBe(true);

      const migDir = path.join(tmpDir, 'sql');
      execFileSync(process.execPath, [cliPath, 'crm:migrate', schemaFile, '--dialect', 'postgresql', '--out', migDir], {
        encoding: 'utf8',
      });
      expect(fs.readFileSync(path.join(migDir, '001_tenant_core.sql'), 'utf8')).toContain('ENABLE ROW LEVEL SECURITY');
      expect(fs.readFileSync(path.join(migDir, '002_custom_objects.sql'), 'utf8')).toContain('CREATE TABLE IF NOT EXISTS account');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    const docsPath = path.resolve(process.cwd(), 'packages/kaalon-sdk/docs/SDK_REFERENCE.md');
    const docsContent = fs.readFileSync(docsPath, 'utf8');
    const lineCount = docsContent.split(/\r?\n/).length;
    expect(lineCount).toBeGreaterThanOrEqual(10000);
    expect(docsContent).toContain('ENABLE ROW LEVEL SECURITY');
    expect(docsContent).toContain('v_tenant_tickets');
  });
});
