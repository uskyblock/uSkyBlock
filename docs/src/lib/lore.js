// The tooltip the challenge menu shows on a challenge, as the plugin's Challenge.getDisplayItem words it, for a
// player who has not completed it yet: the same lines in the same colours. Shared by the pages (at build time) and the
// browser (the tooltip and its colours).

export const COLORS = {
  black: '#000000', dark_blue: '#0000AA', dark_green: '#00AA00', dark_aqua: '#00AAAA', dark_red: '#AA0000',
  dark_purple: '#AA00AA', gold: '#FFAA00', gray: '#AAAAAA', dark_gray: '#555555', blue: '#5555FF',
  green: '#55FF55', aqua: '#55FFFF', red: '#FF5555', light_purple: '#FF55FF', yellow: '#FFFF55', white: '#FFFFFF',
};

// The plugin's tones (Msg) and the limits of Challenge.
const MUTED = 'gray';
const PRIMARY = 'aqua';
const SECONDARY = 'green';
const MAX_DETAILS = 11;
const MAX_LINE = 30;

const seg = (text, color = MUTED) => ({ text, color });
const number = (n) => n.toLocaleString('en-US');

/** Segments as plain text. */
export const nameText = (segments) => segments.map((s) => s.text).join('');
const plainText = nameText;

/** FormatUtil.wordWrap: words onto lines of at most `length` characters, the first of at most `first`. */
export function wordWrap(text, first, length = first) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const max = lines.length === 0 ? first : length;
    if (line && line.length + 1 + word.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

const detail = (amount, name) => (amount > 1 ? [seg(`${number(amount)}x `, SECONDARY), seg(name)] : [seg(name)]);

/** The challenge's tooltip: {title: segments, lines: [segments]}. `economy` adds the currency line. */
export function challengeTooltip(challenge, { economy = true } = {}) {
  const lines = [];
  if (challenge.description) for (const l of wordWrap(challenge.description, MAX_LINE)) lines.push([seg(l)]);
  const required = [...challenge.requiredItems, ...challenge.requiredBlocks, ...challenge.requiredEntities];
  if (required.length) lines.push([seg('This challenge requires:')]);
  const details = [];
  for (const entry of required) {
    if (details.length >= MAX_DETAILS) {
      details.push([seg('and more...')]);
      break;
    }
    details.push(detail(entry.amount, entry.name));
  }
  lines.push(...details);
  if (challenge.type === 'onPlayer' && challenge.takeItems) lines.push([seg('Items will be traded for the reward.')]);
  if (challenge.type === 'onIsland') lines.push([seg('Must be within '), seg(String(challenge.radius), PRIMARY), seg(' meters.')]);
  const reward = challenge.first;
  if (reward) {
    const [head, ...rest] = wordWrap(plainText(reward.text), 20, MAX_LINE);
    lines.push([seg('Item reward: '), seg(head, PRIMARY)], ...rest.map((l) => [seg(l, PRIMARY)]));
    if (economy) lines.push([seg('Currency reward: '), seg(number(reward.currency), PRIMARY)]);
    lines.push([seg('XP reward: '), seg(String(reward.xp), PRIMARY)]);
  }
  lines.push([seg('Total completions: '), seg('0', PRIMARY)]);
  lines.push([seg('Click to complete this challenge.', PRIMARY)]);
  return { title: challenge.name, lines };
}

// Tooltips in a page's tooltip table are packed: segments as [text, colour code], a title and its lines.
const CODES = Object.fromEntries(Object.keys(COLORS).map((name, i) => [name, i.toString(36)]));
const NAMES = Object.fromEntries(Object.entries(CODES).map(([name, code]) => [code, name]));
const packLine = (segments) => segments.map((s) => (s.color && s.color !== 'white' ? [s.text, CODES[s.color] ?? s.color] : [s.text]));
const unpackLine = (line) => line.map(([text, code]) => ({ text, color: code ? NAMES[code] ?? code : 'white' }));

export function packTooltip(tip) {
  return [packLine(tip.title), tip.lines.map(packLine)];
}

export function unpackTooltip([title, lines]) {
  return { title: unpackLine(title), lines: lines.map(unpackLine) };
}
