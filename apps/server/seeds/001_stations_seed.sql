INSERT INTO stations
  (id, name, type, address_text, latitude, longitude, location,
   price_per_kwh, price_per_swap, is_online, power_status,
   operator_name, contact_phone, opening_hours, amenities)
VALUES
  (UUID(), 'NEA Charging Hub - Balaju', 'CHARGING',
   'Balaju Industrial Area, Kathmandu',
   27.7354000, 85.3050000, ST_SRID(POINT(85.3050000, 27.7354000), 4326),
   15.50, NULL, TRUE, 'ON',
   'NEA', '+97714000000', '24/7',
   JSON_OBJECT('parking', TRUE, 'restroom', TRUE, 'cafe', FALSE)),

  (UUID(), 'NEA Charging Hub - Mahalaxmi', 'CHARGING',
   'Mahalaxmi, Lalitpur',
   27.6667000, 85.3167000, ST_SRID(POINT(85.3167000, 27.6667000), 4326),
   15.50, NULL, TRUE, 'ON',
   'NEA', '+97714000000', '06:00-22:00',
   JSON_OBJECT('parking', TRUE, 'restroom', FALSE, 'cafe', FALSE)),

  (UUID(), 'Bhatbhateni EV Point - Naxal', 'CHARGING',
   'Bhatbhateni Supermarket, Naxal, Kathmandu',
   27.7167000, 85.3333000, ST_SRID(POINT(85.3333000, 27.7167000), 4326),
   18.00, NULL, TRUE, 'ON',
   'Bhatbhateni Group', '+97714440000', '09:00-21:00',
   JSON_OBJECT('parking', TRUE, 'restroom', TRUE, 'cafe', TRUE)),

  (UUID(), 'Yadea Swap Hub - Baneshwor', 'SWAPPING',
   'New Baneshwor, Kathmandu',
   27.6894000, 85.3425000, ST_SRID(POINT(85.3425000, 27.6894000), 4326),
   NULL, 120.00, TRUE, 'ON',
   'Yadea Nepal', '+97714000001', '08:00-20:00',
   JSON_OBJECT('parking', TRUE, 'restroom', FALSE, 'cafe', FALSE)),

  (UUID(), 'Safaa Tempo Swap - Kalanki', 'SWAPPING',
   'Kalanki Chowk, Kathmandu',
   27.6936000, 85.2819000, ST_SRID(POINT(85.2819000, 27.6936000), 4326),
   NULL, 80.00, TRUE, 'LOAD_SHEDDING',
   'Safaa Tempo', '+97714000002', '06:00-19:00',
   JSON_OBJECT('parking', FALSE, 'restroom', FALSE, 'cafe', FALSE)),



  (UUID(), 'Kurintar Charger', 'CHARGING',
   'Kurintar Bazaar, Chitwan (near cable car)',
   27.8694000, 84.7500000, ST_SRID(POINT(84.7500000, 27.8694000), 4326),
   16.00, NULL, TRUE, 'ON',
   'Private', '+9779800000001', '07:00-21:00',
   JSON_OBJECT('parking', TRUE, 'restroom', TRUE, 'cafe', TRUE)),

  (UUID(), 'Malekhu EV Point', 'CHARGING',
   'Malekhu, Dhading (fish market area)',
   27.8514000, 84.8997000, ST_SRID(POINT(84.8997000, 27.8514000), 4326),
   16.00, NULL, TRUE, 'ON',
   'Private', '+9779800000002', '07:00-20:00',
   JSON_OBJECT('parking', TRUE, 'restroom', FALSE, 'cafe', TRUE)),

  (UUID(), 'Mugling Charger', 'CHARGING',
   'Mugling Bazaar, Chitwan',
   27.8575000, 84.5561000, ST_SRID(POINT(84.5561000, 27.8575000), 4326),
   16.00, NULL, TRUE, 'OFF',
   'Private', '+9779800000003', '08:00-19:00',
   JSON_OBJECT('parking', TRUE, 'restroom', FALSE, 'cafe', FALSE)),

  (UUID(), 'Damauli Charger', 'CHARGING',
   'Damauli, Tanahun (Prithvi Highway)',
   27.9789000, 84.2878000, ST_SRID(POINT(84.2878000, 27.9789000), 4326),
   16.00, NULL, TRUE, 'ON',
   'Private', '+9779800000004', '07:00-20:00',
   JSON_OBJECT('parking', TRUE, 'restroom', TRUE, 'cafe', FALSE)),

  (UUID(), 'Pokhara Lakeside EV Hub', 'CHARGING',
   'Lakeside, Pokhara',
   28.2096000, 83.9856000, ST_SRID(POINT(83.9856000, 28.2096000), 4326),
   17.00, NULL, TRUE, 'ON',
   'Private', '+9779800000005', '24/7',
   JSON_OBJECT('parking', TRUE, 'restroom', TRUE, 'cafe', TRUE));



INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'CCS2', '2W,3W,4W', 'DC_FAST', 2, 2
FROM stations s WHERE s.name = 'NEA Charging Hub - Balaju';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'TYPE2', '2W,3W,4W', 'AC', 2, 2
FROM stations s WHERE s.name = 'NEA Charging Hub - Balaju';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'GBT', '2W,3W', 'AC', 3, 3
FROM stations s WHERE s.name = 'Yadea Swap Hub - Baneshwor';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'SWAP', '2W,3W', NULL, 10, 10
FROM stations s WHERE s.name = 'Yadea Swap Hub - Baneshwor';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'SWAP', '3W', NULL, 8, 8
FROM stations s WHERE s.name = 'Safaa Tempo Swap - Kalanki';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'CCS2', '2W,3W,4W', 'DC_FAST', 2, 2
FROM stations s WHERE s.name = 'Kurintar Charger';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'TYPE2', '2W,3W,4W', 'AC', 1, 1
FROM stations s WHERE s.name = 'Kurintar Charger';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'GBT', '2W,3W', 'AC', 2, 2
FROM stations s WHERE s.name = 'Malekhu EV Point';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'CCS2', '2W,3W,4W', 'DC_FAST', 2, 2
FROM stations s WHERE s.name = 'Mugling Charger';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'TYPE2', '2W,3W,4W', 'AC', 2, 2
FROM stations s WHERE s.name = 'Damauli Charger';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'CCS2', '2W,3W,4W', 'DC_FAST', 3, 3
FROM stations s WHERE s.name = 'Pokhara Lakeside EV Hub';

INSERT INTO station_connectors
  (id, station_id, connector_type, vehicle_types, charging_speed, total_units, available_units)
SELECT UUID(), s.id, 'TYPE2', '2W,3W,4W', 'AC', 2, 2
FROM stations s WHERE s.name = 'Pokhara Lakeside EV Hub';