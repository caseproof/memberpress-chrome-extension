// Once a site is added, the owner must still be able to open the panel, or a wrong address locks them out with no way
// to reach "Change site" (caseproofagent-review on #4). background.js runs here against a fake Chrome.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSite } from '../lib/site.js';

function fakeChrome({ site, tabs, granted = [] }) {
  const listeners = { installed: [], startup: [], storage: [], updated: [], activated: [] };
  const calls = [];
  const removed = [];
  const localRemoved = [];
  const revoked = [];
  const behavior = [];
  const on = (list) => ({ addListener: (fn) => list.push(fn) });
  globalThis.chrome = {
    sidePanel: {
      setPanelBehavior: async (opts) => { behavior.push(opts); },
      setOptions: async (opts) => { calls.push(opts); },
    },
    storage: {
      local: { get: async () => (site ? { site } : {}), remove: async (keys) => { localRemoved.push(keys); } },
      onChanged: on(listeners.storage),
      sync: { remove: async (keys) => { removed.push(keys); } },
    },
    runtime: { onInstalled: on(listeners.installed), onStartup: on(listeners.startup) },
    permissions: { getAll: async () => ({ origins: [...granted], permissions: ['storage', 'sidePanel'] }), remove: async (p) => { revoked.push(p); return true; } },
    tabs: {
      query: async () => tabs,
      get: async (id) => tabs.find((t) => t.id === id),
      onUpdated: on(listeners.updated),
      onActivated: on(listeners.activated),
    },
  };
  return { listeners, calls, removed, behavior, localRemoved, revoked };
}

let n = 0;
async function load(state) {
  const fake = fakeChrome(state);
  await import('../background.js?' + n++);
  for (const fn of fake.listeners.installed) await fn();
  for (const tab of state.tabs) {
    for (const fn of fake.listeners.updated) await fn(tab.id, { status: 'complete' }, tab);
    for (const fn of fake.listeners.activated) await fn({ tabId: tab.id });
  }
  return fake.calls;
}

const neverOff = (calls) => assert.ok(calls.every((c) => c.enabled !== false), JSON.stringify(calls));

test('www site added as yoursite.com: the panel stays available', async () => {
  // Chrome hides the URL of a tab the owner didn't grant, so the www tab reads as undefined.
  neverOff(await load({ site: parseSite('yoursite.com'), tabs: [{ id: 1, url: undefined }] }));
});

test('a typo in the address: the panel stays available', async () => {
  neverOff(await load({ site: parseSite('yoursitte.com'), tabs: [{ id: 1, url: undefined }, { id: 2, url: 'chrome://newtab/' }] }));
});

test('access removed in Chrome after adding: the panel stays available', async () => {
  neverOff(await load({ site: parseSite('801website.com'), tabs: [{ id: 1, url: undefined }] }));
});

test('the right site: the panel is available in its wp-admin', async () => {
  neverOff(await load({ site: parseSite('801website.com'), tabs: [{ id: 1, url: 'https://801website.com/wp-admin/admin.php?page=memberpress-members' }] }));
});

test('no site yet: the panel is available everywhere', async () => {
  neverOff(await load({ site: null, tabs: [{ id: 1, url: undefined }] }));
});

async function boot(reason, previousVersion, granted = []) {
  const fake = fakeChrome({ site: null, tabs: [], granted });
  await import('../background.js?' + n++);
  for (const fn of fake.listeners.installed) await fn({ reason, previousVersion });
  return fake;
}

const EVERY_SITE = ['http://localhost/*', 'http://*/*', 'https://*/*'];

test('the toolbar icon opens the side panel', async () => {
  const { behavior } = await boot('install');
  assert.deepEqual(behavior, [{ openPanelOnActionClick: true }]);
});

test('an update from 1.1 deletes the API key, site address and settings it synced', async () => {
  const { removed } = await boot('update', '1.1', EVERY_SITE);
  assert.deepEqual(removed, [['baseUrl', 'apiKey', 'notifications']]);
});

test('an update from 1.1 deletes the member notices it kept on this computer', async () => {
  const { localRemoved } = await boot('update', '1.1', EVERY_SITE);
  assert.deepEqual(localRemoved, [['notifications', 'lastMemberCheck']]);
});

test('an update from 1.1 gives back its access to every site', async () => {
  const { revoked } = await boot('update', '1.1', EVERY_SITE);
  assert.deepEqual(revoked, [{ origins: EVERY_SITE }]);
});

test('an update from 2.0.0 keeps the added site, its access and its storage', async () => {
  const { removed, localRemoved, revoked } = await boot('update', '2.0.0', ['https://801website.com/*']);
  assert.deepEqual([removed, localRemoved, revoked], [[], [], []]);
});

test('a fresh install leaves storage and access alone', async () => {
  const { removed, localRemoved, revoked } = await boot('install');
  assert.deepEqual([removed, localRemoved, revoked], [[], [], []]);
});
