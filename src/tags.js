import { SERIES_TAG_REGEX, TAG_CACHE_TTL_MS } from './constants.js';
import { getCachedTags, setCachedTags } from './cache.js';
import { fetchGitHubTags } from './fetch.js';

/**
 * Compare two major.minor tags for semver descending sort.
 * @param {string} a
 * @param {string} b
 */
function compareTags(a, b) {
  const [aMaj, aMin] = a.slice(1).split('.').map(Number);
  const [bMaj, bMin] = b.slice(1).split('.').map(Number);
  if (aMaj !== bMaj) return bMaj - aMaj;
  return bMin - aMin;
}

/**
 * @param {string[]} rawTags
 * @returns {string[]}
 */
export function filterSeriesTags(rawTags) {
  const seen = new Set();
  const series = [];

  for (const tag of rawTags) {
    if (SERIES_TAG_REGEX.test(tag) && !seen.has(tag)) {
      seen.add(tag);
      series.push(tag);
    }
  }

  return series.sort(compareTags);
}

/**
 * @param {boolean} [forceRefresh]
 * @param {typeof globalThis.fetch} [fetchFn]
 * @returns {Promise<string[]>}
 */
export async function listSeriesTags(forceRefresh = false, fetchFn) {
  if (!forceRefresh) {
    const cached = await getCachedTags();
    if (cached?.fetchedAt && cached.tags?.length) {
      const age = Date.now() - new Date(cached.fetchedAt).getTime();
      if (age < TAG_CACHE_TTL_MS) {
        return cached.tags;
      }
    }
  }

  const rawTags = await fetchGitHubTags(fetchFn);
  const series = filterSeriesTags(rawTags);
  await setCachedTags(series);
  return series;
}
