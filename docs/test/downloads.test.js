import { describe, expect, it, vi } from 'vitest';
import { countDownloads, devBukkitTotal, formatDownloads, releaseAssetDownloads } from '../src/data/downloads.js';

describe('devBukkitTotal', () => {
  it('reads the Total Downloads figure', () => {
    const html = `<li>
                <div class="info-label">Total Downloads</div>
                <div class="info-data">155,706</div>
            </li>`;
    expect(devBukkitTotal(html)).toBe(155706);
  });

  it('fails when the page has no such figure', () => {
    expect(() => devBukkitTotal('<html>Just a moment...</html>')).toThrow(/Total Downloads/);
  });
});

describe('releaseAssetDownloads', () => {
  it('sums every asset of every release', () => {
    expect(releaseAssetDownloads([
      { assets: [{ download_count: 10 }, { download_count: 5 }] },
      { assets: [] },
      { assets: [{ download_count: 1 }] },
    ])).toBe(16);
  });
});

describe('countDownloads', () => {
  const quiet = () => vi.spyOn(console, 'warn').mockImplementation(() => {});

  it('takes each fetched count', async () => {
    expect(await countDownloads({ a: async () => 120, b: async () => 7 }, { a: 100, b: 5 })).toEqual({ a: 120, b: 7 });
  });

  it('keeps the last-known count when a source fails or falls short of it', async () => {
    const warn = quiet();
    const counts = await countDownloads(
      { down: async () => { throw new Error('503'); }, low: async () => 90, odd: async () => 'n/a' },
      { down: 50, low: 100, odd: 3 },
    );
    expect(counts).toEqual({ down: 50, low: 100, odd: 3 });
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
  });

  it('fetches nothing offline', async () => {
    const fetcher = vi.fn();
    expect(await countDownloads({ a: fetcher }, { a: 42 }, true)).toEqual({ a: 42 });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('fails on a source without a last-known count', async () => {
    await expect(countDownloads({ a: async () => 1 }, {})).rejects.toThrow(/no count for a/);
  });
});

describe('formatDownloads', () => {
  it('writes the exact total with a plus', () => {
    expect(formatDownloads(585154)).toBe('585,154+');
  });
});
