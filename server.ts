import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import {
  computeWeakEtag,
  getStaticCacheControl,
  isCompressiblePath,
  selectContentEncoding,
} from './src/platform/http_cache_policy.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = parseInt(process.env.PORT || '3000', 10);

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

// Baseline HTTP security headers (iframe-compatible: omit X-Frame-Options)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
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

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (!isDev && !dataLoaded) {
    console.error('Fatal: cannot start production server without valid mecmovies.json catalog.');
    process.exit(1);
  }

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MecMovies 4.1 Native Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
