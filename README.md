# Flight Ticket Booking System

A complete, professional flight ticket booking system built with **HTML, CSS, JavaScript, Python Flask, and MySQL Database**.

## 📋 Project Overview

This is a full-stack web application that allows users to search, book flights with multiple seats, and manage their bookings. The system includes an admin panel for managing flights, users, and bookings.

### Key Features:
- ✈️ **Easy Flight Search** - Search by source, destination, and date
- 🔐 **Secure Authentication** - User login and registration (MANDATORY)
- 💺 **Multiple Seat Booking** - Book 1 or more seats in a single transaction
- 🪑 **Real-time Seat Availability** - Interactive seat selection
- 📱 **Responsive Design** - Works on mobile, tablet, and desktop
- 👨‍💼 **Admin Panel** - Manage flights, users, and bookings
- 🎯 **Beautiful UI** - Modern navbar with big buttons
- 💾 **Persistent Data** - LocalStorage for demo, MySQL for production
- 📧 **Passenger Management** - Collect details for each passenger

## 📁 Project Structure

```
flight-booking-system/
├── index.html              # Home page
├── login.html             # Login/Register page
├── search_flights.html    # Flight search page
├── booking.html           # Booking and seat selection
├── confirmation.html      # Booking confirmation
├── admin.html             # Admin control panel
├── styles.css             # All CSS (responsive)
├── script.js              # JavaScript functionality
├── app.py                 # Python Flask backend
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Flights Table
```sql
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
```

### Bookings Table
```sql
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
```

### Passengers Table
```sql
CREATE TABLE passengers (
    passenger_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    seat_number INT NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);
```

### Seats Table
```sql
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

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- MySQL 8.0+
- pip (Python package manager)
- Modern web browser
- Node.js/npm (optional, for advanced features)

### Step 1: Clone or Download the Project
```bash
# Navigate to your project directory
cd flight-booking-system
```

### Step 2: Setup MySQL Database

1. **Start MySQL Service**
   ```bash
   # On Windows
   net start MySQL80
   
   # On macOS (Homebrew)
   brew services start mysql
   
   # On Linux
   sudo service mysql start
   ```

2. **Create Database**
   ```bash
   mysql -u root -p
   ```
   
   Then in MySQL prompt:
   ```sql
   CREATE DATABASE flight_booking_system;
   USE flight_booking_system;
   ```

3. **Update Database Credentials in app.py**
   ```python
   DB_CONFIG = {
       'host': 'localhost',
       'user': 'root',
       'password': 'your_mysql_password',  # Change this
       'database': 'flight_booking_system'
   }
   ```

### Step 3: Install Python Dependencies

```bash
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

### Step 4: Run the Application

1. **Start Flask Server**
   ```bash
   python app.py
   ```
   
   You should see:
   ```
   ========================================
   Starting Flight Booking System
   ========================================
   ✓ Database initialized successfully!
   
   ========================================
   Flask Server Starting...
   ========================================
   Server: http://localhost:5000
   ```

2. **Open in Browser**
   ```
   http://localhost:5000/index.html
   ```
   or simply
   ```
   http://localhost:5000/
   ```

## 🎯 How to Use

### User Flow:

1. **Home Page**
   - View features and statistics
   - Click "Search Flights Now" button

2. **Login/Register**
   - Must register/login to book flights
   - Switch between Login and Register tabs
   - Uses secure password hashing

3. **Search Flights**
   - Enter: From, To, Departure Date, Number of Passengers
   - View available flights
   - Click "Book Now"

4. **Booking Page**
   - View flight summary
   - **Select Multiple Seats** - Click seats to select (1 or more)
   - Enter passenger details for each seat
   - Select payment method
   - Accept terms and conditions
   - Click "Confirm Booking"

5. **Confirmation**
   - View booking details
   - See all passengers and seats assigned
   - Download ticket
   - Return to home

### Admin Features:

1. **Access Admin Panel**
   - Go to: http://localhost:5000/admin.html

2. **Dashboard**
   - View: Total Users, Flights, Bookings, Revenue

3. **User Management**
   - View all registered users
   - **Delete users** (with confirmation)
   - View email and registration details

4. **Flight Management**
   - Add new flights with details
   - Delete flights
   - View all flights with availability

5. **Booking Management**
   - View all bookings
   - Cancel bookings
   - Track revenue

## 🎨 UI Features

### Beautiful Navbar
- Modern gradient design
- Large, colorful buttons (Green for Login, Red for Logout)
- User welcome message
- Mobile responsive hamburger menu
- Smooth hover effects

### Responsive Design
- Mobile (320px+)
- Tablet (768px+)
- Desktop (1024px+)
- Touch-friendly buttons
- Flexible layouts using CSS Grid

### Visual Elements
- Color-coded status indicators
- Loading spinners
- Success/error messages
- Smooth animations
- Professional typography

## 🔐 Security Features

- Password hashing using Werkzeug
- SQL injection prevention (parameterized queries)
- CORS enabled for cross-origin requests
- Session management
- Input validation (frontend & backend)
- Email format validation
- Password strength checking (min 6 characters)

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🧪 Testing Demo

### Demo Login Credentials:
- Email: `demo@example.com`
- Password: `demo123`

### Sample Flights:
**New York to Los Angeles:**
- AA101: 08:00 AM - 11:30 AM ($250)
- UA202: 02:30 PM - 06:00 PM ($180)
- DL303: 06:15 PM - 09:45 PM ($220)

**London to Paris:**
- BA404: 09:00 AM - 11:15 AM ($120)
- LH505: 03:00 PM - 05:15 PM ($140)

**Paris to Tokyo:**
- AF606: 10:00 PM - 04:30 PM+1 ($850)

## 🔧 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user

### Flights
- `GET /api/flights` - Get all flights
- `POST /api/search-flights` - Search flights

### Bookings
- `POST /api/book-flight` - Create booking
- `GET /api/bookings/<user_id>` - Get user bookings

### Admin
- `POST /api/admin/add-flight` - Add flight
- `DELETE /api/admin/delete-flight/<id>` - Delete flight
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/delete-user/<id>` - Delete user
- `GET /api/admin/bookings` - Get all bookings

## 🐛 Troubleshooting

### MySQL Connection Error
```
Error: Access denied for user 'root'@'localhost'
```
**Solution:** Update password in `app.py`:
```python
'password': 'your_actual_mysql_password'
```

### Port Already in Use
```
OSError: [Errno 48] Address already in use
```
**Solution:** Change port in `app.py`:
```python
app.run(host='localhost', port=5001)  # Change 5000 to 5001
```

### Module Not Found
```
ModuleNotFoundError: No module named 'flask'
```
**Solution:**
```bash
pip install -r requirements.txt
```

### Database Not Created
**Solution:** Run manually in MySQL:
```sql
CREATE DATABASE flight_booking_system;
```

## 📊 Performance Optimization

- Minified CSS and JavaScript ready
- Efficient database queries with indexing
- Responsive images and layouts
- Session storage for speed
- LocalStorage for offline capability

## 🎓 Educational Purpose

This project is designed for:
- College/University assignments
- Learning full-stack web development
- Understanding MVC architecture
- Database design practice
- REST API development

## 📝 Future Enhancements

- Email notifications
- Payment gateway integration (Stripe, PayPal)
- Refund system
- Flight reviews and ratings
- Multi-language support
- Advanced admin analytics
- SMS notifications
- Automated email confirmations
- PDF ticket generation

## 📄 License

This project is provided as-is for educational purposes.

## 👨‍💻 Author

Created: 2024
Project: Flight Ticket Booking System

## 📞 Support

For issues:
1. Check the troubleshooting section
2. Review browser console for JavaScript errors
3. Check Flask console for backend errors
4. Verify MySQL connection

## 🔑 Key Technologies

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Python Flask
- **Database:** MySQL
- **Security:** Werkzeug, Bcrypt hashing
- **API:** REST API with JSON
- **Styling:** Custom CSS (no frameworks)
- **Responsive:** Mobile-first design

## ✨ Special Features

1. **Multi-Seat Booking** - Book 1-9 seats in one transaction
2. **Real-time Availability** - See available seats instantly
3. **Mandatory Authentication** - Cannot book without login
4. **Professional Admin Panel** - Full control of system
5. **Beautiful UI** - Modern, professional design
6. **Responsive** - Works on all devices
7. **Fast** - Optimized performance
8. **Secure** - Password hashing and validation

---

**Thank you for using Flight Ticket Booking System! Happy Coding! ✈️**
