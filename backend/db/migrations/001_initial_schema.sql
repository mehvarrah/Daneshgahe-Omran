-- Migration 001: Initial Daneshgahe Omran Core Schema (Standard PostgreSQL 16 LTS)
-- Zero vendor extensions required: uses built-in gen_random_uuid() and normalized lowercase email.

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL CHECK (email = LOWER(BTRIM(email)) AND POSITION('@' IN email) > 1),
  password_hash TEXT NOT NULL,
  email_verified_at TIMESTAMPTZ,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_users_email_lower ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash BYTEA NOT NULL UNIQUE,
  device_label TEXT NOT NULL DEFAULT '',
  ip_prefix TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_user_sessions_user_active
  ON user_sessions (user_id, expires_at)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS auth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('email_verify', 'password_reset')),
  token_hash BYTEA NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_auth_tokens_user_purpose
  ON auth_tokens (user_id, purpose, expires_at)
  WHERE used_at IS NULL;

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  preferred_lang TEXT NOT NULL DEFAULT 'fa' CHECK (preferred_lang IN ('fa', 'bi', 'en')),
  preferred_theme TEXT NOT NULL DEFAULT 'light' CHECK (preferred_theme IN ('light', 'dark', 'sepia')),
  active_faculty_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_kind TEXT NOT NULL CHECK (content_kind IN ('lesson', 'chapter', 'module', 'eng_studio')),
  content_id TEXT NOT NULL CHECK (LENGTH(BTRIM(content_id)) > 0),
  faculty_id TEXT NOT NULL CHECK (LENGTH(BTRIM(faculty_id)) > 0),
  content_version TEXT NOT NULL DEFAULT '1',
  status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed')),
  completion_source TEXT NOT NULL DEFAULT 'explicit_user'
    CHECK (completion_source IN ('explicit_user', 'local_import')),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, content_kind, content_id)
);

CREATE INDEX IF NOT EXISTS ix_lesson_progress_user_faculty_status
  ON lesson_progress (user_id, faculty_id, status);

CREATE TABLE IF NOT EXISTS study_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_id TEXT NOT NULL CHECK (LENGTH(BTRIM(content_id)) > 0),
  faculty_id TEXT NOT NULL CHECK (LENGTH(BTRIM(faculty_id)) > 0),
  section_key TEXT NOT NULL DEFAULT '',
  section_index SMALLINT CHECK (section_index IS NULL OR section_index >= 1),
  section_total SMALLINT CHECK (section_total IS NULL OR section_total >= 1),
  reader_progress_pct SMALLINT NOT NULL DEFAULT 0 CHECK (reader_progress_pct BETWEEN 0 AND 100),
  media_position_sec INTEGER NOT NULL DEFAULT 0 CHECK (media_position_sec >= 0),
  content_version TEXT NOT NULL DEFAULT '1',
  server_seq BIGINT NOT NULL DEFAULT 0,
  last_studied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, content_id)
);

CREATE INDEX IF NOT EXISTS ix_study_positions_user_recent
  ON study_positions (user_id, last_studied_at DESC);

CREATE TABLE IF NOT EXISTS lesson_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_kind TEXT NOT NULL CHECK (content_kind IN ('lesson', 'module', 'reader_anchor')),
  content_id TEXT NOT NULL CHECK (LENGTH(BTRIM(content_id)) > 0),
  anchor_id TEXT NOT NULL DEFAULT '',
  label TEXT NOT NULL DEFAULT '',
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, content_kind, content_id, anchor_id)
);

CREATE INDEX IF NOT EXISTS ix_lesson_bookmarks_user_active
  ON lesson_bookmarks (user_id, updated_at DESC)
  WHERE is_deleted = FALSE;

CREATE TABLE IF NOT EXISTS lesson_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_id TEXT NOT NULL CHECK (LENGTH(BTRIM(content_id)) > 0),
  body TEXT NOT NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  conflict_parent_id UUID REFERENCES lesson_notes(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_lesson_notes_user_primary_active
  ON lesson_notes (user_id, content_id)
  WHERE is_deleted = FALSE AND conflict_parent_id IS NULL;

CREATE INDEX IF NOT EXISTS ix_lesson_notes_user_recent
  ON lesson_notes (user_id, updated_at DESC)
  WHERE is_deleted = FALSE;

CREATE TABLE IF NOT EXISTS flashcard_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  deck_id TEXT NOT NULL CHECK (LENGTH(BTRIM(deck_id)) > 0),
  card_id TEXT NOT NULL CHECK (LENGTH(BTRIM(card_id)) > 0),
  ease_factor REAL NOT NULL DEFAULT 2.5 CHECK (ease_factor >= 1.3),
  interval_days INTEGER NOT NULL DEFAULT 0 CHECK (interval_days >= 0),
  repetitions INTEGER NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  lapses INTEGER NOT NULL DEFAULT 0 CHECK (lapses >= 0),
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  UNIQUE (user_id, deck_id, card_id)
);

CREATE INDEX IF NOT EXISTS ix_flashcard_reviews_user_due
  ON flashcard_reviews (user_id, next_review_at ASC);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_kind TEXT NOT NULL CHECK (
    exam_kind IN ('chopra_quiz', 'mecmovies_exam', 'math_placement', 'fluids', 'english_1264', 'practice')
  ),
  exam_id TEXT NOT NULL CHECK (LENGTH(BTRIM(exam_id)) > 0),
  source TEXT NOT NULL DEFAULT 'live_attempt' CHECK (source IN ('live_attempt', 'local_import')),
  score INTEGER NOT NULL CHECK (score >= 0),
  total INTEGER NOT NULL CHECK (total >= 1 AND score <= total),
  wrong_question_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  fingerprint TEXT,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_exam_attempts_import_fingerprint
  ON exam_attempts (user_id, fingerprint)
  WHERE fingerprint IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_exam_attempts_user_recent
  ON exam_attempts (user_id, attempted_at DESC);

CREATE TABLE IF NOT EXISTS saved_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_kind TEXT NOT NULL CHECK (project_kind IN ('frame2d', 'soil_lab', 'fac11_capstone')),
  title TEXT NOT NULL CHECK (LENGTH(BTRIM(title)) > 0),
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK (schema_version >= 1),
  size_bytes INTEGER NOT NULL CHECK (size_bytes >= 0 AND size_bytes <= 524288),
  payload_json JSONB NOT NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_saved_projects_user_kind
  ON saved_projects (user_id, project_kind, updated_at DESC)
  WHERE is_deleted = FALSE;

CREATE SEQUENCE IF NOT EXISTS sync_server_seq START 1 INCREMENT 1;

CREATE TABLE IF NOT EXISTS sync_operations (
  op_id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  server_seq BIGINT NOT NULL UNIQUE DEFAULT nextval('sync_server_seq'),
  entity_type TEXT NOT NULL,
  entity_key TEXT NOT NULL,
  op_kind TEXT NOT NULL CHECK (op_kind IN ('set_state', 'upsert', 'delete')),
  status TEXT NOT NULL CHECK (status IN ('applied', 'conflict', 'rejected')),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_sync_operations_user_cursor
  ON sync_operations (user_id, server_seq ASC);

CREATE TABLE IF NOT EXISTS import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_kind TEXT NOT NULL CHECK (source_kind IN ('guest_local_storage', 'json_backup_v1')),
  payload_sha256 TEXT NOT NULL,
  summary_counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('previewed', 'committed', 'rolled_back')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_import_batches_user_recent
  ON import_batches (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('ok', 'denied', 'error')),
  metadata_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_audit_logs_actor_recent
  ON audit_logs (actor_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS deleted_account_tombstones (
  user_id_hash BYTEA PRIMARY KEY,
  email_hash BYTEA NOT NULL,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_deleted_account_tombstones_email
  ON deleted_account_tombstones (email_hash);
