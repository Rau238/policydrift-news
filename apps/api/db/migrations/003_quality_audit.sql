-- Final Phase: Data Quality, Head-of-State Review Queue, and Audit Logs

CREATE TABLE IF NOT EXISTS pending_updates (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  country_code CHAR(3) NOT NULL,
  field_name VARCHAR(80) NOT NULL,
  old_value LONGTEXT NULL,
  new_value LONGTEXT NOT NULL,
  source_url VARCHAR(512) NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_by VARCHAR(120) NULL,
  reviewed_at DATETIME NULL,
  INDEX idx_status_created (status, created_at),
  INDEX idx_country_field (country_code, field_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  country_code CHAR(3) NOT NULL,
  actor VARCHAR(120) NOT NULL,
  field_name VARCHAR(80) NOT NULL,
  old_value LONGTEXT NULL,
  new_value LONGTEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_country_created (country_code, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
