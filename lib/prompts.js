/**
 * Ready prompts per MemberPress screen. They name only the site, the screen and the id, so the owner's AI fetches the
 * rest itself through Membership MCP. "{site}" and "{id}" are filled in; nothing else from the page goes in.
 */

const TEXT = {
  members: [
    'On my site {site}, which members joined in the last 30 days, and which of them have not logged in since?',
    'On my site {site}, which members have a failed or expired payment right now, and what should I do about each?',
    'On my site {site}, which members are most likely to cancel next month, and why?',
  ],
  member: [
    "On my site {site}, why did member {id}'s last payment fail, and what should I do?",
    'On my site {site}, summarise member {id}: their memberships, payments and last login.',
    'On my site {site}, is member {id} at risk of cancelling? Draft a short note I could send them.',
  ],
  subscriptions: [
    'On my site {site}, which subscriptions renew in the next 7 days, and are any cards likely to fail?',
    'On my site {site}, which subscriptions were cancelled this month, and is there a pattern?',
    'On my site {site}, how many active subscriptions do I have per membership, compared with last month?',
  ],
  subscription: [
    'On my site {site}, what is the state of subscription {id}, and when does it next renew?',
    'On my site {site}, why did subscription {id} stop or fail, and what should I do?',
    'On my site {site}, list every payment on subscription {id}, oldest first.',
  ],
  transactions: [
    'On my site {site}, which payments failed this week, and which members need a nudge?',
    'On my site {site}, what was my revenue this month, by membership, compared with last month?',
    'On my site {site}, are there refunds or chargebacks this month I should know about?',
  ],
  transaction: [
    'On my site {site}, explain transaction {id}: who paid, for what, and its status.',
    'On my site {site}, transaction {id} failed or looks wrong. What happened, and what should I do?',
    'On my site {site}, should I refund transaction {id}? Tell me what it would change before doing anything.',
  ],
  memberships: [
    'On my site {site}, how is each membership doing: active members, new joins and cancellations this month?',
    'On my site {site}, are my membership prices in line with what similar sites charge?',
    'On my site {site}, which membership has the most cancellations, and what could I change?',
  ],
  rules: [
    'On my site {site}, list my access rules and what each one protects.',
    'On my site {site}, is any page or post left unprotected that a membership should cover?',
    'On my site {site}, do any of my access rules overlap or contradict each other?',
  ],
  coupons: [
    'On my site {site}, which coupons are active, and how often has each been used?',
    'On my site {site}, which coupons are expired or never used, and should I remove them?',
    'On my site {site}, which coupon brought in the most new members this year?',
  ],
  groups: [
    'On my site {site}, explain my membership groups and which memberships are in each.',
    'On my site {site}, do my groups let members upgrade and downgrade the way I intend?',
    'On my site {site}, how many members are in each group right now?',
  ],
  reminders: [
    'On my site {site}, list my reminder emails and when each one is sent.',
    'On my site {site}, is there a renewal or expiry moment that no reminder covers?',
    'On my site {site}, suggest clearer wording for my renewal reminder.',
  ],
  item: [
    'On my site {site}, what is item {id}, and if it is a membership, how is it doing this month?',
    'On my site {site}, look up item {id}: if it is a membership, rule or coupon, explain what it does.',
    'On my site {site}, is anything about item {id} likely to confuse members? Suggest a fix.',
  ],
};

const NEEDS_ID = new Set(['member', 'subscription', 'transaction', 'item']);

/** Every screen the panel has prompts for. */
export const SCREENS = Object.keys(TEXT);

/**
 * @param {string} screen
 * @param {number | null} id
 * @param {string} site  The site's label, e.g. "801website.com/membepress".
 * @returns {string[]}
 */
export function promptsFor(screen, id, site) {
  if (!Object.hasOwn(TEXT, screen)) return [];
  if (NEEDS_ID.has(screen) && !Number.isInteger(id)) return [];
  return TEXT[screen].map((t) => t.replaceAll('{site}', site).replaceAll('{id}', String(id)));
}

// Both links open a new chat with the prompt in the message box, unsent (checked signed in, memberintel#11804).
export const claudeUrl = (prompt) => 'https://claude.ai/new?q=' + encodeURIComponent(prompt);

export const chatgptUrl = (prompt) => 'https://chatgpt.com/?q=' + encodeURIComponent(prompt);
