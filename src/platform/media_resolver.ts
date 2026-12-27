/**
 * Vendor-agnostic external media & CDN URL resolver.
 *
 * Keeps heavy binary media (podcasts, lecture audio, videos, large PDFs)
 * decoupled from the application repository and AI Studio Publish bundle.
 * Switching between a dedicated GitHub media repo (jsDelivr/raw),
 * Cloudflare R2, or ArvanCloud Object Storage requires changing only
 * VITE_MEDIA_BASE_URL / VITE_MEDIA_FALLBACK_BASE_URL.
 */

export const DEFAULT_MEDIA_CDN_BASE =
  'https://cdn.jsdelivr.net/gh/mehvarrah/Daneshgahe-Omran@main/public/assets/aistudio';

export const DEFAULT_MEDIA_FALLBACK_BASE =
  'https://raw.githubusercontent.com/mehvarrah/Daneshgahe-Omran/main/public/assets/aistudio';

/**
 * Dedicated public media repository for all new podcasts, audio lectures,
 * and heavy multimedia assets (kept outside the main app repo and 250 MB cap).
 */
export const MEDIA_REPO_CDN_BASE =
  'https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main';

export const MEDIA_REPO_FALLBACK_BASE =
  'https://raw.githubusercontent.com/mehvarrah/daneshkade-omran-media/main';

/**
 * Destination of the heavy-media migration: the 53 files currently in
 * public/assets/aistudio/ (~158 MiB: 24 PDFs, 8 m4a podcasts, screenshots)
 * move to the media repo under aistudio/ with identical filenames, resolved
 * as resolveMediaRepoUrls('aistudio/<file>'). Production references keep
 * pointing at the main repo (DEFAULT_MEDIA_* above + the vite.config.ts
 * build rewrite) until the uploaded media-repo links are verified live;
 * only then are the bases switched and the local files deleted, so the
 * site never breaks mid-migration. Manifest: media-migration-manifest.md.
 */
export const AISTUDIO_MEDIA_REPO_CDN_BASE = `${MEDIA_REPO_CDN_BASE}/aistudio`;
export const AISTUDIO_MEDIA_REPO_FALLBACK_BASE = `${MEDIA_REPO_FALLBACK_BASE}/aistudio`;

export interface MediaBaseConfig {
  primaryBaseUrl?: string;
  fallbackBaseUrl?: string;
}

export interface ResolvedMediaUrls {
  primaryUrl: string;
  fallbackUrl: string;
}

const ENV_PRIMARY_KEY = ['VITE', 'MEDIA', 'BASE', 'URL'].join('_');
const ENV_FALLBACK_KEY = ['VITE', 'MEDIA', 'FALLBACK', 'BASE', 'URL'].join('_');

function readViteMediaEnv(): MediaBaseConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return {
    primaryBaseUrl: env?.[ENV_PRIMARY_KEY],
    fallbackBaseUrl: env?.[ENV_FALLBACK_KEY],
  };
}

/**
 * Validates and normalizes an HTTP(S) base URL by trimming whitespace and
 * trailing slashes. Rejects unsafe schemes (e.g. javascript:, data:, file:).
 */
export function normalizeMediaBaseUrl(rawUrl: string | undefined, defaultUrl: string): string {
  const candidate = (rawUrl ?? '').trim();
  if (!candidate) return defaultUrl;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return defaultUrl;
    }
    return candidate.replace(/\/+$/, '');
  } catch {
    return defaultUrl;
  }
}

/**
 * Sanitizes a logical media path (e.g. "audio/chopra/ch01.m4a"), blocking
 * directory traversal segments and redundant leading slashes.
 */
export function sanitizeMediaLogicalPath(logicalPath: string): string {
  const trimmed = logicalPath.trim().replace(/^\/+/, '');
  if (!trimmed) {
    throw new Error('Media logical path cannot be empty.');
  }
  const segments = trimmed.split('/').filter(Boolean);
  if (segments.some((seg) => seg === '..' || seg === '.' || seg.includes('\\'))) {
    throw new Error(`Unsafe media logical path rejected: "${logicalPath}"`);
  }
  return segments.join('/');
}

/**
 * Resolves primary and fallback URLs for a logical media asset path using
 * the default legacy/override CDN bases (used by existing Chopra Ch. 1–8 tracks).
 */
export function resolveMediaUrls(
  logicalPath: string,
  config?: MediaBaseConfig
): ResolvedMediaUrls {
  const cleanPath = sanitizeMediaLogicalPath(logicalPath);
  const envCfg = config ?? readViteMediaEnv();
  const primaryBase = normalizeMediaBaseUrl(envCfg.primaryBaseUrl, DEFAULT_MEDIA_CDN_BASE);
  const fallbackBase = normalizeMediaBaseUrl(envCfg.fallbackBaseUrl, DEFAULT_MEDIA_FALLBACK_BASE);

  return {
    primaryUrl: `${primaryBase}/${cleanPath}`,
    fallbackUrl: `${fallbackBase}/${cleanPath}`,
  };
}

/**
 * Resolves primary and fallback URLs against the dedicated external media
 * repository (mehvarrah/daneshkade-omran-media) via jsDelivr + GitHub Raw.
 */
export function resolveMediaRepoUrls(
  logicalPath: string,
  config?: MediaBaseConfig
): ResolvedMediaUrls {
  const cleanPath = sanitizeMediaLogicalPath(logicalPath);
  const envCfg = config ?? readViteMediaEnv();
  const primaryBase = normalizeMediaBaseUrl(envCfg.primaryBaseUrl, MEDIA_REPO_CDN_BASE);
  const fallbackBase = normalizeMediaBaseUrl(envCfg.fallbackBaseUrl, MEDIA_REPO_FALLBACK_BASE);

  return {
    primaryUrl: `${primaryBase}/${cleanPath}`,
    fallbackUrl: `${fallbackBase}/${cleanPath}`,
  };
}
