export default function BoardingPassCard({ booking }) {
  const checkIn = new Date(booking.check_in);
  const checkOut = new Date(booking.check_out);
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

  return (
    <div className="perforated bg-ink text-paper rounded-md overflow-hidden flex" style={{ '--perf-pos': '76%' }}>
      <div className="flex-1 p-6">
        <p className="font-mono text-brass text-xs tracking-[0.2em] uppercase mb-1">Booking confirmed</p>
        <h3 className="font-display text-2xl mb-4">{booking.listing_title || booking.listingTitle}</h3>

        <div className="grid grid-cols-3 gap-4 font-mono text-sm">
          <div>
            <div className="text-paper/50 text-[10px] uppercase tracking-wide">Check in</div>
            <div>{fmt(checkIn)}</div>
          </div>
          <div>
            <div className="text-paper/50 text-[10px] uppercase tracking-wide">Check out</div>
            <div>{fmt(checkOut)}</div>
          </div>
          <div>
            <div className="text-paper/50 text-[10px] uppercase tracking-wide">Guests</div>
            <div>{booking.guests_count}</div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-dashed border-paper/20 flex items-center justify-between">
          <span className="text-paper/60 text-xs">{booking.city}, {booking.country}</span>
          <span className="font-mono text-lg text-brass font-semibold">${booking.total_price}</span>
        </div>
      </div>

      <div className="w-32 shrink-0 flex flex-col items-center justify-center relative bg-ink border-l border-dashed border-paper/20 px-4">
        <svg viewBox="0 0 100 100" className="w-14 h-14 text-brass mb-2">
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3.5 3" />
          <text x="50" y="47" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="IBM Plex Mono">STAY</text>
          <text x="50" y="60" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="IBM Plex Mono">OK</text>
        </svg>
        <span className="font-mono text-[11px] tracking-widest text-paper/60">CODE</span>
        <span className="font-mono text-sm tracking-widest text-paper">{booking.confirmation_code}</span>
      </div>
    </div>
  );
}
