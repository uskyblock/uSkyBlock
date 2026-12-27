// The player commands, from the command reference (src/reference/commands.md): the /is, /c and chat tables.
import { commandsMd as markdown } from './plugin.js';

/** The cells of a table row; an escaped \| belongs to the cell. */
function cells(line) {
  return line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, '|'));
}

function table(heading) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => l.startsWith('## ') && l.includes(heading));
  if (start < 0) throw new Error(`commands.md has no section "${heading}"`);
  const rows = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    if (!line.startsWith('|') || line.startsWith('|---') || line.startsWith('| Command')) continue;
    const [command, permission, who, what] = cells(line);
    rows.push({ command: command.replace(/`/g, ''), permission, who, what });
  }
  return rows;
}

export const islandCommands = table('Player commands');
export const challengeCommands = table('Challenges: `/c`');
// Island and party chat have commands of their own, /it and /ptk.
export const chatCommands = table('Chat: `/it` and `/ptk`');

/** "/is invite [<player>]" → "invite". */
export const verbOf = (command) => command.split(' ')[1] ?? '';
