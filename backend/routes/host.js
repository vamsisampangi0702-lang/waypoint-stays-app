const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function parseListing(row) {
  return { ...row, amenities: JSON.parse(row.amenities || '[]'), images: JSON.parse(row.images || '[]') };
}

router.get('/listings', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM listings WHERE host_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ listings: rows.map(parseListing) });
});

router.get('/bookings', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, l.title as listing_title, u.name as guest_name
    FROM bookings b
    JOIN listings l ON l.id = b.listing_id
    JOIN users u ON u.id = b.guest_id
    WHERE l.host_id = ?
    ORDER BY b.check_in DESC
  `).all(req.user.id);
  res.json({ bookings: rows });
});

router.get('/stats', requireAuth, (req, res) => {
  const listingCount = db.prepare('SELECT COUNT(*) as c FROM listings WHERE host_id = ?').get(req.user.id).c;

  const revenue = db.prepare(`
    SELECT COALESCE(SUM(b.total_price), 0) as total
    FROM bookings b JOIN listings l ON l.id = b.listing_id
    WHERE l.host_id = ? AND b.status != 'cancelled'
  `).get(req.user.id).total;

  const upcoming = db.prepare(`
    SELECT COUNT(*) as c FROM bookings b JOIN listings l ON l.id = b.listing_id
    WHERE l.host_id = ? AND b.status != 'cancelled' AND b.check_in >= date('now')
  `).get(req.user.id).c;

  const avgRating = db.prepare(`
    SELECT AVG(rating) as avg FROM listings WHERE host_id = ? AND review_count > 0
  `).get(req.user.id).avg;

  res.json({
    listingCount,
    totalRevenue: revenue,
    upcomingBookings: upcoming,
    avgRating: avgRating ? Math.round(avgRating * 100) / 100 : null,
  });
});

module.exports = router;
