CREATE TABLE IF NOT EXISTS security_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  source ENUM('acled','gdelt','manual') DEFAULT 'manual',
  event_date DATE NOT NULL,
  country_code CHAR(3) NULL,
  region VARCHAR(100) NULL,
  event_type VARCHAR(100) NULL,
  actor1 VARCHAR(200) NULL,
  actor2 VARCHAR(200) NULL,
  fatalities INT DEFAULT 0,
  description TEXT NULL,
  source_url VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_security_date (event_date),
  INDEX idx_security_country_date (country_code, event_date),
  INDEX idx_security_region (region)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
