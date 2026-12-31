-- Migration 006: Comprehensive User Notifications & Admin Broadcasts (Standard PostgreSQL 16 LTS)

CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (
    category IN ('announcement', 'academic', 'exam', 'security', 'system')
  ),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (
    priority IN ('low', 'normal', 'high', 'urgent')
  ),
  title_fa TEXT NOT NULL CHECK (LENGTH(BTRIM(title_fa)) > 0),
  title_en TEXT NOT NULL DEFAULT '',
  body_fa TEXT NOT NULL CHECK (LENGTH(BTRIM(body_fa)) > 0),
  body_en TEXT NOT NULL DEFAULT '',
  action_route TEXT,
  action_label_fa TEXT,
  action_label_en TEXT,
  dedupe_key TEXT,
  batch_id UUID,
  sender_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  read_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_user_notifications_user_created
  ON user_notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_user_notifications_user_unread
  ON user_notifications (user_id, created_at DESC)
  WHERE read_at IS NULL AND archived_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_user_notifications_dedupe
  ON user_notifications (user_id, dedupe_key)
  WHERE dedupe_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_user_notifications_batch
  ON user_notifications (batch_id, created_at DESC)
  WHERE batch_id IS NOT NULL;
