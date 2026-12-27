---
layout: ../../layouts/Guide.astro
title: Moderation and maintenance
pageId: moderation
eyebrow: Moderation and maintenance
lead: Use permission groups to give staff the access they need, help players on their islands and maintain your server. The admin commands are under /usb.
next:
  href: /admins/troubleshooting/
  label: Troubleshooting
  text: Start-up errors and symptoms, what they mean, and where to look.
related:
  - { href: /admins/reference/commands/, label: Every command, icon: command_block }
  - { href: /admins/reference/permissions/, label: Every permission, icon: name_tag }
  - { href: /admins/islands/, label: Islands, icon: grass_block }
---

## Permission groups

For most servers, the built-in permission groups are easier to manage than individual permissions:

| Group | Enabled by default for | Access |
|---|---|---|
| `usb.use` | everyone | Playing: an island, challenges, home, biome, level, the top list |
| `usb.social` | everyone | Parties and visitors: invites, chat, warps, trust, lock, ban |
| `usb.mod` | nobody; assign it to moderators | Going to any island, a player's challenges, the top list; no cooldowns, island protection or teleport delay |
| `usb.admin` | nobody; assign it to admins | The admin commands under `/usb`, and immunity to island bans |

Operators hold the admin nodes without either group. A few admin nodes are in no group, such as the debugging and
WorldGuard tools: operators and `usb.admin.*` hold them. Every node is on the
[permissions page](/admins/reference/permissions/).

## Helping on other islands

The admin commands name a player, any member of the island they act on:

```text
/usb island info Builder               # Builder's island
/usb island addmember Helper Builder   # add Helper to Builder's island
/usb island setbiome Builder jungle    # the biome of Builder's island
/usb goto Builder                      # go to Builder's island
```

- `/usb island remove`, `makeleader` and `delete` change who is on an island or delete it, and `protect` sets up its
  WorldGuard region again.
- `/usb challenge <player>` shows a player's challenges and completes or resets them, one, a rank, or all.
- `/usb info <player>` shows a player's record, `/usb cooldown` their cooldowns and `/usb perk player <player>` their
  perks.
- `/usb` alone lists the admin commands you may use; [commands](/admins/reference/commands/) has them all.

## Routine maintenance

### Purge abandoned islands

`/usb purge <days> [level]` looks for abandoned islands below `level`, or below `options.advanced.purgeLevel` (10) if
you give none, and tells you how many it found. Run `/usb purge confirm` to purge them.

- An island is abandoned when **every** member has been away for more than `<days>` days. One recent member keeps it.
- A member who is online counts as active. A member who never played counts as inactive.
- An island marked with `/usb island ignore <player>` is never purged.
- Right before it deletes an island, the purge checks it again and skips it if it no longer matches.

`/usb purge <days> [level] force` purges right after the search, without asking first, and `/usb purge stop` stops a
running search or purge after the island it is on. A purge removes the island's data and its WorldGuard regions, and
its members lose the island. The blocks stay in the world.

## Backups

uSkyBlock keeps its data in `plugins/uSkyBlock/`: the islands in `islands/`, the players in `players/` and
`uuid2name.yml`, and the challenge progress in `data/challenge-progress.db`. Back up that folder and the island
worlds, `skyworld` and `skyworld_nether`; with WorldGuard's regions in a database, back that up too.

uSkyBlock makes copies of its own in `plugins/uSkyBlock/backup/`: of `config.yml` before an update changes it, and
of the old challenge progress files it imported.

## Island regions

uSkyBlock protects each island with a WorldGuard region in each world: `<x>,<z>island` in the skyblock world and
`<x>,<z>nether` in the nether, where `<x>,<z>` is the island's place. Give players access with `/is trust` rather than
`/rg addmember`. `/usb island protect <player>` sets up an island's region again, and `/usb protectall` every
island's.

