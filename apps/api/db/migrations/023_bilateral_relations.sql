-- Phase 11: Idempotent migration for country_bilateral_relations
CREATE TABLE IF NOT EXISTS country_bilateral_relations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  country_a_code CHAR(3) NOT NULL,
  country_b_code CHAR(3) NOT NULL,
  relation_status ENUM('ally', 'partner', 'neutral', 'tense', 'hostile') NOT NULL DEFAULT 'neutral',
  key_disputes TEXT NULL,
  recent_visits TEXT NULL,
  embassy_presence TINYINT(1) NOT NULL DEFAULT 1,
  notes TEXT NULL,
  source_name VARCHAR(255) NULL,
  source_url VARCHAR(512) NULL,
  confidence ENUM('high', 'medium', 'low') DEFAULT 'medium',
  last_verified DATETIME NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bilateral_pair (country_a_code, country_b_code),
  INDEX idx_country_a (country_a_code),
  INDEX idx_country_b (country_b_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
