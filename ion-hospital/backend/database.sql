-- Create Database
CREATE DATABASE IF NOT EXISTS ION_HOSPITAL_DB;
USE ION_HOSPITAL_DB;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    dept VARCHAR(100) NOT NULL,
    image VARCHAR(255) DEFAULT 'images/doctor1.jpg'
);

-- Insert dummy doctors if not exists
INSERT INTO doctors (name, dept, image)
SELECT * FROM (SELECT 'Dr. Sarah Wilson' as name, 'Cardiologist' as dept, 'images/doctor1.jpg' as image) AS tmp
WHERE NOT EXISTS (SELECT name FROM doctors WHERE name = 'Dr. Sarah Wilson') LIMIT 1;

INSERT INTO doctors (name, dept, image)
SELECT * FROM (SELECT 'Dr. James Chen' as name, 'Neurologist' as dept, 'images/doctor2.jpg' as image) AS tmp
WHERE NOT EXISTS (SELECT name FROM doctors WHERE name = 'Dr. James Chen') LIMIT 1;

INSERT INTO doctors (name, dept, image)
SELECT * FROM (SELECT 'Dr. Emily Brooks' as name, 'Pediatrician' as dept, 'images/doctor3.jpg' as image) AS tmp
WHERE NOT EXISTS (SELECT name FROM doctors WHERE name = 'Dr. Emily Brooks') LIMIT 1;

INSERT INTO doctors (name, dept, image)
SELECT * FROM (SELECT 'Dr. Michael Chang' as name, 'Orthopedist' as dept, 'images/doctor4.jpg' as image) AS tmp
WHERE NOT EXISTS (SELECT name FROM doctors WHERE name = 'Dr. Michael Chang') LIMIT 1;


-- Tokens/Queue Table
CREATE TABLE IF NOT EXISTS tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    patient_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    status ENUM('Waiting', 'In Progress', 'Completed') DEFAULT 'Waiting',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Helpdesk Logs Table
CREATE TABLE IF NOT EXISTS helpdesk_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    query TEXT NOT NULL,
    response TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);