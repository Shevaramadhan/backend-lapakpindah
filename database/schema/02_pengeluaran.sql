CREATE TABLE IF NOT EXISTS location_fixed_costs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  location_id INT NOT NULL,
  description VARCHAR(150) NOT NULL,
  amount      INT NOT NULL,
  CONSTRAINT fk_fixed_costs_location FOREIGN KEY (location_id) REFERENCES locations (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS expenses (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  session_id         INT NOT NULL,
  description        VARCHAR(150) NOT NULL,
  amount             INT NOT NULL,
  category           VARCHAR(30) NOT NULL,
  receipt_photo_url  VARCHAR(255) NULL,
  is_fixed_cost      TINYINT(1) NOT NULL DEFAULT 0,
  recorded_at        DATETIME NOT NULL,
  CONSTRAINT fk_expenses_session FOREIGN KEY (session_id) REFERENCES sales_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS expense_limits (
  session_id   INT PRIMARY KEY,
  limit_amount INT NOT NULL,
  CONSTRAINT fk_limits_session FOREIGN KEY (session_id) REFERENCES sales_sessions (id) ON DELETE CASCADE
) ENGINE=InnoDB;
