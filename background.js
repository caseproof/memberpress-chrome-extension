import { accessAfter1x } from './lib/access.js';

// The toolbar icon opens the side panel in every tab. The panel is never turned off for a tab, even after a site is
// added: if the saved address doesn't match (www, a typo, access removed), the owner must still reach "Change site".
// Off the added site's wp-admin, the panel shows "Open a MemberPress screen" instead of prompts.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// An update from 1.x clears what 1.1 left: the site address, API key and settings it synced, the member notices it
// kept on this computer, and its access to every site. Only from 1.x: a later 2.x update keeps the site the owner added.
chrome.runtime.onInstalled.addListener(async ({ reason, previousVersion } = {}) => {
  if (reason !== 'update' || !String(previousVersion ?? '').startsWith('1.')) return;
  await chrome.storage.sync.remove(['baseUrl', 'apiKey', 'notifications']);
  await chrome.storage.local.remove(['notifications', 'lastMemberCheck']);
  const granted = await chrome.permissions.getAll();
  if (granted.origins?.length) await chrome.permissions.remove(accessAfter1x(granted));
});
