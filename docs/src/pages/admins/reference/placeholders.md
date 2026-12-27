---
layout: ../../../layouts/Guide.astro
title: Placeholders
pageId: ref-placeholders
eyebrow: Reference
lead: Display island levels, rankings and limits in a scoreboard, tab list or chat. Install PlaceholderAPI to use these placeholders; no additional uSkyBlock configuration is needed.
next:
  href: /admins/reference/configuration/
  label: Configuration
  text: Every setting of config.yml, the chat formats included.
related:
  - { href: /admins/reference/commands/, label: Commands, icon: command_block }
  - { href: /developers/, label: The API, for your own plugin, icon: redstone }
---

## With PlaceholderAPI

Install PlaceholderAPI and use `%uskyblock_<key>%` in any plugin that supports it, such as
`%uskyblock_island_level_int%`. uSkyBlock registers the `uskyblock` expansion itself; no eCloud download is needed.
These placeholders refer to the player's own island. If the player has no island, they return `N/A`.

| Key | Gives |
|---|---|
| `version` | uSkyBlock's version (also without an island) |
| `island_level` | The island level, with one decimal place |
| `island_level_int` | The island level, a whole number |
| `island_rank` | The island's place in the top list |
| `island_leader` | The leader's name |
| `island_biome` | The island's biome |
| `island_schematic` | The island's type |
| `island_partysize` | How many members the island has |
| `island_partysize_max` | The maximum number of members |
| `island_members` | The members |
| `island_trustees` | The trusted players |
| `island_bans` | The banned players |
| `island_location` | Where the island is |
| `island_location_x`, `island_location_y`, `island_location_z` | Its coordinates |
| `island_animals`, `island_monsters`, `island_villagers`, `island_golems`, `island_copper_golems`, `island_happy_ghasts` | The island's current count of each |
| `island_animals_max` and the other `_max` keys | Each limit |

Creature counts refresh at most once every 10 seconds and show `…` until the first count is available.

## In uSkyBlock's chat formats

The island and party chat formats (`options.island.chat-format`, `options.party.chat-format`) are MiniMessage, with
`<display-name>` and `<message>`, and two more tags:

- `<usb:KEY>`: uSkyBlock's own values, the keys above, such as `<usb:island_level>`.
- `<papi:PLACEHOLDER>`: any PlaceholderAPI placeholder, such as `<papi:luckperms_prefix>`, when PlaceholderAPI is
  installed. Without it, the tag shows as written.

Older configs with tokens such as `{usb_island_level}` are migrated by themselves.

