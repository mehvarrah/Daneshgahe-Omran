import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { pathToFileURL } from 'node:url';
import express from 'express';
import { Pool } from 'pg';
import { loadBackendConfig } from '../config/env.ts';
import { createApiV1Router } from '../http/router.ts';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import { InMemoryAuthRepository, InMemoryRateLimiter } from '../modules/auth/memory_repo.ts';
import { AuthService } from '../modules/auth/service.ts';
import { InMemoryLearningRepository } from '../modules/learning/memory_repo.ts';
import { InMemoryLibraryRepository } from '../modules/library/memory_repo.ts';
import { InMemoryProjectsRepository } from '../modules/projects/memory_repo.ts';
import { InMemorySyncRepository } from '../modules/sync/memory_repo.ts';

/** Indexes the hot owner-scoped queries rely on (migrations 001-002). */
export const REQUIRED_PG_INDEXES = [
  'ux_users_email_lower',
  'ix_user_sessions_user_active',
  'ix_lesson_progress_user_faculty_status',
  'ix_study_positions_user_recent',
  'ix_lesson_bookmarks_user_active',
  'ix_lesson_notes_user_recent',
  'ix_flashcard_reviews_user_due',
  'ix_exam_attempts_user_recent',
  'ix_saved_projects_user_kind',
  'ix_sync_operations_user_cursor',
] as const;

export interface ExplainQueryResult {
  readonly name: string;
  readonly usesIndexScan: boolean;
  readonly executionTimeMs: number;
}

export interface ExplainAuditReport {
  readonly missingIndexes: readonly string[];
  readonly queries: readonly ExplainQueryResult[];
  readonly allPassed: boolean;
}

const EXPLAIN_QUERIES: Array<{ name: string; sql: string }> = [
  {
    name: 'lesson_progress_by_user',
    sql: `SELECT id FROM lesson_progress WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 50`,
  },
  {
    name: 'study_positions_recent',
    sql: `SELECT id FROM study_positions WHERE user_id = $1 ORDER BY last_studied_at DESC LIMIT 5`,
  },
  {
    name: 'lesson_notes_recent',
    sql: `SELECT id FROM lesson_notes WHERE user_id = $1 AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 50`,
  },
  {
    name: 'flashcard_reviews_due',
    sql: `SELECT id FROM flashcard_reviews WHERE user_id = $1 AND next_review_at <= NOW() ORDER BY next_review_at ASC LIMIT 50`,
  },
  {
    name: 'exam_attempts_recent',
    sql: `SELECT id FROM exam_attempts WHERE user_id = $1 ORDER BY attempted_at DESC LIMIT 30`,
  },
  {
    name: 'saved_projects_by_kind',
    sql: `SELECT id FROM saved_projects WHERE user_id = $1 AND project_kind = 'frame2d' AND is_deleted = FALSE ORDER BY updated_at DESC LIMIT 50`,
  },
  {
    name: 'sync_operations_cursor',
    sql: `SELECT op_id FROM sync_operations WHERE user_id = $1 AND server_seq > 0 ORDER BY server_seq ASC LIMIT 50`,
  },
];

const DUMMY_USER_ID = '00000000-0000-4000-8000-000000000000';

/**
 * Verifies required indexes exist and that representative owner-scoped
 * queries can use an index scan. enable_seqscan is disabled inside the
 * audit transaction so tiny/empty tables do not mask a missing index;
 * this checks index usability, not production planner choice.
 */
export async function runPostgresExplainAudit(dbUrl: string): Promise<ExplainAuditReport> {
  const pool = new Pool({ connectionString: dbUrl, max: 2 });
  const client = await pool.connect();
  try {
    const idxRes = await client.query<{ indexname: string }>(
      `SELECT indexname FROM pg_indexes WHERE schemaname = 'public'`
    );
    const present = new Set(idxRes.rows.map((r) => r.indexname));
    const missingIndexes = REQUIRED_PG_INDEXES.filter((name) => !present.has(name));

    await client.query('BEGIN');
    await client.query('SET LOCAL enable_seqscan = off');
    const queries: ExplainQueryResult[] = [];
    for (const query of EXPLAIN_QUERIES) {
      const started = Date.now();
      const res = await client.query<{ 'QUERY PLAN': Array<{ Plan: unknown }> }>(
        `EXPLAIN (FORMAT JSON) ${query.sql}`,
        [DUMMY_USER_ID]
      );
      const planText = JSON.stringify(res.rows[0]?.['QUERY PLAN'] ?? []);
      queries.push({
        name: query.name,
        usesIndexScan: /Index (Only )?Scan/.test(planText),
        executionTimeMs: Math.max(0, Date.now() - started),
      });
    }
    await client.query('ROLLBACK');

    return {
      missingIndexes,
      queries,
      allPassed: missingIndexes.length === 0 && queries.every((q) => q.usesIndexScan),
    };
  } finally {
    client.release();
    await pool.end();
  }
}

export interface LoadBenchmarkOptions {
  concurrency?: number;
  iterationsPerUser?: number;
}

export interface LoadRouteMetric {
  route: string;
  requests: number;
  errors: number;
  p95Ms: number;
}

export interface LoadBenchmarkReport {
  totalRequests: number;
  errorCount: number;
  p95Ms: number;
  requestsPerSecond: number;
  durationMs: number;
  routeMetrics: LoadRouteMetric[];
}

function percentile95(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}


function httpGetStatus(
  agent: http.Agent,
  baseUrl: string,
  route: string,
  cookie: string
): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = http.get(
      `${baseUrl}${route}`,
      { agent, headers: { Cookie: cookie } },
      (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode ?? 0));
      }
    );
    req.on('error', reject);
  });
}

const BENCH_ROUTES = [
  '/api/v1/dashboard/summary',
  '/api/v1/learning/reviews/today',
  '/api/v1/library/items?q=%D8%B3%D8%A7%D8%B2%D9%87',
  '/api/v1/projects?kind=frame2d',
  '/api/v1/sync/pull?cursor=0',
] as const;

/**
 * Synthetic in-process HTTP load benchmark against the in-memory
 * repositories: `concurrency` signed-in users each run
 * `iterationsPerUser` rounds over the five hot read routes.
 * Setup (register/login) is excluded from the measured window.
 */
export async function runSyntheticHttpLoadBenchmark(
  options: LoadBenchmarkOptions = {}
): Promise<LoadBenchmarkReport> {
  const concurrency = Math.max(1, Math.min(32, options.concurrency ?? 6));
  const iterationsPerUser = Math.max(1, Math.min(100, options.iterationsPerUser ?? 5));

  const config = loadBackendConfig({
    NODE_ENV: 'test',
    AUTH_ENABLED: 'true',
    DATABASE_URL: 'postgresql://omran_app:unused@127.0.0.1:5432/omran_test',
    REQUIRE_EMAIL_VERIFICATION: 'false',
    APP_URL: 'http://127.0.0.1:3000',
  });
  const authRepo = new InMemoryAuthRepository();
  const rateLimiter = new InMemoryRateLimiter();
  const libraryRepo = new InMemoryLibraryRepository();
  const learningRepo = new InMemoryLearningRepository({
    libraryCountsProvider: (userId) => libraryRepo.getActiveCounts(userId),
  });
  const syncRepo = new InMemorySyncRepository({ learningRepo, libraryRepo });
  const projectsRepo = new InMemoryProjectsRepository();
  const authService = new AuthService({
    repo: authRepo,
    mail: new InMemoryMailTransport(),
    config,
  });

  const app = express();
  app.use(
    '/api/v1',
    createApiV1Router({
      config,
      checkReadiness: async () => ({ ready: true, mode: 'database' }),
      authService,
      rateLimiter,
      learningRepo,
      libraryRepo,
      syncRepo,
      projectsRepo,
    })
  );
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Setup: register + login each synthetic user, keep session cookies.
    const cookieHeaders: string[] = [];
    for (let i = 0; i < concurrency; i += 1) {
      const email = `load-user-${i}@omran.test`;
      const password = 'LoadBenchmarkPass#2026';
      await authService.register({ email, password, displayName: `Load ${i}` });
      const login = await authService.login({
        email,
        password,
        deviceLabel: 'Load benchmark',
        ipPrefix: null,
      });
      cookieHeaders.push(`omran_sid=${encodeURIComponent(login.rawSessionToken)}`);
    }

    const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
    // Warmup round (JIT/connection setup) is not measured.
    await Promise.all(
      cookieHeaders.map(async (cookie) => {
        for (const route of BENCH_ROUTES) {
          await httpGetStatus(agent, baseUrl, route, cookie).catch(() => 0);
        }
      })
    );

    const latencies: number[] = [];
    const perRoute = new Map<string, { latencies: number[]; errors: number }>();
    for (const route of BENCH_ROUTES) perRoute.set(route, { latencies: [], errors: 0 });
    let errorCount = 0;

    const startedAt = Date.now();
    await Promise.all(
      cookieHeaders.map(async (cookie) => {
        for (let iter = 0; iter < iterationsPerUser; iter += 1) {
          for (const route of BENCH_ROUTES) {
            const reqStart = Date.now();
            let ok = false;
            try {
              ok = (await httpGetStatus(agent, baseUrl, route, cookie)) === 200;
            } catch {
              ok = false;
            }
            const elapsed = Date.now() - reqStart;
            latencies.push(elapsed);
            const bucket = perRoute.get(route);
            if (bucket) {
              bucket.latencies.push(elapsed);
              if (!ok) bucket.errors += 1;
            }
            if (!ok) errorCount += 1;
          }
        }
      })
    );
    agent.destroy();
    const durationMs = Math.max(1, Date.now() - startedAt);
    const totalRequests = latencies.length;

    return {
      totalRequests,
      errorCount,
      p95Ms: percentile95(latencies),
      requestsPerSecond: Math.round((totalRequests / durationMs) * 1000),
      durationMs,
      routeMetrics: [...perRoute.entries()].map(([route, bucket]) => ({
        route,
        requests: bucket.latencies.length,
        errors: bucket.errors,
        p95Ms: percentile95(bucket.latencies),
      })),
    };
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

async function runCli(): Promise<void> {
  const mode = process.argv[2] ?? 'load';
  if (mode === 'explain') {
    const dbUrl =
      process.env.TEST_DATABASE_URL ||
      process.env.DATABASE_MIGRATOR_URL ||
      process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error(
        'TEST_DATABASE_URL, DATABASE_MIGRATOR_URL, or DATABASE_URL is required for the EXPLAIN audit'
      );
    }
    const report = await runPostgresExplainAudit(dbUrl);
    console.log(JSON.stringify(report, null, 2));
    if (!report.allPassed) process.exitCode = 1;
    return;
  }
  const report = await runSyntheticHttpLoadBenchmark({});
  console.log(JSON.stringify(report, null, 2));
  if (report.errorCount > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  });
}
