// Which MemberPress screen a tab is on, read from the URL only. Patterns read from MemberPress Lite's own admin links.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenFor } from '../lib/screens.js';

const BASE = 'https://801website.com/membepress';
const at = (path) => screenFor(BASE + '/wp-admin/' + path, BASE);

test('list screens', () => {
  assert.deepEqual(at('admin.php?page=memberpress-members'), { screen: 'members', id: null });
  assert.deepEqual(at('admin.php?page=memberpress-subscriptions'), { screen: 'subscriptions', id: null });
  assert.deepEqual(at('admin.php?page=memberpress-lifetimes'), { screen: 'subscriptions', id: null });
  assert.deepEqual(at('admin.php?page=memberpress-trans'), { screen: 'transactions', id: null });
  assert.deepEqual(at('edit.php?post_type=memberpressproduct'), { screen: 'memberships', id: null });
  assert.deepEqual(at('edit.php?post_type=memberpressrule'), { screen: 'rules', id: null });
  assert.deepEqual(at('edit.php?post_type=memberpresscoupon'), { screen: 'coupons', id: null });
  assert.deepEqual(at('edit.php?post_type=memberpressgroup'), { screen: 'groups', id: null });
  assert.deepEqual(at('edit.php?post_type=mp-reminder'), { screen: 'reminders', id: null });
});

test('one record, with its id', () => {
  assert.deepEqual(at('user-edit.php?user_id=123'), { screen: 'member', id: 123 });
  assert.deepEqual(at('admin.php?page=memberpress-trans&action=edit&id=45'), { screen: 'transaction', id: 45 });
  assert.deepEqual(at('admin.php?page=memberpress-subscriptions&action=edit&id=67'), { screen: 'subscription', id: 67 });
});

test('a single post edit does not carry its type, so it is a generic item', () => {
  assert.deepEqual(at('post.php?post=89&action=edit'), { screen: 'item', id: 89 });
});

test('a list filtered by member stays a list, and its filter is not read', () => {
  assert.deepEqual(at('admin.php?page=memberpress-trans&member=bob@example.com'), { screen: 'transactions', id: null });
});

test('another WordPress screen on the site is no screen', () => {
  assert.equal(at('index.php'), null);
  assert.equal(at('edit.php'), null);
  assert.equal(at('admin.php?page=memberpress-options'), null);
});

test('outside wp-admin is no screen', () => {
  assert.equal(screenFor(BASE + '/account/?page=memberpress-members', BASE), null);
  assert.equal(screenFor(BASE + '/wp-adminx/admin.php?page=memberpress-members', BASE), null);
});

test('another site, a lookalike host, or another scheme is no screen', () => {
  assert.equal(screenFor('https://evil.example/membepress/wp-admin/admin.php?page=memberpress-members', BASE), null);
  assert.equal(screenFor('https://801website.com.evil.example/membepress/wp-admin/user-edit.php?user_id=1', BASE), null);
  assert.equal(screenFor('http://801website.com/membepress/wp-admin/user-edit.php?user_id=1', BASE), null);
});

test('the same host under another subfolder is no screen', () => {
  assert.equal(screenFor('https://801website.com/other/wp-admin/user-edit.php?user_id=1', BASE), null);
  assert.equal(screenFor('https://801website.com/membepressx/wp-admin/user-edit.php?user_id=1', BASE), null);
});

test('a site at the root works too', () => {
  assert.deepEqual(screenFor('https://example.com/wp-admin/user-edit.php?user_id=5', 'https://example.com'), { screen: 'member', id: 5 });
});

test('a hostile or odd id is dropped, never passed on', () => {
  assert.deepEqual(at('user-edit.php?user_id=1%20or%201=1'), { screen: 'members', id: null });
  assert.deepEqual(at('admin.php?page=memberpress-trans&action=edit&id=-3'), { screen: 'transactions', id: null });
  assert.deepEqual(at('admin.php?page=memberpress-trans&action=edit&id=0'), { screen: 'transactions', id: null });
  assert.deepEqual(at('post.php?post=abc&action=edit'), null);
});

test('a hostile page value is no screen', () => {
  assert.equal(at('admin.php?page=memberpress-members%22%3E%3Cscript%3E'), null);
  assert.equal(at('admin.php?page=MEMBERPRESS-MEMBERS'), null);
});

test('no base, or a garbage URL, is no screen', () => {
  assert.equal(screenFor('not a url', BASE), null);
  assert.equal(screenFor(BASE + '/wp-admin/user-edit.php?user_id=1', ''), null);
  assert.equal(screenFor(undefined, BASE), null);
});
