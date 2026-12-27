// Downloads across every listing and the GitHub releases, summed when the site is built: the home page's number, its
// search description and the press kit show the total with a "+", since downloads go on after the build.
//
// Each source has a last-known count in downloads.json. A source that does not answer, or answers with less than that,
// counts with its last-known count, so the total stays a lower bound and a platform's outage never fails the build.
// Raise the counts in downloads.json now and then, never above what the platform shows. Under Vitest, or with
// SITE_OFFLINE set, nothing is fetched. GitHub's API is asked with GITHUB_TOKEN when it is set (higher rate limit).
import known from './downloads.json' with { type: 'json' };

const TIMEOUT_MS = 15_000;
const USER_AGENT = 'uskyblock.org site build (https://github.com/uskyblock/uSkyBlock)';

async function get(url, headers = {}) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}
const json = async (url, headers) => (await get(url, headers)).json();

/** DevBukkit's project page: the "Total Downloads" figure, such as 155,706. */
export function devBukkitTotal(html) {
  const match = html.match(/Total Downloads<\/div>\s*<div class="info-data">\s*([\d,]+)\s*</);
  if (!match) throw new Error('no "Total Downloads" on the DevBukkit page');
  return Number(match[1].replaceAll(',', ''));
}

/** The sum of every asset's download_count over a page of GitHub releases. */
export const releaseAssetDownloads = (releases) =>
  releases.flatMap((release) => release.assets ?? []).reduce((sum, asset) => sum + (asset.download_count ?? 0), 0);

async function githubReleases(repo) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  let total = 0;
  for (let page = 1; page <= 20; page++) {
    const releases = await json(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, headers);
    total += releaseAssetDownloads(releases);
    if (releases.length < 100) return total;
  }
  throw new Error(`more than 2,000 releases in ${repo}`);
}

// One entry per place uSkyBlock is downloaded from. DevBukkit and CurseForge's Bukkit page are one project with one
// count. The old Spigot resource 2280 (R4zorax) and rlf/uSkyBlock are earlier homes of the same plugin.
export const sources = {
  'spigot-66795': async () => (await json('https://api.spiget.org/v2/resources/66795')).downloads,
  'spigot-2280': async () => (await json('https://api.spiget.org/v2/resources/2280')).downloads,
  devbukkit: async () => devBukkitTotal(await (await get('https://dev.bukkit.org/projects/uskyblock')).text()),
  modrinth: async () => (await json('https://api.modrinth.com/v2/project/uskyblock')).downloads,
  hangar: async () => (await json('https://hangar.papermc.io/api/v1/projects/uSkyBlock/uSkyBlock')).stats.downloads,
  'github-uskyblock': () => githubReleases('uskyblock/uSkyBlock'),
  'github-rlf': () => githubReleases('rlf/uSkyBlock'),
};

/** Each source's count: fetched, or its last-known count when fetching fails or falls short of it. */
export async function countDownloads(fetchers = sources, lastKnown = known, offline = false) {
  const counts = {};
  await Promise.all(Object.entries(fetchers).map(async ([id, fetchCount]) => {
    const floor = lastKnown[id];
    if (!Number.isInteger(floor)) throw new Error(`downloads.json has no count for ${id}`);
    if (offline) { counts[id] = floor; return; }
    try {
      const count = await fetchCount();
      if (!Number.isInteger(count)) throw new Error(`not a count: ${count}`);
      if (count < floor) console.warn(`[downloads] ${id}: ${count} is below the last-known ${floor}; using ${floor}`);
      counts[id] = Math.max(count, floor);
    } catch (error) {
      console.warn(`[downloads] ${id}: ${error.message}; using the last-known ${floor}`);
      counts[id] = floor;
    }
  }));
  return counts;
}

/** 585154 -> "585,154+". */
export const formatDownloads = (total) => `${total.toLocaleString('en-US')}+`;

const offline = Boolean(process.env.VITEST || process.env.SITE_OFFLINE);
export const downloadCounts = await countDownloads(sources, known, offline);
export const downloadTotal = Object.values(downloadCounts).reduce((sum, count) => sum + count, 0);
export const downloads = formatDownloads(downloadTotal);
