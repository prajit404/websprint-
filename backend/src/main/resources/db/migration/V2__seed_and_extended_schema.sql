-- V2: Extended ReliefHub MySQL Schema + Seed Data

CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(40) NOT NULL,
  phone VARCHAR(32),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

CREATE TABLE IF NOT EXISTS restaurants (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(180) NOT NULL,
  location VARCHAR(180) NOT NULL,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  daily_capacity INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  owner_user_id BIGINT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_restaurants_owner FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_restaurants_status (status)
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  restaurant_id BIGINT NULL,
  item_name VARCHAR(160) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(32) NOT NULL DEFAULT 'packs',
  available BOOLEAN NOT NULL DEFAULT TRUE,
  prep_time_minutes INT NOT NULL DEFAULT 15,
  freshness_status VARCHAR(80),
  dietary_tags VARCHAR(160),
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inventory_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE SET NULL,
  INDEX idx_inventory_available (available)
);

CREATE TABLE IF NOT EXISTS volunteers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NULL,
  vehicle_type VARCHAR(60),
  capacity_kits INT NOT NULL DEFAULT 20,
  status VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE',
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_volunteers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_volunteers_status (status)
);

CREATE TABLE IF NOT EXISTS deliveries (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  delivery_code VARCHAR(32) NOT NULL UNIQUE,
  food_request_id BIGINT NOT NULL,
  restaurant_id BIGINT NULL,
  volunteer_id BIGINT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ASSIGNED',
  dispatched_at TIMESTAMP NULL,
  delivered_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_deliveries_request FOREIGN KEY (food_request_id) REFERENCES food_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_deliveries_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE SET NULL,
  CONSTRAINT fk_deliveries_volunteer FOREIGN KEY (volunteer_id) REFERENCES volunteers(id) ON DELETE SET NULL,
  INDEX idx_deliveries_status (status)
);

CREATE TABLE IF NOT EXISTS donations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  donation_code VARCHAR(32) NOT NULL UNIQUE,
  donor_name VARCHAR(160) NOT NULL,
  donor_user_id BIGINT NULL,
  category VARCHAR(64) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_donations_user FOREIGN KEY (donor_user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_donations_category (category)
);

CREATE TABLE IF NOT EXISTS road_reports (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  road_name VARCHAR(180) NOT NULL,
  road_condition VARCHAR(40) NOT NULL,
  reported_by VARCHAR(160),
  notes VARCHAR(255),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_road_reports_condition (road_condition)
);

-- Seed initial data (idempotent where possible)
INSERT IGNORE INTO food_requests (request_code, family_name, family_size, urgency, status, dietary_needs) VALUES
  ('#FR-1042', 'Joseph family', 5, 'Critical', 'Matching', 'Vegetarian'),
  ('#FR-1043', 'Sharma household', 4, 'High', 'Approved', 'No peanuts'),
  ('#FR-1044', 'Patel family', 6, 'Critical', 'In transit', 'Soft food for elderly');

INSERT INTO relief_camps (name, location, latitude, longitude, capacity, occupied, supplies_status, status)
SELECT 'St. Mary Community Camp', 'Alappuzha', 9.4981000, 76.3388000, 250, 78, 'Good', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM relief_camps WHERE name = 'St. Mary Community Camp');

INSERT INTO relief_camps (name, location, latitude, longitude, capacity, occupied, supplies_status, status)
SELECT 'Kuttanad Relief Centre', 'Kuttanad', 9.4234000, 76.4472000, 180, 92, 'Low water', 'Needs supplies'
WHERE NOT EXISTS (SELECT 1 FROM relief_camps WHERE name = 'Kuttanad Relief Centre');

INSERT INTO incidents (title, place, severity, incident_type, source, latitude, longitude)
SELECT 'Flood warning', 'Alappuzha, Kerala', 'Critical', 'Flood', 'VERIFIED', 9.4981000, 76.3388000
WHERE NOT EXISTS (SELECT 1 FROM incidents WHERE title = 'Flood warning');

INSERT INTO incidents (title, place, severity, incident_type, source, latitude, longitude)
SELECT 'Road blocked', 'Munnar Road, Kerala', 'High', 'Hazard', 'USER_REPORTED', 10.0889000, 77.0595000
WHERE NOT EXISTS (SELECT 1 FROM incidents WHERE title = 'Road blocked');

INSERT IGNORE INTO users (full_name, email, password_hash, role, phone) VALUES
  ('Admin Coordinator', 'admin@reliefhub.org', 'CHANGE_ME_BCRYPT', 'ADMIN', '9000000001'),
  ('Maya Patel', 'provider@reliefhub.org', 'CHANGE_ME_BCRYPT', 'PROVIDER', '9000000002'),
  ('Rohan Verma', 'volunteer@reliefhub.org', 'CHANGE_ME_BCRYPT', 'VOLUNTEER', '9000000003'),
  ('Priya Nair', 'donor@reliefhub.org', 'CHANGE_ME_BCRYPT', 'DONOR', '9000000004');

INSERT IGNORE INTO donations (donation_code, donor_name, category, amount, currency, status) VALUES
  ('#DN-1001', 'Priya Nair', 'Emergency meals', 12500.00, 'INR', 'COMPLETED'),
  ('#DN-1002', 'Horizon Foundation', 'Community kitchens', 45000.00, 'INR', 'COMPLETED');
