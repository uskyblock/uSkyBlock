// The site's one navigation: the header on every page, whose menus hold every page of each guide. A guide's reference
// pages sit apart at the foot of its menu: findable, not what the site feels like.
export const sections = [
  {
    id: 'players',
    label: 'Players',
    guide: 'Player guide',
    intro: 'The player guide: your island, challenges and friends.',
    href: '/players/',
    pages: [
      { id: 'start', label: 'Start playing', blurb: 'Your island, /is, and what comes next', href: '/players/' },
      { id: 'challenges', label: 'Challenges and level', blurb: 'Every challenge, searchable; how your island level counts', href: '/players/challenges/' },
      { id: 'island', label: 'Your island', blurb: 'Home and spawn, the biome, restarting, leaving', href: '/players/island/' },
      { id: 'parties', label: 'Parties and visitors', blurb: 'Your party: invite, members, chat. Visitors: warps, trust, lock, ban', href: '/players/parties/' },
      { id: 'mechanics', label: 'Mechanics', blurb: 'The cobblestone generator, the nether, fortress mobs, guardians', href: '/players/mechanics/' },
      { id: 'resources', label: 'Resources', blurb: 'Where sand, dirt, lava, diamonds and spawn eggs come from', href: '/players/resources/' },
    ],
    reference: [
      { id: 'commands', label: 'Player commands', href: '/players/commands/' },
    ],
  },
  {
    id: 'admins',
    label: 'Admins',
    guide: 'Admin guide',
    intro: 'The admin guide: install, configure and run uSkyBlock.',
    href: '/admins/',
    pages: [
      { id: 'setup', label: 'Set up your server', blurb: 'Install, the go-live checklist, common settings', href: '/admins/' },
      { id: 'admin-challenges', label: 'Challenges and progression', blurb: 'challenges.yml, ranks, rewards, the island level', href: '/admins/challenges/' },
      { id: 'admin-islands', label: 'Islands', blurb: 'Island types, size, the nether, limits, perks', href: '/admins/islands/' },
      { id: 'customization', label: 'Customization', blurb: 'Your own wording, the tool menu, the files to tune', href: '/admins/customization/' },
      { id: 'moderation', label: 'Moderation and maintenance', blurb: 'Permission groups, other islands, purge, backups', href: '/admins/moderation/' },
      { id: 'troubleshooting', label: 'Troubleshooting', blurb: 'Start-up errors and symptoms, and what they mean', href: '/admins/troubleshooting/' },
    ],
    reference: [
      { id: 'ref-commands', label: 'Commands', href: '/admins/reference/commands/' },
      { id: 'ref-permissions', label: 'Permissions', href: '/admins/reference/permissions/' },
      { id: 'ref-config', label: 'Configuration', href: '/admins/reference/configuration/' },
      { id: 'ref-challenges', label: 'Challenge file format', href: '/admins/reference/challenge-format/' },
      { id: 'ref-placeholders', label: 'Placeholders', href: '/admins/reference/placeholders/' },
    ],
  },
  {
    id: 'developers',
    label: 'Developers',
    guide: 'Developer guide',
    intro: 'The developer guide: extend and build uSkyBlock.',
    href: '/developers/',
    pages: [
      { id: 'api', label: 'The API', blurb: 'The API artifact and its events', href: '/developers/' },
      { id: 'building', label: 'Building from source', blurb: 'Gradle, tests, the test servers', href: '/developers/building/' },
      { id: 'contributing', label: 'Contributing', blurb: 'Bugs, pull requests and translations', href: '/developers/contributing/' },
    ],
  },
];

const allPages = sections.flatMap((s) => s.pages);

export const page = (pageId) => allPages.find((p) => p.id === pageId);
/** A page's href; "parties#visit" adds the anchor. Reference pages count too. */
export const pageHref = (pageId) => {
  const [id, anchor] = pageId.split('#');
  const found = page(id) ?? sections.flatMap((s) => s.reference ?? []).find((p) => p.id === id);
  return found?.href ? `${found.href}${anchor ? `#${anchor}` : ''}` : null;
};
export const sectionOf = (pageId) => sections.find((s) => [...s.pages, ...(s.reference ?? [])].some((p) => p.id === pageId));
