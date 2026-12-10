/**
 * Which MemberPress screen a tab is on, from its URL alone. The page itself is never read.
 * Patterns come from MemberPress's own admin links (admin.php?page=..., edit.php?post_type=..., user-edit.php).
 */

const PAGES = {
  'memberpress-members': 'members',
  'memberpress-subscriptions': 'subscriptions',
  'memberpress-lifetimes': 'subscriptions',
  'memberpress-trans': 'transactions',
};
const POST_TYPES = {
  memberpressproduct: 'memberships',
  memberpressrule: 'rules',
  memberpresscoupon: 'coupons',
  memberpressgroup: 'groups',
  'mp-reminder': 'reminders',
};
const ONE = { transactions: 'transaction', subscriptions: 'subscription' };

/** A positive whole number, or null: anything else in the URL is dropped, not passed on. */
function idOf(value) {
  return value !== null && /^[1-9][0-9]{0,9}$/.test(value) ? Number(value) : null;
}

/**
 * @param {string} href  The tab's URL.
 * @param {string} base  The added site, as parseSite() returns it (origin plus install path, no trailing slash).
 * @returns {{screen: string, id: number | null} | null}
 */
export function screenFor(href, base) {
  let url;
  let site;
  try {
    url = new URL(href);
    site = new URL(base);
  } catch {
    return null;
  }
  if (url.origin !== site.origin) return null;
  const admin = site.pathname.replace(/\/+$/, '') + '/wp-admin/';
  if (!url.pathname.startsWith(admin)) return null;
  const file = url.pathname.slice(admin.length);
  const q = url.searchParams;

  if (file === 'user-edit.php') {
    const id = idOf(q.get('user_id'));
    return id ? { screen: 'member', id } : { screen: 'members', id: null };
  }
  if (file === 'post.php') {
    const id = idOf(q.get('post'));
    return id ? { screen: 'item', id } : null;
  }
  if (file === 'edit.php') {
    const screen = POST_TYPES[q.get('post_type')];
    return screen ? { screen, id: null } : null;
  }
  if (file === 'admin.php') {
    const list = Object.hasOwn(PAGES, q.get('page')) ? PAGES[q.get('page')] : null;
    if (!list) return null;
    const id = q.get('action') === 'edit' ? idOf(q.get('id')) : null;
    return id && ONE[list] ? { screen: ONE[list], id } : { screen: list, id: null };
  }
  return null;
}
