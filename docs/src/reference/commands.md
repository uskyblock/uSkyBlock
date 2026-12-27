<!-- Written by hand from the plugin's command tree (uSkyBlock-Core/src/main/java/us/talabrek/ultimateskyblock/command/) and plugin.yml. The site reads its sections and tables (src/data/commands.js, the reference pages): keep the headings and the table columns. -->

# Commands & Permissions

Every command uSkyBlock has, with the permission it needs. In game, `/is help` and `/usb help` list the commands
your permissions allow.

## How the commands are laid out

- **`/is`** (alias `/island`) is everything a player does with an island: their own, its members, visiting others.
  `/is` alone opens the island menu, or the menu to start an island without one.
- **`/c`** (alias `/challenges`) is the challenges. `/c` alone opens the challenge menu.
- **`/usb`** is the admin root. Its commands name the player whose island they act on, such as
  `/usb island info Bob`.
- **`/it`** (alias `/islandtalk`, `/istalk`) talks to everyone on your island, and **`/ptk`** (alias `/partytalk`,
  `/ptalk`) to your party.
- Most commands have a short alias, such as `/is h` (home), `/is w` (warp), `/is tw` (togglewarp) and `/is remove`
  (kick).

## Permission groups

| Group | Default | Who it is for |
|---|---|---|
| `usb.use` | true | The default group for normal uSkyBlock usage |
| `usb.social` | true | The advanced social group for uSkyBlock usage (adds party and stuff) |
| `usb.mod` | false | The default group for moderator uSkyBlock usage |
| `usb.admin` | false | The default group for administrator uSkyBlock usage |

## Player commands: `/is`

| Command | Permission | Who | What it does |
|---|---|---|---|
| `/is create [<schematic>]` | `usb.island.create` | without an island | Create an island |
| `/is auto` | `usb.island.create` | anyone | Go to your island, or create one |
| `/is home` | `usb.island.home` | a member | Go to the island home |
| `/is sethome` | `usb.island.sethome` | a member | Set the island home here |
| `/is spawn` | `usb.island.spawn` | anyone | Go to the skyblock spawn |
| `/is info [<player>]` | `usb.island.info` | a member | Your or another player's island info |
| `/is level [<player>]` | `usb.island.level` | a member | Your or another player's island level |
| `/is top [<page>]` | `usb.island.top` | anyone | The top 10 islands |
| `/is limits` | `usb.island.limit` | a member | The island's creature and block limits |
| `/is biome [<biome>] [<radius>\|chunk\|all]` | `usb.biome.<biome>`; member permission `canChangeBiome` | a member | Change the island's biome; without a biome, open the biome menu |
| `/is restart [<schematic>]` | `usb.island.restart` | the leader | Delete your island and start a new one |
| `/is log` | `usb.island.log` | a member | The island's log |
| `/is invite <player>` | `usb.party.invite` | the leader | Invite a player to your island |
| `/is accept` | `usb.party.join` | anyone | Accept an invitation |
| `/is reject` | `usb.party.join` | anyone | Turn an invitation down |
| `/is party` | — | a member | Open the party menu |
| `/is party info` | `usb.party.info` | a member | Information about your party |
| `/is party invites` | `usb.party.invites` | a member | Pending invites |
| `/is party uninvite <player>` | `usb.party.uninvite` | the leader | Withdraw an invite |
| `/is kick <player>` | `usb.party.kick`; member permission `canKickOthers` | a member | Remove a member from your island |
| `/is leave` | `usb.party.leave` | a member | Leave your party |
| `/is makeleader <member>` | `usb.island.makeleader` | the leader | Transfer leadership to another member |
| `/is perm <member> [<permission>]` | `usb.island.perm` | a member | Show or change a member's island permissions |
| `/is trust [<player>]` | `usb.island.trust` | a member | Trust a player to help on your island |
| `/is untrust <player>` | `usb.island.trust` | a member | Take a player's trust back |
| `/is lock` | `usb.island.lock`; member permission `canToggleLock` | a member | Lock your island to players outside your party |
| `/is unlock` | `usb.island.lock`; member permission `canToggleLock` | a member | Let visitors in again |
| `/is ban <player>` | `usb.island.ban`; member permission `canKickOthers` | a member | Ban a player from your island |
| `/is unban <player>` | `usb.island.ban`; member permission `canKickOthers` | a member | Let a banned player back |
| `/is setwarp` | `usb.island.setwarp`; member permission `canChangeWarp` | a member | Set your island's warp here |
| `/is togglewarp` | `usb.island.togglewarp`; member permission `canToggleWarp` | a member | Open or close warping to your island |
| `/is warp <player>` | `usb.island.warp` | anyone | Warp to another player's island |

## Chat: `/it` and `/ptk`

| Command | Permission | Who | What it does |
|---|---|---|---|
| `/it <message>` | `usb.island.talk` | anyone | Talk to the players on your island |
| `/ptk <message>` | `usb.party.talk` | a member | Talk to your party |

## Challenges: `/c`

| Command | Permission | Who | What it does |
|---|---|---|---|
| `/c` | `usb.island.challenges` | a member | Open the challenge menu |
| `/c complete <challenge>` | `usb.island.challenges` | a member | Try to complete a challenge |
| `/c info <challenge>` | `usb.island.challenges` | anyone | Show what a challenge asks |

## Admin commands: `/usb`

### Islands: `/usb island …`

| Command | Group | Node | What it does |
|---|---|---|---|
| `/usb island info <player>` | `usb.admin` | `usb.admin.info` | The player's island |
| `/usb island addmember <player> [<island>]` | `usb.admin` | `usb.admin.addmember` | Add the player to an island, the one you stand on without one |
| `/usb island remove <player>` | `usb.admin` | `usb.admin.remove` | Remove the player from their island |
| `/usb island makeleader <leader> <player>` | `usb.admin` | `usb.admin.makeleader` | Transfer leadership to another player |
| `/usb island setbiome [<leader>] <biome>` | `usb.admin` | `usb.admin.setbiome` | Set the island's biome |
| `/usb island protect <player>` | `usb.admin` | `usb.admin.protect` | Protect the island with its WorldGuard region |
| `/usb island ignore <player>` | `usb.admin` | `usb.admin.ignore` | Toggle whether the purge leaves the island alone |
| `/usb island purge [<leader>]` | `usb.admin` | `usb.admin.purge` | Purge the island |
| `/usb island delete [<leader>]` | `usb.admin` | `usb.admin.delete` | Delete the island and its blocks |
| `/usb island register <player>` | `usb.admin` | `usb.admin.register` | Make the island you stand on the player's |
| `/usb island get <player> …` | operators | `usb.admin.get` | Read island data (advanced) |
| `/usb island set <player> …` | operators | `usb.admin.set` | Change island data (advanced) |
| `/usb protectall` | `usb.admin` | `usb.admin.protectall` | Protect all islands (takes long) |
| `/usb goto <player>` | `usb.mod` | `usb.mod.goto` | Teleport to another player's island |

### Players and challenges

| Command | Group | Node | What it does |
|---|---|---|---|
| `/usb info <player>` | `usb.admin` | `usb.admin.info` | The player's information |
| `/usb challenge <player> show [<page>]` | `usb.mod` | `usb.mod.challenges` | The player's challenges |
| `/usb challenge <player> complete <challenge>` | `usb.mod` | `usb.mod.challenges` | Complete the challenge for the player |
| `/usb challenge <player> reset <challenge>` | `usb.mod` | `usb.mod.challenges` | Reset the challenge for the player |
| `/usb challenge <player> resetall` | `usb.mod` | `usb.mod.challenges` | Reset all challenges for the player |
| `/usb challenge <player> rank <rank>` | `usb.mod` | `usb.mod.challenges` | Complete all challenges of the rank |
| `/usb cooldown list [<player>]` | `usb.admin` | `usb.admin.cooldown` | The active cooldowns |
| `/usb cooldown clear <player> <command>` | `usb.admin` | `usb.admin.cooldown` | Clear the cooldown on a command (`*` for all) |
| `/usb cooldown restart <player>` | `usb.admin` | `usb.admin.cooldown` | Restart the cooldown on the command |
| `/usb perk list` | `usb.admin` | `usb.admin.perk` | All perks |
| `/usb perk player <player>` | `usb.admin` | `usb.admin.perk` | The player's perks |
| `/usb topten` | `usb.mod` | `usb.mod.topten` | Update the top 10 list now |

### Server

| Command | Group | Node | What it does |
|---|---|---|---|
| `/usb reload` | `usb.admin` | `usb.admin.reload` | Reload the configuration from its files |
| `/usb lang [<locale>]` | operators | `usb.admin.config` | Show or set the plugin language |
| `/usb version` | `usb.admin` | `usb.admin.version` | Version information |
| `/usb update` | `usb.admin` | `usb.admin.update` | Stage the newest uSkyBlock version for the next restart |
| `/usb maintenance true\|false` | `usb.admin` | `usb.admin.maintenance` | Turn maintenance mode on or off |
| `/usb purge <days> [<level>] [force]` | `usb.admin` | `usb.admin.purge` | Find abandoned islands to purge |
| `/usb purge confirm` | `usb.admin` | `usb.admin.purge` | Purge the islands the last search found |
| `/usb purge stop` | `usb.admin` | `usb.admin.purge` | Stop a running search or purge |
| `/usb orphan count\|list [<page>]\|clear` | `usb.admin` | `usb.admin.orphan` | Count, list or clear orphaned islands |
| `/usb import <format>` | `usb.admin` | `usb.admin.import` | Import players and islands from older uSkyBlock data |
| `/usb flush` | operators | `usb.admin.cache` | Write all caches to their files |
| `/usb doc [<format>]` | `usb.admin` | `usb.admin.doc` | Save the command documentation to a file |

### Regions, chunks and debugging

| Command | Group | Node | What it does |
|---|---|---|---|
| `/usb region show\|chunk\|inner\|border\|outer\|hide` | `usb.admin` | `usb.admin.region` | Show the borders of the island or chunk, or hide them |
| `/usb region tick <ticks>\|refresh` | `usb.admin` | `usb.admin.region` | Set the ticks between animations, or refresh them |
| `/usb wg refresh\|load\|unload\|update\|chunk` | operators | `usb.admin.wg` | WorldGuard tools: refresh or load the region's chunks, update the regions |
| `/usb chunk regen\|load\|unload [<x>] [<z>] [<radius>]` | operators | `usb.admin.chunk` | Regenerate, load or unload chunks |
| `/usb jobs stats` | operators | `usb.admin.jobs.stats` | Statistics of the async jobs |
| `/usb iteminfo info` | operators | `usb.admin.iteminfo` | The component format of the item in your hand |
| `/usb debug enable\|disable\|setlevel <level>\|flush` | operators | `usb.admin.debug` | Control debug logging |

## Notes

`/is biome` changes the biome of the island you stand on: the whole island, or with a number the area of that many
blocks around you, or with `chunk` your chunk. A player may use a biome they hold `usb.biome.<name>` for; `ocean`
is in `usb.use`, and challenge rewards give the others.

Commands marked "operators" have a node in no group: operators hold them, and so does `usb.admin.*`.

`/usb purge <days> [<level>]`, such as `/usb purge 60 25`, finds abandoned islands; see
[Purge abandoned islands](/admins/moderation/#purge-abandoned-islands).

## Notable individual permissions

| Permission | Notes |
|---|---|
| `usb.biome.<name>` | Lets the player use a specific biome (`ocean` is in `usb.use`) |
| `usb.schematic.<name>` | Unlocks an island schematic choice |
| `usb.exempt.ban` | Player cannot be banned from islands |
| `usb.exempt.cooldown.<command>` | Bypass the cooldown of `biome`, `create` or `restart` |
| `usb.mod.bypasscooldowns` | Bypass all cooldowns |
| `usb.mod.bypassprotection` | Ignore island protection |
| `usb.mod.bypassteleport` | No teleport delay |
| `usb.exempt.kick` | Player cannot be kicked off an island they visit |
| `usb.donor.small` | The perk of that name under `donor-perks` in `config.yml`; each perk there is a permission |
| `usb.island.signs.use` and `usb.island.signs.place` | Use and place `[usb]` signs |
