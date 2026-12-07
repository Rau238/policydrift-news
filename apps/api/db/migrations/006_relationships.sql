-- Phase 6.1: Country Relationships Schema
-- MariaDB 10.11.8

CREATE TABLE IF NOT EXISTS country_relationships (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  country_a CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  country_b CHAR(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  status ENUM('allied','friendly','neutral','tense','hostile','at_war') DEFAULT 'neutral',
  relationship_summary LONGTEXT,
  diplomatic_relations JSON,
  strategic_partnership JSON,
  defence_cooperation JSON,
  trade_relations JSON,
  border_disputes JSON,
  political_tensions JSON,
  treaties JSON,
  historical_developments JSON,
  data_completeness TINYINT DEFAULT 0,
  updated_by BIGINT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pair (country_a, country_b),
  CONSTRAINT chk_pair_order CHECK (country_a < country_b),
  FOREIGN KEY (country_a) REFERENCES countries(code) ON DELETE CASCADE,
  FOREIGN KEY (country_b) REFERENCES countries(code) ON DELETE CASCADE,
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_relationship_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  relationship_id BIGINT NOT NULL,
  event_date DATE,
  year INT,
  category ENUM('diplomatic','defence','trade','border','treaty','conflict','summit','other'),
  title VARCHAR(300),
  description TEXT,
  source_url VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (relationship_id) REFERENCES country_relationships(id) ON DELETE CASCADE,
  INDEX idx_rel_date (relationship_id, event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS country_relationship_metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  relationship_id BIGINT NOT NULL,
  year INT,
  bilateral_trade_usd BIGINT,
  arms_transfers_usd BIGINT,
  diplomatic_visits INT,
  joint_exercises INT,
  UN_vote_alignment_pct DECIMAL(5,2),
  FOREIGN KEY (relationship_id) REFERENCES country_relationships(id) ON DELETE CASCADE,
  UNIQUE KEY uq_rel_year (relationship_id, year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE news ADD COLUMN IF NOT EXISTS relationship_tags VARCHAR(255) NULL;
CREATE INDEX IF NOT EXISTS idx_news_rel_tags ON news(relationship_tags);
