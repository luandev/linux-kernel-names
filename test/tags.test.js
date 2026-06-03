import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { filterSeriesTags } from '../src/tags.js';
import { MOCK_TAGS } from './fixtures.js';

describe('filterSeriesTags', () => {
  it('keeps major.minor tags only and sorts descending', () => {
    const tags = filterSeriesTags(MOCK_TAGS.map((t) => t.name));
    assert.deepEqual(tags, ['v6.1', 'v5.18', 'v4.7', 'v4.0']);
  });
});
