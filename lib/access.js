/**
 * What the helper asks Chrome for: the added site's one origin, nothing wider. Every permissions.request() and
 * permissions.remove() in the extension goes through this (tests/access.test.mjs checks the source for it).
 *
 * @param {{pattern: string}} site  As parseSite() returns it.
 */
export function accessFor(site) {
  return { origins: [site.pattern] };
}
