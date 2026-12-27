// The plugin's own files, read at build time from this repository: the bundled config.yml, plugin.yml, biomes.yml and
// challenges.yml, the bundled translations, and the command reference in src/reference/. Nothing is copied, so the
// site always shows what the plugin ships.
import { parse } from 'yaml';
import configYml from '../../../uSkyBlock-Core/src/main/resources/config.yml?raw';
import pluginYml from '../../../uSkyBlock-Core/src/main/resources/plugin.yml?raw';
import biomesYml from '../../../uSkyBlock-Core/src/main/resources/biomes.yml?raw';
import challengesYml from '../../../uSkyBlock-Core/src/main/resources/challenges.yml?raw';
import commandsMd from '../reference/commands.md?raw';

// The locales of the bundled translations, one .po file each in player_facing/; English is the source text and has none.
export const translationLocales = Object.keys(import.meta.glob('../../../uSkyBlock-Core/src/main/i18n/player_facing/*.po'))
  .map((file) => file.match(/([^/]+)\.po$/)[1]);

export { configYml, pluginYml, biomesYml, challengesYml, commandsMd };
export const config = parse(configYml);
