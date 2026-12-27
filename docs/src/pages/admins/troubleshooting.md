---
layout: ../../layouts/Guide.astro
title: Troubleshooting
pageId: troubleshooting
eyebrow: Troubleshooting
lead: Start with the message in your server log or the problem players are seeing. The entries below explain common causes and fixes.
next:
  href: /admins/reference/commands/
  label: Commands
  text: Every player and admin command, with the permission it needs.
related:
  - { href: /admins/, label: Set up your server, icon: grass_block }
  - { href: /admins/moderation/, label: Moderation and maintenance, icon: iron_bars }
  - { href: 'https://github.com/uskyblock/uSkyBlock/issues', label: Open a GitHub issue, icon: writable_book }
---

## uSkyBlock doesn't work

### "uSkyBlock depends on WorldEdit >= v…"

<code class="logline">uSkyBlock depends on WorldEdit >= v7.2.12 but only v7.2.0 was found.</code>

A required plugin is missing or too old. uSkyBlock stays loaded, and every command answers with this line and
"Command is currently disabled!". Install the plugins in [what you need](/admins/#what-you-need), in versions for
your Minecraft version: WorldEdit, or FastAsyncWorldEdit in its place, and WorldGuard.

### "MAINTENANCE: uSkyBlock is currently in maintenance mode."

An admin turned maintenance mode on. `/usb maintenance false` turns it off.

### "World … is loaded WITHOUT the uSkyBlock void generator"

The skyblock world was loaded before uSkyBlock could attach its generator, as happens when it is the server's main
world, so new chunks get vanilla terrain. Usually a restart fixes it: uSkyBlock registers its generator in
`bukkit.yml` (on Paper 26.4 and newer in `config/paper-global.yml`) and in Multiverse. If the warning stays, see
[skyblock as the server's main world](/admins/#world-loading-and-the-void-generator), which also explains how to remove
the terrain.

## Players can't build on their island

- **The island's region**: `/usb island protect <player>` sets up the island's WorldGuard region again, and
  `/usb protectall` does every island. A flag on a region around the island can also block building.
- **Not a member**: visitors can't build. The leader invites them, or a member trusts them with `/is trust`.

## Island levels look wrong

- A level updates when a player runs `/is level` on the island, unless `options.island.autoRefreshScore` refreshes
  it.
- The top list is kept for `options.island.topTenTimeout` (20 minutes); `/usb topten` updates it now.
- The values of the blocks are in `levelConfig.yml`. See [the island level](/admins/challenges/#the-island-level).

## Wrong language, or untranslated messages

- Every player sees the language of `language` in `config.yml`. `/usb lang` lists the languages and switches.
- Text that isn't translated yet shows in English.
- Your own wording goes in a `.po` file in `plugins/uSkyBlock/i18n/`; see
  [your own wording](/admins/customization/#your-own-wording).

## Where to look

- **The server log**: every problem uSkyBlock finds is a WARNING or SEVERE line there.
- **`/usb version`**: uSkyBlock's version, and those of the plugins it works with.
- **`/usb debug enable`**: more detail in the log; `/usb debug flush` writes it out, and `/usb debug disable` stops it.

## Reporting a bug

Open an issue on [GitHub](https://github.com/uskyblock/uSkyBlock/issues) with:

1. the output of `/usb version`,
2. the steps to reproduce the problem, what you expected and what actually happened,
3. a link to the relevant server log, using a paste service.

