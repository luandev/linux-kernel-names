import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  getKernelCodename,
  getAllCodenames,
  getRandomCodename,
  searchCodenames,
  getASCIIArtGreeting,
} from '../src/index.js';
import { setCacheDir } from '../src/cache.js';
import { filterSeriesTags } from '../src/tags.js';
import { mockFetchForCodenames, MOCK_TAGS } from './fixtures.js';

describe('engine integration', () => {
  /** @type {string} */
  let tempDir;
  const mockFetch = mockFetchForCodenames();

  before(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'kernel-names-engine-'));
    setCacheDir(tempDir);
  });

  after(async () => {
    setCacheDir(null);
    await rm(tempDir, { recursive: true, force: true });
  });

  it('fetches and caches a codename', async () => {
    const name = await getKernelCodename('5.18', mockFetch);
    assert.equal(name, 'Superb Owl');

    const cached = await getKernelCodename('v5.18', () => {
      throw new Error('should use cache');
    });
    assert.equal(cached, 'Superb Owl');
  });

  it('filters series tags from GitHub response', () => {
    const tags = filterSeriesTags(MOCK_TAGS.map((t) => t.name));
    assert.deepEqual(tags, ['v6.1', 'v5.18', 'v4.7', 'v4.0']);
  });

  it('getAllCodenames returns series map', async () => {
    const all = await getAllCodenames({ fetchFn: mockFetch });
    assert.equal(all['v5.18'], 'Superb Owl');
    assert.equal(all['v4.0'], "Hurr durr I'ma sheep");
  });

  it('searchCodenames finds sheep matches', async () => {
    const results = await searchCodenames('sheep', { fetchFn: mockFetch });
    assert.ok(results.length >= 2);
  });

  it('getRandomCodename returns valid entry', async () => {
    const entry = await getRandomCodename({ fetchFn: mockFetch });
    assert.ok(entry.version.startsWith('v'));
    assert.ok(entry.codename.length > 0);
  });

  it('getASCIIArtGreeting includes codename', async () => {
    const art = await getASCIIArtGreeting({ version: 'v5.18', fetchFn: mockFetch });
    assert.ok(art.includes('Superb Owl'));
    assert.ok(art.includes('(oo)'));
  });
});
