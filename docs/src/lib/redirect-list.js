// The old addresses of src/data/redirects.js as permanent redirects for Cloudflare's Bulk Redirects, which answer
// them with a real 301 in front of GitHub Pages. The redirect pages ([...redirect].astro) stay as the fallback for a
// request that reaches GitHub Pages. scripts/cloudflare-redirects.mjs writes the list and syncs it.

// The site's origin, SITE of src/data/release.js, which Node cannot load as the build does (test/redirects.test.js
// holds the two together).
export const ORIGIN = 'https://uskyblock.org';

/**
 * One Bulk Redirect per old address: the source without a scheme, so it applies to http and https, with the path's
 * exact spelling (Cloudflare, like GitHub Pages, tells /FAQ/ from /faq/); the target as a full address, its #section
 * included. Query strings are not kept, as the redirect pages don't keep them.
 * @param {Record<string, string>} redirects old path -> new path, as src/data/redirects.js has them
 * @param {string} site the site's origin, such as https://uskyblock.org
 * @returns {{source_url: string, target_url: string, status_code: 301, preserve_query_string: false,
 *   include_subdomains: false, subpath_matching: false, preserve_path_suffix: false}[]}
 */
export function bulkRedirects(redirects, site) {
  const { host } = new URL(site);
  return Object.entries(redirects).map(([old, target]) => {
    if (!old.startsWith('/') || old.includes('?') || old.includes('#')) throw new Error(`Not a path: ${old}`);
    return {
      source_url: `${host}${old}`,
      target_url: new URL(target, site).href,
      status_code: 301,
      preserve_query_string: false,
      include_subdomains: false,
      subpath_matching: false,
      preserve_path_suffix: false,
    };
  });
}

const csvField = (value) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/**
 * The list in the CSV shape the dashboard's Bulk Redirect List import takes: no header row, one redirect per line,
 * source, target, status, preserve query string, include subdomains, subpath matching, preserve path suffix.
 */
export function bulkRedirectsCsv(items) {
  return items.map((r) => [r.source_url, r.target_url, String(r.status_code), String(r.preserve_query_string).toUpperCase(),
    String(r.include_subdomains).toUpperCase(), String(r.subpath_matching).toUpperCase(),
    String(r.preserve_path_suffix).toUpperCase()].map(csvField).join(',')).join('\n') + '\n';
}
