// The challenge explorer: search by challenge or item ("what needs a bed"), filter by kind and repeat. Matching
// challenges light up in the journey and line up in a results strip; the state lives in the URL, so a search can be
// shared as a link.
const data = JSON.parse(document.getElementById('explorer-data').textContent);
const input = document.getElementById('explorer-input');
const results = document.getElementById('explorer-results');
const list = document.getElementById('results-list');
const count = document.getElementById('results-count');
const modeButtons = [...document.querySelectorAll('.segmented [data-mode]')];
const filters = [...document.querySelectorAll('.filters .filter')];

const STOP = new Set(['what', 'which', 'who', 'where', 'how', 'do', 'does', 'i', 'can', 'get', 'a', 'an', 'the', 'some',
  'me', 'my', 'to', 'for', 'of', 'is', 'are', 'challenge', 'challenges', 'with', 'any']);

let mode = 'any';

const stem = (word) => word.toLowerCase().replace(/(ies)$/, 'y').replace(/(es|s)$/, '');
const wordsOf = (text) => text.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** The query's words and the mode a phrase like "what needs ..." or "what gives ..." asks for. */
function understand(raw) {
  let text = raw.toLowerCase().replace(/[?!.]/g, ' ');
  let asked = null;
  if (/\b(needs?|requires?|uses?|takes?|asks? for)\b/.test(text)) asked = 'needs';
  if (/\b(gives?|rewards?|pays?|drops?|unlocks?)\b|\bget\b|\bwhere\b/.test(text)) asked = asked ?? 'gives';
  text = text.replace(/\b(needs?|requires?|uses?|takes?|asks for|gives?|rewards?|pays?|drops?|unlocks?)\b/g, ' ');
  return { words: wordsOf(text).filter((w) => !STOP.has(w)), asked };
}

/** Whether every query word is a word of the text: exact (singular or plural), or the start of one when allowed. */
function matches(text, words, prefix) {
  const own = wordsOf(text);
  const stems = own.map(stem);
  return words.every((w) => stems.includes(stem(w)) || (prefix && own.some((o) => o.startsWith(w))));
}

function find(entry, words, where, prefix) {
  const hit = (list) => list.find((i) => matches(i.name, words, prefix) || i.also.some((a) => matches(a, words, prefix)));
  if (where !== 'gives') {
    const need = hit(entry.needs);
    if (need) return `needs ${need.name}`;
  }
  if (where !== 'needs') {
    const give = hit(entry.gives);
    if (give) return `gives ${give.name}`;
  }
  if (where === 'any') {
    if (matches(entry.name, words, prefix)) return entry.rank;
    if (matches(entry.description, words, prefix)) return `${entry.rank} · in the description`;
  }
  return null;
}

function filtersPass(entry) {
  const kinds = filters.filter((f) => f.dataset.kind && f.getAttribute('aria-pressed') === 'true').map((f) => f.dataset.kind);
  if (kinds.length && !entry.kinds.some((k) => kinds.includes(k))) return false;
  const repeat = filters.find((f) => f.dataset.repeat && f.getAttribute('aria-pressed') === 'true')?.dataset.repeat;
  if (repeat === 'yes' && !entry.repeatable) return false;
  return !(repeat === 'no' && entry.repeatable);
}

function setMode(next) {
  mode = next;
  for (const b of modeButtons) b.setAttribute('aria-pressed', String(b.dataset.mode === next));
}

function run() {
  const { words, asked } = understand(input.value);
  const where = asked ?? mode;
  if (asked && asked !== mode) setMode(asked);
  const active = words.length > 0 || filters.some((f) => f.getAttribute('aria-pressed') === 'true');
  document.body.classList.toggle('filtering', active);
  results.hidden = !active;
  const hits = new Map();
  if (active) {
    // Whole words first; only when nothing matches whole, the start of a word (while typing).
    for (const prefix of [false, true]) {
      for (const entry of data) {
        if (!filtersPass(entry)) continue;
        const why = words.length ? find(entry, words, where, prefix) : entry.rank;
        if (why) hits.set(entry.id, why);
      }
      if (hits.size || !words.length) break;
    }
  }
  for (const slot of document.querySelectorAll('[data-challenge]')) {
    slot.classList.toggle('hit', active && hits.has(slot.dataset.challenge));
    slot.classList.toggle('miss', active && !hits.has(slot.dataset.challenge));
  }
  for (const rank of document.querySelectorAll('.rank')) {
    const any = [...rank.querySelectorAll('[data-challenge]')].some((s) => hits.has(s.dataset.challenge));
    rank.classList.toggle('no-match', active && !any);
  }
  const label = words.length ? `"${words.join(' ')}"` : 'these filters';
  const verb = where === 'needs' ? 'need' : where === 'gives' ? 'give' : 'match';
  count.textContent = hits.size === 1 ? `1 challenge ${verb === 'match' ? 'matches' : `${verb}s`} ${label}`
    : `${hits.size} challenges ${verb} ${label}`;
  list.replaceChildren(...data.filter((e) => hits.has(e.id)).map((entry) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${entry.id}`;
    const img = document.createElement('img');
    img.src = `/icons/${entry.icon}.png`;
    img.alt = '';
    const name = document.createElement('span');
    name.className = 'r-name';
    name.textContent = entry.name;
    const why = document.createElement('span');
    why.className = 'r-why';
    why.textContent = hits.get(entry.id);
    a.append(img, name, why);
    li.append(a);
    return li;
  }));
  const params = new URLSearchParams();
  if (input.value.trim()) params.set('q', input.value.trim());
  if (mode !== 'any') params.set('in', mode);
  for (const f of filters) if (f.getAttribute('aria-pressed') === 'true') params.append('f', f.dataset.kind ?? f.dataset.repeat);
  const query = params.toString();
  history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}${location.hash}`);
}

input.addEventListener('input', run);
for (const b of modeButtons) b.addEventListener('click', () => { setMode(b.dataset.mode); run(); });
for (const f of filters) {
  f.addEventListener('click', () => {
    const on = f.getAttribute('aria-pressed') !== 'true';
    // Repeatable and Once exclude each other.
    if (on && f.dataset.repeat) filters.filter((o) => o.dataset.repeat).forEach((o) => o.setAttribute('aria-pressed', 'false'));
    f.setAttribute('aria-pressed', String(on));
    run();
  });
}
document.getElementById('explorer-clear').addEventListener('click', () => {
  input.value = '';
  filters.forEach((f) => f.setAttribute('aria-pressed', 'false'));
  setMode('any');
  run();
});

// T focuses the explorer on this page, as it opens the chat elsewhere.
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 't' || e.key === 'T') {
    e.preventDefault();
    e.stopImmediatePropagation();
    input.focus();
  }
}, true);

const params = new URLSearchParams(location.search);
if (params.has('q')) input.value = params.get('q');
if (params.has('in')) setMode(params.get('in'));
for (const value of params.getAll('f')) {
  filters.find((f) => (f.dataset.kind ?? f.dataset.repeat) === value)?.setAttribute('aria-pressed', 'true');
}
if ([...params.keys()].length) run();
