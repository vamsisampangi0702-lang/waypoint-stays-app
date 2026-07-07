import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import SearchBar from '../components/SearchBar';
import ListingCard from '../components/ListingCard';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('recommended');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [types, setTypes] = useState([]);

  const params = Object.fromEntries(searchParams.entries());

  const runSearch = useCallback(
    (overrides = {}) => {
      const query = { ...params, ...overrides };
      setSearchParams(query, { replace: true });
    },
    [params, setSearchParams]
  );

  useEffect(() => {
    api.propertyTypes().then((d) => setTypes(d.types)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .searchListings({ ...params, sort, propertyType, maxPrice })
      .then((d) => setListings(d.listings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, sort, propertyType, maxPrice]);

  return (
    <div>
      <section className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-5 pt-14 pb-20">
          <p className="font-mono text-brass text-xs tracking-[0.2em] uppercase mb-3">Stays worth the trip</p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight max-w-2xl mb-8">
            Somewhere real to land, wherever you're headed next.
          </h1>
          <SearchBar
            initial={params}
            onSearch={(q) => runSearch(q)}
          />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 -mt-8 pb-20">
        <div className="bg-paper border border-ink/10 rounded-sm shadow-sm px-5 py-4 mb-8 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <label className="text-slate font-mono text-xs uppercase">Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="bg-transparent border border-ink/15 rounded-full px-3 py-1.5 text-sm outline-none"
            >
              <option value="">Any</option>
              {types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-slate font-mono text-xs uppercase">Max price</label>
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="w-24 bg-transparent border border-ink/15 rounded-full px-3 py-1.5 text-sm outline-none placeholder:text-slate/60"
            />
          </div>
          <div className="flex items-center gap-2 text-sm ml-auto">
            <label className="text-slate font-mono text-xs uppercase">Sort</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent border border-ink/15 rounded-full px-3 py-1.5 text-sm outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        {loading && <p className="text-slate font-mono text-sm">Loading stays…</p>}
        {error && <p className="text-rust font-medium">{error}</p>}

        {!loading && !error && listings.length === 0 && (
          <div className="text-center py-20 border border-dashed border-ink/20 rounded-sm">
            <p className="font-display text-2xl text-ink mb-2">No stays match yet</p>
            <p className="text-slate text-sm">Try a different location, wider dates, or fewer filters.</p>
          </div>
        )}

        {!loading && listings.length > 0 && (
          <>
            <p className="text-sm text-slate mb-4 font-mono">{listings.length} stays found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
