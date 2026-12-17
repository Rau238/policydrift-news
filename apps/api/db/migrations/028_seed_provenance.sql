-- Phase S1: Seed provenance columns & indexes (idempotent)

ALTER TABLE country_section_entries
  ADD COLUMN IF NOT EXISTS source_published_at DATE NULL,
  ADD COLUMN IF NOT EXISTS source_type ENUM('official','ngo','media','leaked','academic') NULL,
  ADD COLUMN IF NOT EXISTS as_of DATE NULL,
  ADD COLUMN IF NOT EXISTS seeded BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_file VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS data_age_days INT NULL;

CREATE INDEX IF NOT EXISTS idx_cse_seeded ON country_section_entries (seeded);
CREATE INDEX IF NOT EXISTS idx_cse_seed_file ON country_section_entries (seed_file);
CREATE INDEX IF NOT EXISTS idx_cse_as_of ON country_section_entries (as_of);
