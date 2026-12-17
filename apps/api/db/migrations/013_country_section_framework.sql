-- Generic Country Section Framework
-- Idempotent migration: creates country_section_entries table if not exists

CREATE TABLE IF NOT EXISTS country_section_entries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  country_code CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  section_key VARCHAR(64) NOT NULL,
  payload JSON NOT NULL,
  source_name VARCHAR(200) NOT NULL,
  source_url VARCHAR(500) NOT NULL,
  confidence ENUM('verified', 'reported', 'estimated') NOT NULL DEFAULT 'reported',
  last_verified DATE NOT NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  created_by BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_country_section_status (country_code, section_key, status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
