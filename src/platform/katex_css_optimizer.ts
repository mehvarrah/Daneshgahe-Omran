/**
 * Optimizes KaTeX CSS `@font-face` declarations at build/serve time:
 * 1. Replaces `font-display: block` with `font-display: swap` to eliminate FOIT
 *    (Flash of Invisible Text) while math webfonts load.
 * 2. Drops legacy `.woff` and `.ttf` fallback URLs inside any `@font-face` block
 *    that already provides a `.woff2` source, reducing emitted static font assets
 *    by ~75% without losing a single mathematical glyph on modern browsers.
 */
export function optimizeKatexCss(css: string): string {
  return css.replace(/@font-face\s*\{[^}]*\}/g, (block) => {
    let next = block.replace(/font-display\s*:\s*block\b/gi, 'font-display:swap');

    // Only strip legacy woff/ttf fallbacks when a woff2 source is present in this block
    if (/\.woff2\b/i.test(next)) {
      next = next.replace(/src\s*:\s*([^;}]+)/i, (_full, srcValue: string) => {
        const parts = srcValue
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean);
        const woff2Parts = parts.filter((part) => /\.woff2\b/i.test(part));
        if (woff2Parts.length > 0) {
          return `src:${woff2Parts.join(',')}`;
        }
        return _full;
      });
    }

    return next;
  });
}
