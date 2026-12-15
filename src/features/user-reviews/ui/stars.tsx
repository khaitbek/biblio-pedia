import { Star } from "lucide-react";
import { MAX_RATING } from "@/core/domain/entities/review";
import { cn } from "@/lib/utils";

/** Read-only star rating; fractional ratings fill stars partially. */
export function Stars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`${Number(rating.toFixed(1))} out of ${MAX_RATING} stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: MAX_RATING }, (_, idx) => {
        const fill = Math.min(Math.max(rating - idx, 0), 1);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length list
          <span key={idx} className="relative size-4">
            <Star className="absolute inset-0 size-4 text-muted-foreground/40" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star className="size-4 fill-amber-400 text-amber-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
}
