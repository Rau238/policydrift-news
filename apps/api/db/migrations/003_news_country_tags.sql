-- Phase 4: Add country_tags and generated lowercase index column to posts
ALTER TABLE posts ADD COLUMN IF NOT EXISTS country_tags VARCHAR(500) NULL;

ALTER TABLE posts
  ADD COLUMN IF NOT EXISTS country_tags_idx VARCHAR(500)
  GENERATED ALWAYS AS (LOWER(country_tags)) STORED;

CREATE INDEX IF NOT EXISTS idx_posts_country_tags ON posts(country_tags_idx);
