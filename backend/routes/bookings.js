const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function nightsBetween(checkIn, checkOut) {
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function datesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function genConfirmationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// POST /api/bookings — create a booking
router.post('/', requireAuth, (req, res) => {
  const { listingId, checkIn, checkOut, guestsCount } = req.body || {};
  if (!listingId || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'Listing, check-in, and check-out dates are required.' });
  }

  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) {
    return res.status(400).json({ error: 'Check-out date must be after check-in date.' });
  }

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
  if (!listing || listing.status !== 'active') {
    return res.status(404).json({ error: 'Listing not found or no longer available.' });
  }

  if (guestsCount && guestsCount > listing.max_guests) {
    return res.status(400).json({ error: `This stay sleeps a maximum of ${listing.max_guests} guests.` });
  }

  const existing = db
    .prepare(`SELECT check_in, check_out FROM bookings WHERE listing_id = ? AND status != 'cancelled'`)
    .all(listingId);
  const conflict = existing.some((b) => datesOverlap(checkIn, checkOut, b.check_in, b.check_out));
  if (conflict) {
    return res.status(409).json({ error: 'These dates are no longer available for this stay.' });
  }

  const totalPrice = nights * listing.price_per_night + (listing.cleaning_fee || 0);
  const code = genConfirmationCode();

  const info = db.prepare(`
    INSERT INTO bookings (listing_id, guest_id, check_in, check_out, guests_count, nights, price_per_night, cleaning_fee, total_price, confirmation_code, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
  `).run(
    listingId, req.user.id, checkIn, checkOut, guestsCount || 1, nights,
    listing.price_per_night, listing.cleaning_fee || 0, totalPrice, code
  );

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ booking: { ...booking, listingTitle: listing.title, city: listing.city, country: listing.country } });
});

// GET /api/bookings/mine — guest's trips
router.get('/mine', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, l.title as listing_title, l.city, l.country, l.images
    FROM bookings b JOIN listings l ON l.id = b.listing_id
    WHERE b.guest_id = ? ORDER BY b.check_in DESC
  `).all(req.user.id);

  res.json({
    bookings: rows.map((r) => ({ ...r, images: JSON.parse(r.images || '[]') })),
  });
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', requireAuth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.guest_id !== req.user.id) return res.status(403).json({ error: 'This is not your booking.' });
  if (booking.status === 'cancelled') return res.status(400).json({ error: 'Booking already cancelled.' });

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(req.params.id);
  res.json({ success: true });
});

// POST /api/bookings/:id/review
router.post('/:id/review', requireAuth, (req, res) => {
  const { rating, comment } = req.body || {};
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.guest_id !== req.user.id) return res.status(403).json({ error: 'This is not your booking.' });
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be between 1 and 5.' });

  db.prepare(`INSERT INTO reviews (listing_id, guest_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)`)
    .run(booking.listing_id, req.user.id, booking.id, rating, comment || '');

  const agg = db.prepare(`SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE listing_id = ?`).get(booking.listing_id);
  db.prepare(`UPDATE listings SET rating = ?, review_count = ? WHERE id = ?`).run(
    Math.round(agg.avg * 100) / 100, agg.cnt, booking.listing_id
  );

  res.status(201).json({ success: true });
});

module.exports = router;
