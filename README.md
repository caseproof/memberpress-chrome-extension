# Membership MCP page helper

A Chrome side panel for MemberPress site owners. On a MemberPress screen in wp-admin it offers a few ready prompts for
that screen. One click copies a prompt or opens it in Claude or ChatGPT, and the owner's own AI does the work through
Membership MCP (caseproof/memberintel#11804).

- **One site, asked for at runtime.** The manifest grants no hosts. Adding a site asks Chrome for that one origin
  (`chrome.permissions.request`). The panel opens in any tab and shows prompts only on that site's MemberPress
  screens; anywhere else it says to open one, with "Change site" in reach, so a wrong address never locks the owner out.
- **Reads the URL only.** The screen and the record id come from the address bar (`lib/screens.js`). It never reads
  the page, calls the site, stores a key or talks to a server of ours.
- **Prompts live in the extension** (`lib/prompts.js`) and name only the site, the screen and the id.

## Run it

1. `chrome://extensions`, turn on Developer mode, **Load unpacked**, pick this folder.
2. Click the toolbar icon to open the panel, and add your site.

## Test

```bash
npm test    # Node 20+, no dependencies
```

`store/listing.md` is the Chrome Web Store listing draft. Publishing needs the Caseproof developer account.
