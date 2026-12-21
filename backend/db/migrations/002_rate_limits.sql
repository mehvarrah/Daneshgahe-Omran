-- Migration 002: Multi-Instance Safe Rate-Limit Buckets (Standard PostgreSQL 16)
-- Keeps rate-limit counters in PostgreSQL rather than single-process RAM so multiple API instances share limits.

CREATE TABLE IF NOT EXISTS rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 1 CHECK (hit_count >= 1),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_rate_limit_buckets_expires
  ON rate_limit_buckets (expires_at ASC);
