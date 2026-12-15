"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { MAX_RATING } from "@/core/domain/entities/review";
import { cn } from "@/lib/utils";

const LABELS = ["", "Poor", "Fair", "Good", "Great", "Outstanding"];

/** Pick 1–5 stars; hovering previews the rating. */
export function RatingInput({
  value,
  onChange,
  disabled,
  invalid,
}: {
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Rating"
        aria-invalid={invalid}
        className="flex"
        onMouseLeave={() => setHovered(0)}
      >
        {Array.from({ length: MAX_RATING }, (_, idx) => {
          const rating = idx + 1;
          return (
            // biome-ignore lint/a11y/useSemanticElements: star buttons need hover previews a native radio can't style
            <button
              key={rating}
              type="button"
              role="radio"
              aria-checked={value === rating}
              aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
              disabled={disabled}
              onMouseEnter={() => setHovered(rating)}
              onClick={() => onChange(rating)}
              className="rounded-sm p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            >
              <Star
                className={cn(
                  "size-6 transition-colors",
                  rating <= shown
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40",
                )}
              />
            </button>
          );
        })}
      </div>
      <span className="text-sm text-muted-foreground">{LABELS[shown]}</span>
    </div>
  );
}
