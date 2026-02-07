-- Existing Users Table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Existing Data Points Table
CREATE TABLE IF NOT EXISTS data_points (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  value DECIMAL(10, 2),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Additional fields for robust data tracking
  device_id VARCHAR(100), -- Example: tracks which device sent the data
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance'))
);

CREATE TABLE IF NOT EXISTS sensor_data (
  id SERIAL PRIMARY KEY,
  value DECIMAL(10, 2),
  source VARCHAR(100),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optimization: Index for efficient query filtering on timestamps
CREATE INDEX IF NOT EXISTS idx_data_points_timestamp ON data_points (timestamp);

-- Optimization: Index for efficient lookups by user_id
CREATE INDEX IF NOT EXISTS idx_data_points_user_id ON data_points (user_id);

-- Optimization: Compound index for filtering by user and time range (common query pattern)
CREATE INDEX IF NOT EXISTS idx_data_points_user_timestamp ON data_points (user_id, timestamp);

-- Example partition strategy (commented out as it requires more setup):
-- PARTITION BY RANGE (timestamp);
