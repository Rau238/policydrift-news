-- Phase 4 Country Intelligence Dossier Expansion (Orders 11-16)
-- Adds 6 structured JSON columns to country_profiles:
-- 11. finance_investment
-- 12. legal_treaties
-- 13. culture_soft_power
-- 14. disinformation_influence
-- 15. health_pandemic
-- 16. sources_methodology

ALTER TABLE country_profiles
  ADD COLUMN IF NOT EXISTS finance_investment JSON NULL,
  ADD COLUMN IF NOT EXISTS legal_treaties JSON NULL,
  ADD COLUMN IF NOT EXISTS culture_soft_power JSON NULL,
  ADD COLUMN IF NOT EXISTS disinformation_influence JSON NULL,
  ADD COLUMN IF NOT EXISTS health_pandemic JSON NULL,
  ADD COLUMN IF NOT EXISTS sources_methodology JSON NULL;
