/**
 * Whether a tab is in the added site's wp-admin: the only place the panel is turned on once a site is added.
 *
 * @param {string | undefined} href  The tab's URL. Chrome only shows it for the origin the owner granted.
 * @param {string} base              The added site, as parseSite() returns it.
 */
export function inAdmin(href, base) {
  try {
    const url = new URL(href);
    const site = new URL(base);
    return url.origin === site.origin && url.pathname.startsWith(site.pathname.replace(/\/+$/, '') + '/wp-admin/');
  } catch {
    return false;
  }
}
