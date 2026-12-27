// A Markdown plugin for the release data: replaces the <!-- minecraft-versions --> marker with the versions table, and
// each {placeholder} with its value in text, code and HTML alike. An unknown placeholder fails the build.
import { minecraft, minecraftVersions, requirements } from '../data/release.js';

const placeholders = {
  'minecraft.latest': minecraft.latest,
  'minecraft.range': minecraft.range,
  'worldedit.minimum': requirements.worldEdit,
  'worldguard.minimum': requirements.worldGuard,
};

/** `text` with each {key} of `values` replaced; an unknown one throws, naming `page`. */
export function fillPlaceholders(text, values, page) {
  return text.replace(/\{(\w+\.\w+)\}/g, (placeholder, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`Unknown placeholder ${placeholder} in ${page}`);
    return values[key];
  });
}

function fill(node, ctx) {
  const value = fillPlaceholders(node.value, placeholders, ctx.fileURL);
  if (value !== node.value) ctx.setField(node, 'value', value);
}

const row = (cells) => ({
  type: 'tableRow',
  children: cells.map((value) => ({ type: 'tableCell', children: [{ type: 'text', value }] })),
});

export const releaseMarkdown = {
  name: 'release-markdown',
  html(node, ctx) {
    if (node.value.trim() !== '<!-- minecraft-versions -->') {
      fill(node, ctx);
      return;
    }
    ctx.replaceNode(node, {
      type: 'table',
      align: [null, null],
      children: [row(['uSkyBlock', 'Minecraft']), ...minecraftVersions.map(row)],
    });
  },
  text: fill,
  inlineCode: fill,
  code: fill,
};
