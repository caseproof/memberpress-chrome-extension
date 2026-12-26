/**
 * What the helper asks Chrome for: the added site's one origin, nothing wider. Every permissions.request() and
 * permissions.remove() in the extension goes through this (tests/access.test.mjs checks the source for it).
 *
 * @param {{pattern: string}} site  As parseSite() returns it.
 */
export function accessFor(site) {
  return { origins: [site.pattern] };
}

/**
 * What an update from 1.x gives back: every origin Chrome still holds. 1.1 required every site, and Chrome keeps that
 * grant through an update, while 2.0 has no site yet at that point and asks for one only once the owner adds it.
 *
 * @param {{origins?: string[]}} granted  As chrome.permissions.getAll() returns it.
 */
export function accessAfter1x(granted) {
  return { origins: [...(granted?.origins ?? [])] };
}
