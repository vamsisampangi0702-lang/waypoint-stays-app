export default function StampBadge({ rating, size = 56 }) {
  return (
    <div
      className="relative flex items-center justify-center shrink-0 font-mono text-forest"
      style={{ width: size, height: size }}
      aria-label={`Rated ${rating} out of 5`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3.5 3" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <div className="text-center leading-none">
        <div className="text-[15px] font-semibold">{rating?.toFixed(2) ?? '—'}</div>
        <div className="text-[7px] tracking-widest uppercase mt-0.5">Rated</div>
      </div>
    </div>
  );
}
