# Chrome Web Store listing (draft)

Publishing waits on the Chrome Web Store developer account (Seth's list, 10a).

**Name:** Membership MCP page helper

**Short description (132 max):** Ready prompts for the MemberPress screen you're on, handed to your own AI through Membership MCP.

**Category:** Productivity

**Description:**

On a MemberPress screen in your WordPress admin, the side panel offers a few ready prompts for that screen: a member's
last failed payment, this month's revenue, a subscription that stopped. Copy one, or open it straight in Claude or
ChatGPT, and your own AI looks the details up through Membership MCP and does the work.

- Add your site once. Chrome asks for access to that one site, never all sites.
- It reads only the address bar to know which screen you're on. It never reads the page.
- No account, no key, no cost. Your AI app needs Membership MCP connected: membershipmcp.ai/connect

**Screenshots (1280x800):** made from the panel renders on caseproof/memberintel#11804, next to a wp-admin screen.

## Privacy practices

- **Single purpose:** suggest prompts for the MemberPress admin screen the owner is on.
- **Permissions:**
  - `sidePanel`: shows the panel.
  - `storage`: remembers the one site address the owner added.
  - Optional host access, one origin, requested when the owner adds their site: to read that site's tab addresses and
    tell which MemberPress screen is open.
- **Remote code:** none.
- **Data collected:** none. Nothing leaves the browser except when the owner opens a prompt in Claude or ChatGPT, which
  sends only that prompt's text, by their own click.
- Certify: not sold to third parties, not used for unrelated purposes, not used for creditworthiness.
