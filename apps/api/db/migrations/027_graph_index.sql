-- Migration 027: Internal Graph Index (idempotent)
-- MariaDB/MySQL compatible helper table for entry_relations
CREATE TABLE IF NOT EXISTS entry_relations (
  entry_id BIGINT NOT NULL,
  related_entry_id BIGINT NOT NULL,
  relation VARCHAR(32) NOT NULL DEFAULT 'related',
  link_type ENUM('related_event', 'cross_link') NOT NULL DEFAULT 'related_event',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (entry_id, related_entry_id, link_type),
  INDEX idx_related_entry (related_entry_id)
);
