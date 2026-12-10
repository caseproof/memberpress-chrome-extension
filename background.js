// Turns the side panel on only in the added site's wp-admin. Before a site is added it is on everywhere, so the owner
// can add one. Chrome only gives a tab's URL for the origin the owner granted, so other sites' tabs read as "not ours".
import { inAdmin } from './lib/admin.js';

const PANEL = 'panel/panel.html';

async function addedSite() {
  const { site } = await chrome.storage.local.get('site');
  return site ?? null;
}

async function refresh(tabId, url) {
  const site = await addedSite();
  const enabled = !site || inAdmin(url, site.base);
  await chrome.sidePanel.setOptions({ tabId, path: PANEL, enabled });
}

async function refreshAll() {
  const site = await addedSite();
  await chrome.sidePanel.setOptions({ path: PANEL, enabled: !site });
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id !== undefined) await refresh(tab.id, tab.url);
  }
}

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
chrome.runtime.onInstalled.addListener(refreshAll);
chrome.runtime.onStartup.addListener(refreshAll);
chrome.storage.onChanged.addListener((changes) => {
  if ('site' in changes) refreshAll();
});
chrome.tabs.onUpdated.addListener((tabId, _info, tab) => refresh(tabId, tab.url));
chrome.tabs.onActivated.addListener(async ({ tabId }) => refresh(tabId, (await chrome.tabs.get(tabId)).url));
