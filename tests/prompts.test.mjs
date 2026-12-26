// Prompts name only the site, the screen and the id; links carry them encoded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promptsFor, claudeUrl, chatgptUrl, SCREENS } from '../lib/prompts.js';

const SITE = '801website.com/membepress';

test('every screen offers 3 to 5 prompts, each naming the site', () => {
  for (const screen of SCREENS) {
    const ids = ['member', 'transaction', 'subscription', 'item'].includes(screen) ? 123 : null;
    const ps = promptsFor(screen, ids, SITE);
    assert.ok(ps.length >= 3 && ps.length <= 5, `${screen}: ${ps.length}`);
    for (const p of ps) assert.ok(p.includes(SITE), `${screen}: ${p}`);
  }
});

test('a one-record screen names the id in every prompt', () => {
  for (const screen of ['member', 'transaction', 'subscription', 'item']) {
    for (const p of promptsFor(screen, 123, SITE)) assert.match(p, /\b123\b/, `${screen}: ${p}`);
  }
});

test('the member example from the PRD', () => {
  assert.ok(promptsFor('member', 123, SITE).some((p) => p.includes("why did member 123's last payment fail")));
});

test('a one-record screen without an id offers nothing', () => {
  assert.deepEqual(promptsFor('member', null, SITE), []);
});

test('an unknown screen offers nothing', () => {
  assert.deepEqual(promptsFor('options', null, SITE), []);
});

test('no prompt carries anything but the site, the screen words and the id', () => {
  for (const screen of SCREENS) {
    for (const p of promptsFor(screen, 7, SITE)) {
      assert.doesNotMatch(p, /@|https?:|=|&|<|>|\{|\}/, `${screen}: ${p}`);
    }
  }
});

test('Claude and ChatGPT links encode the prompt', () => {
  const p = "On my site a.com, why did member 1's payment fail & what now?";
  assert.equal(claudeUrl(p), 'https://claude.ai/new?q=' + encodeURIComponent(p));
  assert.equal(chatgptUrl(p), 'https://chatgpt.com/?q=' + encodeURIComponent(p));
  assert.doesNotMatch(claudeUrl(p).slice('https://claude.ai/new?q='.length), /[ &?#]/);
});
