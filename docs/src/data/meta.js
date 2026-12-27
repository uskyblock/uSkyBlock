// The search snippet of every page: its <title> and meta description, by address. The site frame reads it for each
// page, and the redirect pages of old addresses carry their target's. Titles without "uSkyBlock" get " · uSkyBlock".
import { CHALLENGES, RANKS } from './features.js';
import { firstYear, minecraft } from './release.js';
import { downloads } from './downloads.js';

const pages = {
  '/': {
    title: 'uSkyBlock - Ultimate SkyBlock plugin for Paper & Spigot',
    description: `Free, open-source Skyblock plugin for Paper and Spigot, Minecraft ${minecraft.range}, actively maintained. ${CHALLENGES} challenges, island levels, parties and Nether islands. ${downloads} downloads.`,
  },
  '/about/': {
    title: `About uSkyBlock: Ultimate SkyBlock since ${firstYear}`,
    description: `uSkyBlock goes back to skySMP in 2011 and Talabrek's Ultimate SkyBlock. Its history to today, who maintains it, and its GPLv3 licence.`,
  },
  '/press/': {
    title: 'uSkyBlock press kit: logo, screenshots and facts',
    description: `Descriptions, facts, screenshots, artwork and icon of uSkyBlock, the free Skyblock plugin for Paper and Spigot, Minecraft ${minecraft.range}. Free to use in articles and videos.`,
  },
  '/players/': {
    title: 'How to start Skyblock: your first island',
    description: 'Start your skyblock island with /is: what is in the starter chest, how to build a cobblestone generator with ice and lava, and your first challenges.',
  },
  '/players/challenges/': {
    title: `Skyblock challenges list: all ${CHALLENGES} challenges`,
    description: `All ${CHALLENGES} uSkyBlock challenges in ${RANKS} ranks, from Cobble Stone Generator to World Foods: what each needs, what it gives, and what each rank asks for.`,
  },
  '/players/mechanics/': {
    title: 'Skyblock mechanics: generator, blazes, guardians',
    description: 'How to build a cobblestone generator, get lava back from obsidian, grow the nether by mining it, spawn blazes and wither skeletons on nether bricks and farm guardians.',
  },
  '/players/island/': {
    title: 'Skyblock island home, biome and restart',
    description: 'Set your island home, go to spawn, change and unlock island biomes, and restart or leave your skyblock island, with /is and the island menu.',
  },
  '/players/parties/': {
    title: 'Skyblock party commands: invite, chat, warps',
    description: 'Play skyblock with friends: invite party members with /is invite, set what each can do, chat as a party, open a warp, and trust, lock out or ban visitors.',
  },
  '/players/resources/': {
    title: 'How to get sand, dirt and lava in Skyblock',
    description: 'Which uSkyBlock challenge gives sand, dirt, gravel, lava, grass, diamonds and more, the first time and on repeat, and what you build for the rest.',
  },
  '/players/commands/': {
    title: 'Skyblock player commands: /is and /c',
    description: 'Every player command of uSkyBlock: /is for your island, party, warps and visitors, /is top for the island ranking, /c for challenges, and /it and /ptk to chat.',
  },
  '/admins/': {
    title: 'Install and set up uSkyBlock: Skyblock server setup',
    description: `Skyblock server setup and installation: install uSkyBlock with WorldEdit and WorldGuard on Paper or Spigot for Minecraft ${minecraft.range}, pick a language, set up updates, and go live.`,
  },
  '/admins/challenges/': {
    title: 'Skyblock challenges plugin: ranks and rewards',
    description: `Use the ${CHALLENGES} bundled skyblock challenges as they are or write your own: ranks, item, XP, money and permission rewards, repeat rewards and island level gates.`,
  },
  '/admins/islands/': {
    title: 'Skyblock island schematics, size and limits',
    description: 'Configure skyblock islands: custom island schematics, size and spacing, the nether, mob and block limits, donor perks and visitor protection.',
  },
  '/admins/customization/': {
    title: 'Customize uSkyBlock: messages and bundled files',
    description: 'Replace any uSkyBlock message with your own wording in a .po file, set up the tool menu, and tune challenges.yml, biomes.yml and the level config.',
  },
  '/admins/moderation/': {
    title: 'Skyblock server admin: purge, backups, staff',
    description: 'Run a skyblock server: permission groups for staff, admin commands on any island, purging abandoned islands, backups and the island regions.',
  },
  '/admins/troubleshooting/': {
    title: 'uSkyBlock troubleshooting: errors and fixes',
    description: "Fix uSkyBlock start-up errors, WorldEdit and WorldGuard version messages, players who can't build on their island, wrong island levels and language issues.",
  },
  '/admins/reference/commands/': {
    title: 'uSkyBlock commands: /is, /c and /usb list',
    description: 'Every uSkyBlock command, for players and admins: /is, /c and /usb, with the permission each needs.',
  },
  '/admins/reference/permissions/': {
    title: 'uSkyBlock permissions: every node (usb.*)',
    description: 'Every uSkyBlock permission node: the usb.use, usb.social, usb.mod and usb.admin groups, wildcards, and the notable single nodes.',
  },
  '/admins/reference/configuration/': {
    title: 'uSkyBlock config.yml: every setting explained',
    description: "Every setting in uSkyBlock's config.yml with its default: island size, language, protection, spawning, party, Nether and update options.",
  },
  '/admins/reference/challenge-format/': {
    title: 'challenges.yml: custom Skyblock challenges',
    description: 'Write custom skyblock challenges: the challenges.yml format with ranks, requirements, items with components, rewards, repeat rewards and commands.',
  },
  '/admins/reference/placeholders/': {
    title: 'uSkyBlock PlaceholderAPI placeholders (%uskyblock_%)',
    description: 'All uSkyBlock PlaceholderAPI placeholders, such as %uskyblock_island_level%, for scoreboards, tab lists and chat.',
  },
  '/developers/': {
    title: 'uSkyBlock API: islands, levels and events for plugins',
    description: 'Use the uSkyBlock API from your own plugin: the APIv2 artifact, looking up islands, levels and the top list, and listening to island events.',
  },
  '/developers/building/': {
    title: 'Build uSkyBlock from source (Gradle, Java 21)',
    description: 'Build the uSkyBlock jar from source with the Gradle wrapper and Java 21, rebuild the translation templates, and run the live-server tests.',
  },
  '/developers/contributing/': {
    title: 'Contribute to uSkyBlock: bugs, translations, code',
    description: 'uSkyBlock is open source (GPLv3). Report a bug or request a feature on GitHub, fix a translation in its .po file, or send a pull request.',
  },
  '/404/': {
    title: 'Page not found',
    description: 'This page does not exist. Find what you were looking for in the player, admin and developer guides of uSkyBlock, the Skyblock plugin.',
  },
};

/** The snippet of the page at an address ("/players/", or with a #section); fails the build for a page without one. */
export function pageMeta(path) {
  const found = pages[path.split('#')[0]];
  if (!found) throw new Error(`No title and description for ${path} in src/data/meta.js`);
  const title = found.title.includes('uSkyBlock') ? found.title : `${found.title} · uSkyBlock`;
  return { title, description: found.description };
}
