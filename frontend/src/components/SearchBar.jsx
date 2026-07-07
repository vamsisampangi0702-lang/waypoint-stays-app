import { useState } from 'react';

export default function SearchBar({ initial, onSearch }) {
  const [location, setLocation] = useState(initial?.location || '');
  const [checkIn, setCheckIn] = useState(initial?.checkIn || '');
  const [checkOut, setCheckOut] = useState(initial?.checkOut || '');
  const [guests, setGuests] = useState(initial?.guests || '');

  function submit(e) {
    e.preventDefault();
    onSearch({ location, checkIn, checkOut, guests });
  }

  return (
    <form
      onSubmit={submit}
      className="bg-paper border border-ink/15 rounded-full shadow-sm flex flex-col md:flex-row items-stretch divide-y md:divide-y-0 md:divide-x divide-ink/10 overflow-hidden"
    >
      <label className="flex-1 min-w-0 px-5 py-3">
        <span className="block text-[11px] font-mono uppercase tracking-wide text-slate">Where</span>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or country"
          className="w-full bg-transparent outline-none text-sm font-medium placeholder:text-slate/60 placeholder:font-normal"
        />
      </label>
      <label className="px-5 py-3 w-full md:w-40">
        <span className="block text-[11px] font-mono uppercase tracking-wide text-slate">Check in</span>
        <input
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="w-full bg-transparent outline-none text-sm font-medium"
        />
      </label>
      <label className="px-5 py-3 w-full md:w-40">
        <span className="block text-[11px] font-mono uppercase tracking-wide text-slate">Check out</span>
        <input
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          min={checkIn || undefined}
          className="w-full bg-transparent outline-none text-sm font-medium"
        />
      </label>
      <label className="px-5 py-3 w-full md:w-32">
        <span className="block text-[11px] font-mono uppercase tracking-wide text-slate">Guests</span>
        <input
          type="number"
          min="1"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          placeholder="Any"
          className="w-full bg-transparent outline-none text-sm font-medium placeholder:text-slate/60 placeholder:font-normal"
        />
      </label>
      <button
        type="submit"
        className="bg-ink text-paper px-8 py-3 font-medium text-sm hover:bg-brass hover:text-ink transition-colors shrink-0"
      >
        Search
      </button>
    </form>
  );
}
