import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function MyTrips() {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api
      .myTrips(token)
      .then((d) => setTrips(d.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function cancel(id) {
    setBusyId(id);
    try {
      await api.cancelBooking(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = trips.filter((t) => t.status !== 'cancelled' && t.check_out >= today);
  const past = trips.filter((t) => t.status === 'cancelled' || t.check_out < today);

  return (
    <div className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">My trips</h1>
      {loading && <p className="text-slate font-mono text-sm">Loading…</p>}
      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      {!loading && trips.length === 0 && (
        <div className="text-center py-16 border border-dashed border-ink/20 rounded-sm">
          <p className="font-display text-xl mb-2">No trips booked yet</p>
          <Link to="/" className="text-brassDark font-semibold hover:underline text-sm">Find your first stay</Link>
        </div>
      )}

      {upcoming.length > 0 && (
        <>
          <h2 className="font-mono text-xs uppercase tracking-wide text-slate mb-3">Upcoming</h2>
          <div className="space-y-4 mb-10">
            {upcoming.map((t) => (
              <TripCard key={t.id} trip={t} onCancel={() => cancel(t.id)} busy={busyId === t.id} />
            ))}
          </div>
        </>
      )}

      {past.length > 0 && (
        <>
          <h2 className="font-mono text-xs uppercase tracking-wide text-slate mb-3">Past & cancelled</h2>
          <div className="space-y-4 opacity-70">
            {past.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TripCard({ trip, onCancel, busy }) {
  return (
    <div className="flex gap-4 border border-ink/15 rounded-sm p-4 bg-paper">
      <img src={trip.images?.[0]} alt="" className="w-28 h-24 object-cover rounded-sm shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg">{trip.listing_title}</h3>
            <p className="text-sm text-slate">{trip.city}, {trip.country}</p>
          </div>
          <span className={`text-[11px] font-mono uppercase px-2 py-1 rounded-sm shrink-0 ${
            trip.status === 'cancelled' ? 'bg-rust/10 text-rust' : 'bg-forest/10 text-forest'
          }`}>
            {trip.status}
          </span>
        </div>
        <p className="text-sm font-mono text-ink mt-2">
          {trip.check_in} → {trip.check_out} · {trip.nights} nights · ${trip.total_price}
        </p>
        <p className="text-xs font-mono text-slate mt-1">Code: {trip.confirmation_code}</p>
        {trip.status !== 'cancelled' && onCancel && (
          <button
            onClick={onCancel}
            disabled={busy}
            className="mt-2 text-xs font-semibold text-rust hover:underline disabled:opacity-50"
          >
            {busy ? 'Cancelling…' : 'Cancel booking'}
          </button>
        )}
      </div>
    </div>
  );
}
