import { Star } from 'lucide-react';

export default function StarRating({
  rating,
  size = 14,
  interactive = false,
  onChange,
}: {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (n: number) => void;
}) {
  return (
    <div className="flex gap-0.5" role={interactive ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(n)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
          aria-label={`${n} stars`}
        >
          <Star
            size={size}
            className={
              n <= rating
                ? 'fill-[#b85c38] text-[#b85c38]'
                : 'fill-transparent text-[#d4c4b0]'
            }
          />
        </button>
      ))}
    </div>
  );
}
