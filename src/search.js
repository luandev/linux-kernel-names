/**
 * Score a codename entry against a search query.
 * @param {string} query
 * @param {string} version
 * @param {string} codename
 * @returns {number}
 */
export function scoreMatch(query, version, codename) {
  const q = query.toLowerCase().trim();
  if (!q) return 0;

  const nameLower = codename.toLowerCase();
  const versionLower = version.toLowerCase();

  if (nameLower === q) return 100;
  if (nameLower.includes(q)) return 80;
  if (versionLower.includes(q)) return 60;

  const queryTokens = q.split(/\s+/).filter(Boolean);
  const nameTokens = nameLower.split(/\s+/);

  let overlap = 0;
  for (const qt of queryTokens) {
    for (const nt of nameTokens) {
      if (nt.includes(qt) || qt.includes(nt)) {
        overlap++;
        break;
      }
    }
  }

  if (overlap > 0) {
    return 40 + (overlap / queryTokens.length) * 20;
  }

  return 0;
}

/**
 * @param {string} query
 * @param {Record<string, string>} codenames
 * @returns {Array<{ version: string, codename: string, score: number }>}
 */
export function searchCodenamesInMap(query, codenames) {
  const results = [];

  for (const [version, codename] of Object.entries(codenames)) {
    const score = scoreMatch(query, version, codename);
    if (score > 0) {
      results.push({ version, codename, score });
    }
  }

  return results.sort((a, b) => b.score - a.score || compareTags(a.version, b.version));
}

/**
 * @param {string} a
 * @param {string} b
 */
function compareTags(a, b) {
  const [aMaj, aMin] = a.slice(1).split('.').map(Number);
  const [bMaj, bMin] = b.slice(1).split('.').map(Number);
  if (aMaj !== bMaj) return bMaj - aMaj;
  return bMin - aMin;
}
