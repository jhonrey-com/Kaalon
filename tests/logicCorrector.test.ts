import { describe, expect, it } from 'vitest';
import { analyzeLogicFixes, applyAllSafeLogicFixes } from '../src/core/logicCorrector';
import { createKaalonLandingProject } from '../src/core/kaalonLandingProject';

describe('logicCorrector automatic diagnostics & fixes', () => {
  it('detects missing targets, deleted element IDs, plain http URLs, and repairs them safely', () => {
    const project = createKaalonLandingProject();
    const pageId = project.pages[0].id;

    project.logicStacks = [
      {
        id: 'ls-empty',
        name: 'Empty Stack',
        event: { id: 'ev-1', kind: 'event-load', params: {} },
        blocks: [],
      },
      {
        id: 'ls-broken',
        name: 'Broken Targets & HTTP',
        event: { id: 'ev-2', kind: 'event-click', params: { targetId: 'deleted_node_999' } },
        blocks: [
          {
            id: 'blk-text',
            kind: 'action-set-text',
            params: { targetId: '', text: 'Updated' },
          },
          {
            id: 'blk-rest',
            kind: 'api-rest-get',
            params: { endpoint: 'http://api.example.com/status', varName: 'apiData', targetId: 'deleted_node_999' },
          },
        ],
      },
    ];

    const initialFixes = analyzeLogicFixes(project, pageId);
    expect(initialFixes.some((f) => f.code === 'empty-stack-body')).toBe(true);
    expect(initialFixes.some((f) => f.code === 'nonexistent-target')).toBe(true);
    expect(initialFixes.some((f) => f.code === 'missing-target')).toBe(true);
    expect(initialFixes.some((f) => f.code === 'insecure-endpoint')).toBe(true);

    const applied = applyAllSafeLogicFixes(project, pageId);
    expect(applied).toBeGreaterThanOrEqual(4);

    expect(project.logicStacks[0].blocks.length).toBeGreaterThan(0);
    expect(project.logicStacks[1].event.params.targetId).not.toBe('deleted_node_999');
    expect(project.logicStacks[1].blocks[0].params.targetId).not.toBe('');
    expect(project.logicStacks[1].blocks[1].params.endpoint).toBe('https://api.example.com/status');
  });
});
