// The bundled challenges, read at build time from the plugin's challenges.yml (src/lib/challenges.js).
import { challengesYml } from './plugin.js';
import names from './names.json';
import { Names, readChallenges } from '../lib/challenges.js';

export const catalog = readChallenges(challengesYml, new Names(names));
export default catalog;
