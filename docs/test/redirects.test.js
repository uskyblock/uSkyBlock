// The old addresses: every one leads to a page of the site, and becomes a Cloudflare Bulk Redirect.
import { describe, expect, it } from 'vitest';
import { bulkRedirects, bulkRedirectsCsv, ORIGIN } from '../src/lib/redirect-list.js';
import { SITE } from '../src/data/release.js';
import { redirects } from '../src/data/redirects.js';
import { sections } from '../src/data/nav.js';

describe('the redirects', () => {
  const pages = new Set(['/', '/about/', '/press/', ...sections.flatMap((s) => [...s.pages, ...(s.reference ?? [])]).map((p) => p.href)]);

  it('lead every old address to a page of the site', () => {
    for (const [old, target] of Object.entries(redirects)) {
      expect(pages, `${old} -> ${target}`).toContain(target.split('#')[0]);
    }
  });

  it('become Bulk Redirects for Cloudflare, with the exact path and a 301', () => {
    expect(ORIGIN).toBe(SITE);
    const items = bulkRedirects({ '/FAQ/': '/admins/troubleshooting/', '/Translations/': '/admins/#language' }, ORIGIN);
    expect(items[0]).toEqual({ source_url: 'uskyblock.org/FAQ/', target_url: 'https://uskyblock.org/admins/troubleshooting/', status_code: 301,
      preserve_query_string: false, include_subdomains: false, subpath_matching: false, preserve_path_suffix: false });
    expect(items[1].target_url).toBe('https://uskyblock.org/admins/#language');
    expect(bulkRedirectsCsv(items)).toBe('uskyblock.org/FAQ/,https://uskyblock.org/admins/troubleshooting/,301,FALSE,FALSE,FALSE,FALSE\n'
      + 'uskyblock.org/Translations/,https://uskyblock.org/admins/#language,301,FALSE,FALSE,FALSE,FALSE\n');
    expect(() => bulkRedirects({ 'docs/': '/' }, ORIGIN)).toThrow(/Not a path/);
  });
});
