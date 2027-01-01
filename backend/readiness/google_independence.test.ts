import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import express from 'express';
import {
  decryptBackupBuffer,
  encryptBackupBuffer,
} from '../backup/crypto.ts';
import {
  decryptAndParseTombstoneLedger,
  findResurrectedUserIds,
  normalizeEmailForTombstone,
  serializeAndEncryptTombstoneLedger,
  sha256HexUtf8,
} from '../backup/tombstone_guard.ts';
import { loadBackendConfig } from '../config/env.ts';
import { createApiV1Router } from '../http/router.ts';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import { AuthService } from '../modules/auth/service.ts';
import { InMemoryImportsRepository } from '../modules/imports/memory_repo.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import { InMemoryPrivacyRepository } from '../modules/privacy/memory_repo.ts';
import { InMemoryProjectsRepository } from '../modules/projects/memory_repo.ts';
import { InMemorySyncRepository } from '../modules/sync/memory_repo.ts';
import { requireAuth, type AuthRequest } from '../../src/middleware/auth.ts';
import {
  ALLOWED_CLOUD_STATE_KEYS,
  isAllowedCloudStateKey,
} from '../../src/platform/storage/cloud_state_keys.ts';

/**
 * Approved Firebase Auth packages powering `/api/cloud/*` (Google Sign-In + Cloud SQL sync)
 * on `daneshgaheomran.ai.studio`. Unapproved Google tracking/analytics/cloud SDKs remain
 * blocked, and the self-hosted `/api/v1` modules under `backend/` must stay 100% decoupled
 * from Firebase so VPS/Docker and restricted-network deployments work without Google access.
 */
const ALLOWED_FIREBASE_PACKAGES = new Set(['firebase', 'firebase-admin']);

const FORBIDDEN_INDEX_HTML_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Google Fonts CDN', regex: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
  { label: 'Firebase External CDN Script', regex: /firebaseapp\.com|firebaseio\.com|gstatic\.com\/firebasejs/i },
  { label: 'Google Analytics / Tag Manager', regex: /googletagmanager\.com|google-analytics\.com/i },
  { label: 'Google OAuth Inline Calls', regex: /accounts\.google\.com\/o\/oauth2|oauth2\.googleapis\.com/i },
];

const FORBIDDEN_BACKEND_V1_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  ...FORBIDDEN_INDEX_HTML_PATTERNS,
  {
    label: 'Firebase / Google Cloud SDK imports inside self-hosted backend/',
    regex: /@google-cloud\/|firebase-admin|firebase\/app|firebase\/auth/i,
  },
];

async function collectTsFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files.push(...(await collectTsFiles(full)));
    } else if (e.name.endsWith('.ts') && !e.name.endsWith('.test.ts')) {
      files.push(full);
    }
  }
  return files;
}

test('Firebase + Cloud SQL Architecture Guard: approved Firebase Auth packages only, tracker-free config/index.html, and decoupled /api/v1 backend/', async () => {
  const pkgRaw = await fs.readFile(path.resolve('package.json'), 'utf8');
  const pkg = JSON.parse(pkgRaw) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const runtimeDeps = Object.keys(pkg.dependencies ?? {});
  for (const requiredPkg of ALLOWED_FIREBASE_PACKAGES) {
    assert.equal(
      runtimeDeps.includes(requiredPkg),
      true,
      `Expected approved Firebase Auth dependency "${requiredPkg}" in package.json dependencies`
    );
  }

  const allDeps = [
    ...runtimeDeps,
    ...Object.keys(pkg.devDependencies ?? {}),
  ];
  for (const dep of allDeps) {
    if (/^(firebase|@firebase\/|@google-cloud\/|googleapis|google-auth-library|react-ga|@analytics\/google)/i.test(dep)) {
      assert.equal(
        ALLOWED_FIREBASE_PACKAGES.has(dep),
        true,
        `Unapproved Google/Firebase/analytics dependency found in package.json: ${dep}`
      );
    }
  }

  const firebaseCfgRaw = await fs.readFile(path.resolve('firebase-applet-config.json'), 'utf8');
  const firebaseCfg = JSON.parse(firebaseCfgRaw) as {
    projectId?: string;
    appId?: string;
    apiKey?: string;
    authDomain?: string;
    measurementId?: string;
  };
  assert.ok(firebaseCfg.projectId && firebaseCfg.projectId.length > 0, 'firebase-applet-config.json must define projectId');
  assert.ok(firebaseCfg.appId && firebaseCfg.appId.length > 0, 'firebase-applet-config.json must define appId');
  assert.ok(firebaseCfg.apiKey && firebaseCfg.apiKey.length > 0, 'firebase-applet-config.json must define apiKey');
  assert.match(firebaseCfg.authDomain ?? '', /\.firebaseapp\.com$/i, 'firebase-applet-config.json must define valid authDomain');
  assert.equal(
    firebaseCfg.measurementId ?? '',
    '',
    'firebase-applet-config.json measurementId must remain empty (Google Analytics disabled)'
  );

  const indexHtml = await fs.readFile(path.resolve('index.html'), 'utf8');
  for (const rule of FORBIDDEN_INDEX_HTML_PATTERNS) {
    assert.equal(
      rule.regex.test(indexHtml),
      false,
      `Forbidden external Google reference (${rule.label}) found in index.html`
    );
  }

  // Self-hosted /api/v1 modules under backend/ must remain 100% decoupled from Firebase SDKs
  const backendFiles = await collectTsFiles(path.resolve('backend'));
  for (const file of backendFiles) {
    const content = await fs.readFile(file, 'utf8');
    for (const rule of FORBIDDEN_BACKEND_V1_PATTERNS) {
      assert.equal(
        rule.regex.test(content),
        false,
        `Forbidden Google/Firebase reference (${rule.label}) found in ${path.relative(process.cwd(), file)}`
      );
    }
  }
});

test('Cloud Auth Middleware & State Registry Guard: /api/cloud requireAuth rejects missing/empty Bearer tokens with 401 and state key allowlist is intact', async () => {
  assert.ok(ALLOWED_CLOUD_STATE_KEYS.length >= 60);
  assert.equal(isAllowedCloudStateKey('journey'), true);
  assert.equal(isAllowedCloudStateKey('completed_lessons'), true);
  assert.equal(isAllowedCloudStateKey('university_extra_state'), true);
  assert.equal(isAllowedCloudStateKey('__proto__'), false);
  assert.equal(isAllowedCloudStateKey('omran_csrf'), false);

  const app = express();
  app.get('/api/cloud/probe', requireAuth, (req: AuthRequest, res) => {
    res.json({ uid: req.user?.uid ?? null });
  });
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    const noHeader = await fetch(`${baseUrl}/api/cloud/probe`);
    assert.equal(noHeader.status, 401);

    const basicHeader = await fetch(`${baseUrl}/api/cloud/probe`, {
      headers: { Authorization: 'Basic dXNlcjpwYXNz' },
    });
    assert.equal(basicHeader.status, 401);

    const emptyBearer = await fetch(`${baseUrl}/api/cloud/probe`, {
      headers: { Authorization: 'Bearer    ' },
    });
    assert.equal(emptyBearer.status, 401);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Phase 11 Full Offline-from-Google Backend Lifecycle: signup, login, study, sync, export, encrypted backup, delete & anti-resurrection work with all Google domains blocked', async () => {
  // Wrap global fetch to fail immediately if ANY code tries to reach a Google domain
  const realFetch = globalThis.fetch;
  let blockedGoogleCalls = 0;
  const googleDomainRe = /(^|\.)(google\.com|googleapis\.com|gstatic\.com|googletagmanager\.com|google-analytics\.com|firebaseapp\.com|firebaseio\.com)$/i;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const hostname = new URL(urlStr).hostname;
    if (googleDomainRe.test(hostname)) {
      blockedGoogleCalls += 1;
      throw new Error(`Blocked Google domain call in offline-from-Google test: ${hostname}`);
    }
    return realFetch(input, init);
  }) as typeof fetch;

  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (uid) => ({
      bookmarksCount: Array.from(libraryRepo.bookmarks.values()).filter(
        (b) => b.userId === uid && !b.isDeleted
      ).length,
      notesCount: Array.from(libraryRepo.notes.values()).filter(
        (n) => n.userId === uid && !n.isDeleted && n.conflictParentId === null
      ).length,
    }),
  });
  const importsRepo = new InMemoryImportsRepository({ learningRepo, libraryRepo });
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
  const projectsRepo = new InMemoryProjectsRepository();
  const privacyRepo = new InMemoryPrivacyRepository({
    authRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
  });
  const mail = new InMemoryMailTransport();

  const app = express();
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgres://test:test@127.0.0.1:5432/omran_test',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: baseUrl,
  });
  const authService = new AuthService({ repo: authRepo, mail, config });
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: 'database' }),
      authService,
      rateLimiter,
      learningRepo,
      libraryRepo,
      importsRepo,
      syncRepo,
      projectsRepo,
      privacyRepo,
    })
  );

  try {
    const email = 'independent@omran.test';
    const password = 'IndependentUser#2026';

    // Bootstrap CSRF token & cookie jar
    const jar = new Map<string, string>();
    const ingest = (res: Response) => {
      for (const raw of res.headers.getSetCookie?.() ?? []) {
        const pair = raw.split(';')[0] ?? '';
        const eq = pair.indexOf('=');
        if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
    };
    const authHeaders = () => ({
      Origin: baseUrl,
      'Content-Type': 'application/json',
      Cookie: Array.from(jar.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; '),
      'X-CSRF-Token': jar.get('omran_csrf') ?? '',
    });

    const initRes = await fetch(`${baseUrl}/api/v1/auth/csrf`);
    ingest(initRes);

    // 1. Register + Login
    const signupRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email, password, displayName: 'مهندس مستقل' }),
    });
    ingest(signupRes);
    assert.equal(signupRes.status, 202);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email, password }),
    });
    ingest(loginRes);
    assert.equal(loginRes.status, 200);

    // 2. Study + Offline Sync Push
    const syncRes = await fetch(`${baseUrl}/api/v1/sync/push`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType: 'lesson_progress',
            opKind: 'set_state',
            clientUpdatedAt: new Date().toISOString(),
            payload: { contentKind: 'lesson', contentId: 'f7_ch08', facultyId: 'fac07', status: 'completed' },
          },
          {
            opId: crypto.randomUUID(),
            entityType: 'lesson_note',
            opKind: 'upsert',
            clientUpdatedAt: new Date().toISOString(),
            payload: { contentId: 'f7_ch08', body: 'یادداشت کاملاً مستقل بدون گوگل' },
          },
        ],
      }),
    });
    assert.equal(syncRes.status, 200);

    // 3. Export + Encrypted Backup Snapshot (B0)
    const exportRes = await fetch(`${baseUrl}/api/v1/me/export`, {
      headers: { Cookie: authHeaders().Cookie },
    });
    assert.equal(exportRes.status, 200);
    const exportDoc = (await exportRes.json()) as { account: { email: string }; counts: { notes: number } };
    assert.equal(exportDoc.counts.notes, 1);

    const backupKey = crypto.randomBytes(32).toString('hex');
    const userBeforeDelete = await authRepo.findUserByEmail(email);
    assert.ok(userBeforeDelete);
    const b0 = encryptBackupBuffer(Buffer.from(JSON.stringify(exportDoc), 'utf8'), backupKey);

    // 4. Delete account & verify encrypted restore + tombstone anti-resurrection
    const deleteRes = await fetch(`${baseUrl}/api/v1/me/delete`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ password, confirmationText: 'حذف حساب' }),
    });
    assert.equal(deleteRes.status, 200);

    const ledgerPack = serializeAndEncryptTombstoneLedger(
      [
        {
          userIdHashHex: sha256HexUtf8(userBeforeDelete.id),
          emailHashHex: sha256HexUtf8(normalizeEmailForTombstone(email)),
          deletedAt: new Date().toISOString(),
        },
      ],
      backupKey
    );
    const decB0 = decryptBackupBuffer(b0.archive, backupKey, {
      ciphertextSha256: b0.ciphertextSha256,
      plaintextSha256: b0.plaintextSha256,
    });
    assert.ok(decB0.plaintext.toString('utf8').includes('یادداشت کاملاً مستقل بدون گوگل'));

    const ledger = decryptAndParseTombstoneLedger(ledgerPack.archive, backupKey, ledgerPack.manifest);
    const purged = findResurrectedUserIds(
      [{ id: userBeforeDelete.id, email, createdAt: userBeforeDelete.createdAt.toISOString() }],
      ledger.entries
    );
    assert.deepEqual(purged, [userBeforeDelete.id]);
    assert.equal(blockedGoogleCalls, 0);
  } finally {
    globalThis.fetch = realFetch;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
