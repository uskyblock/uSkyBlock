// The game's item tooltip for every element with data-tip: {title: [segments], lines: [[segments]]}.
import { COLORS, unpackTooltip } from '../lib/lore.js';

const tooltip = document.getElementById('mc-tooltip');
let owner = null;

function shadow(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) >> 2;
  const g = ((n >> 8) & 255) >> 2;
  const b = (n & 255) >> 2;
  return `rgb(${r},${g},${b})`;
}

function line(segments, extra) {
  const div = document.createElement('div');
  div.className = extra ?? 'tt-line';
  if (!segments.length) div.innerHTML = '&nbsp;';
  for (const s of segments) {
    const span = document.createElement('span');
    const color = COLORS[s.color] ?? (s.color?.startsWith('#') ? s.color : COLORS.white);
    span.style.color = color;
    span.style.setProperty('--shadow', shadow(color));
    span.textContent = s.text;
    div.append(span);
  }
  return div;
}

export function renderTip(data) {
  tooltip.replaceChildren(line(data.title ?? [], 'tt-title'), ...(data.lines ?? []).map((l) => line(l)));
}

function place(x, y) {
  const pad = 12;
  const rect = tooltip.getBoundingClientRect();
  let left = x + 18;
  let top = y - 28;
  if (left + rect.width > window.innerWidth - pad) left = Math.max(pad, x - rect.width - 18);
  if (top + rect.height > window.innerHeight - pad) top = window.innerHeight - rect.height - pad;
  if (top < pad) top = pad;
  tooltip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

// The page's tooltip table: big tooltips are kept once in <script type="application/json" class="tips">.
let table = null;
function lookup(key) {
  if (!table) {
    table = {};
    for (const script of document.querySelectorAll('script.tips')) Object.assign(table, JSON.parse(script.textContent));
  }
  return table[key] && unpackTooltip(table[key]);
}

function parseTip(value) {
  if (value.startsWith('{')) return JSON.parse(value);
  if (value.startsWith('@')) return lookup(value.slice(1));
  const bar = value.indexOf('|');
  return { title: [{ text: value.slice(bar + 1), color: value.slice(0, bar) }], lines: [] };
}

function show(el, x, y) {
  const data = parseTip(el.dataset.tip);
  if (!data) return;
  owner = el;
  renderTip(data);
  tooltip.hidden = false;
  if (x === undefined) {
    const r = el.getBoundingClientRect();
    x = r.right - 8;
    y = r.top + 8;
  }
  place(x, y);
}

function hide() {
  owner = null;
  tooltip.hidden = true;
}

document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.target.closest('[data-tip]');
  if (el && el !== owner) show(el, e.clientX, e.clientY);
});
document.addEventListener('pointermove', (e) => {
  if (owner && e.pointerType !== 'touch') place(e.clientX, e.clientY);
});
document.addEventListener('pointerout', (e) => {
  if (!owner) return;
  const to = e.relatedTarget?.closest?.('[data-tip]');
  if (to !== owner) hide();
});
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-tip]');
  if (el && e.target.matches(':focus-visible')) show(el);
});
document.addEventListener('focusout', hide);

// On touch screens a tap shows the tooltip of a slot that has nothing else to do; a tap elsewhere hides it.
document.addEventListener('click', (e) => {
  if (!matchMedia('(hover: none)').matches) return;
  const el = e.target.closest('[data-tip]');
  if (!el || el.matches('a, [data-challenge]')) {
    if (owner) hide();
    return;
  }
  if (owner === el) hide();
  else show(el);
});
window.addEventListener('scroll', hide, { passive: true });

// Slots offering a choice of items cycle through them, as the recipe book does.
const cycling = [...document.querySelectorAll('[data-cycle]')];
if (cycling.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let tick = 0;
  setInterval(() => {
    tick += 1;
    for (const el of cycling) {
      const icons = el.dataset.cycle.split(' ');
      const img = el.querySelector('img');
      if (img) img.src = `/icons/${icons[tick % icons.length]}.png`;
    }
  }, 1200);
}
