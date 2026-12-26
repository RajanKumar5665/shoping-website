import { Star } from "lucide-react";

export default function StarRating({ rating = 0, handleRatingChange }) {
  return [1, 2, 3, 4, 5].map(value => {
    const selected = value <= Math.round(rating);
    const icon = <Star aria-hidden="true" size={18} fill={selected ? "currentColor" : "none"}
      className={selected ? "text-amber-500" : "text-stone-400"} />;
    return handleRatingChange ? (
      <button key={value} type="button" aria-label={value + (value === 1 ? " star" : " stars")}
        aria-pressed={value === rating} className="rounded-full p-2 transition hover:bg-amber-50"
        onClick={() => handleRatingChange(value)}>
        {icon}
      </button>
    ) : <span key={value}>{icon}</span>;
  });
}
