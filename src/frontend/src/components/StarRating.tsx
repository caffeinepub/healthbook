import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md";
}

const STAR_POSITIONS = [0, 1, 2, 3, 4] as const;

export function StarRating({ rating, max = 5, size = "sm" }: StarRatingProps) {
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const positions = STAR_POSITIONS.slice(0, max);

  return (
    <div className="flex items-center gap-0.5">
      {positions.map((pos) => {
        const filled = pos < Math.floor(rating);
        const partial = !filled && pos < rating;
        return (
          <Star
            key={`star-${pos}`}
            className={`${iconSize} transition-colors ${
              filled
                ? "text-amber-400 fill-amber-400"
                : partial
                  ? "text-amber-400 fill-amber-200"
                  : "text-muted-foreground/30 fill-muted-foreground/10"
            }`}
          />
        );
      })}
      <span className="text-xs text-muted-foreground ml-1 font-medium">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
