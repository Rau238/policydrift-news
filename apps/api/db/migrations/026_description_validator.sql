-- Migration 026: Rich Description Schema Layer (idempotent)
ALTER TABLE country_section_entries
  ADD COLUMN IF NOT EXISTS payload_schema_version INT DEFAULT 1,
  ADD COLUMN IF NOT EXISTS validation_errors JSON NULL;
