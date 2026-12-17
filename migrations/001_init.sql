-- Phase 1: 4-table schema (idempotent)

CREATE TABLE IF NOT EXISTS countries (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code CHAR(2) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  region VARCHAR(80) NULL,
  flag_url VARCHAR(500) NULL,
  overview TEXT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  tab_group VARCHAR(80) NOT NULL,
  icon VARCHAR(50) NOT NULL,
  color VARCHAR(30) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_data (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  country_code CHAR(2) NOT NULL,
  section_key VARCHAR(50) NOT NULL,
  headline VARCHAR(120) NOT NULL,
  summary VARCHAR(500) NULL,
  body TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  outlook TEXT NOT NULL,
  key_numbers JSON NULL,
  source_name VARCHAR(150) NOT NULL,
  source_url VARCHAR(500) NOT NULL,
  as_of DATE NOT NULL,
  confidence ENUM('verified','reported','estimated') NOT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cd_country_section_status (country_code, section_key, status),
  INDEX idx_cd_country_status (country_code, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id VARCHAR(64) NULL,
  action VARCHAR(30) NOT NULL,
  table_name VARCHAR(80) NOT NULL,
  record_id VARCHAR(128) NOT NULL,
  changed JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
