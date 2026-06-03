import { RAW_MAKEFILE_URL, GITHUB_TAGS_URL, FETCH_TIMEOUT_MS, MAX_RETRIES } from './constants.js';
import { NetworkError, NotFoundError, RateLimitError } from './errors.js';

/** @type {typeof globalThis.fetch | null} */
let defaultFetchFn = null;

/**
 * @param {typeof globalThis.fetch} fetchFn
 */
export function setDefaultFetch(fetchFn) {
  defaultFetchFn = fetchFn;
}

function getFetch() {
  return defaultFetchFn ?? globalThis.fetch;
}

/**
 * @param {number} ms
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {Response} response
 */
function parseRetryAfter(response) {
  const header = response.headers.get('retry-after');
  if (!header) return 1000;
  const seconds = Number(header);
  return Number.isFinite(seconds) ? seconds * 1000 : 1000;
}

/**
 * @param {string} url
 * @param {typeof globalThis.fetch} fetchFn
 * @param {number} attempt
 * @param {string} [notFoundLabel]
 * @returns {Promise<Response>}
 */
async function fetchWithRetry(url, fetchFn, attempt = 0, notFoundLabel) {
  try {
    const response = await fetchFn(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Accept: 'application/vnd.github+json, text/plain, */*',
        'User-Agent': 'linux-kernel-names',
      },
    });

    if (response.status === 404) {
      throw new NotFoundError(notFoundLabel ?? url);
    }

    if (response.status === 429 || response.status === 503) {
      if (attempt >= MAX_RETRIES) {
        if (response.status === 429) {
          throw new RateLimitError(parseRetryAfter(response));
        }
        throw new NetworkError(`HTTP ${response.status} for ${url}`);
      }
      const delay = parseRetryAfter(response) * Math.pow(2, attempt);
      await sleep(delay);
      return fetchWithRetry(url, fetchFn, attempt + 1, notFoundLabel);
    }

    if (!response.ok) {
      throw new NetworkError(`HTTP ${response.status} for ${url}`);
    }

    return response;
  } catch (err) {
    if (
      err instanceof NotFoundError ||
      err instanceof RateLimitError ||
      err instanceof NetworkError
    ) {
      throw err;
    }
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new NetworkError(`Request timed out: ${url}`, err);
    }
    if (attempt >= MAX_RETRIES) {
      throw new NetworkError(`Request failed: ${url}`, err);
    }
    await sleep(500 * Math.pow(2, attempt));
    return fetchWithRetry(url, fetchFn, attempt + 1, notFoundLabel);
  }
}

/**
 * @param {string} tag
 * @param {typeof globalThis.fetch} [fetchFn]
 * @returns {Promise<string>}
 */
export async function fetchMakefile(tag, fetchFn = getFetch()) {
  const url = RAW_MAKEFILE_URL(tag);
  const response = await fetchWithRetry(url, fetchFn, 0, tag);
  return response.text();
}

/**
 * @param {string} url
 * @param {typeof globalThis.fetch} fetchFn
 * @returns {Promise<string[]>}
 */
async function fetchAllTagPages(url, fetchFn) {
  const tags = [];
  let nextUrl = url;

  while (nextUrl) {
    const response = await fetchWithRetry(nextUrl, fetchFn);
    const page = /** @type {Array<{ name: string }>} */ (await response.json());
    for (const item of page) {
      tags.push(item.name);
    }

    const link = response.headers.get('link');
    nextUrl = '';
    if (link) {
      const match = link.match(/<([^>]+)>;\s*rel="next"/);
      if (match) {
        nextUrl = match[1];
      }
    }
  }

  return tags;
}

/**
 * @param {typeof globalThis.fetch} [fetchFn]
 * @returns {Promise<string[]>}
 */
export async function fetchGitHubTags(fetchFn = getFetch()) {
  return fetchAllTagPages(GITHUB_TAGS_URL, fetchFn);
}
