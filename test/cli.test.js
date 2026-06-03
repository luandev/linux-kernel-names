import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOCK_CLI = join(__dirname, 'helpers', 'mock-cli.mjs');
const CLI = join(__dirname, '..', 'src', 'cli.js');

/**
 * @param {string} script
 * @param {string[]} args
 */
function runNode(script, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, ...args], {
      cwd: join(__dirname, '..'),
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (d) => {
      stdout += d.toString();
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });

    child.on('close', (code) => {
      resolve({ code, stdout, stderr });
    });
    child.on('error', reject);
  });
}

describe('cli', () => {
  it('prints help', async () => {
    const { code, stdout } = await runNode(CLI, ['--help']);
    assert.equal(code, 0);
    assert.ok(stdout.includes('linux-kernel-names'));
  });

  it('prints json for version lookup with mock', async () => {
    const { code, stdout } = await runNode(MOCK_CLI, ['--version', '5.18', '--json']);
    assert.equal(code, 0);
    const data = JSON.parse(stdout);
    assert.equal(data.version, 'v5.18');
    assert.equal(data.codename, 'Superb Owl');
  });

  it('prints search results with mock', async () => {
    const { code, stdout } = await runNode(MOCK_CLI, ['--search', 'sheep', '--json']);
    assert.equal(code, 0);
    const data = JSON.parse(stdout);
    assert.ok(data.length >= 2);
  });

  it('prints random ascii with mock', async () => {
    const { code, stdout } = await runNode(MOCK_CLI, ['--random']);
    assert.equal(code, 0);
    assert.ok(stdout.includes('(oo)'));
  });
});
