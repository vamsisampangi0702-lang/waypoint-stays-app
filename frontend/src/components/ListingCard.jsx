import { Link } from 'react-router-dom';

export default function ListingCard({ listing }) {
  const cover = listing.images?.[0];

  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group block bg-paper tag-corner border border-ink/10 rounded-sm overflow-hidden hover:border-brass/60 hover:shadow-lg transition-all"
    >
      <div className="aspect-[4/3] overflow-hidden bg-paperDim relative">
        {cover && (
          <img
            src={cover}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        {listing.instantBook ? (
          <span className="absolute top-3 left-3 bg-ink/85 text-paper text-[11px] font-mono px-2 py-1 rounded-sm tracking-wide">
            INSTANT BOOK
          </span>
        ) : null}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-snug text-ink">{listing.title}</h3>
          <div className="flex items-center gap-1 shrink-0 mt-1 font-mono text-sm text-forest">
            ★ {listing.rating > 0 ? listing.rating.toFixed(2) : 'New'}
          </div>
        </div>
        <p className="text-sm text-slate mt-1">{listing.city}, {listing.country}</p>
        <p className="text-xs text-slate/80 mt-1">{listing.property_type} · {listing.max_guests} guests · {listing.bedrooms} bd</p>

        <div className="mt-3 pt-3 border-t border-dashed border-ink/15 flex items-baseline justify-between">
          <div className="font-mono">
            <span className="text-lg font-semibold text-ink">${listing.price_per_night}</span>
            <span className="text-xs text-slate"> / night</span>
          </div>
          {listing.review_count > 0 && (
            <span className="text-xs text-slate">{listing.review_count} reviews</span>
          )}
        </div>
      </div>
    </Link>
  );
}
