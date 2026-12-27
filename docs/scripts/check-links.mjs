// Checks every internal link of the built site: the page exists and, for a #anchor, so does the id on it. Also fails
// on a placeholder left in a page, as text or URL-encoded, where src/lib/release-markdown.js does not reach, and on an
// object a page printed as text, [object Object].
// node scripts/check-links.mjs [dist folder]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist';
const pages = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.html')) pages.push(path);
  }
};
walk(root);

const fileOf = (url) => {
  const clean = url.split('?')[0];
  const candidates = [join(root, clean), join(root, clean, 'index.html'), join(root, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
};
const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
};

let checked = 0;
const broken = [];
const placeholders = [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const self = '/' + page.slice(root.length + 1).replace(/index\.html$/, '');
  for (const [placeholder] of html.matchAll(/\{\w+\.\w+\}|%7B\w+\.\w+%7D|\[object Object\]/gi)) placeholders.push(`${self}: ${placeholder}`);
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    const [path, anchor] = href.split('#');
    const target = path === '' ? fileOf(self) : fileOf(path);
    checked++;
    if (!target) { broken.push(`${self} -> ${href} (no page)`); continue; }
    if (anchor && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(anchor))) broken.push(`${self} -> ${href} (no #${anchor})`);
  }
}
console.log(`${pages.length} pages, ${checked} internal links checked, ${broken.length} broken, ${placeholders.length} placeholders left`);
for (const b of [...new Set(broken)]) console.log('  ' + b);
for (const p of placeholders) console.log('  ' + p);
process.exit(broken.length || placeholders.length ? 1 : 0);
