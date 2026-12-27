// The old /docs/ addresses, at the address of the old docs sitemap, so search engines recrawl them and follow their
// redirects. Remove a few months after the new site is live.
import { docsRedirects } from '../../data/redirects.js';

export function GET({ site }) {
  const body = Object.keys(docsRedirects).map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } });
}
