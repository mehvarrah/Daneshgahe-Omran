# Daneshgahe Omran — Backend & Dashboard Execution Status

> **Current Phase:** Phase 5 — Library & Consent-Gated Legacy Data Migration (JSON v1 + Local Keys) (**COMPLETE**; bookmarks & private notes APIs with Persian-normalized search & conflict-copy preservation + transactional idempotent `import_batches` + edit-preserving rollback + consent-gated Migration Wizard modal & Personal Library panel + Chromium E2E verified; real PG Phase 5 integration test added + wired for Docker/CI, unexecuted inside sandbox lacking Docker/PostgreSQL)
> **Next Phase:** Phase 6 — Offline Queue, Multi-Device Sync & Shared-Device Isolation (waiting for owner «ادامه بده»)
> **Date:** 2026-12-21

---

## 1. Completed Phases Overview

- **Phase 1 — Discovery & Reviewable Design:** Complete (`docs/backend/ARCHITECTURE.md`, `docs/backend/ROADMAP.md`, `docs/backend/dashboard-prototype.html`, verified desktop 1440px + mobile 390px previews).
- **Phase 2 — Executable Infrastructure & PostgreSQL Foundation:** Complete (`backend/` skeleton outside `src/`, `001_initial_schema.sql`, Docker Compose PG 16 + Mailpit, least-privilege roles, `/api/v1/health` & `/ready`, Google Fonts lock-in removal + guard, CI PG job).
- **Phase 3 — Independent Authentication, Sessions & Minimal Profile:** Complete (`002_rate_limits.sql`, Argon2id auth, swappable SMTP, `HttpOnly; SameSite=Lax` sessions, CSRF/Origin guard, `/api/v1/auth/*` & `/api/v1/me*`).
- **Phase 4 — First Real End-to-End Flow: Lesson ↔ PostgreSQL ↔ «میز مطالعهٔ من»:** Complete (lazy `/dashboard`, independent `AuthModal`, `/api/v1/learning/*` & `/dashboard/summary`, two-context Chromium E2E).
- **Phase 5 — Library & Consent-Gated Legacy Data Migration (JSON v1 + Local Keys):** Complete.

---

## 2. Phase 5 Deliverables & Files Changed

### Created (`backend/` — Outside `src/`)
| File | Purpose |
|---|---|
| `backend/modules/library/types.ts` | Strongly typed `LessonBookmarkRecord`, `LessonNoteRecord`, `LibraryItemView`, `LibraryItemsPage`, and `LibraryRepository` contract. |
| `backend/modules/library/persian_normalize.ts` | Server-side Persian/Arabic (`ي`/`ك` → `ی`/`ک`), ZWNJ, and Persian/Arabic numeral normalizer + `inferFacultyIdFromContentId`. |
| `backend/modules/library/postgres_repo.ts` | Parameterized PostgreSQL 16 `PostgresLibraryRepository` supporting explicit bookmark state/tombstone deletes, transactional optimistic `expectedVersion` note conflict-copy preservation (`conflict_parent_id`), and Persian-normalized paginated search with faculty filtering. |
| `backend/modules/library/memory_repo.ts` | Deterministic `InMemoryLibraryRepository` strictly for automated unit/HTTP tests. |
| `backend/modules/library/http.ts` | Authenticated + CSRF-protected `createLibraryRouter` (`GET /items`, `PUT /bookmarks/:contentId`, `PUT /notes/:contentId`, `DELETE /notes/:noteId`). |
| `backend/modules/library/library_phase5.test.ts` | HTTP security & functional suite testing guest-only `503`, CSRF/Origin `403`, tombstoned deletes, Persian-normalized search, faculty filter, cursor pagination, optimistic conflict copies, and two-user isolation (`404` IDOR denial). |
| `backend/modules/imports/types.ts` | Strongly typed normalized import plan, category selection, bilingual diagnostics, rollback manifest, and `ImportsRepository` contract. |
| `backend/modules/imports/parser.ts` | Pure parser & normalizer for JSON v1 backups and guest `localStorage` snapshots covering all v1 keys + legacy `fac03`/`fac04` + Chopra (`chopra:reading-part:v1:*`, flashcards, exam scores) + reader bookmarks/progress, with prototype-key filtering, deterministic SHA-256 fingerprints, and bilingual Persian/English corrupt/unknown-key diagnostics. |
| `backend/modules/imports/postgres_repo.ts` | Atomic transactional (`BEGIN`/`COMMIT`/`ROLLBACK`) `PostgresImportsRepository` with idempotent duplicate skipping, rollback manifest tracking in `import_batches.summary_counts`, edit-preserving `rollbackBatch`, and redacted `audit_logs`. |
| `backend/modules/imports/memory_repo.ts` | Deterministic transactional `InMemoryImportsRepository` with full snapshot-and-restore on `failAfterStep` to prove mid-import aborts leave zero partial rows. |
| `backend/modules/imports/http.ts` | Authenticated + CSRF-protected `createImportsRouter` (`GET /batches`, `POST /backup-v1/preview`, `POST /backup-v1/commit`, `POST /:batchId/rollback`) with 512 KB bounded JSON body limit strictly under `/imports`. |
| `backend/modules/imports/imports_phase5.test.ts` | HTTP suite covering guest-only `503`, preview with zero mutation, corrupt JSON `400 CORRUPT_BACKUP_PAYLOAD`, atomic mid-import failure rollback, idempotent re-import (`0` duplicates), exact Persian UTF-8 note matching, and edit-preserving batch rollback + IDOR `404`. |

### Created (`src/` — Scanner, Migration Wizard & Personal Library Panel)
| File | Purpose |
|---|---|
| `src/platform/migration_scanner.ts` | Pure read-only `scanLocalGuestData` covering all JSON v1 + legacy `fac03`/`fac04` + Chopra + reader keys + corrupt-key diagnostics, plus `downloadLocalBackupJson` (never mutates or deletes `localStorage`; adheres strictly to `src/platform/` layer boundaries). |
| `src/platform/migration_scanner.test.ts` | Pure `node:test` unit suite for local guest scanning, deduplication, and corrupt-key detection. |
| `src/components/dashboard/MigrationWizardModal.tsx` | Consent-gated migration dialog displaying target account email, per-category selectable counts, 3 tabs (`داده‌های این مرورگر` / `فایل JSON نسخه ۱` / `تاریخچه و بازگردانی`), bilingual corrupt/warning diagnostics, and the 3 mandatory actions (**«انتقال انتخاب‌شده‌ها»**, **«فعلاً نه»**, **«دریافت پشتیبان»**). |
| `src/components/dashboard/StudyDeskLibraryPanel.tsx` | Personal Library panel inside «میز مطالعهٔ من» with Persian-normalized search, faculty filter (`HOME_FACULTIES_LITE` only), kind filter, inline note editing/deletion, conflict-copy display, bookmark removal, and direct Migration Wizard & History launchers. |

### Minimal Updates to Existing Files
| File | Change |
|---|---|
| `backend/http/router.ts`, `backend/index.ts`, `backend/http/openapi_v1.ts` | Wired `/api/v1/library/*` and `/api/v1/imports/*` (512 KB limit scoped to `/imports`, `503` in guest-only mode), instantiated `PostgresLibraryRepository` & `PostgresImportsRepository`, bumped OpenAPI contract to `1.0.0-phase5`. |
| `backend/modules/learning/memory_repo.ts` | Exposed `progress`/`positions` for sibling test repos and added optional `libraryCountsProvider` so in-memory `/dashboard/summary` reflects live bookmark/note counts. |
| `backend/db/postgres.integration.test.ts` | Appended Phase 5 real PostgreSQL 16 integration test block for `PostgresLibraryRepository` + `PostgresImportsRepository` (Persian search, conflict copy, idempotent re-import, edit-preserving rollback). |
| `src/platform/account_api.ts` | Added Phase 5 DTOs and `apiGetLibraryItems`, `apiPutBookmark`, `apiPutNote`, `apiDeleteNoteById`, `apiPreviewImport`, `apiCommitImport`, `apiListImportBatches`, `apiRollbackImportBatch`. |
| `src/components/account/AccountSessionContext.tsx` | Added `libraryItems`, `serverBookmarksSet`, `serverNotesMap`, `refreshLibrary`, `saveBookmark`, `saveNote`, `deleteNoteById` (cleared on logout/401). |
| `src/components/dashboard/AuthModal.tsx`, `src/components/dashboard/StudyDeskDashboardView.tsx` | Added `onLoginSuccess` hook to open `MigrationWizardModal` only when local guest data exists (never auto-uploads), mounted `StudyDeskLibraryPanel`, and wired `review-local-migration-btn`. |
| `src/components/UniversityLessonView.tsx` | Synced bookmark toggles and private notes to `/api/v1/library/*` when signed in with `expectedVersion` conflict-copy preservation and honest inline failure feedback, while keeping guest `localStorage` mode unchanged. |
| `package.json` | Updated `test:backend` to include `library_phase5.test.ts` and `imports_phase5.test.ts`. |

---

## 3. Executed vs. Unexecuted Checks (Honest Record)

### Executed & Passed in Current Sandbox
- `npm run check` — **ALL PASSED**:
  - `tsc --noEmit` (`npm run typecheck`): **0 errors**
  - `npm run test:unit`: **495/495 passing** (including `migration_scanner.test.ts`, architecture boundaries DAG guard, CSS/motion guard, and `Zero-Google-Lockin Guard`)
  - `npm run test:backend`: **15/15 passing** (5 Phase 2 + 3 Phase 3 + 3 Phase 4 + 4 Phase 5 tests)
  - `npm run test:calculators`: **990/990 passing**
  - `npm run test:content`: **3,313/3,313 passing**
  - `npm run test:ui`: **841/841 SSR views passing**
  - `npm run test:schema`: **3,560/3,560 assertions passing**
- `npm run build` (`compile_applet`) & `npm run lint` (`lint_applet`): **clean**; verified `dist/assets/StudyDeskDashboardView-*.js` is **69 KB** uncompressed (~15 KB gzipped) with **zero `three` or full 13-faculty catalog imports**.
- **Real Headless Chromium E2E & Visual Audit (`AUTH_ENABLED=true`, real Argon2id + Express `/api/v1` serving `dist/`):**
  - Pre-seeded guest `localStorage` (`daneshkade_completed_lessons_v1`, `daneshkade_study_bookmarks_v1`, `daneshkade_study_notes_v1`, legacy `daneshkade_fac04_notes`, and `chopra:reading-part:v1:8`) → signed in via `AuthModal` → confirmed Migration Wizard opened automatically displaying `student@omran.test` & per-category counts while server remained at `0` (zero auto-upload).
  - Clicked **«فعلاً نه»** → verified server remained `0` and `localStorage` intact.
  - Re-opened wizard and clicked **«انتقال انتخاب‌شده‌ها»** → verified exact counts & verbatim Persian UTF-8 notes in `StudyDeskLibraryPanel` AND source `localStorage` untouched.
  - Tested corrupt JSON (`{corrupt_json_payload`) → verified actionable Persian diagnostic alert (`migration-diagnostics-alert`).
  - Tested Persian-normalized search (`تير` matching `تیر`), inline note edit on `f4_geom`, and **«بازگردانی ایمن»** → verified untouched imported items rolled back while the edited note survived; re-importing preserved a conflict copy alongside the edited note instead of silently overwriting.
  - Visually inspected desktop (`1440x900`) Migration Wizard + Study Desk screenshots and mobile (`390x844`) Study Desk screenshot: **zero horizontal overflow, zero console/page errors**.

### Unexecuted (Environment Constraint — Recorded Explicitly)
- `npm run test:backend:pg` (Phase 2, Phase 3, Phase 4, and Phase 5 real PostgreSQL 16 integration tests) **skipped** in this sandbox (`4 skipped, 0 failed`) because `docker` and a running PostgreSQL instance are not installed in `/app/applet`.
- Ready to run verbatim locally via `docker compose up -d && npm run backend:migrate && npm run test:backend:pg` and executes automatically in `.github/workflows/ci.yml` (`backend-postgres` job with `REQUIRE_PG_TESTS=true`).

---

## 4. Open Risks & Reminders

1. **Sandbox PostgreSQL Execution Gap:** Live SQL execution of `PostgresLibraryRepository` and `PostgresImportsRepository` (`lesson_bookmarks`, `lesson_notes`, `import_batches`, `audit_logs`) runs once the owner starts local Docker Compose (`postgres:16-alpine`) or runs GitHub Actions `backend-postgres` CI.
2. **Offline Queue & Shared-Device Cache Wipe Deferred to Phase 6:** Currently signed-in bookmark/note/completion writes require an active connection and surface an honest error if offline; Phase 6 adds the persistent per-user `op_id` offline queue, `server_seq` cursor sync, explicit sync-state badges, and shared-device cache lock/wipe.

---

## 5. Smallest Next Step (Phase 6)

When the owner says **«ادامه بده»**, execute **Phase 6 — Offline Queue, Multi-Device Sync & Shared-Device Isolation**:
- Implement per-user persistent sync queue (`op_id` idempotency, `server_seq` cursor pull/push), exponential retry, explicit UI sync states («روی این دستگاه», «در انتظار ارسال», «همگام شد»), offline delete tombstones, note conflict merge/choose UI, monotonic resume guard, and strict shared-device cache wipe on logout/account switch.
