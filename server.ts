import crypto from 'crypto';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import http from 'node:http';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import {
  computeWeakEtag,
  getStaticCacheControl,
  isCompressiblePath,
  selectContentEncoding,
} from './src/platform/storage/http_cache_policy.ts';
import { z } from 'zod';
import { resolveServerBackendEnv } from './backend/config/server_env.ts';
import { mountBackendOnExpress } from './backend/index.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  bulkUpsertUserState,
  deleteUserStateKey,
  getOrCreateUser,
  getUserStateMap,
  updateUserProfile,
  upsertUserState,
} from './src/db/users.ts';
import { isAllowedCloudStateKey } from './src/platform/storage/cloud_state_keys.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readCliFlag(names: string[]): string | undefined {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    for (const name of names) {
      if (arg === name && i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
        return argv[i + 1];
      }
      if (arg.startsWith(`${name}=`)) {
        return arg.slice(name.length + 1);
      }
    }
  }
  return undefined;
}

const isProdEnv = process.env.NODE_ENV === 'production';
const cliPortRaw = readCliFlag(['--port', '-p']);
const parsedCliPort = cliPortRaw ? Number.parseInt(cliPortRaw, 10) : Number.NaN;
const parsedEnvPort = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : Number.NaN;
const PORT = Number.isFinite(parsedCliPort) && parsedCliPort > 0
  ? parsedCliPort
  : isProdEnv && Number.isFinite(parsedEnvPort) && parsedEnvPort > 0
    ? parsedEnvPort
    : 3000;
const HOST = readCliFlag(['--host', '-H']) || process.env.HOST || '0.0.0.0';

const app = express();
app.disable('x-powered-by');

// Load native chapter & module catalog with readiness tracking
const mecmoviesDataPath = path.resolve(__dirname, 'src/data/mecmovies.json');
let mecmoviesData: { chapters: unknown[]; assignments: unknown[] } = { chapters: [], assignments: [] };
let mecmoviesJsonBuffer: Buffer = Buffer.from('{"chapters":[],"assignments":[]}');
let mecmoviesEtag: string = computeWeakEtag(mecmoviesJsonBuffer);
let dataLoaded = false;

if (fs.existsSync(mecmoviesDataPath)) {
  try {
    const rawText = fs.readFileSync(mecmoviesDataPath, 'utf-8');
    const parsed = JSON.parse(rawText);
    if (parsed && Array.isArray(parsed.chapters) && parsed.chapters.length > 0) {
      mecmoviesData = parsed;
      mecmoviesJsonBuffer = Buffer.from(JSON.stringify(parsed), 'utf-8');
      mecmoviesEtag = computeWeakEtag(mecmoviesJsonBuffer);
      dataLoaded = true;
    } else {
      console.error('mecmovies.json loaded but contains empty chapters list.');
    }
  } catch (err) {
    console.error('Error loading mecmovies.json:', err);
  }
} else {
  console.error('mecmovies.json not found at:', mecmoviesDataPath);
}

// Bounded in-memory compressed buffer cache for production static & API responses
const MAX_COMPRESSED_CACHE_ENTRIES = 128;
const compressedCache = new Map<string, { buf: Buffer; etag: string }>();

function getCompressedPayload(
  cacheKey: string,
  rawBuf: Buffer,
  encoding: 'br' | 'gzip'
): { buf: Buffer; etag: string } {
  const fullKey = `${encoding}:${cacheKey}`;
  const hit = compressedCache.get(fullKey);
  if (hit) {
    // Refresh LRU order
    compressedCache.delete(fullKey);
    compressedCache.set(fullKey, hit);
    return hit;
  }
  const compressed =
    encoding === 'br'
      ? zlib.brotliCompressSync(rawBuf, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
        })
      : zlib.gzipSync(rawBuf, { level: 6 });
  const entry = { buf: compressed, etag: computeWeakEtag(rawBuf) };
  if (compressedCache.size >= MAX_COMPRESSED_CACHE_ENTRIES) {
    const oldest = compressedCache.keys().next().value;
    if (oldest) compressedCache.delete(oldest);
  }
  compressedCache.set(fullKey, entry);
  return entry;
}

const MIME_BY_EXT: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function sendCompressedBuffer(
  req: Request,
  res: Response,
  cacheKey: string,
  rawBuf: Buffer,
  contentType: string,
  cacheControl: string,
  etag?: string
): void {
  const computedEtag = etag ?? computeWeakEtag(rawBuf);
  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', computedEtag);
  res.setHeader('Vary', 'Accept-Encoding');

  if (req.headers['if-none-match'] === computedEtag) {
    res.status(304).end();
    return;
  }

  const enc = selectContentEncoding(
    typeof req.headers['accept-encoding'] === 'string' ? req.headers['accept-encoding'] : undefined,
    contentType,
    rawBuf.length
  );

  if (enc) {
    const { buf } = getCompressedPayload(cacheKey, rawBuf, enc);
    res.setHeader('Content-Encoding', enc);
    res.setHeader('Content-Length', String(buf.length));
    res.status(200).send(buf);
    return;
  }

  res.setHeader('Content-Length', String(rawBuf.length));
  res.status(200).send(rawBuf);
}

// Baseline HTTP security & agent-discovery headers.
// X-Frame-Options is omitted because the app is embedded in the AI Studio
// preview iframe; CSP frame-ancestors below carries the allowlist instead
// (modern browsers prefer it over X-Frame-Options).
let cachedContentSecurityPolicy: string | null = null;
function buildContentSecurityPolicy(): string {
  if (cachedContentSecurityPolicy) return cachedContentSecurityPolicy;
  // Hash the exact inline <script> blocks of the built index.html (boot
  // notice) so script-src needs no 'unsafe-inline'.
  const scriptHashes: string[] = [];
  try {
    const indexHtml = fs.readFileSync(path.resolve(__dirname, 'dist', 'index.html'), 'utf-8');
    for (const match of indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      const body = match[1];
      if (!body.trim()) continue;
      const hash = crypto.createHash('sha256').update(body, 'utf-8').digest('base64');
      scriptHashes.push(`'sha256-${hash}'`);
    }
  } catch {
    // No dist build yet; fall back to self-only scripts.
  }
  const mediaCdn = 'https://cdn.jsdelivr.net https://raw.githubusercontent.com';
  const firebaseConnect =
    'https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://*.firebaseapp.com https://accounts.google.com https://apis.google.com';
  cachedContentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' https://apis.google.com ${scriptHashes.join(' ')}`.trim(),
    // React/KaTeX inline styles require 'unsafe-inline' for styles.
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${mediaCdn} https://*.googleusercontent.com`,
    `media-src 'self' blob: ${mediaCdn}`,
    "font-src 'self' data:",
    `connect-src 'self' ${mediaCdn} ${firebaseConnect}`,
    "worker-src 'self' blob:",
    "frame-src 'self' blob: https://*.firebaseapp.com https://accounts.google.com",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Clickjacking guard that still allows the AI Studio preview embed.
    "frame-ancestors 'self' https://ai.studio https://aistudio.google.com",
  ].join('; ');
  return cachedContentSecurityPolicy;
}

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (req.secure || forwardedProto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (isProdEnv) {
    // Dev (Vite HMR) needs inline/eval/ws; CSP is enforced in production.
    res.setHeader('Content-Security-Policy', buildContentSecurityPolicy());
  }
  if (req.path === '/' || req.path === '/index.html') {
    res.setHeader('Link', '</.well-known/ard.json>; rel="ard"');
  }
  next();
});

function readPublicOrDistFile(relPath: string): Buffer | null {
  const isProd = process.env.NODE_ENV === 'production';
  const candidates = isProd
    ? [path.resolve(__dirname, 'dist', relPath), path.resolve(__dirname, 'public', relPath)]
    : [path.resolve(__dirname, 'public', relPath)];
  for (const p of candidates) {
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      return fs.readFileSync(p);
    }
  }
  return null;
}

function buildRequestScopedArdManifest(req: Request, rawManifestBuf: Buffer): { buf: Buffer; cacheKey: string } {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = forwardedProto || req.protocol || 'http';
  const hostHeader = req.get('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host');
  if (!hostHeader) {
    return { buf: rawManifestBuf, cacheKey: 'ard:static' };
  }

  const origin = `${proto}://${hostHeader}`;
  const rawHostname = hostHeader.split(':')[0]?.toLowerCase().replace(/[^a-z0-9.-]/g, '') || '';
  const domainId = !rawHostname || rawHostname === '127.0.0.1' ? 'localhost' : rawHostname;

  try {
    const manifest = JSON.parse(rawManifestBuf.toString('utf-8')) as {
      specVersion?: string;
      host?: { displayName?: string; identifier?: string };
      entries?: Array<{
        identifier?: string;
        displayName?: string;
        description?: string;
        type?: string;
        url?: string;
        representativeQueries?: string[];
      }>;
    };

    if (manifest.host) {
      manifest.host.identifier = domainId;
    }
    if (Array.isArray(manifest.entries)) {
      manifest.entries = manifest.entries.map((entry) => ({
        ...entry,
        identifier:
          typeof entry.identifier === 'string'
            ? entry.identifier.replace('urn:air:daneshgaheomran.ai.studio:', `urn:air:${domainId}:`)
            : entry.identifier,
        url:
          typeof entry.url === 'string'
            ? entry.url.replace('https://daneshgaheomran.ai.studio', origin)
            : entry.url,
      }));
    }

    return {
      buf: Buffer.from(JSON.stringify(manifest, null, 2), 'utf-8'),
      cacheKey: `ard:${origin}`,
    };
  } catch {
    return { buf: rawManifestBuf, cacheKey: 'ard:static' };
  }
}

app.get('/.well-known/ard.json', (req: Request, res: Response) => {
  const raw = readPublicOrDistFile('.well-known/ard.json');
  if (!raw) {
    res.status(404).json({ error: 'ARD manifest not found' });
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { buf, cacheKey } = buildRequestScopedArdManifest(req, raw);
  sendCompressedBuffer(
    req,
    res,
    cacheKey,
    buf,
    'application/json; charset=utf-8',
    'public, max-age=300, must-revalidate'
  );
});

app.get('/llms.txt', (req: Request, res: Response) => {
  const raw = readPublicOrDistFile('llms.txt');
  if (!raw) {
    res.status(404).type('text/plain; charset=utf-8').send('llms.txt not found');
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  sendCompressedBuffer(
    req,
    res,
    'static:llms.txt',
    raw,
    'text/markdown; charset=utf-8',
    'public, max-age=300, must-revalidate'
  );
});

app.get('/openapi.json', (req: Request, res: Response) => {
  const raw = readPublicOrDistFile('openapi.json');
  if (!raw) {
    res.status(404).json({ error: 'OpenAPI spec not found' });
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  sendCompressedBuffer(
    req,
    res,
    'static:openapi.json',
    raw,
    'application/json; charset=utf-8',
    'public, max-age=300, must-revalidate'
  );
});

app.get('/robots.txt', (req: Request, res: Response) => {
  const raw = readPublicOrDistFile('robots.txt');
  if (!raw) {
    res.status(404).type('text/plain; charset=utf-8').send('robots.txt not found');
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  sendCompressedBuffer(
    req,
    res,
    'static:robots.txt',
    raw,
    'text/plain; charset=utf-8',
    'public, max-age=300, must-revalidate'
  );
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  const raw = readPublicOrDistFile('sitemap.xml');
  if (!raw) {
    res.status(404).type('text/plain; charset=utf-8').send('sitemap.xml not found');
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  sendCompressedBuffer(
    req,
    res,
    'static:sitemap.xml',
    raw,
    'application/xml; charset=utf-8',
    'public, max-age=300, must-revalidate'
  );
});

app.get('/healthz', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ok: true, service: 'mecmovies', timestamp: new Date().toISOString() });
});

app.get('/readyz', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!dataLoaded) {
    res.status(503).json({ ready: false, reason: 'Catalog data unavailable' });
    return;
  }
  res.status(200).json({ ready: true, chapters: mecmoviesData.chapters.length });
});

app.get('/api/chapters', (req: Request, res: Response) => {
  if (!dataLoaded) {
    res.status(503).json({ error: 'Catalog data unavailable' });
    return;
  }
  sendCompressedBuffer(
    req,
    res,
    'api:chapters',
    mecmoviesJsonBuffer,
    'application/json; charset=utf-8',
    'public, max-age=300, stale-while-revalidate=600',
    mecmoviesEtag
  );
});

// Persistent Cloud SQL (PostgreSQL) + Firebase Auth routes.
// Mounted strictly before mountBackendOnExpress so /api/v1's catch-all never intercepts /api/cloud/*.
const cloudRouter = express.Router();
cloudRouter.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});
cloudRouter.use(express.json({ limit: '6mb' }));

const SAFE_AVATAR_URL_RE =
  /^(?:\/images\/avatars\/[a-z0-9_]+\.webp|data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+|https:\/\/[a-z0-9-]+\.googleusercontent\.com\/[^\s]+)$/i;

const cloudProfilePatchSchema = z
  .object({
    displayName: z.string().trim().max(80).nullable().optional(),
    avatarUrl: z
      .string()
      .trim()
      .max(90_000)
      .refine((v) => v === '' || SAFE_AVATAR_URL_RE.test(v), 'Invalid avatar URL')
      .nullable()
      .optional(),
    preferredLang: z.enum(['fa', 'en', 'bi']).nullable().optional(),
    preferredTheme: z.enum(['light', 'dark', 'sepia']).nullable().optional(),
    activeFacultyId: z
      .string()
      .trim()
      .regex(/^fac(?:0[1-9]|1[0-4])$/)
      .nullable()
      .optional(),
  })
  .strict();

const cloudStatePayloadSchema = z.object({
  payload: z.unknown(),
});

const cloudBulkStateSchema = z.object({
  entries: z
    .array(
      z.object({
        stateKey: z.string().refine(isAllowedCloudStateKey, 'Unsupported state key'),
        payload: z.unknown().refine((v) => v !== undefined, 'Payload is required'),
      })
    )
    .max(100),
});

cloudRouter.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const decoded = req.user!;
    const user = await getOrCreateUser(decoded.uid, decoded.email ?? '', {
      displayName: typeof decoded.name === 'string' ? decoded.name : null,
      avatarUrl: typeof decoded.picture === 'string' ? decoded.picture : null,
    });
    res.json({
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        preferredLang: user.preferredLang,
        preferredTheme: user.preferredTheme,
        activeFacultyId: user.activeFacultyId,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error('Failed to load cloud user profile:', error);
    const message = error instanceof Error ? error.message : 'Failed to load profile';
    res.status(500).json({ error: message });
  }
});

cloudRouter.patch('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = cloudProfilePatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update payload' });
    return;
  }
  try {
    const decoded = req.user!;
    const user = await updateUserProfile(decoded.uid, decoded.email ?? '', parsed.data);
    res.json({
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        preferredLang: user.preferredLang,
        preferredTheme: user.preferredTheme,
        activeFacultyId: user.activeFacultyId,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error('Failed to update cloud user profile:', error);
    const message = error instanceof Error ? error.message : 'Failed to update profile';
    res.status(500).json({ error: message });
  }
});

cloudRouter.get('/state', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const decoded = req.user!;
    await getOrCreateUser(decoded.uid, decoded.email ?? '', {
      displayName: typeof decoded.name === 'string' ? decoded.name : null,
      avatarUrl: typeof decoded.picture === 'string' ? decoded.picture : null,
    });
    const state = await getUserStateMap(decoded.uid);
    res.json({ state });
  } catch (error: unknown) {
    console.error('Failed to fetch cloud user state:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch saved state';
    res.status(500).json({ error: message });
  }
});

cloudRouter.put('/state', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = cloudBulkStateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid state snapshot payload' });
    return;
  }
  try {
    const decoded = req.user!;
    const result = await bulkUpsertUserState(
      decoded.uid,
      decoded.email ?? '',
      parsed.data.entries
    );
    res.json(result);
  } catch (error: unknown) {
    console.error('Failed to save cloud user state snapshot:', error);
    const message = error instanceof Error ? error.message : 'Failed to save state';
    res.status(500).json({ error: message });
  }
});

cloudRouter.put('/state/:stateKey', requireAuth, async (req: AuthRequest, res: Response) => {
  const stateKey = req.params.stateKey ?? '';
  if (!isAllowedCloudStateKey(stateKey)) {
    res.status(400).json({ error: 'Unsupported state key' });
    return;
  }
  const parsed = cloudStatePayloadSchema.safeParse(req.body);
  if (!parsed.success || parsed.data.payload === undefined) {
    res.status(400).json({ error: 'Invalid state payload' });
    return;
  }
  try {
    const decoded = req.user!;
    const saved = await upsertUserState(
      decoded.uid,
      decoded.email ?? '',
      stateKey,
      parsed.data.payload
    );
    res.json(saved);
  } catch (error: unknown) {
    console.error('Failed to upsert cloud user state:', error);
    const message = error instanceof Error ? error.message : 'Failed to save state';
    res.status(500).json({ error: message });
  }
});

cloudRouter.delete('/state/:stateKey', requireAuth, async (req: AuthRequest, res: Response) => {
  const stateKey = req.params.stateKey ?? '';
  if (!isAllowedCloudStateKey(stateKey)) {
    res.status(400).json({ error: 'Unsupported state key' });
    return;
  }
  try {
    const deleted = await deleteUserStateKey(req.user!.uid, stateKey);
    res.json({ deleted });
  } catch (error: unknown) {
    console.error('Failed to delete cloud user state:', error);
    const message = error instanceof Error ? error.message : 'Failed to delete state';
    res.status(500).json({ error: message });
  }
});

cloudRouter.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Cloud API middleware error:', err);
  res.status(400).json({ error: 'Invalid cloud API request' });
});

app.use('/api/cloud', cloudRouter);

// Mount independent modular /api/v1 backend strictly before Vite/static/SPA fallback and outside compressedCache.
// All standalone PostgreSQL backend code remains completely intact for self-hosted VPS/Docker deployments.
const { env: backendEnv, notices: backendEnvNotices } = resolveServerBackendEnv(process.env, {
  isProdEnv,
});
for (const notice of backendEnvNotices) {
  console.warn(notice);
}
const backendRuntime = mountBackendOnExpress(app, backendEnv);

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (!isDev && !dataLoaded) {
    console.error('Fatal: cannot start production server without valid mecmovies.json catalog.');
    process.exit(1);
  }

  const httpServer = http.createServer(app);

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : undefined,
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });

    if (disableHmr) {
      // Vite 8 still injects /@vite/client when ws/hmr are disabled, causing the
      // browser client to dial ws://...:24678 and log "WebSocket closed without opened."
      // Serve a WebSocket-free client shim preserving style injection and no-op HMR hooks.
      const NO_HMR_VITE_CLIENT_JS = `
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
function updateStyle(id, content) {
  if (!("document" in globalThis)) return;
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  if (!("document" in globalThis)) return;
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
const noop = () => {};
function createHotContext() {
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return pathname + "?" + queryToInject + (search ? "&" + search.slice(1) : "") + (hash || "");
}
const OverlayBase = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
class ErrorOverlay extends OverlayBase {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`.trimStart();

      app.get('/@vite/client', (_req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.status(200).send(NO_HMR_VITE_CLIENT_JS);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.resolve(distPath, 'index.html');
    const indexHtmlBuf = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath) : null;
    const indexHtmlEtag = indexHtmlBuf ? computeWeakEtag(indexHtmlBuf) : undefined;

    // Serve compressed (Brotli / Gzip) text static assets from dist/ with tiered Cache-Control & ETag
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      let reqPath = '/';
      try {
        reqPath = decodeURIComponent(req.path || '/');
      } catch {
        res.status(400).end();
        return;
      }
      if (reqPath === '/' || reqPath === '/index.html') {
        if (indexHtmlBuf) {
          sendCompressedBuffer(
            req,
            res,
            'dist:index.html',
            indexHtmlBuf,
            'text/html; charset=utf-8',
            getStaticCacheControl(indexHtmlPath),
            indexHtmlEtag
          );
          return;
        }
        next();
        return;
      }

      if (!isCompressiblePath(reqPath)) {
        next();
        return;
      }

      const resolved = path.resolve(distPath, `.${reqPath}`);
      if (!resolved.startsWith(distPath + path.sep)) {
        res.status(403).end();
        return;
      }

      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        next();
        return;
      }

      const ext = path.extname(resolved).toLowerCase();
      const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
      const rawBuf = fs.readFileSync(resolved);
      sendCompressedBuffer(
        req,
        res,
        `dist:${reqPath}`,
        rawBuf,
        mime,
        getStaticCacheControl(resolved)
      );
    });

    app.use(
      express.static(distPath, {
        dotfiles: 'allow',
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          res.setHeader('Cache-Control', getStaticCacheControl(filePath));
          res.setHeader('Vary', 'Accept-Encoding');
        },
      })
    );

    app.get('*', (req: Request, res: Response) => {
      if (indexHtmlBuf) {
        sendCompressedBuffer(
          req,
          res,
          'dist:index.html',
          indexHtmlBuf,
          'text/html; charset=utf-8',
          getStaticCacheControl(indexHtmlPath),
          indexHtmlEtag
        );
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile(indexHtmlPath);
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`MecMovies 4.1 Native Server running on http://${HOST}:${PORT}`);
  });

  const gracefulShutdown = (signal: string) => {
    httpServer.close(() => {
      backendRuntime
        .shutdown()
        .catch(() => {})
        .finally(() => {
          console.log(`[server] Shutdown complete (${signal})`);
          process.exit(0);
        });
    });
  };
  process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.once('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
