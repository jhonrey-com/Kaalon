import { describe, expect, it } from 'vitest';
import { compileLogicStacksToJs, compileLogicStacksWithSegments } from '../src/core/logicCompiler';
import { createEmptyProject, KaalonStore } from '../src/core/state';
import type { LogicGroup, LogicStack } from '../src/core/types';

describe('logicCompiler', () => {
  it('compiles hat events, state variables, C-block nesting, and actions', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-1',
        name: 'Counter Click',
        event: { id: 'ev-1', kind: 'event-click', params: { targetId: 'btn-1' } },
        blocks: [
          { id: 'b-1', kind: 'action-inc-var', params: { name: 'clicks', delta: '1' } },
          {
            id: 'b-2',
            kind: 'control-if',
            params: { varName: 'clicks', expected: '2' },
            children: [
              { id: 'b-3', kind: 'action-set-text', params: { targetId: 'lbl-1', text: 'Unlocked' } },
              { id: 'b-4', kind: 'action-toast', params: { message: 'Second click' } },
            ],
          },
          {
            id: 'b-5',
            kind: 'control-repeat',
            params: { times: '2' },
            children: [
              { id: 'b-6', kind: 'action-toggle-class', params: { targetId: 'lbl-1', className: 'pulse' } },
            ],
          },
        ],
      },
    ];

    const cleanJs = compileLogicStacksToJs(stacks, false);
    expect(cleanJs).toContain(`addEventListener('click'`);
    expect(cleanJs).toContain(`state["clicks"] = Number(state["clicks"] || 0) + 1;`);
    expect(cleanJs).toContain(`if (state["clicks"] === 2) {`);
    expect(cleanJs).toContain(`for (let i = 0; i < 2; i++) {`);
    expect(cleanJs).toContain(`window.__kaalonNotice?.("Second click")`);
    expect(cleanJs).not.toContain('// Conditional block');

    const guidedJs = compileLogicStacksToJs(stacks, true);
    expect(guidedJs).toContain('// Conditional block');
    expect(guidedJs).toContain('// Loop block');
  });

  it('compiles Define Function, add source directly, loadUrl, List ops, and random expressions', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-2',
        name: 'Define Shuffle',
        event: { id: 'ev-2', kind: 'event-define', params: { fnName: 'Shuffle' } },
        blocks: [
          { id: 's-0', kind: 'list-create', params: { listName: 'deck', items: 'A, K, Q' } },
          {
            id: 's-1',
            kind: 'control-repeat',
            params: { times: '52' },
            children: [
              {
                id: 's-2',
                kind: 'action-set-var',
                params: { name: 'random', expr: 'random(0, lengthOf(deck))' },
              },
              {
                id: 's-3',
                kind: 'list-add',
                params: { value: 'getAt(deck, random)', listName: 'shuffled' },
              },
              {
                id: 's-4',
                kind: 'list-delete-at',
                params: { index: 'random', listName: 'deck' },
              },
            ],
          },
          {
            id: 's-5',
            kind: 'source-direct',
            params: { code: 'console.log(lists["shuffled"]);' },
          },
          {
            id: 's-6',
            kind: 'action-load-url',
            params: { targetId: 'iframe-1', url: 'https://example.com' },
          },
        ],
      },
    ];

    const js = compileLogicStacksToJs(stacks, false);
    expect(js).toContain(`fns["Shuffle"] = () => {`);
    expect(js).toContain(`lists["deck"] = ["A","K","Q"];`);
    expect(js).toContain(`for (let i = 0; i < 52; i++) {`);
    expect(js).toContain(`Math.floor(Math.random()`);
    expect(js).toContain(`lists["shuffled"].push(lists["deck"]?.[state["random"]]);`);
    expect(js).toContain(`lists["deck"]?.splice(Number(state["random"]) || 0, 1);`);
    expect(js).toContain(`console.log(lists["shuffled"]);`);
    expect(js).toContain(`https://example.com`);
  });

  it('compiles scroll/keydown events, interval loops, clipboard copy, storage load, and toggleAttribute', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-3',
        name: 'Shortcuts & Intervals',
        event: { id: 'ev-3', kind: 'event-keydown', params: { key: 'Escape' } },
        blocks: [
          { id: 'n-1', kind: 'action-copy-clipboard', params: { text: 'https://kaalon.org' } },
          { id: 'n-2', kind: 'action-storage-load', params: { varName: 'saved', key: 'kaalon_key' } },
          { id: 'n-3', kind: 'action-toggle-attr', params: { targetId: 'dlg-1', attr: 'open' } },
        ],
      },
      {
        id: 'stack-4',
        name: 'Scroll & Interval',
        event: { id: 'ev-4', kind: 'event-scroll', params: {} },
        blocks: [
          {
            id: 'n-4',
            kind: 'control-interval',
            params: { ms: '500' },
            children: [{ id: 'n-5', kind: 'action-set-var', params: { name: 'y', expr: 'window.scrollY' } }],
          },
        ],
      },
    ];

    const js = compileLogicStacksToJs(stacks, false);
    expect(js).toContain(`window.addEventListener('keydown'`);
    expect(js).toContain(`if (e.key === "Escape")`);
    expect(js).toContain(`navigator.clipboard?.writeText("https://kaalon.org")`);
    expect(js).toContain(`localStorage.getItem("kaalon_key")`);
    expect(js).toContain(`toggleAttribute("open")`);
    expect(js).toContain(`window.addEventListener('scroll'`);
    expect(js).toContain(`setInterval(() => {`);
    expect(js).toContain(`state["y"] = window.scrollY;`);
  });

  it('compiles enterprise logic blocks for fetch JSON, auth guard, list filtering, cart add, and form validation', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-ent',
        name: 'Enterprise Actions',
        event: { id: 'ev-hash', kind: 'event-hashchange', params: {} },
        blocks: [
          { id: 'e-1', kind: 'action-auth-guard', params: { storageKey: 'vg_token', redirectUrl: 'login.html' } },
          { id: 'e-2', kind: 'action-fetch-json', params: { endpoint: 'https://api.example.org/metrics', varName: 'metrics' } },
          { id: 'e-3', kind: 'action-filter-list', params: { selector: '[data-row]', queryVar: 'inputValue' } },
          { id: 'e-4', kind: 'action-cart-add', params: { item: 'Desk Lamp', price: '185' } },
          { id: 'e-5', kind: 'action-form-validate', params: { targetId: 'inp-1', minLen: '4' } },
        ],
      },
    ];

    const js = compileLogicStacksToJs(stacks, false);
    expect(js).toContain(`window.addEventListener('hashchange'`);
    expect(js).toContain(`localStorage.getItem("vg_token")`);
    expect(js).toContain(`fetch("https://api.example.org/metrics")`);
    expect(js).toContain(`state["metrics"] = d`);
    expect(js).toContain(`querySelectorAll("[data-row]")`);
    expect(js).toContain(`item: "Desk Lamp", price: 185`);
    expect(js).toContain(`Enter at least 4 characters`);
  });

  it('compiles 0.9.0 logic blocks for math evaluation without eval(), dialogs, discounts, private unlock, social post, email, and anchor scroll', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-v09',
        name: 'Advanced v0.9 Logic',
        event: { id: 'ev-click-go', kind: 'event-click', params: { targetId: 'go-btn' } },
        blocks: [
          { id: 'v-1', kind: 'action-math-eval', params: { expr: '(a * b) + 5', aId: 'in-a', bId: 'in-b', outputId: 'out-m', varName: 'totalCost' } },
          { id: 'v-2', kind: 'action-open-dialog', params: { targetId: 'dlg-main' } },
          { id: 'v-3', kind: 'action-close-dialog', params: { targetId: 'dlg-main' } },
          { id: 'v-4', kind: 'action-apply-discount', params: { codeInputId: 'promo-in', code: 'SAVE20', percent: '20', outputId: 'promo-out' } },
          { id: 'v-5', kind: 'action-unlock-content', params: { inputId: 'pass-in', passcode: 'VIP26', targetId: 'vip-sec' } },
          { id: 'v-6', kind: 'action-social-post', params: { inputId: 'post-in', feedId: 'feed-ul', author: '@admin' } },
          { id: 'v-7', kind: 'action-send-email', params: { endpoint: '/api/mail', formId: 'mail-frm' } },
          { id: 'v-8', kind: 'action-scroll-anchor', params: { anchor: '#pricing' } },
        ],
      },
    ];

    const js = compileLogicStacksToJs(stacks, false);
    expect(js).not.toContain('eval(');
    expect(js).toContain('function __kaalonEvalMath');
    expect(js).toContain('.showModal === \'function\'');
    expect(js).toContain('SAVE20');
    expect(js).toContain('VIP26');
    expect(js).toContain('/api/mail');
    expect(js).toContain('scrollIntoView');
  });

  it('compiles v1.1.0 events, try/debounce controls, DOM/media helpers, paused stacks, and colored group segments', () => {
    const groups: LogicGroup[] = [
      { id: 'grp-ui', name: 'UI Transitions', category: 'UI & Motion', color: '#059669' },
    ];
    const stacks: LogicStack[] = [
      {
        id: 'stack-hover',
        name: 'Hover Card Action',
        groupId: 'grp-ui',
        category: 'UI & Motion',
        color: '#059669',
        enabled: true,
        event: { id: 'ev-h', kind: 'event-hover', params: { targetId: 'card-1' } },
        blocks: [
          {
            id: 'c-try',
            kind: 'control-try',
            params: { fallbackNotice: 'Safe fallback' },
            children: [
              { id: 'a-1', kind: 'action-add-class', params: { targetId: 'card-1', className: 'is-open' } },
              { id: 'a-2', kind: 'action-media-control', params: { targetId: 'vid-1', command: 'play' } },
              { id: 'a-3', kind: 'action-toggle-theme', params: { storageKey: 'theme_pref' } },
            ],
          },
        ],
      },
      {
        id: 'stack-paused',
        name: 'Paused Stack',
        enabled: false,
        event: { id: 'ev-p', kind: 'event-custom', params: { eventName: 'skip:me' } },
        blocks: [{ id: 'p-1', kind: 'action-toast', params: { message: 'Should not compile' } }],
      },
    ];

    const res = compileLogicStacksWithSegments(stacks, groups, false);
    expect(res.code).toContain(`addEventListener('mouseenter'`);
    expect(res.code).toContain(`classList.add("is-open")`);
    expect(res.code).toContain(`try {`);
    expect(res.code).toContain(`Safe fallback`);
    expect(res.code).not.toContain(`Should not compile`);

    const stackSeg = res.segments.find((s) => s.stackId === 'stack-hover');
    expect(stackSeg?.color).toBe('#059669');
    expect(stackSeg?.groupName).toBe('UI Transitions');
  });

  it('compiles v1.2.0 API connect, URL params, share/shortlink, session, shortcut bind, and scroll progress', () => {
    const stacks: LogicStack[] = [
      {
        id: 'stack-v12',
        name: 'v1.2 API & Share',
        event: { id: 'ev-v12', kind: 'event-load', params: {} },
        blocks: [
          { id: 'v12-1', kind: 'action-url-params', params: { param: 'ref', varName: 'referral', targetId: 'out-1' } },
          { id: 'v12-2', kind: 'action-api-connect', params: { method: 'POST', endpoint: '/api/v1/sync', bodyVar: 'referral', authKey: 'tok', targetId: 'out-1' } },
          { id: 'v12-3', kind: 'action-shortlink', params: { baseDomain: 'https://go.site', slug: 'beta', outputId: 'out-1' } },
          { id: 'v12-4', kind: 'action-share-link', params: { title: 'Kaalon Site', url: '' } },
          { id: 'v12-5', kind: 'action-auth-session', params: { action: 'set', storageKey: 'kaalon_session', value: 'yes' } },
          { id: 'v12-6', kind: 'action-scroll-progress', params: { targetId: 'bar-1', mode: 'width' } },
          {
            id: 'v12-7',
            kind: 'action-shortcut-bind',
            params: { key: 'm' },
            children: [{ id: 'v12-8', kind: 'action-toast', params: { message: 'Shortcut triggered' } }],
          },
        ],
      },
    ];

    const js = compileLogicStacksToJs(stacks, false);
    expect(js).toContain(`URLSearchParams(window.location.search).get("ref")`);
    expect(js).toContain(`fetch("/api/v1/sync"`);
    expect(js).toContain(`https://go.site/beta`);
    expect(js).toContain(`navigator.share`);
    expect(js).toContain(`localStorage.setItem("kaalon_session", "yes")`);
    expect(js).toContain(`scrollHeight - window.innerHeight`);
    expect(js).toContain(`ev.key.toLowerCase() === "m"`);
  });

  it('supports connected stack-tail relocation/deletion with undo/redo, advanced block options, and Supabase/Firebase/PHP/Ruby blocks', () => {
    const store = new KaalonStore(createEmptyProject('TailOps'));
    const s1 = store.addLogicStack('Primary', 'event-load', {});
    const s2 = store.addLogicStack('Secondary', 'event-load', {});
    store.insertLogicBlockAt(s1, 'supabase-init', { url: 'https://proj.supabase.co', anonKey: 'anon_1' });
    store.insertLogicBlockAt(s1, 'supabase-select', { table: 'items', select: '*', filter: 'limit=10', listName: 'supaRows', targetId: '' });
    store.insertLogicBlockAt(s1, 'firebase-rtdb-read', { dbUrl: 'https://demo.firebaseio.com', path: 'count', varName: 'cnt', targetId: '' });

    const bMid = store.getState().project.logicStacks[0].blocks[1];
    store.updateLogicBlockAdvanced(s1, bMid.id, {
      delayMs: 250,
      retryCount: 2,
      errorPolicy: 'toast',
      runOnce: true,
      guardExpr: 'state.ready',
      note: 'Fetch Supabase items once ready',
    });

    const jsAdv = compileLogicStacksToJs(store.getState().project.logicStacks, false);
    expect(jsAdv).toContain('setTimeout(');
    expect(jsAdv).toContain('for (let _try = 0; _try <= 2');
    expect(jsAdv).toContain('window.__kaalonNotice?.("Action error (supabase-select)")');
    expect(jsAdv).toContain('// Note: Fetch Supabase items once ready');
    expect(jsAdv).toContain('https://proj.supabase.co');

    // Drag middle block -> drags bMid AND firebase-rtdb-read together to s2
    expect(store.relocateLogicBlockSlice(s1, bMid.id, s2, undefined, 0, true)).toBe(true);
    expect(store.getState().project.logicStacks[0].blocks).toHaveLength(1);
    expect(store.getState().project.logicStacks[1].blocks).toHaveLength(2);

    // Undo restores original tail
    expect(store.undo()).toBe(true);
    expect(store.getState().project.logicStacks[0].blocks).toHaveLength(3);
    expect(store.redo()).toBe(true);

    // Trash delete removes tail cleanly and is undoable
    expect(store.removeLogicBlockSlice(s2, bMid.id, true)).toBe(2);
    expect(store.getState().project.logicStacks[1].blocks).toHaveLength(0);
    expect(store.undo()).toBe(true);
    expect(store.getState().project.logicStacks[1].blocks).toHaveLength(2);
  });
});
