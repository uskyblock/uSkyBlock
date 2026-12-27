// What uSkyBlock offers, for the entry page's feature section, its FAQ and the structured data.
// Feature lists name no default numbers; exact minimums live only in the admin guide's What you need.
import catalog from './catalog.js';
import { translationLocales } from './plugin.js';
import { minecraft, optionalPlugins, firstYear, version } from './release.js';

export const CHALLENGES = catalog.ranks.reduce((n, rank) => n + rank.challenges.length, 0);
export const RANKS = catalog.ranks.length;
export const LANGUAGES = 1 + translationLocales.filter((locale) => !['en_pt', 'lol_us'].includes(locale)).length;

export const features = [
  {
    title: 'A nether island for every island',
    copy: 'Each island gets its own nether island, which grows as you mine it: netherrack, quartz, soul sand and glowstone spread from the blocks you break.',
    icon: 'netherrack',
    href: '/players/mechanics/#nether',
  },
  {
    title: `${CHALLENGES} challenges and island levels`,
    copy: `${RANKS} ranks take you from the first cobblestone generator to great builds and dishes from around the world. The island level and the top list compare the islands.`,
    icon: 'diamond_ore',
    href: '/players/challenges/',
  },
  {
    title: 'Everything is built in',
    copy: 'Islands, parties, challenges, island level and top list, warps, biomes, limits and the nether: one plugin, ready to use. No addons to collect.',
    icon: 'chest',
    href: '/admins/',
  },
  {
    title: 'Maintained for modern servers',
    copy: `Runs on Paper, Spigot and Paper forks for Minecraft ${minecraft.range}, creates islands with WorldEdit or FastAsyncWorldEdit, and follows each new Minecraft version.`,
    icon: 'paper',
    href: '/admins/#what-you-need',
  },
  {
    title: 'International by default',
    copy: `${LANGUAGES} bundled languages. Pick the server's language with /usb lang, and customize any message.`,
    icon: 'globe_banner_pattern',
    href: '/admins/#language',
  },
  {
    title: 'Make it your own',
    copy: 'Everything is customizable to make your server experience unique: challenges, island templates, limits, donor perks, messages, and much more.',
    icon: 'crafting_table',
    href: '/admins/reference/configuration/',
  },
  {
    title: 'Works with your other plugins',
    copy: 'Integrate it even further: PlaceholderAPI placeholders, Vault money rewards, Multiverse support, and an API for your own plugins.',
    icon: 'redstone',
    href: '/developers/',
  },
];

export const alsoIncluded = [
  { text: 'Support for multiple island templates', href: '/admins/islands/#island-types-and-custom-island-schematics' },
  { text: 'Configurable server donor perks', href: '/admins/islands/#perks' },
  { text: 'Visitor management: trust, ban and lock', href: '/players/parties/#control' },
  { text: 'Member permissions for each party member', href: '/players/parties/#party' },
  { text: 'Island warps', href: '/players/parties/#visit' },
  { text: 'Biomes can be changed by the players', href: '/players/island/#biome' },
  { text: 'Island and party chats', href: '/players/parties/#chat' },
  { text: 'Island logs and abandoned island purge', href: '/admins/moderation/' },
  { text: 'Automatic updates, or update notices only', href: '/admins/#go-live-checklist' },
];

// An answer may hold a link inside its text, as HTML; `link` follows the answer.
export const faq = [
  {
    q: 'Is uSkyBlock free?',
    a: 'Yes. uSkyBlock is open source under the GPLv3, with no paid version.',
  },
  {
    q: 'Is uSkyBlock the same as Ultimate SkyBlock?',
    a: `Yes. uSkyBlock is short for Ultimate SkyBlock, which Talabrek first released in ${firstYear}. See the <a href="/about/#history">project history</a>.`,
  },
  {
    q: 'Is uSkyBlock still maintained?',
    a: `Yes. uSkyBlock ${version} runs on Minecraft ${minecraft.range}, and new releases follow new Minecraft versions.`,
    link: { href: '/about/#maintainers', label: 'The team behind it' },
  },
  {
    q: 'What is the best skyblock plugin for Paper?',
    a: `It depends on what your server needs. uSkyBlock fits if you want everything in one free, open-source plugin: islands with their own nether, ${CHALLENGES} challenges in ${RANKS} ranks, island levels and a top list, parties, warps and biomes, ${LANGUAGES} languages, and full customization, with PlaceholderAPI and Vault support. Actively maintained since ${firstYear}.`,
    link: { href: '/admins/', label: 'Set up your skyblock server' },
  },
  {
    q: 'Which Minecraft versions does uSkyBlock support?',
    a: `uSkyBlock ${version} runs on Paper, Spigot and Paper forks for Minecraft ${minecraft.range}. Servers on an older Minecraft version can use an older uSkyBlock.`,
    link: { href: '/admins/#minecraft-versions', label: 'Every version' },
  },
  {
    q: 'What do I need to install? Do I need Multiverse?',
    a: `WorldEdit or FastAsyncWorldEdit, and WorldGuard. Multiverse is not needed: uSkyBlock manages its own worlds. Optional: ${optionalPlugins}.`,
    link: { href: '/admins/#what-you-need', label: 'Requirements' },
  },
  {
    q: 'Does uSkyBlock have nether islands?',
    a: 'Yes. Each island has a nether island, which grows as its players mine it.',
    link: { href: '/admins/islands/#the-nether', label: 'The nether' },
  },
  {
    q: 'Is uSkyBlock the same as "uSkyBlock Revived"?',
    a: 'Yes. uSkyBlock Revived is the name of our Spigot listing; it is the same plugin and the same project.',
  },
];
