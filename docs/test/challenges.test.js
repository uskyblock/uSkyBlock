// The challenges.yml reader and the menu's tooltip, on the plugin's own file and on small cases.
import { describe, expect, it } from 'vitest';
import names from '../src/data/names.json';
import { challengesYml } from '../src/data/plugin.js';
import { legacyText, Names, readChallenges, repeatAmount } from '../src/lib/challenges.js';
import { challengeTooltip, nameText, packTooltip, unpackTooltip, wordWrap } from '../src/lib/lore.js';

const catalog = readChallenges(challengesYml, new Names(names));
const all = catalog.ranks.flatMap((r) => r.challenges);
const byId = (id) => all.find((c) => c.id === id);

describe('the bundled challenges.yml', () => {
  it('has its ranks in file order, each challenge once', () => {
    expect(catalog.ranks.length).toBeGreaterThan(0);
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
  });

  it('names every item, block and mob it asks for or gives', () => {
    const entries = all.flatMap((c) => [...c.requiredItems, ...c.requiredBlocks, ...c.requiredEntities,
      ...[c.first, c.repeat].filter(Boolean).flatMap((r) => r.items)]);
    const known = (e) => [`item.minecraft.${e.id}`, `block.minecraft.${e.id}`, `entity.minecraft.${e.id}`].some((k) => names[k]);
    expect(entries.filter((e) => !known(e)).map((e) => e.id)).toEqual([]);
  });

  it('never repeats an onIsland challenge, as the plugin does not', () => {
    expect(all.filter((c) => c.type === 'onIsland' && c.repeat)).toEqual([]);
  });

  it('opens each rank but the first with the challenges it names', () => {
    expect(catalog.ranks[0].unlock).toEqual([]);
    for (const rank of catalog.ranks.slice(1)) expect(rank.unlock.length).toBeGreaterThan(0);
  });
});

describe('reading', () => {
  it('reads legacy colours', () => {
    expect(legacyText('&7Cobble &aStone')).toEqual([{ text: 'Cobble ', color: 'gray' }, { text: 'Stone', color: 'green' }]);
  });

  it('reads items with chances, components and a change per repeat', () => {
    const { ranks } = readChallenges(`ranks:
  Tier1:
    name: '&7Novice'
    challenges:
      one:
        type: onPlayer
        requiredItems:
          - cobblestone:64;+16
        reward:
          text: a pickaxe
          items:
            - '{p=0.25}iron_pickaxe[enchantments={unbreaking:1}]:1'
          permission: usb.biome.jungle
          xp: 5
        repeatable: true
      two:
        type: onIsland
        requiredEntities:
          - Sheep:{"Color":"LIGHT_GRAY"}
          - IRON_GOLEM:2
        reward:
          text: wool
`, new Names(names));
    const [one, two] = ranks[0].challenges;
    expect(one.requiredItems[0]).toMatchObject({ id: 'cobblestone', amount: 64, repeat: { op: '+', step: 16 } });
    expect(repeatAmount(one.requiredItems[0], 1)).toBe(80);
    expect(one.first.items[0]).toMatchObject({ id: 'iron_pickaxe', chance: 0.25, glint: true });
    expect(one.first.biomes).toEqual(['Jungle']);
    expect(one.repeat).toBe(one.first);
    expect(two.requiredEntities.map((e) => [e.name, e.amount])).toEqual([['Light Gray Sheep', 1], ['Iron Golem', 2]]);
    expect(two.repeat).toBeNull();
  });
});

describe('the tooltip', () => {
  it('words a challenge as the menu does, for a player who has not completed it', () => {
    const lines = challengeTooltip(byId('ironfarm')).lines.map(nameText);
    expect(lines).toContain('This challenge requires:');
    expect(lines).toContain('30x Oak Door');
    expect(lines).toContain('Must be within 50 meters.');
    expect(lines.at(-2)).toBe('Total completions: 0');
    expect(lines.at(-1)).toBe('Click to complete this challenge.');
  });

  it('wraps as the plugin wraps: the first line shorter', () => {
    expect(wordWrap('2 gold blocks, 1 diamond block', 20, 30)).toEqual(['2 gold blocks, 1', 'diamond block']);
  });

  it('packs and unpacks', () => {
    const tip = challengeTooltip(byId('cobblestonegenerator'));
    expect(unpackTooltip(packTooltip(tip))).toEqual(tip);
  });
});
