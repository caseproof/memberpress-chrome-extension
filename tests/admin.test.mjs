// The panel turns on only in the added site's wp-admin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inAdmin } from '../lib/admin.js';

const BASE = 'https://801website.com/membepress';

test('the added site wp-admin, any screen', () => {
  assert.equal(inAdmin(BASE + '/wp-admin/', BASE), true);
  assert.equal(inAdmin(BASE + '/wp-admin/index.php', BASE), true);
});

test('the front of the site, another subfolder, a lookalike host, or another scheme', () => {
  assert.equal(inAdmin(BASE + '/', BASE), false);
  assert.equal(inAdmin('https://801website.com/other/wp-admin/', BASE), false);
  assert.equal(inAdmin('https://801website.com.evil.example/membepress/wp-admin/', BASE), false);
  assert.equal(inAdmin('http://801website.com/membepress/wp-admin/', BASE), false);
});

test('a tab whose URL Chrome hides (no access) is not in wp-admin', () => {
  assert.equal(inAdmin(undefined, BASE), false);
  assert.equal(inAdmin('', BASE), false);
});
