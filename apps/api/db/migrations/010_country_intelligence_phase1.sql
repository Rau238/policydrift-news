-- Phase 1 Country Intelligence Dossier Expansion
-- Adds 5 structured JSON columns to country_profiles:
-- 1. risk_outlook
-- 2. demographics_society
-- 3. resources_environment
-- 4. energy_minerals
-- 5. tech_cyber_space

ALTER TABLE country_profiles
  ADD COLUMN IF NOT EXISTS risk_outlook JSON NULL,
  ADD COLUMN IF NOT EXISTS demographics_society JSON NULL,
  ADD COLUMN IF NOT EXISTS resources_environment JSON NULL,
  ADD COLUMN IF NOT EXISTS energy_minerals JSON NULL,
  ADD COLUMN IF NOT EXISTS tech_cyber_space JSON NULL;
