# Waypoint — a stays booking app

A full-stack hotel/home booking app blending Airbnb-style listings with Booking.com-style search — built with a real backend, a real database, auth, and a host dashboard.

**Stack**
- **Backend**: Node.js + Express + SQLite (uses Node's built-in `node:sqlite`, so there's nothing to compile)
- **Frontend**: React + Vite + Tailwind CSS + React Router
- **Auth**: JWT-based, passwords hashed with bcrypt

## Requirements

- **Node.js 22.5 or newer** (needed for the built-in `node:sqlite` module). Check with `node -v`.
  - If you're on an older Node version, swap `backend/db.js` to use `better-sqlite3` instead (`npm install better-sqlite3`, then update the `require` at the top of that file) — the rest of the code is unaffected.

## Setup

### 1. Backend

```bash
cd backend
npm install
node seed.js       # creates stays.db and fills it with demo hosts, listings, and one guest
node server.js      # starts the API on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev          # starts the app on http://localhost:5173
```

Open **http://localhost:5173**. The frontend is already configured (via `frontend/.env`) to talk to the backend at `http://localhost:4000/api`.

## Demo accounts

| Role  | Email                  | Password    |
|-------|------------------------|-------------|
| Guest | guest@waypoint.test    | password123 |
| Host  | mara@waypoint.test     | password123 |

Or sign up fresh and check "I want to host stays" to get a host dashboard immediately.

## What's included

- **Search & browse**: location, dates, guest count, price, and property-type filters; sort by price or rating
- **Listing detail & booking**: photo gallery, amenities, reviews, live availability checking, date-conflict prevention, and a styled booking confirmation ("boarding pass") with a unique confirmation code
- **Guest trips**: view upcoming/past bookings, cancel a booking
- **Host dashboard**: revenue/booking stats, create/edit/delete listings, see incoming bookings
- **Auth**: signup/login, JWT sessions, switch any account into hosting mode

## What's intentionally left out (given this is a demo)

- No real payment processing (bookings are "confirmed" instantly, no charge)
- No real map/geocoding (no API key wired in) — search matches on city/country text instead
- No image uploads — add photos by pasting an image URL in the host form
- No email notifications
- SQLite file database — fine for local use/demo, swap for Postgres/MySQL before any real production use

## Project structure

```
backend/
  server.js         entry point
  db.js             schema + connection
  seed.js           demo data
  middleware/auth.js JWT middleware
  routes/           auth, listings, bookings, host

frontend/
  src/
    pages/          Home, ListingDetail, Login, Signup, MyTrips, HostDashboard
    components/     Navbar, ListingCard, SearchBar, ListingForm, StampBadge, BoardingPassCard
    context/        AuthContext (JWT session state)
    lib/api.js       API client
```

## Design

The visual identity ("Waypoint") is built around a travel-logbook feel rather than a literal Airbnb/Booking.com skin: ink navy, paper cream, brass, and forest-green accents; Fraunces for display type, Inter for body, IBM Plex Mono for data (prices, dates, confirmation codes). Listing cards get a torn-corner tag detail; booking confirmations render as a perforated boarding-pass card with a postmark-style stamp.
