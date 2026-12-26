// panel.js against a fake Chrome and a minimal fake DOM (caseproofagent-review on #4): a saved site whose tabs Chrome
// won't show (www, a typo) still leaves "Change site" on screen, and a tab change never redraws the add form or the
// "No access" screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSite } from '../lib/site.js';

class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.hidden = false; this.textContent = ''; }
  append(...kids) { this.children.push(...kids); }
  replaceChildren(...kids) { this.children = kids; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  focus() {}
  get text() { return [this.textContent, ...this.children.map((c) => (typeof c === 'string' ? c : c.text))].join(' '); }
}

function setup({ site, granted, tabUrl }) {
  const ids = { view: new Node('main'), site: new Node('footer'), 'site-label': new Node('span'), change: new Node('button') };
  globalThis.document = { getElementById: (id) => ids[id], createElement: (tag) => new Node(tag) };
  const tabListeners = { activated: [], updated: [] };
  const queries = { n: 0 };
  const store = site ? { site } : {};
  globalThis.chrome = {
    storage: { local: { get: async () => ({ ...store }), set: async (o) => Object.assign(store, o), remove: async (k) => { delete store[k]; } } },
    permissions: { contains: async () => granted, request: async () => granted, remove: async () => true },
    tabs: {
      query: async () => { queries.n += 1; return [{ id: 1, url: tabUrl }]; },
      create: async () => {},
      onActivated: { addListener: (fn) => tabListeners.activated.push(fn) },
      onUpdated: { addListener: (fn) => tabListeners.updated.push(fn) },
    },
  };
  return { ids, tabListeners, queries };
}

const settle = () => new Promise((r) => setTimeout(r, 0));
let n = 0;
async function open(state) {
  const env = setup(state);
  await import('../panel/panel.js?' + n++);
  await settle();
  return env;
}

test('www site saved as yoursite.com: "Change site" is on screen', async () => {
  const { ids } = await open({ site: parseSite('yoursite.com'), granted: true, tabUrl: undefined });
  assert.match(ids.view.text, /Open a MemberPress screen/);
  assert.equal(ids.site.hidden, false);
});

test('access removed in Chrome: "No access" offers another site, and a tab change keeps it', async () => {
  const { ids, tabListeners } = await open({ site: parseSite('801website.com'), granted: false, tabUrl: undefined });
  const shown = ids.view.children;
  assert.match(ids.view.text, /No access to 801website\.com/);
  assert.match(ids.view.text, /Use a different site/);
  for (const fn of tabListeners.activated) fn({ tabId: 1 });
  for (const fn of tabListeners.updated) fn(1, { status: 'complete' });
  await settle();
  assert.equal(ids.view.children, shown);
});

test('a tab change does not redraw the add form', async () => {
  const { ids, tabListeners } = await open({ site: null, granted: false, tabUrl: undefined });
  const shown = ids.view.children;
  assert.match(ids.view.text, /Add your site/);
  for (const fn of tabListeners.activated) fn({ tabId: 1 });
  for (const fn of tabListeners.updated) fn(1, { url: 'https://example.com/' });
  await settle();
  assert.equal(ids.view.children, shown);
});

test('the right site: a tab change does redraw, so the prompts follow the tab', async () => {
  const site = parseSite('801website.com');
  const { ids, tabListeners } = await open({ site, granted: true, tabUrl: 'https://801website.com/wp-admin/' });
  const shown = ids.view.children;
  for (const fn of tabListeners.activated) fn({ tabId: 1 });
  await settle();
  assert.notEqual(ids.view.children, shown);
});

test('a tab that finishes loading in the background does not redraw the panel', async () => {
  const site = parseSite('801website.com');
  const { tabListeners, queries } = await open({ site, granted: true, tabUrl: 'https://801website.com/wp-admin/admin.php?page=memberpress-members' });
  const before = queries.n;
  for (const fn of tabListeners.updated) fn(2, { status: 'complete' }, { id: 2, active: false });
  await settle();
  assert.equal(queries.n, before);
  for (const fn of tabListeners.updated) fn(1, { status: 'complete' }, { id: 1, active: true });
  await settle();
  assert.ok(queries.n > before);
});
