import { useState } from 'react';

const PROPERTY_TYPES = ['Entire home', 'Entire apartment', 'Entire loft', 'Entire house', 'Guest suite', 'Studio', 'Cabin', 'Casita'];
const COMMON_AMENITIES = ['Wifi', 'Kitchen', 'Washer', 'Air conditioning', 'Free parking', 'Pool access', 'Workspace', 'Hot tub'];

export default function ListingForm({ initial, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    propertyType: initial?.property_type || PROPERTY_TYPES[0],
    city: initial?.city || '',
    country: initial?.country || '',
    address: initial?.address || '',
    pricePerNight: initial?.price_per_night || '',
    cleaningFee: initial?.cleaning_fee || 0,
    maxGuests: initial?.max_guests || 2,
    bedrooms: initial?.bedrooms || 1,
    beds: initial?.beds || 1,
    baths: initial?.baths || 1,
    amenities: initial?.amenities || [],
    instantBook: initial?.instant_book ?? true,
    images: initial?.images || [],
  });
  const [imageUrl, setImageUrl] = useState('');

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleAmenity(a) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  }

  function addImage() {
    if (!imageUrl.trim()) return;
    set('images', [...form.images, imageUrl.trim()]);
    setImageUrl('');
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-4 bg-paper border border-ink/15 rounded-sm p-6"
    >
      <label className="block border border-ink/15 rounded-sm px-4 py-3">
        <span className="block text-[10px] font-mono uppercase text-slate">Title</span>
        <input required value={form.title} onChange={(e) => set('title', e.target.value)} className="w-full bg-transparent outline-none text-sm" />
      </label>

      <label className="block border border-ink/15 rounded-sm px-4 py-3">
        <span className="block text-[10px] font-mono uppercase text-slate">Description</span>
        <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} className="w-full bg-transparent outline-none text-sm resize-none" />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">City</span>
          <input required value={form.city} onChange={(e) => set('city', e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Country</span>
          <input required value={form.country} onChange={(e) => set('country', e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
      </div>

      <label className="block border border-ink/15 rounded-sm px-4 py-3">
        <span className="block text-[10px] font-mono uppercase text-slate">Property type</span>
        <select value={form.propertyType} onChange={(e) => set('propertyType', e.target.value)} className="w-full bg-transparent outline-none text-sm">
          {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Price / night ($)</span>
          <input type="number" min="1" required value={form.pricePerNight} onChange={(e) => set('pricePerNight', e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Cleaning fee ($)</span>
          <input type="number" min="0" value={form.cleaningFee} onChange={(e) => set('cleaningFee', e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {['maxGuests', 'bedrooms', 'beds', 'baths'].map((key) => (
          <label key={key} className="block border border-ink/15 rounded-sm px-3 py-3">
            <span className="block text-[10px] font-mono uppercase text-slate capitalize">{key.replace('max', 'Max ')}</span>
            <input type="number" min="0" value={form[key]} onChange={(e) => set(key, Number(e.target.value))} className="w-full bg-transparent outline-none text-sm" />
          </label>
        ))}
      </div>

      <div>
        <span className="block text-[10px] font-mono uppercase text-slate mb-2">Amenities</span>
        <div className="flex flex-wrap gap-2">
          {COMMON_AMENITIES.map((a) => (
            <button
              type="button"
              key={a}
              onClick={() => toggleAmenity(a)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                form.amenities.includes(a) ? 'bg-ink text-paper border-ink' : 'border-ink/20 text-slate'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-[10px] font-mono uppercase text-slate mb-2">Photos (paste image URLs)</span>
        <div className="flex gap-2 mb-2">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://…"
            className="flex-1 border border-ink/15 rounded-sm px-3 py-2 text-sm bg-transparent outline-none"
          />
          <button type="button" onClick={addImage} className="px-4 py-2 border border-ink/20 rounded-sm text-sm hover:border-brass">
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.images.map((src, i) => (
            <div key={i} className="relative">
              <img src={src} alt="" className="w-16 h-16 object-cover rounded-sm border border-ink/10" />
              <button
                type="button"
                onClick={() => set('images', form.images.filter((_, idx) => idx !== i))}
                className="absolute -top-1.5 -right-1.5 bg-ink text-paper w-5 h-5 rounded-full text-xs leading-5"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.instantBook} onChange={(e) => set('instantBook', e.target.checked)} className="accent-brass" />
        Allow instant booking
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-ink text-paper font-semibold px-6 py-2.5 rounded-full hover:bg-brass hover:text-ink transition-colors disabled:opacity-60"
        >
          {submitting ? 'Saving…' : initial ? 'Save changes' : 'Create listing'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm font-medium text-slate hover:text-ink">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
