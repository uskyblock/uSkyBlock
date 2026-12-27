// Old addresses and where each one lives now. src/pages/[...redirect].astro turns every entry into a redirect page.
// GitHub Pages matches paths case-sensitively, so each old path keeps its exact spelling.

// The MkDocs pages that were published under /docs/.
export const docsRedirects = {
  '/docs/': '/',
  '/docs/players/': '/players/',
  '/docs/players/mechanics/': '/players/mechanics/',
  '/docs/admin/setup/': '/admins/',
  '/docs/admin/customization/': '/admins/islands/',
  '/docs/admin/challenges/': '/admins/challenges/',
  '/docs/admin/commands/': '/admins/reference/commands/',
  '/docs/admin/config-reference/': '/admins/reference/configuration/',
  '/docs/developers/': '/developers/',
  '/docs/developers/live-server-harness/': '/developers/building/#tests',
  '/docs/contributing/': '/developers/contributing/',
  // The main repo published the docs here before they moved to /docs/.
  '/uSkyBlock/': '/',
};

// ultimateskyblock.net forwards to uskyblock.org and keeps the path: its old site and the wiki pages behind it.
const wikiRedirects = {
  '/Home/': '/',
  '/_Sidebar/': '/',
  '/Features/': '/',
  '/offer/': '/',
  '/privacy_policy/': '/',
  '/tweets/': '/',
  '/videos/': '/',
  '/Installation/': '/admins/',
  '/Translations/': '/admins/#language',
  '/The-use-of-3rd-party-plugins/': '/admins/',
  '/Configuration/': '/admins/reference/configuration/',
  '/config.yml/': '/admins/reference/configuration/',
  '/commands-in-config/': '/admins/reference/configuration/',
  // The wiki's "Commands & Permissions": GitHub Pages decodes %26 before it looks for the folder.
  '/Commands-&-Permissions/': '/admins/reference/commands/',
  '/Commands-and-Permissions/': '/admins/reference/commands/',
  '/Challenges/': '/admins/challenges/',
  '/challenges.yml/': '/admins/reference/challenge-format/',
  '/Custom-Island/': '/admins/islands/',
  '/Multiple-use-of-islands/': '/admins/islands/',
  '/SkyGrid/': '/admins/islands/',
  '/levelConfig.yml/': '/admins/challenges/#the-island-level',
  '/Nether-and-uSkyBlock/': '/admins/islands/#the-nether',
  '/FAQ/': '/admins/troubleshooting/',
  '/Roadmap/': '/',
  '/Building/': '/developers/building/',
  '/Developing-using-IntelliJ-IDEA/': '/developers/building/',
  '/Coding-Guidelines/': '/developers/contributing/',
  '/uSkyBlock-API/': '/developers/',
  '/Release-Management/': '/developers/',
  '/Release-Verification/': '/developers/',
  '/Test-Cases/': '/developers/',
};

export const redirects = { ...docsRedirects, ...wikiRedirects };
