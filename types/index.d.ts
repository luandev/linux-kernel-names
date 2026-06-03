export class KernelNamesError extends Error {
  code: string;
}

export class InvalidVersionError extends KernelNamesError {
  version: string;
}

export class NotFoundError extends KernelNamesError {
  tag: string;
}

export class CodenameNotFoundError extends KernelNamesError {
  tag: string;
}

export class NetworkError extends KernelNamesError {
  cause?: unknown;
}

export class RateLimitError extends KernelNamesError {
  retryAfter?: number;
}

export class CacheError extends KernelNamesError {
  cause?: unknown;
}

export function normalizeVersion(version: string): string;
export function getHostKernelTag(): string;

export function setDefaultFetch(fetchFn: typeof fetch): void;
export function setCacheDir(dir: string | null): void;

export function getKernelCodename(version: string, fetchFn?: typeof fetch): Promise<string>;

export function getAllCodenames(options?: {
  forceRefresh?: boolean;
  fetchFn?: typeof fetch;
}): Promise<Record<string, string>>;

export function getRandomCodename(options?: {
  fetchFn?: typeof fetch;
}): Promise<{ version: string; codename: string }>;

export function searchCodenames(
  query: string,
  options?: { fetchFn?: typeof fetch },
): Promise<Array<{ version: string; codename: string; score: number }>>;

export function getASCIIArtGreeting(options?: {
  version?: string;
  fetchFn?: typeof fetch;
}): Promise<string>;
