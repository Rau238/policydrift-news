-- Phase 2/3 Country Intelligence Dossier Expansion (Orders 6-10)
-- Adds 5 structured JSON columns to country_profiles:
-- 6. human_rights_governance
-- 7. bilateral_relations_matrix
-- 8. infrastructure_connectivity
-- 9. calendar_events
-- 10. alerts_watchlist

ALTER TABLE country_profiles
  ADD COLUMN IF NOT EXISTS human_rights_governance JSON NULL,
  ADD COLUMN IF NOT EXISTS bilateral_relations_matrix JSON NULL,
  ADD COLUMN IF NOT EXISTS infrastructure_connectivity JSON NULL,
  ADD COLUMN IF NOT EXISTS calendar_events JSON NULL,
  ADD COLUMN IF NOT EXISTS alerts_watchlist JSON NULL;
