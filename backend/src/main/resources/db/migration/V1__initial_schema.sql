CREATE TABLE IF NOT EXISTS food_requests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  request_code VARCHAR(32) NOT NULL UNIQUE,
  family_name VARCHAR(160) NOT NULL,
  family_size INT NOT NULL,
  urgency VARCHAR(24) NOT NULL,
  status VARCHAR(32) NOT NULL,
  dietary_needs VARCHAR(120),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_food_requests_status (status), INDEX idx_food_requests_urgency (urgency)
);

CREATE TABLE IF NOT EXISTS relief_camps (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(180) NOT NULL,
  location VARCHAR(180) NOT NULL,
  latitude DECIMAL(10,7), longitude DECIMAL(10,7),
  capacity INT NOT NULL, occupied INT NOT NULL DEFAULT 0,
  supplies_status VARCHAR(40) NOT NULL, status VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_relief_camps_status (status)
);

CREATE TABLE IF NOT EXISTS incidents (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL, place VARCHAR(180) NOT NULL,
  severity VARCHAR(24) NOT NULL, incident_type VARCHAR(40) NOT NULL,
  source VARCHAR(40) NOT NULL, latitude DECIMAL(10,7), longitude DECIMAL(10,7),
  verified_at TIMESTAMP NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_incidents_severity (severity), INDEX idx_incidents_type (incident_type)
);
