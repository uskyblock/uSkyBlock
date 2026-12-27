// The sitemap: every page except the redirect pages of old addresses ([...redirect].astro) and the 404 page.
// <lastmod> is the date of the last commit to the page's source and to the plugin files it shows. A shallow clone
// has no such history, so the sitemap then goes without dates rather than with wrong ones.
import { execFileSync } from 'node:child_process';

const pages = import.meta.glob('./**/*.{astro,md}');

const RESOURCES = '../uSkyBlock-Core/src/main/resources/';
// Sources besides the page file, relative to docs/.
const SOURCES = {
  './index.astro': ['src/data/features.js', 'src/data/landing.js', 'src/data/release.js', `${RESOURCES}challenges.yml`],
  './press.astro': ['src/data/features.js', 'src/data/release.js', `${RESOURCES}challenges.yml`],
  './players/index.astro': [`${RESOURCES}config.yml`, `${RESOURCES}challenges.yml`],
  './players/challenges.astro': [`${RESOURCES}challenges.yml`, 'src/lib/challenges.js', 'src/lib/lore.js'],
  './players/island.astro': [`${RESOURCES}biomes.yml`, `${RESOURCES}challenges.yml`],
  './players/mechanics.astro': [`${RESOURCES}config.yml`],
  './players/resources.astro': [`${RESOURCES}challenges.yml`, 'src/lib/challenges.js'],
  './admins/reference/commands.astro': ['src/reference/'],
  './admins/reference/permissions.astro': [`${RESOURCES}plugin.yml`, 'src/reference/'],
  './admins/reference/configuration.astro': [`${RESOURCES}config.yml`],
};

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const hasHistory = (() => {
  try {
    return git('rev-parse', '--is-shallow-repository') === 'false';
  } catch {
    return false;
  }
})();
const lastmod = (file) => (hasHistory ? git('log', '-1', '--format=%cI', '--', `src/pages/${file.slice(2)}`, ...(SOURCES[file] ?? [])) : '');

export function GET({ site }) {
  const entries = Object.keys(pages)
    .filter((file) => !file.includes('[') && file !== './404.astro')
    .map((file) => {
      const path = file.replace(/^\.\//, '/').replace(/(index)?\.(astro|md)$/, '').replace(/([^/])$/, '$1/');
      return { url: path === '/' ? site.origin : new URL(path, site).href, date: lastmod(file) };
    })
    .sort((a, b) => a.url.localeCompare(b.url));
  const body = entries.map((e) => `  <url><loc>${e.url}</loc>${e.date ? `<lastmod>${e.date}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } });
}
