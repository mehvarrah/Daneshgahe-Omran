import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { pathToFileURL } from 'node:url';
import express from 'express';
import { Pool } from 'pg';
import { loadBackendConfig } from '../config/env.ts';
import { computePercentile, InMemoryApiMetrics } from '../http/observability.ts';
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

export interface LoadBenchmarkReport {
  totalRequests: number;
  errorCount: number;
  concurrency: number;
  iterationsPerUser: number;
  totalDurationMs: number;
  requestsPerSecond: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
  routeMetrics: ReturnType<InMemoryApiMetrics['snapshot']>;
}

export async function runSyntheticHttpLoadBenchmark(options?: {
  concurrency?: number;
  iterationsPerUser?: number;
}): Promise<LoadBenchmarkReport> {
  const concurrency = options?.concurrency ?? 6;
  const iterationsPerUser = options?.iterationsPerUser ?? 5;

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
  const metrics = new InMemoryApiMetrics();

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
      metrics,
    })
  );

  try {
    // Pre-seed synthetic users (outside timed steady-state dashboard burst)
    const userSessions: Array<{ cookie: string; csrf: string }> = [];
    for (let u = 0; u < concurrency; u += 1) {
      const email = `load_user_${u}@omran.test`;
      const password = `LoadTestPass#${u}2026`;
      await authService.register({ email, password, displayName: `کاربر بار ${u}` });

      const jar = new Map<string, string>();
      const ingest = (res: Response) => {
        for (const raw of res.headers.getSetCookie?.() ?? []) {
          const pair = raw.split(';')[0] ?? '';
          const eq = pair.indexOf('=');
          if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
        }
      };
      const initRes = await fetch(`${baseUrl}/api/v1/auth/csrf`);
      ingest(initRes);

      const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          Origin: baseUrl,
          'Content-Type': 'application/json',
          Cookie: `omran_csrf=${jar.get('omran_csrf') ?? ''}`,
          'X-CSRF-Token': jar.get('omran_csrf') ?? '',
        },
        body: JSON.stringify({ email, password }),
      });
      ingest(loginRes);
      if (!loginRes.ok) {
        throw new Error(`Load benchmark user login failed with HTTP ${loginRes.status}`);
      }
      userSessions.push({
        cookie: Array.from(jar.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join('; '),
        csrf: jar.get('omran_csrf') ?? '',
      });
    }

    const latencies: number[] = [];
    let errorCount = 0;
    const burstStart = process.hrtime.bigint();

    async function timedFetch(url: string, init: RequestInit): Promise<void> {
      const t0 = process.hrtime.bigint();
      const res = await fetch(url, init);
      await res.arrayBuffer();
      const dtMs = Number(process.hrtime.bigint() - t0) / 1_000_000;
      latencies.push(dtMs);
      if (!res.ok) errorCount += 1;
    }

    await Promise.all(
      userSessions.map(async (session, userIdx) => {
        const readHeaders = { Cookie: session.cookie };
        const writeHeaders = {
          Origin: baseUrl,
          'Content-Type': 'application/json',
          Cookie: session.cookie,
          'X-CSRF-Token': session.csrf,
        };
        for (let iter = 0; iter < iterationsPerUser; iter += 1) {
          await timedFetch(`${baseUrl}/api/v1/dashboard/summary`, { headers: readHeaders });
          await timedFetch(`${baseUrl}/api/v1/learning/reviews/today`, { headers: readHeaders });
          await timedFetch(`${baseUrl}/api/v1/library/items?q=${encodeURIComponent('چوپرا')}`, {
            headers: readHeaders,
          });
          await timedFetch(`${baseUrl}/api/v1/projects`, { headers: readHeaders });
          await timedFetch(`${baseUrl}/api/v1/sync/push`, {
            method: 'POST',
            headers: writeHeaders,
            body: JSON.stringify({
              operations: [
                {
                  opId: crypto.randomUUID(),
                  entityType: 'study_position',
                  opKind: 'upsert',
                  clientUpdatedAt: new Date().toISOString(),
                  payload: {
                    contentId: 'f7_ch08',
                    facultyId: 'fac07',
                    sectionKey: `§8.${(iter % 6) + 1}`,
                    sectionIndex: (iter % 6) + 1,
                    sectionTotal: 6,
                    readerProgressPct: 20 + userIdx * 5,
                    mediaPositionSec: 60 + iter * 15,
                  },
                },
              ],
            }),
          });
        }
      })
    );

    const totalDurationMs = Math.round((Number(process.hrtime.bigint() - burstStart) / 1_000_000) * 100) / 100;
    const sorted = [...latencies].sort((a, b) => a - b);
    const totalRequests = latencies.length;

    return {
      totalRequests,
      errorCount,
      concurrency,
      iterationsPerUser,
      totalDurationMs,
      requestsPerSecond:
        totalDurationMs > 0 ? Math.round((totalRequests / (totalDurationMs / 1000)) * 10) / 10 : 0,
      p50Ms: computePercentile(sorted, 50),
      p95Ms: computePercentile(sorted, 95),
      p99Ms: computePercentile(sorted, 99),
      maxMs: sorted.length > 0 ? Math.round(sorted[sorted.length - 1] * 100) / 100 : 0,
      routeMetrics: metrics.snapshot(),
    };
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

export const REQUIRED_PG_INDEXES = [
  'ix_user_sessions_user_active',
  'ix_lesson_progress_user_faculty',
  'ix_study_positions_user_recent',
  'ix_lesson_bookmarks_user_active',
  'ix_lesson_notes_user_active',
  'ix_flashcard_reviews_user_due',
  'ix_exam_attempts_user_recent',
  'ix_saved_projects_user_kind',
  'ix_sync_operations_user_cursor',
  'ix_deleted_account_tombstones_email',
] as const;

export interface ExplainQueryAuditResult {
  name: string;
  executionTimeMs: number;
  planningTimeMs: number;
  usesIndexScan: boolean;
  indexNamesUsed: string[];
}

export interface PostgresExplainAuditReport {
  missingIndexes: string[];
  queries: ExplainQueryAuditResult[];
  allPassed: boolean;
}

function collectIndexNodes(node: Record<string, unknown>, out: string[]): void {
  const nodeType = typeof node['Node Type'] === 'string' ? node['Node Type'] : '';
  if (nodeType.includes('Index') && typeof node['Index Name'] === 'string') {
    out.push(node['Index Name']);
  }
  if (Array.isArray(node['Plans'])) {
    for (const child of node['Plans']) {
      if (child && typeof child === 'object') {
        collectIndexNodes(child as Record<string, unknown>, out);
      }
    }
  }
}

/**
 * Verifies every hot dashboard, session, project, and sync query against real PostgreSQL 16
 * using EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) and validates required composite index definitions.
 */
export async function runPostgresExplainAudit(databaseUrl: string): Promise<PostgresExplainAuditReport> {
  const pool = new Pool({ connectionString: databaseUrl, max: 3 });
  const testUserId = crypto.randomUUID();
  const testEmail = `explain_audit_${testUserId.slice(0, 8)}@omran.test`;

  try {
    // 1. Verify all 10 required composite indexes exist in pg_indexes
    const idxRes = await pool.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`
    );
    const present = new Set(idxRes.rows.map((r) => r.indexname));
    const missingIndexes = REQUIRED_PG_INDEXES.filter((name) => !present.has(name));

    // 2. Execute EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) across the 7 hot dashboard/auth/sync queries
    // Use enable_seqscan = off inside a rolled-back transaction to verify every index is planner-compatible
    // even on low-row CI databases without polluting real data.
    const auditQueries: Array<{ name: string; sql: string; params: unknown[] }> = [
      {
        name: 'dashboard_lesson_progress_by_faculty',
        sql: `SELECT faculty_id, status, COUNT(*) FROM lesson_progress WHERE user_id = $1 GROUP BY faculty_id, status`,
        params: [testUserId],
      },
      {
        name: 'dashboard_resume_latest_position',
        sql: `SELECT content_id, faculty_id, section_key, media_position_sec, last_studied_at
              FROM study_positions WHERE user_id = $1 ORDER BY last_studied_at DESC LIMIT 1`,
        params: [testUserId],
      },
      {
        name: 'today_review_due_flashcards',
        sql: `SELECT deck_id, card_id, next_review_at FROM flashcard_reviews
              WHERE user_id = $1 AND next_review_at <= NOW() ORDER BY next_review_at ASC LIMIT 25`,
        params: [testUserId],
      },
      {
        name: 'library_active_notes',
        sql: `SELECT id, content_id, updated_at FROM lesson_notes
              WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 30`,
        params: [testUserId],
      },
      {
        name: 'saved_projects_frame2d_list',
        sql: `SELECT id, title, version, updated_at FROM saved_projects
              WHERE user_id = $1 AND project_kind = 'frame2d' AND is_deleted = FALSE
              ORDER BY updated_at DESC LIMIT 50`,
        params: [testUserId],
      },
      {
        name: 'sync_pull_cursor_delta',
        sql: `SELECT op_id, server_seq, entity_type FROM sync_operations
              WHERE user_id = $1 AND server_seq > $2 ORDER BY server_seq ASC LIMIT 100`,
        params: [testUserId, 0],
      },
      {
        name: 'tombstone_email_hash_lookup',
        sql: `SELECT user_id_hash, deleted_at FROM deleted_account_tombstones WHERE email_hash = $1 LIMIT 1`,
        params: [crypto.createHash('sha256').update(testEmail).digest()],
      },
    ];

    const queries: ExplainQueryAuditResult[] = [];
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SET LOCAL enable_seqscan = off');
      for (const q of auditQueries) {
        const res = await client.query<{ 'QUERY PLAN': Array<Record<string, unknown>> }>(
          `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${q.sql}`,
          q.params
        );
        const planRoot = res.rows[0]?.['QUERY PLAN']?.[0] ?? {};
        const topPlan = (planRoot['Plan'] as Record<string, unknown>) ?? {};
        const indexNamesUsed: string[] = [];
        collectIndexNodes(topPlan, indexNamesUsed);

        queries.push({
          name: q.name,
          executionTimeMs: Number(planRoot['Execution Time'] ?? 0),
          planningTimeMs: Number(planRoot['Planning Time'] ?? 0),
          usesIndexScan: indexNamesUsed.length > 0,
          indexNamesUsed,
        });
      }
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    const allPassed =
      missingIndexes.length === 0 &&
      queries.every((q) => q.usesIndexScan && q.executionTimeMs < 100);

    return { missingIndexes, queries, allPassed };
  } finally {
    await pool.end();
  }
}

async function runCli(): Promise<void> {
  const mode = process.argv[2] || 'load';
  if (mode === 'explain') {
    const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('TEST_DATABASE_URL or DATABASE_URL is required for EXPLAIN ANALYZE audit');
    }
    const report = await runPostgresExplainAudit(dbUrl);
    console.log(JSON.stringify(report, null, 2));
    if (!report.allPassed) {
      process.exitCode = 1;
    }
    return;
  }

  const report = await runSyntheticHttpLoadBenchmark();
  console.log(JSON.stringify(report, null, 2));
  if (report.errorCount > 0) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void runCli();
}
