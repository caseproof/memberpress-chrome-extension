// The toolbar icon opens the side panel in every tab. The panel is never turned off for a tab, even after a site is
// added: if the saved address doesn't match (www, a typo, access removed), the owner must still reach "Change site".
// Off the added site's wp-admin, the panel shows "Open a MemberPress screen" instead of prompts.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
