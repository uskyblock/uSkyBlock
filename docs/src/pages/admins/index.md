---
layout: ../../layouts/Guide.astro
title: Install and set up uSkyBlock
pageId: setup
eyebrow: Set up your server
lead: Turn your Minecraft server into a skyblock server.
next:
  href: /admins/challenges/
  label: Challenges and progression
  text: Explore the included challenges, customize progression and understand island levels.
related:
  - { href: /admins/islands/, label: 'Islands: types, size, the nether', icon: grass_block }
  - { href: /admins/reference/configuration/, label: Every setting of config.yml, icon: writable_book }
  - { href: /admins/troubleshooting/, label: Troubleshooting, icon: redstone_torch }
---

## What you need

- [Paper](https://papermc.io/downloads/paper) and its forks such as Purpur, or
  [Spigot](https://www.spigotmc.org/wiki/buildtools/) for Minecraft {minecraft.range} (we recommend Paper).
- [WorldEdit](https://modrinth.com/plugin/worldedit) (or
  [FastAsyncWorldEdit](https://modrinth.com/plugin/fastasyncworldedit), for faster island creation) and
  [WorldGuard](https://modrinth.com/plugin/worldguard), in versions for your Minecraft version. uSkyBlock's commands stay
  disabled without WorldEdit {worldedit.minimum} or newer, unless FastAsyncWorldEdit is there, and WorldGuard
  {worldguard.minimum} or newer.

<p class="muted optional">Optional: <a href="https://www.spigotmc.org/resources/vault.34315/">Vault</a> or
<a href="https://modrinth.com/plugin/vaultunlocked">VaultUnlocked</a> for money rewards,
<a href="https://modrinth.com/plugin/placeholderapi">PlaceholderAPI</a> for placeholders,
<a href="https://modrinth.com/plugin/multiverse-inventories">Multiverse-Inventories</a> for separate island
inventories.</p>

You can find a full [Skyblock Server Starter Pack](https://modrinth.com/collection/J7yefbOW) collection on Modrinth
with uSkyBlock and our recommended plugins.

<p class="muted optional"><a href="#minecraft-versions">uSkyBlock for older Minecraft versions</a></p>

<a id="install"></a>

## Install uSkyBlock

<a id="installation"></a>

<ol class="steps">
<li>Download uSkyBlock from <a href="https://github.com/uskyblock/uSkyBlock/releases">GitHub</a>,
<a href="https://modrinth.com/plugin/uskyblock">Modrinth</a> or <a href="https://hangar.papermc.io/uSkyBlock/uSkyBlock">Hangar</a>,
and put it, WorldEdit and WorldGuard into <code>plugins/</code>.</li>
<li>Start the server. uSkyBlock creates its world, <code>skyworld</code>, and its files in <code>plugins/uSkyBlock/</code>.
The console confirms that uSkyBlock loaded, without dependency errors.</li>
<li>Join, type <button type="button" class="cmd" data-copy="/is" title="Click to copy">/is</button> and click the sapling.</li>
</ol>

Review `plugins/uSkyBlock/config.yml` before players join; `/usb reload` applies changes without a restart.
Players can find everything they need in the [player guide](/players/).

<a id="world-loading-and-the-void-generator"></a><a id="skyblock-world-as-the-default-world"></a>

<details>
<summary>Skyblock as the server's main world</summary>

uSkyBlock attaches its void generator to the skyblock world every time the server starts. The generator is not
stored in the world: a world loaded without it generates vanilla terrain in new chunks. If `level-name` in
`server.properties` is the skyblock world, the server loads it, and its nether, before any plugin can attach the
generator, so the server needs a generator mapping in its own configuration. uSkyBlock adds it when it sets up its
worlds:

- **Spigot, and Paper up to 26.3:** `bukkit.yml`

  ```yaml
  worlds:
    skyworld:
      generator: uSkyBlock
    skyworld_nether:
      generator: uSkyBlock
  ```

- **Paper 26.4 and newer:** Paper merges `bukkit.yml` into `config/paper-global.yml` at its first start, entries
  included, and reads the mapping from there:

  ```yaml
  world-generators:
    skyworld:
      generator: uSkyBlock
    skyworld_nether:
      generator: uSkyBlock
  ```

uSkyBlock only adds missing entries and never overwrites a generator you configured. If the file is not writable,
or you moved it with `--bukkit-settings` or `--paper-settings-directory`, add the entry yourself, with your world names
if you changed `options.general.worldName`. The entry takes effect at the next start: the very first start of a new
setup with `level-name` on the skyblock world logs the generator warning once.

<a id="symptoms-and-recovery"></a>

If the world was ever loaded without the generator, vanilla terrain appears around the islands and uSkyBlock logs a
severe warning at start. Fix the cause, then remove the terrain with `/usb chunk regen <x> <z> <radius>` in the
skyblock world, or delete the affected region files while the server is stopped. `x`, `z` and `radius` are chunk
coordinates, and the regeneration resets every block in those chunks, islands included, so keep the radius clear of
islands.

</details>

<a id="multiverse"></a>

<details>
<summary>Multiverse</summary>

uSkyBlock imports its worlds into Multiverse-Core, with the generator. If a world is registered in Multiverse
without one, as after a manual `/mv import` without `-g uSkyBlock`, uSkyBlock repairs the registration at start; the
repair takes effect the next time the world is loaded.

</details>

<figure class="shot"><img src="/assets/press/uskyblock-starter-island-800.webp"
srcset="/assets/press/uskyblock-starter-island-800.webp 800w, /assets/press/uskyblock-starter-island-1600.webp 1600w"
sizes="(max-width: 860px) 100vw, 820px" width="800" height="450" loading="lazy"
alt="A starter island in the void: one tree and a chest" /></figure>

<a id="language"></a><a id="first-setting-to-check"></a>

## Common settings

- **Language:** `language` in `config.yml`, `en` by default, is the language of every message. `/usb lang` lists the
  bundled translations, and `/usb lang <language>` switches to one.
- **Party size:** `options.general.maxPartySize`, 4 by default, including the leader.
  [Donor perks](/admins/islands/#perks) can raise it per permission.
- **Island size:** `options.island.distance` (128) is the distance between the centres of two islands, and
  `options.island.protectionRange` (128) the width of each island's protected area. Set both before players start.

The [configuration reference](/admins/reference/configuration/) lists all settings, and `/usb reload` applies a change
without a restart.

## Go-live checklist

- The log has no errors from uSkyBlock, and `/is` works in game.
- **Permissions**: set up [permissions](/admins/moderation/#permission-groups) for staff. We recommend `usb.mod` for
  moderators and `usb.admin` for admins. Players get `usb.use` and `usb.social` by default.
- **Inventories**: if you have other worlds on your server, we recommend isolating skyblock inventories. With
  Multiverse-Inventories, uSkyBlock puts `skyworld` and `skyworld_nether` into a group of their own, `skyblock`. With
  other inventory plugins, create a group with both worlds.
- **Backups**: include `plugins/uSkyBlock/` and the island worlds in your server backup. More in
  [backups](/admins/moderation/#backups).
- **Updates**: uSkyBlock checks for new versions; with `plugin-updates.auto-stage: true` it installs each new 3.x
  version by itself. See [updates](#updates).
- **Player guide**: link the [player guide](/players/), `https://uskyblock.org/players/`, on your website, in your
  Discord or in a welcome message, so new players know how to start.

<a id="updates"></a>

## Updates

uSkyBlock checks [Modrinth](https://modrinth.com/plugin/uskyblock) for new versions at start and every 4 hours, and
offers only a version that runs on your server's Minecraft version and platform. A new major version is announced
on its own line, with the Minecraft version it needs.

- `/usb update` downloads the newest version, checks its hash and places it in the server's update folder
  (`plugins/update/` by default) under the name of the running jar; the server swaps it in at the next restart. A new
  major version asks for confirmation first, since it changes your data and config at its first start: back up before
  you confirm.
- Players with `usb.admin.update` are told when they join that an update is available or staged.
- With `plugin-updates.auto-stage: true`, an update of the same major version is staged by itself once it has been
  out for `plugin-updates.auto-stage-delay` (`3d`), so a bad release can be pulled before it reaches you. A new major
  version is never staged by itself.

| Setting | Default | What it does |
|---|---|---|
| `plugin-updates.check` | `true` | Check for updates, log them and tell admins when they join |
| `plugin-updates.branch` | `RELEASE` | `RELEASE` for releases, `STAGING` for beta and alpha versions too |
| `plugin-updates.auto-stage` | `false` | Stage updates for the next restart by itself |
| `plugin-updates.auto-stage-delay` | `3d` | How long an update must have been out before it is staged by itself |

A `config.yml` written before these keys existed lacks `auto-stage` and `auto-stage-delay` and uses their defaults;
add them under `plugin-updates` and run `/usb reload` to change them.

<a id="upgrading"></a>

### Installing an update by hand

<ol class="steps">
<li>Back up your server, <code>plugins/uSkyBlock/</code> above all.</li>
<li>Read the release notes for breaking changes.</li>
<li>Replace the jar and start the server. The configuration is migrated by itself, and the old one is saved in
<code>plugins/uSkyBlock/backup/</code>.</li>
</ol>

If something goes wrong, stop the server, restore the previous jar and the backup, and start again.

## Minecraft versions

For older Minecraft versions, use the matching uSkyBlock version from
[GitHub](https://github.com/uskyblock/uSkyBlock/releases) or [Spigot](https://www.spigotmc.org/resources/uskyblock-revived.66795/history):

<!-- minecraft-versions -->
