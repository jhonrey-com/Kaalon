import { describe, expect, it } from 'vitest';
import { detectBackendStack } from '../src/core/backendAdapters';

describe('detectBackendStack', () => {
  it('detects Node.js/TypeScript frameworks from package.json', () => {
    const res = detectBackendStack({
      'package.json': JSON.stringify({ dependencies: { hono: '^4.0.0' } }),
      'src/server.ts': 'import { Hono } from "hono";',
    });
    expect(res.kind).toBe('node-ts');
    expect(res.framework).toBe('Hono');
    expect(res.entryFiles).toContain('src/server.ts');
  });

  it('detects Python FastAPI projects', () => {
    const res = detectBackendStack({
      'requirements.txt': 'fastapi==0.115.0\nuvicorn\n',
      'main.py': 'from fastapi import FastAPI',
    });
    expect(res.kind).toBe('python');
    expect(res.framework).toBe('FastAPI');
  });

  it('falls back to static when no backend markers exist', () => {
    const res = detectBackendStack({
      'index.html': '<!doctype html><html></html>',
      'styles.css': 'body {}',
    });
    expect(res.kind).toBe('static');
  });
});
