import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StampBadge from '../components/StampBadge';
import BoardingPassCard from '../components/BoardingPassCard';

function nightsBetween(a, b) {
  if (!a || !b) return 0;
  const ms = new Date(b) - new Date(a);
  return Math.max(0, Math.round(ms / 86400000));
}

export default function ListingDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestsCount, setGuestsCount] = useState(1);
  const [bookingError, setBookingError] = useState('');
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getListing(id)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="max-w-4xl mx-auto px-5 py-16 text-rust">{error}</div>;
  if (!data) return <div className="max-w-4xl mx-auto px-5 py-16 text-slate font-mono text-sm">Loading stay…</div>;

  const { listing, reviews } = data;
  const nights = nightsBetween(checkIn, checkOut);
  const subtotal = nights * listing.price_per_night;
  const total = nights > 0 ? subtotal + listing.cleaning_fee : 0;

  async function handleBook(e) {
    e.preventDefault();
    setBookingError('');
    if (!user) {
      navigate('/login', { state: { from: `/listings/${id}` } });
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      setBookingError('Choose a valid check-in and check-out date.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await api.createBooking({ listingId: Number(id), checkIn, checkOut, guestsCount }, token);
      setBooking(data.booking);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (booking) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16">
        <BoardingPassCard booking={booking} />
        <div className="mt-8 flex gap-4">
          <Link to="/trips" className="text-sm font-semibold bg-ink text-paper px-5 py-2.5 rounded-full hover:bg-brass hover:text-ink transition-colors">
            View my trips
          </Link>
          <Link to="/" className="text-sm font-medium text-slate hover:text-ink transition-colors self-center">
            Keep browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <Link to="/" className="text-sm text-slate hover:text-ink transition-colors">&larr; Back to search</Link>

      <div className="flex items-start justify-between gap-4 mt-4 mb-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl text-ink">{listing.title}</h1>
          <p className="text-slate mt-1">{listing.city}, {listing.country} · {listing.property_type}</p>
        </div>
        <StampBadge rating={listing.rating} />
      </div>

      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[420px] rounded-sm overflow-hidden mb-10">
        {listing.images.slice(0, 3).map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className={`w-full h-full object-cover ${i === 0 ? 'col-span-2 row-span-2' : 'col-span-2'}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate font-mono border-b border-ink/10 pb-6 mb-6">
            <span>{listing.max_guests} guests</span>
            <span>{listing.bedrooms} bedrooms</span>
            <span>{listing.beds} beds</span>
            <span>{listing.baths} baths</span>
          </div>

          <p className="text-ink leading-relaxed mb-8">{listing.description}</p>

          <h2 className="font-display text-xl mb-3">What this place offers</h2>
          <div className="grid grid-cols-2 gap-y-2 text-sm text-ink mb-10">
            {listing.amenities.map((a) => (
              <div key={a} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brass" /> {a}
              </div>
            ))}
          </div>

          <h2 className="font-display text-xl mb-4">
            {listing.review_count > 0 ? `${listing.review_count} reviews` : 'No reviews yet'}
          </h2>
          {reviews.length === 0 && (
            <p className="text-slate text-sm">Be the first to stay and leave a review here.</p>
          )}
          <div className="space-y-5">
            {reviews.map((r, i) => (
              <div key={i} className="border-b border-ink/10 pb-5">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-semibold text-sm">{r.guest_name}</span>
                  <span className="font-mono text-xs text-forest">★ {r.rating}</span>
                </div>
                <p className="text-sm text-slate">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <form
            onSubmit={handleBook}
            className="sticky top-24 border border-ink/15 rounded-sm p-6 bg-paper shadow-sm"
          >
            <div className="flex items-baseline justify-between mb-5">
              <div className="font-mono">
                <span className="text-2xl font-semibold text-ink">${listing.price_per_night}</span>
                <span className="text-sm text-slate"> / night</span>
              </div>
              {listing.instantBook && (
                <span className="text-[11px] font-mono uppercase tracking-wide bg-forest/10 text-forest px-2 py-1 rounded-sm">
                  Instant book
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <label className="border border-ink/15 rounded-sm px-3 py-2">
                <span className="block text-[10px] font-mono uppercase text-slate">Check in</span>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm"
                />
              </label>
              <label className="border border-ink/15 rounded-sm px-3 py-2">
                <span className="block text-[10px] font-mono uppercase text-slate">Check out</span>
                <input
                  type="date"
                  required
                  value={checkOut}
                  min={checkIn || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm"
                />
              </label>
            </div>
            <label className="block border border-ink/15 rounded-sm px-3 py-2 mb-4">
              <span className="block text-[10px] font-mono uppercase text-slate">Guests</span>
              <input
                type="number"
                min="1"
                max={listing.max_guests}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full bg-transparent outline-none text-sm"
              />
            </label>

            {bookingError && <p className="text-rust text-sm mb-3">{bookingError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-ink text-paper font-semibold py-3 rounded-full hover:bg-brass hover:text-ink transition-colors disabled:opacity-60"
            >
              {submitting ? 'Booking…' : user ? 'Reserve' : 'Log in to reserve'}
            </button>

            {nights > 0 && (
              <div className="mt-4 pt-4 border-t border-dashed border-ink/15 text-sm space-y-1.5 font-mono">
                <div className="flex justify-between text-slate">
                  <span>${listing.price_per_night} × {nights} nights</span>
                  <span>${subtotal.toFixed(0)}</span>
                </div>
                {listing.cleaning_fee > 0 && (
                  <div className="flex justify-between text-slate">
                    <span>Cleaning fee</span>
                    <span>${listing.cleaning_fee}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-ink pt-1.5 border-t border-ink/10">
                  <span>Total</span>
                  <span>${total.toFixed(0)}</span>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
