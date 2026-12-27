// The search index: every challenge from challenges.yml, and the sections and commands of the pages.
import catalog from './catalog.js';
import { nameText } from '../lib/lore.js';

const CHALLENGES = '/players/challenges/';
const MECHANICS = '/players/mechanics/';
const START = '/players/';
const ISLAND = '/players/island/';
const PARTIES = '/players/parties/';
const COMMANDS = '/players/commands/';
const RESOURCES = '/players/resources/';

const ADMIN = [
  ['About uSkyBlock', 'book', '/about/', 'about history ultimate skyblock talabrek rlf maintainer maintainers license gplv3 open source'],
  ['Set up your server', 'command_block', '/admins/', 'install setup requirements worldedit worldguard paper spigot first start'],
  ['Troubleshooting', 'redstone_torch', '/admins/troubleshooting/', 'error problem disabled log severe bug'],
  ['Admin commands', 'command_block', '/admins/reference/commands/', 'commands /usb reference'],
  ['Permissions', 'name_tag', '/admins/reference/permissions/', 'permissions nodes reference'],
  ['Configuration reference', 'writable_book', '/admins/reference/configuration/', 'config.yml configuration settings reference'],
  ['Placeholders', 'name_tag', '/admins/reference/placeholders/', 'placeholderapi placeholders papi scoreboard'],
  ['The API', 'redstone', '/developers/', 'api events developer plugin'],
  ['Building from source', 'crafting_table', '/developers/building/', 'build gradle source tests java jdk'],
  ['Contributing', 'writable_book', '/developers/contributing/', 'contribute pull request translation issue bug'],
  ['Language and your own wording', 'book', '/admins/#language', 'language usb lang translation po override i18n wording'],
  ['Go-live checklist', 'clock', '/admins/#go-live-checklist', 'go live checklist open launch inventories backups'],
  ['Updates', 'clock', '/admins/#updates', 'update updates auto-stage modrinth usb update upgrade jar'],
  ['Skyblock as the main world: the void generator', 'command_block', '/admins/#world-loading-and-the-void-generator', 'void generator bukkit.yml paper-global level-name vanilla terrain'],
  ['The tool menu', 'oak_sapling', '/admins/customization/#the-tool-menu', 'tool-menu tool sapling left-click chest crafting table bedrock'],
  ['The files to tune', 'chest', '/admins/customization/#the-files-to-tune', 'challenges.yml biomes.yml levelconfig.yml schematics'],
  ['Challenges and progression (admins)', 'diamond_ore', '/admins/challenges/', 'challenges.yml ranks rewards economy money vault merge-ignore'],
  ['The island level and block values', 'experience_bottle', '/admins/challenges/#the-island-level', 'level levelconfig pointsperlevel diminishingreturns limit score'],
  ['Island types and schematics', 'oak_sapling', '/admins/islands/#island-types-and-custom-island-schematics', 'island-schemes schematic scheme type starter chest skysmp'],
  ['Island size and spacing', 'grass_block', '/admins/islands/#island-size-and-spacing', 'distance protectionrange height worldname spawnsize'],
  ['The nether', 'netherrack', '/admins/islands/#the-nether', 'nether terraform terraform-weight spawn-chances nether-schematic'],
  ['Spawn and block limits', 'zombie_spawn_egg', '/admins/islands/#limits', 'spawn-limits block-limits hopper spawner party size animals monsters villagers golems'],
  ['Perks', 'emerald', '/admins/islands/#perks', 'donor perks rewardbonus extraitems extrapermissions maxpartysize hunger'],
  ['Visitor protection', 'oak_fence_gate', '/admins/islands/#protection-and-visitors', 'protection visitors flags protect-lava creepers withers'],
  ['Your own island menu items', 'chest', '/admins/islands/#your-own-island-menu-items', 'extra-menus menu items'],
  ['Permission groups', 'name_tag', '/admins/moderation/#permission-groups', 'permissions usb.mod usb.admin usb.use usb.social groups'],
  ['Admin commands on other islands', 'command_block', '/admins/moderation/#helping-on-other-islands', '/usb island admin moderator other island goto'],
  ['Purge abandoned islands', 'lava_bucket', '/admins/moderation/#purge-abandoned-islands', '/usb purge abandoned inactive cleanup'],
  ['Backups', 'chest', '/admins/moderation/#backups', 'backup islands players challenge-progress'],
  ['Island regions', 'iron_bars', '/admins/moderation/#island-regions', 'worldguard region protect protectall trust'],
  ['Challenge file format', 'writable_book', '/admins/reference/challenge-format/', 'challenges.yml format keys reference requireditems reward'],
].map(([title, icon, href, words]) => ({ title, icon, href, words, where: href.startsWith('/developers') ? 'Developer guide' : href === '/about/' ? 'uSkyBlock' : 'Admin guide', needs: [], gives: [] }));

const sections = [
  { title: 'Start your island', icon: 'oak_sapling', href: `${START}#start`, words: '/is /is create new island begin start create' },
  { title: 'Your starter chest', icon: 'chest', href: `${START}#chest`, words: 'chest starter items ice lava bucket melon pumpkin seeds sugar cane cactus' },
  { title: 'Home and spawn', icon: 'oak_door', href: `${ISLAND}#home`, words: '/is home /is sethome /is spawn home spawn respawn void teleport' },
  { title: 'Change your biome', icon: 'jungle_sapling', href: `${ISLAND}#biome`, words: '/is biome biome ocean plains animals spawn grass colour unlock radius chunk' },
  { title: 'Start over: restart your island', icon: 'podzol', href: `${ISLAND}#restart`, words: '/is restart restart reset new island type start over' },
  { title: 'Leave an island', icon: 'iron_door', href: `${ISLAND}#leave`, words: '/is leave leave quit island makeleader' },
  { title: 'Invite a friend', icon: 'player_head', href: `${PARTIES}#party`, words: '/is invite /is accept /is reject /is uninvite invite join friend party team members' },
  { title: 'Member permissions and the leader', icon: 'golden_helmet', href: `${PARTIES}#party`, words: '/is perm /is makeleader /is kick permissions leader kick member' },
  { title: 'Island chat', icon: 'oak_sign', href: `${PARTIES}#chat`, words: '/ptk /it /partytalk /islandtalk chat party talk' },
  { title: 'Open your island: the warp', icon: 'end_portal_frame', href: `${PARTIES}#open`, words: '/is setwarp /is togglewarp warp visitors open' },
  { title: 'Visit other islands', icon: 'compass', href: `${PARTIES}#visit`, words: '/is warp /is top visit warp ranking top list browse' },
  { title: 'Trust, lock and ban', icon: 'iron_bars', href: `${PARTIES}#control`, words: '/is trust /is untrust /is lock /is unlock /is ban /is unban /is kick /is log trust lock ban kick visitors griefer log' },
  { title: 'Island levels', icon: 'experience_bottle', href: '/players/challenges/#level', words: '/is level /is info level score blocks points rank top' },
  { title: 'All player commands', icon: 'writable_book', href: COMMANDS, words: 'commands /is /c help list reference' },
  { title: 'The island menu', icon: 'oak_door', href: `${START}#menu`, words: '/is menu home spawn sethome island group members biome lock warp log restart' },
  { title: 'Challenges: what comes next', icon: 'diamond_ore', href: `${START}#challenges`, words: '/c challenges ranks rewards' },
  { title: 'The cobblestone generator', icon: 'cobblestone', href: `${MECHANICS}#generator`, words: 'cobblestone generator cobble gen stone lava water trench pit build endless' },
  { title: 'Lava back from obsidian', icon: 'lava_bucket', href: `${MECHANICS}#lava`, words: 'lava obsidian bucket water turned get back' },
  { title: 'Fortress mobs on nether bricks', icon: 'nether_bricks', href: `${MECHANICS}#fortress`, words: 'blaze wither skeleton skull fortress nether bricks spawn farm' },
  { title: 'Guardians in your own temple', icon: 'prismarine', href: `${MECHANICS}#guardians`, words: 'guardian prismarine ocean monument deep ocean farm sponge' },
  { title: 'Your nether island, and how it grows', icon: 'netherrack', href: `${MECHANICS}#nether`, words: 'nether island portal terraform netherrack quartz soul sand glowstone gravel gold pickaxe' },
  { title: 'Where resources come from', icon: 'sand', href: RESOURCES, words: 'how to get sand dirt gravel grass clay lava water obsidian diamonds copper wood iron villagers spawn eggs netherrack soul sand resources' },
  { title: 'Phantoms', icon: 'phantom_membrane', href: `${MECHANICS}#phantoms`, words: 'phantom sleep bed insomnia' },
  { title: 'Spawn limits', icon: 'zombie_spawn_egg', href: `${MECHANICS}#limits`, words: '/is limits mob cap animals monsters fish villagers golems dried ghast lag' },
];

function challengeEntries() {
  const out = [];
  for (const rank of catalog.ranks) {
    for (const c of rank.challenges) {
      const needs = [...c.requiredItems, ...c.requiredBlocks, ...c.requiredEntities].map((e) => e.name);
      const gives = [c.first, c.repeat].filter(Boolean).flatMap((r) => [...r.items.map((i) => i.name), ...r.biomes]);
      out.push({
        title: nameText(c.name),
        icon: c.icon,
        href: `${CHALLENGES}#${c.id}`,
        where: `Challenge · ${nameText(rank.name)}`,
        needs: [...new Set(needs)],
        gives: [...new Set(gives)],
        words: c.description,
      });
    }
  }
  return out;
}

const where = (href) => (href.startsWith(MECHANICS) ? 'Mechanics' : href.startsWith(CHALLENGES) ? 'Challenges and level'
  : href.startsWith(ISLAND) ? 'Your island' : href.startsWith(PARTIES) ? 'Parties and visitors' : href.startsWith(COMMANDS) ? 'Player commands' : href.startsWith(RESOURCES) ? 'Resources' : 'Start playing');

export const searchIndex = [
  ...sections.map((s) => ({ ...s, where: where(s.href), needs: [], gives: [] })),
  ...challengeEntries(),
  ...ADMIN,
];
