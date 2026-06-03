import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setDefaultFetch } from '../../src/fetch.js';
import { setCacheDir } from '../../src/cache.js';
import { mockFetchForCodenames } from '../fixtures.js';

const tempDir = await mkdtemp(join(tmpdir(), 'kernel-names-cli-'));

setCacheDir(tempDir);
setDefaultFetch(mockFetchForCodenames());

process.on('exit', () => {
  rm(tempDir, { recursive: true, force: true }).catch(() => {});
});

await import('../../src/cli.js');
