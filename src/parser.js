import { NAME_REGEX } from './constants.js';
import { CodenameNotFoundError } from './errors.js';

/**
 * Extract the NAME codename from Makefile contents.
 * @param {string} makefileContent
 * @param {string} [tag] - for error messages
 * @returns {string}
 */
export function parseNameFromMakefile(makefileContent, tag = 'unknown') {
  if (!makefileContent || typeof makefileContent !== 'string') {
    throw new CodenameNotFoundError(tag);
  }

  const header = makefileContent.split('\n').slice(0, 30).join('\n');
  const match = header.match(NAME_REGEX);

  if (!match) {
    throw new CodenameNotFoundError(tag);
  }

  let name = match[1].trim();

  if (
    (name.startsWith('"') && name.endsWith('"')) ||
    (name.startsWith("'") && name.endsWith("'"))
  ) {
    name = name.slice(1, -1);
  }

  if (!name) {
    throw new CodenameNotFoundError(tag);
  }

  return name;
}
