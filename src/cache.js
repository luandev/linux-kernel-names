import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { CACHE_DIR, KERNEL_NAMES_CACHE, KERNEL_TAGS_CACHE } from './constants.js';
import { CacheError } from './errors.js';

let cacheDirOverride = null;
/** @type {Promise<unknown>} */
let cacheLock = Promise.resolve();

/**
 * @template T
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
function withCacheLock(fn) {
  const run = cacheLock.then(fn, fn);
  cacheLock = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** @param {string | null} dir */
export function setCacheDir(dir) {
  cacheDirOverride = dir;
}

function getCacheDir() {
  return cacheDirOverride ?? CACHE_DIR;
}

function getNamesPath() {
  return cacheDirOverride ? join(cacheDirOverride, 'kernel-names.json') : KERNEL_NAMES_CACHE;
}

function getTagsPath() {
  return cacheDirOverride ? join(cacheDirOverride, 'kernel-tags.json') : KERNEL_TAGS_CACHE;
}

export async function ensureCacheDir() {
  try {
    await mkdir(getCacheDir(), { recursive: true });
  } catch (err) {
    throw new CacheError(`Failed to create cache directory: ${getCacheDir()}`, err);
  }
}

async function readJsonFile(path, fallback) {
  try {
    const data = await readFile(path, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return fallback;
    }
    throw new CacheError(`Failed to read cache file: ${path}`, err);
  }
}

async function writeJsonAtomic(path, data) {
  const dir = getCacheDir();
  await ensureCacheDir();
  const tmp = join(dir, `.tmp-${randomBytes(8).toString('hex')}`);
  try {
    await writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await rename(tmp, path);
  } catch (err) {
    throw new CacheError(`Failed to write cache file: ${path}`, err);
  }
}

/**
 * @returns {Promise<Record<string, string>>}
 */
export async function getAllCached() {
  return withCacheLock(() => readJsonFile(getNamesPath(), {}));
}

/**
 * @param {string} tag
 * @returns {Promise<string | undefined>}
 */
export async function getCachedCodename(tag) {
  const cache = await getAllCached();
  return cache[tag];
}

/**
 * @param {string} tag
 * @param {string} name
 */
export async function setCachedCodename(tag, name) {
  return withCacheLock(async () => {
    const cache = await readJsonFile(getNamesPath(), {});
    if (cache[tag] !== undefined) {
      return cache[tag];
    }
    cache[tag] = name;
    await writeJsonAtomic(getNamesPath(), cache);
    return name;
  });
}

/**
 * @returns {Promise<{ fetchedAt: string, tags: string[] } | null>}
 */
export async function getCachedTags() {
  return readJsonFile(getTagsPath(), null);
}

/**
 * @param {string[]} tags
 */
export async function setCachedTags(tags) {
  return withCacheLock(async () => {
    await writeJsonAtomic(getTagsPath(), {
      fetchedAt: new Date().toISOString(),
      tags,
    });
  });
}
