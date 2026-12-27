import crypto from 'node:crypto';

/**
 * Tiered HTTP Cache-Control policy for production static assets.
 *
 * - HTML entrypoints: `max-age=0, must-revalidate` (enables 304 ETag revalidation
 *   while guaranteeing immediate updates on deploy).
 * - Content-hashed Vite assets (`/assets/*`): 1-year `immutable` cache.
 * - Self-hosted fonts (`/fonts/*`): 1-year `immutable` cache.
 * - Static images (`/images/*`): 1-year cache + 24h stale-while-revalidate.
 */
export function getStaticCacheControl(filePath: string): string {
  const norm = filePath.replace(/\\/g, '/').toLowerCase();
  if (
    norm.endsWith('.html') ||
    norm.endsWith('.htm') ||
    norm.endsWith('/sw.js') ||
    norm === 'sw.js' ||
    norm.endsWith('/dev-sw.js') ||
    norm.endsWith('/registersw.js') ||
    norm.endsWith('.webmanifest')
  ) {
    return 'public, max-age=0, must-revalidate';
  }
  if (norm.includes('/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (norm.includes('/fonts/') || norm.endsWith('.woff2')) {
    return 'public, max-age=31536000, immutable';
  }
  if (
    norm.includes('/images/') ||
    norm.endsWith('.webp') ||
    norm.endsWith('.ico') ||
    norm.endsWith('/apple-touch-icon.png') ||
    /\/pwa-[a-z0-9-]+\.png$/.test(norm)
  ) {
    return 'public, max-age=31536000, stale-while-revalidate=86400';
  }
  return 'public, max-age=3600, stale-while-revalidate=600';
}

const COMPRESSIBLE_MIME_PREFIXES = [
  'text/',
  'application/javascript',
  'application/json',
  'application/manifest+json',
  'application/xml',
  'image/svg+xml',
];

const COMPRESSIBLE_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.htm',
  '.json',
  '.svg',
  '.txt',
  '.xml',
  '.map',
  '.webmanifest',
]);

export function isCompressiblePath(filePath: string): boolean {
  const dot = filePath.lastIndexOf('.');
  if (dot < 0) return false;
  return COMPRESSIBLE_EXTENSIONS.has(filePath.slice(dot).toLowerCase());
}

export function isCompressibleMime(contentType: string): boolean {
  const base = contentType.split(';')[0].trim().toLowerCase();
  return COMPRESSIBLE_MIME_PREFIXES.some((prefix) =>
    prefix.endsWith('/') ? base.startsWith(prefix) : base === prefix
  );
}

function parseEncodingQuality(acceptEncoding: string, token: string): number {
  const parts = acceptEncoding.toLowerCase().split(',');
  for (const raw of parts) {
    const [namePart, ...params] = raw.trim().split(';');
    if (namePart.trim() !== token) continue;
    for (const p of params) {
      const trimmed = p.trim();
      if (trimmed.startsWith('q=')) {
        const q = Number.parseFloat(trimmed.slice(2));
        return Number.isFinite(q) ? q : 0;
      }
    }
    return 1;
  }
  return 0;
}

/**
 * Selects optimal HTTP Content-Encoding (`br` preferred over `gzip`) based on
 * client `Accept-Encoding` header, MIME compressibility, and minimum size threshold.
 */
export function selectContentEncoding(
  acceptEncoding: string | undefined,
  contentType: string,
  byteLength: number,
  minBytes = 1024
): 'br' | 'gzip' | null {
  if (!acceptEncoding || byteLength < minBytes) return null;
  if (!isCompressibleMime(contentType)) return null;

  const brQ = parseEncodingQuality(acceptEncoding, 'br');
  const gzipQ = parseEncodingQuality(acceptEncoding, 'gzip');

  if (brQ > 0 && brQ >= gzipQ) return 'br';
  if (gzipQ > 0) return 'gzip';
  if (brQ > 0) return 'br';
  return null;
}

/**
 * Computes a deterministic weak ETag for conditional `If-None-Match` -> 304 responses.
 */
export function computeWeakEtag(buf: Buffer): string {
  const hash = crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 16);
  return `W/"${buf.length.toString(16)}-${hash}"`;
}
