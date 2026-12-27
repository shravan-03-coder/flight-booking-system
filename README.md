# SkyBook Skyline — Spatial Flight Booking & Aviation Data Science Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-skybook03.netlify.app-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://skybook03.netlify.app/)

> **Live Demo:** [SkyBook — Aviation Sky Flight Booking & Fleet Explorer](https://skybook03.netlify.app/)

A full-stack **spatial flight booking web application** built with **HTML5 Canvas, CSS3, JavaScript, Python Flask, and MySQL** — featuring an interactive **top-down cutaway aircraft explorer**, **first-person cabin window POV**, **4 real commercial aircraft models**, **live sky mood themes**, and an **Admin-protected Revenue & Aviation Data Science Lab**.

---

## ✨ What's New (Major Upgrade)

### 🛩️ Spatial Aircraft Booking & Sky Experience
- **Stratosphere Sky Theme**: High-altitude cobalt sky with multi-layer drifting cumulus clouds, sunlit **engine contrails**, metallic swept wings with winglets & flaps, **red/green wingtip navigation strobes**, anti-collision beacons, and cockpit windshield reflections.
- **Live Sky Mood Toggles**: Switch instantaneously between **Day Sky**, **Sunset**, and **Night** modes across both the cutaway aircraft and first-person cabin windows.
- **Top-Down Cutaway Fuselage Explorer**: Drag horizontally across the aircraft or jump via cabin pills across 3 luxury tiers:
  - **Royal First Suite (1–1):** Walnut-wood flooring, geometric brass diamond inlays, lie-flat linen beds, quiet acoustics (~52–56 dB).
  - **Business Class (2–2):** Deep emerald-teal velvet reclining armchairs, wide panoramic windows, diamond aisle carpet.
  - **Economy Classic (3–3):** Sky-blue LED ceiling cove lighting, ergonomic seats, and Row 15 extra legroom.
- **Interactive First-Person Cabin POV**: Click any seat to step inside with smooth cursor/drag look-around parallax, live sky window view, cabin comfort specs (pitch, recline, noise dB), and one-click cabin upgrade upsells (`Want more? Royal Suite →`).
- **Tactile Luxury Boarding Pass**: Perforated ivory ticket card with procedural aerial destination art, SVG barcode, cabin class badge (`F` / `B` / `E`), estimated CO₂ footprint, download & print support.

### ✈️ Multi-Aircraft Fleet & Live Synced Seat Booking
Every route is mapped to an authentic aircraft model sharing one deterministic seat engine:
- **Airbus A320neo** (2 engines · Narrow-body · 68 modeled cabin seats)
- **Boeing 737 MAX 8** (2 engines · Narrow-body · split-tip winglets)
- **Boeing 787-9 Dreamliner** (2 engines · Wide-body · larger dimmable windows)
- **Airbus A380-800 Superjumbo** (4 engines · Heavy Quad-Jet · expansive suites & contrails)
- **Persistent Seat Sync**: Booking a seat locks it live across the cutaway map, remaining availability count, and boarding pass. Cancelling in **My Trips** (`my_bookings.html`) immediately **releases the seat back onto the airplane**.

### 📊 Analytical & Data Science Lab (`analytics.html`)
- **Traveler Insights (Public)**:
  - **30-Day Fare Forecast & Buy Signal**: Predicted trajectory with **95% confidence band**, `BUY NOW` / `WAIT` signal, and interactive load factor / seasonality / fuel index sliders.
  - **Route Network & EDA**: Great-circle India route map with hub centrality hover, **Pearson correlation matrix heatmap**, price distribution histogram (median, IQR, skewness), and **OLS regression** (Distance vs Fare).
  - **Demand Timing & CO₂ Modeling**: Day-of-week × Hour demand heatmap and cabin-class carbon footprint comparison (`1.0×` Economy · `1.9×` Business · `3.2×` Royal Suite).
- **Cutaway Seat Heatmaps & TOPSIS AI** (`booking.html`):
  - Live overlays directly on the aircraft cutaway: `Cabin View`, `Occupancy %`, `Comfort Score`, `Quiet dB`, and Admin-only `Rev Yield ★`.
  - Multi-criteria **TOPSIS Smart Seat Recommender** (Balanced, Quietest, Lowest Fare, Luxury).

### 🔒 Role-Based Admin Access & Revenue Intelligence Suite
- Sensitive dashboards, revenue figures, funnel telemetry, and dataset exports are **hidden and locked** for travelers and guests; direct access to `admin.html` redirects non-admins to `login.html`.
- **Admin-Only Revenue & Profit Intelligence** (`admin.html` & unlocked `analytics.html`):
  - **KPIs**: Projected Total Revenue, Net Operating Profit, Margin %, Unit RASK, Avg Ticket Value, and Cancellation Leakage.
  - **Charts**: 12-Month Revenue Trend vs Target, Cabin Class Revenue Mix Donut, Top 8 Revenue Routes, Route Yield vs Load Factor Quadrant Matrix, and Airline Market Share.
  - **Interactive Break-Even & Profit Simulator**: Tune average fare, operating cost, capacity, and load factor to calculate break-even seats & profit margin live.
  - **Funnel & A/B Z-Test Calculator**: Live session telemetry funnel + Two-Proportion Z-Test comparing Classic Grid vs Spatial 3D UI (`p`-value, Z-score, relative lift %).
  - **Dataset Explorer & Python Export**: One-click CSV/JSON exports (`skybook_flights.csv`, `skybook_revenue_report.csv`, `skybook_bookings.csv`) and ready-to-run Pandas / Scikit-learn snippet.

---

## 📁 Project Structure

```text
flight-booking-system/
├── backend/
│   ├── app.py                   # Flask API server + analytics endpoints + MySQL fallback
│   └── requirements.txt         # Python dependencies
├── database/
│   ├── database.sql             # MySQL schema & sample seed data
│   └── setup_database.py        # Database setup helper
├── frontend/
│   ├── index.html               # Sky hero cutaway, fleet showcase & quick search
│   ├── search_flights.html      # Smart flight search, aircraft badges & forecast sparkline
│   ├── booking.html             # Spatial aircraft cutaway, sky moods, POV & seat booking
│   ├── confirmation.html        # Luxury boarding pass ticket card
│   ├── my_bookings.html         # Saved trips & live seat-release cancellations
│   ├── analytics.html           # Traveler insights + Admin Revenue & Data Science Lab
│   ├── admin.html               # Protected Revenue & Fleet Command Center
│   ├── login.html               # Traveler & Admin authentication
│   ├── data-engine.js           # Fleet catalog, seat sync, ML pricing, EDA & revenue math
│   ├── spatial-cabin.js         # HTML5 Canvas sky, multi-aircraft cutaway & POV renderer
│   ├── script.js                # Shared navbar, autocomplete (IATA) & RBAC utilities
│   └── styles.css               # Stratosphere sky & cloud-glass design system
├── START_APP.bat                # Windows startup script
└── README.md                    # Project documentation
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r backend/requirements.txt
```

### 2. Run the Server
```bash
python backend/app.py
```
Open **`http://localhost:5000`** in your browser.

> **Graceful Offline Fallback**: If MySQL is not running locally, SkyBook automatically runs with full sample fleet data, client-side analytics, persistent `localStorage` seat booking sync, and working `/api/analytics/*` fallback endpoints.

### 3. Optional MySQL Setup
Start MySQL 8.0 and run `database/database.sql` (or update `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` environment variables before starting `backend/app.py`). On Windows, you can also use `START_APP.bat`.

---

## 🔌 Backend API Endpoints (`backend/app.py`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/register` | Register a new traveler account |
| `POST` | `/api/login` | Authenticate user |
| `GET` | `/api/flights` | List all available flights |
| `POST` | `/api/search-flights` | Search flights by source & destination |
| `POST` | `/api/book-flight` | Create booking & mark seats booked |
| `GET` | `/api/bookings/<user_id>` | Retrieve bookings for a user |
| `GET` | `/api/analytics/overview` | Fleet price summary & KPI metrics |
| `GET` | `/api/analytics/forecast` | 30-day dynamic pricing forecast with 95% CI |
| `GET` | `/api/analytics/export-csv` | Downloadable flights CSV for Pandas/Notebooks |
| `POST/DELETE` | `/api/admin/*` | Admin fleet, user & booking management |

---

## 🔐 Demo Mode & Security Note
- Traveler quick demo sign-in is available on `login.html` (`demo@skybook.com` / `demo123`).
- Administrator dashboard and revenue tabs are gated to the configured admin account in `frontend/script.js` (kept out of public UI notices).
- **Important for production**: When deploying beyond local demo mode, enforce authentication, password hashing, and admin-only route authorization server-side inside `backend/app.py` with MySQL.

---

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3 (Glassmorphism / Sky Design System), Vanilla JS, HTML5 Canvas 2D/Perspective Rendering
- **Data Science**: OLS Regression, Dynamic Pricing & Elasticity Modeling, TOPSIS Multi-Criteria Scoring, Pearson Correlation, Two-Proportion Z-Test, CO₂ Emission Factors
- **Backend**: Python 3, Flask, Flask-CORS, Werkzeug Security
- **Database**: MySQL 8.0 (with graceful in-browser fallback)

---

## 📄 License
Built for educational, portfolio, and aviation analytics demonstration purposes.
