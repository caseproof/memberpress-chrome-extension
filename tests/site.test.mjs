// The owner's site address -> the one origin we ask Chrome for, the wp-admin base, and the label prompts use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSite } from '../lib/site.js';

test('a bare domain becomes https with no path', () => {
  assert.deepEqual(parseSite('example.com'), {
    origin: 'https://example.com', base: 'https://example.com', label: 'example.com', pattern: 'https://example.com/*',
  });
});

test('a subfolder install keeps its path, without the trailing slash', () => {
  const s = parseSite('https://801website.com/membepress/');
  assert.equal(s.base, 'https://801website.com/membepress');
  assert.equal(s.label, '801website.com/membepress');
  assert.equal(s.pattern, 'https://801website.com/*');
});

test('a pasted wp-admin address is cut back to the site', () => {
  assert.equal(parseSite('https://example.com/blog/wp-admin/admin.php?page=memberpress-members').base, 'https://example.com/blog');
});

test('http is kept when typed', () => {
  assert.equal(parseSite('http://localhost:8080').origin, 'http://localhost:8080');
});

test('the host is lower-cased, and spaces around it are ignored', () => {
  assert.equal(parseSite('  Example.COM  ').label, 'example.com');
});

test('anything that is not a web address is refused', () => {
  for (const bad of ['', '   ', 'javascript:alert(1)', 'file:///etc/passwd', 'ftp://example.com', 'chrome://extensions', 'https://', 'not a site']) {
    assert.equal(parseSite(bad), null, bad);
  }
});

test('a query or hash is dropped, never carried into prompts', () => {
  const s = parseSite('https://example.com/?email=a@b.c#x');
  assert.equal(s.base, 'https://example.com');
  assert.equal(s.label, 'example.com');
});

test('user:password in the address is refused', () => {
  assert.equal(parseSite('https://me:secret@example.com'), null);
});

test('a wildcard host is refused, so Chrome is never asked for every subdomain', () => {
  for (const bad of ['*.example.com', 'https://*.example.com', 'http://foo*.example.com/wp-admin', '*']) {
    assert.equal(parseSite(bad), null, bad);
  }
});

test('a host with a port needs no https:// in front', () => {
  assert.equal(parseSite('example.com:8443').origin, 'https://example.com:8443');
  assert.equal(parseSite('localhost:8080').origin, 'https://localhost:8080');
});
