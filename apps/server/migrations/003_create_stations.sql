CREATE TABLE IF NOT EXISTS stations (

  id CHAR(36) NOT NULL,
  name VARCHAR(150) NOT NULL,
  type ENUM('CHARGING','SWAPPING') NOT NULL,
  address_text VARCHAR(255) NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  location POINT NOT NULL SRID 4326,
  price_per_kwh DECIMAL(8,2) NULL,
  price_per_swap DECIMAL(8,2) NULL,
  is_online BOOLEAN NOT NULL DEFAULT TRUE,
  power_status ENUM('ON','OFF','LOAD_SHEDDING') NOT NULL DEFAULT 'ON',
  operator_name VARCHAR(120) NULL,
  contact_phone VARCHAR(16) NULL,
  opening_hours VARCHAR(120) NULL,
  amenities JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  SPATIAL INDEX sp_stations_location (location),
  KEY idx_stations_type (type),
  KEY idx_stations_power_status (power_status),
  KEY idx_stations_is_online (is_online)

) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;