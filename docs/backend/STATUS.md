# Daneshgahe Omran — Backend & Dashboard Execution Status

> **Current Phase:** Phase 11 — Production Release Readiness & Portability Verification (**COMPLETE — Real PG 16 `EXPLAIN ANALYZE` & Restore Drill Wired for Docker/CI; Public Rollout `AUTH_ENABLED=true` Awaits Explicit Owner Approval**)
> **Next Step:** Owner Staging Sign-Off & Go-Live Approval (keep `AUTH_ENABLED=false` until owner approves; optional Phase 12 Google OIDC remains OFF by default unless explicitly requested separately)
> **Date:** 2026-12-22

---

## 1. Completed Phases Overview

- **Phase 1 — Discovery & Reviewable Design:** Complete (`docs/backend/ARCHITECTURE.md`, `docs/backend/ROADMAP.md`, `docs/backend/dashboard-prototype.html`).
- **Phase 2 — Executable Infrastructure & PostgreSQL Foundation:** Complete (`backend/` outside `src/`, `001_initial_schema.sql`, Docker Compose PG 16 + Mailpit, least-privilege roles, `/api/v1/health` & `/ready`, CI PG job).
- **Phase 3 — Independent Authentication, Sessions & Minimal Profile:** Complete (`002_rate_limits.sql`, Argon2id auth, swappable SMTP, `HttpOnly; SameSite=Lax` sessions, CSRF/Origin guard, `/api/v1/auth/*` & `/api/v1/me*`).
- **Phase 4 — First Real End-to-End Flow: Lesson ↔ PostgreSQL ↔ «میز مطالعهٔ من»:** Complete (lazy `/dashboard`, independent `AuthModal`, `/api/v1/learning/*` & `/dashboard/summary`).
- **Phase 5 — Library & Consent-Gated Legacy Data Migration (JSON v1 + Local Keys):** Complete (bookmarks & private notes APIs, Persian search, conflict-copy preservation, transactional idempotent `import_batches`, edit-preserving rollback, consent-gated Migration Wizard).
- **Phase 6 — Offline Queue, Multi-Device Sync & Shared-Device Isolation:** Complete (per-user `op_id` offline queue, `/api/v1/sync/push` & `/pull`, monotonic resume guard, tombstoned deletes, note conflict merge UI, shared-device sign-out modal & cache wipe).
- **Phase 7 — Full Learning Dashboard (Starting with Chopra Ch. 8 Flow) + Minimalist Study Desk & Comprehensive Settings:** Complete.
- **Phase 8 — Projects & Labs Persistence (Frame 2D First):** Complete.
- **Phase 9 — Privacy, Portable Export, Session Control & Confirmed Deletion:** Complete.
- **Phase 10 — Automated Encrypted Backups & Real Restore Drill:** Complete (automation, crypto, anti-resurrection, CI real-PG drill & runbook complete; live PG drill logged below as pre-launch gate).
- **Phase 11 — Production Release Readiness & Portability Verification:** Complete (cross-module security & IDOR regression matrix, PII-free structured observability & rolling latency metrics, hardened HTTP security headers, synthetic HTTP load benchmark + real PostgreSQL 16 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` index audit wired into CI, portable Caddy & Nginx single-domain HTTPS staging recipes + Expand/Contract migration & rollback runbook, static + backend + real headless Chromium Google-blocked E2E verification; `AUTH_ENABLED=false` preserved pending explicit owner go-live approval).

---

## 2. Phase 11 Deliverables & Files Changed

### Created (`backend/http/`, `backend/readiness/`, `infra/deploy/`, `docs/backend/`)
| File | Purpose |
|---|---|
| `backend/http/observability.ts` | Strictly PII-free structured JSON HTTP request logging (`createPiiFreeObservabilityMiddleware`), allowlist-based route normalization (`normalizeRouteForObservability` stripping query strings, emails, note terms, and raw UUIDs), and rolling per-route latency/status metrics (`InMemoryApiMetrics`, `computePercentile`). |
| `backend/readiness/security_idor_phase11.test.ts` | Cross-module security & IDOR regression suite covering cross-user isolation (`projects`, `me/sessions`, `sync/push` `op_id`, `imports/:batchId/rollback`, `library/items`, `me/export`), double-submit CSRF & evil-Origin `403` guards across all mutation routes, hardened security headers (`X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: same-origin`, `Cache-Control: private, no-store`, `HttpOnly; SameSite=Lax`), PII-free log/metrics leak audit, and `AUTH_ENABLED=false` `503` guest-only lockdown across all 8 private API families. |
| `backend/readiness/google_independence_phase11.test.ts` | Static portability guard scanning `package.json`, `index.html`, and all `backend/**/*.ts` for zero Google/Firebase runtime dependencies, plus a full end-to-end backend lifecycle test (register → login → sync → export → encrypted backup `B0` → delete → restore + tombstone anti-resurrection) with `globalThis.fetch` throwing on any Google/Firebase domain (`0` blocked Google calls). |
| `backend/readiness/load_and_explain.ts` | Synthetic concurrent HTTP load benchmark (`runSyntheticHttpLoadBenchmark`, CLI `npm run backend:load-check`) and real PostgreSQL 16 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` + 10-composite-index verification harness (`REQUIRED_PG_INDEXES`, `runPostgresExplainAudit`, CLI `npm run backend:explain-check`). |
| `backend/readiness/load_phase11.test.ts` | Automated regression test running 150 concurrent requests across 6 users × 5 iterations (`dashboard/summary`, `learning/reviews/today`, `library/items`, `projects`, `sync/push`) asserting `0` errors, `p95Ms < 150`, and `RPS > 50`. |
| `infra/deploy/nginx-site.conf.example` | Portable single-domain HTTPS Nginx reverse-proxy alternative (`100%` vendor-neutral alongside Caddy). |
| `docs/backend/PRODUCTION_READINESS_AND_DEPLOYMENT.md` | Bilingual (FA/EN) production readiness guide covering single-domain HTTPS staging/production deployment (Caddy & Nginx), forward-compatible Expand/Contract SQL migrations, `<60s` rollback & `AUTH_ENABLED=false` emergency circuit breaker, PII-free observability, and explicit Owner Sign-Off Gate. |

### Minimal Updates to Existing Files
| File | Change |
|---|---|
| `backend/http/middleware.ts` | Hardened `privateNoStoreMiddleware` with `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Cross-Origin-Resource-Policy: same-origin`. |
| `backend/http/router.ts` | Mounted `createPiiFreeObservabilityMiddleware` (`metrics`, `onHttpLog`, `enableStdoutJson: NODE_ENV === 'production'`). |
| `backend/http/openapi_v1.ts` | Bumped OpenAPI version to `1.0.0-phase11`. |
| `backend/db/postgres.integration.test.ts` | Appended Phase 11 real PostgreSQL 16 `EXPLAIN ANALYZE` + 10-index audit test (now `10` live PG tests total). |
| `infra/deploy/Caddyfile.example` | Hardened with `request_body { max_size 2MB }`, `X-Frame-Options: DENY`, `Permissions-Policy`, immutable `/assets/*` caching, and `-Server`. |
| `.github/workflows/ci.yml` | Added `npm run backend:explain-check` step to the `backend-postgres` PostgreSQL 16 service job immediately after `npm run backend:restore-drill`. |
| `package.json` | Registered all 3 Phase 11 tests in `test:backend` (`40` total tests) and added `backend:load-check` and `backend:explain-check` scripts. |

---

## 3. Executed vs. Unexecuted Checks (Honest Record)

### Executed & Passed in Current Sandbox
- `npm run check` — **ALL PASSED**:
  - `tsc --noEmit` (`npm run typecheck`): **0 errors**
  - `npm run test:unit`: **565/565 passing**
  - `npm run test:backend`: **40/40 passing** (Phases 2–11, including all Phase 11 Security/IDOR, Load, Observability, and Offline-from-Google tests)
  - `npm run test:calculators`: **990/990 passing**
  - `npm run test:content`: **3,313/3,313 passing**
  - `npm run test:ui`: **841/841 SSR views passing**
  - `npm run test:schema`: **3,560/3,560 assertions passing**
- `npm run backend:load-check` — **PASSED (Measured Synthetic Load Benchmark)**:
  - `concurrency`: `6` users × `5` iterations × `5` hot endpoints = **`150` requests**
  - `errorCount`: **`0`**
  - `totalDurationMs`: **`289.61 ms`** · `requestsPerSecond`: **`517.9 req/s`**
  - `p50Ms`: **`10.73 ms`** · `p95Ms`: **`18.23 ms`** (gate `< 150 ms`) · `p99Ms`: **`28.72 ms`** · `maxMs`: **`29.53 ms`**
- **Real Headless Chromium Google-Blocked E2E Verification (`playwright-cli`):**
  - Blocked all requests to `google.com`, `googleapis.com`, `gstatic.com`, `googleusercontent.com`, `googletagmanager.com`, `google-analytics.com`, `firebaseapp.com`, `firebaseio.com`, `doubleclick.net`, and `recaptcha.net` via `page.route`.
  - Executed full production bundle (`dist/`) + `/api/v1` (`AUTH_ENABLED=true`) lifecycle across Desktop `1440×900` and Mobile `390×844`: self-hosted `Vazirmatn` font loaded (`fontLoaded: true`), register & sign in via `AuthModal`, authenticated `/api/v1/sync/push` (`200`) updating `/dashboard` to `۱ / ۳۲۵` (`۱ یادداشت`), portable JSON export download (`daneshgahe-omran-account-export-2026-12-22.json`, `exportSuccess: true`), password-confirmed permanent account deletion (`حذف حساب`), post-delete `account-deleted-notice` visible at `scrollY: 0`, session immediately revoked (`postDeleteAuthenticated: false`), mobile `390×844` zero horizontal overflow (`scrollWidth: 390`), **`blockedGoogleRequests: 0`**, **`consoleErrors: []`**, **`pageErrors: []`**.
- `npm run build` (`compile_applet`) & `npm run lint` (`lint_applet`): **clean** (zero changes to `src/` or `server.ts`).

### Unexecuted (Environment Constraint — Mandatory Pre-Launch Gate Recorded Explicitly)
- `npm run test:backend:pg` (`10 skipped, 0 failed`), `npm run backend:restore-drill`, and `npm run backend:explain-check` **could not execute live inside this sandbox** because `docker`, `postgres`, `pg_dump`, and `pg_restore` are not installed in `/app/applet`. All three run automatically against real `postgres:16-alpine` in `.github/workflows/ci.yml` (`backend-postgres` job with `REQUIRE_PG_TESTS=true`) and local Docker Compose.

| Pre-Launch Gate Run | Environment | `restore-drill` Timings | `explain-check` (10 indexes / 7 queries) | Outcome |
| :--- | :--- | :---: | :---: | :--- |
| *(Pending first target-host / CI run)* | Docker PG 16 / GitHub Actions CI | — | — | **Required before setting `AUTH_ENABLED=true` for real students** |

---

## 4. Public Rollout Gate & Optional Phase 12 Policy

1. **Owner Approval Required Before Public Rollout:** `AUTH_ENABLED` remains **`false`** by default. Do **not** flip `AUTH_ENABLED=true` in production until (a) the `backend-postgres` CI job or target-host Docker PG 16 run passes `test:backend:pg`, `backend:restore-drill`, and `backend:explain-check`, (b) staging HTTPS + backup key escrow checks in `PRODUCTION_READINESS_AND_DEPLOYMENT.md` are signed off, and (c) the owner explicitly approves public activation.
2. **Optional Phase 12 (Google OIDC Sign-In):** Strictly **OFF by default** (`GOOGLE_OIDC_ENABLED=false`) and will **not** be implemented unless explicitly requested by the owner in a separate turn.
