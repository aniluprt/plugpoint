CREATE TABLE IF NOT EXISTS station_connectors (

  id CHAR(36) NOT NULL,
  station_id CHAR(36) NOT NULL,
  connector_type ENUM('TYPE2','CCS2','CHADEMO','GBT','SWAP') NOT NULL,
  vehicle_types SET('2W','3W','4W') NOT NULL,
  charging_speed ENUM('AC','DC_FAST') NULL,
  total_units INT NOT NULL DEFAULT 1,
  available_units INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_connectors_station (station_id),
  KEY idx_connectors_type (connector_type),
  CONSTRAINT fk_connectors_station
    FOREIGN KEY (station_id) REFERENCES stations (id)
    ON DELETE CASCADE ON UPDATE CASCADE

) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;