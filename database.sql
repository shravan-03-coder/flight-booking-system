-- =====================================================
-- FLIGHT TICKET BOOKING SYSTEM - DATABASE SETUP
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS flight_booking_system;
USE flight_booking_system;

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- =====================================================
-- FLIGHTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS flights (
    flight_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_name VARCHAR(50) NOT NULL UNIQUE,
    source VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    total_seats INT NOT NULL,
    available_seats INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_route (source, destination)
);

-- =====================================================
-- BOOKINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    flight_id INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'confirmed',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_flight_id (flight_id)
);

-- =====================================================
-- PASSENGERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS passengers (
    passenger_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    seat_number INT NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
    INDEX idx_booking_id (booking_id)
);

-- =====================================================
-- SEATS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS seats (
    seat_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    seat_number INT NOT NULL,
    is_booked BOOLEAN DEFAULT FALSE,
    booking_id INT,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL,
    UNIQUE KEY unique_seat (flight_id, seat_number),
    INDEX idx_flight_id (flight_id),
    INDEX idx_booked (is_booked)
);

-- =====================================================
-- INSERT SAMPLE DATA - USERS
-- =====================================================
INSERT INTO users (name, email, password) VALUES
('Demo User', 'demo@example.com', 'pbkdf2:sha256:600000$demo123demo123$demo123'),
('John Smith', 'john@example.com', 'pbkdf2:sha256:600000$john123john123$john123'),
('Sarah Johnson', 'sarah@example.com', 'pbkdf2:sha256:600000$sarah123sarah$sarah123');

-- =====================================================
-- INSERT SAMPLE DATA - FLIGHTS
-- =====================================================
INSERT INTO flights (flight_name, source, destination, departure_time, arrival_time, price, total_seats, available_seats) VALUES
('AA101', 'New York', 'Los Angeles', '08:00:00', '11:30:00', 250, 180, 165),
('UA202', 'New York', 'Los Angeles', '14:30:00', '18:00:00', 180, 180, 172),
('DL303', 'New York', 'Los Angeles', '18:15:00', '21:45:00', 220, 180, 168),
('BA404', 'London', 'Paris', '09:00:00', '11:15:00', 120, 150, 130),
('LH505', 'London', 'Paris', '15:00:00', '17:15:00', 140, 150, 145),
('AF606', 'Paris', 'Tokyo', '22:00:00', '16:30:00', 850, 200, 190);

-- =====================================================
-- VERIFY TABLES CREATED
-- =====================================================
-- Run these to verify:
-- SELECT * FROM users;
-- SELECT * FROM flights;
-- SELECT * FROM bookings;
-- SELECT * FROM passengers;
-- SELECT * FROM seats;

-- =====================================================
-- DATABASE SETUP COMPLETE
-- =====================================================
-- All tables created successfully!
-- Sample data inserted for testing
-- Ready to run the application
