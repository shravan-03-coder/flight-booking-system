# Flight Ticket Booking System - Complete Setup Guide

## 📋 Prerequisites

- **Python 3.8+** installed on your system
- **MySQL 8.0+** installed and running
- **Text Editor** (VS Code, Sublime Text, etc.)
- **Web Browser** (Chrome, Firefox, Safari, Edge)
- **pip** (Python package manager)

---

## 🔧 Step-by-Step Installation

### Step 1: Download Project Files

Download all the project files to a folder:
```
flight-booking-system/
├── index.html
├── login.html
├── search_flights.html
├── booking.html
├── confirmation.html
├── admin.html
├── styles.css
├── script.js
├── app.py
└── requirements.txt
```

### Step 2: Setup MySQL Database

#### On Windows:
1. Open MySQL Command Line Client
2. Enter your root password
3. Run these commands:

```sql
-- Create database
CREATE DATABASE flight_booking_system;

-- Select database
USE flight_booking_system;

-- Create Users table
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Flights table
CREATE TABLE flights (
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
);

-- Create Bookings table
CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    flight_id INT NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'confirmed',
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id)
);

-- Create Passengers table
CREATE TABLE passengers (
    passenger_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    seat_number INT NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);

-- Create Seats table
CREATE TABLE seats (
    seat_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    seat_number INT NOT NULL,
    is_booked BOOLEAN DEFAULT FALSE,
    booking_id INT,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id),
    UNIQUE KEY unique_seat (flight_id, seat_number)
);
```

#### On macOS (Homebrew):
```bash
# Start MySQL
brew services start mysql

# Connect to MySQL
mysql -u root

# Then run the SQL commands above
```

#### On Linux:
```bash
# Start MySQL service
sudo service mysql start

# Connect to MySQL
mysql -u root -p

# Then run the SQL commands above
```

### Step 3: Configure Python Backend

1. Open `app.py` in your text editor
2. Find this section:
```python
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'your_password',  # ← Change this
    'database': 'flight_booking_system'
}
```

3. Replace `'your_password'` with your MySQL root password

### Step 4: Install Python Dependencies

#### Using Command Prompt/Terminal:

```bash
# Navigate to project directory
cd flight-booking-system

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment

# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

### Step 5: Run the Application

#### Start the Flask Server:

```bash
# Make sure virtual environment is activated
python app.py
```

You should see:
```
========================================
Starting Flight Ticket Booking System
========================================

✓ Database initialized successfully!

========================================
Flask Server Starting...
========================================
Server: http://localhost:5000
========================================
```

#### Open in Web Browser:

Go to your browser and open:
```
http://localhost:5000/
```

or 

```
http://localhost:5000/index.html
```

---

## 🎯 How to Use the System

### For Users:

1. **Home Page** (`index.html`)
   - View features and statistics
   - Click "Search Flights Now" button

2. **Register** (First time)
   - Click "Login / Register" button
   - Fill in Name, Email, Password
   - Click "Create Account"

3. **Login**
   - Enter Email and Password
   - Click "Sign In"
   - You'll be redirected to search flights

4. **Search Flights**
   - **From**: Type city name (autocomplete suggestions appear)
   - **To**: Type destination city (autocomplete suggestions appear)
   - **Departure Date**: Select date from calendar
   - **Passengers**: Select 1-9 passengers
   - Click "Search Flights"

5. **Book Flight**
   - View available flights
   - Click "Book Now" on your preferred flight

6. **Select Seats**
   - Click on available GREEN seats (equal to number of passengers)
   - Selected seats turn BLUE
   - Click to deselect

7. **Enter Passenger Details**
   - Fill in Name, Email, Phone for each passenger
   - Information is required for all passengers

8. **Payment**
   - Select payment method (Credit Card, Debit Card, PayPal, Bank Transfer)
   - Check "I agree to terms and conditions"
   - Click "Confirm Booking"

9. **Confirmation**
   - View booking confirmation
   - Download ticket as .txt file
   - Note your Booking ID for records

10. **Logout**
    - Click "Logout" button in navbar
    - You'll be redirected to login page

### For Admin:

1. **Access Admin Panel**
   - Open: `http://localhost:5000/admin.html`

2. **Dashboard Tab**
   - View statistics:
     - Total Users
     - Total Flights
     - Total Bookings
     - Total Revenue

3. **Users Tab**
   - View all registered users
   - See: User ID, Name, Email
   - **Delete users** (click Delete button with confirmation)

4. **Flights Tab**
   - **Add new flight**:
     - Enter Flight Name (e.g., AA101)
     - Enter Source city
     - Enter Destination city
     - Enter Departure time
     - Enter Arrival time
     - Enter Price
     - Enter Total Seats
     - Click "Add Flight"
   
   - **Delete flights** (click Delete button next to flight)

5. **Bookings Tab**
   - View all bookings
   - See: Booking ID, User, Flight, Passengers, Price, Date
   - **Cancel bookings** (click Cancel button with confirmation)

---

## 🧪 Demo Login Credentials

Already created in the system:

**Email**: `demo@example.com`  
**Password**: `demo123`

Or create a new account using the Register tab.

---

## 🛫 Sample Cities for Autocomplete

When searching for flights, you can use these cities:

**United States:**
New York, Los Angeles, Chicago, Houston, Phoenix, Philadelphia, San Antonio, San Diego, Dallas, San Jose

**Europe:**
London, Paris, Berlin, Madrid, Rome, Barcelona, Amsterdam, Istanbul, Vienna, Prague

**Asia:**
Tokyo, Singapore, Hong Kong, Bangkok, Shanghai, Beijing, Seoul, Mumbai, Delhi, Dubai

**Others:**
Sydney, Toronto, Vancouver, Mexico City, São Paulo, Buenos Aires, Rio de Janeiro

---

## 🚀 Testing the System

### Test Case 1: User Registration
1. Go to http://localhost:5000/login.html
2. Click "Register" tab
3. Enter: Name, Email, Password, Confirm Password
4. Click "Create Account"
5. Switch to "Login" and login with your credentials

### Test Case 2: Multiple Seat Booking
1. Login with your account
2. Search: From: "New York" To: "Los Angeles"
3. Select Departure Date (today or future)
4. Set Passengers to "3"
5. Click "Search Flights"
6. Click "Book Now" on any flight
7. **Select 3 different seats** from the seat map
8. Fill passenger details for all 3 passengers
9. Click "Confirm Booking"
10. View confirmation with all 3 passengers and seats

### Test Case 3: Admin User Management
1. Open http://localhost:5000/admin.html
2. Go to "Users" tab
3. See all registered users
4. Click "Delete" on any user
5. User is removed from database

### Test Case 4: Admin Flight Management
1. Open http://localhost:5000/admin.html
2. Go to "Flights" tab
3. Add new flight:
   - Flight Name: "BA999"
   - Source: "Berlin"
   - Destination: "Brussels"
   - Dep Time: "10:00"
   - Arr Time: "11:30"
   - Price: "95"
   - Total Seats: "150"
4. Flight appears in list
5. Search and book this flight from user account

---

## ⚠️ Troubleshooting

### Problem: "Connection refused" error
**Solution**: 
- Make sure MySQL is running
- Check DB_CONFIG in app.py has correct password
- Restart MySQL service

### Problem: "Port 5000 already in use"
**Solution**:
- Find process using port 5000
- Kill the process or change port in app.py:
```python
app.run(port=5001)  # Change to different port
```

### Problem: "No module named 'flask'"
**Solution**:
- Make sure virtual environment is activated
- Run: `pip install -r requirements.txt`

### Problem: Tables not created
**Solution**:
- Run the SQL commands manually in MySQL
- Or delete database and run app.py again (it auto-creates tables)

### Problem: Cannot login/register
**Solution**:
- Check MySQL is running
- Check database tables are created
- Check DB_CONFIG password is correct

### Problem: Autocomplete not showing suggestions
**Solution**:
- Clear browser cache
- Refresh page (Ctrl+F5 or Cmd+Shift+R)
- Check console for JavaScript errors

---

## 📞 Support Notes

- **Frontend files** (HTML, CSS, JS): Can be edited and changes take effect immediately
- **Backend** (Python/Flask): Requires restart after changes
  - Press Ctrl+C in terminal to stop
  - Run `python app.py` to restart

- **Database**: 
  - Can be managed through MySQL Workbench
  - Or command line with `mysql -u root -p`

---

## 🔒 Security Notes for Production

Before deploying to production:

1. **Change Flask Secret Key**:
   ```python
   app.secret_key = 'generate_a_random_string_here'
   ```

2. **Set Debug Mode to False**:
   ```python
   debug=False
   ```

3. **Use Environment Variables for DB Password**:
   ```python
   import os
   password = os.getenv('DB_PASSWORD')
   ```

4. **Use HTTPS** instead of HTTP

5. **Implement Rate Limiting** for login attempts

6. **Use Password Hashing** (already implemented with Werkzeug)

---

## 📚 File Descriptions

| File | Purpose |
|------|---------|
| index.html | Home page with features |
| login.html | Login and registration |
| search_flights.html | Flight search with autocomplete |
| booking.html | Seat selection and passenger details |
| confirmation.html | Booking confirmation and ticket download |
| admin.html | Admin dashboard and management |
| styles.css | All styling for all pages |
| script.js | JavaScript with autocomplete functionality |
| app.py | Flask backend with all API endpoints |
| requirements.txt | Python dependencies |

---

## 🎓 Learning Resources

- **HTML**: https://developer.mozilla.org/en-US/docs/Web/HTML
- **CSS**: https://developer.mozilla.org/en-US/docs/Web/CSS
- **JavaScript**: https://developer.mozilla.org/en-US/docs/Web/JavaScript
- **Flask**: https://flask.palletsprojects.com/
- **MySQL**: https://dev.mysql.com/doc/

---

## ✅ Verification Checklist

After setup, verify:

- [ ] MySQL database is running
- [ ] Python dependencies installed
- [ ] Flask server is running at http://localhost:5000
- [ ] Can access home page
- [ ] Can register new account
- [ ] Can login with credentials
- [ ] Can search for flights
- [ ] Autocomplete shows cities
- [ ] Can select multiple seats
- [ ] Can complete booking
- [ ] Can access admin panel
- [ ] Can view users and delete them
- [ ] Can add and delete flights

---

## 🎉 Congratulations!

Your Flight Ticket Booking System is now fully set up and ready to use!

**Happy Booking! ✈️**
