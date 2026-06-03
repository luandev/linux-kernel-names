import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseNameFromMakefile } from '../src/parser.js';
import { CodenameNotFoundError } from '../src/errors.js';
import { MAKEFILE_V518, MAKEFILE_V40, MAKEFILE_NO_NAME } from './fixtures.js';

describe('parseNameFromMakefile', () => {
  it('extracts NAME from Makefile header', () => {
    assert.equal(parseNameFromMakefile(MAKEFILE_V518), 'Superb Owl');
  });

  it('extracts codenames with special characters', () => {
    assert.equal(parseNameFromMakefile(MAKEFILE_V40), "Hurr durr I'ma sheep");
  });

  it('throws when NAME is missing', () => {
    assert.throws(() => parseNameFromMakefile(MAKEFILE_NO_NAME, 'v1.0'), CodenameNotFoundError);
  });

  it('ignores NAME outside header region', () => {
    const body = 'VERSION = 5\nPATCHLEVEL = 18\n' + 'x\n'.repeat(50) + 'NAME = Fake\n';
    assert.throws(() => parseNameFromMakefile(body), CodenameNotFoundError);
  });
});
