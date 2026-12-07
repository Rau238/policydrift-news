CREATE TABLE IF NOT EXISTS error_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_id VARCHAR(64),
  user_id BIGINT NULL,
  endpoint VARCHAR(500),
  method VARCHAR(10),
  status_code INT,
  error_code VARCHAR(80),
  message TEXT,
  stack TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_error_logs_created_at (created_at),
  INDEX idx_error_logs_error_code (error_code),
  INDEX idx_error_logs_user_id (user_id)
);
