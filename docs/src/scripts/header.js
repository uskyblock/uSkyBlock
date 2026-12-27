// The header: the menus (one open at a time, by their shared name) close on a click outside, on Escape and when the
// focus moves on; on a phone, the search and GitHub in the Guides menu; the search.
const header = document.getElementById('site-header');
const menus = [...header.querySelectorAll('details.menu')];
const closeMenus = () => menus.forEach((m) => (m.open = false));

document.addEventListener('click', (e) => {
  if (!e.target.closest('details.menu')) closeMenus();
});
for (const menu of menus) {
  // Only a move to another element closes it: a click on a panel's text moves the focus nowhere.
  menu.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
}

// On a narrow bar the search moves into Guides, and on a narrower one GitHub too. The bar's container queries in site.css
// decide when, and say so in two custom properties. The steps follow the bar's width and the font size: the observer
// watches the bar for the one and Download for the other, and also runs once at the start.
const nav = header.querySelector('.menus');
const search = header.querySelector('.header-search');
const github = header.querySelector('.github');
const download = header.querySelector('.download');
const guides = header.querySelector('.guides > .menu-panel');
const placer = new ResizeObserver(() => {
  // Both are read before anything moves: after a move, WebKit can answer from the bar's old layout.
  const css = getComputedStyle(nav);
  const searchInGuides = Boolean(css.getPropertyValue('--search-in-guides'));
  const githubInGuides = Boolean(css.getPropertyValue('--github-in-guides'));
  // Only a change moves them, so a resize leaves the focus in the field.
  if (searchInGuides !== guides.contains(search)) {
    // A move drops the field's focus, and WebKit and Gecko tell no one: when a phone is turned while searching, the
    // search is taken up again in its new place.
    const searching = search.contains(document.activeElement);
    if (searchInGuides) guides.prepend(search);
    else nav.prepend(search);
    if (searching) focusSearch();
  }
  if (githubInGuides !== guides.contains(github)) {
    if (githubInGuides) guides.append(github);
    else download.before(github);
  }
});
placer.observe(header.querySelector('.wrap'));
placer.observe(download);

// Search: the index loads on first use. A challenge matches by its name or by an item it needs or gives.
const input = document.getElementById('site-search');
const results = document.getElementById('search-results');
let index = null;

async function load() {
  index ??= await (await fetch('/search.json')).json();
  return index;
}

const words = (text) => text.toLowerCase().split(/[^a-z0-9/]+/).filter(Boolean);
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '');

function score(entry, query) {
  let total = 0;
  for (const q of query) {
    const has = (text) => words(text).some((w) => stem(w) === stem(q) || w.startsWith(q));
    if (has(entry.title)) total += 5;
    else if (entry.gives.some(has)) total += 3;
    else if (entry.needs.some(has)) total += 2;
    else if (has(entry.words)) total += 1;
    else return 0;
  }
  return total;
}

function why(entry, query) {
  const has = (text) => words(text).some((w) => query.some((q) => stem(w) === stem(q) || w.startsWith(q)));
  if (has(entry.title)) return entry.where;
  const give = entry.gives.find(has);
  if (give) return `gives ${give}`;
  const need = entry.needs.find(has);
  if (need) return `needs ${need}`;
  return entry.where;
}

function render() {
  const query = words(input.value);
  results.replaceChildren();
  if (!query.length || !index) {
    results.hidden = true;
    return;
  }
  const found = index.map((e) => ({ e, s: score(e, query) })).filter((r) => r.s).sort((a, b) => b.s - a.s).slice(0, 8);
  results.hidden = false;
  if (!found.length) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = `Nothing found for "${input.value.trim()}".`;
    results.append(li);
    return;
  }
  found.forEach(({ e }, i) => {
    const li = document.createElement('li');
    if (i === 0) li.className = 'active';
    const a = document.createElement('a');
    a.href = e.href;
    const img = document.createElement('img');
    img.src = `/icons/${e.icon}.png`;
    img.alt = '';
    const b = document.createElement('b');
    b.textContent = e.title;
    const span = document.createElement('span');
    span.textContent = why(e, query);
    a.append(img, b, span);
    li.append(a);
    results.append(li);
  });
}

function move(delta) {
  const items = [...results.querySelectorAll('li:not(.none)')];
  const at = items.findIndex((li) => li.classList.contains('active'));
  const next = Math.max(0, Math.min(items.length - 1, at + delta));
  items[at]?.classList.remove('active');
  items[next]?.classList.add('active');
}

// Focuses the field where it is: opens Guides if it is in there, and closes the other menus.
function focusSearch() {
  for (const menu of menus) menu.open = menu.contains(input);
  input.focus();
}

input.addEventListener('focus', () => load().then(render));
input.addEventListener('input', () => load().then(render));
// The results close when the focus leaves the search. A press on a result keeps the focus in the field: Safari doesn't
// focus a clicked link, so the results would close before the click.
search.addEventListener('focusout', (e) => {
  if (!search.contains(e.relatedTarget)) results.hidden = true;
});
results.addEventListener('mousedown', (e) => e.preventDefault());
// A chosen result closes the search and the menus: one on the same page only scrolls, which an open panel would hide.
results.addEventListener('click', (e) => {
  // A click with a modifier opens the result elsewhere, so the search stays open.
  if (!e.target.closest('a') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  closeMenus();
  input.blur();
});
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  else if (e.key === 'Enter') results.querySelector('li.active a')?.click();
  // In Guides, Escape gives the focus to the menu's button instead (below).
  else if (e.key === 'Escape' && !input.closest('details')) input.blur();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // The focus goes back to the button of the menu it was in.
    const menu = menus.find((m) => m.open);
    if (menu?.contains(document.activeElement)) menu.querySelector('summary').focus();
    closeMenus();
  }
  if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') {
    e.preventDefault();
    focusSearch();
  }
});
