import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { sha256Buffer } from '../auth/crypto.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService, normalizeEmail } from '../auth/service.ts';
import { InMemoryImportsRepository } from '../imports/memory_repo.ts';
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import { InMemoryProjectsRepository } from '../projects/memory_repo.ts';
import { InMemoryJourneyRepository } from '../journey/memory_repo.ts';
import { InMemoryPrivacyRepository } from './memory_repo.ts';
import { scanExportForSecretLeaks } from './secret_scan.ts';

class CookieJar {
  private cookies = new Map<string, string>();

  capture(setCookieHeaders: string[] | undefined): void {
    if (!setCookieHeaders) return;
    for (const raw of setCookieHeaders) {
      const firstPart = raw.split(';')[0] ?? '';
      const eq = firstPart.indexOf('=');
      if (eq <= 0) continue;
      const name = firstPart.slice(0, eq).trim();
      const val = firstPart.slice(eq + 1).trim();
      if (!val || /Max-Age=0/i.test(raw)) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, val);
      }
    }
  }

  header(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  get(name: string): string | undefined {
    return this.cookies.get(name);
  }
}

async function startServer(opts?: { authEnabled?: boolean }) {
  const authEnabled = opts?.authEnabled ?? true;
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    DATABASE_URL: authEnabled ? 'postgres://test:test@127.0.0.1:5432/omran_test' : undefined,
    SESSION_SECRET: 'phase9-privacy-test-secret-over-thirty-two-characters-long',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });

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
  const projectsRepo = new InMemoryProjectsRepository();
  const journeyRepo = new InMemoryJourneyRepository();
  const privacyRepo = new InMemoryPrivacyRepository({
    authRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
    journeyRepo,
  });
  const mail = new InMemoryMailTransport();
  const authService = new AuthService({ repo: authRepo, mail, config });

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'database' : 'guest_only' }),
      authService: authEnabled ? authService : undefined,
      rateLimiter: authEnabled ? rateLimiter : undefined,
      learningRepo: authEnabled ? learningRepo : undefined,
      libraryRepo: authEnabled ? libraryRepo : undefined,
      importsRepo: authEnabled ? importsRepo : undefined,
      projectsRepo: authEnabled ? projectsRepo : undefined,
      journeyRepo: authEnabled ? journeyRepo : undefined,
      privacyRepo: authEnabled ? privacyRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Failed to bind port');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    authRepo,
    authService,
    privacyRepo,
    learningRepo,
    libraryRepo,
    projectsRepo,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function reqJson(
  baseUrl: string,
  method: string,
  path: string,
  opts?: { jar?: CookieJar; body?: unknown; includeCsrf?: boolean; origin?: string; userAgent?: string }
) {
  const headers: Record<string, string> = {};
  if (opts?.jar) {
    const cookieHeader = opts.jar.header();
    if (cookieHeader) headers.cookie = cookieHeader;
  }
  if (opts?.includeCsrf && opts?.jar) {
    const csrf = opts.jar.get('omran_csrf');
    if (csrf) headers['x-csrf-token'] = csrf;
  }
  if (opts?.origin !== undefined) {
    headers.origin = opts.origin;
  } else if (method !== 'GET' && method !== 'HEAD') {
    headers.origin = 'http://127.0.0.1:3000';
  }
  if (opts?.userAgent) {
    headers['user-agent'] = opts.userAgent;
  }
  let bodyStr: string | undefined;
  if (opts?.body !== undefined) {
    headers['content-type'] = 'application/json';
    bodyStr = JSON.stringify(opts.body);
  }
  const res = await fetch(`${baseUrl}${path}`, { method, headers, body: bodyStr });
  const setCookies =
    typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  if (opts?.jar) opts.jar.capture(setCookies);
  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json
  }
  return { status: res.status, json, text, headers: res.headers };
}

async function signInUser(
  baseUrl: string,
  email: string,
  password: string,
  userAgent = 'Mozilla/5.0 Phase9Test'
): Promise<CookieJar> {
  const jar = new CookieJar();
  const csrf = await reqJson(baseUrl, 'GET', '/api/v1/auth/csrf', { jar });
  assert.equal(csrf.status, 200);
  const login = await reqJson(baseUrl, 'POST', '/api/v1/auth/login', {
    jar,
    includeCsrf: true,
    userAgent,
    body: { email, password },
  });
  assert.equal(login.status, 200);
  return jar;
}

test('Phase 9 secret-leak scanner detects forbidden keys & credential patterns accurately', () => {
  const clean = {
    schemaVersion: 1,
    exportFormat: 'daneshgahe_omran_account_export_v1',
    account: { email: 'student@example.test', emailVerified: true },
    notes: [{ contentId: 'f7_ch08', body: 'یادداشت تحلیل دینامیکی سازه‌ها' }],
  };
  assert.deepEqual(scanExportForSecretLeaks(clean), []);

  const leaky = {
    account: {
      passwordHash: '$argon2id$v=19$m=65536,t=3,p=1$abc$def',
      ipPrefix: '127.0.0.0/24',
    },
    nested: [{ rawCookie: 'omran_sid=secret_session_value_123456' }],
  };
  const findings = scanExportForSecretLeaks(leaky);
  assert.ok(findings.length >= 4, `Expected >=4 leak findings, got ${findings.length}`);
});

test('Phase 9 guest-only mode returns 503 on /me/export and /me/delete', async () => {
  const srv = await startServer({ authEnabled: false });
  try {
    const exp = await reqJson(srv.baseUrl, 'GET', '/api/v1/me/export');
    assert.equal(exp.status, 503);
    const del = await reqJson(srv.baseUrl, 'POST', '/api/v1/me/delete', {
      body: { password: 'irrelevant', confirmationText: 'DELETE' },
    });
    assert.equal(del.status, 503);
  } finally {
    await srv.close();
  }
});

test('Phase 9 full lifecycle: secret-free portable export, safe re-import, single-device revocation & password-confirmed deletion with tombstone', async () => {
  const srv = await startServer({ authEnabled: true });
  try {
    const emailA = 'privacy.a@omran.test';
    const passA = 'Phase9SecretPassA#1';
    const emailB = 'privacy.b@omran.test';
    const passB = 'Phase9SecretPassB#1';

    await srv.authService.register({ email: emailA, password: passA, displayName: 'سارا پژوهشگر' });
    await srv.authService.register({ email: emailB, password: passB, displayName: 'کاوه مهندس' });

    const userA = await srv.authRepo.findUserByEmail(emailA);
    assert.ok(userA);

    // Sign in User A on Device 1 and Device 2
    const jarA1 = await signInUser(srv.baseUrl, emailA, passA, 'Mozilla/5.0 (Windows NT 10.0) Chrome/128.0');
    const jarA2 = await signInUser(srv.baseUrl, emailA, passA, 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/605');
    const jarB = await signInUser(srv.baseUrl, emailB, passB, 'Mozilla/5.0 (Macintosh) Firefox/126.0');

    // Seed rich educational data + Frame 2D project for User A
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'PUT', '/api/v1/learning/progress/f7_ch08', {
          jar: jarA1,
          includeCsrf: true,
          body: { contentKind: 'lesson', facultyId: 'fac07', status: 'completed' },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'PUT', '/api/v1/learning/positions/f7_ch08', {
          jar: jarA1,
          includeCsrf: true,
          body: {
            facultyId: 'fac07',
            sectionKey: '§8.4',
            sectionIndex: 4,
            sectionTotal: 6,
            readerProgressPct: 68,
            mediaPositionSec: 215,
          },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'PUT', '/api/v1/library/bookmarks/f7_ch08', {
          jar: jarA1,
          includeCsrf: true,
          body: { contentKind: 'lesson', label: 'فصل ۸ چوپرا', saved: true },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'PUT', '/api/v1/library/notes/f7_ch08', {
          jar: jarA1,
          includeCsrf: true,
          body: { body: 'یادداشت خصوصی فارسی برای انتقال امن و بررسی عدم نشت اطلاعات.' },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'PUT', '/api/v1/learning/reviews/chopra_ch08/c8_q1', {
          jar: jarA1,
          includeCsrf: true,
          body: { rating: 'good' },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/learning/exams', {
          jar: jarA1,
          includeCsrf: true,
          body: {
            examKind: 'chopra_quiz',
            examId: 'chopra_ch08_checkpoint',
            score: 4,
            total: 5,
            wrongQuestionIds: ['q3'],
          },
        })
      ).status,
      201
    );
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/projects', {
          jar: jarA1,
          includeCsrf: true,
          body: {
            projectKind: 'frame2d',
            title: 'قاب خروجی حریم خصوصی',
            schemaVersion: 1,
            payload: {
              model: {
                id: 'p9_frame',
                titleFa: 'قاب خروجی',
                titleEn: 'Export Frame',
                descFa: 'مدل آزمون فاز ۹',
                descEn: 'Phase 9 test model',
                analysisMode: 'first_order',
                nodes: [
                  { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
                  { id: 'N2', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
                ],
                members: [
                  {
                    id: 'M1',
                    label: 'B1',
                    startId: 'N1',
                    endId: 'N2',
                    kind: 'frame',
                    releaseStart: false,
                    releaseEnd: false,
                    E_GPa: 200,
                    A_cm2: 40,
                    I_cm4: 4000,
                    wGrav_kNm: 10,
                    pGrav_kN: 0,
                    pRatio: 0.5,
                  },
                ],
              },
            },
          },
        })
      ).status,
      201
    );

    // Sync full Journey progress including motivation (streakFreezeTokens), city, mockHistory, planner
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/learning/journey/sync', {
          jar: jarA1,
          includeCsrf: true,
          body: {
            baseServerSeq: 0,
            study: {
              motivation: {
                version: 1,
                messagesEnabled: true,
                streakFreezeTokens: 2,
                restDaysUsed: ['2026-06-14'],
                claimedRewardIds: ['weekly:2026-W25:m1'],
                blueprintPoints: 145,
                unlockedGearIds: ['gear_classic_helmet', 'gear_laser_level'],
                equippedGearIds: ['gear_classic_helmet'],
                leagueOptIn: false,
                leagueAlias: '',
                recentConsecutiveErrors: 0,
              },
              city: {
                version: 1,
                savedBridge: null,
                unlockedLandmarkIds: ['landmark_library'],
                simpleMode: false,
              },
              mockHistory: [
                {
                  id: 'mock_export_1',
                  bookletCode: 'SIM-512B',
                  blueprintId: 'half_55',
                  sourceMix: 'balanced_50_50',
                  focusSubjectId: 'all',
                  completedAt: '2026-06-15T08:00:00.000Z',
                  elapsedSeconds: 2100,
                  total: 55,
                  officialCount: 28,
                  syntheticCount: 27,
                  correct: 36,
                  wrong: 6,
                  blank: 13,
                  overallPercent: 61.82,
                  officialPercent: 60,
                  syntheticPercent: 63.7,
                  subjectPercents: { solids: 70 },
                },
              ],
              mockSeenIds: ['arshad1405_q001'],
            },
            pendingAttempts: [],
          },
        })
      ).status,
      200
    );

    // 1. Inspect retention policy
    const policyRes = await reqJson(srv.baseUrl, 'GET', '/api/v1/me/retention-policy');
    assert.equal(policyRes.status, 200);
    assert.equal((policyRes.json as { policy: { sessionsMaxDays: number } }).policy.sessionsMaxDays, 14);

    // 2. Full portable export + automated zero-secret-leak scan
    const exportRes = await reqJson(srv.baseUrl, 'GET', '/api/v1/me/export?download=1', {
      jar: jarA1,
    });
    assert.equal(exportRes.status, 200);
    assert.match(exportRes.headers.get('cache-control') ?? '', /private, no-store/);
    assert.match(exportRes.headers.get('content-disposition') ?? '', /attachment; filename="daneshgahe-omran-account-export-/);

    const exported = exportRes.json as Record<string, unknown>;
    assert.equal(exported.schemaVersion, 1);
    assert.equal(exported.exportFormat, 'daneshgahe_omran_account_export_v1');

    // Secret-leak scan including checking raw password hash, session token, CSRF token, and server secret
    const leaks = scanExportForSecretLeaks(exported, '$', [
      userA.passwordHash,
      jarA1.get('omran_sid') ?? '',
      jarA1.get('omran_csrf') ?? '',
      'phase9-privacy-test-secret-over-thirty-two-characters-long',
    ]);
    assert.deepEqual(leaks, [], `Export leaked sensitive data: ${JSON.stringify(leaks)}`);
    assert.ok(!exportRes.text.includes('$argon2'));
    assert.ok(!exportRes.text.includes('passwordHash'));
    assert.ok(!exportRes.text.includes('tokenHash'));

    const exportedJourney = exported.journeyState as {
      serverSeq: number;
      progress: {
        study?: {
          motivation?: { blueprintPoints: number; claimedRewardIds: string[] };
          city?: { unlockedLandmarkIds: string[] };
          mockHistory?: Array<{ id: string }>;
        };
      };
    };
    assert.ok(exportedJourney, 'journeyState must be included in account export');
    assert.equal(exportedJourney.serverSeq, 1);
    assert.equal(exportedJourney.progress.study?.motivation?.blueprintPoints, 145);
    assert.deepEqual(exportedJourney.progress.study?.motivation?.claimedRewardIds, ['weekly:2026-W25:m1']);
    assert.deepEqual(exportedJourney.progress.study?.city?.unlockedLandmarkIds, ['landmark_library']);
    assert.equal(exportedJourney.progress.study?.mockHistory?.[0]?.id, 'mock_export_1');

    const counts = exported.counts as Record<string, number>;
    assert.equal(counts.completedLessons, 1);
    assert.equal(counts.studyPositions, 1);
    assert.equal(counts.bookmarks, 1);
    assert.equal(counts.notes, 1);
    assert.equal(counts.flashcardReviews, 1);
    assert.equal(counts.examAttempts, 1);
    assert.equal(counts.savedProjects, 1);

    // 3. Safe re-import of the portable export into clean User B account (and idempotent repeat)
    const previewRes = await reqJson(srv.baseUrl, 'POST', '/api/v1/imports/backup-v1/preview', {
      jar: jarB,
      includeCsrf: true,
      body: { sourceKind: 'json_backup_v1', rawJson: exportRes.text },
    });
    assert.equal(previewRes.status, 200);
    const previewJson = previewRes.json as {
      valid: boolean;
      counts: Record<string, number>;
      diagnostics: unknown[];
    };
    assert.equal(previewJson.valid, true);
    assert.equal(previewJson.diagnostics.length, 0);
    assert.equal(previewJson.counts.completedLessons, 1);
    assert.equal(previewJson.counts.notes, 1);
    assert.equal(previewJson.counts.bookmarks, 1);
    assert.equal(previewJson.counts.examAttempts, 1);
    assert.equal(previewJson.counts.flashcards, 1);

    const commitRes = await reqJson(srv.baseUrl, 'POST', '/api/v1/imports/backup-v1/commit', {
      jar: jarB,
      includeCsrf: true,
      body: { sourceKind: 'json_backup_v1', rawJson: exportRes.text },
    });
    assert.equal(commitRes.status, 200);
    const bLib = await reqJson(srv.baseUrl, 'GET', '/api/v1/library/items', { jar: jarB });
    assert.equal(bLib.status, 200);
    assert.ok(bLib.text.includes('یادداشت خصوصی فارسی برای انتقال امن'));

    // Re-importing same export into User B again produces zero duplicate records
    const repeatCommit = await reqJson(srv.baseUrl, 'POST', '/api/v1/imports/backup-v1/commit', {
      jar: jarB,
      includeCsrf: true,
      body: { sourceKind: 'json_backup_v1', rawJson: exportRes.text },
    });
    assert.equal(repeatCommit.status, 200);
    const repeatImported = (repeatCommit.json as { imported: { notes: number; bookmarks: number; exams: number } }).imported;
    assert.equal(repeatImported.notes, 0);
    assert.equal(repeatImported.bookmarks, 0);
    assert.equal(repeatImported.exams, 0);

    // 4. Active session inspection & single-device revocation
    const sessionsRes = await reqJson(srv.baseUrl, 'GET', '/api/v1/me/sessions', { jar: jarA1 });
    assert.equal(sessionsRes.status, 200);
    const sessions = (sessionsRes.json as { sessions: Array<{ id: string; isCurrent: boolean }> }).sessions;
    assert.equal(sessions.length, 2);
    const otherSession = sessions.find((s) => !s.isCurrent);
    assert.ok(otherSession);

    const revRes = await reqJson(srv.baseUrl, 'DELETE', `/api/v1/me/sessions/${otherSession.id}`, {
      jar: jarA1,
      includeCsrf: true,
    });
    assert.equal(revRes.status, 200);
    // Device 2 is now unauthorized while Device 1 remains valid
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA2 })).status, 401);
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA1 })).status, 200);

    // Sign in Device 2 again so we prove account deletion kills ALL active sessions simultaneously
    const jarA2Fresh = await signInUser(srv.baseUrl, emailA, passA, 'Mozilla/5.0 Device2Fresh');
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA2Fresh })).status, 200);

    // 5. Confirmed deletion security gates
    // Missing CSRF -> 403
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/me/delete', {
          jar: jarA1,
          includeCsrf: false,
          body: { password: passA, confirmationText: 'DELETE' },
        })
      ).status,
      403
    );

    // Invalid confirmation phrase -> 400
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/me/delete', {
          jar: jarA1,
          includeCsrf: true,
          body: { password: passA, confirmationText: 'yes please' },
        })
      ).status,
      400
    );

    // Wrong password -> 401, account & sessions stay untouched
    assert.equal(
      (
        await reqJson(srv.baseUrl, 'POST', '/api/v1/me/delete', {
          jar: jarA1,
          includeCsrf: true,
          body: { password: 'WrongPassword#999', confirmationText: 'حذف حساب' },
        })
      ).status,
      401
    );
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA1 })).status, 200);

    // Correct password + Persian confirmation phrase -> 200 permanent deletion
    const delRes = await reqJson(srv.baseUrl, 'POST', '/api/v1/me/delete', {
      jar: jarA1,
      includeCsrf: true,
      body: { password: passA, confirmationText: 'حذف حساب' },
    });
    assert.equal(delRes.status, 200);
    const delJson = delRes.json as { ok: boolean; deleted: boolean; tombstoneRecorded: boolean };
    assert.equal(delJson.ok, true);
    assert.equal(delJson.deleted, true);
    assert.equal(delJson.tombstoneRecorded, true);

    // Both Device 1 and Device 2 are IMMEDIATELY invalidated
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA1 })).status, 401);
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarA2Fresh })).status, 401);
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me/export', { jar: jarA2Fresh })).status, 401);

    // Deleted credentials can no longer log in
    const retryJar = new CookieJar();
    await reqJson(srv.baseUrl, 'GET', '/api/v1/auth/csrf', { jar: retryJar });
    const retryLogin = await reqJson(srv.baseUrl, 'POST', '/api/v1/auth/login', {
      jar: retryJar,
      includeCsrf: true,
      body: { email: emailA, password: passA },
    });
    assert.equal(retryLogin.status, 401);

    // Tombstone exists by both userIdHash and emailHash (zero plaintext PII in tombstone)
    const tombstoneById = await srv.privacyRepo.findTombstoneByUserIdHash(sha256Buffer(userA.id));
    const tombstoneByEmail = await srv.privacyRepo.findTombstoneByEmailHash(
      sha256Buffer(normalizeEmail(emailA))
    );
    assert.ok(tombstoneById);
    assert.ok(tombstoneByEmail);
    assert.equal(tombstoneById.userIdHashHex, tombstoneByEmail.userIdHashHex);

    // Owned rows are purged across repositories, while User B remains 100% intact
    assert.equal((await srv.projectsRepo.listProjects(userA.id)).length, 0);
    assert.equal((await srv.libraryRepo.listActiveNotes(userA.id)).length, 0);
    assert.equal((await reqJson(srv.baseUrl, 'GET', '/api/v1/me', { jar: jarB })).status, 200);
  } finally {
    await srv.close();
  }
});
