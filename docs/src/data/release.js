import { execFileSync } from 'node:child_process';

export const SITE = 'https://uskyblock.org';

// The latest release: the newest release tag (v1.2.3) reachable from the commit being built, and the gradle.properties
// of that tag. The working tree's gradle.properties holds the version in development (such as 3.8.4-SNAPSHOT) and
// the Minecraft versions it is working towards, so the site reads the released ones. Needs the tags in the clone
// (fetch-depth: 0 in a GitHub Actions checkout); without them the build stops rather than show a wrong version.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
function latestRelease() {
  try {
    const tag = git('describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*.[0-9]*.[0-9]*', '--exclude', '*-*', 'HEAD');
    return { version: tag.slice(1), properties: git('show', `${tag}:gradle.properties`) };
  } catch (e) {
    throw new Error('The site reads the latest release from the git tags, and found none reachable from HEAD. '
      + 'Fetch the tags (git fetch --tags, or fetch-depth: 0 in GitHub Actions).\n' + (e.stderr || e.message));
  }
}
const release = latestRelease();
export const version = release.version;
const gradleProperties = release.properties;

export const launch = {
  download: { label: 'Download uSkyBlock', href: 'https://modrinth.com/plugin/uskyblock/versions' },
};
export const releaseNotes = { label: 'Release notes', href: 'https://github.com/uskyblock/uSkyBlock/releases' };

// Facts the pages repeat. The challenge, rank and language counts come from the plugin's files (src/data/features.js).
// The first release: Talabrek's Ultimate SkyBlock v0.9.4 on DevBukkit.
export const firstRelease = '2012-09-28';
export const firstYear = firstRelease.slice(0, 4);
// Downloads on every listing plus the GitHub releases (rlf/uSkyBlock and uskyblock/uSkyBlock), about 515,000 in November 2026.
export const downloads = '500,000+';

// Empty entries drop out, as in the build.
const versionList = (list) => list.split(',').map((v) => v.trim()).filter(Boolean);

/** "1.21.10,1.21.11,26.1,26.1.1,26.2,26.3" -> "1.21.10, 1.21.11, 26.1 to 26.3": more than two versions of one line become a range. */
function minecraftRange(list) {
  const lines = Map.groupBy(list, (v) => v.split('.')[0]);
  return [...lines.values()].map((v) => (v.length > 2 ? `${v[0]} to ${v.at(-1)}` : v.join(', '))).join(', ');
}

/** The newest of a gradle.properties' minecraftVersions, and all of them as one phrase: "26.3", or "26.3 to 26.4". */
export function minecraftOf(properties) {
  const versions = versionList(properties.match(/^minecraftVersions=(.*)$/m)[1]);
  return { latest: versions.at(-1), range: versions.length > 1 ? `${versions[0]} to ${versions.at(-1)}` : versions[0] };
}
// The released gradle.properties is the source the build and the listings used.
export const minecraft = minecraftOf(gradleProperties);

// The admin guide's Minecraft versions table, [uSkyBlock, Minecraft], newest first: each release tag's
// gradle.properties (minecraftVersions), releases with the same versions in one row. Releases before minecraftVersions
// existed come from their plugin.yml (api-version), Hangar platform versions and GitHub release notes (3.2.x: "Support
// for Minecraft versions 1.21.10-1.21.11"). 3.7.0 was pulled on its release day. 3.0.0: api-version 1.19, built against
// spigot-api 1.19; bStats shows 1.19.2 as the oldest version in real use after two 1.12.2 servers.
const PULLED = new Set(['3.7.0']);
const BEFORE_TAGGED_VERSIONS = [['3.0.0', '1.19'], ['3.1.0', '1.20.6'], ['3.2.0', '1.21.10,1.21.11'], ['3.3.0', '1.21.10,1.21.11']];
function releaseHistory() {
  const tags = git('tag', '--merged', 'HEAD', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=version:refname')
    .split('\n').filter((t) => t && !t.includes('-') && Number(t.slice(1).split('.')[0]) >= 3);
  // Tags before gradle.properties had minecraftVersions (or before there was a root gradle.properties) give nothing.
  const propertiesOf = (tag) => { try { return git('show', `${tag}:gradle.properties`); } catch { return ''; } };
  const tagged = tags.map((tag) => {
    const line = propertiesOf(tag).match(/^minecraftVersions=(.*)$/m);
    return line && !PULLED.has(tag.slice(1)) ? [tag.slice(1), line[1]] : null;
  }).filter(Boolean);
  const known = new Set(tagged.map(([v]) => v));
  return [...BEFORE_TAGGED_VERSIONS.filter(([v]) => !known.has(v)), ...tagged];
}
function versionsTable(history) {
  const rows = [];
  for (const [release, list] of history) {
    const range = minecraftRange(versionList(list));
    const last = rows.at(-1);
    if (last && last.range === range) last.releases.push(release);
    else rows.push({ range, releases: [release] });
  }
  const label = (r) => (r.length === 1 ? r[0] : r.length === 2 ? `${r[0]} and ${r[1]}` : `${r[0]} to ${r.at(-1)}`);
  return rows.reverse().map((row) => [label(row.releases), row.range]);
}
export const minecraftVersions = versionsTable(releaseHistory());
// The versions uSkyBlock checks for at start (uSkyBlock.java), WorldEdit unless FastAsyncWorldEdit is there.
export const requirements = {
  worldEdit: '7.2.12',
  worldGuard: '7.0.8',
};
// The plugins uSkyBlock uses when they are there, without Multiverse-Core, which Multiverse-Inventories requires anyway.
// The admin guide's What you need says the same in more words.
export const optionalPlugins = 'Vault or VaultUnlocked, PlaceholderAPI and Multiverse-Inventories';
export const listings = [
  'https://github.com/uskyblock/uSkyBlock',
  'https://modrinth.com/plugin/uskyblock',
  'https://hangar.papermc.io/uSkyBlock/uSkyBlock',
  'https://www.spigotmc.org/resources/uskyblock-revived.66795/',
  'https://dev.bukkit.org/projects/uskyblock',
  'https://www.curseforge.com/minecraft/bukkit-plugins/uskyblock',
];
