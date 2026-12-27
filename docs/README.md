# uSkyBlock website

The plugin's website, https://uskyblock.org: the entry page, the player, admin and developer guides with the admin
reference, the about page and the press kit. Built with [Astro](https://astro.build) into static pages.

## Run it

```sh
npm ci
npm test                     # the unit tests
npm run dev                  # while editing
npm run build                # into dist/
npm run check-links          # every internal link and #anchor of the build, and no placeholder left
npx astro preview            # serve the build
```

## Where the content comes from

- **Hand-written pages** are in `src/pages/`: Markdown for the admin and developer guides, Astro for the player
  guide, the entry page, the about page and the press kit.
- **Release values** come from `src/data/release.js`: the latest release is the newest release tag (`v1.2.3`)
  reachable from the commit being built, and its Minecraft versions come from `minecraftVersions` in that tag's
  `gradle.properties`, as does the admin guide's version table, one row per run of releases with the same versions.
  The working tree's `gradle.properties` holds the version in development, so it is not used. The build needs the
  tags (`git fetch --tags`; `fetch-depth: 0` in GitHub Actions) and stops without them. Markdown pages write them as placeholders such as `{minecraft.latest}`, listed in
  `src/lib/release-markdown.js`. Placeholders work in page bodies only, not in frontmatter, link addresses or alt text;
  `npm run check-links` fails on any left in the build.
- **Downloads** are summed when the site is built (`src/data/downloads.js`): Spigot (resources 66795 and 2280, through
  Spiget), DevBukkit's project page, Modrinth, Hangar and the GitHub releases of uskyblock/uSkyBlock and rlf/uSkyBlock,
  shown as the exact total with a "+". A source that does not answer counts with its last-known count from
  `src/data/downloads.json`, so the build never fails on a platform; raise those counts now and then. Tests and
  `SITE_OFFLINE=1 npm run build` fetch nothing.
- **The plugin's files**, read at build time from this repository (`src/data/plugin.js`): `config.yml` (the
  configuration reference, the starter chest, the terraforming, fortress and guardian numbers), `plugin.yml` (the
  permissions), `biomes.yml` (the biomes), `challenges.yml` (the challenge pages, the resources page, the counts on the
  entry page) and the `.po` files in `i18n/player_facing/` (the language count). Nothing is copied, so the site shows
  what the plugin ships.
- **The challenges** are read by `src/lib/challenges.js` as the plugin reads them (`ChallengeFactory`, `Rank`,
  `ItemStackUtil`, `EntityMatch`). Their tooltips are worded by `src/lib/lore.js` as `Challenge.getDisplayItem` words
  them for a player who has not completed the challenge. `src/data/names.json` holds the game's English names of
  items, blocks, mobs and biomes.
- **The command reference** in `src/reference/commands.md` is written by hand from the plugin's command tree and
  `plugin.yml`, in the sections and table columns the pages read. Update it when a command changes.
- **The island menus** in `src/data/screens.js` are copied by hand from the plugin's `menu/SkyBlockMenu.java`.
- **Game assets** are committed: `public/icons/` (item icons from the Minecraft Wiki, rendered where the wiki has
  none) and `public/scenes/` (the scenes of the mechanics page). `scripts/fonts.py` builds the fonts and
  `scripts/favicons.py` the icons.

## Addresses

`site` in `astro.config.mjs` sets the canonical and social tags, `public/robots.txt` and `/sitemap.xml`. Every
page's `<title>` and meta description are in `src/data/meta.js`. Old addresses redirect to their new pages
(`src/data/redirects.js`), keeping a `#section`: the MkDocs pages that were published under `/docs/`, and the wiki
pages of ultimateskyblock.net, which forwards to uskyblock.org with the path. The press kit's screenshots stay at the
old site's addresses, in `public/assets/press/`, where the homepage takes them from too. `/docs/sitemap.xml` lists the
old `/docs/` addresses for the search engines that still know them. The sitemap dates each page by the last commit to
its source; it needs the full git history (`fetch-depth: 0` in a GitHub Actions checkout) and leaves the dates out in
a shallow clone.

## Redirects through Cloudflare

With Cloudflare in front of GitHub Pages, the old addresses get real 301s from a Bulk Redirect List. The redirect
pages stay as the fallback for a request that reaches GitHub Pages.

```sh
npm run redirects:csv -- redirects.csv     # the list, for the dashboard's CSV import
npm run redirects:sync -- --dry-run        # what sync would send
npm run redirects:sync                     # replaces the list's items, with CLOUDFLARE_API_TOKEN,
                                           # CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_LIST_ID set
```

Each redirect sends the old path, spelled exactly, to its new address with a 301, the `#section` included. Once, in
the dashboard: create a Bulk Redirect List, and a Bulk Redirect Rule that uses it; the token needs Account Filter
Lists: Edit. Sync again when `src/data/redirects.js` changes.

## Publishing

`.github/workflows/docs.yml` tests, builds and link-checks the site on every change. The site is served from
`uskyblock/uskyblock.github.io`, whose workflow builds it from a checkout of this repository: `npm ci`,
`npm run build` in `docs/` (with the full git history, for the sitemap's dates), then `dist/` is the site.
