import os from 'node:os';
import { InvalidVersionError } from './errors.js';

/**
 * Normalize a version string to a major.minor git tag (e.g. "v6.1").
 * @param {string} version
 * @returns {string}
 */
export function normalizeVersion(version) {
  if (!version || typeof version !== 'string') {
    throw new InvalidVersionError(String(version));
  }

  let v = version.trim();

  if (v.startsWith('v') || v.startsWith('V')) {
    v = v.slice(1);
  }

  // Strip distro suffix: 6.1.0-28-generic -> 6.1.0
  const dashIdx = v.indexOf('-');
  if (dashIdx !== -1) {
    v = v.slice(0, dashIdx);
  }

  const parts = v.split('.');
  if (parts.length < 2) {
    throw new InvalidVersionError(version);
  }

  const major = parts[0];
  const minor = parts[1];

  if (!/^\d+$/.test(major) || !/^\d+$/.test(minor)) {
    throw new InvalidVersionError(version);
  }

  return `v${major}.${minor}`;
}

/**
 * Detect host kernel series tag from os.release().
 * @returns {string}
 */
export function getHostKernelTag() {
  return normalizeVersion(os.release());
}
