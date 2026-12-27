// The biome menu's entries (the plugin's biomes.yml) and which challenge unlocks each biome (challenges.yml).
import { parse } from 'yaml';
import { biomesYml as text } from './plugin.js';
import catalog from './catalog.js';
import names from './names.json';
import { nameText } from '../lib/lore.js';

export const biomes = Object.entries(parse(text).biomes).map(([key, b]) => ({
  key,
  // As the menu shows it: the admin's name, or Minecraft's.
  name: String(b.name ?? '').trim() || names[`biome.minecraft.${key}`],
  icon: b.displayItem,
  description: String(b.description ?? '').split('\n').map((l) => l.trim()).filter(Boolean),
}));

/** Biome name → the challenges whose reward unlocks it (a usb.biome.<name> permission). */
export const unlockedBy = {};
for (const rank of catalog.ranks) {
  for (const c of rank.challenges) {
    const biomeNames = new Set([c.first, c.repeat].filter(Boolean).flatMap((reward) => reward.biomes));
    for (const biome of biomeNames) {
      (unlockedBy[biome] ??= []).push({ id: c.id, name: nameText(c.name), rank: nameText(rank.name) });
    }
  }
}
