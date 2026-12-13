CREATE TABLE IF NOT EXISTS profit_targets (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  location_id INT NOT NULL UNIQUE,
  amount      INT NOT NULL,
  CONSTRAINT fk_targets_location FOREIGN KEY (location_id) REFERENCES locations (id) ON DELETE CASCADE
) ENGINE=InnoDB;
