import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import { loadBackendConfig, type BackendConfig } from '../../config/env.ts';
import { createApiV1Router } from '../../http/router.ts';
import { InMemoryMailTransport } from '../../infra/mail/transport.ts';
import { InMemoryAdminRepository } from '../admin/memory_repo.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../auth/memory_repo.ts';
import { AuthService } from '../auth/service.ts';
import { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import { NotificationEventBus } from './event_bus.ts';
import { InMemoryNotificationsRepository } from './memory_repo.ts';
import { NotificationsService } from './service.ts';

function buildConfig(authEnabled = true): BackendConfig {
  return loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: authEnabled ? 'true' : 'false',
    STORAGE_MODE: 'local_file',
    LOCAL_DATA_DIR: '.omran-test-notif',
    APP_URL: 'http://127.0.0.1',
    REQUIRE_EMAIL_VERIFICATION: 'false',
  });
}

async function startServer(authEnabled = true) {
  const config = buildConfig(authEnabled);
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const learningRepo = new InMemoryLearningRepository();
  const adminRepo = new InMemoryAdminRepository({ authRepo, learningRepo });
  const notificationsRepo = new InMemoryNotificationsRepository({ authRepo });
  const bus = new NotificationEventBus();
  const notificationsService = new NotificationsService({ repo: notificationsRepo, bus });
  const mail = new InMemoryMailTransport();
  const authService = new AuthService({ repo: authRepo, mail, config });

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: authEnabled ? 'local_file' : 'guest_only' }),
      authService: authEnabled ? authService : undefined,
      rateLimiter: authEnabled ? rateLimiter : undefined,
      learningRepo: authEnabled ? learningRepo : undefined,
      adminRepo: authEnabled ? adminRepo : undefined,
      notificationsService: authEnabled ? notificationsService : undefined,
    })
  );

  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;
  return { server, baseUrl, notificationsService, bus };
}

class CookieJar {
  private readonly cookies = new Map<string, string>();

  absorb(res: Response) {
    const setCookies =
      typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const pair = raw.split(';')[0];
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (v === '') this.cookies.delete(k);
        else this.cookies.set(k, v);
      }
    }
  }

  header(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function reqJson(
  baseUrl: string,
  jar: CookieJar,
  method: string,
  urlPath: string,
  body?: unknown,
  csrfToken?: string
) {
  const headers: Record<string, string> = {
    Origin: 'http://127.0.0.1',
  };
  const cookie = jar.header();
  if (cookie) headers.Cookie = cookie;
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  jar.absorb(res);
  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  return { status: res.status, json };
}

async function getCsrf(baseUrl: string, jar: CookieJar): Promise<string> {
  const r = await reqJson(baseUrl, jar, 'GET', '/api/v1/auth/csrf');
  return String(r.json?.csrfToken ?? '');
}

test('Notifications: guest-only mode gates /api/v1/notifications with 503', async () => {
  const { server, baseUrl } = await startServer(false);
  try {
    const jar = new CookieJar();
    const res = await reqJson(baseUrl, jar, 'GET', '/api/v1/notifications');
    assert.equal(res.status, 503);
  } finally {
    server.close();
  }
});

test('Notifications: automatic triggers, IDOR isolation, admin broadcast, route safety & live SSE stream', async () => {
  const { server, baseUrl } = await startServer(true);
  try {
    const adminJar = new CookieJar();
    const studentJar = new CookieJar();

    // Unauthenticated gets 401
    const unauth = await reqJson(baseUrl, adminJar, 'GET', '/api/v1/notifications');
    assert.equal(unauth.status, 401);

    // Register & login Admin candidate
    const csrfA1 = await getCsrf(baseUrl, adminJar);
    await reqJson(
      baseUrl,
      adminJar,
      'POST',
      '/api/v1/auth/register',
      { email: 'dean@omran.ir', password: 'DeanPassword#123', displayName: 'دکتر شریفی' },
      csrfA1
    );
    await reqJson(
      baseUrl,
      adminJar,
      'POST',
      '/api/v1/auth/login',
      { email: 'dean@omran.ir', password: 'DeanPassword#123' },
      csrfA1
    );
    const csrfA2 = await getCsrf(baseUrl, adminJar);

    // Claim initial admin bootstrap
    const boot = await reqJson(
      baseUrl,
      adminJar,
      'POST',
      '/api/v1/admin/bootstrap',
      { password: 'DeanPassword#123' },
      csrfA2
    );
    assert.equal(boot.status, 200);

    // Register & login Student
    const csrfS1 = await getCsrf(baseUrl, studentJar);
    await reqJson(
      baseUrl,
      studentJar,
      'POST',
      '/api/v1/auth/register',
      { email: 'ali@omran.ir', password: 'StudentPass#1234', displayName: 'علی کریمی' },
      csrfS1
    );
    await reqJson(
      baseUrl,
      studentJar,
      'POST',
      '/api/v1/auth/login',
      { email: 'ali@omran.ir', password: 'StudentPass#1234' },
      csrfS1
    );
    const csrfS2 = await getCsrf(baseUrl, studentJar);

    // Student automatically received Welcome notification on signup
    const studentInbox1 = await reqJson(baseUrl, studentJar, 'GET', '/api/v1/notifications');
    assert.equal(studentInbox1.status, 200);
    const initialList = studentInbox1.json?.notifications as Array<Record<string, unknown>>;
    assert.equal(initialList.length, 1);
    assert.equal(initialList[0].category, 'system');
    assert.equal(studentInbox1.json?.unreadCount, 1);

    // Completing 1st lesson triggers milestone notification
    const progRes = await reqJson(
      baseUrl,
      studentJar,
      'PUT',
      '/api/v1/learning/progress/fac01-ch01-l01',
      { contentKind: 'lesson', facultyId: 'fac01', status: 'completed' },
      csrfS2
    );
    assert.equal(progRes.status, 200);

    // Recording an exam triggers exam notification
    const examRes = await reqJson(
      baseUrl,
      studentJar,
      'POST',
      '/api/v1/learning/exams',
      { examKind: 'practice', examId: 'statics-quiz-1', score: 18, total: 20 },
      csrfS2
    );
    assert.equal(examRes.status, 201);

    const studentInbox2 = await reqJson(baseUrl, studentJar, 'GET', '/api/v1/notifications');
    assert.equal(studentInbox2.json?.unreadCount, 3);

    // Student cannot call admin broadcast (403)
    const forbiddenBroadcast = await reqJson(
      baseUrl,
      studentJar,
      'POST',
      '/api/v1/admin/notifications/broadcast',
      {
        audience: 'all',
        category: 'announcement',
        priority: 'high',
        titleFa: 'تست غیرمجاز',
        bodyFa: 'نباید ارسال شود',
      },
      csrfS2
    );
    assert.equal(forbiddenBroadcast.status, 403);

    // Admin broadcast rejects unsafe javascript: actionRoute (400)
    const badRoute = await reqJson(
      baseUrl,
      adminJar,
      'POST',
      '/api/v1/admin/notifications/broadcast',
      {
        audience: 'all',
        category: 'announcement',
        priority: 'normal',
        titleFa: 'مسیر نامعتبر',
        bodyFa: 'نباید ذخیره شود',
        actionRoute: 'javascript:alert(1)',
      },
      csrfA2
    );
    assert.equal(badRoute.status, 400);

    // Connect real SSE stream for Student and verify live broadcast receipt!
    const sseController = new AbortController();
    const sseEvents: string[] = [];
    const sseReady = new Promise<void>((resolveReady) => {
      void (async () => {
        const res = await fetch(`${baseUrl}/api/v1/notifications/stream`, {
          headers: { Cookie: studentJar.header() },
          signal: sseController.signal,
        });
        assert.equal(res.status, 200);
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          if (buffer.includes('event: connected')) resolveReady();
          if (buffer.includes('event: notification:created')) {
            sseEvents.push(buffer);
            sseController.abort();
            break;
          }
        }
      })().catch(() => {
        // Expected on AbortController.abort()
      });
    });

    await sseReady;

    // Admin broadcasts announcement to all users
    const broadcastRes = await reqJson(
      baseUrl,
      adminJar,
      'POST',
      '/api/v1/admin/notifications/broadcast',
      {
        audience: 'all',
        category: 'announcement',
        priority: 'urgent',
        titleFa: 'شروع ثبت‌نام آزمون جامع عمران',
        bodyFa: 'آزمون شبیه‌ساز کنکور ارشد کد ۱۲۶۴ با سوالات جدید فعال شد.',
        actionRoute: '#/journey',
        actionLabelFa: 'ورود به مسیر یادگیری',
      },
      csrfA2
    );
    assert.equal(broadcastRes.status, 201);
    assert.equal(broadcastRes.json?.recipientCount, 2);

    // Wait briefly for SSE chunk to arrive
    await new Promise((r) => setTimeout(r, 80));
    sseController.abort();
    assert.ok(
      sseEvents.some((chunk) => chunk.includes('شروع ثبت‌نام آزمون جامع عمران')),
      'Student SSE stream should receive live broadcast immediately'
    );

    // IDOR isolation: Admin cannot patch or delete Student's notification
    const studentInbox3 = await reqJson(baseUrl, studentJar, 'GET', '/api/v1/notifications');
    const studentNotifId = String(
      (studentInbox3.json?.notifications as Array<Record<string, unknown>>)[0].id
    );
    const idorPatch = await reqJson(
      baseUrl,
      adminJar,
      'PATCH',
      `/api/v1/notifications/${studentNotifId}`,
      { read: true },
      csrfA2
    );
    assert.equal(idorPatch.status, 404);
    const idorDelete = await reqJson(
      baseUrl,
      adminJar,
      'DELETE',
      `/api/v1/notifications/${studentNotifId}`,
      undefined,
      csrfA2
    );
    assert.equal(idorDelete.status, 404);

    // Student marks 1 notification read, then marks all read
    const patchMine = await reqJson(
      baseUrl,
      studentJar,
      'PATCH',
      `/api/v1/notifications/${studentNotifId}`,
      { read: true },
      csrfS2
    );
    assert.equal(patchMine.status, 200);
    assert.equal(patchMine.json?.unreadCount, 3);

    const markAll = await reqJson(
      baseUrl,
      studentJar,
      'POST',
      '/api/v1/notifications/mark-all-read',
      {},
      csrfS2
    );
    assert.equal(markAll.status, 200);
    assert.equal(markAll.json?.unreadCount, 0);

    // Admin checks broadcast history & sees readCount >= 1
    const batches = await reqJson(baseUrl, adminJar, 'GET', '/api/v1/admin/notifications/broadcasts');
    assert.equal(batches.status, 200);
    const list = batches.json?.broadcasts as Array<Record<string, unknown>>;
    assert.equal(list.length, 1);
    assert.equal(list[0].recipientCount, 2);
    assert.equal(list[0].readCount, 1);
  } finally {
    server.close();
  }
});
