import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  setCacheDir,
  getCachedCodename,
  setCachedCodename,
  getAllCached,
  setCachedTags,
  getCachedTags,
} from '../src/cache.js';

describe('cache', () => {
  /** @type {string} */
  let tempDir;

  before(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'kernel-names-cache-'));
    setCacheDir(tempDir);
  });

  after(async () => {
    setCacheDir(null);
    await rm(tempDir, { recursive: true, force: true });
  });

  it('stores and retrieves codenames', async () => {
    await setCachedCodename('v5.18', 'Superb Owl');
    assert.equal(await getCachedCodename('v5.18'), 'Superb Owl');
  });

  it('does not overwrite existing entries', async () => {
    await setCachedCodename('v5.18', 'Should Not Replace');
    assert.equal(await getCachedCodename('v5.18'), 'Superb Owl');
  });

  it('returns all cached entries', async () => {
    const all = await getAllCached();
    assert.equal(all['v5.18'], 'Superb Owl');
  });

  it('stores tag list cache', async () => {
    await setCachedTags(['v6.1', 'v5.18']);
    const tags = await getCachedTags();
    assert.ok(tags?.tags.includes('v6.1'));
  });
});
