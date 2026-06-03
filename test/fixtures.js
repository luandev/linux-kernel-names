export const MAKEFILE_V518 = `# SPDX-License-Identifier: GPL-2.0
VERSION = 5
PATCHLEVEL = 18
SUBLEVEL = 0
EXTRAVERSION =
NAME = Superb Owl
`;

export const MAKEFILE_V40 = `VERSION = 4
PATCHLEVEL = 0
SUBLEVEL = 0
EXTRAVERSION =
NAME = Hurr durr I'ma sheep
`;

export const MAKEFILE_V47 = `VERSION = 4
PATCHLEVEL = 7
SUBLEVEL = 0
EXTRAVERSION =
NAME = Psychotic Stoned Sheep
`;

export const MAKEFILE_NO_NAME = `VERSION = 1
PATCHLEVEL = 0
PATCHLEVEL = 0
`;

export const MOCK_TAGS = [
  { name: 'v6.1.1' },
  { name: 'v6.1' },
  { name: 'v5.18.1' },
  { name: 'v5.18' },
  { name: 'v4.7' },
  { name: 'v4.0' },
  { name: 'v4.0-rc1' },
];

/**
 * @param {Record<string, string | object>} routes
 * @returns {typeof fetch}
 */
export function createMockFetch(routes) {
  return async (url) => {
    for (const [pattern, handler] of Object.entries(routes)) {
      if (url.includes(pattern) || url === pattern) {
        if (typeof handler === 'string') {
          return new Response(handler, { status: 200 });
        }
        return handler(url);
      }
    }
    return new Response('Not Found', { status: 404 });
  };
}

export function mockFetchForCodenames() {
  return createMockFetch({
    'api.github.com': () =>
      new Response(JSON.stringify(MOCK_TAGS), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    'v5.18/Makefile': MAKEFILE_V518,
    'v6.1/Makefile': `NAME = Torpedo Weasel\nVERSION = 6\nPATCHLEVEL = 1\n`,
    'v4.0/Makefile': MAKEFILE_V40,
    'v4.7/Makefile': MAKEFILE_V47,
  });
}
