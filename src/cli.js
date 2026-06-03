#!/usr/bin/env node

import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import {
  getKernelCodename,
  getAllCodenames,
  getRandomCodename,
  searchCodenames,
  getASCIIArtGreeting,
} from './index.js';
import { getHostKernelTag, normalizeVersion } from './normalize.js';
import { KernelNamesError } from './errors.js';

const PAGE_SIZE = 20;

const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function printHelp() {
  console.log(`
${c.bold}linux-kernel-names${c.reset} — Linux kernel codename lookup

${c.cyan}Usage:${c.reset}
  linux-kernel-names              Detect host kernel and show codename
  linux-kernel-names --version 5.18   Lookup specific version
  linux-kernel-names --list       Paginated table of all series
  linux-kernel-names --random     Random codename with ASCII art
  linux-kernel-names --search <q> Search codenames
  linux-kernel-names --json       JSON output
  linux-kernel-names --help       Show this help

${c.cyan}Options:${c.reset}
  --refresh     Force refresh tag list cache (with --list)
`);
}

/**
 * @param {Record<string, unknown>} args
 */
function parseArgs(argv) {
  const args = {
    list: false,
    random: false,
    json: false,
    help: false,
    refresh: false,
    version: null,
    search: null,
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--list':
        args.list = true;
        break;
      case '--random':
        args.random = true;
        break;
      case '--json':
        args.json = true;
        break;
      case '--help':
      case '-h':
        args.help = true;
        break;
      case '--refresh':
        args.refresh = true;
        break;
      case '--version':
      case '-v':
        args.version = argv[++i];
        break;
      case '--search':
      case '-s':
        args.search = argv[++i];
        break;
      default:
        if (!arg.startsWith('-') && !args.version) {
          args.version = arg;
        }
        break;
    }
  }

  return args;
}

/**
 * @param {string} version
 * @param {string} codename
 */
function printResult(version, codename) {
  console.log(
    `${c.bold}${c.green}${version}${c.reset} ${c.dim}→${c.reset} ${c.cyan}"${codename}"${c.reset}`,
  );
}

/**
 * @param {Array<[string, string]>} entries
 * @param {number} page
 */
function printTablePage(entries, page) {
  const start = page * PAGE_SIZE;
  const slice = entries.slice(start, start + PAGE_SIZE);
  const versionWidth = Math.max(8, ...slice.map(([v]) => v.length));

  console.log(`\n${c.bold}${'Version'.padEnd(versionWidth)}  Codename${c.reset}`);
  console.log(`${c.dim}${'-'.repeat(versionWidth + 42)}${c.reset}`);

  for (const [version, codename] of slice) {
    console.log(`${c.green}${version.padEnd(versionWidth)}${c.reset}  ${codename}`);
  }

  const totalPages = Math.ceil(entries.length / PAGE_SIZE);
  console.log(
    `\n${c.dim}Page ${page + 1}/${totalPages} (${entries.length} versions) — [n]ext [q]uit${c.reset}`,
  );
}

/**
 * @param {Record<string, string>} all
 */
async function paginatedList(all) {
  const entries = Object.entries(all).sort((a, b) => {
    const [aMaj, aMin] = a[0].slice(1).split('.').map(Number);
    const [bMaj, bMin] = b[0].slice(1).split('.').map(Number);
    if (aMaj !== bMaj) return bMaj - aMaj;
    return bMin - aMin;
  });

  if (entries.length === 0) {
    console.log(`${c.yellow}No codenames found.${c.reset}`);
    return;
  }

  if (!process.stdin.isTTY) {
    printTablePage(entries, 0);
    return;
  }

  const rl = readline.createInterface({ input, output });
  let page = 0;
  const totalPages = Math.ceil(entries.length / PAGE_SIZE);

  try {
    while (true) {
      printTablePage(entries, page);
      if (totalPages <= 1) break;

      const answer = (await rl.question('> ')).trim().toLowerCase();
      if (answer === 'q' || answer === 'quit') break;
      if (answer === 'n' || answer === 'next' || answer === '') {
        page = Math.min(page + 1, totalPages - 1);
      }
    }
  } finally {
    rl.close();
  }
}

async function main() {
  const args = parseArgs(process.argv);

  if (args.help) {
    printHelp();
    return;
  }

  try {
    if (args.random) {
      const entry = await getRandomCodename();
      if (args.json) {
        console.log(JSON.stringify(entry, null, 2));
      } else {
        console.log(await getASCIIArtGreeting({ version: entry.version }));
      }
      return;
    }

    if (args.search) {
      const results = await searchCodenames(args.search);
      if (args.json) {
        console.log(JSON.stringify(results, null, 2));
        return;
      }
      if (results.length === 0) {
        console.log(`${c.yellow}No matches for "${args.search}".${c.reset}`);
        return;
      }
      for (const { version, codename, score } of results) {
        console.log(
          `${c.green}${version}${c.reset}  ${codename}  ${c.dim}(score: ${score.toFixed(0)})${c.reset}`,
        );
      }
      return;
    }

    if (args.list) {
      const all = await getAllCodenames({ forceRefresh: args.refresh });
      if (args.json) {
        console.log(JSON.stringify(all, null, 2));
        return;
      }
      await paginatedList(all);
      return;
    }

    const tag = args.version ? normalizeVersion(args.version) : getHostKernelTag();
    const codename = await getKernelCodename(tag);

    if (args.json) {
      console.log(JSON.stringify({ version: tag, codename }, null, 2));
      return;
    }

    printResult(tag, codename);
  } catch (err) {
    if (err instanceof KernelNamesError) {
      console.error(`${c.red}Error:${c.reset} ${err.message}`);
      process.exit(err.code === 'INVALID_VERSION' ? 1 : 2);
    }
    console.error(`${c.red}Error:${c.reset}`, err instanceof Error ? err.message : err);
    process.exit(2);
  }
}

main();
