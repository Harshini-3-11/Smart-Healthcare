-- ============================================================
-- AI Smart Healthcare Assistant - Complete Database Schema
-- Run this in MySQL to set up all tables
-- ============================================================

CREATE DATABASE IF NOT EXISTS health_predictor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE health_predictor;

-- Users table (patients, doctors, admins)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('patient','doctor','admin') DEFAULT 'patient',
  age INT,
  gender ENUM('male','female','other'),
  phone VARCHAR(20),
  blood_group VARCHAR(5),
  address TEXT,
  emergency_contact VARCHAR(100),
  emergency_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Patient health records (vitals)
CREATE TABLE IF NOT EXISTS patient_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  blood_pressure VARCHAR(20),
  blood_sugar DECIMAL(5,2),
  cholesterol DECIMAL(5,2),
  bmi DECIMAL(4,2),
  heart_rate INT,
  temperature DECIMAL(4,1),
  oxygen_saturation DECIMAL(4,1),
  weight DECIMAL(5,2),
  height DECIMAL(5,2),
  symptoms TEXT,
  diagnosis TEXT,
  doctor_notes TEXT,
  record_date DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Disease predictions
CREATE TABLE IF NOT EXISTS disease_predictions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  input_symptoms TEXT NOT NULL,
  predicted_disease VARCHAR(200),
  confidence_score DECIMAL(5,2),
  risk_level ENUM('low','medium','high','critical') DEFAULT 'low',
  recommendations TEXT,
  alternative_predictions TEXT,
  vitals_used TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT,
  doctor_name VARCHAR(100),
  specialization VARCHAR(100),
  appointment_date DATETIME NOT NULL,
  status ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
  reason TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Medications
CREATE TABLE IF NOT EXISTS medications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  dosage VARCHAR(100),
  frequency VARCHAR(100),
  start_date DATE,
  end_date DATE,
  prescribed_by VARCHAR(100),
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Health goals
CREATE TABLE IF NOT EXISTS health_goals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  goal_type VARCHAR(100) NOT NULL,
  target_value VARCHAR(100),
  current_value VARCHAR(100),
  target_date DATE,
  status ENUM('active','achieved','cancelled') DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Health tips
CREATE TABLE IF NOT EXISTS health_tips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(50),
  tip TEXT NOT NULL,
  icon VARCHAR(10) DEFAULT '💡'
);

-- Insert demo users
-- Password for admin: admin123
INSERT IGNORE INTO users (name, email, password, role, age, gender) VALUES
('Admin User', 'admin@health.com', '$2a$10$YGHQLCq0MIMNb6p/xWj.KuBqM9r9fPwXrIRbTH7M7x8wBRkqiTGkS', 'admin', 35, 'male');

-- Password for doctor: doctor123
INSERT IGNORE INTO users (name, email, password, role, age, gender) VALUES
('Dr. Sarah Johnson', 'doctor@health.com', '$2a$10$kc.Yq7EECm2ESi4TJFkXpOcGt.dPUG/WV8bKQ0DFWF2sEAjRe6Hy2', 'doctor', 45, 'female');

-- Insert health tips
INSERT IGNORE INTO health_tips (category, tip, icon) VALUES
('hydration', 'Drink at least 8 glasses of water daily to stay hydrated.', '💧'),
('exercise', 'Exercise for at least 30 minutes every day to maintain heart health.', '🏃'),
('sleep', 'Get 7-9 hours of sleep each night for optimal body recovery.', '😴'),
('nutrition', 'Eat 5 servings of fruits and vegetables daily for essential nutrients.', '🥗'),
('stress', 'Practice deep breathing or meditation to reduce stress levels.', '🧘'),
('checkup', 'Schedule regular health checkups every 6 months for early detection.', '🏥'),
('bp', 'Monitor your blood pressure regularly if you have hypertension.', '❤️'),
('sugar', 'Limit sugary drinks and processed foods to maintain healthy blood sugar.', '🍬');

SELECT 'Database setup complete!' AS Status;
