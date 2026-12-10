/**
 * The owner's typed site address, as the one origin we ask Chrome for and the label prompts use.
 * Only scheme, host, port and the install's path are kept: a query, hash or login in the address never reaches a prompt.
 *
 * @param {string} input
 * @returns {{origin: string, base: string, label: string, pattern: string} | null}
 */
export function parseSite(input) {
  let text = String(input ?? '').trim();
  if (!text) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) text = 'https://' + text;
  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || !url.hostname.includes('.') && url.hostname !== 'localhost') return null;
  if (url.username || url.password) return null;
  let path = url.pathname.replace(/\/wp-admin(\/.*)?$/, '').replace(/\/+$/, '');
  const origin = url.origin;
  return { origin, base: origin + path, label: url.host + path, pattern: origin + '/*' };
}
