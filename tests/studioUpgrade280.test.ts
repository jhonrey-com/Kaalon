import { describe, expect, it } from 'vitest';
import {
  BLOCK_DEFINITIONS,
  SECTION_CATEGORIES,
  SECTION_DEFINITIONS,
  createBlockNode,
} from '../src/core/blocks';
import { KaalonStore, createEmptyProject } from '../src/core/state';
import {
  ARTBOARD_PRESETS,
  layerToSvgPathD,
  serializeVectorDocumentSvg,
  type VectorLayer,
} from '../src/ui/logoStudio';
import { collectSelectEntries } from '../src/ui/customSelect';
import { computeNearestEdgeMeasurements } from '../src/ui/freeRoam';

describe('Studio 2.8.0 Upgrade Invariants', () => {
  it('enforces atomic elements across every definition in BLOCK_DEFINITIONS', () => {
    expect(BLOCK_DEFINITIONS.length).toBeGreaterThan(1000);
    for (const def of BLOCK_DEFINITIONS) {
      const node = createBlockNode(def.id);
      expect(node, `Block "${def.id}" must instantiate`).not.toBeNull();
      expect(node!.children.length, `Block "${def.id}" must be atomic (no nested children)`).toBe(0);
    }
  });

  it('applies multi-property updateNodeStyles atomically with full undo/redo fidelity', () => {
    const store = new KaalonStore(createEmptyProject());
    const heading = createBlockNode('heading');
    if (!heading) throw new Error('Expected heading block node');
    const rootId = store.getActivePage().root.id;
    store.insertNode(heading, rootId);

    store.updateNodeStyles(heading.id, 'desktop', {
      width: '320px',
      height: '88px',
      alignSelf: 'center',
      justifySelf: 'end',
      textAlign: 'right',
    });

    const updated = store.getActivePage().root.children.find((n) => n.id === heading.id);
    expect(updated?.styles.desktop.width).toBe('320px');
    expect(updated?.styles.desktop.height).toBe('88px');
    expect(updated?.styles.desktop.alignSelf).toBe('center');
    expect(updated?.styles.desktop.justifySelf).toBe('end');
    expect(updated?.styles.desktop.textAlign).toBe('right');

    expect(store.undo()).toBe(true);
    const reverted = store.getActivePage().root.children.find((n) => n.id === heading.id);
    expect(reverted?.styles.desktop.width).not.toBe('320px');
    expect(reverted?.styles.desktop.alignSelf).toBeUndefined();

    expect(store.redo()).toBe(true);
    const reapplied = store.getActivePage().root.children.find((n) => n.id === heading.id);
    expect(reapplied?.styles.desktop.width).toBe('320px');
    expect(reapplied?.styles.desktop.height).toBe('88px');
    expect(reapplied?.styles.desktop.textAlign).toBe('right');
  });

  it('provides artboard presets, path conversion, and SVG export in Brand & Vector Studio', () => {
    expect(ARTBOARD_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(ARTBOARD_PRESETS.some((p) => p.w === 1200 && p.h === 630)).toBe(true);

    const rectLayer: VectorLayer = {
      id: 'layer_rect',
      name: 'Mark Base',
      kind: 'rect',
      x: 40,
      y: 60,
      w: 180,
      h: 120,
      rx: 16,
      rotation: 0,
      fillMode: 'gradient',
      fill: '#ffffff',
      gradStart: '#181a22',
      gradEnd: '#3b82f6',
      gradAngle: 45,
      stroke: '#e5e7eb',
      strokeWidth: 2,
      strokeDash: '',
      strokeCap: 'round',
      strokeJoin: 'round',
      blendMode: 'multiply',
      opacity: 0.9,
      visible: true,
      locked: false,
      shadow: true,
    };

    const rectPath = layerToSvgPathD(rectLayer);
    expect(rectPath).toContain('M');
    expect(rectPath).toContain('Z');

    const circleLayer: VectorLayer = {
      ...rectLayer,
      id: 'layer_circle',
      name: 'Orbit Ring',
      kind: 'circle',
      x: 150,
      y: 120,
      w: 140,
      h: 140,
      fillMode: 'radial',
      blendMode: 'screen',
      shadow: false,
    };
    expect(layerToSvgPathD(circleLayer)).toContain('a70 70');

    const hiddenLayer: VectorLayer = {
      ...rectLayer,
      id: 'layer_hidden',
      name: 'Hidden Guide',
      visible: false,
    };

    const textLayer: VectorLayer = {
      ...rectLayer,
      id: 'layer_text',
      name: 'Wordmark',
      kind: 'text',
      text: 'Kaalon <Studio>',
      fontFamily: 'Inter',
      fontWeight: '700',
      letterSpacing: '0.02em',
      fillMode: 'solid',
      fill: '#111827',
      strokeWidth: 0,
      shadow: false,
    };

    const svg = serializeVectorDocumentSvg([rectLayer, circleLayer, hiddenLayer, textLayer], 1200, 630);
    expect(svg).toContain('viewBox="0 0 1200 630"');
    expect(svg).toContain('<linearGradient');
    expect(svg).toContain('<radialGradient');
    expect(svg).toContain('mix-blend-mode:multiply');
    expect(svg).toContain('Kaalon &lt;Studio&gt;');
    expect(svg).not.toContain('Hidden Guide');
  });

  it('maintains a pruned, non-duplicated section catalog with multi-element compositions across all categories', () => {
    expect(SECTION_DEFINITIONS.length).toBeGreaterThanOrEqual(280);
    expect(SECTION_DEFINITIONS.length).toBeLessThanOrEqual(400);

    const seenLabels = new Set<string>();
    const coveredCats = new Set<string>();
    for (const sec of SECTION_DEFINITIONS) {
      const norm = sec.label.trim().toLowerCase();
      expect(seenLabels.has(norm), `Duplicate section label: ${sec.label}`).toBe(false);
      seenLabels.add(norm);
      coveredCats.add(sec.category);

      const node = createBlockNode(sec.id);
      expect(node, `Section "${sec.id}" must instantiate`).not.toBeNull();
      expect(node!.children.length, `Section "${sec.id}" must compose multiple nodes`).toBeGreaterThan(0);
    }

    for (const cat of SECTION_CATEGORIES) {
      expect(coveredCats.has(cat), `Category "${cat}" has zero sections`).toBe(true);
    }
  });

  it('filters custom select options by label and optgroup while preserving disabled flags', () => {
    const sample = [
      { value: 'desktop-fluid', label: 'Fluid Desktop', group: 'Responsive' },
      { value: 'ipad-mini', label: 'Tablet Portrait', group: 'Tablets' },
      { value: 'pixel-9', label: 'Compact Phone', group: 'Phones', disabled: true },
    ];

    expect(collectSelectEntries(sample, '')).toHaveLength(3);
    expect(collectSelectEntries(sample, 'tablet').map((x) => x.value)).toEqual(['ipad-mini']);
    expect(collectSelectEntries(sample, 'PHONE').map((x) => x.disabled)).toEqual([true]);
    expect(collectSelectEntries(sample, 'missing')).toEqual([]);
  });

  it('computes nearest horizontal and vertical px edge measurement guides cleanly', () => {
    const container = {
      left: 0,
      top: 0,
      right: 1000,
      bottom: 600,
      width: 1000,
      height: 600,
      cx: 500,
      cy: 300,
    };
    const boxNearRightTop = {
      left: 730,
      top: 48,
      right: 930,
      bottom: 248,
      width: 200,
      height: 200,
      cx: 830,
      cy: 148,
    };

    const guides = computeNearestEdgeMeasurements(boxNearRightTop, container);
    expect(guides).toHaveLength(2);
    expect(guides.find((g) => g.label === '70px')).toEqual({
      x1: 930,
      y1: 148,
      x2: 1000,
      y2: 148,
      kind: 'measure',
      label: '70px',
    });
    expect(guides.find((g) => g.label === '48px')).toEqual({
      x1: 830,
      y1: 0,
      x2: 830,
      y2: 48,
      kind: 'measure',
      label: '48px',
    });
  });

  it('nudges selected canvas element positions with Arrow-key precision and undo/redo support', () => {
    const store = new KaalonStore(createEmptyProject());
    const btn = createBlockNode('button');
    if (!btn) throw new Error('Expected button node');
    store.insertNode(btn, store.getActivePage().root.id);

    store.nudgeNodePosition(btn.id, 'desktop', 10, 0);
    store.nudgeNodePosition(btn.id, 'desktop', 0, -5);

    const moved = store.getActivePage().root.children.find((n) => n.id === btn.id);
    expect(moved?.styles.desktop.position).toBe('absolute');
    expect(moved?.styles.desktop.left).toBe('10px');
    expect(moved?.styles.desktop.top).toBe('-5px');

    expect(store.undo()).toBe(true);
    const partial = store.getActivePage().root.children.find((n) => n.id === btn.id);
    expect(partial?.styles.desktop.left).toBe('10px');
    expect(partial?.styles.desktop.top).toBe('0px');
  });
});
