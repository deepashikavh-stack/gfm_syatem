import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
  required?: boolean;
}

export function StarRating({ value, onChange, required = false }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="transition-all hover:scale-110 focus:outline-none"
        >
          <Star
            className={`w-8 h-8 transition-colors ${
              star <= value
                ? 'fill-[#F59E0B] text-[#F59E0B]'
                : 'fill-none text-gray-300 hover:text-gray-400'
            }`}
          />
        </button>
      ))}
      {required && value === 0 && (
        <span className="ml-2 text-sm text-red-500">Required</span>
      )}
    </div>
  );
}
