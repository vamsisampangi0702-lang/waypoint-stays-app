import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import ListingForm from '../components/ListingForm';

export default function HostDashboard() {
  const { user, token, becomeHost } = useAuth();
  const [tab, setTab] = useState('listings');
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function loadAll() {
    api.hostStats(token).then(setStats).catch(() => {});
    api.hostListings(token).then((d) => setListings(d.listings)).catch(() => {});
    api.hostBookings(token).then((d) => setBookings(d.bookings)).catch(() => {});
  }

  useEffect(() => {
    if (user?.isHost) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token]);

  if (!user?.isHost) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Become a host</h1>
        <p className="text-slate mb-6">Switch your account to hosting mode to list a place and start taking bookings.</p>
        <button
          onClick={() => becomeHost().then(loadAll)}
          className="bg-ink text-paper font-semibold px-6 py-3 rounded-full hover:bg-brass hover:text-ink transition-colors"
        >
          Turn on hosting
        </button>
      </div>
    );
  }

  async function handleCreate(form) {
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await api.updateListing(editing.id, form, token);
      } else {
        await api.createListing(form, token);
      }
      setShowForm(false);
      setEditing(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this listing? This cannot be undone.')) return;
    try {
      await api.deleteListing(id, token);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-6">Host dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Listings" value={stats.listingCount} />
          <StatCard label="Total revenue" value={`$${stats.totalRevenue}`} />
          <StatCard label="Upcoming stays" value={stats.upcomingBookings} />
          <StatCard label="Avg. rating" value={stats.avgRating ?? '—'} />
        </div>
      )}

      <div className="flex gap-6 border-b border-ink/15 mb-6 font-mono text-sm uppercase tracking-wide">
        {['listings', 'bookings'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 -mb-px border-b-2 transition-colors ${
              tab === t ? 'border-brass text-ink' : 'border-transparent text-slate'
            }`}
          >
            {t === 'listings' ? 'My listings' : 'Incoming bookings'}
          </button>
        ))}
      </div>

      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      {tab === 'listings' && (
        <div>
          {!showForm && (
            <button
              onClick={() => { setShowForm(true); setEditing(null); }}
              className="mb-6 bg-ink text-paper font-semibold px-5 py-2.5 rounded-full hover:bg-brass hover:text-ink transition-colors text-sm"
            >
              + Add a listing
            </button>
          )}

          {showForm && (
            <div className="mb-8">
              <ListingForm
                initial={editing}
                submitting={submitting}
                onSubmit={handleCreate}
                onCancel={() => { setShowForm(false); setEditing(null); }}
              />
            </div>
          )}

          <div className="space-y-3">
            {listings.map((l) => (
              <div key={l.id} className="flex items-center gap-4 border border-ink/15 rounded-sm p-4 bg-paper">
                <img src={l.images?.[0]} alt="" className="w-20 h-16 object-cover rounded-sm shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg truncate">{l.title}</h3>
                  <p className="text-sm text-slate">{l.city}, {l.country} · ${l.price_per_night}/night</p>
                </div>
                <span className={`text-[11px] font-mono uppercase px-2 py-1 rounded-sm shrink-0 ${
                  l.status === 'active' ? 'bg-forest/10 text-forest' : 'bg-slate/10 text-slate'
                }`}>
                  {l.status}
                </span>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => { setEditing(l); setShowForm(true); }}
                    className="text-xs font-semibold text-ink hover:text-brassDark"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(l.id)}
                    className="text-xs font-semibold text-rust hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {listings.length === 0 && !showForm && (
              <p className="text-slate text-sm">You haven't listed a place yet.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="border border-ink/15 rounded-sm p-4 bg-paper flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg">{b.listing_title}</h3>
                <p className="text-sm text-slate">Guest: {b.guest_name}</p>
                <p className="text-sm font-mono text-ink mt-1">{b.check_in} → {b.check_out} · {b.nights} nights</p>
              </div>
              <div className="text-right">
                <p className="font-mono font-semibold">${b.total_price}</p>
                <span className={`text-[11px] font-mono uppercase ${b.status === 'cancelled' ? 'text-rust' : 'text-forest'}`}>
                  {b.status}
                </span>
              </div>
            </div>
          ))}
          {bookings.length === 0 && <p className="text-slate text-sm">No bookings yet.</p>}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="border border-ink/15 rounded-sm p-4 bg-paper">
      <p className="text-[11px] font-mono uppercase text-slate mb-1">{label}</p>
      <p className="font-display text-2xl text-ink">{value}</p>
    </div>
  );
}
