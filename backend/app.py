"""
Flight Ticket Booking System - Python Flask Backend
Database: MySQL
Author: Your Name
Date: 2024
"""

from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import json
import re
import secrets
from functools import wraps
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import os

try:
    base_dir = os.path.dirname(os.path.abspath(__file__))
except NameError:
    base_dir = os.getcwd()
frontend_dir = os.path.join(os.path.dirname(base_dir), 'frontend')

# Initialize Flask Application
app = Flask(__name__, static_folder=frontend_dir, static_url_path='')

allowed_origins = [
    o.strip() for o in os.environ.get(
        'ALLOWED_ORIGINS',
        'http://localhost:5000,http://127.0.0.1:5000,https://skybook03.netlify.app'
    ).split(',') if o.strip()
]
CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

app.secret_key = os.environ.get('FLASK_SECRET_KEY') or secrets.token_hex(32)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=os.environ.get('FLASK_ENV') == 'production',
    MAX_CONTENT_LENGTH=2 * 1024 * 1024,  # 2 MB request limit
)

ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin123@gmail.com').strip().lower()
EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


def _safe_csv_cell(val):
    s = str(val if val is not None else '')
    return "'" + s if s and s[0] in ('=', '+', '-', '@', '\t', '\r') else s


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get('user_id'):
            return jsonify({'success': False, 'message': 'Authentication required'}), 401
        return fn(*args, **kwargs)
    return wrapper


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get('user_id'):
            return jsonify({'success': False, 'message': 'Authentication required'}), 401
        if not session.get('is_admin'):
            return jsonify({'success': False, 'message': 'Administrator privileges required'}), 403
        return fn(*args, **kwargs)
    return wrapper


@app.after_request
def add_security_headers(response):
    response.headers.setdefault('X-Content-Type-Options', 'nosniff')
    response.headers.setdefault('X-Frame-Options', 'DENY')
    response.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.setdefault('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
    response.headers.setdefault(
        'Content-Security-Policy',
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com data:; "
        "img-src 'self' data: blob:; "
        "connect-src 'self' https://skybook03.netlify.app http://localhost:5000 http://127.0.0.1:5000; "
        "frame-ancestors 'none'; base-uri 'self';"
    )
    return response

# ========================================
# DATABASE CONFIGURATION
# ========================================

DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),
    'database': os.environ.get('DB_NAME', 'flight_booking_system'),
    'raise_on_warnings': True
}

# ========================================
# DATABASE CONNECTION HELPER
# ========================================

def get_db_connection():
    """Create and return database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

# ========================================
# DATABASE INITIALIZATION
# ========================================

def init_database():
    """Initialize database tables"""
    connection = get_db_connection()
    if connection is None:
        print("Failed to create database connection")
        return False

    cursor = connection.cursor()

    try:
        # Create Users Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        print("✓ Users table created/verified")

        # Create Flights Table
        cursor.execute("""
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
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        print("✓ Flights table created/verified")

        # Create Bookings Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS bookings (
                booking_id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                flight_id INT NOT NULL,
                booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                total_price DECIMAL(10, 2) NOT NULL,
                status VARCHAR(20) DEFAULT 'confirmed',
                FOREIGN KEY (user_id) REFERENCES users(user_id),
                FOREIGN KEY (flight_id) REFERENCES flights(flight_id)
            )
        """)
        print("✓ Bookings table created/verified")

        # Create Passengers Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS passengers (
                passenger_id INT AUTO_INCREMENT PRIMARY KEY,
                booking_id INT NOT NULL,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                seat_number INT NOT NULL,
                FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
            )
        """)
        print("✓ Passengers table created/verified")

        # Create Seats Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS seats (
                seat_id INT AUTO_INCREMENT PRIMARY KEY,
                flight_id INT NOT NULL,
                seat_number INT NOT NULL,
                is_booked BOOLEAN DEFAULT FALSE,
                booking_id INT,
                FOREIGN KEY (flight_id) REFERENCES flights(flight_id),
                UNIQUE KEY unique_seat (flight_id, seat_number)
            )
        """)
        print("✓ Seats table created/verified")

        connection.commit()
        print("\n✓ Database initialized successfully!")
        return True

    except Error as e:
        print(f"Error initializing database: {e}")
        return False
    finally:
        cursor.close()
        connection.close()

# ========================================
# POPULATE SAMPLE FLIGHTS
# ========================================

def populate_sample_flights():
    """Populate database with sample flights for all major Indian cities"""
    
    # Sample flights data with various Indian city routes
    sample_flights = [
        # Mumbai Routes
        {"flight_name": "AI101", "source": "MUMBAI", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5500, "total_seats": 180},
        {"flight_name": "AI102", "source": "MUMBAI", "destination": "DELHI", "departure_time": "10:00", "arrival_time": "12:30", "price": 6200, "total_seats": 180},
        {"flight_name": "AI103", "source": "MUMBAI", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "16:30", "price": 5800, "total_seats": 180},
        {"flight_name": "AI104", "source": "MUMBAI", "destination": "DELHI", "departure_time": "18:00", "arrival_time": "20:30", "price": 6500, "total_seats": 180},
        {"flight_name": "AI105", "source": "MUMBAI", "destination": "DELHI", "departure_time": "21:00", "arrival_time": "23:30", "price": 7000, "total_seats": 180},
        
        {"flight_name": "UK201", "source": "MUMBAI", "destination": "BANGALORE", "departure_time": "05:30", "arrival_time": "07:45", "price": 4800, "total_seats": 180},
        {"flight_name": "UK202", "source": "MUMBAI", "destination": "BANGALORE", "departure_time": "09:00", "arrival_time": "11:15", "price": 5200, "total_seats": 180},
        {"flight_name": "UK203", "source": "MUMBAI", "destination": "BANGALORE", "departure_time": "13:00", "arrival_time": "15:15", "price": 5500, "total_seats": 180},
        {"flight_name": "UK204", "source": "MUMBAI", "destination": "BANGALORE", "departure_time": "17:00", "arrival_time": "19:15", "price": 5800, "total_seats": 180},
        
        {"flight_name": "SG301", "source": "MUMBAI", "destination": "CHENNAI", "departure_time": "06:00", "arrival_time": "08:15", "price": 4500, "total_seats": 180},
        {"flight_name": "SG302", "source": "MUMBAI", "destination": "CHENNAI", "departure_time": "12:00", "arrival_time": "14:15", "price": 4800, "total_seats": 180},
        {"flight_name": "SG303", "source": "MUMBAI", "destination": "CHENNAI", "departure_time": "18:00", "arrival_time": "20:15", "price": 5200, "total_seats": 180},
        
        {"flight_name": "AF401", "source": "MUMBAI", "destination": "KOLKATA", "departure_time": "07:00", "arrival_time": "09:30", "price": 5200, "total_seats": 180},
        {"flight_name": "AF402", "source": "MUMBAI", "destination": "KOLKATA", "departure_time": "15:00", "arrival_time": "17:30", "price": 5500, "total_seats": 180},
        
        {"flight_name": "EK501", "source": "MUMBAI", "destination": "HYDERABAD", "departure_time": "06:30", "arrival_time": "08:15", "price": 3800, "total_seats": 180},
        {"flight_name": "EK502", "source": "MUMBAI", "destination": "HYDERABAD", "departure_time": "14:00", "arrival_time": "15:45", "price": 4200, "total_seats": 180},
        {"flight_name": "EK503", "source": "MUMBAI", "destination": "HYDERABAD", "departure_time": "20:00", "arrival_time": "21:45", "price": 4500, "total_seats": 180},
        
        {"flight_name": "G801", "source": "MUMBAI", "destination": "PUNE", "departure_time": "07:00", "arrival_time": "08:00", "price": 2500, "total_seats": 180},
        {"flight_name": "G802", "source": "MUMBAI", "destination": "PUNE", "departure_time": "11:00", "arrival_time": "12:00", "price": 2800, "total_seats": 180},
        {"flight_name": "G803", "source": "MUMBAI", "destination": "PUNE", "departure_time": "17:00", "arrival_time": "18:00", "price": 3000, "total_seats": 180},
        
        # Delhi Routes
        {"flight_name": "DD101", "source": "DELHI", "destination": "MUMBAI", "departure_time": "05:30", "arrival_time": "08:00", "price": 5800, "total_seats": 180},
        {"flight_name": "DD102", "source": "DELHI", "destination": "MUMBAI", "departure_time": "09:30", "arrival_time": "12:00", "price": 6200, "total_seats": 180},
        {"flight_name": "DD103", "source": "DELHI", "destination": "MUMBAI", "departure_time": "13:30", "arrival_time": "16:00", "price": 6500, "total_seats": 180},
        {"flight_name": "DD104", "source": "DELHI", "destination": "MUMBAI", "departure_time": "19:30", "arrival_time": "22:00", "price": 7000, "total_seats": 180},
        
        {"flight_name": "DD201", "source": "DELHI", "destination": "BANGALORE", "departure_time": "06:00", "arrival_time": "09:00", "price": 6500, "total_seats": 180},
        {"flight_name": "DD202", "source": "DELHI", "destination": "BANGALORE", "departure_time": "10:00", "arrival_time": "13:00", "price": 7000, "total_seats": 180},
        {"flight_name": "DD203", "source": "DELHI", "destination": "BANGALORE", "departure_time": "16:00", "arrival_time": "19:00", "price": 7200, "total_seats": 180},
        
        {"flight_name": "DD301", "source": "DELHI", "destination": "CHENNAI", "departure_time": "07:00", "arrival_time": "10:00", "price": 6200, "total_seats": 180},
        {"flight_name": "DD302", "source": "DELHI", "destination": "CHENNAI", "departure_time": "14:00", "arrival_time": "17:00", "price": 6800, "total_seats": 180},
        
        {"flight_name": "DD401", "source": "DELHI", "destination": "KOLKATA", "departure_time": "06:30", "arrival_time": "08:45", "price": 4800, "total_seats": 180},
        {"flight_name": "DD402", "source": "DELHI", "destination": "KOLKATA", "departure_time": "12:30", "arrival_time": "14:45", "price": 5200, "total_seats": 180},
        {"flight_name": "DD403", "source": "DELHI", "destination": "KOLKATA", "departure_time": "18:30", "arrival_time": "20:45", "price": 5500, "total_seats": 180},
        
        {"flight_name": "DD501", "source": "DELHI", "destination": "HYDERABAD", "departure_time": "06:00", "arrival_time": "08:30", "price": 5500, "total_seats": 180},
        {"flight_name": "DD502", "source": "DELHI", "destination": "HYDERABAD", "departure_time": "12:00", "arrival_time": "14:30", "price": 6000, "total_seats": 180},
        
        {"flight_name": "DD601", "source": "DELHI", "destination": "JAIPUR", "departure_time": "07:00", "arrival_time": "08:00", "price": 2800, "total_seats": 150},
        {"flight_name": "DD602", "source": "DELHI", "destination": "JAIPUR", "departure_time": "13:00", "arrival_time": "14:00", "price": 3200, "total_seats": 150},
        {"flight_name": "DD603", "source": "DELHI", "destination": "JAIPUR", "departure_time": "19:00", "arrival_time": "20:00", "price": 3500, "total_seats": 150},
        
        # Bangalore Routes
        {"flight_name": "BL101", "source": "BANGALORE", "destination": "MUMBAI", "departure_time": "05:00", "arrival_time": "07:15", "price": 5000, "total_seats": 180},
        {"flight_name": "BL102", "source": "BANGALORE", "destination": "MUMBAI", "departure_time": "09:00", "arrival_time": "11:15", "price": 5500, "total_seats": 180},
        {"flight_name": "BL103", "source": "BANGALORE", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:15", "price": 5800, "total_seats": 180},
        
        {"flight_name": "BL201", "source": "BANGALORE", "destination": "DELHI", "departure_time": "05:30", "arrival_time": "08:30", "price": 6800, "total_seats": 180},
        {"flight_name": "BL202", "source": "BANGALORE", "destination": "DELHI", "departure_time": "10:30", "arrival_time": "13:30", "price": 7200, "total_seats": 180},
        {"flight_name": "BL203", "source": "BANGALORE", "destination": "DELHI", "departure_time": "16:30", "arrival_time": "19:30", "price": 7500, "total_seats": 180},
        
        {"flight_name": "BL301", "source": "BANGALORE", "destination": "CHENNAI", "departure_time": "06:00", "arrival_time": "07:15", "price": 3000, "total_seats": 180},
        {"flight_name": "BL302", "source": "BANGALORE", "destination": "CHENNAI", "departure_time": "10:00", "arrival_time": "11:15", "price": 3200, "total_seats": 180},
        {"flight_name": "BL303", "source": "BANGALORE", "destination": "CHENNAI", "departure_time": "15:00", "arrival_time": "16:15", "price": 3500, "total_seats": 180},
        {"flight_name": "BL304", "source": "BANGALORE", "destination": "CHENNAI", "departure_time": "19:00", "arrival_time": "20:15", "price": 3800, "total_seats": 180},
        
        {"flight_name": "BL401", "source": "BANGALORE", "destination": "HYDERABAD", "departure_time": "06:30", "arrival_time": "07:45", "price": 2800, "total_seats": 180},
        {"flight_name": "BL402", "source": "BANGALORE", "destination": "HYDERABAD", "departure_time": "12:30", "arrival_time": "13:45", "price": 3200, "total_seats": 180},
        {"flight_name": "BL403", "source": "BANGALORE", "destination": "HYDERABAD", "departure_time": "18:30", "arrival_time": "19:45", "price": 3500, "total_seats": 180},
        
        {"flight_name": "BL501", "source": "BANGALORE", "destination": "KOLKATA", "departure_time": "07:00", "arrival_time": "09:30", "price": 5500, "total_seats": 180},
        {"flight_name": "BL502", "source": "BANGALORE", "destination": "KOLKATA", "departure_time": "14:00", "arrival_time": "16:30", "price": 6000, "total_seats": 180},
        
        # Chennai Routes
        {"flight_name": "MA101", "source": "CHENNAI", "destination": "MUMBAI", "departure_time": "05:30", "arrival_time": "07:45", "price": 4800, "total_seats": 180},
        {"flight_name": "MA102", "source": "CHENNAI", "destination": "MUMBAI", "departure_time": "11:30", "arrival_time": "13:45", "price": 5200, "total_seats": 180},
        {"flight_name": "MA103", "source": "CHENNAI", "destination": "MUMBAI", "departure_time": "17:30", "arrival_time": "19:45", "price": 5500, "total_seats": 180},
        
        {"flight_name": "MA201", "source": "CHENNAI", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "09:00", "price": 6500, "total_seats": 180},
        {"flight_name": "MA202", "source": "CHENNAI", "destination": "DELHI", "departure_time": "12:00", "arrival_time": "15:00", "price": 7000, "total_seats": 180},
        
        {"flight_name": "MA301", "source": "CHENNAI", "destination": "BANGALORE", "departure_time": "06:30", "arrival_time": "07:45", "price": 2800, "total_seats": 180},
        {"flight_name": "MA302", "source": "CHENNAI", "destination": "BANGALORE", "departure_time": "11:30", "arrival_time": "12:45", "price": 3000, "total_seats": 180},
        {"flight_name": "MA303", "source": "CHENNAI", "destination": "BANGALORE", "departure_time": "16:30", "arrival_time": "17:45", "price": 3200, "total_seats": 180},
        
        {"flight_name": "MA401", "source": "CHENNAI", "destination": "HYDERABAD", "departure_time": "07:00", "arrival_time": "08:15", "price": 3200, "total_seats": 180},
        {"flight_name": "MA402", "source": "CHENNAI", "destination": "HYDERABAD", "departure_time": "14:00", "arrival_time": "15:15", "price": 3500, "total_seats": 180},
        
        {"flight_name": "MA501", "source": "CHENNAI", "destination": "KOLKATA", "departure_time": "06:00", "arrival_time": "08:30", "price": 5200, "total_seats": 180},
        {"flight_name": "MA502", "source": "CHENNAI", "destination": "KOLKATA", "departure_time": "13:00", "arrival_time": "15:30", "price": 5800, "total_seats": 180},
        
        # Kolkata Routes
        {"flight_name": "6E101", "source": "KOLKATA", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5500, "total_seats": 180},
        {"flight_name": "6E102", "source": "KOLKATA", "destination": "MUMBAI", "departure_time": "13:00", "arrival_time": "15:30", "price": 6000, "total_seats": 180},
        
        {"flight_name": "6E201", "source": "KOLKATA", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "08:15", "price": 5000, "total_seats": 180},
        {"flight_name": "6E202", "source": "KOLKATA", "destination": "DELHI", "departure_time": "12:00", "arrival_time": "14:15", "price": 5500, "total_seats": 180},
        {"flight_name": "6E203", "source": "KOLKATA", "destination": "DELHI", "departure_time": "18:00", "arrival_time": "20:15", "price": 5800, "total_seats": 180},
        
        {"flight_name": "6E301", "source": "KOLKATA", "destination": "BANGALORE", "departure_time": "07:00", "arrival_time": "09:30", "price": 5800, "total_seats": 180},
        {"flight_name": "6E302", "source": "KOLKATA", "destination": "BANGALORE", "departure_time": "15:00", "arrival_time": "17:30", "price": 6200, "total_seats": 180},
        
        {"flight_name": "6E401", "source": "KOLKATA", "destination": "CHENNAI", "departure_time": "06:30", "arrival_time": "09:00", "price": 5500, "total_seats": 180},
        {"flight_name": "6E402", "source": "KOLKATA", "destination": "CHENNAI", "departure_time": "14:30", "arrival_time": "17:00", "price": 6000, "total_seats": 180},
        
        # Hyderabad Routes
        {"flight_name": "HG101", "source": "HYDERABAD", "destination": "MUMBAI", "departure_time": "05:30", "arrival_time": "07:15", "price": 4000, "total_seats": 180},
        {"flight_name": "HG102", "source": "HYDERABAD", "destination": "MUMBAI", "departure_time": "12:30", "arrival_time": "14:15", "price": 4500, "total_seats": 180},
        {"flight_name": "HG103", "source": "HYDERABAD", "destination": "MUMBAI", "departure_time": "19:30", "arrival_time": "21:15", "price": 4800, "total_seats": 180},
        
        {"flight_name": "HG201", "source": "HYDERABAD", "destination": "DELHI", "departure_time": "05:30", "arrival_time": "08:00", "price": 5800, "total_seats": 180},
        {"flight_name": "HG202", "source": "HYDERABAD", "destination": "DELHI", "departure_time": "11:30", "arrival_time": "14:00", "price": 6200, "total_seats": 180},
        
        {"flight_name": "HG301", "source": "HYDERABAD", "destination": "BANGALORE", "departure_time": "06:00", "arrival_time": "07:15", "price": 2800, "total_seats": 180},
        {"flight_name": "HG302", "source": "HYDERABAD", "destination": "BANGALORE", "departure_time": "11:00", "arrival_time": "12:15", "price": 3000, "total_seats": 180},
        {"flight_name": "HG303", "source": "HYDERABAD", "destination": "BANGALORE", "departure_time": "17:00", "arrival_time": "18:15", "price": 3200, "total_seats": 180},
        
        {"flight_name": "HG401", "source": "HYDERABAD", "destination": "CHENNAI", "departure_time": "06:30", "arrival_time": "07:45", "price": 3200, "total_seats": 180},
        {"flight_name": "HG402", "source": "HYDERABAD", "destination": "CHENNAI", "departure_time": "13:30", "arrival_time": "14:45", "price": 3500, "total_seats": 180},
        
        {"flight_name": "HG501", "source": "HYDERABAD", "destination": "KOLKATA", "departure_time": "07:00", "arrival_time": "09:15", "price": 5200, "total_seats": 180},
        {"flight_name": "HG502", "source": "HYDERABAD", "destination": "KOLKATA", "departure_time": "15:00", "arrival_time": "17:15", "price": 5500, "total_seats": 180},
        
        # Additional Popular Routes
        {"flight_name": "SP101", "source": "PUNE", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "08:15", "price": 4800, "total_seats": 150},
        {"flight_name": "SP102", "source": "PUNE", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "16:15", "price": 5200, "total_seats": 150},
        
        {"flight_name": "SP201", "source": "PUNE", "destination": "BANGALORE", "departure_time": "07:00", "arrival_time": "08:15", "price": 3200, "total_seats": 150},
        {"flight_name": "SP202", "source": "PUNE", "destination": "BANGALORE", "departure_time": "15:00", "arrival_time": "16:15", "price": 3500, "total_seats": 150},
        
        {"flight_name": "JP101", "source": "JAIPUR", "destination": "MUMBAI", "departure_time": "07:00", "arrival_time": "09:15", "price": 4500, "total_seats": 150},
        {"flight_name": "JP102", "source": "JAIPUR", "destination": "MUMBAI", "departure_time": "16:00", "arrival_time": "18:15", "price": 4800, "total_seats": 150},
        
        {"flight_name": "JP201", "source": "JAIPUR", "destination": "DELHI", "departure_time": "07:30", "arrival_time": "08:30", "price": 2500, "total_seats": 150},
        {"flight_name": "JP202", "source": "JAIPUR", "destination": "DELHI", "departure_time": "14:30", "arrival_time": "15:30", "price": 2800, "total_seats": 150},
        
        {"flight_name": "AH101", "source": "AHMEDABAD", "destination": "MUMBAI", "departure_time": "06:30", "arrival_time": "08:00", "price": 3500, "total_seats": 150},
        {"flight_name": "AH102", "source": "AHMEDABAD", "destination": "MUMBAI", "departure_time": "13:30", "arrival_time": "15:00", "price": 3800, "total_seats": 150},
        
        {"flight_name": "AH201", "source": "AHMEDABAD", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "08:00", "price": 4200, "total_seats": 150},
        {"flight_name": "AH202", "source": "AHMEDABAD", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "16:00", "price": 4500, "total_seats": 150},
        
        {"flight_name": "KO101", "source": "KOCHI", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:15", "price": 4500, "total_seats": 150},
        {"flight_name": "KO102", "source": "KOCHI", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:15", "price": 4800, "total_seats": 150},
        
        {"flight_name": "KO201", "source": "KOCHI", "destination": "DELHI", "departure_time": "05:30", "arrival_time": "08:30", "price": 6200, "total_seats": 150},
        {"flight_name": "KO202", "source": "KOCHI", "destination": "DELHI", "departure_time": "13:30", "arrival_time": "16:30", "price": 6500, "total_seats": 150},
        
        {"flight_name": "KO301", "source": "KOCHI", "destination": "BANGALORE", "departure_time": "07:00", "arrival_time": "08:00", "price": 2500, "total_seats": 150},
        {"flight_name": "KO302", "source": "KOCHI", "destination": "BANGALORE", "departure_time": "15:00", "arrival_time": "16:00", "price": 2800, "total_seats": 150},
        
        {"flight_name": "CG101", "source": "CHANDIGARH", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5200, "total_seats": 150},
        {"flight_name": "CG102", "source": "CHANDIGARH", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:30", "price": 5500, "total_seats": 150},
        
        {"flight_name": "CG201", "source": "CHANDIGARH", "destination": "DELHI", "departure_time": "07:00", "arrival_time": "07:45", "price": 1800, "total_seats": 150},
        {"flight_name": "CG202", "source": "CHANDIGARH", "destination": "DELHI", "departure_time": "15:00", "arrival_time": "15:45", "price": 2000, "total_seats": 150},
        
        {"flight_name": "GU101", "source": "GUWAHATI", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "09:00", "price": 5800, "total_seats": 150},
        {"flight_name": "GU102", "source": "GUWAHATI", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "17:00", "price": 6200, "total_seats": 150},
        
        {"flight_name": "GU201", "source": "GUWAHATI", "destination": "MUMBAI", "departure_time": "05:30", "arrival_time": "09:00", "price": 6500, "total_seats": 150},
        {"flight_name": "GU202", "source": "GUWAHATI", "destination": "MUMBAI", "departure_time": "13:30", "arrival_time": "17:00", "price": 6800, "total_seats": 150},
        
        {"flight_name": "GU301", "source": "GUWAHATI", "destination": "KOLKATA", "departure_time": "07:00", "arrival_time": "08:00", "price": 2500, "total_seats": 150},
        {"flight_name": "GU302", "source": "GUWAHATI", "destination": "KOLKATA", "departure_time": "15:00", "arrival_time": "16:00", "price": 2800, "total_seats": 150},
        
        {"flight_name": "LU101", "source": "LUCKNOW", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5200, "total_seats": 150},
        {"flight_name": "LU102", "source": "LUCKNOW", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:30", "price": 5500, "total_seats": 150},
        
        {"flight_name": "LU201", "source": "LUCKNOW", "destination": "DELHI", "departure_time": "07:00", "arrival_time": "08:00", "price": 2200, "total_seats": 150},
        {"flight_name": "LU202", "source": "LUCKNOW", "destination": "DELHI", "departure_time": "15:00", "arrival_time": "16:00", "price": 2500, "total_seats": 150},
        
        {"flight_name": "LU301", "source": "LUCKNOW", "destination": "BANGALORE", "departure_time": "06:00", "arrival_time": "09:00", "price": 5800, "total_seats": 150},
        {"flight_name": "LU302", "source": "LUCKNOW", "destination": "BANGALORE", "departure_time": "14:00", "arrival_time": "17:00", "price": 6200, "total_seats": 150},
        
        {"flight_name": "SR101", "source": "SRINAGAR", "destination": "DELHI", "departure_time": "07:00", "arrival_time": "09:00", "price": 4500, "total_seats": 120},
        {"flight_name": "SR102", "source": "SRINAGAR", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "16:00", "price": 4800, "total_seats": 120},
        
        {"flight_name": "SR201", "source": "SRINAGAR", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "10:00", "price": 6500, "total_seats": 120},
        {"flight_name": "SR202", "source": "SRINAGAR", "destination": "MUMBAI", "departure_time": "13:00", "arrival_time": "17:00", "price": 6800, "total_seats": 120},
        
        {"flight_name": "BH101", "source": "BHUBANESWAR", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5200, "total_seats": 150},
        {"flight_name": "BH102", "source": "BHUBANESWAR", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:30", "price": 5500, "total_seats": 150},
        
        {"flight_name": "BH201", "source": "BHUBANESWAR", "destination": "DELHI", "departure_time": "06:30", "arrival_time": "09:00", "price": 5000, "total_seats": 150},
        {"flight_name": "BH202", "source": "BHUBANESWAR", "destination": "DELHI", "departure_time": "14:30", "arrival_time": "17:00", "price": 5500, "total_seats": 150},
        
        {"flight_name": "BH301", "source": "BHUBANESWAR", "destination": "KOLKATA", "departure_time": "07:00", "arrival_time": "08:00", "price": 2200, "total_seats": 150},
        {"flight_name": "BH302", "source": "BHUBANESWAR", "destination": "KOLKATA", "departure_time": "15:00", "arrival_time": "16:00", "price": 2500, "total_seats": 150},
        
        {"flight_name": "IN101", "source": "INDORE", "destination": "MUMBAI", "departure_time": "06:30", "arrival_time": "08:00", "price": 3500, "total_seats": 150},
        {"flight_name": "IN102", "source": "INDORE", "destination": "MUMBAI", "departure_time": "14:30", "arrival_time": "16:00", "price": 3800, "total_seats": 150},
        
        {"flight_name": "IN201", "source": "INDORE", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "07:30", "price": 3200, "total_seats": 150},
        {"flight_name": "IN202", "source": "INDORE", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "15:30", "price": 3500, "total_seats": 150},
        
        {"flight_name": "RA101", "source": "RANCHI", "destination": "DELHI", "departure_time": "06:30", "arrival_time": "08:30", "price": 4500, "total_seats": 150},
        {"flight_name": "RA102", "source": "RANCHI", "destination": "DELHI", "departure_time": "14:30", "arrival_time": "16:30", "price": 4800, "total_seats": 150},
        
        {"flight_name": "RA201", "source": "RANCHI", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "09:00", "price": 5500, "total_seats": 150},
        {"flight_name": "RA202", "source": "RANCHI", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "17:00", "price": 5800, "total_seats": 150},
        
        {"flight_name": "SU101", "source": "SURAT", "destination": "MUMBAI", "departure_time": "07:00", "arrival_time": "08:00", "price": 2500, "total_seats": 150},
        {"flight_name": "SU102", "source": "SURAT", "destination": "MUMBAI", "departure_time": "15:00", "arrival_time": "16:00", "price": 2800, "total_seats": 150},
        
        {"flight_name": "SU201", "source": "SURAT", "destination": "DELHI", "departure_time": "06:00", "arrival_time": "08:30", "price": 4500, "total_seats": 150},
        {"flight_name": "SU202", "source": "SURAT", "destination": "DELHI", "departure_time": "14:00", "arrival_time": "16:30", "price": 4800, "total_seats": 150},
        
        {"flight_name": "VR101", "source": "VARANASI", "destination": "MUMBAI", "departure_time": "06:00", "arrival_time": "08:30", "price": 5200, "total_seats": 150},
        {"flight_name": "VR102", "source": "VARANASI", "destination": "MUMBAI", "departure_time": "14:00", "arrival_time": "16:30", "price": 5500, "total_seats": 150},
        
        {"flight_name": "VR201", "source": "VARANASI", "destination": "DELHI", "departure_time": "07:00", "arrival_time": "08:30", "price": 2800, "total_seats": 150},
        {"flight_name": "VR202", "source": "VARANASI", "destination": "DELHI", "departure_time": "15:00", "arrival_time": "16:30", "price": 3200, "total_seats": 150},
        
        # International Routes from India
        {"flight_name": "AI901", "source": "DELHI", "destination": "LONDON", "departure_time": "02:00", "arrival_time": "06:30", "price": 45000, "total_seats": 250},
        {"flight_name": "AI902", "source": "DELHI", "destination": "LONDON", "departure_time": "14:00", "arrival_time": "18:30", "price": 48000, "total_seats": 250},
        
        {"flight_name": "AI801", "source": "MUMBAI", "destination": "DUBAI", "departure_time": "03:00", "arrival_time": "05:30", "price": 18000, "total_seats": 250},
        {"flight_name": "AI802", "source": "MUMBAI", "destination": "DUBAI", "departure_time": "15:00", "arrival_time": "17:30", "price": 20000, "total_seats": 250},
        
        {"flight_name": "AI701", "source": "BANGALORE", "destination": "SINGAPORE", "departure_time": "01:00", "arrival_time": "07:30", "price": 22000, "total_seats": 200},
        {"flight_name": "AI702", "source": "BANGALORE", "destination": "SINGAPORE", "departure_time": "13:00", "arrival_time": "19:30", "price": 24000, "total_seats": 200},
        
        {"flight_name": "AI601", "source": "CHENNAI", "destination": "BANGKOK", "departure_time": "02:00", "arrival_time": "07:30", "price": 20000, "total_seats": 200},
        {"flight_name": "AI602", "source": "CHENNAI", "destination": "BANGKOK", "departure_time": "14:00", "arrival_time": "19:30", "price": 22000, "total_seats": 200},
    ]
    
    connection = get_db_connection()
    if connection is None:
        print("Failed to create database connection for populating flights")
        return False
    
    cursor = connection.cursor()
    
    try:
        # Check if flights already exist
        cursor.execute("SELECT COUNT(*) as count FROM flights")
        result = cursor.fetchone()
        
        if result[0] > 0:
            print(f"✓ Flights already exist in database ({result[0]} flights)")
            return True
        
        # Insert all sample flights
        for flight in sample_flights:
            try:
                cursor.execute("""
                    INSERT INTO flights 
                    (flight_name, source, destination, departure_time, arrival_time, price, total_seats, available_seats)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    flight['flight_name'],
                    flight['source'],
                    flight['destination'],
                    flight['departure_time'],
                    flight['arrival_time'],
                    flight['price'],
                    flight['total_seats'],
                    flight['total_seats']
                ))
                
                flight_id = cursor.lastrowid
                
                # Create seats for the flight
                for seat in range(1, flight['total_seats'] + 1):
                    cursor.execute("""
                        INSERT INTO seats (flight_id, seat_number, is_booked)
                        VALUES (%s, %s, FALSE)
                    """, (flight_id, seat))
                    
            except mysql.connector.Error as e:
                if e.errno == 1062:
                    # Skip duplicate flight names
                    print(f"  Skipping duplicate flight: {flight['flight_name']}")
                    continue
                raise
        
        connection.commit()
        print(f"✓ Successfully added {len(sample_flights)} flights to database!")
        return True
        
    except Error as e:
        print(f"Error populating flights: {e}")
        connection.rollback()
        return False
    finally:
        cursor.close()
        connection.close()

# ========================================
# AUTHENTICATION ROUTES
# ========================================

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json(silent=True) or {}
        name = str(data.get('name', '')).strip()[:100]
        email = str(data.get('email', '')).strip().lower()[:100]
        password = str(data.get('password', ''))

        # Validation
        if not all([name, email, password]):
            return jsonify({'success': False, 'message': 'All fields are required'}), 400

        if not EMAIL_RE.match(email):
            return jsonify({'success': False, 'message': 'Please provide a valid email address'}), 400

        if email == ADMIN_EMAIL:
            return jsonify({'success': False, 'message': 'This email address is reserved'}), 403

        if len(password) < 6:
            return jsonify({'success': False, 'message': 'Password must be at least 6 characters'}), 400

        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor()
        hashed_password = generate_password_hash(password)

        try:
            cursor.execute(
                "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)",
                (name, email, hashed_password)
            )
            connection.commit()
            user_id = cursor.lastrowid

            return jsonify({
                'success': True,
                'message': 'User registered successfully',
                'user_id': user_id,
                'name': name,
                'email': email
            }), 201

        except mysql.connector.Error as e:
            if e.errno == 1062:
                return jsonify({'success': False, 'message': 'Email already registered'}), 400
            raise

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({'success': False, 'message': 'Unable to complete registration'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json(silent=True) or {}
        email = str(data.get('email', '')).strip().lower()
        password = str(data.get('password', ''))

        if not email or not password:
            return jsonify({'success': False, 'message': 'Email and password required'}), 400

        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute("SELECT user_id, name, email, password FROM users WHERE email = %s", (email,))
            user = cursor.fetchone()

            if user and check_password_hash(user['password'], password):
                is_admin_user = user['email'].lower() == ADMIN_EMAIL
                session.clear()
                session['user_id'] = user['user_id']
                session['email'] = user['email']
                session['is_admin'] = is_admin_user
                return jsonify({
                    'success': True,
                    'message': 'Login successful',
                    'user_id': user['user_id'],
                    'name': user['name'],
                    'email': user['email'],
                    'is_admin': is_admin_user
                }), 200
            else:
                return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({'success': False, 'message': 'Unable to sign in'}), 500


@app.route('/api/logout', methods=['POST'])
def logout():
    """Clear server-side session"""
    session.clear()
    return jsonify({'success': True, 'message': 'Signed out'}), 200

# ========================================
# FLIGHT ROUTES
# ========================================

@app.route('/api/flights', methods=['GET'])
def get_flights():
    """Get all flights"""
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute("""
                SELECT flight_id, flight_name, source, destination,
                       departure_time, arrival_time, price, available_seats
                FROM flights
                ORDER BY departure_time
            """)
            flights = cursor.fetchall()

            return jsonify({
                'success': True,
                'flights': flights
            }), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Get flights error: {e}")
        return jsonify({'success': False, 'message': 'Unable to load flights'}), 500

@app.route('/api/search-flights', methods=['POST'])
def search_flights():
    """Search for available flights"""
    try:
        data = request.get_json()
        source = data.get('source', '').upper()
        destination = data.get('destination', '').upper()
        departure_date = data.get('departure_date')

        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            query = """
                SELECT flight_id, flight_name, source, destination, 
                       departure_time, arrival_time, price, available_seats
                FROM flights
                WHERE UPPER(source) = %s AND UPPER(destination) = %s
                AND available_seats > 0
                ORDER BY departure_time
            """
            cursor.execute(query, (source, destination))
            flights = cursor.fetchall()

            return jsonify({
                'success': True,
                'flights': flights
            }), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Search flights error: {e}")
        return jsonify({'success': False, 'message': 'Unable to search flights'}), 500

# ========================================
# BOOKING ROUTES
# ========================================

@app.route('/api/book-flight', methods=['POST'])
@require_auth
def book_flight():
    """Book a flight (authenticated, server-verified pricing)"""
    try:
        data = request.get_json(silent=True) or {}
        user_id = session['user_id']
        flight_id = data.get('flight_id')
        passengers = data.get('passengers', [])
        seats = data.get('seats', [])

        if not flight_id or not isinstance(passengers, list) or not isinstance(seats, list) or not passengers or len(passengers) != len(seats):
            return jsonify({'success': False, 'message': 'Invalid booking payload'}), 400

        if len(seats) > 6:
            return jsonify({'success': False, 'message': 'Maximum 6 seats per booking'}), 400

        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            # Check flight availability & compute authoritative price server-side
            cursor.execute(
                "SELECT available_seats, price FROM flights WHERE flight_id = %s FOR UPDATE",
                (flight_id,)
            )
            flight = cursor.fetchone()

            if not flight or flight['available_seats'] < len(seats):
                return jsonify({'success': False, 'message': 'Not enough seats available'}), 400

            server_total_price = float(flight['price']) * len(seats)

            # Create booking
            cursor.execute("""
                INSERT INTO bookings (user_id, flight_id, total_price, status)
                VALUES (%s, %s, %s, %s)
            """, (user_id, flight_id, server_total_price, 'confirmed'))

            booking_id = cursor.lastrowid

            # Add passengers
            for i, passenger in enumerate(passengers):
                cursor.execute("""
                    INSERT INTO passengers (booking_id, name, email, phone, seat_number)
                    VALUES (%s, %s, %s, %s, %s)
                """, (
                    booking_id,
                    passenger.get('name'),
                    passenger.get('email'),
                    passenger.get('phone'),
                    seats[i]
                ))

            # Update available seats
            cursor.execute("""
                UPDATE flights
                SET available_seats = available_seats - %s
                WHERE flight_id = %s
            """, (len(seats), flight_id))

            # Mark seats as booked
            for seat in seats:
                cursor.execute("""
                    INSERT INTO seats (flight_id, seat_number, is_booked, booking_id)
                    VALUES (%s, %s, TRUE, %s)
                    ON DUPLICATE KEY UPDATE is_booked = TRUE, booking_id = %s
                """, (flight_id, seat, booking_id, booking_id))

            connection.commit()

            return jsonify({
                'success': True,
                'message': 'Flight booked successfully',
                'booking_id': booking_id
            }), 201

        except Exception as e:
            connection.rollback()
            raise

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Booking error: {e}")
        return jsonify({'success': False, 'message': 'Unable to complete booking'}), 500

@app.route('/api/bookings/<int:user_id>', methods=['GET'])
@require_auth
def get_user_bookings(user_id):
    """Get user bookings (owner or admin only)"""
    if session.get('user_id') != user_id and not session.get('is_admin'):
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute("""
                SELECT b.booking_id, b.user_id, b.flight_id, b.booking_date, 
                       b.total_price, b.status,
                       f.flight_name, f.source, f.destination, f.departure_time
                FROM bookings b
                JOIN flights f ON b.flight_id = f.flight_id
                WHERE b.user_id = %s
                ORDER BY b.booking_date DESC
            """, (user_id,))

            bookings = cursor.fetchall()

            return jsonify({
                'success': True,
                'bookings': bookings
            }), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Get bookings error: {e}")
        return jsonify({'success': False, 'message': 'Unable to load bookings'}), 500

# ========================================
# ADMIN ROUTES
# ========================================

@app.route('/api/admin/add-flight', methods=['POST'])
@require_admin
def admin_add_flight():
    """Add a new flight (Admin only)"""
    try:
        data = request.get_json(silent=True) or {}
        flight_name = str(data.get('flight_name', '')).strip()[:50]
        source = str(data.get('source', '')).strip().upper()[:100]
        destination = str(data.get('destination', '')).strip().upper()[:100]
        departure_time = data.get('departure_time')
        arrival_time = data.get('arrival_time')
        try:
            price = float(data.get('price'))
            total_seats = int(data.get('total_seats'))
        except (TypeError, ValueError):
            return jsonify({'success': False, 'message': 'Price and total_seats must be valid numbers'}), 400

        if not all([flight_name, source, destination, departure_time, arrival_time]) or price <= 0 or total_seats < 1 or total_seats > 600:
            return jsonify({'success': False, 'message': 'Invalid flight details'}), 400

        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor()

        try:
            cursor.execute("""
                INSERT INTO flights 
                (flight_name, source, destination, departure_time, arrival_time, price, total_seats, available_seats)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (flight_name, source, destination, departure_time, arrival_time, price, total_seats, total_seats))

            connection.commit()
            flight_id = cursor.lastrowid

            # Create seats for the flight
            for seat in range(1, total_seats + 1):
                cursor.execute("""
                    INSERT INTO seats (flight_id, seat_number, is_booked)
                    VALUES (%s, %s, FALSE)
                """, (flight_id, seat))

            connection.commit()

            return jsonify({
                'success': True,
                'message': 'Flight added successfully',
                'flight_id': flight_id
            }), 201

        except mysql.connector.Error as e:
            if e.errno == 1062:
                return jsonify({'success': False, 'message': 'Flight name already exists'}), 400
            raise

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Add flight error: {e}")
        return jsonify({'success': False, 'message': 'Unable to add flight'}), 500

@app.route('/api/admin/delete-flight/<int:flight_id>', methods=['DELETE'])
@require_admin
def admin_delete_flight(flight_id):
    """Delete a flight (Admin only)"""
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor()

        try:
            cursor.execute("DELETE FROM seats WHERE flight_id = %s", (flight_id,))
            cursor.execute("DELETE FROM flights WHERE flight_id = %s", (flight_id,))
            deleted = cursor.rowcount
            connection.commit()

            if deleted == 0:
                return jsonify({'success': False, 'message': 'Flight not found'}), 404

            return jsonify({'success': True, 'message': 'Flight deleted successfully'}), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Delete flight error: {e}")
        return jsonify({'success': False, 'message': 'Unable to delete flight'}), 500

@app.route('/api/admin/users', methods=['GET'])
@require_admin
def admin_get_users():
    """Get all users (Admin only)"""
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute("SELECT user_id, name, email, created_at FROM users ORDER BY created_at DESC")
            users = cursor.fetchall()

            return jsonify({'success': True, 'users': users}), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Get users error: {e}")
        return jsonify({'success': False, 'message': 'Unable to load users'}), 500

@app.route('/api/admin/delete-user/<int:user_id>', methods=['DELETE'])
@require_admin
def admin_delete_user(user_id):
    """Delete a user (Admin only)"""
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor()

        try:
            cursor.execute("DELETE FROM users WHERE user_id = %s", (user_id,))
            connection.commit()

            if cursor.rowcount == 0:
                return jsonify({'success': False, 'message': 'User not found'}), 404

            return jsonify({'success': True, 'message': 'User deleted successfully'}), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Delete user error: {e}")
        return jsonify({'success': False, 'message': 'Unable to delete user'}), 500

@app.route('/api/admin/bookings', methods=['GET'])
@require_admin
def admin_get_bookings():
    """Get all bookings (Admin only)"""
    try:
        connection = get_db_connection()
        if connection is None:
            return jsonify({'success': False, 'message': 'Database connection error'}), 500

        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute("""
                SELECT b.booking_id, b.user_id, b.flight_id, b.booking_date,
                       b.total_price, b.status,
                       u.name as user_name, f.flight_name
                FROM bookings b
                JOIN users u ON b.user_id = u.user_id
                JOIN flights f ON b.flight_id = f.flight_id
                ORDER BY b.booking_date DESC
            """)

            bookings = cursor.fetchall()

            return jsonify({'success': True, 'bookings': bookings}), 200

        finally:
            cursor.close()
            connection.close()

    except Exception as e:
        print(f"Get bookings error: {e}")
        return jsonify({'success': False, 'message': 'Unable to load bookings'}), 500

# ========================================
# HEALTH CHECK
# ========================================

# ========================================
# PAGE ROUTES
# ========================================

@app.route('/')
def index():
    """Serve the main index page"""
    return app.send_static_file('index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    try:
        return app.send_static_file(path)
    except:
        return app.send_static_file('index.html')

# ========================================
# ANALYTICS & DATA SCIENCE API ROUTES
# ========================================

@app.route('/api/analytics/overview', methods=['GET'])
def analytics_overview():
    """Return fleet KPIs, price distribution stats & route counts (MySQL with graceful fallback)"""
    import statistics
    prices = []
    routes = 0
    total_bookings = 0
    total_revenue = 0.0
    source_mode = 'mysql'

    connection = get_db_connection()
    if connection is not None:
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute("SELECT price, source, destination FROM flights")
            rows = cursor.fetchall()
            prices = [float(r['price']) for r in rows]
            routes = len({(r['source'], r['destination']) for r in rows})
            cursor.execute("SELECT COUNT(*) as cnt, COALESCE(SUM(total_price), 0) as rev FROM bookings")
            b = cursor.fetchone()
            total_bookings = int(b['cnt']) if b else 0
            total_revenue = float(b['rev']) if b else 0.0
        except Exception:
            source_mode = 'fallback'
        finally:
            cursor.close()
            connection.close()
    else:
        source_mode = 'fallback'

    if not prices:
        prices = [5500, 6200, 5800, 6500, 7000, 4800, 5200, 4500, 3800, 2500, 18000, 45000]
        routes = 10

    sorted_p = sorted(prices)
    return jsonify({
        'success': True,
        'data_source': source_mode,
        'flight_count': len(prices),
        'unique_routes': routes,
        'total_bookings': total_bookings,
        'total_revenue': round(total_revenue, 2),
        'price_stats': {
            'min': min(prices),
            'max': max(prices),
            'mean': round(statistics.mean(prices), 2),
            'median': round(statistics.median(prices), 2),
            'stdev': round(statistics.stdev(prices), 2) if len(prices) > 1 else 0.0,
            'p25': sorted_p[int(len(sorted_p) * 0.25)],
            'p75': sorted_p[int(len(sorted_p) * 0.75)]
        }
    }), 200


@app.route('/api/analytics/forecast', methods=['GET'])
def analytics_forecast():
    """Return 30-day dynamic pricing forecast series with 95% CI band"""
    import math
    base_price = float(request.args.get('base_price', 5500))
    occupancy = float(request.args.get('occupancy', 68)) / 100.0
    seasonality = float(request.args.get('seasonality', 1.0))
    series = []
    for d in range(31):
        days_out = 30 - d
        urgency = 0.28 * math.exp(-days_out / 7.5)
        load_eff = 0.22 * (occupancy - 0.55)
        cycle = 0.055 * math.sin((d * 2 * math.pi) / 7 + 0.6)
        pred = round(base_price * max(0.76, (1 + urgency + load_eff + cycle) * seasonality))
        ci = round(pred * (0.04 + 0.0022 * d))
        series.append({'day': d, 'days_out': days_out, 'predicted': pred, 'low': pred - ci, 'high': pred + ci})
    avg_future = sum(p['predicted'] for p in series[1:]) / 30.0
    delta_pct = ((avg_future - series[0]['predicted']) / max(1, series[0]['predicted'])) * 100
    signal = 'BUY NOW' if delta_pct >= 4 else 'WAIT' if delta_pct <= -4 else 'FAIR PRICE'
    return jsonify({
        'success': True,
        'signal': signal,
        'expected_delta_pct': round(delta_pct, 2),
        'series': series
    }), 200


@app.route('/api/analytics/export-csv', methods=['GET'])
def analytics_export_csv():
    """Export flights table directly as downloadable CSV for Pandas/Notebooks"""
    import csv, io
    from flask import Response
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(['flight_id', 'flight_name', 'source', 'destination', 'departure_time', 'arrival_time', 'price', 'total_seats', 'available_seats'])
    connection = get_db_connection()
    if connection is not None:
        cursor = connection.cursor()
        try:
            cursor.execute("SELECT flight_id, flight_name, source, destination, departure_time, arrival_time, price, total_seats, available_seats FROM flights")
            for row in cursor.fetchall():
                writer.writerow([_safe_csv_cell(v) for v in row])
        finally:
            cursor.close()
            connection.close()
    else:
        writer.writerow([1, 'AI101', 'MUMBAI', 'DELHI', '06:00', '08:30', 5500, 180, 42])
        writer.writerow([2, 'UK201', 'MUMBAI', 'BANGALORE', '05:30', '07:45', 4800, 180, 64])
    return Response(buf.getvalue(), mimetype='text/csv', headers={'Content-Disposition': 'attachment; filename=skybook_flights_db.csv'})


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Server is running'}), 200

# ========================================
# ERROR HANDLERS
# ========================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'success': False, 'message': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'success': False, 'message': 'Internal server error'}), 500

# ========================================
# MAIN EXECUTION
# ========================================

if __name__ == '__main__':
    # Initialize database
    print("\n========================================")
    print("Starting Flight Booking System")
    print("========================================\n")
    
    if init_database():
        populate_sample_flights()
    
    print("\n========================================")
    print("Flask Server Starting...")
    print("========================================")
    print("Server: http://localhost:5000")
    print("Open your browser at: http://localhost:5000")
    print("========================================\n")
    
    # Run Flask app (debug disabled by default for security!)
    app.run(
        host=os.environ.get('HOST', '127.0.0.1'),
        port=int(os.environ.get('PORT', '5000')),
        debug=os.environ.get('FLASK_DEBUG', 'false').lower() == 'true',
        threaded=True
    )
