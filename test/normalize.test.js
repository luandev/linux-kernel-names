import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVersion } from '../src/normalize.js';
import { InvalidVersionError } from '../src/errors.js';

describe('normalizeVersion', () => {
  it('normalizes bare major.minor', () => {
    assert.equal(normalizeVersion('5.18'), 'v5.18');
  });

  it('normalizes v-prefixed tags', () => {
    assert.equal(normalizeVersion('v6.1'), 'v6.1');
  });

  it('strips patch level', () => {
    assert.equal(normalizeVersion('5.18.0'), 'v5.18');
  });

  it('strips distro suffix from os.release style', () => {
    assert.equal(normalizeVersion('6.1.0-28-generic'), 'v6.1');
  });

  it('throws on invalid input', () => {
    assert.throws(() => normalizeVersion('invalid'), InvalidVersionError);
    assert.throws(() => normalizeVersion(''), InvalidVersionError);
  });
});
