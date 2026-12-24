CREATE TABLE IF NOT EXISTS journey_states (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  server_seq BIGINT NOT NULL DEFAULT 1,
  progress_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journey_attempts (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  slot INTEGER NOT NULL,
  ok BOOLEAN NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('lesson', 'placement', 'review', 'sprint')),
  answered_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, attempt_id)
);

CREATE TABLE IF NOT EXISTS journey_guest_migrations (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  migration_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, migration_id)
);
