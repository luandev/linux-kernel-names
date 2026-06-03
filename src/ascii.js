const KERNEL_ART = `   \\   \\__
    (oo)\\_______
    (__)\\       )\\/\\
        ||----w |
        ||     ||`;

/**
 * Wrap text in a cowsay-style speech bubble.
 * @param {string} message
 * @returns {string}
 */
function wrapBubble(message) {
  const lines = message.split('\n');
  const maxLen = Math.max(...lines.map((l) => l.length), 1);
  const top = ` ${'-'.repeat(maxLen + 2)}`;
  const body = lines.map((line) => `| ${line.padEnd(maxLen)} |`);
  const bottom = ` ${'-'.repeat(maxLen + 2)}`;
  return [top, ...body, bottom].join('\n');
}

/**
 * Build ASCII art greeting for a kernel codename.
 * @param {{ version: string, codename: string }} entry
 * @returns {string}
 */
export function buildASCIIArtGreeting(entry) {
  const message = `Linux ${entry.version}\n"${entry.codename}"`;
  const bubble = wrapBubble(message);
  return `${bubble}\n${KERNEL_ART}`;
}
