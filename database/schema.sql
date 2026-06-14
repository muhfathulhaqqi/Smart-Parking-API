-- Create ENUM types
CREATE TYPE slot_status AS ENUM ('occupied', 'free', 'maintenance');
CREATE TYPE location_type AS ENUM ('basement', 'ground', 'level_1', 'level_2', 'level_3');

-- Parking Lots table
CREATE TABLE IF NOT EXISTS parking_lots (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  location VARCHAR(255),
  total_slots INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parking Slots table
CREATE TABLE IF NOT EXISTS parking_slots (
  id SERIAL PRIMARY KEY,
  lot_id INTEGER NOT NULL REFERENCES parking_lots(id) ON DELETE CASCADE,
  slot_number VARCHAR(50) NOT NULL,
  level location_type DEFAULT 'ground',
  status slot_status DEFAULT 'free',
  is_reserved BOOLEAN DEFAULT FALSE,
  reserved_by VARCHAR(100),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sensor_id VARCHAR(100) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(lot_id, slot_number)
);

-- ESP32 Devices table
CREATE TABLE IF NOT EXISTS esp32_devices (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(100) UNIQUE NOT NULL,
  slot_id INTEGER NOT NULL REFERENCES parking_slots(id) ON DELETE CASCADE,
  name VARCHAR(100),
  mac_address VARCHAR(20),
  status VARCHAR(20) DEFAULT 'active',
  battery_level INTEGER,
  last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parking Events/Logs table
CREATE TABLE IF NOT EXISTS parking_events (
  id SERIAL PRIMARY KEY,
  slot_id INTEGER NOT NULL REFERENCES parking_slots(id) ON DELETE CASCADE,
  device_id VARCHAR(100),
  event_type VARCHAR(50) NOT NULL,
  from_status slot_status,
  to_status slot_status,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB
);

-- Statistics table (for analytics)
CREATE TABLE IF NOT EXISTS slot_statistics (
  id SERIAL PRIMARY KEY,
  lot_id INTEGER NOT NULL REFERENCES parking_lots(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  occupied_count INTEGER DEFAULT 0,
  free_count INTEGER DEFAULT 0,
  average_occupancy_rate DECIMAL(5,2),
  peak_occupancy_time TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(lot_id, date)
);

-- Create indexes for better query performance
CREATE INDEX idx_slots_lot_id ON parking_slots(lot_id);
CREATE INDEX idx_slots_status ON parking_slots(status);
CREATE INDEX idx_slots_sensor_id ON parking_slots(sensor_id);
CREATE INDEX idx_events_slot_id ON parking_events(slot_id);
CREATE INDEX idx_events_timestamp ON parking_events(timestamp);
CREATE INDEX idx_devices_slot_id ON esp32_devices(slot_id);
CREATE INDEX idx_devices_device_id ON esp32_devices(device_id);
CREATE INDEX idx_statistics_lot_id ON slot_statistics(lot_id);
CREATE INDEX idx_statistics_date ON slot_statistics(date);

-- Insert sample data
INSERT INTO parking_lots (name, location, total_slots, description) VALUES
('Parkir Mall A', 'Jalan Sudirman No. 123', 50, 'Multi-level parking at downtown mall'),
('Parkir Resi', 'Jalan Ahmad Yani No. 456', 30, 'Residential area parking');

INSERT INTO parking_slots (lot_id, slot_number, level, status) VALUES
(1, 'A-001', 'basement', 'free'),
(1, 'A-002', 'basement', 'free'),
(1, 'A-003', 'basement', 'occupied'),
(1, 'B-001', 'ground', 'free'),
(1, 'B-002', 'ground', 'occupied'),
(1, 'C-001', 'level_1', 'free');
