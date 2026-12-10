// The helper asks Chrome for the added site's one origin, and nowhere asks for more.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accessFor } from '../lib/access.js';
import { parseSite } from '../lib/site.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('one origin, exactly as typed', () => {
  assert.deepEqual(accessFor(parseSite('https://801website.com/membepress')), { origins: ['https://801website.com/*'] });
  assert.deepEqual(accessFor(parseSite('http://localhost:8080')), { origins: ['http://localhost:8080/*'] });
});

test('never a wildcard host', () => {
  for (const typed of ['example.com', 'https://a.b.example.com/x', 'http://localhost']) {
    const [origin] = accessFor(parseSite(typed)).origins;
    assert.doesNotMatch(origin, /\*\.|:\/\/\*|<all_urls>/, origin);
  }
});

test('every permission request or removal in the extension goes through accessFor()', () => {
  const sources = ['background.js', ...readdirSync(join(ROOT, 'panel')).filter((f) => f.endsWith('.js')).map((f) => 'panel/' + f)];
  let calls = 0;
  for (const f of sources) {
    const s = readFileSync(join(ROOT, f), 'utf8');
    for (const m of s.matchAll(/permissions\.(request|remove|contains)\(([^)]*\)?)/g)) {
      calls++;
      assert.match(m[2], /^accessFor\(site\)\)?$/, `${f}: ${m[0]}`);
    }
  }
  assert.ok(calls >= 3, `expected request, contains and remove calls, found ${calls}`);
});
