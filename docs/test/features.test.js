import { expect, it, vi } from 'vitest';

vi.mock('../src/data/plugin.js', () => ({ translationLocales: ['de', 'en_pt', 'fr', 'lol_us', 'zh_cn'] }));
vi.mock('../src/data/catalog.js', () => ({ default: { ranks: [] } }));

it('counts the languages as the .po files without the joke locales en_pt and lol_us, plus English', async () => {
  const { LANGUAGES } = await import('../src/data/features.js');
  expect(LANGUAGES).toBe(4);
});
