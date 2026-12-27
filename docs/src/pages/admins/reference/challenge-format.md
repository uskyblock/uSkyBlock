---
layout: ../../../layouts/Guide.astro
title: Challenge file format
pageId: ref-challenges
eyebrow: Reference
lead: Use this reference to look up the keys of challenges.yml. The bundled file provides a complete example, and its comments explain every key.
next:
  href: /admins/challenges/
  label: Challenges and progression
  text: The guide to the challenges, ranks, rewards and the island level.
related:
  - { href: /players/challenges/, label: The bundled challenges, searchable, icon: diamond_ore }
  - { href: /admins/reference/commands/, label: 'Commands: /c, /usb challenge', icon: command_block }
---

## The file

`plugins/uSkyBlock/challenges.yml` has the settings of the challenge system at the top, and the challenges in
`ranks:` below them. The
[bundled file](https://github.com/uskyblock/uSkyBlock/blob/master/uSkyBlock-Core/src/main/resources/challenges.yml)
explains each key in its comments. `/usb reload` loads a change; the server log names what it can't read.

| Key | In the bundled file | What it does |
|---|---|---|
| `allowChallenges` | `true` | The challenge system on or off |
| `broadcastCompletion` | `true` | Announce first completions to the whole server |
| `broadcastText` | `'&6'` | The colour of that announcement |
| `rankLeeway` | `12` | How many challenges of a rank can be left out before the next rank opens |
| `defaultResetInHours` | `20` | Hours before the repeats of a challenge reset, unless a rank or challenge sets its own |
| `repeatLimit` | `0` | How many repeats a challenge allows within its reset time; `0` is no limit |
| `enableEconomyPlugin` | `true` | Give `currency` rewards through Vault |
| `resetChallengesOnCreate` | `true` | A new or restarted island starts its challenges over |
| `challengeColor`, `finishedColor`, `repeatableColor` | `'&e'`, `'&2'`, `'&a'` | The colours of open, done and repeatable challenges in the menu |
| `lockedDisplayItem` | `red_stained_glass_pane` | The icon of a locked challenge; `ISLAND.lockedDisplayItem` and `ISLAND_LEVEL.lockedDisplayItem` for those types |
| `showLockedChallengeName` | `true` | Show the names of locked challenges |
| `challengeSharing` | `island` | Ignored since 3.5.0: progress belongs to the island |

The bundled challenges are merged into your file at every start. To keep only your own, uncomment `merge-ignore`
near the top of the file.

## Ranks

Each key under `ranks:`, such as `Tier1`, is a rank. Ranks unlock in the order of the file.

| Key | What it does |
|---|---|
| `name` | What players see, with `&` colour codes |
| `displayItem` | The rank's icon |
| `resetInHours` | The reset time of its challenges' repeats |
| `requires.rankLeeway` | How many challenges of the rank before it can be left out |
| `requires.challenges` | Challenges that must be completed first |
| `challenges` | The rank's challenges |

## Challenges

Each key under a rank's `challenges:` is a challenge id: lowercase, and kept once players use it.

| Key | What it does |
|---|---|
| `name` | What players see, with `&` colour codes |
| `description` | The text of `/c info` and the menu |
| `type` | `onPlayer` (items in the inventory), `onIsland` (blocks and mobs nearby) or `islandLevel` |
| `requiredItems` | `onPlayer`: the items to hand in |
| `requiredBlocks` | `onIsland`: the blocks within `radius` |
| `requiredEntities` | `onIsland`: the mobs within `radius` |
| `requiredLevel` | `islandLevel`: the island level |
| `requiredChallenges` | Challenges that must be completed first |
| `radius` | How far `onIsland` looks, 10 blocks by default |
| `takeItems` | Take the `requiredItems` on completion (`true`) |
| `displayItem`, `lockedDisplayItem` | The icon, and the icon while it is locked |
| `resetInHours`, `repeatLimit` | Its own reset time and repeat limit |
| `reward`, `repeatReward` | The rewards of the first completion and of each repeat |
| `repeatable: true` | Repeats give `reward` again, for a challenge without `repeatReward` |
| `disabled: true` | Leaves the challenge out without deleting it |

An `onIsland` challenge can be completed once, even with a `repeatReward`.

### Items, blocks and mobs

- An item is written as in the `/give` command, with its components in square brackets:
  `iron_pickaxe[enchantments={unbreaking:1}]`. `/usb iteminfo info` shows the item in your hand that way.
- `requiredItems` entries are `<item>:<amount>`, with an optional change per repeat: `cobblestone:64;+16` asks for 80
  the second time. `-`, `*` and `/` subtract, multiply and divide instead.
- `requiredBlocks` entries are `<block>:<amount>`, such as `sugar_cane:4`.
- `requiredEntities` entries are `<mob>:<amount>`, or a mob with properties to match, such as
  `Sheep:{"Color":"WHITE"}`.

## Rewards

`reward` and `repeatReward` have the same keys:

| Key | What it does |
|---|---|
| `text` | What players are told they get |
| `items` | Items, `<item>:<amount>`; `{p=0.1}` in front gives one with a chance of 10 % |
| `permission` | Permissions for every member of the island, separated by spaces |
| `currency` | Money, through Vault |
| `xp` | Experience |
| `commands` | Commands, run as the player, or with `op:` or `console:` in front |

Commands can use `{player}`, `{playerName}` (the display name), `{challenge}`, `{challengeName}`, `{position}` and
`{party}`, which runs the command once for each member of the island. `{p=0.5}` in front of a command runs it with a
chance, and `{d=1000}` after a delay in milliseconds.

```yaml
reward:
  text: 8 dirt and 20 coins
  items:
    - dirt:8
    - '{p=0.1}bone:1'
  currency: 20
  xp: 10
  commands:
    - 'console: give {party} torch 16'
```

