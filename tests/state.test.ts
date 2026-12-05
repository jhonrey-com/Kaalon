import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import { createEmptyProject, KaalonStore, normalizeProject } from '../src/core/state';

describe('KaalonStore', () => {
  it('starts with an empty Home page and obsidian studio theme', () => {
    const store = new KaalonStore(createEmptyProject('Demo'));
    const state = store.getState();
    expect(state.project.manifest.name).toBe('Demo');
    expect(state.project.pages).toHaveLength(1);
    expect(state.project.pages[0].filename).toBe('index.html');
    expect(state.theme).toBe('obsidian');
    expect(state.freeRoamMode).toBe(true);
    expect(state.leftPanelOpen).toBe(false);
    expect(state.inspectorOpen).toBe(false);
  });

  it('inserts, moves, duplicates, and removes nodes with undo/redo', () => {
    const store = new KaalonStore(createEmptyProject('Site'));
    const sec = createBlockNode('section')!;
    const h1 = createBlockNode('heading')!;
    const p = createBlockNode('paragraph')!;

    store.insertNode(sec);
    store.insertNode(h1, sec.id);
    store.insertNode(p, sec.id);

    expect(store.getActivePage().root.children).toHaveLength(1);
    expect(store.getActivePage().root.children[0].children).toHaveLength(2);

    store.nudgeNode(p.id, -1);
    expect(store.getActivePage().root.children[0].children[0].id).toBe(p.id);

    store.duplicateNode(h1.id);
    expect(store.getActivePage().root.children[0].children).toHaveLength(3);

    expect(store.undo()).toBe(true);
    expect(store.getActivePage().root.children[0].children).toHaveLength(2);

    expect(store.redo()).toBe(true);
    expect(store.getActivePage().root.children[0].children).toHaveLength(3);

    store.removeNode(p.id);
    expect(store.getActivePage().root.children[0].children).toHaveLength(2);
  });

  it('adds and deletes pages safely while keeping at least one page', () => {
    const store = new KaalonStore(createEmptyProject('Multi'));
    store.addPage('About');
    expect(store.getState().project.pages).toHaveLength(2);
    expect(store.getState().project.pages[1].filename).toBe('about.html');

    const aboutId = store.getState().project.pages[1].id;
    store.deletePage(aboutId);
    expect(store.getState().project.pages).toHaveLength(1);

    // Deleting the last remaining page is a no-op
    store.deletePage(store.getState().project.pages[0].id);
    expect(store.getState().project.pages).toHaveLength(1);
  });

  it('inserts and relocates visual logic blocks cleanly without nesting cycles', () => {
    const store = new KaalonStore(createEmptyProject('LogicSite'));
    const stackId = store.addLogicStack('On load', 'event-load', {});
    store.insertLogicBlockAt(stackId, 'control-repeat', { times: '3' });
    store.insertLogicBlockAt(stackId, 'action-toast', { message: 'hello' });

    const stack = store.getState().project.logicStacks![0];
    const repeatBlk = stack.blocks[0];
    const toastBlk = stack.blocks[1];

    // Prevent dropping a C-block inside itself
    expect(store.relocateLogicBlock(stackId, repeatBlk.id, stackId, repeatBlk.id)).toBe(false);

    // Move sibling toast block inside C-block mouth
    expect(store.relocateLogicBlock(stackId, toastBlk.id, stackId, repeatBlk.id, 0)).toBe(true);
    const updated = store.getState().project.logicStacks![0];
    expect(updated.blocks).toHaveLength(1);
    expect(updated.blocks[0].children).toHaveLength(1);
    expect(updated.blocks[0].children![0].id).toBe(toastBlk.id);
  });

  it('normalizes malformed or partial imported projects and updates dependencies safely', () => {
    const dirty = {
      manifest: { name: 'Recovered' },
      pages: [
        {
          id: 'p1',
          name: 'Home',
          filename: 'index.html',
          title: 'Home',
          root: { id: 'bad-id', tag: 'div', label: 'CorruptRoot', attrs: null, styles: null, children: [{ id: 'c1', tag: 'p', text: 'OK' }] },
        },
      ],
    } as unknown as ReturnType<typeof createEmptyProject>;

    const clean = normalizeProject(dirty);
    expect(clean.pages).toHaveLength(1);
    expect(clean.pages[0].root.tag).toBe('body');
    expect(clean.pages[0].root.children[0].attrs).toEqual({});
    expect(clean.pages[0].root.children[0].styles).toEqual({ desktop: {} });

    const store = new KaalonStore(clean);
    store.updateDependencies({
      includeKaalonUi: true,
      cdnLinks: [
        { type: 'css', url: 'https://cdn.example.org/kit.css' },
        { type: 'js', url: 'javascript:alert(1)' },
      ],
      npmPackages: [{ name: 'lucide', version: '^0.460.0' }],
      connectors: [
        { name: 'OpenRouter', endpoint: 'https://openrouter.ai/api/v1', envKey: 'OPENROUTER_API_KEY' },
      ],
    });
    expect(store.getState().project.manifest.dependencies?.includeKaalonUi).toBe(true);
    expect(store.getState().project.manifest.dependencies?.connectors).toHaveLength(1);
  });

  it('renames, hides, and locks layers cleanly', () => {
    const project = createEmptyProject('Layers Check');
    const store = new KaalonStore(project);
    const sec = createBlockNode('section')!;
    store.insertNode(sec);

    store.renameNode(sec.id, 'Hero Banner');
    expect(store.getActivePage().root.children[0].label).toBe('Hero Banner');

    store.toggleNodeHidden(sec.id);
    expect(store.getActivePage().root.children[0].attrs['data-kaalon-hidden']).toBe('true');
    store.toggleNodeHidden(sec.id);
    expect(store.getActivePage().root.children[0].attrs['data-kaalon-hidden']).toBeUndefined();

    store.toggleNodeLocked(sec.id);
    expect(store.getActivePage().root.children[0].attrs['data-kaalon-locked']).toBe('true');
  });

  it('manages page rename/duplication and logic groups cleanly', () => {
    const store = new KaalonStore(createEmptyProject('Multi Page & Logic'));
    const homeId = store.getActivePage().id;
    store.insertNode(createBlockNode('heading')!);

    const dupPageId = store.duplicatePage(homeId);
    expect(dupPageId).not.toBeNull();
    expect(store.getState().project.pages).toHaveLength(2);

    store.renamePage(dupPageId!, 'Pricing', 'pricing', 'Pricing Plans');
    const renamed = store.getState().project.pages.find((p) => p.id === dupPageId);
    expect(renamed?.name).toBe('Pricing');
    expect(renamed?.filename).toBe('pricing.html');
    expect(renamed?.title).toBe('Pricing Plans');

    const parentGrp = store.addLogicGroup('Commerce', 'Commerce', '#059669');
    const childGrp = store.addLogicGroup('Checkout', 'Commerce', '#2563eb', parentGrp);
    const sId = store.addLogicStack('Cart Listener', 'event-load', {}, { groupId: childGrp, category: 'Commerce' });

    const sDup = store.duplicateLogicStack(sId);
    expect(sDup).not.toBeNull();
    expect(store.getState().project.logicStacks).toHaveLength(2);

    store.removeLogicGroup(childGrp);
    const updatedStack = store.getState().project.logicStacks.find((s) => s.id === sId);
    expect(updatedStack?.groupId).toBeUndefined();
  });

  it('tracks spatial logic board coordinates across add, move, batch auto-layout, duplicate, and undo/redo', () => {
    const store = new KaalonStore(createEmptyProject('Spatial Logic Board'));

    const s1 = store.addLogicStack('Boot Feed', 'event-load', {});
    const s2 = store.addLogicStack('Save Draft', 'event-click', { target: '#save-btn' });
    const s3 = store.addLogicStack('Pinned Stack', 'event-load', {}, { boardX: 980, boardY: 120 });

    const stacks = store.getState().project.logicStacks;
    expect(stacks).toHaveLength(3);
    expect(stacks[0].boardX).toBe(64);
    expect(stacks[0].boardY).toBe(64);
    expect(stacks[1].boardX).toBe(512);
    expect(stacks[1].boardY).toBe(64);
    expect(stacks[2].boardX).toBe(980);
    expect(stacks[2].boardY).toBe(120);

    // Move single stack and undo/redo
    store.setLogicStackPosition(s1, 240, 180);
    expect(store.getState().project.logicStacks.find((s) => s.id === s1)?.boardX).toBe(240);
    expect(store.getState().project.logicStacks.find((s) => s.id === s1)?.boardY).toBe(180);
    expect(store.undo()).toBe(true);
    expect(store.getState().project.logicStacks.find((s) => s.id === s1)?.boardX).toBe(64);
    expect(store.redo()).toBe(true);
    expect(store.getState().project.logicStacks.find((s) => s.id === s1)?.boardX).toBe(240);

    // Atomic batch layout repositions multiple stacks in one undo step
    store.setLogicStackPositionsBatch({
      [s1]: { x: 80, y: 80 },
      [s2]: { x: 560, y: 80 },
      [s3]: { x: 1040, y: 80 },
    });
    expect(store.getState().project.logicStacks.find((s) => s.id === s2)?.boardX).toBe(560);
    expect(store.undo()).toBe(true);
    expect(store.getState().project.logicStacks.find((s) => s.id === s2)?.boardX).toBe(512);

    // Duplicating a stack offsets boardX/boardY so it does not overlap the original
    const copyId = store.duplicateLogicStack(s3);
    expect(copyId).not.toBeNull();
    const copy = store.getState().project.logicStacks.find((s) => s.id === copyId);
    expect(copy?.boardX).toBe(1420);
    expect(copy?.boardY).toBe(152);
  });
});
