export class KernelNamesError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'KernelNamesError';
    this.code = code;
  }
}

export class InvalidVersionError extends KernelNamesError {
  constructor(version) {
    super(`Invalid kernel version: "${version}"`, 'INVALID_VERSION');
    this.name = 'InvalidVersionError';
    this.version = version;
  }
}

export class NotFoundError extends KernelNamesError {
  constructor(tag) {
    super(`Kernel tag not found: ${tag}`, 'NOT_FOUND');
    this.name = 'NotFoundError';
    this.tag = tag;
  }
}

export class CodenameNotFoundError extends KernelNamesError {
  constructor(tag) {
    super(`No NAME variable in Makefile for tag: ${tag}`, 'CODENAME_NOT_FOUND');
    this.name = 'CodenameNotFoundError';
    this.tag = tag;
  }
}

export class NetworkError extends KernelNamesError {
  constructor(message, cause) {
    super(message, 'NETWORK_ERROR');
    this.name = 'NetworkError';
    this.cause = cause;
  }
}

export class RateLimitError extends KernelNamesError {
  constructor(retryAfter) {
    super('GitHub rate limit exceeded', 'RATE_LIMIT');
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class CacheError extends KernelNamesError {
  constructor(message, cause) {
    super(message, 'CACHE_ERROR');
    this.name = 'CacheError';
    this.cause = cause;
  }
}
