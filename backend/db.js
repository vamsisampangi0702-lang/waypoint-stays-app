const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = path.join(__dirname, 'stays.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  is_host INTEGER DEFAULT 0,
  avatar_seed TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  host_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  property_type TEXT,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  address TEXT,
  price_per_night REAL NOT NULL,
  cleaning_fee REAL DEFAULT 0,
  max_guests INTEGER DEFAULT 2,
  bedrooms INTEGER DEFAULT 1,
  beds INTEGER DEFAULT 1,
  baths REAL DEFAULT 1,
  amenities TEXT DEFAULT '[]',
  images TEXT DEFAULT '[]',
  rating REAL DEFAULT 4.8,
  review_count INTEGER DEFAULT 0,
  instant_book INTEGER DEFAULT 1,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (host_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL,
  guest_id INTEGER NOT NULL,
  check_in TEXT NOT NULL,
  check_out TEXT NOT NULL,
  guests_count INTEGER DEFAULT 1,
  nights INTEGER NOT NULL,
  price_per_night REAL NOT NULL,
  cleaning_fee REAL DEFAULT 0,
  total_price REAL NOT NULL,
  status TEXT DEFAULT 'confirmed',
  confirmation_code TEXT UNIQUE,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (listing_id) REFERENCES listings(id),
  FOREIGN KEY (guest_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL,
  guest_id INTEGER NOT NULL,
  booking_id INTEGER,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (listing_id) REFERENCES listings(id),
  FOREIGN KEY (guest_id) REFERENCES users(id)
);
`);

module.exports = db;
