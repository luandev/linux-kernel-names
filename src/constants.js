import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const PACKAGE_ROOT = join(__dirname, '..');
export const CACHE_DIR = join(PACKAGE_ROOT, '.cache');
export const KERNEL_NAMES_CACHE = join(CACHE_DIR, 'kernel-names.json');
export const KERNEL_TAGS_CACHE = join(CACHE_DIR, 'kernel-tags.json');

export const RAW_MAKEFILE_URL = (tag) =>
  `https://raw.githubusercontent.com/torvalds/linux/${tag}/Makefile`;

export const GITHUB_TAGS_URL = 'https://api.github.com/repos/torvalds/linux/tags?per_page=100';

export const FETCH_TIMEOUT_MS = 15_000;
export const MAX_RETRIES = 2;
export const TAG_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const FETCH_CONCURRENCY = 8;

export const SERIES_TAG_REGEX = /^v\d+\.\d+$/;
export const NAME_REGEX = /^NAME\s*=\s*(.+?)\s*$/m;
