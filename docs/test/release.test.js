import { describe, expect, it } from 'vitest';
import { minecraftOf } from '../src/data/release.js';
import { fillPlaceholders } from '../src/lib/release-markdown.js';

describe('minecraftOf', () => {
  it('names one version alone', () => {
    expect(minecraftOf('minecraftVersions=26.3\n')).toEqual({ latest: '26.3', range: '26.3' });
  });

  it('names more versions as the oldest to the newest', () => {
    expect(minecraftOf('minecraftVersions=26.3,26.4\n').range).toBe('26.3 to 26.4');
    expect(minecraftOf('minecraftVersions=26.3, 26.4, 27.1\n')).toEqual({ latest: '27.1', range: '26.3 to 27.1' });
  });

  it('drops empty entries, as the build does', () => {
    expect(minecraftOf('minecraftVersions=26.3,26.4,\n')).toEqual({ latest: '26.4', range: '26.3 to 26.4' });
    expect(minecraftOf('minecraftVersions=,26.3\n')).toEqual({ latest: '26.3', range: '26.3' });
  });
});

describe('fillPlaceholders', () => {
  const values = { 'minecraft.latest': '26.4', 'worldedit.minimum': '7.2.12' };

  it('replaces each placeholder with its value', () => {
    expect(fillPlaceholders('Paper {minecraft.latest}, WorldEdit {worldedit.minimum} or {worldedit.minimum}+', values, 'page.md'))
      .toBe('Paper 26.4, WorldEdit 7.2.12 or 7.2.12+');
  });

  it('fails on an unknown placeholder, naming the page', () => {
    expect(() => fillPlaceholders('Minecraft {minecraft.oldest}', values, 'file:///docs/src/pages/admins/index.md'))
      .toThrow('Unknown placeholder {minecraft.oldest} in file:///docs/src/pages/admins/index.md');
  });
});
