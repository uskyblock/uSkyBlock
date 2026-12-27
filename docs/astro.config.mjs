import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { releaseMarkdown } from './src/lib/release-markdown.js';

export default defineConfig({
  site: 'https://uskyblock.org',
  trailingSlash: 'always',
  compressHTML: false,
  build: { format: 'directory', inlineStylesheets: 'always' },
  markdown: { processor: satteri({ mdastPlugins: [releaseMarkdown] }) },
  // The pages read the plugin's resources from the repository around this folder (src/data/plugin.js).
  vite: { server: { fs: { allow: ['..'] } } },
});
