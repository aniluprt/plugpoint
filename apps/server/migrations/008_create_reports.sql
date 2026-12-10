CREATE TABLE IF NOT EXISTS reports (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  station_id CHAR(36) NOT NULL,
  issue_type ENUM('BROKEN_CHARGER','EMPTY_SWAP','POWER_OUTAGE','QUEUE_LONG','OTHER') NOT NULL,
  description TEXT NULL,
  photo_url VARCHAR(255) NULL,
  status ENUM('OPEN','RESOLVED') NOT NULL DEFAULT 'OPEN',
  resolved_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reports_station (station_id),
  KEY idx_reports_user (user_id),
  KEY idx_reports_status (status),
  KEY idx_reports_created (created_at),
  CONSTRAINT fk_reports_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reports_station
    FOREIGN KEY (station_id) REFERENCES stations (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;