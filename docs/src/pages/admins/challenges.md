---
layout: ../../layouts/Guide.astro
title: Skyblock challenges, ranks and rewards
pageId: admin-challenges
eyebrow: Challenges and progression
lead: uSkyBlock includes its challenges in ranks, from collecting cobblestone to cooking dishes from around the world. You can use them as they are, adjust the rewards or create your own. Players unlock ranks by completing challenges.
next:
  href: /admins/islands/
  label: Islands
  text: Island types and schematics, size and spacing, the nether, limits and perks.
related:
  - { href: /admins/reference/challenge-format/, label: The challenge file format, icon: writable_book }
  - { href: /players/challenges/, label: The challenges as players see them, icon: diamond_ore }
  - { href: /admins/moderation/, label: 'Moderation: /usb challenge', icon: iron_bars }
---

## The challenges

The challenges are in `plugins/uSkyBlock/challenges.yml`, which is created on the first start. Players browse them
with `/c`. You can explore the included challenges in the searchable [player guide](/players/challenges/), or read
the [default challenges.yml on GitHub](https://github.com/uskyblock/uSkyBlock/blob/master/uSkyBlock-Core/src/main/resources/challenges.yml),
whose comments explain every key.

To change it:

<ol class="steps">
<li>Back up <code>challenges.yml</code>, and change a little at a time.</li>
<li>Run <code>/usb reload</code>.</li>
<li>Test in game with <code>/c</code>, <code>/c info &lt;challenge&gt;</code> and <code>/c complete &lt;challenge&gt;</code>.
If a change does not load, the server log says why: YAML mistakes and unknown items or entities show up there.</li>
</ol>

The bundled challenges are merged back into your file at every start. If you replace them with your own, uncomment
the `merge-ignore` block in the file so they stay out.

Names, descriptions and reward texts are shown as written in `challenges.yml`, whatever the plugin's language: on
a server in another language, translate them in the file.

## Ranks and challenges

Challenges are grouped in **ranks** under `ranks:`. Each rank has an id such as `Tier1`, a `name`, a `displayItem`,
an optional `resetInHours`, its `requires` rules and its `challenges`. A rank unlocks when the previous rank is done,
up to `rankLeeway` challenges left out, and the challenges its `requires` names are completed.

A **challenge** has one of three types:

| Type | Use for | Its requirement |
|---|---|---|
| `onPlayer` | Items in the player's inventory | `requiredItems` |
| `onIsland` | Blocks or entities near the player on the island | `requiredBlocks`, and `requiredEntities` |
| `islandLevel` | An island level | `requiredLevel` |

- `onIsland` looks within the challenge's `radius`, 10 blocks unless it sets its own. An `onIsland` challenge can be
  completed once, even with a `repeatReward`.
- `requiredChallenges` names challenges that must be completed first.
- `requiredItems` are taken on completion unless `takeItems: false`. `cobblestone:64;+16` asks for 16 more on each
  repeat, until the repeats reset after `resetInHours`.

<details>
<summary>A challenge example</summary>

```yaml
ranks:
  Tier1:
    name: '&7Novice'
    displayItem: cyan_terracotta
    challenges:
      cobblestonegenerator:
        name: '&7Cobble Stone Generator'
        type: onPlayer
        requiredItems:
          - cobblestone:64;+2
        displayItem: cobblestone
        reward:
          text: 3 leather
          items:
            - leather:3
```

Use stable, lowercase ids such as `cobblestonegenerator`: players see the `name`, the id is what progress is kept
under. Every key is in the [challenge file format](/admins/reference/challenge-format/).

</details>

## Rewards

`reward` is given for the first completion and `repeatReward` for every repeat; a challenge without a
`repeatReward` can be completed once. Both can give items, with a chance each (`{p=0.1}bone:1`), experience, money,
a permission for every member of the island, and commands. `text` tells the players what they get.

`repeatLimit` caps the repeats within `resetInHours`; `0`, the default, means no cap.

### Money

Money rewards (`currency`) need **Vault** with an economy plugin, and `enableEconomyPlugin: true` in
`challenges.yml`. The included challenges give money. A player's donor perk can raise the money they get; see
[perks](/admins/islands/#perks).

<a id="the-island-level"></a>

## The island level

The island level unlocks the `islandLevel` challenges and orders the top list. It comes from the blocks on the
island, with the values of `levelConfig.yml`:

- every block counts its `score`, `default` (10) for a block not listed, and `pointsPerLevel` (1,000) points make a
  level;
- `diminishingReturns` lowers a block's value once there are that many of it, and `limit` caps how many count;
- `additionalBlocks` counts other blocks as that one, and a score of 0 makes a block not count.

The level updates when a player runs `/is level`. `options.island.autoRefreshScore` refreshes it while players are
on the island (off by default, `0m`), and `options.island.topTenTimeout` (20 minutes) is how long the top list is
kept. An island type can adjust its levels with `scoreMultiply` and `scoreOffset`.

<details>
<summary>More challenge settings</summary>

At the top of `challenges.yml`:

- `allowChallenges`: challenges on or off.
- `broadcastCompletion`: first completions are announced to the whole server (on by default).
- `rankLeeway`: how many challenges of a rank can be left out before the next rank opens; a rank's `requires` can set
  its own.
- `defaultResetInHours` and `repeatLimit`: the defaults a rank or challenge can override.
- `resetChallengesOnCreate`: a restarted island starts its challenges over (on by default).
- `challengeSharing` is ignored since 3.5.0: progress belongs to the island. Keep the key for the first start after
  an upgrade from an older version, whose progress it explains.

Progress is kept per island in `plugins/uSkyBlock/data/challenge-progress.db`; include it in your backups. In
`config.yml`, `signs.enabled` lets players hand in items from a chest with a `[usb]` sign. Admins look at and change
a player's challenges with `/usb challenge <player>`; see [moderation](/admins/moderation/#helping-on-other-islands).

</details>

