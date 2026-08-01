-- ====================================================
-- AI Smart Healthcare Assistant - MySQL Database Schema
-- Run this file first before starting the backend!
-- ====================================================

CREATE DATABASE IF NOT EXISTS healthcare_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE healthcare_ai;

-- ─── Users ───────────────────────────────────────────────────
DROP TABLE IF EXISTS disease_predictions;
DROP TABLE IF EXISTS symptom_checks;
DROP TABLE IF EXISTS vitals;
DROP TABLE IF EXISTS medications;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS health_records;
DROP TABLE IF EXISTS patient_profiles;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  full_name    VARCHAR(100) NOT NULL,
  email        VARCHAR(150) UNIQUE NOT NULL,
  password     VARCHAR(255) NOT NULL,
  date_of_birth DATE,
  gender       ENUM('male','female','other'),
  phone        VARCHAR(20),
  blood_group  VARCHAR(5),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── Patient Profiles ────────────────────────────────────────
CREATE TABLE patient_profiles (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  user_id             INT NOT NULL,
  height_cm           FLOAT,
  weight_kg           FLOAT,
  allergies           TEXT,
  existing_conditions TEXT,
  current_medications TEXT,
  emergency_contact   VARCHAR(100),
  emergency_phone     VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Symptom Checks ──────────────────────────────────────────
CREATE TABLE symptom_checks (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  symptoms         TEXT NOT NULL,
  age              INT,
  gender           VARCHAR(10),
  additional_notes TEXT,
  predicted_disease VARCHAR(200),
  confidence_score  FLOAT,
  severity         ENUM('low','medium','high','critical') DEFAULT 'low',
  recommendation   TEXT,
  ai_response      LONGTEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Disease Predictions ─────────────────────────────────────
CREATE TABLE disease_predictions (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  symptom_check_id    INT NOT NULL,
  disease_name        VARCHAR(200) NOT NULL,
  probability         FLOAT NOT NULL,
  description         TEXT,
  specialist_to_consult VARCHAR(100),
  FOREIGN KEY (symptom_check_id) REFERENCES symptom_checks(id) ON DELETE CASCADE
);

-- ─── Appointments ────────────────────────────────────────────
CREATE TABLE appointments (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  doctor_name      VARCHAR(100) NOT NULL,
  specialization   VARCHAR(100),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status           ENUM('scheduled','completed','cancelled') DEFAULT 'scheduled',
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Vitals ──────────────────────────────────────────────────
CREATE TABLE vitals (
  id                        INT AUTO_INCREMENT PRIMARY KEY,
  user_id                   INT NOT NULL,
  blood_pressure_systolic   INT,
  blood_pressure_diastolic  INT,
  heart_rate                INT,
  temperature               FLOAT,
  oxygen_saturation         FLOAT,
  blood_sugar               FLOAT,
  recorded_at               TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Medications ─────────────────────────────────────────────
CREATE TABLE medications (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  name          VARCHAR(200) NOT NULL,
  dosage        VARCHAR(100),
  frequency     VARCHAR(100),
  start_date    DATE,
  end_date      DATE,
  prescribed_by VARCHAR(100),
  notes         TEXT,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Health Records ──────────────────────────────────────────
CREATE TABLE health_records (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  record_type   VARCHAR(100) NOT NULL,
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  recorded_date DATE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── Demo User ───────────────────────────────────────────────
-- Password: demo123 (bcrypt hash)
INSERT INTO users (full_name, email, password, date_of_birth, gender, phone, blood_group) VALUES
('Demo User', 'demo@healthcare.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '1990-05-15', 'male', '+919876543210', 'O+');

INSERT INTO patient_profiles (user_id, height_cm, weight_kg, allergies, existing_conditions, emergency_contact, emergency_phone)
VALUES (1, 175, 70, 'None known', 'None', 'Emergency Contact', '+919876543211');

SELECT 'Database setup complete! Demo login: demo@healthcare.com / demo123' AS Status;
