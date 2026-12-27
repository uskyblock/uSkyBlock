// Reads the bundled config.yml as the reference shows it: every key with its path, its default and the comment
// written above it. Sections are the top-level keys, and the children of `options`.

/** One line of YAML: its indent, and a key with its value, a list item, or nothing (blank or comment). */
function classify(line) {
  const indent = line.length - line.trimStart().length;
  const text = line.trim();
  if (!text) return { kind: 'blank' };
  if (text.startsWith('#')) return { kind: 'comment', indent, text: text.replace(/^#\s?/, '') };
  if (text.startsWith('- ') || text === '-') return { kind: 'item', indent, text: text.replace(/^-\s?/, '') };
  const match = text.match(/^('[^']*'|"[^"]*"|[^:#\s][^:]*?):(?:\s+(.*))?$/);
  if (match) {
    const key = match[1].replace(/^['"]|['"]$/g, '');
    let value = (match[2] ?? '').replace(/\s+#.*$/, '');
    return { kind: 'key', indent, key, value };
  }
  return { kind: 'other', indent, text };
}

/**
 * @returns {{path: string[], value: string, list: string[]|null, section: boolean, comment: string, type: string|null}[]}
 */
export function parseConfig(source) {
  const lines = source.split('\n').map(classify);
  const entries = [];
  const stack = [];
  let comment = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.kind === 'comment') {
      comment.push(line.text);
      continue;
    }
    if (line.kind === 'blank') continue;
    if (line.kind !== 'key') {
      comment = [];
      continue;
    }
    while (stack.length && stack[stack.length - 1].indent >= line.indent) stack.pop();
    const path = [...stack.map((s) => s.key), line.key];
    // A key without a value is a section, or a list when items follow.
    let list = null;
    let section = false;
    if (line.value === '') {
      let j = i + 1;
      while (j < lines.length && (lines[j].kind === 'blank' || lines[j].kind === 'comment')) j++;
      if (j < lines.length && lines[j].kind === 'item') {
        list = [];
        while (j < lines.length && (lines[j].kind === 'item' || lines[j].kind === 'blank')) {
          if (lines[j].kind === 'item') list.push(lines[j].text);
          j++;
        }
        i = j - 1;
      } else {
        section = true;
      }
    }
    let text = comment.join(' ').trim();
    let type = null;
    const tagged = text.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (tagged) {
      type = tagged[1];
      text = tagged[2];
    }
    entries.push({ path, value: line.value, list, section, comment: text, type });
    if (section) stack.push({ indent: line.indent, key: line.key });
    comment = [];
  }
  return entries;
}

/** Groups the entries: one group per top-level key, and one per child of `options`. */
export function configSections(entries) {
  const groups = [];
  for (const entry of entries) {
    const [top, second] = entry.path;
    const id = top === 'options' && second ? `options.${second}` : top;
    if (top === 'options' && !second) continue;
    let group = groups.find((g) => g.id === id);
    if (!group) {
      group = { id, entries: [] };
      groups.push(group);
    }
    group.entries.push(entry);
  }
  return groups;
}
