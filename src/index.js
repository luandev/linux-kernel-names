import { FETCH_CONCURRENCY } from './constants.js';
import { normalizeVersion } from './normalize.js';
import { getCachedCodename, setCachedCodename, getAllCached } from './cache.js';
import { fetchMakefile } from './fetch.js';
import { parseNameFromMakefile } from './parser.js';
import { listSeriesTags } from './tags.js';
import { searchCodenamesInMap } from './search.js';
import { buildASCIIArtGreeting } from './ascii.js';

export {
  KernelNamesError,
  InvalidVersionError,
  NotFoundError,
  CodenameNotFoundError,
  NetworkError,
  RateLimitError,
  CacheError,
} from './errors.js';

export { normalizeVersion, getHostKernelTag } from './normalize.js';
export { setDefaultFetch } from './fetch.js';
export { setCacheDir } from './cache.js';

/**
 * @param {string[]} items
 * @param {number} concurrency
 * @param {(item: string) => Promise<void>} fn
 */
async function mapConcurrent(items, concurrency, fn) {
  let index = 0;
  const workerCount = Math.min(concurrency, items.length);

  async function worker() {
    while (index < items.length) {
      const current = index++;
      await fn(items[current]);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
}

/**
 * @param {string} tag
 * @param {typeof globalThis.fetch} [fetchFn]
 * @returns {Promise<string>}
 */
async function resolveCodename(tag, fetchFn) {
  const cached = await getCachedCodename(tag);
  if (cached !== undefined) {
    return cached;
  }

  const makefile = await fetchMakefile(tag, fetchFn);
  const name = parseNameFromMakefile(makefile, tag);
  await setCachedCodename(tag, name);
  return name;
}

/**
 * @param {string} version
 * @param {typeof globalThis.fetch} [fetchFn]
 * @returns {Promise<string>}
 */
export async function getKernelCodename(version, fetchFn) {
  const tag = normalizeVersion(version);
  return resolveCodename(tag, fetchFn);
}

/**
 * @param {{ forceRefresh?: boolean, fetchFn?: typeof globalThis.fetch }} [options]
 * @returns {Promise<Record<string, string>>}
 */
export async function getAllCodenames(options = {}) {
  const { forceRefresh = false, fetchFn } = options;
  const tags = await listSeriesTags(forceRefresh, fetchFn);
  const result = { ...(await getAllCached()) };

  const missing = tags.filter((tag) => result[tag] === undefined);

  await mapConcurrent(missing, FETCH_CONCURRENCY, async (tag) => {
    try {
      result[tag] = await resolveCodename(tag, fetchFn);
    } catch {
      // Skip tags without NAME or unreachable; keep partial results
    }
  });

  const filtered = {};
  for (const tag of tags) {
    if (result[tag] !== undefined) {
      filtered[tag] = result[tag];
    }
  }

  return filtered;
}

/**
 * @param {{ fetchFn?: typeof globalThis.fetch }} [options]
 * @returns {Promise<{ version: string, codename: string }>}
 */
export async function getRandomCodename(options = {}) {
  const all = await getAllCodenames(options);
  const versions = Object.keys(all);
  if (versions.length === 0) {
    throw new Error('No codenames available');
  }
  const version = versions[Math.floor(Math.random() * versions.length)];
  return { version, codename: all[version] };
}

/**
 * @param {string} query
 * @param {{ fetchFn?: typeof globalThis.fetch }} [options]
 * @returns {Promise<Array<{ version: string, codename: string, score: number }>>}
 */
export async function searchCodenames(query, options = {}) {
  const all = await getAllCodenames(options);
  return searchCodenamesInMap(query, all);
}

/**
 * @param {{ version?: string, fetchFn?: typeof globalThis.fetch }} [options]
 * @returns {Promise<string>}
 */
export async function getASCIIArtGreeting(options = {}) {
  const { version, fetchFn } = options;
  let entry;

  if (version) {
    const tag = normalizeVersion(version);
    const codename = await getKernelCodename(version, fetchFn);
    entry = { version: tag, codename };
  } else {
    entry = await getRandomCodename({ fetchFn });
  }

  return buildASCIIArtGreeting(entry);
}
