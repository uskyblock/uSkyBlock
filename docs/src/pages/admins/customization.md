---
layout: ../../layouts/Guide.astro
title: Customization
pageId: customization
eyebrow: Customization
lead: Change uSkyBlock's texts, its menus and the files that shape the game.
next:
  href: /admins/moderation/
  label: Moderation and maintenance
  text: Permission groups, admin commands for any island, purge and backups.
related:
  - { href: /admins/reference/configuration/, label: Every setting of config.yml, icon: writable_book }
  - { href: /admins/islands/, label: 'Islands: types, size, the nether', icon: grass_block }
---

## Your own wording

You can replace individual messages with your own text using a language file.

<details>
<summary>Message files and an example</summary>

Add a `.po` file to `plugins/uSkyBlock/i18n/`, named for the server's `language`, such as `de.po`; use `en.po` to
change the English text. Include only the messages you want to change. Each entry has the original English text in
`msgid` and your replacement in `msgstr`. Keep the tags and placeholders in angle brackets, such as `<leader>`, as
they are in the `msgid`.

```po
msgid "** You are entering <leader>'s island."
msgstr "** Welcome to <leader>'s island!"
```

The English of every message, with its translations, is in the `.po` files of
[the source on GitHub](https://github.com/uskyblock/uSkyBlock/tree/master/uSkyBlock-Core/src/main/i18n/player_facing).
Restart the server to load your file. An entry applies only while its English matches a current text exactly.

</details>

## The tool menu

Players holding the tool, an oak sapling by default, open menus by left-clicking blocks: a chest opens the island
menu, a crafting table the challenges, and bedrock takes them to the spawn. `tool-menu` in `config.yml` sets the
tool and the block for each command, or turns it off.

```yaml
tool-menu:
  enabled: true
  tool: oak_sapling
  commands:
    chest: island
    crafting_table: challenges
    bedrock: island spawn
```

## The files to tune

Beyond `config.yml`, these files in `plugins/uSkyBlock/` shape the game. Change them carefully, and try a change on a
test server first if you are already live.

| File | What it holds |
|---|---|
| `challenges.yml` | The [challenges](/admins/challenges/): ranks, requirements and rewards |
| `biomes.yml` | The [biome menu](/admins/islands/#biomes): which biomes it offers, their icons, names and descriptions |
| `levelConfig.yml` | The block values of the [island level](/admins/challenges/#the-island-level) |
| `schematics/` | The [island schematics](/admins/islands/#island-types-and-custom-island-schematics) |
| `i18n/<locale>.po` | [Your own wording](#your-own-wording) |

The [configuration reference](/admins/reference/configuration/) has every key of `config.yml`, and `/usb reload`
applies a change to it without a restart.

