import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { compileProjectScript } from '../src/core/htmlCodec';
import { compileLogicStacksToJs } from '../src/core/logicCompiler';
import { createEmptyProject } from '../src/core/state';
import type { LogicBlockKind, LogicStack } from '../src/core/types';

describe('Pro catalog runtime fallbacks and resilience', () => {
  it('wraps compiled logic stack handlers and Pro blocks in defensive try/catch isolation', () => {
    const sampleKinds: LogicBlockKind[] = [
      'net-fetch-timeout-fallback',
      'form-validate-email',
      'shop-cart-totals',
      'edge-d1-paginated',
      'kit-ai-prompt-fallback',
    ];
    const stack: LogicStack = {
      id: 'stack-resilient',
      name: 'Resilient Runtime Stack',
      event: { id: 'ev-load', kind: 'event-load', params: {} },
      blocks: sampleKinds.map((kind, idx) => ({
        id: `blk-${idx}`,
        kind,
        params: {
          inputId: 'el-input',
          outputId: 'el-out',
          targetId: 'el-out',
          endpoint: 'https://api.example.com/status',
          timeoutMs: '2500',
          fallback: '{"status":"offline"}',
          varName: 'res',
          taxRate: '0.08',
          prompt: 'Summarize release notes',
        },
      })),
    };

    const compiled = compileLogicStacksToJs([stack], false);
    expect(compiled).toContain('_kaalonStackErr');
    expect(compiled).toContain('_kaalonBlockErr');
    expect(compiled).toContain(JSON.stringify('{"status":"offline"}'));
    expect(() => new Function(compiled)).not.toThrow();
  });

  it('creates custom Pro sections and elements with non-empty children and fallback attributes', () => {
    const proSection = createBlockNode('pro-hero-split-api');
    expect(proSection).not.toBeNull();
    expect(proSection!.children.length).toBeGreaterThan(0);

    const proImage = createBlockNode('pro-med-lightbox-thumb');
    expect(proImage).not.toBeNull();
    expect(proImage!.tag === 'img' || proImage!.children.some((c) => c.tag === 'img' || Boolean(c.attrs.src))).toBeTruthy();

    const proData = createBlockNode('pro-kpi-mrr');
    expect(proData).not.toBeNull();
    expect(proData!.id).toBeTruthy();
  });

  it('emits data-kaalon-fallback-src image swap handler when fallback images are present', () => {
    const project = createEmptyProject('Fallback Audit Site');
    const safeImgBlock = createBlockNode('pro-med-lightbox-thumb')!;
    project.pages[0].root.children.push(safeImgBlock);
    const js = compileProjectScript(project);
    expect(js).toContain('Kaalon Image Error Fallback Handler');
    expect(js).toContain('data-kaalon-fallback-src');
    expect(() => new Function(js)).not.toThrow();
  });
});
