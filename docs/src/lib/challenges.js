// Reads the plugin's challenges.yml as the plugin does (ChallengeFactory, Rank, ItemStackUtil, EntityMatch) into what
// the pages show: the ranks in file order, their challenges, what each needs and what it gives.
import { parseDocument } from 'yaml';

// The legacy colour codes of names and descriptions (&7, §7).
const LEGACY = {
  0: 'black', 1: 'dark_blue', 2: 'dark_green', 3: 'dark_aqua', 4: 'dark_red', 5: 'dark_purple', 6: 'gold', 7: 'gray',
  8: 'dark_gray', 9: 'blue', a: 'green', b: 'aqua', c: 'red', d: 'light_purple', e: 'yellow', f: 'white',
};

/** A text with legacy colour codes as segments [{text, color}]; formatting codes are dropped. */
export function legacyText(text, color = 'white') {
  const segments = [];
  let current = color;
  // split with a group: text at even places, the code after each & at odd ones.
  String(text ?? '').split(/[&§]([0-9a-fk-or])/i).forEach((part, i) => {
    if (i % 2 === 1) {
      const code = part.toLowerCase();
      if (LEGACY[code]) current = LEGACY[code];
      else if (code === 'r') current = color;
    } else if (part) {
      segments.push({ text: part, color: current });
    }
  });
  return segments;
}

export const plainText = (segments) => segments.map((s) => s.text).join('');
const titleCase = (id) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * The English names of the game, from names.json: an item or block by its id, a mob by its type, a colour by its name.
 */
export class Names {
  constructor(names) {
    this.names = names;
  }

  item(id) {
    return this.names[`item.minecraft.${id}`] ?? this.names[`block.minecraft.${id}`] ?? titleCase(id);
  }

  block(id) {
    return this.names[`block.minecraft.${id}`] ?? this.names[`item.minecraft.${id}`] ?? titleCase(id);
  }

  entity(id) {
    return this.names[`entity.minecraft.${id}`] ?? titleCase(id);
  }

  biome(id) {
    return this.names[`biome.minecraft.${id}`] ?? titleCase(id);
  }
}

/** "minecraft:iron_pickaxe[enchantments={unbreaking:1}]" -> {id: 'iron_pickaxe', glint: true}. */
function itemType(type) {
  const id = type.replace(/\[.*$/, '').replace(/^minecraft:/, '').toLowerCase();
  return { id, glint: /enchantments=/.test(type) };
}

// Display items that are blocks without an item of their own get a stand-in icon.
const ICONS = { nether_portal: 'obsidian', end_portal: 'end_portal_frame' };

// ItemStackUtil: [{p=<chance>}]<item>:<amount>[;<op><n>], the item with its components in square brackets.
const ITEM = /^(?:\{p=([0-9.]+)\})?(.+?):(\d+)(?:;([-+*/])(\d+))?$/;
// ChallengeFactory.ENTITY_PATTERN
const ENTITY = /^([a-zA-Z0-9_]+)(:\{.*\})?(?::([0-9]+))?$/;

function item(spec, names) {
  const match = String(spec).trim().match(ITEM);
  if (!match) throw new Error(`challenges.yml: not an item: ${spec}`);
  const [, chance, type, amount, op, step] = match;
  const { id, glint } = itemType(type);
  return {
    id, name: names.item(id), icon: id, glint, amount: Number(amount),
    chance: chance === undefined ? 1 : Number(chance),
    ...(op && { repeat: { op, step: Number(step) } }),
  };
}

function block(spec, names) {
  const match = String(spec).trim().match(ITEM);
  if (!match) throw new Error(`challenges.yml: not a block: ${spec}`);
  const { id } = itemType(match[2]);
  return { id, name: names.block(id), icon: id, amount: Number(match[3]) };
}

function entity(spec, names) {
  const match = String(spec).trim().match(ENTITY);
  if (!match) throw new Error(`challenges.yml: not a mob: ${spec}`);
  const id = match[1].toLowerCase();
  const meta = match[2] ? JSON.parse(match[2].slice(1)) : {};
  // EntityMatch.getDisplayName: the colour in front, as "Light Gray".
  const color = meta.Color ?? meta.color;
  const prefix = color ? `${titleCase(String(color).toLowerCase())} ` : '';
  return { id, name: `${prefix}${names.entity(id)}`, icon: `${id}_spawn_egg`, amount: Number(match[3] ?? 1) };
}

function reward(section, names) {
  if (!section) return null;
  const items = Array.isArray(section.items) ? section.items : String(section.items ?? '').split(' ').filter(Boolean);
  const permissions = String(section.permission ?? '').split(' ').filter(Boolean);
  return {
    text: legacyText(section.text ?? '&4Unknown', 'aqua'),
    items: items.map((spec) => item(spec, names)),
    currency: Number(section.currency ?? 0),
    xp: Number(section.xp ?? 0),
    permissions,
    // A usb.biome.<name> permission lets the island's members use that biome.
    biomes: permissions.filter((p) => p.startsWith('usb.biome.')).map((p) => names.biome(p.slice('usb.biome.'.length))),
  };
}

// The parser of the build is strict where the plugin's is not: a command written over two lines, which no page shows,
// is all it may complain about.
function checkParse(doc, text) {
  const lines = text.split('\n');
  const inCommand = (n) => [lines[n - 1], lines[n - 2]].some((l) => /^\s*- '(op|console):/.test(l ?? ''));
  const other = doc.errors.filter((e) => !inCommand(e.linePos?.[0]?.line ?? 0));
  if (other.length) throw new Error(`challenges.yml: ${other[0].message}`);
}

/**
 * @param {string} text challenges.yml
 * @param {Names} names
 */
export function readChallenges(text, names) {
  const doc = parseDocument(text);
  checkParse(doc, text);
  const root = doc.toJS();
  const defaults = {
    rankLeeway: root.rankLeeway ?? 1,
    // ChallengeFactory reads requiresPreviousRank.
    requiresPreviousRank: root.requiresPreviousRank ?? true,
  };
  const ranks = [];
  for (const [id, rank] of Object.entries(root.ranks ?? {})) {
    const challenges = Object.entries(rank.challenges ?? {})
      .filter(([, c]) => !c.disabled)
      .map(([cid, c]) => {
        const type = c.type ?? 'onPlayer';
        const first = reward(c.reward, names);
        const repeat = reward(c.repeatReward, names) ?? (c.repeatable ? first : null);
        return {
          id: cid,
          name: legacyText(c.name ?? cid),
          description: c.description ? String(c.description) : '',
          type,
          icon: ((id) => ICONS[id] ?? id)(itemType(String(c.displayItem ?? 'stone')).id),
          radius: Number(c.radius ?? 10),
          takeItems: c.takeItems ?? true,
          requiredItems: (c.requiredItems ?? []).map((s) => item(s, names)),
          requiredBlocks: (c.requiredBlocks ?? []).map((s) => block(s, names)),
          requiredEntities: (c.requiredEntities ?? []).map((s) => entity(s, names)),
          requiredLevel: type === 'islandLevel' ? Number(c.requiredLevel ?? 0) : 0,
          requiredChallenges: (c.requiredChallenges ?? []).map(String),
          first,
          // ChallengeLogic never repeats an onIsland challenge.
          repeat: type === 'onIsland' ? null : repeat,
        };
      });
    ranks.push({ id, name: legacyText(rank.name ?? id), requires: rank.requires ?? null, challenges });
  }
  // Rank.getMissingRequirements: the challenges of the rank before it, all but the leeway, and the challenges it names.
  ranks.forEach((rank, i) => {
    const previous = ranks[i - 1];
    const leeway = rank.requires ? rank.requires.rankLeeway ?? defaults.rankLeeway : defaults.rankLeeway;
    const needed = previous && (rank.requires || defaults.requiresPreviousRank)
      ? Math.max(0, previous.challenges.length - leeway) : 0;
    const byId = new Map(ranks.flatMap((r) => r.challenges.map((c) => [c.id, c])));
    rank.unlock = [
      ...(needed ? [{ type: 'rank', rank: previous, count: needed }] : []),
      ...(rank.requires?.challenges ?? []).map((cid) => ({ type: 'challenge', challenge: byId.get(String(cid).toLowerCase()) }))
        .filter((u) => u.challenge),
    ];
  });
  return { ranks };
}

/** What a requirement amount is after `times` completions within the reset time (ItemRequirement.amountForRepetitions). */
export function repeatAmount(entry, times) {
  if (!entry.repeat) return entry.amount;
  const { op, step } = entry.repeat;
  const value = { '+': entry.amount + step * times, '-': entry.amount - step * times, '*': entry.amount * step ** times,
    '/': entry.amount / step ** times }[op];
  return Math.floor(value);
}
