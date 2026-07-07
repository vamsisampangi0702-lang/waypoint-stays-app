const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

function parseListing(row) {
  return {
    ...row,
    amenities: JSON.parse(row.amenities || '[]'),
    images: JSON.parse(row.images || '[]'),
    instantBook: !!row.instant_book,
  };
}

function datesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function isAvailable(listingId, checkIn, checkOut) {
  const bookings = db
    .prepare(
      `SELECT check_in, check_out FROM bookings WHERE listing_id = ? AND status != 'cancelled'`
    )
    .all(listingId);
  return !bookings.some((b) => datesOverlap(checkIn, checkOut, b.check_in, b.check_out));
}

// GET /api/listings  — search & filter
router.get('/', (req, res) => {
  const { location, checkIn, checkOut, guests, minPrice, maxPrice, propertyType, sort } = req.query;

  let sql = `SELECT l.*, u.name as host_name FROM listings l JOIN users u ON u.id = l.host_id WHERE l.status = 'active'`;
  const params = [];

  if (location) {
    sql += ` AND (l.city LIKE ? OR l.country LIKE ?)`;
    params.push(`%${location}%`, `%${location}%`);
  }
  if (guests) {
    sql += ` AND l.max_guests >= ?`;
    params.push(Number(guests));
  }
  if (minPrice) {
    sql += ` AND l.price_per_night >= ?`;
    params.push(Number(minPrice));
  }
  if (maxPrice) {
    sql += ` AND l.price_per_night <= ?`;
    params.push(Number(maxPrice));
  }
  if (propertyType) {
    sql += ` AND l.property_type = ?`;
    params.push(propertyType);
  }

  if (sort === 'price_asc') sql += ' ORDER BY l.price_per_night ASC';
  else if (sort === 'price_desc') sql += ' ORDER BY l.price_per_night DESC';
  else if (sort === 'rating') sql += ' ORDER BY l.rating DESC';
  else sql += ' ORDER BY l.created_at DESC';

  let rows = db.prepare(sql).all(...params);

  if (checkIn && checkOut) {
    rows = rows.filter((r) => isAvailable(r.id, checkIn, checkOut));
  }

  res.json({ listings: rows.map(parseListing), count: rows.length });
});

router.get('/property-types', (_req, res) => {
  const rows = db.prepare(`SELECT DISTINCT property_type FROM listings ORDER BY property_type`).all();
  res.json({ types: rows.map((r) => r.property_type) });
});

// GET /api/listings/:id
router.get('/:id', (req, res) => {
  const row = db
    .prepare(
      `SELECT l.*, u.name as host_name, u.avatar_seed as host_avatar_seed, u.created_at as host_since
       FROM listings l JOIN users u ON u.id = l.host_id WHERE l.id = ?`
    )
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Listing not found.' });

  const reviews = db
    .prepare(
      `SELECT r.rating, r.comment, r.created_at, u.name as guest_name
       FROM reviews r JOIN users u ON u.id = r.guest_id WHERE r.listing_id = ? ORDER BY r.created_at DESC`
    )
    .all(req.params.id);

  const bookedRanges = db
    .prepare(`SELECT check_in, check_out FROM bookings WHERE listing_id = ? AND status != 'cancelled'`)
    .all(req.params.id);

  res.json({ listing: parseListing(row), reviews, bookedRanges });
});

// POST /api/listings  — host creates a listing
router.post('/', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user.is_host) return res.status(403).json({ error: 'Only hosts can create listings.' });

  const {
    title, description, propertyType, city, country, address,
    pricePerNight, cleaningFee, maxGuests, bedrooms, beds, baths,
    amenities, images, instantBook,
  } = req.body || {};

  if (!title || !city || !country || !pricePerNight) {
    return res.status(400).json({ error: 'Title, city, country, and price per night are required.' });
  }

  const info = db.prepare(`
    INSERT INTO listings
    (host_id, title, description, property_type, city, country, address, price_per_night, cleaning_fee, max_guests, bedrooms, beds, baths, amenities, images, instant_book, rating, review_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
  `).run(
    user.id, title, description || '', propertyType || 'Entire home', city, country, address || '',
    Number(pricePerNight), Number(cleaningFee) || 0, Number(maxGuests) || 2, Number(bedrooms) || 1,
    Number(beds) || 1, Number(baths) || 1, JSON.stringify(amenities || []),
    JSON.stringify(images && images.length ? images : [`https://picsum.photos/seed/${Date.now()}/900/600`]),
    instantBook ? 1 : 0
  );

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ listing: parseListing(listing) });
});

// PUT /api/listings/:id  — host edits their listing
router.put('/:id', requireAuth, (req, res) => {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.host_id !== req.user.id) return res.status(403).json({ error: 'You do not own this listing.' });

  const fields = {
    title: req.body.title ?? listing.title,
    description: req.body.description ?? listing.description,
    property_type: req.body.propertyType ?? listing.property_type,
    city: req.body.city ?? listing.city,
    country: req.body.country ?? listing.country,
    address: req.body.address ?? listing.address,
    price_per_night: req.body.pricePerNight ?? listing.price_per_night,
    cleaning_fee: req.body.cleaningFee ?? listing.cleaning_fee,
    max_guests: req.body.maxGuests ?? listing.max_guests,
    bedrooms: req.body.bedrooms ?? listing.bedrooms,
    beds: req.body.beds ?? listing.beds,
    baths: req.body.baths ?? listing.baths,
    amenities: req.body.amenities ? JSON.stringify(req.body.amenities) : listing.amenities,
    images: req.body.images ? JSON.stringify(req.body.images) : listing.images,
    instant_book: req.body.instantBook !== undefined ? (req.body.instantBook ? 1 : 0) : listing.instant_book,
    status: req.body.status ?? listing.status,
  };

  db.prepare(`
    UPDATE listings SET title=?, description=?, property_type=?, city=?, country=?, address=?,
    price_per_night=?, cleaning_fee=?, max_guests=?, bedrooms=?, beds=?, baths=?, amenities=?, images=?,
    instant_book=?, status=? WHERE id=?
  `).run(
    fields.title, fields.description, fields.property_type, fields.city, fields.country, fields.address,
    fields.price_per_night, fields.cleaning_fee, fields.max_guests, fields.bedrooms, fields.beds, fields.baths,
    fields.amenities, fields.images, fields.instant_book, fields.status, req.params.id
  );

  const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  res.json({ listing: parseListing(updated) });
});

// DELETE /api/listings/:id
router.delete('/:id', requireAuth, (req, res) => {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.host_id !== req.user.id) return res.status(403).json({ error: 'You do not own this listing.' });

  db.prepare('DELETE FROM listings WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
