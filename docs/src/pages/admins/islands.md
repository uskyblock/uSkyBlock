---
layout: ../../layouts/Guide.astro
title: 'Skyblock islands: schematics, size and the nether'
pageId: admin-islands
eyebrow: Islands
lead: Each party has an island, with a nether island of its own. This guide covers island layouts, world settings, limits and protection, so you can adapt them to your server.
next:
  href: /admins/customization/
  label: Customization
  text: Your own wording, the tool menu and the files to tune.
related:
  - { href: /admins/reference/configuration/, label: Every setting of config.yml, icon: writable_book }
  - { href: /players/island/, label: Player guide to islands, icon: oak_door }
  - { href: /players/mechanics/, label: 'Mechanics: the generator, the nether, fortresses, guardians', icon: cobblestone }
---

## Bundled island types

- `default`: The default uSkyBlock island, for every player (`usb.island.create`).
- `skySMP`: The original SkySMP island, off by default (`enabled: false`), for players with `usb.schematic.skysmp`.

## Island types and custom island schematics

Island schematics live in `plugins/uSkyBlock/schematics/`. Each type is an entry under `island-schemes` in
`config.yml`, and players choose among the types they have the permission for.

<ol class="steps">
<li>Build the island in game, with at least one chest: the chest closest to the island's centre becomes the
player's spawn point and gets the starter items.</li>
<li>Select it with WorldEdit, <code>//copy</code> it and <code>//schem save &lt;name&gt;</code>. Copy the file from
<code>plugins/WorldEdit/schematics/</code> to <code>plugins/uSkyBlock/schematics/</code>.</li>
<li>Add an entry under <code>island-schemes</code> in <code>config.yml</code>: copy the <code>default</code> one, give it
a new key and point <code>schematic</code> at your file.</li>
<li>Run <code>/usb reload</code>.</li>
</ol>

To turn a type off without deleting it, set `enabled: false`:

```yaml
island-schemes:
  skySMP:
    enabled: false
```

<details>
<summary>Island type settings</summary>

- `schematic` and `nether-schematic`: the island and its nether island, files in `schematics/`.
- `permission`: who may choose it, `usb.schematic.<key>` by convention; `default` uses `usb.island.create`.
- `description`, `displayItem` and `index`: the text, icon and place in the selection menu.
- `enabled`: whether the type can be chosen at all.
- `extraItems`: items added to the starter chest of this type.
- `maxPartySize`, `animals`, `monsters`, `villagers` and `golems`: its own party size and creature limits.
- `scoreMultiply` and `scoreOffset`: adjust the levels of a type that starts with more or fewer blocks.

</details>

`island-schemes-enabled: false` hides the selection menu of `/is create` and `/is restart`.

<a id="size-and-spacing"></a>

## Island size and spacing

| Setting | Default | What it does |
|---|---|---|
| `options.island.distance` | `128` | Blocks between island centres |
| `options.island.protectionRange` | `128` | The protected area of each island |
| `options.island.height` | `150` | The height new islands are placed at |
| `options.general.worldName` | `skyworld` | The skyblock world; its nether adds `_nether` |
| `options.general.spawnSize` | `64` | Blocks around the spawn that stay free of islands |

Set them before players start. The starter chest of every type is
`options.island.chestItems`, with the items of the player's perks when `addExtraItems` is on.

## The nether

Each island is created with a nether island, pasted from its type's `nether-schematic` into the skyblock nether, at
the same place as the island. Players reach it through a nether portal on their island.

- `nether.enabled` turns the skyblock nether on or off.
- `nether.height` (75) is where nether islands are placed, above a lava sea at `lava-level` (7).
- **Terraforming**: blocks mined on a nether island can bring new blocks (`nether.terraform`), more or fewer with the
  tool's material (`terraform-weight`), within `terraform-distance` (7) blocks; `terraform-enabled` turns it off.
- **Fortress mobs**: zombified piglins that spawn on nether bricks become a wither skeleton (20 %), a blaze (20 %) or a
  skeleton (10 %), as set in `nether.spawn-chances`.

How it plays is in the [player guide](/players/mechanics/#nether).

## Limits

Spawn limits cap the creatures of each kind an island may hold, and block limits the blocks of each type:

| Setting | Default |
|---|---|
| `options.island.spawn-limits` | 64 animals, 50 monsters, 16 villagers, 5 golems, 5 copper golems, 4 happy ghasts |
| `options.island.block-limits` | 50 hoppers, 10 spawners; add other block types with their limits |
| `options.general.maxPartySize` | 4 players per island, the leader included |

`enabled: false` turns either off. Island types and perks set their own creature limits and party size. Players see
their island's limits with `/is limits`.

## Perks

Perks give players more through permissions: higher limits, a bigger party, extra starting items, more money from
challenges and less hunger. Each entry under `donor-perks` in `config.yml` is a permission and its perks:

```yaml
donor-perks:
  'usb.donor.small':
    extraItems: [bone_meal:1]
    maxPartySize: 5
    animals: 84
    monsters: 60
    villagers: 20
    golems: 6
    rewardBonus: 0.1
    hungerReduction: 0.1
```

`rewardBonus` raises the money of challenge rewards (0.1 is 10 %), and `hungerReduction` lowers hunger loss.
`options.island.extraPermissions` adds starter items for players with `usb.<key>`, such as `usb.smallbonus`.
`/usb perk list` lists the perks, and `/usb perk player <player>` a player's.

## Protection and visitors

Islands are protected: only members, and players they trust, can build. The `options.protection` section of
`config.yml` sets what else is protected, and `options.protection.visitors` what visitors may not do:

| Setting | Default | Visitors cannot |
|---|---|---|
| `trampling` | on | trample crops |
| `kill-animals` and `kill-monsters` | on | kill animals and monsters |
| `shearing` and `hatching` | on | shear and hatch eggs |
| `villager-trading` | on | trade with villagers |
| `fall` and `fire-damage` | on | take fall or fire damage |
| `item-drops` | on | drop items |
| `use-portals` | off | use portals |
| `vehicle-enter` and `vehicle-damage` | off | ride or break vehicles |

`warn-on-warp` tells the members when a visitor warps in, and `block-banned-entry` keeps banned players out. Creepers,
withers, fire and lava flow (`protect-lava`) are protected under `options.protection` too.

## Biomes

The biome menu offers the biomes of `plugins/uSkyBlock/biomes.yml`, with their icons, names and descriptions, and
`/is biome` takes the same keys. A biome from a data pack
is written with its namespace, in all three places (`terralith:volcanic/crater`). A player uses a biome they hold `usb.biome.<name>` for: `usb.use` has
`usb.biome.ocean`, the challenges give others, and `usb.biome.*` gives all. New islands start in
`options.general.defaultBiome` (`ocean`) and their nether islands in `defaultNetherBiome` (`nether_wastes`). Players
can change the whole island's biome at most once a minute (`options.general.biomeChange`).

## Starting over

When a player creates or restarts an island, `options.restart` clears their inventory, armour and ender chest and
the permissions their challenges gave (`clearPerms`), and can reset their money (`clearCurrency`, off by default).
`extra-commands` run for the player once the island is ready. Players wait 30 seconds between restarts
(`options.general.cooldownRestart`). `/is leave` and `/is restart` ask for the command again within
`options.advanced.confirmTimeout` (10 seconds), as set under `confirmation`.

## Your own island menu items

To add items to the island menu, add an `options.extra-menus` section to `config.yml`; it is not in the bundled
file. Each key is the item's slot in the menu.

```yaml
options:
  extra-menus:
    14:
      title: '&aShop'
      displayItem: emerald
      lore:
        - '[shop.vip]VIP prices apply'
        - '[!shop.vip]Get VIP for better prices'
      commands:
        - shop
```

A lore line or command starting with `[permission]` applies only to players with that permission, and
`[!permission]` only to players without it. Clicking the item runs its commands for the player.

