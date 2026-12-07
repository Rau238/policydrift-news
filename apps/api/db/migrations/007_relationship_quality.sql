-- Phase 6.6: Relationship Data Quality, Completeness Backfill, and Warnings

CREATE TABLE IF NOT EXISTS data_quality_warnings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Backfill data_completeness across all rows of country_relationships
-- (non-empty among 8 dimension JSON columns) / 8 * 100, rounded
UPDATE country_relationships
SET data_completeness = ROUND(
  (
    (CASE WHEN diplomatic_relations IS NOT NULL AND JSON_LENGTH(diplomatic_relations) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN strategic_partnership IS NOT NULL AND JSON_LENGTH(strategic_partnership) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN defence_cooperation IS NOT NULL AND JSON_LENGTH(defence_cooperation) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN trade_relations IS NOT NULL AND JSON_LENGTH(trade_relations) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN border_disputes IS NOT NULL AND JSON_LENGTH(border_disputes) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN political_tensions IS NOT NULL AND JSON_LENGTH(political_tensions) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN treaties IS NOT NULL AND JSON_LENGTH(treaties) > 0 THEN 1 ELSE 0 END) +
    (CASE WHEN historical_developments IS NOT NULL AND JSON_LENGTH(historical_developments) > 0 THEN 1 ELSE 0 END)
  ) / 8 * 100
);
