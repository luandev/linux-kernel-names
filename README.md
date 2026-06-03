# linux-kernel-names

Query, parse, and map historical Linux kernel version codenames directly from the official [torvalds/linux](https://github.com/torvalds/linux) source archives.

## Install

```bash
npm install linux-kernel-names
```

## API (ESM)

```js
import {
  getKernelCodename,
  getAllCodenames,
  getRandomCodename,
  searchCodenames,
  getASCIIArtGreeting,
} from 'linux-kernel-names';

const name = await getKernelCodename('v5.18');
// => "Superb Owl"

const all = await getAllCodenames();
// => { "v6.1": "Torpedo Weasel", "v5.18": "Superb Owl", ... }

const random = await getRandomCodename();
// => { version: "v4.0", codename: "Hurr durr I'ma sheep" }

const matches = await searchCodenames('sheep');
console.log(await getASCIIArtGreeting());
```

## CLI

```bash
npx linux-kernel-names              # detect host kernel via os.release()
npx linux-kernel-names --version 5.18
npx linux-kernel-names --list       # paginated table of all series
npx linux-kernel-names --random     # random codename + ASCII art
npx linux-kernel-names --search sheep
npx linux-kernel-names --json
```

## Cache

Codenames are cached immutably at `.cache/kernel-names.json` (relative to the package install directory). Each version is fetched from the network at most once. Delete a cache entry manually if you need to refresh it.

The tag list is cached separately in `.cache/kernel-tags.json` with a 24-hour TTL.

## Requirements

- Node.js 18+

## Releases

This project uses [Conventional Commits](https://www.conventionalcommits.org/) and [semantic-release](https://semantic-release.gitbook.io/).

| Commit type | Version bump | Example |
|-------------|--------------|---------|
| `fix:` | Patch | `fix: handle 404 tags gracefully` |
| `feat:` | Minor | `feat: add --refresh flag` |
| `feat!:` or `BREAKING CHANGE:` | Major | `feat!: remove legacy API` |

On merge to `main`, CI runs tests, then **semantic-release** automatically:

1. Determines the next version from commit history
2. Updates `package.json` and `CHANGELOG.md`
3. Creates a git tag (e.g. `v1.2.0`) and GitHub Release
4. Publishes to npm with provenance (`--provenance`)

### Maintainer setup

1. Add an npm access token as the repository secret **`NPM_TOKEN`** (Automation type recommended).
2. Enable [npm trusted publishing](https://docs.npmjs.com/generating-provenance-statements) (OIDC) for this package, linked to the `Release` workflow.
3. Ensure the default branch is `main` and Actions have **Read and write** permissions for contents (Settings → Actions → General → Workflow permissions).

Pull requests are validated by **commitlint**; each commit message must follow the conventional format.

## License

MIT
