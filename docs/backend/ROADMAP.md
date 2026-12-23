# Daneshgahe Omran — Independent Backend, PostgreSQL & Dashboard Roadmap

> **Purpose:** Self-contained 12-phase execution contract so every subsequent turn can resume strictly from `docs/backend/ROADMAP.md` + `docs/backend/STATUS.md` without re-sending the original specification.
> **Workflow Rule:** Execute **one short phase (or one testable sub-step of a large phase)** per user `"ادامه بده"` turn, verify honestly, update `docs/backend/STATUS.md` & `docs/MULTI_AGENT_SYNC.md`, and stop.

---

## Locked Architectural Decisions (Do Not Re-Open Without Explicit Owner Request)

1. **Database:** Standard **PostgreSQL 16 LTS**, vanilla SQL + versioned immutable migrations + `pg_dump`/`pg_restore` VPS-to-VPS portability. Zero vendor extensions.
2. **Backend Boundary:** Modular Express monolith under **`backend/` (outside `src/`)**, mounted cleanly from lightweight `server.ts`. Multi-instance safe (no critical session/sync state stored only in single-process memory).
3. **API Versioning & Cache Isolation:** `/api/v1/*` mounted before Vite/static/SPA fallback, bypassing `compressedCache`, returning JSON `404` for unknown `/api/*`, and sending `Cache-Control: private, no-store` + `Vary: Cookie` on all personal endpoints. Existing `/api/chapters`, `/healthz`, `/readyz`, `/saved`, and SPA behavior remain intact.
4. **Zero Google / Cloud Lock-In:** No Firebase, Firestore, Cloud SQL, Google Cloud, GA, reCAPTCHA, Gmail API, or hosted auth SaaS. No Google keys required. Replace hidden `fonts.googleapis.com` injection in `src/components/reader/AcademicReaderContext.tsx` with self-hosted/system fonts. Swappable SMTP adapter (local Mailpit in dev, owner SMTP in prod). Optional Google OIDC is strictly Phase 12 (off by default, explicit separate request only).
5. **Security Baseline:** Email + password with **Argon2id**, server-revocable sessions in `HttpOnly; Secure (prod); SameSite=Lax` cookies (never in `localStorage`), CSRF Origin + token protection, single-use hashed verify/reset tokens, rate limiting with anti-enumeration, strict per-query owner checks (`user_id = session.userId`), no private notes in admin/logs, and `deleted_account_tombstones` so old backup restores never resurrect deleted accounts.
6. **Data Consent & Sync Integrity:** Guest mode works offline/locally with honest messaging. Sign-in **never** auto-uploads guest data — always preview account + counts with **«انتقال انتخاب‌شده‌ها» / «فعلاً نه» / «دریافت پشتیبان»**. Sync uses client `op_id` idempotency, server `server_seq` cursor, explicit `set_state` (no blind toggle), tombstoned deletes, conflict copy preservation for notes, and strict per-user browser cache isolation on shared devices.
7. **Dashboard («میز مطالعهٔ من»):** Route `/dashboard`, lazy-loaded without loading all 13 faculties or Three.js, transparent progress denominators (visiting part 3/6 ≠ 3 completed), university-glass aesthetic with Vazirmatn, zero decorative stat-card clutter or fake AI scores, WCAG AA across Light/Dark/Sepia and `fa`/`bi`/`en`, `prefers-reduced-motion`, mobile `>=16px` text & `>=44px` touch targets, verified at `320, 390, 768, 1440 px`.
8. **Parallel Safety:** Preserve all Faculty 11 (`fac11`) and Codex Faculty 07 (`fac07` Chopra Ch01–Ch08) work. Never push, deploy, touch production DB, send real emails, or purchase services without explicit owner approval.

---

## 12-Phase Execution Plan & Acceptance Criteria

### Phase 1 — Discovery & Reviewable Design *(COMPLETE)*
- **Scope:** Audit repository, parallel lanes, `server.ts`, `netlify.toml`, `AcademicReaderContext.tsx`, and all existing client storage keys; write `ARCHITECTURE.md`, `ROADMAP.md`, `STATUS.md`, and standalone responsive `dashboard-prototype.html`; verify prototype in Chromium (`320, 390, 768, 1440 px`) with mobile & desktop previews.
- **Constraints:** Zero npm installs; zero edits to `src/`, `server.ts`, `package.json`, `netlify.toml`, or DB.
- **Acceptance Criteria:**
  - [x] `docs/backend/ARCHITECTURE.md` contains architecture, Mermaid data-flow + ERD, full client-storage inventory & migration risks, external dependency audit, and `/api/v1` contract.
  - [x] `docs/backend/ROADMAP.md` locks all decisions & acceptance criteria for Phases 1–12.
  - [x] `docs/backend/dashboard-prototype.html` renders offline with zero external CDN requests, demonstrates Returning Signed-In, Guest, Offline/Pending Queue, Empty, Sync Conflict, and Session Expired states across Light/Dark/Sepia and `fa`/`bi`/`en`.
  - [x] Verified in headless Chromium at `320, 390, 768, 1440 px` (zero horizontal overflow, `>=16px` mobile body text, `>=44px` touch targets, interactive controls working) with desktop & mobile screenshots inspected.
  - [x] `docs/backend/STATUS.md` and `docs/MULTI_AGENT_SYNC.md` updated cleanly.

### Phase 2 — Executable Infrastructure & PostgreSQL Foundation *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Create `backend/` skeleton outside `src/`, `docker-compose.yml` (PostgreSQL 16 LTS persistent volume + Mailpit local SMTP), `.env.example` (no secrets), separate `migrator` & least-privilege `app_user` SQL setup, initial SQL migrations (core schema + indexes), bounded `pg.Pool`, `/api/v1/health` & `/api/v1/ready`, JSON `404` for unknown `/api/*`, `Cache-Control: private, no-store` middleware, lightweight mount in `server.ts` (before Vite/static/catch-all & outside `compressedCache`), remove `fonts.googleapis.com` injection from `AcademicReaderContext.tsx`, and add PostgreSQL integration + restart-persistence tests + CI job.
- **Acceptance Criteria:**
  - [x] `server.ts` boots cleanly with `AUTH_ENABLED=false` (existing public site & `/api/chapters` 100% preserved) and supports `AUTH_ENABLED=true` + PostgreSQL via `backend/index.ts`.
  - [x] Unknown `/api/v1/does-not-exist` returns structured JSON `404` (never `index.html`); `/api/v1/*` bypasses `compressedCache` and sends `Cache-Control: private, no-store` + `Vary: Cookie`.
  - [x] Real PostgreSQL integration & restart-persistence test (`backend/db/postgres.integration.test.ts`) and GitHub Actions `backend-postgres` CI job (`postgres:16-alpine`) shipped; sandbox lacked Docker/PG so PG execution is explicitly logged as pending Docker/CI run in `STATUS.md`.
  - [x] Zero `fonts.googleapis.com` references anywhere in `src/` or `index.html` (enforced by automated guard in `seo_crawler_readiness.test.ts`).
  - [x] `npm run check` (`typecheck`, `test:unit`, `test:backend`, calculators, content, UI, schema) and `npm run build` pass.

### Phase 3 — Independent Authentication, Sessions & Minimal Profile *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Implement email + Argon2id registration, single-use hashed email verification & password reset via swappable SMTP adapter (Mailpit in dev), server-revocable `HttpOnly; Secure; SameSite=Lax` sessions, session rotation, CSRF Origin + token guard, rate limiting with generic anti-enumeration responses, `GET/PATCH /api/v1/me`, active session listing, and `logout` / `logout-all`.
- **Acceptance Criteria:**
  - [x] Two independent test users (`studentA`, `studentB`) complete full register → verify → login → profile update → password reset → logout-all lifecycle with zero Google dependencies or cloud keys (`backend/modules/auth/auth_phase3.test.ts` + real PG block in `backend/db/postgres.integration.test.ts`).
  - [x] Automated security tests prove: `studentB` cannot read/modify `studentA` sessions/profile (IDOR blocked `404`), CSRF without valid Origin/token fails (`403`), auth cookie has `HttpOnly` + `SameSite=Lax` (`Secure` in prod/HTTPS), tokens/secrets never appear in logs or `localStorage`, and login/forgot-password never enumerate email existence.

### Phase 4 — First Real End-to-End Flow: Lesson ↔ PostgreSQL ↔ «میز مطالعهٔ من» *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Build lazy-loaded `/dashboard` inside the SPA matching the Phase 1 prototype (`src/lib/hash_route.ts`, minimal header/mobile-more entry, preserving `/saved` and public home), auth modal/view, guest mode banner, explicit lesson completion (`PUT /api/v1/learning/progress/:id`), last-studied resume (`PUT /api/v1/learning/positions/:id`), and `GET /api/v1/dashboard/summary` (zero 13-faculty full payload or Three.js load).
- **Acceptance Criteria:**
  - [x] Two independent browser contexts signed into the same account see identical confirmed progress & active resume card after reload (verified in real headless Chromium `ctxA`/`ctxB` with 0 console errors + `learning_phase4.test.ts` + PG integration block).
  - [x] Visiting a lesson or switching study section updates resume position **without** inflating explicit completed lesson count; percentage denominator is explicitly shown (`0 / 46`, `0 / 325`).
  - [x] Existing guest local data is **not** uploaded automatically on sign-in (verified in Chromium with pre-seeded `daneshkade_completed_lessons_v1` + `guest-not-auto-uploaded-notice`).
  - [x] DB failure surfaces an honest error state (`lesson-sync-error` / `dashboard-sync-error`) — never a false "Saved" indicator.
  - [x] Chromium verified at `320, 390, 768, 1440 px` (Light/Dark/Sepia, `fa`/`bi`/`en`, keyboard nav, zero overflow; `StudyDeskDashboardView` lazy chunk `33 KB` with zero Three.js/full-catalog imports).

### Phase 5 — Library & Consent-Gated Legacy Data Migration (JSON v1 + Local Keys) *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Implement bookmarks & private notes APIs (`PUT` explicit state / tombstoned delete), first-sign-in local-storage & JSON v1 backup preview modal (account email, per-category counts, «انتقال انتخاب‌شده‌ها», «فعلاً نه», «دریافت پشتیبان»), transactional idempotent import batches (`import_batches`), corrupt/unknown-key diagnostics, and safe rollback (preserving newer edits).
- **Acceptance Criteria:**
  - [x] Tested on synthetic payloads covering all v1 + legacy `fac03`/`fac04` + Chopra keys (`backend/modules/imports/imports_phase5.test.ts`, `backend/modules/library/library_phase5.test.ts`, `src/platform/migration_scanner.test.ts`, plus real PG 16 test block in `backend/db/postgres.integration.test.ts` ready for Docker/CI).
  - [x] Re-importing the same backup is idempotent (zero duplicate notes/exams/bookmarks); corrupt JSON fails gracefully with actionable Persian/English report; mid-import abort leaves zero partial corruption; source `localStorage` is never auto-deleted.
  - [x] Exact item counts & Persian UTF-8 note contents match before and after migration (verified in HTTP tests & real headless Chromium E2E across `1440x900` and `390x844`).

### Phase 6 — Offline Queue, Multi-Device Sync & Shared-Device Isolation *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Implement per-user persistent sync queue (`op_id` idempotency, `server_seq` cursor pull/push), exponential retry, explicit UI sync status distinction (**«روی این دستگاه»**, **«در انتظار ارسال»**, **«همگام شد»**), offline delete tombstones, note conflict preservation (keep both versions + choose/merge UI), monotonic resume guard (old device does not silently rewind newer study position), and strict shared-device cache wipe/lock on logout/account switch (with unsynced warning + retry + safe export).
- **Acceptance Criteria:**
  - [x] Practical two-device/two-context E2E test verifies: offline edit → queued state → reconnect flush; simultaneous conflicting edits on the same note preserve both copies without data loss + interactive merge UI; offline bookmark/note deletion stays deleted after reconnect; switching accounts never sends User A's pending queue under User B's session (verified in real headless Chromium `devA`/`devB` + `backend/modules/sync/sync_phase6.test.ts` + `src/platform/sync_queue.test.ts` + real PG 16 test block in `backend/db/postgres.integration.test.ts`).

### Phase 7 — Full Learning Dashboard (Starting with Chopra Ch. 8 Flow) *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Add «مرور امروز» (due flashcards + real wrong-answer review with explicit selection reason), independent exam attempt history & error review, precise chapter reading-part & podcast timestamp resume (user-initiated playback only; existing Chopra players & timings preserved), Persian-normalized Library search & faculty filter, and a minimalist 4-tab Study Desk with comprehensive Settings (`displayName`, active focus faculty, `fa`/`bi`/`en` language, Light/Dark/Sepia reading surface, default podcast speed, daily review cap, resume toggles, active sessions listing & per-device revoke, migration/backup). Complete full vertical slice for **Chopra Chapter 8 (`f7_ch08`)** first, then expand incrementally.
- **Acceptance Criteria:**
  - [x] Every dashboard widget documents its exact SQL source & calculation formula (no ungrounded metrics; `GET /api/v1/learning/reviews/today` returns explicit `reasonCode`/`reasonFa`/`reasonEn` + bounded SM-2 formula metadata).
  - [x] Resuming `f7_ch08` from `/dashboard` lands directly on the saved reading part (`§8.x`) and restores podcast timestamp ready for user-initiated play (zero autoplay; verified in real Chromium E2E).
  - [x] Imported local scores remain visually/structurally distinct from live verified attempts (`source: 'live_attempt'` vs `'local_import'`, enforced server-side on `POST /api/v1/learning/exams`).

### Phase 8 — Projects & Labs Persistence (Frame 2D First) *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Add opt-in cloud save/reopen for **Frame 2D (`frame2d`)** first with strict JSON schema validation, size limits, optimistic versioning, and cross-device reopen. Then add labs one-by-one (Soil Lab, Fac11 Capstone) with independent tests and zero conflict with parallel faculty work.
- **Acceptance Criteria:**
  - [x] A Frame 2D model saved on Browser A reopens identically on Browser B with matching nodes/members/loads/results (verified in two-context Chromium E2E `ctxA` ↔ `ctxB` with identical DSM outputs + `frame2d_cloud_payload.test.ts` + `projects_phase8.test.ts` + PG integration block); oversized or malformed payloads are rejected server-side (`400`/`413`) and concurrent edits surface `409 VERSION_CONFLICT` without overwriting.
  - [x] Autosave stays local (`civil_uni_frame2d_autosave_v1`) until explicit user save; existing offline Frame 2D workflow unchanged, and `/dashboard` chunk (`125 KB`) loads zero `frame2d_engine` or Three.js code.

### Phase 9 — Privacy, Portable Export, Session Control & Confirmed Deletion *(COMPLETE — Real PG Test Ready for Docker/CI)*
- **Scope:** Implement versioned full educational & profile JSON export (zero password hashes, tokens, sessions, or server secrets), safe re-import, active session inspection & single-device revocation, password-confirmed account deletion with `deleted_account_tombstones`, and documented data retention policy. (Admin panel stays strictly separate & out of student path unless explicitly requested later.)
- **Acceptance Criteria:**
  - [x] Export JSON passes automated secret-leak scan (`scanExportForSecretLeaks` enforced both in `privacy_phase9.test.ts` and at runtime on `GET /api/v1/me/export`; zero hashes/tokens/cookies/IPs/server secrets) and re-imports cleanly and idempotently via `/api/v1/imports/backup-v1/preview` & `/commit`.
  - [x] Active session inspection & single-device revocation (`GET/DELETE /api/v1/me/sessions/:sessionId`) and password + confirmation-phrase permanent account deletion (`POST /api/v1/me/delete`) immediately invalidate all sessions across devices, cascade-purge owned data, record irreversible SHA-256 `deleted_account_tombstones`, and expose documented retention lifetimes (`docs/backend/DATA_RETENTION_POLICY.md` + `GET /api/v1/me/retention-policy`; verified in Chromium E2E across `1440×900` & `390×844` + real PG integration block ready for Docker/CI).

### Phase 10 — Automated Encrypted Backups & Real Restore Drill *(COMPLETE — Real PG 16 Drill Wired for Docker/CI; Pre-Launch Gate Enforced)*
- **Scope:** Configure automated off-host encrypted PostgreSQL backups (`pg_dump` + optional WAL/base backup for PITR), failure alerting, retention schedule, explicit RPO/RTO + cost analysis, and full runbook. Execute a **real restore** onto an empty separate PostgreSQL instance and compare a synthetic test account's ownership, Persian UTF-8 notes, progress, projects, and deleted-account tombstone behavior.
- **Acceptance Criteria:**
  - [x] Automated encrypted backup (`OMRANBK1-AES256GCM` + SHA-256 manifest + bounded 30-day retention + off-host local/S3 sync + redacted SMTP/webhook alerting + `systemd`/cron/PITR templates), full bilingual `BACKUP_AND_RESTORE_RUNBOOK.md` (with RPO/RTO & cost analysis), and automated blank-DB restore drill (`npm run backend:restore-drill`) implemented and wired into GitHub Actions `backend-postgres` CI (measured durations table staged in `STATUS.md`; live PG execution pending Docker/CI runner outside sandbox).
  - [x] Restoring an older backup (`B0`) cannot reactivate a previously deleted account (`T1`): encrypted off-host Tombstone Ledger + atomic `enforceTombstonesAfterRestorePg` verified in `backup_phase10.test.ts` (`34/34` backend tests), `postgres.integration.test.ts`, and `restore_drill.ts`.
  - [x] Zero real student data accepted prior to passing the live target-host/CI drill (`AUTH_ENABLED=false` default preserved and explicitly enforced as pre-launch gate in `STATUS.md` and `BACKUP_AND_RESTORE_RUNBOOK.md`).

### Phase 11 — Production Release Readiness & Portability Verification *(COMPLETE — Real PG EXPLAIN & Restore Drill Wired for Docker/CI; Public Rollout Awaits Owner Approval)*
- **Scope:** Security & IDOR regression suite, synthetic load testing + `EXPLAIN ANALYZE` review of dashboard queries/indexes, PII-free observability, CI with real PostgreSQL 16 service, portable staging deployment recipe (single-domain HTTPS reverse proxy + rollback & forward-compatible migration plan), and full offline-from-Google test (block all Google domains and verify signup/login/study/sync/backup/restore).
- **Acceptance Criteria:**
  - [x] All security, IDOR, CSRF/Origin, PII-free observability, load (`150` concurrent requests, `0` errors, `p95 = 18.23 ms`, `517.9 req/s`), PostgreSQL 16 `EXPLAIN ANALYZE` + 10-index audit (wired in CI `backend-postgres` job), portable Caddy/Nginx + Expand/Contract rollback recipe, and full offline-from-Google tests (static + backend + real headless Chromium `1440×900` & `390×844` with `0` blocked Google requests and `0` console/page errors) pass with documented evidence in `docs/backend/STATUS.md` and `docs/backend/PRODUCTION_READINESS_AND_DEPLOYMENT.md`.
  - [x] Public rollout waits strictly for explicit owner approval (`AUTH_ENABLED=false` preserved by default until live PG 16 CI/staging sign-off and owner go-live confirmation).

### Phase 12 — Optional Google OIDC Sign-In *(Off by Default · Explicit Separate Request Only)*
- **Scope:** Authorization Code + PKCE via vetted OIDC library, strict `iss`, `aud`, `state`, and `nonce` verification, external identity linked by `(issuer, subject)` pair (never auto-merge by email alone), linking to existing account requires re-authentication + explicit consent, unlinking requires an active independent password/login method, feature-flagged `GOOGLE_OIDC_ENABLED=false` by default.
- **Acceptance Criteria:**
  - Disabling the flag preserves 100% of user data and independent email/password sign-in.
  - Email-collision attack cannot hijack an existing local account.
