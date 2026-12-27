# Daneshgahe Omran — Independent Backend, PostgreSQL & Dashboard Architecture (Phase 1 Blueprint)

> **Status:** Phase 1 Design Blueprint (no production code, database, or dependency changes in Phase 1).
> **Repository:** `https://github.com/mehvarrah/Daneshgahe-Omran`
> **Companion Docs:** [`docs/backend/ROADMAP.md`](./ROADMAP.md) · [`docs/backend/STATUS.md`](./STATUS.md) · [`docs/backend/dashboard-prototype.html`](./dashboard-prototype.html)

---

## 1. Architectural Principles & Pinned Stack

| Decision | Locked Standard | Portability / Sovereignty Guarantee |
|---|---|---|
| **Database** | **PostgreSQL 16 LTS** (standard vanilla PG, UTF-8 / ICU) | Zero vendor-specific extensions or managed-DB lock-in. Movable between any two VPS hosts via versioned SQL migrations + `pg_dump`/`pg_restore`. |
| **Runtime** | **Node.js 22 LTS** (verified `v22.24.0` in sandbox) + **Express 4** (`server.ts` as thin entry) | Single deployable modular monolith; horizontally scalable (stateless API instances behind reverse proxy; zero required session/sync state in single-process RAM). |
| **Code Boundary** | Server code lives in **`backend/` outside `src/`** | Preserves `src/contracts/architecture_boundaries.test.ts` DAG (`src/` remains pure browser/SSR code; `server.ts` mounts `backend/http/app.ts` lazily/cleanly). |
| **Zero Cloud/Google Lock-In** | **No** Firebase, Firestore, Cloud SQL, Google Cloud, GA, reCAPTCHA, Gmail API, or hosted auth SaaS | Core signup/login/study/sync/backup/restore work with zero Google keys and with all Google domains blocked. Optional Google OIDC is strictly deferred to Phase 12 (disabled by default). |
| **Email Transport** | Swappable **SMTP adapter** interface (`backend/infra/mail/`) | Local dev uses local SMTP capture inbox (e.g., Mailpit in Docker Compose); production uses owner-selected SMTP relay via env vars. |
| **Deployment Reference** | Single domain + Reverse Proxy (**Nginx/Caddy**, TLS/HTTPS) → Node 22 (`server.ts`) → Private PostgreSQL 16 (`127.0.0.1` or private VPC; never public internet) | Existing public site continues to work with `AUTH_ENABLED=false` or static `dist/` hosting (guest-only mode). DB failure **never** fabricates a fake "Saved" toast. |

### 1.1 Modular `backend/` Layout (Planned for Phase 2+)

```text
backend/
├── config/            # Validated env loader (fail-fast in prod, zero secrets in repo)
├── db/
│   ├── pool.ts        # Bounded pg.Pool (app_user role), transaction helper, health/readiness probes
│   └── migrations/    # Ordered, immutable SQL migrations (run via dedicated migrator role)
├── modules/
│   ├── auth/          # Argon2id passwords, server sessions, CSRF, email verify & reset tokens
│   ├── profile/       # Minimal student profile & study preferences
│   ├── learning/      # Lesson progress (explicit completed vs visited), study positions (chapter/part/podcast)
│   ├── library/       # Bookmarks, private notes, Persian-normalized search & faculty filters
│   ├── assessment/    # Flashcards (SM-2 / due review) & independent exam attempt history
│   ├── sync/          # Idempotent operation log (op_id), cursor pull/push, conflict preservation
│   ├── imports/       # JSON v1 backup preview, consent-gated transactional import, safe rollback
│   ├── projects/      # Phase 8+: Frame2D & opt-in lab saved artifacts (validated + size-capped)
│   └── account/       # Portable data export (zero secrets), session revocation, confirmed deletion
├── http/
│   ├── router.ts      # Mounts /api/v1/*, JSON 404 for unknown /api/*, strict Cache-Control: private, no-store
│   ├── middleware/    # Auth session resolver, CSRF Origin/token, rate limiter, request-id, error envelope
│   └── openapi.json   # Versioned /api/v1 OpenAPI 3.1 contract
└── infra/
    └── mail/          # Swappable SMTP interface (Mailpit dev / owner SMTP prod)
```

---

## 2. System Data-Flow Diagram (Mermaid)

```mermaid
flowchart TB
  subgraph Client["Browser Client (React 19 SPA — src/)"]
    GuestStore["Guest localStorage Namespace\n(Local-Only · Clearly Labeled)"]
    AcctCache["Per-User Cache & Sync Queue\n(Isolated by userId · Cleared on Logout)"]
    UI["University Views & /dashboard\n(Lazy-Loaded · Never Loads All 13 Faculties or 3D)"]
    UI <--> GuestStore
    UI <--> AcctCache
  end

  subgraph Edge["Single-Domain Reverse Proxy (Caddy / Nginx · HTTPS)"]
    TLS["TLS Termination + Security Headers\n(Public Static Cache ONLY for /assets/* & /fonts/*)"]
  end

  subgraph App["Express Server (server.ts + backend/) — Multi-Instance Safe"]
    Static["Existing Public Routes\n/healthz, /readyz, /api/chapters, dist/ SPA"]
    MW["Private API Pipeline (/api/v1/*)\nRequest-ID · Rate Limit · CSRF + Origin Check\nSession Cookie Auth · Cache-Control: private, no-store"]
    ModAuth["Auth & Sessions\n(Argon2id · HttpOnly Cookie)"]
    ModLearn["Learning, Library & Assessment\n(Explicit State · Ownership Guard)"]
    ModSync["Sync & V1 Import Engine\n(Idempotent op_id · Server Cursor · Transactions)"]
    SMTP["Swappable SMTP Adapter\n(Local Mailpit / Owner SMTP)"]
  end

  subgraph DB["Standard PostgreSQL 16 LTS (Private Network Only)"]
    PGApp["app_user Role (Least Privilege CRUD)"]
    PGMig["migrator Role (DDL Migrations Only)"]
    PGData[("Persistent Volume\nEncrypted Disk + Off-Host Backups")]
    PGApp --> PGData
    PGMig --> PGData
  end

  UI -- "HTTPS Same-Origin\nCookie: omran_sid (HttpOnly, Secure, SameSite=Lax)" --> TLS
  TLS -- "/api/v1/* (Never Cached)" --> MW
  TLS -- "Public HTML/JS/CSS & /api/chapters" --> Static
  MW --> ModAuth
  MW --> ModLearn
  MW --> ModSync
  ModAuth --> SMTP
  ModAuth --> PGApp
  ModLearn --> PGApp
  ModSync --> PGApp
```

---

## 3. Initial Entity-Relationship Diagram (PostgreSQL 16 ERD)

Key design invariants:
- Stable UUIDv7/UUID primary keys + stable curriculum identifiers (`content_id`, `content_version`) so renaming titles, moving URLs, or reordering chapters never orphans student history.
- Ownership enforced at SQL level (`WHERE user_id = $sessionUserId`) on every read, write, delete, sync, and export.
- Explicit completion (`status = 'in_progress' | 'completed'`) is separated from reading position (`study_positions`) so visiting part 3 of 6 never marks 3 parts completed.
- Deleted accounts leave an irreversible hashed tombstone (`deleted_account_tombstones`) so restoring an old backup never accidentally reactivates a deleted account.

```mermaid
erDiagram
  users ||--o{ user_sessions : "has active"
  users ||--o{ auth_tokens : "verify / reset"
  users ||--|| user_profiles : "has"
  users ||--o{ lesson_progress : "tracks"
  users ||--o{ study_positions : "resumes"
  users ||--o{ lesson_bookmarks : "saves"
  users ||--o{ lesson_notes : "writes"
  users ||--o{ flashcard_reviews : "schedules"
  users ||--o{ exam_attempts : "records"
  users ||--o{ saved_projects : "owns (Phase 8+)"
  users ||--o{ sync_operations : "applies"
  users ||--o{ import_batches : "imports"
  users ||--o{ audit_logs : "generates"

  users {
    uuid id PK
    citext email UK
    text password_hash "Argon2id"
    timestamptz email_verified_at
    text role "student | admin"
    text status "active | suspended | deleted"
    timestamptz created_at
    timestamptz updated_at
  }

  user_sessions {
    uuid id PK
    uuid user_id FK
    bytea token_hash UK "SHA-256 of opaque cookie token"
    text device_label
    inet ip_prefix "Truncated/minimized"
    timestamptz expires_at
    timestamptz last_seen_at
    timestamptz revoked_at
    timestamptz created_at
  }

  auth_tokens {
    uuid id PK
    uuid user_id FK
    text purpose "email_verify | password_reset"
    bytea token_hash UK "Single-use SHA-256"
    timestamptz expires_at
    timestamptz used_at
    timestamptz created_at
  }

  user_profiles {
    uuid user_id PK,FK
    text display_name
    text preferred_lang "fa | bi | en"
    text preferred_theme "light | dark | sepia"
    text active_faculty_id
    timestamptz updated_at
  }

  lesson_progress {
    uuid id PK
    uuid user_id FK
    text content_kind "lesson | chapter | module | eng_studio"
    text content_id "Stable ID e.g. f7_ch08"
    text faculty_id
    text content_version
    text status "not_started | in_progress | completed"
    text completion_source "explicit_user | local_import"
    int version "Optimistic concurrency"
    timestamptz completed_at
    timestamptz updated_at
  }

  study_positions {
    uuid id PK
    uuid user_id FK
    text content_id "Stable ID e.g. f7_ch08"
    text faculty_id
    text section_key "e.g. part:3 (reading part)"
    smallint section_index
    smallint section_total
    smallint reader_progress_pct "0..100"
    int media_position_sec "Podcast timestamp (user-initiated playback)"
    text content_version
    bigint server_seq
    timestamptz last_studied_at
  }

  lesson_bookmarks {
    uuid id PK
    uuid user_id FK
    text content_kind "lesson | module | reader_anchor"
    text content_id
    text anchor_id "Empty string for whole lesson"
    text label
    boolean is_deleted "Tombstone for offline delete sync"
    int version
    timestamptz updated_at
  }

  lesson_notes {
    uuid id PK
    uuid user_id FK
    text content_id
    text body "Private — never logged or shown in admin"
    boolean is_deleted "Tombstone"
    int version
    uuid conflict_parent_id "Nullable — preserves conflicting copy"
    timestamptz updated_at
  }

  flashcard_reviews {
    uuid id PK
    uuid user_id FK
    text deck_id "chopra_f7_ch08 | english_sm2"
    text card_id
    real ease_factor
    int interval_days
    int repetitions
    int lapses
    timestamptz next_review_at
    timestamptz last_reviewed_at
    int version
  }

  exam_attempts {
    uuid id PK
    uuid user_id FK
    text exam_kind "chopra_quiz | mecmovies_exam | math_placement | fluids | english_1264"
    text exam_id
    text source "live_attempt | local_import"
    int score
    int total
    jsonb wrong_question_ids "Drives Review Today"
    timestamptz attempted_at
    timestamptz created_at
  }

  saved_projects {
    uuid id PK
    uuid user_id FK
    text project_kind "frame2d | soil_lab | fac11_capstone"
    text title
    int schema_version
    int size_bytes
    jsonb payload_json "Validated + size-capped"
    boolean is_deleted
    int version
    timestamptz updated_at
  }

  sync_operations {
    uuid op_id PK "Client-generated idempotency UUID"
    uuid user_id FK
    bigint server_seq UK "Monotonic cursor per server"
    text entity_type
    text entity_key
    text op_kind "set_state | upsert | delete"
    text status "applied | conflict | rejected"
    timestamptz received_at
  }

  import_batches {
    uuid id PK
    uuid user_id FK
    text source_kind "guest_local_storage | json_backup_v1"
    text payload_sha256
    jsonb summary_counts
    text status "previewed | committed | rolled_back"
    timestamptz created_at
  }

  audit_logs {
    bigint id PK
    uuid actor_user_id FK
    text action "login | logout_all | export | delete_account | admin_op"
    text outcome "ok | denied | error"
    jsonb metadata_redacted "Zero PII notes/passwords/tokens"
    timestamptz created_at
  }

  deleted_account_tombstones {
    bytea user_id_hash PK "SHA-256(user_id + pepper)"
    bytea email_hash "SHA-256(lower(email) + pepper)"
    timestamptz deleted_at
  }
```

### 3.1 Core Unique Constraints & Query-Driven Indexes (Planned for Phase 2)
- `lesson_progress`: `UNIQUE (user_id, content_kind, content_id)`, index `(user_id, faculty_id, status)` for fast «درس‌های من» denominators without loading 13-faculty catalog payloads.
- `study_positions`: `UNIQUE (user_id, content_id)`, index `(user_id, last_studied_at DESC)` for instant single-row «ادامهٔ مطالعه» resume card.
- `lesson_bookmarks`: `UNIQUE (user_id, content_kind, content_id, anchor_id)` so bookmark sync is idempotent state-set (`is_deleted = false|true`), never a fragile network toggle.
- `lesson_notes`: partial unique index on active note `(user_id, content_id) WHERE is_deleted = false AND conflict_parent_id IS NULL`; conflicting edits create an explicit preserved copy (`conflict_parent_id`) so no student note is silently overwritten.
- `flashcard_reviews`: `UNIQUE (user_id, deck_id, card_id)`, index `(user_id, next_review_at)` for «مرور امروز» due-item queries.
- `sync_operations`: `PRIMARY KEY (op_id)`, index `(user_id, server_seq)` for incremental `/sync/pull?cursor=...`.

---

## 4. Inventory of Existing Client Storage & Migration Risk Analysis

Verified directly across `src/` (29 distinct browser storage keys/groups). Notice that **existing JSON backup `schemaVersion: 1`** covers only 11 core keys and **misses** Chopra reading parts, Chopra flashcards/exams, Reader scroll progress, Frame2D autosave, Soil Lab runs, Fluids assessments, Fac10 progress, and Fac11 capstone briefs.

| # | Storage Key(s) | Exact Source File(s) | In JSON v1 Backup? | Sync Policy | Migration Risk & Mitigation |
|---|---|---|---|---|---|
| 1 | `mecmovies_completed_v1` | `src/App.tsx:120`, `safe_storage.ts` | Yes | **Consent-Migrated** (`lesson_progress`) | Legacy module IDs (`m01_...`) differ from `f*_` lesson IDs → store `content_kind='module'`, never drop unknown IDs; report skipped invalid IDs cleanly. |
| 2 | `mecmovies_saved_v1` | `src/App.tsx:121`, `SavedLibraryView.tsx` | Yes | **Consent-Migrated** (`lesson_bookmarks`) | Explicit `set_state` upsert with `content_kind='module'`; avoids toggle flip on retry. |
| 3 | `mecmovies_solved_problems_v1` | `src/App.tsx:951,1003` | Yes | **Consent-Migrated** (`exam_attempts` / practice) | Self-reported local solves → tag `source='local_import'`, never displayed as official exam grade. |
| 4 | `mecmovies_exam_history_v1` | `src/App.tsx:952,1004`, `safe_storage.ts` | Yes | **Consent-Migrated** (`exam_attempts`) | Duplicate re-imports could double-count history → compute deterministic attempt fingerprint `(exam_id, attempted_at, score, total)` inside `import_batches`. |
| 5 | `daneshkade_completed_lessons_v1` | `src/lib/study_progress.ts:10`, `App.tsx:1007` | Yes | **Consent-Migrated** (`lesson_progress`) | Must only represent explicit student completion (`status='completed'`), separate from visiting a lesson or reading part 3/6. |
| 6 | `daneshkade_study_bookmarks_v1` + legacy `daneshkade_fac03_bookmarks`, `daneshkade_fac04_bookmarks` | `study_progress.ts:8,12,15`, `HighwayCoreHub.tsx:53` | Yes (merged) | **Consent-Migrated** (`lesson_bookmarks`) | Legacy fac03/fac04 mirrors can diverge from unified key → read union, deduplicate by `lessonId`, never delete source keys automatically. |
| 7 | `daneshkade_study_notes_v1` + legacy `daneshkade_fac03_notes`, `daneshkade_fac04_notes` | `study_progress.ts:9,13,16`, `HighwayCoreHub.tsx:54` | Yes (merged) | **Consent-Migrated** (`lesson_notes`) | **High Risk:** Legacy key could overwrite newer unified note or remote note → apply unified over legacy locally; against server, preserve both versions (`conflict_parent_id`) if texts differ. |
| 8 | `daneshkade_last_lesson_v1` + legacy `daneshkade_fac03_last_lesson`, `daneshkade_fac04_last_lesson` | `study_progress.ts:11,14,17`, `GeotechCoreHub.tsx:126` | Yes (unified) | **Consent-Migrated** (`study_positions`) | Missing timestamp in old `{facultyId, lessonId}` object → import with `last_studied_at = imported_at` only if server has no newer active position (prevents old device pulling user backward). |
| 9 | `daneshkade_math_mastery_v1` | `study_progress.ts:18`, `App.tsx:942` | Yes | **Consent-Migrated** (`exam_attempts` + profile) | Self-placed track recommendation; tag `source='local_import'`. |
| 10 | `omran_reader_bookmarks_v1` | `reader_mode_engine.ts:94`, `App.tsx:943` | Yes | **Consent-Migrated** (`lesson_bookmarks`) | Contains `docId`, `headingId`, `scrollY`, `progressPct` → validate bounds (`0..100`) and cap list (`<=120`). |
| 11 | `daneshkade_english_state_v1` | `src/lib/english/english_progress.ts:24`, `App.tsx:944` | Yes | **Consent-Migrated** (`lesson_progress` + `flashcard_reviews` + `exam_attempts`) | Nested composite object (CEFR lessons, SM-2 cards, M.Sc. 1264 attempts) → normalize into typed tables during Phase 5/7 import; reject malformed subfields with clear partial report. |
| 12 | `chopra:reading-part:v1:<chapter>` | `src/components/chopra/ChapterReading.tsx:107` | **No** | **Consent-Migrated** (`study_positions.section_key`) | Dynamic per-chapter key (`1..8+`); missed by JSON v1 backup → explicitly scan prefix `chopra:reading-part:v1:` in preview modal and map to `f7_ch0X` without marking parts completed. |
| 13 | `civil_uni_chopra_flashcards_v1` | `src/components/chopra/ChopraStudyPackStudio.tsx:41` | **No** | **Consent-Migrated** (`flashcard_reviews`) | Feeds «مرور امروز» due cards; validate card IDs and due dates. |
| 14 | `civil_uni_chopra_exam_scores_v1` | `src/components/chopra/ChopraStudyPackStudio.tsx:42` | **No** | **Consent-Migrated** (`exam_attempts`) | Stores latest score map without full per-attempt log → import as tagged `source='local_import'` baseline; Phase 7 records each live attempt independently. |
| 15 | `omran_reader_progress_v1` | `src/lib/reader_mode_engine.ts:93` | **No** | **Consent-Migrated** (`study_positions`) | Map of `docId -> {scrollY, progressPct, updatedAt}`; `scrollY` is viewport-dependent so sync `progressPct` + `updatedAt`, keep pixel `scrollY` local-only. |
| 16 | `daneshkade_fluids_assessment_v1` | `src/lib/fluids/fluid_assessment_engine.ts:16` | **No** | **Consent-Migrated** (`exam_attempts`, Phase 7) | Already has pure defensive sanitizer; map sanitized attempts to `exam_attempts`. |
| 17 | `daneshkade_fac10_reviewed_sources_v1`, `daneshkade_fac10_completed_workshops_v1`, `daneshkade_fac10_portfolio_v1`, `daneshkade_fac10_software_proficiency_v1` | `src/lib/construction/fac10_progress.ts:33-40` | **No** | **Consent-Migrated** (Phase 7/8) | Keep `fac10_active_role_v1` & `fac10_assistant_v1` local-only; migrate explicit completion/portfolio only on opt-in. |
| 18 | `civil_uni_frame2d_autosave_v1` | `src/lib/structural/frame2d_utils.ts:18` | **No** | **Phase 8 Opt-In** (`saved_projects`) | Large structural JSON; autosave stays local until user explicitly saves to cloud with schema validation + size limit (e.g., `<= 256 KB`). |
| 19 | `omran.soil-lab.v1` | `src/components/soil-lab/useLab.ts:7` | **No** | **Phase 8+ Opt-In** (`saved_projects`) | Add only after Frame2D cloud save/reopen is proven end-to-end; preserve zero interference with Lane A 3D Soil Lab. |
| 20 | `fac11_capstone_brief_v1` | `src/components/fac11/CoastalCrossingCapstoneStudio.tsx:22` | **No** | **Phase 8+ Opt-In** (`saved_projects`) | Keep Faculty 11 local persistence untouched until Phase 8 opt-in. |
| 21 | `mecmovies_lang_mode_v1`, `mecmovies_theme_v1`, `omran_reader_settings_v1`, `civil_uni_chopra_studio_v1` | `App.tsx:122-123`, `reader_mode_engine.ts:92`, `chopra_dynamics_engine.ts:2694` | **No** | **Local-Only** (device UI & transient simulator knobs) | Never auto-overridden by remote device; theme/lang may optionally sync as explicit profile preference later. |
| 22 | `omran_chunk_reload_ts` (`sessionStorage`), storage probe key | `src/platform/lazy_import.ts:3`, `safe_storage.ts:62` | **No** | **Never Collect** | Pure browser runtime resilience guard; must never leave the device. |

> **Consent & Multi-User Isolation Rule:** Signing in NEVER automatically uploads guest `localStorage`. On first sign-in (if local data exists), the UI shows the target account email + item counts by category with 3 choices: **«انتقال انتخاب‌شده‌ها»**, **«فعلاً نه»**, and **«دریافت پشتیبان»**. Guest keys remain untouched unless the user explicitly exports/clears them. Authenticated client cache & pending sync queues are strictly keyed by `userId` and wiped/locked on logout or account switch (with warning + retry + safe export if unsynced ops remain).

---

## 5. Hidden External Dependencies & Deployment Audit

| Finding | Location | Risk | Planned Resolution |
|---|---|---|---|
| **Dynamic Google Fonts Injection** | `src/components/reader/AcademicReaderContext.tsx:93–101` & `src/lib/reader_mode_engine.ts:111–200` | Although `index.html` is 100% self-hosted (`Vazirmatn-Variable.woff2`), switching Reader Mode font to `estedad`, `noto_arabic`, `literata`, `source_serif`, or `jakarta` injects `<link href="https://fonts.googleapis.com/css2?...">` — leaking user visits to Google and failing when Google is blocked. | Remove `fonts.googleapis.com` injection in Phase 2/4; map reader font presets strictly to self-hosted licensed `.woff2` files in `public/fonts/` and clean system serif/sans stacks. |
| **Static-Only `netlify.toml`** | `netlify.toml` (`publish = "dist"`, `/* -> /index.html 200`) | Publishing `dist/` statically does **not** run Express `server.ts`, `/api/v1/*`, or PostgreSQL. | Keep `dist/` static build working cleanly in Guest-only mode (`AUTH_ENABLED=false` / graceful API absence). Provide Docker Compose + Nginx/Caddy + Node 22 systemd/container reference deployment for full single-domain VPS production. |
| **Express Cache & SPA Catch-All Ordering** | `server.ts:75–154` (`compressedCache`), `server.ts:379, 449` (`app.get('*', ...)`) | If `/api/v1/*` were mounted after `vite.middlewares` or `app.get('*')`, unknown API routes would return `index.html` (`200 OK`) or private responses could enter shared `compressedCache`. | Mount `/api/v1/*` **before** static/Vite/catch-all; bypass `compressedCache`; return JSON `404` for any unmatched `/api/*`; enforce `Cache-Control: private, no-store` + `Vary: Cookie` on all `/api/v1/*` private routes. |
| **External Podcast Media Hosts** | `src/platform/media_resolver.ts`, `src/lib/chopra/chopra_ch01_audio.ts` | External GitHub/jsDelivr podcast hosts occasionally fail TLS/CDN in restricted networks (already mitigated by Codex's `localAudioUrl` fallback). | Preserve existing player and local fallback untouched; never send student auth cookies or PII to external media hosts; save only `media_position_sec` (seconds) in PostgreSQL. |
| **No Other Analytics/Auth Trackers** | Grep across `src/` & `index.html` | Confirmed zero Firebase, Google Analytics, reCAPTCHA, or third-party auth SDKs currently in repo. | Keep zero third-party telemetry; add an automated guard test in Phase 2/11 verifying zero external tracker/Google-Font runtime requests. |

---

## 6. Initial `/api/v1` HTTP Contract & Security Baseline

### 6.1 Conventions
- **Base Path:** `/api/v1` (existing public `/api/chapters`, `/healthz`, `/readyz`, and SPA routes remain untouched).
- **Content-Type:** `application/json; charset=utf-8` with strict runtime schema validation (e.g., Zod in `backend/`).
- **Cache Policy:** All `/api/v1/*` authenticated/private endpoints emit `Cache-Control: private, no-store`, `Pragma: no-cache`, and `Vary: Cookie`.
- **Standard Error Envelope (also returned on unknown `/api/*` as `404`):**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Human-readable message",
      "requestId": "req_01J...",
      "details": [{ "field": "email", "reason": "invalid_format" }]
    }
  }
  ```
- **Pagination:** Keyset/cursor pagination (`?limit=20&cursor=<opaque>`) returning `{ "items": [...], "nextCursor": "..." | null }`.
- **Rate Limiting:** Multi-instance safe (PostgreSQL-backed sliding window or reverse-proxy + DB bucket for auth endpoints): strict limits on `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/verify-email` with generic anti-enumeration responses.
- **Session & CSRF Defense:**
  - Server-side opaque session ID stored hashed (`SHA-256`) in `user_sessions`, delivered exclusively via `Set-Cookie: omran_sid=...; HttpOnly; Secure (in prod); SameSite=Lax; Path=/`. Never in `localStorage`.
  - Session rotation on login, password change, and privilege elevation.
  - All state-changing methods (`POST`, `PUT`, `PATCH`, `DELETE`) verify `Origin`/`Referer` allowlist **plus** CSRF token (`X-CSRF-Token` bound to session).
  - Password hashing: **Argon2id** (RFC 9106 recommended parameters, memory-hard).

### 6.2 Endpoint Surface (Phased Rollout)

| Phase | Method & Path | Purpose & Key Semantics |
|---|---|---|
| **P2** | `GET /api/v1/health` | Process liveness (`200 OK`, zero DB query, zero secrets). |
| **P2** | `GET /api/v1/ready` | PostgreSQL connectivity + migration-head readiness (`200` / `503`). |
| **P3** | `POST /api/v1/auth/register` | Create account (Argon2id), send verification link via SMTP; generic anti-enumeration response. |
| **P3** | `POST /api/v1/auth/verify-email` | Consume single-use hashed verification token. |
| **P3** | `POST /api/v1/auth/login` | Verify Argon2id password, rotate/issue `HttpOnly` session cookie + CSRF token. |
| **P3** | `POST /api/v1/auth/logout` | Revoke current server session & clear cookie. |
| **P3** | `POST /api/v1/auth/logout-all` | Revoke all active sessions for `session.userId`. |
| **P3** | `POST /api/v1/auth/forgot-password` / `reset-password` | Short-lived single-use hashed reset token; revokes all prior sessions on reset. |
| **P3** | `GET /api/v1/me` · `PATCH /api/v1/me` | Minimal profile (`displayName`, `preferredLang`, `preferredTheme`) & active sessions list (`GET /api/v1/me/sessions`). |
| **P4** | `GET /api/v1/dashboard/summary` | Lightweight summary for «میز مطالعهٔ من» (active resume item, explicit course progress denominators, due review count, recent notes/exams) — **no 13-faculty full catalog load**. |
| **P4** | `PUT /api/v1/learning/progress/:contentId` | Explicit idempotent state set (`in_progress` / `completed`), never a blind toggle. |
| **P4** | `PUT /api/v1/learning/positions/:contentId` | Update reading part / reader pct / podcast timestamp with monotonic/confirmed timestamp rule. |
| **P5** | `GET /api/v1/library/items` | Paginated bookmarks & notes with Persian-normalized search (`?q=&faculty=&kind=`). |
| **P5** | `PUT /api/v1/library/bookmarks/:contentId` · `PUT /api/v1/library/notes/:contentId` | Explicit set/delete (tombstoned); notes support optimistic `expectedVersion` and conflict-copy preservation. |
| **P5** | `POST /api/v1/imports/backup-v1/preview` · `POST /api/v1/imports/backup-v1/commit` | Preview counts & target account first; transactional idempotent import with partial error report & safe rollback (`POST /api/v1/imports/:batchId/rollback`). |
| **P6** | `POST /api/v1/sync/push` · `GET /api/v1/sync/pull?cursor=` | Batch idempotent client operations (`op_id`), server-assigned `server_seq` cursor, explicit conflict payloads. |
| **P7** | `GET /api/v1/reviews/today` · `POST /api/v1/reviews/flashcards/:cardId` · `POST /api/v1/assessments/attempts` | Due flashcards + real wrong-answer review queue (with selection reason) and independent exam attempt log. |
| **P8** | `GET/POST/PUT/DELETE /api/v1/projects/:id` | Schema-validated, size-capped Frame2D (first) and subsequent opt-in lab artifacts. |
| **P9** | `POST /api/v1/account/export` · `POST /api/v1/account/delete` | Versioned portable export (zero hashes/tokens/sessions/secrets) & password-confirmed deletion with tombstone recording. |

---

## 7. Dashboard UI Architecture («میز مطالعهٔ من»)

- **Route:** `/dashboard` integrated with `src/lib/hash_route.ts` (History API + `#dashboard` fallback), lazy-loaded via `lazyWithRetry`, keeping `/saved`, `/faculties`, back navigation, and public home intact.
- **Entry Points:** Desktop header link/tab inside `AppHeader.tsx`; mobile entry via header or `MobileNavDock.tsx` «بیشتر» sheet without crowding the 4-slot bottom dock or colliding with bottom bar padding.
- **Progress Transparency Rule:** Every progress bar displays exact fraction (`تکمیل‌شده از کل`, e.g., `۳ از ۸ فصل تکمیل‌شده`) and distinguishes **visited reading section** (`بخش ۳ از ۶`) from **explicitly completed lessons**. Activity, self-assessment score, and concept mastery are never merged into a fake composite percentage.
- **Interactive Prototype:** See [`docs/backend/dashboard-prototype.html`](./dashboard-prototype.html) for the standalone, zero-CDN, responsive mobile (`320–390px`) & desktop (`768–1440px`) prototype covering Returning Signed-In, Guest, Offline/Pending Queue, Fresh/Empty, Sync Conflict, and Session Expired states across Light/Dark/Sepia and `fa`/`bi`/`en`.
