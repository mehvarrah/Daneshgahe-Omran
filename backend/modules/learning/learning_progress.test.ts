import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { loadBackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import { InMemoryLearningRepository } from './memory_repo.ts';
import {
  computeNextReviewSchedule,
  resolveLearningAnchorForReview,
} from './review_scheduler.ts';

class CookieJar {
  private readonly cookies = new Map<string, string>();
  updateFromResponse(res: Response): void {
    const getSetCookie = (
      res.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie;
    const rawList = getSetCookie ? getSetCookie.call(res.headers) : [];
    for (const raw of rawList) {
      const [pair] = raw.split(';');
      const idx = pair.indexOf('=');
      if (idx <= 0) continue;
      const name = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      if (!val || raw.toLowerCase().includes('max-age=0')) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, val);
      }
    }
  }
  header(): string {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
  get(name: string): string | undefined {
    return this.cookies.get(name);
  }
}

async function startPhase7Server(opts: {
  authEnabled?: boolean;
  learningRepo?: InMemoryLearningRepository;
} = {}) {
  const authEnabled = opts.authEnabled ?? true;
  const config = loadBackendConfig({
    NODE_ENV: 'test',
    APP_URL: 'http://127.0.0.1:3000',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    DATABASE_URL: authEnabled
      ? 'postgresql://omran_app:test_only@127.0.0.1:5432/omran_test'
      : undefined,
  });
  const authRepo = new InMemoryAuthRepository();
  const mail = new InMemoryMailTransport();
  const rateLimiter = new InMemoryRateLimiter();
  const authService = authEnabled ? new AuthService({ repo: authRepo, mail, config }) : undefined;
  const learningRepo = opts.learningRepo ?? new InMemoryLearningRepository();

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({
        ready: true,
        mode: authEnabled ? 'database' : 'guest_only',
      }),
      authService,
      rateLimiter: authEnabled ? rateLimiter : undefined,
      learningRepo: authEnabled ? learningRepo : undefined,
    })
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    learningRepo,
    authRepo,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

async function reqJson(
  baseUrl: string,
  jar: CookieJar,
  method: string,
  path: string,
  opts: { body?: unknown; skipCsrf?: boolean } = {}
) {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    Origin: 'http://127.0.0.1:3000',
  };
  const cookieHeader = jar.header();
  if (cookieHeader) headers.Cookie = cookieHeader;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (!opts.skipCsrf && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = jar.get('omran_csrf');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  jar.updateFromResponse(res);
  const data = await res.json();
  return { res, data };
}

async function registerAndLogin(
  baseUrl: string,
  email: string,
  password: string,
  displayName: string
): Promise<{ jar: CookieJar; userId: string }> {
  const jar = new CookieJar();
  await reqJson(baseUrl, jar, 'GET', '/api/v1/auth/csrf');
  const reg = await reqJson(baseUrl, jar, 'POST', '/api/v1/auth/register', {
    body: { email, password, displayName },
  });
  assert.equal(reg.res.status, 202);
  const login = await reqJson(baseUrl, jar, 'POST', '/api/v1/auth/login', {
    body: { email, password },
  });
  assert.equal(login.res.status, 200);
  return { jar, userId: login.data.user.id as string };
}

test('Phase 7 SM-2 scheduler bounds easeFactor >= 1.3 and schedules intervals deterministically', () => {
  const now = new Date('2026-06-01T10:00:00.000Z');
  const good1 = computeNextReviewSchedule(null, 'good', now);
  assert.equal(good1.repetitions, 1);
  assert.equal(good1.intervalDays, 1);
  assert.equal(good1.easeFactor, 2.5);

  const good2 = computeNextReviewSchedule(good1, 'good', now);
  assert.equal(good2.repetitions, 2);
  assert.equal(good2.intervalDays, 6);

  const again = computeNextReviewSchedule(
    { easeFactor: 1.35, intervalDays: 6, repetitions: 2, lapses: 1 },
    'again',
    now
  );
  assert.equal(again.easeFactor, 1.3);
  assert.equal(again.repetitions, 0);
  assert.equal(again.lapses, 2);
  assert.equal(again.intervalDays, 0);

  const anchor = resolveLearningAnchorForReview('chopra_ch08_checkpoint');
  assert.deepEqual(anchor, { facultyId: 'fac07', contentId: 'f7_ch08' });
});

test('Phase 7 guest-only mode returns 503 for reviews and exams endpoints', async () => {
  const srv = await startPhase7Server({ authEnabled: false });
  try {
    const jar = new CookieJar();
    const revRes = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/learning/reviews/today');
    assert.equal(revRes.res.status, 503);
    const exRes = await reqJson(srv.baseUrl, jar, 'GET', '/api/v1/learning/exams');
    assert.equal(exRes.res.status, 503);
  } finally {
    await srv.close();
  }
});

test('Phase 7 Today Review, Live vs Imported Exams, Chopra Ch. 8 sync & 2-user isolation', async () => {
  const srv = await startPhase7Server();
  try {
    // Unauthenticated rejected with 401
    const anonJar = new CookieJar();
    const anonRev = await reqJson(srv.baseUrl, anonJar, 'GET', '/api/v1/learning/reviews/today');
    assert.equal(anonRev.res.status, 401);

    const userA = await registerAndLogin(
      srv.baseUrl,
      'p7a@omran.test',
      'OmranPhase7PassA#1',
      'نگار مهندس'
    );
    const userB = await registerAndLogin(
      srv.baseUrl,
      'p7b@omran.test',
      'OmranPhase7PassB#1',
      'سهیل مهندس'
    );

    // CSRF guard enforced on PUT review and POST exam
    const noCsrfExam = await reqJson(srv.baseUrl, userA.jar, 'POST', '/api/v1/learning/exams', {
      body: {
        examKind: 'chopra_quiz',
        examId: 'chopra_ch08_checkpoint',
        score: 2,
        total: 3,
        wrongQuestionIds: ['ch08_q2'],
      },
      skipCsrf: true,
    });
    assert.equal(noCsrfExam.res.status, 403);

    // Seed an overdue flashcard and a local_import exam attempt for User A
    const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    await srv.learningRepo.upsertFlashcardReview(userA.userId, {
      deckId: 'chopra_ch08',
      cardId: 'ch08_c1',
      rating: 'good',
      now: pastDate,
    });
    await srv.learningRepo.createExamAttempt(userA.userId, {
      examKind: 'chopra_quiz',
      examId: 'chopra_ch07_legacy',
      source: 'local_import',
      score: 4,
      total: 5,
      wrongQuestionIds: [],
      attemptedAt: pastDate,
    });

    // Record a LIVE exam attempt with 1 wrong question (ch08_q2)
    const liveExamRes = await reqJson(srv.baseUrl, userA.jar, 'POST', '/api/v1/learning/exams', {
      body: {
        examKind: 'chopra_quiz',
        examId: 'chopra_ch08_checkpoint',
        score: 2,
        total: 3,
        wrongQuestionIds: ['ch08_q2', 'ch08_q2'],
      },
    });
    assert.equal(liveExamRes.res.status, 201);
    assert.equal(liveExamRes.data.attempt.source, 'live_attempt');
    assert.deepEqual(liveExamRes.data.attempt.wrongQuestionIds, ['ch08_q2']);

    // GET /api/v1/learning/exams strictly separates live_attempt vs local_import
    const examsA = await reqJson(srv.baseUrl, userA.jar, 'GET', '/api/v1/learning/exams');
    assert.equal(examsA.res.status, 200);
    assert.equal(examsA.data.counts.liveAttempts, 1);
    assert.equal(examsA.data.counts.localImports, 1);
    assert.equal(examsA.data.transparency.liveVsImportSeparated, true);

    // GET /api/v1/learning/reviews/today returns BOTH due flashcard AND wrong answer with explicit reasons
    const todayA = await reqJson(srv.baseUrl, userA.jar, 'GET', '/api/v1/learning/reviews/today');
    assert.equal(todayA.res.status, 200);
    assert.equal(todayA.data.counts.dueFlashcards, 1);
    assert.equal(todayA.data.counts.wrongAnswers, 1);
    assert.equal(todayA.data.counts.totalDue, 2);
    const wrongItem = todayA.data.items.find(
      (i: { itemKind: string }) => i.itemKind === 'wrong_answer'
    );
    const cardItem = todayA.data.items.find(
      (i: { itemKind: string }) => i.itemKind === 'flashcard'
    );
    assert.equal(wrongItem.reasonCode, 'wrong_exam_answer');
    assert.equal(wrongItem.contentId, 'f7_ch08');
    assert.equal(cardItem.reasonCode, 'due_flashcard');
    assert.equal(cardItem.contentId, 'f7_ch08');

    // Rate due flashcard as 'good' -> moves out of today's due queue (nextReviewAt is days ahead)
    const rateRes = await reqJson(
      srv.baseUrl,
      userA.jar,
      'PUT',
      '/api/v1/learning/reviews/chopra_ch08/ch08_c1',
      { body: { rating: 'good' } }
    );
    assert.equal(rateRes.res.status, 200);
    assert.equal(rateRes.data.review.intervalDays, 6);

    // Retake Chopra Ch. 8 checkpoint cleanly (3/3, 0 wrong) -> clears wrong answer from Today's Review
    const retakeRes = await reqJson(srv.baseUrl, userA.jar, 'POST', '/api/v1/learning/exams', {
      body: {
        examKind: 'chopra_quiz',
        examId: 'chopra_ch08_checkpoint',
        score: 3,
        total: 3,
        wrongQuestionIds: [],
      },
    });
    assert.equal(retakeRes.res.status, 201);

    const todayAfterA = await reqJson(
      srv.baseUrl,
      userA.jar,
      'GET',
      '/api/v1/learning/reviews/today'
    );
    assert.equal(todayAfterA.data.counts.totalDue, 0);

    // Chopra Ch. 8 reading part + podcast timestamp sync preserves both accurately
    const posRes = await reqJson(
      srv.baseUrl,
      userA.jar,
      'PUT',
      '/api/v1/learning/positions/f7_ch08',
      {
        body: {
          facultyId: 'fac07',
          sectionKey: '§8.3.4–8.3.6',
          sectionIndex: 4,
          sectionTotal: 6,
          readerProgressPct: 67,
          mediaPositionSec: 185,
        },
      }
    );
    assert.equal(posRes.res.status, 200);
    assert.equal(posRes.data.position.sectionIndex, 4);
    assert.equal(posRes.data.position.mediaPositionSec, 185);

    // Strict 2-user isolation: User B has 0 reviews and 0 exams
    const todayB = await reqJson(srv.baseUrl, userB.jar, 'GET', '/api/v1/learning/reviews/today');
    assert.equal(todayB.data.counts.totalDue, 0);
    const examsB = await reqJson(srv.baseUrl, userB.jar, 'GET', '/api/v1/learning/exams');
    assert.equal(examsB.data.counts.total, 0);

    // Negative Sanjesh 3:1 exam score (-10 out of 30 -> -33%) persists accurately without clamping to 0
    const negExamRes = await reqJson(srv.baseUrl, userB.jar, 'POST', '/api/v1/learning/exams', {
      body: {
        examKind: 'english_1264',
        examId: 'arshad_1264_y1404',
        score: -10,
        total: 30,
        wrongQuestionIds: ['q1', 'q2'],
      },
    });
    assert.equal(negExamRes.res.status, 201);
    assert.equal(negExamRes.data.attempt.score, -10);
    assert.equal(negExamRes.data.attempt.total, 30);
    assert.equal(negExamRes.data.attempt.percent, -33);

    // Out-of-bounds negative score (score < -total) is rejected with 400
    const badNegRes = await reqJson(srv.baseUrl, userB.jar, 'POST', '/api/v1/learning/exams', {
      body: {
        examKind: 'english_1264',
        examId: 'arshad_1264_y1404',
        score: -31,
        total: 30,
        wrongQuestionIds: [],
      },
    });
    assert.equal(badNegRes.res.status, 400);
  } finally {
    await srv.close();
  }
});

