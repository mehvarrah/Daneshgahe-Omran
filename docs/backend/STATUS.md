# Daneshgahe Omran — Backend, Cloud SQL & Dashboard Execution Status

> **Current Architecture:** Dual-Layer Production Runtime — **Firebase Authentication + Google Cloud SQL (PostgreSQL via Drizzle ORM)** at `/api/cloud/*` live on `https://daneshgaheomran.ai.studio`, paired with the **Decoupled Self-Hosted `/api/v1/*` Backend** (`backend/`, supporting PostgreSQL 16 `DATABASE_URL` and zero-config `local_file` persistence)
> **Status:** Live & Audited (`66/66` backend tests across all `19` suites passing · `994/994` unit tests passing · `0` TypeScript errors)
> **Date:** 2027-01-01

---

## 1. Live Production Architecture Reality (`daneshgaheomran.ai.studio`)

`server.ts` mounts two cleanly separated persistence and authentication layers ahead of Vite/static asset serving and the SPA fallback:

### 1.1 Layer A — Firebase Auth + Google Cloud SQL (`/api/cloud/*`)
- **Authentication:** Client-side Google Sign-In via `firebase` (`src/lib/firebase.ts`, `src/components/account/CloudAuthContext.tsx`, `firebase-applet-config.json` project `algebraic-slice-lbcxw`, with `measurementId: ""` so Google Analytics remains disabled). Server-side `Bearer` ID-token verification via `firebase-admin` (`src/lib/firebase-admin.ts`, `src/middleware/auth.ts` `requireAuth`).
- **Database (Google Cloud SQL for PostgreSQL):** Managed via Drizzle ORM + `pg.Pool` (`src/db/index.ts`, `src/db/schema.ts`, `src/db/users.ts`, `src/db/drizzle.config.ts`) using Cloud SQL environment variables `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, and `SQL_DB_NAME` (`SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` for `drizzle-kit`).
  - `users` (`id serial PK`, `uid text unique not null`, `email`, `display_name`, `avatar_url`, `preferred_lang`, `preferred_theme`, `active_faculty_id`, `created_at`, `updated_at`)
  - `user_state` (`id serial PK`, `user_id integer FK -> users.id ON DELETE CASCADE`, `state_key text`, `payload jsonb not null`, `updated_at`, unique index `user_state_user_key_idx` on `(user_id, state_key)`)
- **Endpoints & Full-University Sync:**
  - `GET /api/cloud/me` & `PATCH /api/cloud/me` — Upserts/updates the authenticated learner profile (validating avatars and all 14 faculties `fac01..fac14`).
  - `GET /api/cloud/state`, `PUT /api/cloud/state` (transactional batch upsert up to 100 entries, `6mb` JSON limit), `PUT /api/cloud/state/:stateKey`, and `DELETE /api/cloud/state/:stateKey` — Syncs **67 static university `localStorage` keys + 5 dynamic buckets** (`src/platform/storage/cloud_state_keys.ts`) with debounced auto-save, `visibilitychange`/`pagehide` flush, and non-destructive union merging on first browser sign-in.
- **CSP & Font Sovereignty:** `server.ts`, `netlify.toml`, and `public/_headers` allowlist required Firebase Auth / Google Identity origins (`identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `*.firebaseapp.com`, `accounts.google.com`, `apis.google.com`, `*.googleusercontent.com`) and AI Studio preview `frame-ancestors` (`ai.studio`, `aistudio.google.com`), while keeping self-hosted `Vazirmatn` (`font-src 'self' data:`) and zero Google Fonts or Google Analytics trackers.

### 1.2 Layer B — Decoupled Self-Hosted `/api/v1/*` Backend (`backend/**`)
- **Strict Boundary Isolation:** Zero `firebase` or `firebase-admin` imports exist anywhere under `backend/**` (enforced by `backend/readiness/google_independence.test.ts`). All `/api/v1/*` routes work completely offline from Google domains for self-hosted VPS/Docker deployments and restricted-network environments.
- **Runtime Environment Resolution (`backend/config/server_env.ts`):**
  - `AUTH_ENABLED=false` explicitly locks all private `/api/v1/*` route families (`503 SERVICE_UNAVAILABLE`, guest-only mode) while `/api/v1/health` and `/api/v1/ready` report `200`.
  - When `DATABASE_URL` is configured, mounts PostgreSQL 16 repositories backed by 6 immutable SQL migrations (`001_initial_schema.sql` through `006_notifications.sql`: core 15 tables, multi-instance `rate_limit_buckets`, `user_profiles.avatar_url`, `journey_states`/`journey_attempts`/`journey_guest_migrations`, negative Sanjesh 3:1 `exam_attempts` scores, and `user_notifications`).
  - When neither `DATABASE_URL` nor `AUTH_ENABLED=false` is set (zero-config local dev or Cloud Run containers where Cloud SQL is wired exclusively via `SQL_*` to `/api/cloud/*`), `resolveServerBackendEnv` automatically enables self-contained `STORAGE_MODE=local_file` (`omran_state_v1.json`, mode `0600`).
- **Schema Separation Invariant:** Layer A (`src/db/schema.ts`, `SQL_*`, serial `users.id` + Firebase `uid`) and Layer B (`backend/db/migrations/`, `DATABASE_URL`, UUID `users.id` + Argon2id `password_hash`) define distinct `users` tables and **must never target the same PostgreSQL database/schema**.

---

## 2. Completed Backend Milestones Overview

- **Phases 1–9 — Core Self-Hosted `/api/v1` Stack & Study Desk (`/dashboard`):** Argon2id email/password auth, `HttpOnly` sessions (with `SameSite=None; Secure; Partitioned` support on `*.run.app` preview iframes), double-submit CSRF + Origin checks, per-IP and per-account rate limits, explicit lesson completion vs. resume positions, Journey FSRS sync (`004_journey_progress.sql`) & negative exam scores (`005_allow_negative_exam_score.sql`), Persian-normalized Library search & note conflict copies, consent-gated JSON v1/v2 import batches & edit-preserving rollback, `op_id` offline sync queue, Frame 2D `saved_projects`, secret-scanned portable account export, and password-confirmed deletion with SHA-256 `deleted_account_tombstones`.
- **Phase 10–11 — Encrypted Backups, Anti-Resurrection & Observability:** `OMRANBK1-AES256GCM` `pg_dump`/`pg_restore` pipeline, off-host encrypted Tombstone Ledger enforcement, PII-free structured observability & rolling metrics, cross-module IDOR/CSRF regression suite, synthetic load benchmark, and PostgreSQL 16 `EXPLAIN` 10-index / 7-query audit in `.github/workflows/ci.yml`.
- **Admin, Live Notifications & Server Env Resolution (`65a0918`, `a6874c0`):** Atomic first-admin & `ADMIN_EMAILS` bootstrap, user management & audit log console (`/api/v1/admin/*`), user notifications & SSE stream (`/api/v1/notifications/*`, `006_notifications.sql`), and `resolveServerBackendEnv` Cloud Run / zero-config `local_file` resolution.
- **Firebase Auth + Google Cloud SQL Live Integration (`b6d2e74`, `fc0fe89`):** Added Firebase Google Sign-In (`CloudAuthContext.tsx`) and Drizzle ORM Cloud SQL persistence (`/api/cloud/me`, `/api/cloud/state`) covering all university faculties, studios, podcasts, and Journey progress on `daneshgaheomran.ai.studio`.
- **2027-01-01 Backend & Database Audit Fixes:**
  1. Updated `backend/readiness/google_independence.test.ts` to accurately enforce the live architecture: allowlists `firebase` and `firebase-admin` in `package.json`, verifies `firebase-applet-config.json` keeps `measurementId` empty, preserves zero Google Fonts/Analytics/CDN scripts in `index.html`, enforces zero Firebase/Google imports inside `backend/**`, tests `/api/cloud` `requireAuth` `401` token rejection & `cloud_state_keys` registry, and keeps the full Google-blocked `/api/v1` lifecycle test.
  2. Expanded faculty identifier validation from `fac01..fac13` to all **14 faculties (`fac01..fac14`, including Basic Sciences)** across `server.ts` (`/api/cloud/me`) and `/api/v1` (`profile`, `learning`, `library`, `sync`, `imports`, `persian_normalize`, `review_scheduler`), plus rejected `undefined` bulk state payloads in `PUT /api/cloud/state` with `400` instead of `500`.
  3. Fixed `loadBackendConfig()` in `backend/config/env.ts` dropping `ADMIN_EMAILS` during env normalization (restoring allowlisted admin self-bootstrap) and added `adminEmailsConfigured` to `redactConfigForLog()`.
  4. Fixed `backend/readiness/load_and_explain.ts` to accept `TEST_DATABASE_URL` (matching `.github/workflows/ci.yml`) and restored the 7th owner-scoped `EXPLAIN` query (`lesson_notes_recent` on `ix_lesson_notes_user_recent`), while hardening Tests 6–10 in `backend/db/postgres.integration.test.ts` with `REQUIRE_PG_TESTS` and production-URL safety checks.
  5. Updated `STATIC_SEGMENTS` in `backend/http/observability.ts` for `/api/v1/admin/*`, `/api/v1/notifications/*`, `/api/v1/me/change-password`, `/api/v1/learning/journey/migrate-guest`, and `/api/cloud/*`, and wired `notificationsRepo.purgeUser()` into `InMemoryPrivacyRepository` / `createLocalFileBackendStore` so account deletion purges notifications in `local_file` mode just like PostgreSQL `ON DELETE CASCADE`.
  6. Registered all 3 previously uncovered backend test files (`server_env.test.ts`, `admin.test.ts`, `notifications.test.ts`) in `package.json` `test:backend` (`0` uncovered backend test files).

---

## 3. Executed vs. Environment-Gated Checks (Verified 2027-01-01)

### Executed & Passed Locally
- `npm run lint` (`tsc --noEmit`): **0 errors**
- `node .agents/skills/omran-backend/scripts/test-inventory.mjs`: **`19` explicit `test:backend` files + `1` `test:backend:pg` file, `0` uncovered files**
- `npm run test:backend`: **`66/66` tests passing (`0` failures)** across all 19 backend suites
- `npm run backend:load-check`: **PASSED** (`150` concurrent requests across 6 users × 5 iterations × 5 hot endpoints, **`0` errors**, **`p95Ms = 8 ms`** vs. `< 150 ms` gate, **`1,261 req/s`**)
- `npm run test:unit`: **`994/994` tests passing (`0` failures)** across 28 suites (including architecture boundaries, SEO/zero-Google-Fonts guard, catalog parity, solvers, and UI/WebGL guards)

### Environment-Gated Live Database Checks
- **PostgreSQL 16 `/api/v1` Integration, Restore Drill & `EXPLAIN` Audit (`npm run test:backend:pg`, `npm run backend:restore-drill`, `npm run backend:explain-check`):** Skips cleanly (`10 skipped, 0 failed`) when `TEST_DATABASE_URL` is unset locally; runs with `REQUIRE_PG_TESTS=true` against real `postgres:16-alpine` in `.github/workflows/ci.yml` (`backend-postgres` job).
- **Google Cloud SQL `/api/cloud` Live Pool (`src/db/`):** Requires live Cloud SQL credentials (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`) and valid Firebase ID tokens in the deployed Cloud Run / AI Studio environment (`daneshgaheomran.ai.studio`); auth middleware (`401` token guards), state-key registry, and Zod schema guards are verified locally without touching production data.
