CREATE TABLE IF NOT EXISTS locations (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  name       VARCHAR(100) NOT NULL,
  note       VARCHAR(255) NULL,
  latitude   DECIMAL(10, 7) NULL,
  longitude  DECIMAL(10, 7) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_locations_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sales_sessions (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  user_id             INT NOT NULL,
  location_id         INT NOT NULL,
  opened_at           DATETIME NOT NULL,
  planned_close_at    DATETIME NOT NULL,
  closed_at           DATETIME NULL,
  status              ENUM('aktif', 'selesai') NOT NULL DEFAULT 'aktif',
  limit_notified      TINYINT(1) NOT NULL DEFAULT 0,
  break_even_notified TINYINT(1) NOT NULL DEFAULT 0,
  active_user_id      INT AS (IF(status = 'aktif', user_id, NULL)) VIRTUAL,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_sessions_location FOREIGN KEY (location_id) REFERENCES locations (id) ON DELETE RESTRICT,
  UNIQUE KEY uq_one_active_session (active_user_id)
) ENGINE=InnoDB;
