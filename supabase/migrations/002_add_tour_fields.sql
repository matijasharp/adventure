-- Migration 002: Add tour fields for full dashboard management
-- Adds: tagline, is_featured, description, bokun_synced_at, channels

ALTER TABLE tours
  ADD COLUMN IF NOT EXISTS tagline        TEXT         DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_featured    BOOLEAN      DEFAULT false,
  ADD COLUMN IF NOT EXISTS description    TEXT         DEFAULT '',
  ADD COLUMN IF NOT EXISTS bokun_synced_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS channels       JSONB        DEFAULT
    '{"getyourguide": false, "viator": false, "expedia": false, "airbnb": false, "klook": false}';

-- Index for featured tours (used on landing page to order tour cards)
CREATE INDEX IF NOT EXISTS tours_is_featured_idx ON tours (is_featured);
