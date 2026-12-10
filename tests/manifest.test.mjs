// The manifest asks for no site up front: one origin is granted at runtime, only when the owner adds it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const m = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));

test('MV3, with only sidePanel and storage', () => {
  assert.equal(m.manifest_version, 3);
  assert.deepEqual([...m.permissions].sort(), ['sidePanel', 'storage']);
});

test('no host access up front, no content scripts, no scripting', () => {
  assert.equal(m.host_permissions, undefined);
  assert.equal(m.content_scripts, undefined);
  assert.equal(m.web_accessible_resources, undefined);
  assert.ok(!JSON.stringify(m).includes('<all_urls>'));
  for (const p of ['scripting', 'tabs', 'activeTab', 'notifications', 'webRequest', 'cookies', 'history']) {
    assert.ok(!m.permissions.includes(p), p);
  }
});

test('hosts are optional only, and requested one origin at a time', () => {
  assert.deepEqual([...m.optional_host_permissions].sort(), ['http://*/*', 'https://*/*']);
});

test('the side panel and the service worker point at files that exist', () => {
  assert.ok(statSync(join(ROOT, m.side_panel.default_path)).isFile());
  assert.ok(statSync(join(ROOT, m.background.service_worker)).isFile());
  for (const icon of Object.values(m.icons)) assert.ok(statSync(join(ROOT, icon)).isFile(), icon);
});

test('no code or style is loaded from the network', () => {
  const files = [];
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      if (['node_modules', 'tests', '.git', 'store'].includes(f)) continue;
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(js|html|css|json)$/.test(f)) files.push(p);
    }
  };
  walk(ROOT);
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /<script[^>]+src=["']https?:|@import\s+url\(["']?https?:|import\s[^;]*from\s+["']https?:|\beval\(|new Function\(/, f);
  }
});

test('the old popup, options page and API-key code are gone', () => {
  for (const old of ['popup', 'options', 'services', 'components']) {
    assert.throws(() => statSync(join(ROOT, old)), old);
  }
  assert.equal(m.action?.default_popup, undefined);
  assert.equal(m.options_page, undefined);
});
