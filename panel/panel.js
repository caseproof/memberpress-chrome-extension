// The side panel. It reads the active tab's URL (only visible for the one site the owner granted) and never the page.
// Prompts are built with textContent, so nothing from a URL is ever parsed as HTML.
import { parseSite } from '../lib/site.js';
import { screenFor } from '../lib/screens.js';
import { promptsFor, claudeUrl, chatgptUrl } from '../lib/prompts.js';
import { accessFor } from '../lib/access.js';

const view = document.getElementById('view');
const footer = document.getElementById('site');
// True only while the panel shows prompts or "Open a MemberPress screen", the views that follow the active tab.
// A tab change never redraws the add form (it would lose a half-typed address) or the "No access" screen.
let followsTab = false;

const TITLES = {
  members: 'Members', member: 'Member {id}', subscriptions: 'Subscriptions', subscription: 'Subscription {id}',
  transactions: 'Transactions', transaction: 'Transaction {id}', memberships: 'Memberships', rules: 'Rules',
  coupons: 'Coupons', groups: 'Groups', reminders: 'Reminders', item: 'Item {id}',
};

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

async function addedSite() {
  const { site } = await chrome.storage.local.get('site');
  return site ?? null;
}

async function hasAccess(site) {
  return chrome.permissions.contains(accessFor(site));
}

/** Ask Chrome for the one origin. Must run inside the click, or Chrome refuses. */
async function requestAccess(site) {
  try {
    return await chrome.permissions.request(accessFor(site));
  } catch {
    return false;
  }
}

function showAdd(message = '') {
  followsTab = false;
  footer.hidden = true;
  const input = el('input', { type: 'text', id: 'address', placeholder: 'yoursite.com', autocomplete: 'url', spellcheck: false });
  const error = el('p', { className: 'warn', role: 'alert' }, message);
  const form = el('form', {},
    el('label', { htmlFor: 'address' }, 'Your MemberPress site'),
    input,
    el('button', { type: 'submit', className: 'primary' }, 'Add site'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const site = parseSite(input.value);
    if (!site) {
      error.textContent = 'That doesn’t look like a site address. Try yoursite.com.';
      return;
    }
    if (await requestAccess(site)) {
      await chrome.storage.local.set({ site });
      render();
    } else {
      showRefused(site);
    }
  });
  view.replaceChildren(
    el('h1', {}, 'Add your site'),
    el('p', { className: 'muted' }, 'Chrome will ask to let this helper see addresses on that one site. It reads only the address bar, never the page.'),
    form, error);
  input.focus();
}

function showRefused(site) {
  followsTab = false;
  footer.hidden = true;
  const retry = el('button', { type: 'button', className: 'primary' }, 'Try again');
  retry.addEventListener('click', async () => {
    if (await requestAccess(site)) {
      await chrome.storage.local.set({ site });
      render();
    }
  });
  const other = el('button', { type: 'button', className: 'linkish' }, 'Use a different site');
  other.addEventListener('click', () => showAdd());
  view.replaceChildren(
    el('h1', {}, 'No access to ' + site.label),
    el('p', {}, 'Chrome didn’t give access, so the helper can’t tell which screen you’re on.'),
    el('div', { className: 'actions' }, retry, other));
}

function showElsewhere(site) {
  followsTab = true;
  view.replaceChildren(
    el('h1', {}, 'Open a MemberPress screen'),
    el('p', { className: 'muted' },
      'On ' + site.label + ', go to Members, a member’s profile, Subscriptions, Transactions, Memberships, Rules, Coupons, Groups or Reminders.'));
}

/** The card shows the question without the "On my site X," opener every prompt shares; Copy and Open send it whole. */
function shown(text, label) {
  const opener = 'On my site ' + label + ', ';
  if (!text.startsWith(opener)) return text;
  const rest = text.slice(opener.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

function promptCard(text, label) {
  const copy = el('button', { type: 'button' }, 'Copy');
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(text);
    copy.textContent = 'Copied';
    setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
  });
  const open = (label, url) => {
    const b = el('button', { type: 'button', className: 'open' }, label);
    b.addEventListener('click', () => chrome.tabs.create({ url }));
    return b;
  };
  return el('li', { className: 'prompt' },
    el('p', {}, shown(text, label)),
    el('div', { className: 'actions' }, copy, open('Open in Claude', claudeUrl(text)), open('Open in ChatGPT', chatgptUrl(text))));
}

function showPrompts(site, where) {
  followsTab = true;
  const prompts = promptsFor(where.screen, where.id, site.label);
  view.replaceChildren(
    el('h1', {}, TITLES[where.screen].replace('{id}', String(where.id))),
    el('p', { className: 'muted' }, 'Pick one to hand to your AI. It opens ready to send, and nothing is sent until you do.'),
    el('ul', { className: 'prompts' }, ...prompts.map((p) => promptCard(p, site.label))));
}

async function render() {
  const site = await addedSite();
  if (!site) return showAdd();
  footer.hidden = false;
  document.getElementById('site-label').textContent = site.label;
  if (!(await hasAccess(site))) return showRefused(site);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const where = tab && screenFor(tab.url, site.base);
  if (where && promptsFor(where.screen, where.id, site.label).length) return showPrompts(site, where);
  return showElsewhere(site);
}

document.getElementById('change').addEventListener('click', async () => {
  const site = await addedSite();
  if (site) await chrome.permissions.remove(accessFor(site)).catch(() => {});
  await chrome.storage.local.remove('site');
  showAdd();
});
chrome.tabs.onActivated.addListener(() => { if (followsTab) render(); });
chrome.tabs.onUpdated.addListener((_id, info, tab) => { if (followsTab && tab?.active && (info.url || info.status === 'complete')) render(); });

render();
