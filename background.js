// The toolbar icon opens the side panel in every tab. The panel is never turned off for a tab, even after a site is
// added: if the saved address doesn't match (www, a typo, access removed), the owner must still reach "Change site".
// Off the added site's wp-admin, the panel shows "Open a MemberPress screen" instead of prompts.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// Version 1.1 kept the site address, the owner's MemberPress API key and its settings in synced storage. 2.0 stores
// nothing there, so an update deletes them rather than leave the key syncing with no screen to remove it.
chrome.runtime.onInstalled.addListener(({ reason } = {}) => {
  if (reason === 'update') chrome.storage.sync.remove(['baseUrl', 'apiKey', 'notifications']);
});
