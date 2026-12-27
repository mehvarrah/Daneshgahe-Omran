import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { loadBackendConfig, redactConfigForLog } from './config/env.ts';
import { loadMigrationFiles } from './db/migrator.ts';
import { createApiV1Router } from './http/router.ts';
import { mountBackendOnExpress } from './index.ts';

async function withTestServer(
  app: express.Express,
  fn: (baseUrl: string) => Promise<void>
): Promise<void> {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object', 'Ephemeral test server must bind a port');
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('Backend Config: defaults to guest-only mode and redacts credentials from logs', () => {
  const cfg = loadBackendConfig({ NODE_ENV: 'test' });
  assert.equal(cfg.AUTH_ENABLED, false);
  assert.equal(cfg.DATABASE_POOL_MAX, 10);
  assert.equal(cfg.DATABASE_SSL, 'disable');

  const withDb = loadBackendConfig({
    NODE_ENV: 'development',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgresql://omran_app:super_secret_pw@127.0.0.1:5432/omran_dev',
  });
  const redacted = JSON.stringify(redactConfigForLog(withDb));
  assert.equal(redacted.includes('super_secret_pw'), false, 'Redacted config must never leak DB password');
  assert.equal(redacted.includes('postgresql://'), false, 'Redacted config must never leak raw connection URL');
});

test('Backend Config: rejects AUTH_ENABLED=true without DATABASE_URL and rejects production placeholder passwords', () => {
  assert.throws(
    () => loadBackendConfig({ NODE_ENV: 'development', AUTH_ENABLED: 'true' }),
    /DATABASE_URL is required/
  );
  assert.throws(
    () =>
      loadBackendConfig({
        NODE_ENV: 'development',
        AUTH_ENABLED: 'true',
        DATABASE_URL: 'mysql://user:pass@localhost/db',
      }),
    /postgresql:\/\//
  );
  assert.throws(
    () =>
      loadBackendConfig({
        NODE_ENV: 'production',
        AUTH_ENABLED: 'true',
        DATABASE_URL: 'postgresql://omran_app:CHANGE_ME_LOCAL_ONLY@127.0.0.1:5432/omran_prod',
      }),
    /placeholder credentials/
  );
});

test('PostgreSQL Migrations: numbered SQL files are portable, deterministic, and extension-free', () => {
  const migrationsDir = path.resolve(process.cwd(), 'backend/db/migrations');
  const files = loadMigrationFiles(migrationsDir);
  assert.ok(files.length >= 1, 'At least 001_initial_schema.sql must exist');
  assert.equal(files[0].version, '001');
  assert.match(files[0].checksum, /^[a-f0-9]{64}$/);

  const sql = files.map((f) => f.sql).join('\n');
  assert.equal(
    /CREATE\s+EXTENSION/i.test(sql),
    false,
    'Core migrations must not require proprietary or superuser PostgreSQL extensions'
  );

  for (const table of [
    'users',
    'user_sessions',
    'auth_tokens',
    'user_profiles',
    'lesson_progress',
    'study_positions',
    'lesson_bookmarks',
    'lesson_notes',
    'flashcard_reviews',
    'exam_attempts',
    'saved_projects',
    'sync_operations',
    'import_batches',
    'audit_logs',
    'deleted_account_tombstones',
  ]) {
    assert.ok(
      new RegExp(`CREATE\\s+TABLE\\s+IF\\s+NOT\\s+EXISTS\\s+${table}\\b`, 'i').test(sql),
      `Expected table "${table}" in SQL migrations`
    );
  }
});

test('HTTP /api/v1: guest-only health/ready, private no-store headers, OpenAPI, and JSON 404 on unknown /api/*', async () => {
  const app = express();
  // Simulate existing public /api/chapters route mounted before backend
  app.get('/api/chapters', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({ chapters: ['ch01'] });
  });
  const runtime = mountBackendOnExpress(app, { NODE_ENV: 'test', AUTH_ENABLED: 'false' });
  // Simulate SPA HTML fallback mounted after backend
  app.get('*', (_req, res) => {
    res.type('text/html').send('<html>SPA FALLBACK</html>');
  });

  await withTestServer(app, async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('cache-control'), 'private, no-store');
    assert.match(healthRes.headers.get('vary') || '', /Cookie/i);
    assert.ok(healthRes.headers.get('x-request-id'));
    const healthJson = (await healthRes.json()) as { ok: boolean; apiVersion: string; authEnabled: boolean };
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.apiVersion, 'v1');
    assert.equal(healthJson.authEnabled, false);

    const readyRes = await fetch(`${baseUrl}/api/v1/ready`);
    assert.equal(readyRes.status, 200);
    const readyJson = (await readyRes.json()) as { ready: boolean; mode: string };
    assert.equal(readyJson.ready, true);
    assert.equal(readyJson.mode, 'guest_only');

    const openapiRes = await fetch(`${baseUrl}/api/v1/openapi.json`);
    assert.equal(openapiRes.status, 200);
    const openapiJson = (await openapiRes.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(openapiJson.openapi, '3.1.0');
    assert.ok('/health' in openapiJson.paths && '/ready' in openapiJson.paths);

    // Unknown /api/v1/* must return 404 JSON, NEVER SPA HTML
    const missingV1 = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(missingV1.status, 404);
    assert.match(missingV1.headers.get('content-type') || '', /application\/json/);
    assert.equal(missingV1.headers.get('cache-control'), 'private, no-store');
    const missingJson = (await missingV1.json()) as { error: { code: string; requestId: string } };
    assert.equal(missingJson.error.code, 'NOT_FOUND');
    assert.ok(missingJson.error.requestId);

    // Unknown /api/* outside v1 also returns JSON 404 instead of SPA HTML
    const missingApi = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(missingApi.status, 404);
    assert.match(missingApi.headers.get('content-type') || '', /application\/json/);

    // Existing /api/chapters remains completely preserved
    const chaptersRes = await fetch(`${baseUrl}/api/chapters`);
    assert.equal(chaptersRes.status, 200);
    const chaptersJson = (await chaptersRes.json()) as { chapters: string[] };
    assert.deepEqual(chaptersJson.chapters, ['ch01']);

    // SPA routes still reach SPA fallback
    const spaRes = await fetch(`${baseUrl}/faculty/fac07`);
    assert.equal(spaRes.status, 200);
    assert.match(await spaRes.text(), /SPA FALLBACK/);
  });

  await runtime.shutdown();
});

test('HTTP /api/v1/ready: reports 200 when DB is ready and 503 when DB is unavailable (never fakes ready)', async () => {
  const cfg = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgresql://omran_app:test_only@127.0.0.1:5432/omran_test',
  });

  let dbUp = true;
  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config: cfg,
      checkReadiness: async () =>
        dbUp
          ? { ready: true, mode: 'database', latencyMs: 4, appliedMigrations: 1, expectedMigrations: 1 }
          : {
              ready: false,
              mode: 'database',
              latencyMs: 12,
              expectedMigrations: 1,
              reason: 'Database unavailable or schema not initialized',
            },
    })
  );

  await withTestServer(app, async (baseUrl) => {
    const okRes = await fetch(`${baseUrl}/api/v1/ready`);
    assert.equal(okRes.status, 200);
    const okBody = (await okRes.json()) as { ready: boolean; mode: string; appliedMigrations: number };
    assert.equal(okBody.ready, true);
    assert.equal(okBody.mode, 'database');
    assert.equal(okBody.appliedMigrations, 1);

    dbUp = false;
    const downRes = await fetch(`${baseUrl}/api/v1/ready`);
    assert.equal(downRes.status, 503);
    assert.equal(downRes.headers.get('cache-control'), 'private, no-store');
    const downBody = (await downRes.json()) as { ready: boolean; reason: string };
    assert.equal(downBody.ready, false);
    assert.match(downBody.reason, /unavailable/i);
  });
});
