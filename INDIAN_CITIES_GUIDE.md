# Flight Ticket Booking System - Indian Cities Guide

## 🇮🇳 Indian Cities Available in Search

The system now includes **40+ Indian cities** for easy flight search!

### Major Indian Cities Included:

#### Tier 1 Cities (Metropolitan)
- **Mumbai** - Financial hub, Western India
- **Delhi** - National capital
- **Bangalore** - IT hub, South India
- **Hyderabad** - Tech city, South India
- **Chennai** - Gateway to South India

#### Tier 2 Cities (Major)
- Kolkata - Eastern India
- Pune - IT and Education hub
- Ahmedabad - Industrial city, Western India
- Jaipur - Pink city, Northern India
- Lucknow - Cultural hub, Central India

#### Tier 3 Cities (Important)
- Kanpur - Educational center
- Nagpur - Central India
- Indore - Central India
- Thane - Western India
- Bhopal - Central India
- Visakhapatnam - Coastal city, Andhra Pradesh
- Patna - Eastern India
- Vadodara - Gujarat
- Ghaziabad - National Capital Region
- Ludhiana - Punjab
- Coimbatore - Tamil Nadu
- Gurgaon - NCR Tech Hub
- Chandigarh - Northern India
- Kochi - Kerala Gateway
- Surat - Gujarat
- Agra - Tourist destination
- Varanasi - Spiritual city
- Amritsar - Religious hub
- Srinagar - Kashmir
- Guwahati - North East
- Ranchi - Jharkhand
- Bhubaneswar - Odisha
- Raipur - Chhattisgarh
- Aurangabad - Maharashtra
- Nashik - Maharashtra
- Vijaywada - Andhra Pradesh
- Kota - Rajasthan
- Udaipur - Rajasthan
- Jodhpur - Rajasthan

#### International Cities
- New York, Los Angeles, Chicago, Houston, Phoenix
- London, Paris, Berlin, Amsterdam, Barcelona
- Tokyo, Singapore, Hong Kong, Bangkok, Seoul
- Dubai, Toronto, and many more...

---

## 🔍 How to Search Flights with Indian Cities

### Step 1: Login/Register
1. Go to **login.html**
2. Register with your email and password (Mandatory)
3. Or login with demo@example.com / demo123

### Step 2: Search Flights
1. Click on **"Search Flights"** in navbar
2. In **"From"** field, start typing an Indian city:
   - Type "M" → See Mumbai, and more
   - Type "De" → See Delhi
   - Type "Ban" → See Bangalore
3. In **"To"** field, select destination city (same autocomplete)
4. Select **Departure Date**
5. Choose **Number of Passengers** (1-9)
6. Click **Search Flights**

### Step 3: View Results
- See all available flights
- Flight details include:
  - Flight name and airline code
  - Departure and arrival times
  - Duration
  - Price per person
  - Available seats

### Step 4: Book Flight
1. Click **"Book Now"** on your selected flight
2. Select **multiple seats** from the visual seat map
   - Green seats = Available (click to select)
   - Blue seats = Your selected seats
   - Gray seats = Already booked
3. Enter **passenger details** for each seat:
   - Full Name
   - Email
   - Phone Number
4. Choose **payment method**
5. Accept terms and click **"Confirm Booking"**

### Step 5: Get Confirmation
- View booking confirmation
- See all passenger details with assigned seats
- Download ticket

---

## 🎯 Sample Routes (India)

### Popular Domestic Routes:
- Mumbai ↔ Delhi
- Delhi ↔ Bangalore
- Mumbai ↔ Bangalore
- Delhi ↔ Chennai
- Mumbai ↔ Hyderabad
- Bangalore ↔ Hyderabad
- Delhi ↔ Kolkata
- Mumbai ↔ Pune

### International Routes (from Indian Cities):
- Delhi ↔ London
- Mumbai ↔ Dubai
- Bangalore ↔ Singapore
- Chennai ↔ Bangkok
- Delhi ↔ Paris

---

## 💺 Multiple Seat Booking Feature

**NOW YOU CAN BOOK 1 TO 9 SEATS AT ONCE!**

### How to Book Multiple Seats:
1. After selecting a flight, go to seat selection
2. Click on **green seats** to select them
3. Seats turn **blue** when selected
4. Select exactly **the number of passengers** you chose
5. For each seat, fill in **different passenger information**
6. All passengers appear in confirmation with their assigned seats

### Example:
- Choose 3 passengers in search
- Select 3 different seats (they turn blue)
- Fill details for Passenger 1, 2, and 3
- See confirmation with all 3 passengers + their seat numbers

---

## 🔐 Mandatory Login System

**IMPORTANT: You MUST login or register to book flights!**

### Login Features:
1. **Two-step authentication** (Login or Register)
2. **Email validation** (must be valid format)
3. **Password requirements**:
   - Minimum 6 characters
   - Must match confirmation password
4. **Duplicate email check** (prevents duplicate registrations)
5. **Secure password storage** (hashed in database)

### Demo Account:
- Email: `demo@example.com`
- Password: `demo123`

---

## 👨‍💼 Admin Panel Features

### Access Admin Panel:
1. Open **admin.html** (no login required)

### Features:

#### 1. Dashboard
- Total users count
- Total flights count
- Total bookings count
- Total revenue

#### 2. Users Management
- **View all registered users** with:
  - User ID
  - Name
  - Email
- **Delete users** (with confirmation)
- Real-time user count update

#### 3. Flights Management
- Add new flights
- View all flights
- Delete flights
- Update flight information

#### 4. Bookings Management
- View all bookings
- Cancel bookings
- Track revenue

---

## 📱 Responsive Design

The system works perfectly on:

### Mobile Devices (320px and up)
- Single column layout
- Hamburger menu
- Touch-friendly buttons
- Optimized for small screens

### Tablets (768px and up)
- Two-column layout
- Better spacing
- Improved readability

### Desktops (1024px and up)
- Full layout with all features
- Multiple columns
- Professional appearance

---

## 🎨 Beautiful Navbar Features

### Desktop Navbar:
- **Logo** with airplane emoji ✈️
- **Navigation Links**: Home, Search, Admin
- **Large Green Button**: "Login/Register" (35px height)
- **Large Red Button**: "Logout" (35px height)
- **User Welcome Message**: Shows when logged in
- Gradient background (Blue to Purple)
- Sticky positioning (stays on top while scrolling)

### Mobile Navbar:
- Hamburger menu icon
- Collapsible navigation
- Same large buttons
- Optimized for touch

---

## 💾 Sample Flights

Pre-loaded flights for testing:

### Mumbai to Delhi
- **Flight ID1**: 08:00 AM - 11:30 AM ($80)
- **Flight ID2**: 02:30 PM - 06:00 PM ($65)
- **Flight ID3**: 06:15 PM - 09:45 PM ($75)

### Delhi to Bangalore
- **Flight DA1**: 09:00 AM - 12:15 PM ($90)
- **Flight DA2**: 03:00 PM - 06:15 PM ($85)

### Mumbai to Hyderabad
- **Flight MH1**: 10:00 PM - 12:30 AM ($95)

---

## 📊 Database Tables

### Users Table
```
user_id (Primary Key)
name
email (Unique)
password (Hashed)
created_at
```

### Flights Table
```
flight_id (Primary Key)
flight_name
source (City name - e.g., "Mumbai")
destination (City name - e.g., "Delhi")
departure_time
arrival_time
price
total_seats
available_seats
```

### Bookings Table
```
booking_id (Primary Key)
user_id (Foreign Key)
flight_id (Foreign Key)
seat_number
booking_date
```

---

## ✅ Quick Checklist

- ✅ Login/Register mandatory for booking
- ✅ Autocomplete with 40+ Indian cities
- ✅ Multiple seat booking (1-9 seats)
- ✅ Beautiful responsive navbar with big buttons
- ✅ Admin user management with delete option
- ✅ Mobile and desktop responsive
- ✅ Professional UI/UX
- ✅ Secure password handling
- ✅ Real-time seat availability
- ✅ Booking confirmation

---

## 🚀 Getting Started

1. **Start the Flask server**: `python app.py`
2. **Open in browser**: `http://localhost:5000/`
3. **Register/Login** with your details
4. **Search flights** using Indian cities
5. **Book seats** (1 or more)
6. **Get confirmation** with all details

---

## 🎓 Perfect for College Project!

This system demonstrates:
- ✅ HTML structure and forms
- ✅ CSS responsive design
- ✅ JavaScript functionality
- ✅ Python Flask backend
- ✅ MySQL database
- ✅ User authentication
- ✅ Admin functionality
- ✅ Real-world application

**All requirements met! Ready for submission! 🎉**

---

## 📞 Need Help?

Refer to:
- **README.md** - Main documentation
- **SETUP_GUIDE.md** - Installation steps
- **FEATURES.md** - All features explained

---

**Happy Booking! ✈️ Enjoy your flight search with Indian cities! 🇮🇳**
