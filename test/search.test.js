import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { searchCodenamesInMap } from '../src/search.js';

describe('searchCodenamesInMap', () => {
  const db = {
    'v4.0': "Hurr durr I'ma sheep",
    'v4.7': 'Psychotic Stoned Sheep',
    'v5.18': 'Superb Owl',
  };

  it('finds partial matches in codename', () => {
    const results = searchCodenamesInMap('sheep', db);
    assert.ok(results.length >= 2);
    const names = results.map((r) => r.codename);
    assert.ok(names.some((n) => n.includes('sheep')));
    assert.ok(names.some((n) => n.includes('Sheep')));
  });

  it('returns empty for no match', () => {
    assert.equal(searchCodenamesInMap('zzznomatch', db).length, 0);
  });

  it('sorts by score descending', () => {
    const results = searchCodenamesInMap('Superb', db);
    assert.equal(results[0].codename, 'Superb Owl');
    assert.equal(results[0].score, 80);
  });
});
