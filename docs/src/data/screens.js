// The plugin's island menus as a new island's leader sees them, unlocked, its warp off: labels, icons and lore copied
// from uSkyBlock-Core's menu/SkyBlockMenu.java (createInitMenu, createMainMenu). The level and the members are example
// values. `page` is where the docs explain the item.
const lore = (title, color, ...lines) => ({
  title: [{ text: title, color }],
  lines: lines.map((line) => (typeof line === 'string' ? [{ text: line, color: 'white' }] : line)),
});
const aqua = (text) => [{ text, color: 'aqua' }];

export const startMenu = {
  title: 'Island Create Menu',
  rows: 1,
  buttons: [
    { slot: 0, icon: 'oak_sapling', tip: lore('Start an Island', 'green', 'Start your skyblock journey', 'by starting your own island.',
      'Complete challenges to earn', 'items and skybucks to help', 'expand your skyblock. You can', 'invite others to join in',
      'building your island empire!', aqua('Click here to start!')) },
    { slot: 2, icon: 'oak_sapling', tip: lore('default', 'white', 'The default uSkyBlock island', [{ text: 'Click to create!', color: 'green' }]) },
    { slot: 7, icon: 'short_grass', tip: lore('Return to Spawn', 'green', 'Teleport to the spawn area.') },
    { slot: 8, icon: 'player_head', tip: lore('Join an Island', 'green', "Want to join another player's", 'island instead of starting',
      'your own? If another player', 'invites you to their island,', 'you can join them with', '/is accept.',
      aqua('Click here to accept an invite!'), '(You must be invited first)') },
  ],
};

export const islandMenu = {
  title: 'Island Menu',
  rows: 2,
  buttons: [
    { slot: 0, icon: 'oak_door', page: 'island#home', tip: lore('Return Home', 'green', "Return to your island's home",
      'point. You can change your home', 'point to any location on your', 'island using /is sethome.', aqua('Click here to return home.')) },
    { slot: 1, icon: 'diamond_ore', page: 'challenges', tip: lore('Challenges', 'green',
      [{ text: 'View a list of ', color: 'white' }, { text: 'challenges', color: 'aqua' }, { text: ' that', color: 'white' }],
      'you can complete on your island', 'to earn skybucks, items, perks,', 'and titles.', aqua('Click here to view challenges.')) },
    { slot: 2, icon: 'experience_bottle', page: 'challenges#level', tip: lore('Island Level', 'green',
      [{ text: 'Current level: ', color: 'gray' }, { text: '17', color: 'green' }],
      'Gain island levels by expanding', 'your skyblock and completing', 'certain challenges. Rarer blocks',
      'will add more to your level.', aqua('Click here to refresh.'), '(must be on your island)') },
    { slot: 3, icon: 'player_head', page: 'parties#party', tip: lore('Island Group', 'aqua',
      [{ text: 'Members: ', color: 'gray' }, { text: '1', color: 'green' }, { text: '/', color: 'gray' }, { text: '4', color: 'aqua' }],
      'View the members of your island', 'group and their permissions. If', 'you are the island leader, you',
      'can change member permissions.', aqua('Click here to view or change.')) },
    { slot: 4, icon: 'jungle_sapling', page: 'island#biome', tip: lore('Change Island Biome', 'green',
      [{ text: 'Current biome: ', color: 'gray' }, { text: 'Ocean', color: 'green' }],
      'The island biome affects things', 'like grass color and spawning', 'of both animals and monsters.',
      aqua('Click here to change biomes.')) },
    { slot: 5, icon: 'iron_bars', page: 'parties#control', tip: lore('Island Lock', 'green',
      [{ text: 'Lock status: Inactive', color: 'gray' }],
      [{ text: 'Your island is currently ', color: 'gray' }, { text: 'unlocked', color: 'green' }, { text: '.', color: 'gray' }],
      [{ text: 'All players can enter your island,', color: 'gray' }], [{ text: 'but only you and your group', color: 'gray' }],
      [{ text: 'members may build there.', color: 'gray' }], aqua('Click here to lock your island.')) },
    { slot: 6, icon: 'end_stone', page: 'parties#open', tip: lore('Island Warp', 'green',
      [{ text: 'Warp status: Inactive', color: 'gray' }], [{ text: "Other players can't warp to your", color: 'gray' }],
      [{ text: 'island. Set a warp point with', color: 'gray' }], [{ text: '/is setwarp before activating.', color: 'gray' }],
      aqua('Click here to activate.')) },
    { slot: 7, icon: 'short_grass', page: 'island#home', tip: lore('Return to Spawn', 'green', 'Teleport to the spawn area.') },
    { slot: 8, icon: 'writable_book', page: 'parties#control', tip: lore('Island Log', 'green', 'View a log of events from',
      'your island such as member,', 'biome, and warp changes.', aqua('Click to view the log.')) },
    { slot: 9, icon: 'red_bed', page: 'island#home', tip: lore('Change Home Location', 'green', 'When you teleport to your',
      'island you will be taken to', 'this location.', aqua('Click here to change.')) },
    { slot: 15, icon: 'hopper', page: 'parties#open', tip: lore('Change Warp Location', 'green', 'When your warp is activated,',
      'other players will be taken to', 'this point when they teleport', 'to your island.', aqua('Click here to change.')) },
    { slot: 17, icon: 'podzol', page: 'island#restart', tip: lore('Restart Island', 'red', 'Restarts your island.',
      [{ text: 'Warning! This will remove your items and island!', color: 'red' }]) },
  ],
};

/** Some of the island menu's items, by their icons, in a one-row menu of their own. */
export const islandMenuButtons = (...icons) => icons.map((icon, slot) => ({ ...islandMenu.buttons.find((b) => b.icon === icon), slot }));
