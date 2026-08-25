import { useState } from 'react';
import { Star } from 'lucide-react';

const SIZES = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' };

/**
 * Five star control. Interactive when onRatingSubmit is provided, otherwise a
 * read only display used for overall ratings.
 */
export default function StarRating({
  currentRating = 0,
  onRatingSubmit,
  size = 'md',
  disabled = false,
  readOnly = false,
}) {
  const [hover, setHover] = useState(0);
  const interactive = !readOnly && typeof onRatingSubmit === 'function';
  const active = hover || currentRating || 0;

  return (
    <div className="flex items-center gap-0.5" role={interactive ? 'radiogroup' : 'img'}
         aria-label={interactive ? 'Submit a rating' : `Rated ${currentRating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        const icon = (
          <Star
            className={`${SIZES[size]} transition-colors duration-150 ${
              filled ? 'text-star fill-star' : 'text-zinc-300'
            }`}
          />
        );

        if (!interactive) return <span key={star}>{icon}</span>;

        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={currentRating === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            disabled={disabled}
            className="rounded p-0.5 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => onRatingSubmit(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            {icon}
          </button>
        );
      })}
    </div>
  );
}
