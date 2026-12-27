// The entry page's guide links and project hub.
export const routes = [
  {
    title: 'Players',
    copy: 'Learn islands, challenges, parties, and the player command flow.',
    cta: 'Start your skyblock island',
    href: '/players/',
  },
  {
    title: 'Server admins',
    copy: 'Install uSkyBlock, verify startup, and configure gameplay for your server.',
    cta: 'Set up your skyblock server',
    href: '/admins/',
    featured: true,
  },
  {
    title: 'Developers',
    copy: 'Build from source, inspect the architecture, and extend the plugin responsibly.',
    cta: 'Use the uSkyBlock API',
    href: '/developers/',
  },
];

export const hub = [
  { title: 'Guides', copy: 'How uSkyBlock works, for players, admins, and developers.', href: '/#guides' },
  { title: 'GitHub', copy: 'Source code, releases, issues, and active development.', href: 'https://github.com/uskyblock/uSkyBlock' },
  { title: 'Spigot', copy: 'Plugin listing for the Spigot ecosystem.', href: 'https://www.spigotmc.org/resources/uskyblock-revived.66795/' },
  { title: 'DevBukkit', copy: 'Project listing and historical distribution page on dev.bukkit.org.', href: 'https://dev.bukkit.org/projects/uskyblock' },
  { title: 'Hangar', copy: 'Paper-friendly release listing and discovery.', href: 'https://hangar.papermc.io/uSkyBlock/uSkyBlock' },
  { title: 'Modrinth', copy: 'Alternative release listing and discovery platform.', href: 'https://modrinth.com/plugin/uskyblock' },
];

// Screenshots of the plugin's own screens beside the feature list, in public/assets/press/ like the gallery's.
export const screens = [
  { image: 'challenge-menu', caption: 'The challenge menu', alt: 'The challenge menu, with what the Iron Farm challenge requires and rewards' },
];

// The home page gallery: screenshots of players' islands. Each is in public/assets/press/, where the press kit offers
// it: the original as a JPEG without metadata, and 16:9 WebP versions 800 and 1600 px wide.
export const gallery = [
  { image: 'starter-island', caption: 'Start with a single tree', alt: 'A starter island in the void: one tree and a chest' },
  { image: 'farm-island', caption: 'Grow it into a farm', alt: 'A skyblock island grown into farms, gardens and houses' },
  { image: 'sky-city', caption: '…and a city in the sky', alt: 'A skyblock city of floating islands, towers and platforms' },
];
