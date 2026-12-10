-- MySQL initial bootstrap for PlugPoint (runs once when container starts)
-- Note: the docker-compose MySQL image already creates the DB + user
-- from the MYSQL_* env vars. This file only ensures settings.

ALTER DATABASE plugpoint
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Ensure the app user has full access to the plugpoint database
GRANT ALL PRIVILEGES ON plugpoint.* TO 'plugpoint'@'%';
FLUSH PRIVILEGES;
