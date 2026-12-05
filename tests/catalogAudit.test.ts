import { describe, expect, it } from 'vitest';
import { BLOCK_DEFINITIONS, createBlockNode, SECTION_DEFINITIONS } from '../src/core/blocks';
import { CERTIFIED_TEMPLATES } from '../src/core/certifiedTemplates';
import { validateProject } from '../src/core/diagnostics';
import { compileProjectToFiles } from '../src/core/htmlCodec';
import { createKaalonLandingProject } from '../src/core/kaalonLandingProject';
import { compileLogicStacksToJs, LOGIC_BLOCK_SPECS } from '../src/core/logicCompiler';
import type { CanvasNode, LogicStack } from '../src/core/types';

function walkNodes(node: CanvasNode, fn: (n: CanvasNode) => void): void {
  fn(node);
  for (const child of node.children) walkNodes(child, fn);
}

describe('catalog and template structural audit', () => {
  it('validates every section definition creates non-empty nodes and compiles cleanly', () => {
    for (const sec of SECTION_DEFINITIONS) {
      const node = createBlockNode(sec.id);
      expect(node, `Section ${sec.id} returned null`).not.toBeNull();
      expect(node!.id).toBeTruthy();
      expect(node!.children.length, `Section ${sec.id} should not be empty`).toBeGreaterThan(0);

      walkNodes(node!, (n) => {
        if (n.tag === 'img') {
          expect(n.attrs.src, `<img> in ${sec.id} missing src`).toBeTruthy();
        }
      });
    }

    const nav = createBlockNode('navbar-pro')!;
    expect(nav).not.toBeNull();
    const logoBox = nav.children[0]?.children[0]?.children[0];
    expect(logoBox?.styles.desktop.width).toBe('28px');
    expect(logoBox?.styles.desktop.height).toBe('28px');
    expect(logoBox?.customCode?.html).toContain('width:100%;height:100%');
  });

  it('validates all elements including curated Enterprise catalog blocks, sections, and logic', () => {
    expect(SECTION_DEFINITIONS.length).toBeGreaterThanOrEqual(280);
    expect(SECTION_DEFINITIONS.length).toBeLessThanOrEqual(400);
    expect(BLOCK_DEFINITIONS.length).toBeGreaterThanOrEqual(1100);
    expect(LOGIC_BLOCK_SPECS.length).toBeGreaterThanOrEqual(780);

    const trademarkRegex = /\b(Medium|Wattpad|Wix|GoDaddy|Spaceship|Gmail|WhatsApp|Figma|Shopify|Stripe|Linear|Notion|Vercel|Adobe|Illustrator|Okta|Entra ID|Zapier|n8n|Discord|Slack)\b/;
    for (const sec of SECTION_DEFINITIONS) {
      expect(trademarkRegex.test(`${sec.label} ${sec.summary}`), `Copyright brand name in section ${sec.id}`).toBe(false);
    }
    for (const blk of BLOCK_DEFINITIONS) {
      expect(trademarkRegex.test(blk.label), `Copyright brand name in block ${blk.id}`).toBe(false);
    }
    for (const spec of LOGIC_BLOCK_SPECS) {
      expect(trademarkRegex.test(`${spec.label} ${spec.description}`), `Copyright brand name in logic ${spec.kind}`).toBe(false);
    }

    const bannedCopyRegex = /\b(elevate|unlock|empower|revolutionary|cutting-edge|synergy|delve|game-changer|next-gen|seamless|unleash|robust|streamline|leverage|supercharge|comprehensive|ecosystem|effortlessly)\b/i;
    for (const sec of SECTION_DEFINITIONS) {
      expect(bannedCopyRegex.test(`${sec.label} ${sec.summary}`), `Banned copy in section ${sec.id}`).toBe(false);
    }
    for (const blk of BLOCK_DEFINITIONS) {
      expect(bannedCopyRegex.test(blk.label), `Banned copy in block ${blk.id}`).toBe(false);
    }
    for (const spec of LOGIC_BLOCK_SPECS) {
      if (spec.kind === 'action-unlock-content') continue;
      expect(bannedCopyRegex.test(`${spec.label} ${spec.description}`), `Banned copy in logic ${spec.kind}`).toBe(false);
    }

    const seenSec = new Set<string>();
    const seenSecLabels = new Set<string>();
    for (const sec of SECTION_DEFINITIONS) {
      expect(seenSec.has(sec.id), `Duplicate section ID: ${sec.id}`).toBe(false);
      seenSec.add(sec.id);
      const normLabel = sec.label.trim().toLowerCase();
      expect(seenSecLabels.has(normLabel), `Duplicate section label: ${sec.label} (${sec.id})`).toBe(false);
      seenSecLabels.add(normLabel);
    }

    const seenBlk = new Set<string>();
    const elementTags = new Set<string>();
    for (const blk of BLOCK_DEFINITIONS) {
      expect(seenBlk.has(blk.id), `Duplicate block ID: ${blk.id}`).toBe(false);
      seenBlk.add(blk.id);
      const node = createBlockNode(blk.id);
      expect(node, `Block ${blk.id} returned null`).not.toBeNull();
      expect(node!.id).toBeTruthy();
      expect(node!.children.length, `Element ${blk.id} must be atomic (no nested children)`).toBe(0);
      elementTags.add(node!.tag.toLowerCase());
    }

    for (const sec of SECTION_DEFINITIONS) {
      expect(seenBlk.has(sec.id), `Section ID collides with Element ID: ${sec.id}`).toBe(false);
      const node = createBlockNode(sec.id)!;
      walkNodes(node, (n) => {
        expect(elementTags.has(n.tag.toLowerCase()), `Section ${sec.id} uses tag <${n.tag}> missing from Elements`).toBe(true);
      });
    }
    expect(createBlockNode('share-link-bar')).not.toBeNull();
    expect(createBlockNode('scroll-progress-bar')).not.toBeNull();
    expect(createBlockNode('ssl-trust-badge')).not.toBeNull();
    expect(createBlockNode('api-live-card')).not.toBeNull();
    expect(createBlockNode('supabase-table-widget')).not.toBeNull();
    expect(createBlockNode('firebase-live-tile')).not.toBeNull();

    // Compile every non-hat logic block with sample params and validate generated JS syntax via new Function()
    const seenLogic = new Set<string>();
    const nonHatBlocks = LOGIC_BLOCK_SPECS.filter((s) => s.shape !== 'hat');
    for (const spec of LOGIC_BLOCK_SPECS) {
      expect(seenLogic.has(spec.kind), `Duplicate logic kind: ${spec.kind}`).toBe(false);
      seenLogic.add(spec.kind);
    }

    const auditStack: LogicStack = {
      id: 'audit-all-blocks',
      name: 'Audit All Logic Specs',
      event: { id: 'audit-ev', kind: 'event-load', params: {} },
      blocks: nonHatBlocks.map((s, idx) => ({
        id: `audit-${idx}`,
        kind: s.kind,
        params: {
          ...s.defaultParams,
          targetId: 'el-demo',
          outputId: 'el-demo',
          inputId: 'el-demo',
          formId: 'el-demo',
          feedId: 'el-demo',
          emailInputId: 'el-demo',
          passwordInputId: 'el-demo',
          codeInputId: 'el-demo',
          aId: 'el-demo',
          bId: 'el-demo',
        },
        children: s.shape === 'c-block' ? [] : undefined,
      })),
    };
    const compiled = compileLogicStacksToJs([auditStack], false);
    expect(() => new Function(compiled)).not.toThrow();
  });

  it('validates zero error diagnostics across official landing project and certified templates', () => {
    const landing = createKaalonLandingProject();
    const landingErrors = validateProject(landing).filter((d) => d.severity === 'error');
    expect(landingErrors).toEqual([]);
    const landingFiles = compileProjectToFiles(landing);
    expect(Object.keys(landingFiles).length).toBeGreaterThan(2);

    for (const tpl of CERTIFIED_TEMPLATES) {
      const project = tpl.build();
      const errs = validateProject(project).filter((d) => d.severity === 'error');
      expect(errs, `Template ${tpl.id} has error diagnostics: ${JSON.stringify(errs)}`).toEqual([]);
      const files = compileProjectToFiles(project);
      expect(files['index.html']).toContain('<!doctype html>');
    }
  });
});
