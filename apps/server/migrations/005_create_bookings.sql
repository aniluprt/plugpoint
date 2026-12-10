CREATE TABLE IF NOT EXISTS bookings (

  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  vehicle_id CHAR(36) NULL,
  station_id CHAR(36) NOT NULL,
  connector_id CHAR(36) NULL,
  status ENUM('RESERVED','ACTIVE','COMPLETED','CANCELLED','EXPIRED') NOT NULL DEFAULT 'RESERVED',
  reserved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  started_at TIMESTAMP NULL,
  ended_at TIMESTAMP NULL,
  energy_kwh DECIMAL(8,3) NULL,
  estimated_cost DECIMAL(10,2) NULL,
  total_cost DECIMAL(10,2) NULL,
  cancel_reason VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bookings_user (user_id),
  KEY idx_bookings_station (station_id),
  KEY idx_bookings_status (status),
  KEY idx_bookings_expires (expires_at),
  CONSTRAINT fk_bookings_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_vehicle
    FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_station
    FOREIGN KEY (station_id) REFERENCES stations (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_connector
    FOREIGN KEY (connector_id) REFERENCES station_connectors (id)
    ON DELETE SET NULL ON UPDATE CASCADE
)
 ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;