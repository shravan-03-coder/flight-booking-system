"""
Setup Database for Flight Booking System
"""
import mysql.connector

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
}

try:
    # Connect without database to create it
    connection = mysql.connector.connect(**DB_CONFIG)
    cursor = connection.cursor()
    
    # Create database
    cursor.execute("CREATE DATABASE IF NOT EXISTS flight_booking_system")
    print("✓ Database 'flight_booking_system' created/verified")
    
    # Use the database
    cursor.execute("USE flight_booking_system")
    
    # Create Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Users table created")
    
    # Create Flights table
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
    print("✓ Flights table created")
    
    # Create Bookings table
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
    print("✓ Bookings table created")
    
    # Create Passengers table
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
    print("✓ Passengers table created")
    
    # Create Seats table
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
    print("✓ Seats table created")
    
    # Insert sample data - users
    from werkzeug.security import generate_password_hash
    cursor.execute("INSERT IGNORE INTO users (name, email, password) VALUES (%s, %s, %s)", 
                   ('Demo User', 'demo@example.com', generate_password_hash('demo123')))
    print("✓ Demo user created")
    
    # Insert sample data - flights
    flights = [
        ('AA101', 'New York', 'Los Angeles', '08:00:00', '11:30:00', 250, 180, 180),
        ('UA202', 'New York', 'Los Angeles', '14:30:00', '18:00:00', 180, 180, 180),
        ('DL303', 'New York', 'Los Angeles', '18:15:00', '21:45:00', 220, 180, 180),
        ('BA404', 'London', 'Paris', '09:00:00', '11:15:00', 120, 150, 150),
        ('LH505', 'London', 'Paris', '15:00:00', '17:15:00', 140, 150, 150),
        ('AF606', 'Paris', 'Tokyo', '22:00:00', '16:30:00', 850, 200, 200),
    ]
    cursor.executemany("INSERT IGNORE INTO flights (flight_name, source, destination, departure_time, arrival_time, price, total_seats, available_seats) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)", flights)
    print("✓ Sample flights created")
    
    connection.commit()
    cursor.close()
    connection.close()
    
    print("\n✅ Database setup complete!")
    print("Login with: demo@example.com / demo123")
    
except Exception as e:
    print(f"Error: {e}")
