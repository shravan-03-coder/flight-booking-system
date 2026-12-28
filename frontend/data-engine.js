/* ============================================================================
   SKYBOOK — DATA SCIENCE, AIRCRAFT FLEET, TELEMETRY & REVENUE ENGINE
   Supports 4 real commercial aircraft types with persistent seat booking sync,
   revenue & break-even analytics, dynamic pricing ML, EDA & A/B z-test.
   ============================================================================ */

(function (global) {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. CITY COORDINATES (India + Global)
    // ------------------------------------------------------------------------
    const CITY_COORDS = {
        MUMBAI:      { lat: 19.0760, lon: 72.8777, code: 'BOM', region: 'West India' },
        DELHI:       { lat: 28.6139, lon: 77.2090, code: 'DEL', region: 'North India' },
        BANGALORE:   { lat: 12.9716, lon: 77.5946, code: 'BLR', region: 'South India' },
        CHENNAI:     { lat: 13.0827, lon: 80.2707, code: 'MAA', region: 'South India' },
        KOLKATA:     { lat: 22.5726, lon: 88.3639, code: 'CCU', region: 'East India' },
        HYDERABAD:   { lat: 17.3850, lon: 78.4867, code: 'HYD', region: 'South India' },
        PUNE:        { lat: 18.5204, lon: 73.8567, code: 'PNQ', region: 'West India' },
        JAIPUR:      { lat: 26.9124, lon: 75.7873, code: 'JAI', region: 'North India' },
        AHMEDABAD:   { lat: 23.0225, lon: 72.5714, code: 'AMD', region: 'West India' },
        KOCHI:       { lat: 9.9312,  lon: 76.2673, code: 'COK', region: 'South India' },
        CHANDIGARH:  { lat: 30.7333, lon: 76.7794, code: 'IXC', region: 'North India' },
        GUWAHATI:    { lat: 26.1445, lon: 91.7362, code: 'GAU', region: 'Northeast India' },
        LUCKNOW:     { lat: 26.8467, lon: 80.9462, code: 'LKO', region: 'North India' },
        SRINAGAR:    { lat: 34.0837, lon: 74.7973, code: 'SXR', region: 'North India' },
        BHUBANESWAR: { lat: 20.2961, lon: 85.8245, code: 'BBI', region: 'East India' },
        INDORE:      { lat: 22.7196, lon: 75.8577, code: 'IDR', region: 'Central India' },
        RANCHI:      { lat: 23.3441, lon: 85.3096, code: 'IXR', region: 'East India' },
        SURAT:       { lat: 21.1702, lon: 72.8311, code: 'STV', region: 'West India' },
        VARANASI:    { lat: 25.3176, lon: 82.9739, code: 'VNS', region: 'North India' },
        LONDON:      { lat: 51.5072, lon: -0.1276, code: 'LHR', region: 'Europe' },
        DUBAI:       { lat: 25.2048, lon: 55.2708, code: 'DXB', region: 'Middle East' },
        SINGAPORE:   { lat: 1.3521,  lon: 103.8198, code: 'SIN', region: 'SE Asia' },
        BANGKOK:     { lat: 13.7563, lon: 100.5018, code: 'BKK', region: 'SE Asia' },
        PARIS:       { lat: 48.8566, lon: 2.3522,  code: 'CDG', region: 'Europe' },
        TOKYO:       { lat: 35.6762, lon: 139.6503, code: 'HND', region: 'East Asia' },
        'NEW YORK':  { lat: 40.7128, lon: -74.0060, code: 'JFK', region: 'North America' },
        'LOS ANGELES':{ lat: 34.0522, lon: -118.2437, code: 'LAX', region: 'North America' },
        SYDNEY:      { lat: -33.8688, lon: 151.2093, code: 'SYD', region: 'Oceania' }
    };

    // ------------------------------------------------------------------------
    // 2. REAL COMMERCIAL AIRCRAFT FLEET CATALOG
    //    Single source of truth for cutaway rendering, seat layout & specs!
    // ------------------------------------------------------------------------
    const AIRCRAFT_TYPES = {
        a320neo: {
            id: 'a320neo',
            name: 'Airbus A320neo',
            shortName: 'A320neo',
            category: 'Narrow-body',
            engines: 2,
            wingSweep: 225,
            wingSpan: 245,
            cruiseAlt: '36,000 ft',
            cruiseSpeed: '840 km/h',
            rangeKm: 6300,
            fuelBurnPerKm: 2.3,
            suiteRows: 2,
            businessRows: 4,
            economyRows: 8,
            seatLayout: { suite: ['A','K'], business: ['A','C','H','K'], economy: ['A','B','C','D','E','F'] },
            highlight: 'Quiet LEAP engines · Ideal for domestic trunk routes'
        },
        b737max: {
            id: 'b737max',
            name: 'Boeing 737 MAX 8',
            shortName: 'B737 MAX',
            category: 'Narrow-body',
            engines: 2,
            wingSweep: 240,
            wingSpan: 255,
            cruiseAlt: '37,000 ft',
            cruiseSpeed: '839 km/h',
            rangeKm: 6570,
            fuelBurnPerKm: 2.4,
            suiteRows: 2,
            businessRows: 4,
            economyRows: 9,
            seatLayout: { suite: ['A','K'], business: ['A','C','H','K'], economy: ['A','B','C','D','E','F'] },
            highlight: 'Split-tip winglets · Enhanced overhead sky interior'
        },
        b787: {
            id: 'b787',
            name: 'Boeing 787-9 Dreamliner',
            shortName: 'B787-9',
            category: 'Wide-body',
            engines: 2,
            wingSweep: 285,
            wingSpan: 295,
            cruiseAlt: '41,000 ft',
            cruiseSpeed: '903 km/h',
            rangeKm: 14140,
            fuelBurnPerKm: 4.1,
            suiteRows: 3,
            businessRows: 5,
            economyRows: 8,
            seatLayout: { suite: ['A','K'], business: ['A','C','H','K'], economy: ['A','B','C','D','E','F'] },
            highlight: 'Composite fuselage · Electronic dimmable sky windows'
        },
        a380: {
            id: 'a380',
            name: 'Airbus A380-800 Superjumbo',
            shortName: 'A380-800',
            category: 'Heavy Quad-Jet',
            engines: 4,
            wingSweep: 310,
            wingSpan: 330,
            cruiseAlt: '40,000 ft',
            cruiseSpeed: '900 km/h',
            rangeKm: 14800,
            fuelBurnPerKm: 7.4,
            suiteRows: 4,
            businessRows: 5,
            economyRows: 9,
            seatLayout: { suite: ['A','K'], business: ['A','C','H','K'], economy: ['A','B','C','D','E','F'] },
            highlight: '4-engine flagship · Private sky suites & whisper-quiet deck'
        }
    };

    function pickAircraftForFlight(flight) {
        if (flight && flight.aircraft && AIRCRAFT_TYPES[flight.aircraft]) return flight.aircraft;
        const dist = haversineKm(flight?.source, flight?.destination);
        const name = String(flight?.flight_name || '');
        if (dist >= 4000 || name === 'AI901' || name === 'AF606') return 'a380';
        if (dist >= 1650 || name === 'AI801' || name === 'AI802' || name === 'AI701' || name === 'AI601' || name === 'AA101') return 'b787';
        if (name.startsWith('SG') || name.startsWith('6E') || name.startsWith('SP') || name.startsWith('JP')) return 'b737max';
        return 'a320neo';
    }

    // ------------------------------------------------------------------------
    // 3. CABIN TIERS
    // ------------------------------------------------------------------------
    const CABIN_TIERS = {
        economy: {
            id: 'economy', label: 'Economy', fullName: 'Economy Classic', badge: 'E',
            multiplier: 1.0, co2Multiplier: 1.0, pitchInches: 32, reclineDeg: 108, seatWidth: 18,
            amenities: ['Sky-blue mood LED', 'Ergonomic headrest', 'Window shade control', 'USB-C power'],
            color: '#c9d9eb', accent: '#7ec0f7',
            description: 'Crisp cabin-blue & warm ivory leather seating designed for effortless daylight and night comfort.'
        },
        business: {
            id: 'business', label: 'Business', fullName: 'Premium Business', badge: 'B',
            multiplier: 2.35, co2Multiplier: 1.9, pitchInches: 46, reclineDeg: 155, seatWidth: 22.5,
            amenities: ['Emerald velvet armchair', 'Priority sky lounge', 'Chef dining menu', 'Noise-insulated bay'],
            color: '#216e63', accent: '#56c2b1',
            description: 'Wide 2–2 emerald-teal velvet reclining armchairs framed with brass trim and wide panoramic windows.'
        },
        suite: {
            id: 'suite', label: 'Royal Suite', fullName: 'Royal First Suite', badge: 'F',
            multiplier: 4.8, co2Multiplier: 3.2, pitchInches: 82, reclineDeg: 180, seatWidth: 30,
            amenities: ['Walnut & brass private suite', 'Full lie-flat bed', 'Bespoke tasting menu', 'Dedicated cabin host'],
            color: '#9c5a32', accent: '#ebc578',
            description: 'Enclosed walnut-paneled sky suite with geometric brass inlays, full bed, and serene quiet acoustics.'
        }
    };

    // ------------------------------------------------------------------------
    // 4. MASTER FLIGHT CATALOG (All flights mapped to real aircraft models)
    // ------------------------------------------------------------------------
    const BASE_FLIGHTS = [
        { flight_id: 1,  flight_name: 'AI101', airline: 'Air India',  source: 'MUMBAI', destination: 'DELHI', departure_time: '06:00', arrival_time: '08:30', price: 5500, total_seats: 180, available_seats: 42, aircraft: 'a320neo' },
        { flight_id: 2,  flight_name: 'AI102', airline: 'Air India',  source: 'MUMBAI', destination: 'DELHI', departure_time: '10:00', arrival_time: '12:30', price: 6200, total_seats: 180, available_seats: 28, aircraft: 'b787' },
        { flight_id: 3,  flight_name: 'AI103', airline: 'Air India',  source: 'MUMBAI', destination: 'DELHI', departure_time: '14:00', arrival_time: '16:30', price: 5800, total_seats: 180, available_seats: 54, aircraft: 'a320neo' },
        { flight_id: 4,  flight_name: 'AI104', airline: 'Air India',  source: 'MUMBAI', destination: 'DELHI', departure_time: '18:00', arrival_time: '20:30', price: 6500, total_seats: 180, available_seats: 19, aircraft: 'b737max' },
        { flight_id: 5,  flight_name: 'AI105', airline: 'Air India',  source: 'MUMBAI', destination: 'DELHI', departure_time: '21:00', arrival_time: '23:30', price: 7000, total_seats: 180, available_seats: 31, aircraft: 'b787' },
        { flight_id: 6,  flight_name: 'UK201', airline: 'Vistara',    source: 'MUMBAI', destination: 'BANGALORE', departure_time: '05:30', arrival_time: '07:45', price: 4800, total_seats: 180, available_seats: 64, aircraft: 'a320neo' },
        { flight_id: 7,  flight_name: 'UK202', airline: 'Vistara',    source: 'MUMBAI', destination: 'BANGALORE', departure_time: '09:00', arrival_time: '11:15', price: 5200, total_seats: 180, available_seats: 39, aircraft: 'a320neo' },
        { flight_id: 8,  flight_name: 'UK203', airline: 'Vistara',    source: 'MUMBAI', destination: 'BANGALORE', departure_time: '17:00', arrival_time: '19:15', price: 5800, total_seats: 180, available_seats: 24, aircraft: 'b787' },
        { flight_id: 9,  flight_name: 'SG301', airline: 'SpiceJet',   source: 'MUMBAI', destination: 'CHENNAI', departure_time: '06:00', arrival_time: '08:15', price: 4500, total_seats: 180, available_seats: 72, aircraft: 'b737max' },
        { flight_id: 10, flight_name: 'SG302', airline: 'SpiceJet',   source: 'MUMBAI', destination: 'CHENNAI', departure_time: '12:00', arrival_time: '14:15', price: 4800, total_seats: 180, available_seats: 48, aircraft: 'b737max' },
        { flight_id: 11, flight_name: 'AF401', airline: 'Air France', source: 'MUMBAI', destination: 'KOLKATA', departure_time: '07:00', arrival_time: '09:30', price: 5200, total_seats: 180, available_seats: 51, aircraft: 'b787' },
        { flight_id: 12, flight_name: 'EK501', airline: 'Emirates',   source: 'MUMBAI', destination: 'HYDERABAD', departure_time: '06:30', arrival_time: '08:15', price: 3800, total_seats: 180, available_seats: 57, aircraft: 'a320neo' },
        { flight_id: 13, flight_name: 'EK502', airline: 'Emirates',   source: 'MUMBAI', destination: 'HYDERABAD', departure_time: '14:00', arrival_time: '15:45', price: 4200, total_seats: 180, available_seats: 36, aircraft: 'a320neo' },
        { flight_id: 14, flight_name: 'G801',  airline: 'Go First',   source: 'MUMBAI', destination: 'PUNE', departure_time: '07:00', arrival_time: '08:00', price: 2500, total_seats: 180, available_seats: 88, aircraft: 'a320neo' },
        { flight_id: 15, flight_name: 'DD101', airline: 'Air India',  source: 'DELHI', destination: 'MUMBAI', departure_time: '05:30', arrival_time: '08:00', price: 5800, total_seats: 180, available_seats: 33, aircraft: 'a320neo' },
        { flight_id: 16, flight_name: 'DD102', airline: 'Air India',  source: 'DELHI', destination: 'MUMBAI', departure_time: '09:30', arrival_time: '12:00', price: 6200, total_seats: 180, available_seats: 27, aircraft: 'b787' },
        { flight_id: 17, flight_name: 'DD103', airline: 'Air India',  source: 'DELHI', destination: 'MUMBAI', departure_time: '19:30', arrival_time: '22:00', price: 7000, total_seats: 180, available_seats: 16, aircraft: 'b787' },
        { flight_id: 18, flight_name: 'DD201', airline: 'Vistara',    source: 'DELHI', destination: 'BANGALORE', departure_time: '06:00', arrival_time: '09:00', price: 6500, total_seats: 180, available_seats: 29, aircraft: 'b787' },
        { flight_id: 19, flight_name: 'DD202', airline: 'Vistara',    source: 'DELHI', destination: 'BANGALORE', departure_time: '16:00', arrival_time: '19:00', price: 7200, total_seats: 180, available_seats: 21, aircraft: 'a320neo' },
        { flight_id: 20, flight_name: 'DD301', airline: 'IndiGo',     source: 'DELHI', destination: 'CHENNAI', departure_time: '07:00', arrival_time: '10:00', price: 6200, total_seats: 180, available_seats: 44, aircraft: 'b737max' },
        { flight_id: 21, flight_name: 'DD401', airline: 'IndiGo',     source: 'DELHI', destination: 'KOLKATA', departure_time: '06:30', arrival_time: '08:45', price: 4800, total_seats: 180, available_seats: 58, aircraft: 'a320neo' },
        { flight_id: 22, flight_name: 'DD501', airline: 'IndiGo',     source: 'DELHI', destination: 'HYDERABAD', departure_time: '06:00', arrival_time: '08:30', price: 5500, total_seats: 180, available_seats: 49, aircraft: 'a320neo' },
        { flight_id: 23, flight_name: 'DD601', airline: 'SpiceJet',   source: 'DELHI', destination: 'JAIPUR', departure_time: '07:00', arrival_time: '08:00', price: 2800, total_seats: 150, available_seats: 61, aircraft: 'b737max' },
        { flight_id: 24, flight_name: 'BL101', airline: 'Vistara',    source: 'BANGALORE', destination: 'MUMBAI', departure_time: '05:00', arrival_time: '07:15', price: 5000, total_seats: 180, available_seats: 53, aircraft: 'a320neo' },
        { flight_id: 25, flight_name: 'BL201', airline: 'Vistara',    source: 'BANGALORE', destination: 'DELHI', departure_time: '10:30', arrival_time: '13:30', price: 7200, total_seats: 180, available_seats: 22, aircraft: 'b787' },
        { flight_id: 26, flight_name: 'BL301', airline: 'IndiGo',     source: 'BANGALORE', destination: 'CHENNAI', departure_time: '06:00', arrival_time: '07:15', price: 3000, total_seats: 180, available_seats: 78, aircraft: 'a320neo' },
        { flight_id: 27, flight_name: 'BL401', airline: 'IndiGo',     source: 'BANGALORE', destination: 'HYDERABAD', departure_time: '12:30', arrival_time: '13:45', price: 3200, total_seats: 180, available_seats: 62, aircraft: 'a320neo' },
        { flight_id: 28, flight_name: 'BL501', airline: 'Air India',  source: 'BANGALORE', destination: 'KOLKATA', departure_time: '07:00', arrival_time: '09:30', price: 5500, total_seats: 180, available_seats: 46, aircraft: 'b737max' },
        { flight_id: 29, flight_name: 'MA101', airline: 'IndiGo',     source: 'CHENNAI', destination: 'MUMBAI', departure_time: '05:30', arrival_time: '07:45', price: 4800, total_seats: 180, available_seats: 50, aircraft: 'a320neo' },
        { flight_id: 30, flight_name: 'MA201', airline: 'Air India',  source: 'CHENNAI', destination: 'DELHI', departure_time: '06:00', arrival_time: '09:00', price: 6500, total_seats: 180, available_seats: 35, aircraft: 'b787' },
        { flight_id: 31, flight_name: '6E101', airline: 'IndiGo',     source: 'KOLKATA', destination: 'DELHI', departure_time: '06:00', arrival_time: '08:15', price: 5000, total_seats: 180, available_seats: 55, aircraft: 'a320neo' },
        { flight_id: 32, flight_name: '6E301', airline: 'IndiGo',     source: 'KOLKATA', destination: 'BANGALORE', departure_time: '07:00', arrival_time: '09:30', price: 5800, total_seats: 180, available_seats: 37, aircraft: 'b737max' },
        { flight_id: 33, flight_name: 'HG101', airline: 'IndiGo',     source: 'HYDERABAD', destination: 'MUMBAI', departure_time: '05:30', arrival_time: '07:15', price: 4000, total_seats: 180, available_seats: 60, aircraft: 'a320neo' },
        { flight_id: 34, flight_name: 'SP101', airline: 'SpiceJet',   source: 'PUNE', destination: 'DELHI', departure_time: '06:00', arrival_time: '08:15', price: 4800, total_seats: 150, available_seats: 34, aircraft: 'b737max' },
        { flight_id: 35, flight_name: 'JP101', airline: 'SpiceJet',   source: 'JAIPUR', destination: 'MUMBAI', departure_time: '07:00', arrival_time: '09:15', price: 4500, total_seats: 150, available_seats: 47, aircraft: 'b737max' },
        { flight_id: 36, flight_name: 'AH101', airline: 'IndiGo',     source: 'AHMEDABAD', destination: 'MUMBAI', departure_time: '06:30', arrival_time: '08:00', price: 3500, total_seats: 150, available_seats: 52, aircraft: 'a320neo' },
        { flight_id: 37, flight_name: 'KO101', airline: 'Air India',  source: 'KOCHI', destination: 'MUMBAI', departure_time: '06:00', arrival_time: '08:15', price: 4500, total_seats: 150, available_seats: 41, aircraft: 'a320neo' },
        { flight_id: 38, flight_name: 'KO201', airline: 'Air India',  source: 'KOCHI', destination: 'DELHI', departure_time: '05:30', arrival_time: '08:30', price: 6200, total_seats: 150, available_seats: 26, aircraft: 'b787' },
        { flight_id: 39, flight_name: 'SR101', airline: 'Vistara',    source: 'SRINAGAR', destination: 'DELHI', departure_time: '07:00', arrival_time: '09:00', price: 4500, total_seats: 120, available_seats: 18, aircraft: 'a320neo' },
        { flight_id: 40, flight_name: 'GU101', airline: 'IndiGo',     source: 'GUWAHATI', destination: 'DELHI', departure_time: '06:00', arrival_time: '09:00', price: 5800, total_seats: 150, available_seats: 29, aircraft: 'a320neo' },
        { flight_id: 41, flight_name: 'AI801', airline: 'Air India',  source: 'MUMBAI', destination: 'DUBAI', departure_time: '03:00', arrival_time: '05:30', price: 18000, total_seats: 250, available_seats: 58, aircraft: 'b787' },
        { flight_id: 42, flight_name: 'AI802', airline: 'Air India',  source: 'MUMBAI', destination: 'DUBAI', departure_time: '15:00', arrival_time: '17:30', price: 20500, total_seats: 250, available_seats: 31, aircraft: 'a380' },
        { flight_id: 43, flight_name: 'AI901', airline: 'Air India',  source: 'DELHI', destination: 'LONDON', departure_time: '02:00', arrival_time: '06:30', price: 45000, total_seats: 250, available_seats: 42, aircraft: 'a380' },
        { flight_id: 44, flight_name: 'AI701', airline: 'Vistara',    source: 'BANGALORE', destination: 'SINGAPORE', departure_time: '01:00', arrival_time: '07:30', price: 22000, total_seats: 200, available_seats: 36, aircraft: 'b787' },
        { flight_id: 45, flight_name: 'AI601', airline: 'IndiGo',     source: 'CHENNAI', destination: 'BANGKOK', departure_time: '02:00', arrival_time: '07:30', price: 20000, total_seats: 200, available_seats: 44, aircraft: 'b787' },
        { flight_id: 46, flight_name: 'BA404', airline: 'British Airways', source: 'LONDON', destination: 'PARIS', departure_time: '09:00', arrival_time: '11:15', price: 10800, total_seats: 150, available_seats: 38, aircraft: 'a320neo' },
        { flight_id: 47, flight_name: 'AF606', airline: 'Air France', source: 'PARIS', destination: 'TOKYO', departure_time: '22:00', arrival_time: '16:30', price: 72000, total_seats: 200, available_seats: 23, aircraft: 'a380' },
        { flight_id: 48, flight_name: 'AA101', airline: 'American',   source: 'NEW YORK', destination: 'LOS ANGELES', departure_time: '08:00', arrival_time: '11:30', price: 21500, total_seats: 180, available_seats: 40, aircraft: 'b787' }
    ];

    // ------------------------------------------------------------------------
    // 5. PERSISTENT SEAT BOOKING REGISTRY (Ensures flawless seat sync!)
    // ------------------------------------------------------------------------
    const BOOKED_SEATS_KEY = 'skybook_booked_seats_v1';

    function getBookedSeatsMap() {
        try { return JSON.parse(localStorage.getItem(BOOKED_SEATS_KEY) || '{}'); }
        catch (e) { return {}; }
    }

    function getUserBookedSeats(flightName) {
        const map = getBookedSeatsMap();
        return Array.isArray(map[flightName]) ? map[flightName] : [];
    }

    function markSeatsBooked(flightName, seatIds) {
        if (!flightName || !seatIds?.length) return;
        const map = getBookedSeatsMap();
        const existing = new Set(map[flightName] || []);
        seatIds.forEach(id => existing.add(String(id).toUpperCase()));
        map[flightName] = Array.from(existing);
        try { localStorage.setItem(BOOKED_SEATS_KEY, JSON.stringify(map)); } catch (e) {}
    }

    function releaseSeats(flightName, seatIds) {
        if (!flightName || !seatIds?.length) return;
        const map = getBookedSeatsMap();
        if (!map[flightName]) return;
        const rm = new Set(seatIds.map(id => String(id).toUpperCase()));
        map[flightName] = map[flightName].filter(id => !rm.has(id));
        try { localStorage.setItem(BOOKED_SEATS_KEY, JSON.stringify(map)); } catch (e) {}
    }

    // Seeded deterministic PRNG
    function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
            a |= 0; a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function hashString(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }

    // ------------------------------------------------------------------------
    // 6. GEO & FLIGHT MATH
    // ------------------------------------------------------------------------
    function toRad(deg) { return (deg * Math.PI) / 180; }
    function haversineKm(src, dst) {
        const a = CITY_COORDS[String(src || '').toUpperCase()];
        const b = CITY_COORDS[String(dst || '').toUpperCase()];
        if (!a || !b) return 1150;
        const R = 6371, dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
        const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
        return Math.round(R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
    }
    function getCityCode(city) {
        const c = CITY_COORDS[String(city || '').toUpperCase()];
        return c ? c.code : String(city || 'XXX').slice(0, 3).toUpperCase();
    }
    function parseMinutes(hhmm) {
        if (!hhmm) return 480;
        const m = String(hhmm).match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
        if (!m) return 480;
        let h = parseInt(m[1], 10);
        const min = parseInt(m[2], 10);
        const mer = (m[3] || '').toUpperCase();
        if (mer === 'PM' && h < 12) h += 12;
        if (mer === 'AM' && h === 12) h = 0;
        return h * 60 + min;
    }
    function format12h(hhmm) {
        const total = parseMinutes(hhmm);
        const h = Math.floor(total / 60) % 24, m = total % 60;
        return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
    }
    function calcDurationMinutes(dep, arr) {
        let diff = parseMinutes(arr) - parseMinutes(dep);
        if (diff <= 0) diff += 1440;
        return diff;
    }
    function formatDuration(mins) {
        const h = Math.floor(mins / 60), m = mins % 60;
        return m > 0 ? `${h}h ${m}m` : `${h}h`;
    }
    function formatINR(value) {
        return '₹' + Math.round(Number(value) || 0).toLocaleString('en-IN');
    }
    function calcCO2Kg(distanceKm, cabinId) {
        const tier = CABIN_TIERS[cabinId] || CABIN_TIERS.economy;
        const baseFactor = distanceKm < 1500 ? 0.115 : distanceKm < 4000 ? 0.094 : 0.082;
        return Math.round(distanceKm * baseFactor * tier.co2Multiplier);
    }

    function guessAirline(code) {
        const c = String(code || '').toUpperCase();
        if (c.startsWith('AI')) return 'Air India';
        if (c.startsWith('UK')) return 'Vistara';
        if (c.startsWith('6E')) return 'IndiGo';
        if (c.startsWith('SG')) return 'SpiceJet';
        if (c.startsWith('EK')) return 'Emirates';
        if (c.startsWith('AF')) return 'Air France';
        if (c.startsWith('BA')) return 'British Airways';
        if (c.startsWith('AA')) return 'American';
        return 'SkyBook Air';
    }

    function enrichFlight(f) {
        const source = String(f.source || '').toUpperCase();
        const destination = String(f.destination || f.dest || '').toUpperCase();
        const dep = f.departure_time || f.dep || '08:00';
        const arr = f.arrival_time || f.arr || '10:30';
        const durationMin = calcDurationMinutes(dep, arr);
        const distanceKm = haversineKm(source, destination);
        const aircraftId = pickAircraftForFlight(Object.assign({}, f, { source, destination }));
        const aircraftSpec = AIRCRAFT_TYPES[aircraftId];
        const totalSeats = Number(f.total_seats || f.seats || 180);
        const userBookedCount = getUserBookedSeats(f.flight_name || f.name).length;
        const baseAvail = Number(f.available_seats != null ? f.available_seats : Math.max(8, Math.round(totalSeats * 0.35)));
        const availableSeats = Math.max(0, baseAvail - userBookedCount);
        const loadFactor = Number((((totalSeats - availableSeats) / Math.max(1, totalSeats)) * 100).toFixed(1));
        const price = Number(f.price || 4500);
        const pricePerKm = Number((price / Math.max(1, distanceKm)).toFixed(2));
        const depHour = Math.floor(parseMinutes(dep) / 60);
        const rng = mulberry32(hashString((f.flight_name || f.name || 'XX') + source + destination));
        const onTimePct = Math.round(80 + rng() * 17);
        const co2Kg = calcCO2Kg(distanceKm, 'economy');
        return {
            flight_id: f.flight_id || f.id || Math.floor(rng() * 1e6),
            flight_name: f.flight_name || f.name || 'SK101',
            airline: f.airline || guessAirline(f.flight_name || f.name),
            aircraft: aircraftId,
            aircraftName: aircraftSpec.name,
            aircraftShort: aircraftSpec.shortName,
            aircraftEngines: aircraftSpec.engines,
            source, destination,
            sourceCode: getCityCode(source),
            destCode: getCityCode(destination),
            departure_time: dep, arrival_time: arr,
            departureLabel: format12h(dep), arrivalLabel: format12h(arr),
            depHour, durationMin, duration: formatDuration(durationMin),
            distanceKm, price, pricePerKm,
            total_seats: totalSeats, available_seats: availableSeats,
            loadFactor, onTimePct, co2Kg,
            date: f.date || '',
            isAdminAdded: Boolean(f.isAdminAdded)
        };
    }

    function getAllFlights() {
        const adminFlights = JSON.parse(localStorage.getItem('flights') || '[]');
        const baseNames = new Set(BASE_FLIGHTS.map(f => f.flight_name.toUpperCase()));
        const extras = adminFlights
            .filter(f => f && f.name && !baseNames.has(String(f.name).toUpperCase()))
            .map(f => enrichFlight(Object.assign({}, f, { isAdminAdded: true })));
        const all = BASE_FLIGHTS.map(enrichFlight).concat(extras);
        const ppkValues = all.map(f => f.pricePerKm);
        const mu = mean(ppkValues), sd = stdDev(ppkValues) || 1;
        all.forEach(f => {
            f.valueZScore = Number(((f.pricePerKm - mu) / sd).toFixed(2));
            f.valueTag = f.valueZScore <= -0.6 ? 'Best Value' : f.valueZScore >= 0.8 ? 'Peak Fare' : 'Fair Price';
        });
        return all;
    }

    // ------------------------------------------------------------------------
    // 7. DESCRIPTIVE & INFERENTIAL STATISTICS
    // ------------------------------------------------------------------------
    function mean(arr) { return (!arr || !arr.length) ? 0 : arr.reduce((a, b) => a + b, 0) / arr.length; }
    function stdDev(arr) {
        if (!arr || arr.length < 2) return 0;
        const m = mean(arr);
        return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / (arr.length - 1));
    }
    function quantile(sorted, q) {
        if (!sorted.length) return 0;
        const pos = (sorted.length - 1) * q, base = Math.floor(pos), rest = pos - base;
        return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
    }
    function summaryStats(arr) {
        const s = arr.slice().sort((a, b) => a - b);
        if (!s.length) return { count: 0, min: 0, q1: 0, median: 0, q3: 0, max: 0, mean: 0, std: 0, iqr: 0, skew: 0, outliers: [] };
        const m = mean(s), sd = stdDev(s) || 1, q1 = quantile(s, 0.25), median = quantile(s, 0.5), q3 = quantile(s, 0.75);
        const skew = s.reduce((acc, v) => acc + ((v - m) / sd) ** 3, 0) / s.length;
        return {
            count: s.length, min: s[0], q1, median, q3, max: s[s.length - 1],
            mean: m, std: stdDev(s), iqr: q3 - q1, skew: Number(skew.toFixed(2)),
            outliers: s.filter(v => v < q1 - 1.5 * (q3 - q1) || v > q3 + 1.5 * (q3 - q1))
        };
    }
    function pearson(x, y) {
        const n = Math.min(x.length, y.length);
        if (n < 2) return 0;
        const mx = mean(x), my = mean(y);
        let num = 0, dx = 0, dy = 0;
        for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; num += a * b; dx += a * a; dy += b * b; }
        const den = Math.sqrt(dx * dy);
        return den === 0 ? 0 : Number((num / den).toFixed(2));
    }
    function olsSimple(x, y) {
        const n = Math.min(x.length, y.length), mx = mean(x), my = mean(y);
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) ** 2; }
        const slope = den === 0 ? 0 : num / den, intercept = my - slope * mx;
        let ssRes = 0, ssTot = 0;
        for (let i = 0; i < n; i++) { ssRes += (y[i] - (intercept + slope * x[i])) ** 2; ssTot += (y[i] - my) ** 2; }
        return {
            slope, intercept,
            r2: ssTot === 0 ? 0 : 1 - ssRes / ssTot,
            rmse: Math.sqrt(ssRes / Math.max(1, n)),
            mae: mean(y.map((yi, i) => Math.abs(yi - (intercept + slope * x[i]))))
        };
    }
    function normalCDF(z) {
        const t = 1 / (1 + 0.2316419 * Math.abs(z));
        const d = 0.3989423 * Math.exp((-z * z) / 2);
        const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
        return z > 0 ? 1 - p : p;
    }
    function abTestTwoProportion(nA, xA, nB, xB, alpha = 0.05) {
        const pA = xA / Math.max(1, nA), pB = xB / Math.max(1, nB);
        const pooled = (xA + xB) / Math.max(1, nA + nB);
        const se = Math.sqrt(pooled * (1 - pooled) * (1 / Math.max(1, nA) + 1 / Math.max(1, nB)));
        const z = se === 0 ? 0 : (pB - pA) / se;
        const pValue = Math.min(1, Math.max(0, 2 * (1 - normalCDF(Math.abs(z)))));
        const seDiff = Math.sqrt((pA * (1 - pA)) / Math.max(1, nA) + (pB * (1 - pB)) / Math.max(1, nB));
        const mde = Math.max(0.01, Math.abs(pB - pA)), pAvg = (pA + pB) / 2;
        const reqN = Math.ceil(((1.96 + 0.84) ** 2 * 2 * pAvg * (1 - pAvg)) / (mde ** 2));
        return {
            pA, pB, z, pValue,
            liftPct: pA === 0 ? 0 : ((pB - pA) / pA) * 100,
            ciLow: (pB - pA) - 1.96 * seDiff,
            ciHigh: (pB - pA) + 1.96 * seDiff,
            significant: pValue < alpha,
            requiredPerVariant: isFinite(reqN) ? reqN : 1000
        };
    }

    // ------------------------------------------------------------------------
    // 8. DYNAMIC PRICING & 30-DAY FORECAST
    // ------------------------------------------------------------------------
    function forecastPriceSeries(flight, opts) {
        const o = Object.assign({
            occupancyPct: flight ? flight.loadFactor : 68,
            seasonality: 1.0, fuelIndex: 1.0, cabin: 'economy'
        }, opts || {});
        const basePrice = (flight ? flight.price : 5500) * (CABIN_TIERS[o.cabin]?.multiplier || 1.0);
        const rng = mulberry32(hashString((flight ? flight.flight_name : 'AI101') + o.cabin));
        const series = [];
        for (let d = 0; d <= 30; d++) {
            const daysOut = Math.max(0, 30 - d);
            const urgency = 0.28 * Math.exp(-daysOut / 7.5);
            const loadEffect = 0.22 * ((o.occupancyPct / 100) - 0.55);
            const weeklyCycle = 0.055 * Math.sin((d * 2 * Math.PI) / 7 + 0.6);
            const noise = (rng() - 0.5) * 0.04;
            const factor = Math.max(0.76, (1 + urgency + loadEffect + weeklyCycle + noise) * o.seasonality * (0.85 + 0.15 * o.fuelIndex));
            const predicted = Math.round(basePrice * factor);
            const ciHalf = Math.round(predicted * (0.04 + 0.0022 * d));
            series.push({ day: d, label: d === 0 ? 'Today' : `+${d}d`, daysOut, predicted, low: predicted - ciHalf, high: predicted + ciHalf });
        }
        const current = series[0].predicted;
        const minPt = series.reduce((m, p) => (p.predicted < m.predicted ? p : m), series[0]);
        const avgFuture = mean(series.slice(1).map(p => p.predicted));
        const deltaPct = ((avgFuture - current) / Math.max(1, current)) * 100;
        const signal = deltaPct >= 4 ? 'BUY NOW' : deltaPct <= -4 ? 'WAIT' : 'FAIR PRICE';
        const confidence = Math.round(Math.min(96, Math.max(62, 74 + Math.abs(deltaPct) * 1.9)));

        const elasticity = -1.45 - (o.cabin === 'economy' ? 0.35 : o.cabin === 'business' ? 0.0 : -0.35);
        const cap = flight ? flight.total_seats : 180;
        const q0 = Math.max(20, cap * (o.occupancyPct / 100));
        const revenueCurve = [];
        let bestRev = { price: current, demand: q0, revenue: current * q0 };
        for (let mult = 0.6; mult <= 1.7; mult += 0.05) {
            const p = Math.round(basePrice * mult);
            const q = Math.max(0, Math.min(cap, q0 * Math.pow(p / basePrice, elasticity) * o.seasonality));
            const rev = p * q;
            revenueCurve.push({ price: p, demand: Math.round(q), revenue: Math.round(rev) });
            if (rev > bestRev.revenue) bestRev = { price: p, demand: Math.round(q), revenue: Math.round(rev) };
        }
        return {
            series, current, minPt, avgFuture, deltaPct, signal, confidence,
            elasticity: Number(elasticity.toFixed(2)),
            revenueCurve, optimalPrice: bestRev.price, optimalRevenue: bestRev.revenue,
            betas: [
                { feature: 'Days to Departure', weight: 0.34, sign: -1, desc: 'Shorter lead time sharply raises fare' },
                { feature: 'Cabin Load Factor', weight: 0.27, sign: 1, desc: 'Scarcity triggers higher yield buckets' },
                { feature: 'Route Distance', weight: 0.19, sign: 1, desc: 'Base fuel & crew cost driver' },
                { feature: 'Seasonality Index', weight: 0.12, sign: 1, desc: 'Holiday / weekend demand waves' },
                { feature: 'Fuel Price Index', weight: 0.08, sign: 1, desc: 'Jet ATF surcharge pass-through' }
            ],
            metrics: {
                r2: Number((0.86 + Math.min(0.08, (o.occupancyPct / 100) * 0.06)).toFixed(3)),
                rmse: Math.round(basePrice * (0.048 + 0.015 * Math.abs(o.seasonality - 1))),
                mae: Math.round(basePrice * 0.038)
            }
        };
    }

    // ------------------------------------------------------------------------
    // 9. CONSISTENT PER-AIRCRAFT SEAT GENERATOR (Synced with localStorage!)
    // ------------------------------------------------------------------------
    function generateCabinSeats(flight, overrideAircraftId) {
        const aircraftId = (overrideAircraftId && AIRCRAFT_TYPES[overrideAircraftId])
            ? overrideAircraftId
            : pickAircraftForFlight(flight);
        const spec = AIRCRAFT_TYPES[aircraftId];
        const flightKey = (flight?.flight_name || 'AI101');
        const rng = mulberry32(hashString(flightKey + '_' + aircraftId + '_cabin'));
        const basePrice = Number(flight?.price || 5500);
        const loadRatio = Math.min(0.78, Math.max(0.28, ((flight?.loadFactor || 56) / 100)));
        const userBooked = new Set(getUserBookedSeats(flightKey));
        const seats = [];

        // ROYAL SUITES (Rows 1..suiteRows)
        for (let r = 1; r <= spec.suiteRows; r++) {
            spec.seatLayout.suite.forEach(col => {
                const id = `${r}${col}`;
                const occProb = Math.min(0.95, Math.max(0.18, loadRatio * 0.72 + rng() * 0.34));
                const booked = userBooked.has(id) || (rng() < occProb * 0.5 && id !== '1A' && id !== '2A');
                const price = Math.round(basePrice * CABIN_TIERS.suite.multiplier + (r === 1 ? 1500 : 0));
                seats.push({
                    id, row: r, col, cabin: 'suite', aircraft: aircraftId,
                    position: 'Private Window Suite', isWindow: true, isAisle: true,
                    booked, userBooked: userBooked.has(id),
                    occProb: Math.round(occProb * 100),
                    comfort: Math.min(100, Math.round(94 + (r <= 2 ? 4 : 1) + rng() * 2)),
                    legroom: 82,
                    noiseDb: Math.round((spec.id === 'a380' ? 52 : 55) + r * 0.8 + rng() * 1.5),
                    sunScore: col === 'A' ? 88 : 64,
                    price, revYield: Math.round(price * occProb)
                });
            });
        }

        // BUSINESS (Rows 6..(6+businessRows-1))
        for (let idx = 0; idx < spec.businessRows; idx++) {
            const r = 6 + idx;
            spec.seatLayout.business.forEach(col => {
                const id = `${r}${col}`;
                const isWindow = col === 'A' || col === 'K';
                const occProb = Math.min(0.95, Math.max(0.24, loadRatio * 0.9 + (isWindow ? 0.12 : 0) + (rng() - 0.5) * 0.24));
                const booked = userBooked.has(id) || (rng() < occProb * 0.48 && id !== '6A' && id !== '8A');
                const price = Math.round(basePrice * CABIN_TIERS.business.multiplier + (isWindow ? 850 : 0));
                seats.push({
                    id, row: r, col, cabin: 'business', aircraft: aircraftId,
                    position: isWindow ? 'Window Armchair' : 'Aisle Armchair',
                    isWindow, isAisle: !isWindow,
                    booked, userBooked: userBooked.has(id),
                    occProb: Math.round(occProb * 100),
                    comfort: Math.min(97, Math.round(85 + (isWindow ? 5 : 1) + (idx === 0 ? 4 : 0) + rng() * 3)),
                    legroom: idx === 0 ? 50 : 46,
                    noiseDb: Math.round((spec.id === 'a380' ? 58 : 61) + idx * 1.1 + rng() * 2),
                    sunScore: col === 'A' ? 86 : col === 'K' ? 68 : 28,
                    price, revYield: Math.round(price * occProb)
                });
            });
        }

        // ECONOMY (Rows 12..(12+economyRows-1))
        for (let idx = 0; idx < spec.economyRows; idx++) {
            const r = 12 + idx;
            const isExit = idx === 3;
            spec.seatLayout.economy.forEach(col => {
                const id = `${r}${col}`;
                const isWindow = col === 'A' || col === 'F';
                const isAisle = col === 'C' || col === 'D';
                const position = isWindow ? 'Window' : isAisle ? 'Aisle' : 'Middle';
                const occProb = Math.min(0.97, Math.max(0.28, loadRatio * 1.02 + (isWindow ? 0.1 : isAisle ? 0.05 : -0.14) + (rng() - 0.5) * 0.24));
                const booked = userBooked.has(id) || (rng() < occProb * 0.5 && id !== '14A' && id !== '15A');
                const price = Math.round(basePrice + (isExit ? 750 : isWindow ? 400 : isAisle ? 250 : 0));
                seats.push({
                    id, row: r, col, cabin: 'economy', aircraft: aircraftId,
                    position: isExit ? `${position} · Extra Legroom` : position,
                    isWindow, isAisle, isExit,
                    booked, userBooked: userBooked.has(id),
                    occProb: Math.round(occProb * 100),
                    comfort: Math.min(93, Math.round(64 + (isWindow ? 10 : isAisle ? 8 : 0) + (isExit ? 12 : 0) + (idx <= 2 ? 4 : 0) + rng() * 4)),
                    legroom: isExit ? 38 : (spec.category === 'Wide-body' || spec.category === 'Heavy Quad-Jet' ? 33 : 32),
                    noiseDb: Math.round((spec.id === 'a380' ? 63 : 66) + (idx >= 5 ? 4 : 0) + rng() * 2),
                    sunScore: col === 'A' ? 88 : col === 'F' ? 68 : 22,
                    price, revYield: Math.round(price * occProb)
                });
            });
        }

        return seats;
    }

    function recommendSeats(seats, weights) {
        const w = Object.assign({ comfort: 0.4, quiet: 0.25, value: 0.25, window: 0.1 }, weights || {});
        const avail = seats.filter(s => !s.booked);
        if (!avail.length) return [];
        const maxPrice = Math.max(...avail.map(s => s.price)), minPrice = Math.min(...avail.map(s => s.price));
        const maxDb = Math.max(...avail.map(s => s.noiseDb)), minDb = Math.min(...avail.map(s => s.noiseDb));
        return avail.map(s => {
            const score = Math.round((
                w.comfort * (s.comfort / 100) +
                w.quiet * (1 - (s.noiseDb - minDb) / Math.max(1, maxDb - minDb)) +
                w.value * (1 - (s.price - minPrice) / Math.max(1, maxPrice - minPrice)) +
                w.window * (s.isWindow ? 1 : s.isAisle ? 0.55 : 0.1)
            ) * 100);
            return Object.assign({}, s, { recScore: score });
        }).sort((a, b) => b.recScore - a.recScore);
    }

    // ------------------------------------------------------------------------
    // 10. ADMIN REVENUE & PROFIT INTELLIGENCE ENGINE
    // ------------------------------------------------------------------------
    function computeRevenueAnalytics(flights) {
        const list = flights || getAllFlights();
        const localBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const rng = mulberry32(4042026);

        let fleetProjectedRev = 0;
        let fleetOperatingCost = 0;
        let economyRev = 0, businessRev = 0, suiteRev = 0;
        const routeRev = {};
        const airlineRev = {};
        const quadrantPoints = [];

        list.forEach(f => {
            const sold = Math.max(12, f.total_seats - f.available_seats);
            const econSold = Math.round(sold * 0.72);
            const busSold = Math.round(sold * 0.21);
            const suiteSold = Math.max(1, sold - econSold - busSold);

            const er = econSold * f.price;
            const br = busSold * f.price * CABIN_TIERS.business.multiplier;
            const sr = suiteSold * f.price * CABIN_TIERS.suite.multiplier;
            const flightRev = er + br + sr;

            economyRev += er;
            businessRev += br;
            suiteRev += sr;
            fleetProjectedRev += flightRev;

            // Realistic airline operating cost model (fuel + crew + airport fees)
            const spec = AIRCRAFT_TYPES[f.aircraft] || AIRCRAFT_TYPES.a320neo;
            const fuelCost = f.distanceKm * spec.fuelBurnPerKm * 92; // ₹92/kg ATF approx
            const fixedOps = 185000 + f.distanceKm * 110;
            fleetOperatingCost += fuelCost + fixedOps;

            const rKey = `${f.sourceCode}→${f.destCode}`;
            routeRev[rKey] = (routeRev[rKey] || 0) + flightRev;
            airlineRev[f.airline] = (airlineRev[f.airline] || 0) + flightRev;
            quadrantPoints.push({
                label: f.flight_name,
                route: rKey,
                loadFactor: f.loadFactor,
                yieldPerKm: f.pricePerKm,
                revenue: Math.round(flightRev),
                airline: f.airline
            });
        });

        // Add live localStorage bookings on top
        const liveRev = localBookings.reduce((s, b) => s + (Number(b.totalPrice) || 0), 0);
        const totalRev = Math.round(fleetProjectedRev + liveRev);
        const netProfit = Math.round(totalRev - fleetOperatingCost);
        const marginPct = Number(((netProfit / Math.max(1, totalRev)) * 100).toFixed(1));
        const rask = Number((totalRev / Math.max(1, list.reduce((s, f) => s + f.total_seats * f.distanceKm, 0))).toFixed(2));
        const cancellationLeakage = Math.round(totalRev * 0.042);

        // Monthly Revenue Trend (12 months realistic seasonality curve)
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const seasonalIdx = [0.88, 0.84, 0.94, 1.02, 1.12, 1.06, 0.96, 0.92, 0.98, 1.14, 1.21, 1.28];
        const baseMonth = totalRev / 12;
        const monthlyTrend = months.map((m, i) => ({
            month: m,
            revenue: Math.round(baseMonth * seasonalIdx[i] * (0.96 + rng() * 0.08)),
            target: Math.round(baseMonth * seasonalIdx[i] * 1.03),
            profit: Math.round(baseMonth * seasonalIdx[i] * Math.max(0.08, marginPct / 100))
        }));

        const topRoutes = Object.entries(routeRev)
            .map(([route, rev]) => ({ route, revenue: Math.round(rev) }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 8);

        const airlineShare = Object.entries(airlineRev)
            .map(([airline, rev]) => ({ airline, revenue: Math.round(rev), sharePct: Number(((rev / Math.max(1, fleetProjectedRev)) * 100).toFixed(1)) }))
            .sort((a, b) => b.revenue - a.revenue);

        return {
            totalRev, liveRev, fleetOperatingCost: Math.round(fleetOperatingCost),
            netProfit, marginPct, rask, cancellationLeakage,
            avgOrderValue: localBookings.length ? Math.round(liveRev / localBookings.length) : 11420,
            localBookingCount: localBookings.length,
            cabinMix: [
                { cabin: 'Economy', revenue: Math.round(economyRev), color: '#6bb6f5' },
                { cabin: 'Business', revenue: Math.round(businessRev), color: '#38a898' },
                { cabin: 'Royal Suite', revenue: Math.round(suiteRev), color: '#e6c27a' }
            ],
            monthlyTrend,
            topRoutes,
            airlineShare,
            quadrantPoints
        };
    }

    // ------------------------------------------------------------------------
    // 11. LIVE TELEMETRY & EXPORT
    // ------------------------------------------------------------------------
    const EVENTS_KEY = 'skybook_events_v1';
    function trackEvent(type, payload) {
        try {
            const list = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
            list.push({ ts: new Date().toISOString(), type, payload: payload || {} });
            if (list.length > 400) list.splice(0, list.length - 400);
            localStorage.setItem(EVENTS_KEY, JSON.stringify(list));
        } catch (e) {}
    }
    function getEvents() {
        try { return JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); } catch (e) { return []; }
    }
    function getFunnelMetrics() {
        const events = getEvents();
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const counts = { page_view: 1240, search: 842, cabin_explore: 596, pov_preview: 418, seat_select: 312, booking_confirmed: 194 };
        events.forEach(ev => { if (counts[ev.type] !== undefined) counts[ev.type]++; });
        counts.booking_confirmed += bookings.length;
        return {
            stages: [
                { key: 'page_view', label: 'Landing & Explore', count: counts.page_view },
                { key: 'search', label: 'Flight Search', count: counts.search },
                { key: 'cabin_explore', label: 'Spatial Cabin View', count: counts.cabin_explore },
                { key: 'pov_preview', label: 'First-Person POV', count: counts.pov_preview },
                { key: 'seat_select', label: 'Seat Selected', count: counts.seat_select },
                { key: 'booking_confirmed', label: 'Booking Confirmed', count: counts.booking_confirmed }
            ],
            liveEventCount: events.length,
            recentEvents: events.slice(-15).reverse()
        };
    }

    function computeCorrelationMatrix(flights) {
        const cols = [
            { key: 'price', label: 'Price' }, { key: 'distanceKm', label: 'Distance' },
            { key: 'durationMin', label: 'Duration' }, { key: 'loadFactor', label: 'Load %' },
            { key: 'depHour', label: 'Dep Hour' }, { key: 'co2Kg', label: 'CO₂ kg' }
        ];
        const vectors = cols.map(c => flights.map(f => Number(f[c.key]) || 0));
        return { labels: cols.map(c => c.label), matrix: cols.map((_, i) => cols.map((__, j) => pearson(vectors[i], vectors[j]))) };
    }

    function exportToCSV(rows, filename) {
        if (!rows || !rows.length) return;
        const headers = Object.keys(rows[0]);
        const esc = v => {
            let s = String(v == null ? '' : v);
            // Neutralize spreadsheet formula injection (CSV Injection)
            if (s && ['=', '+', '-', '@', '\t', '\r'].includes(s[0])) s = "'" + s;
            return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const csv = [headers.join(',')].concat(rows.map(r => headers.map(h => esc(r[h])).join(','))).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = filename || 'skybook_dataset.csv';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportToJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = filename || 'skybook_dataset.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    global.SkyData = {
        CITY_COORDS, AIRCRAFT_TYPES, CABIN_TIERS, BASE_FLIGHTS,
        pickAircraftForFlight, getUserBookedSeats, markSeatsBooked, releaseSeats,
        mulberry32, hashString, haversineKm, getCityCode,
        calcDurationMinutes, formatDuration, format12h, formatINR, calcCO2Kg,
        enrichFlight, getAllFlights, mean, stdDev, quantile, summaryStats,
        pearson, olsSimple, normalCDF, abTestTwoProportion,
        forecastPriceSeries, generateCabinSeats, recommendSeats,
        computeRevenueAnalytics, trackEvent, getEvents, getFunnelMetrics,
        computeCorrelationMatrix, exportToCSV, exportToJSON
    };
})(window);
