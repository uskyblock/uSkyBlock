// Renders Markdown from the plugin's generated command reference (src/reference/) at build time.
import { marked } from 'marked';

/** Splits a Markdown document into its "## " sections: [{title, body}]. */
export function sections(markdown) {
  const parts = markdown.replace(/<!--[\s\S]*?-->/g, '').split(/^## /m);
  return parts.slice(1).map((part) => {
    const newline = part.indexOf('\n');
    return { title: part.slice(0, newline).trim(), body: part.slice(newline + 1).trim() };
  });
}

export function render(markdown) {
  return marked.parse(markdown, { gfm: true });
}

export const slug = (title) => title.toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
