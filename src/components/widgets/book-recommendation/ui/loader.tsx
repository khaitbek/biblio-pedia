import { Skeleton } from "@/components/ui/skeleton";
import { BookRecommendationGrid } from "./widget";

/** Same masonry and card shape as a list of recommendations. */
export function BookRecommendationsLoader({
  count = 4,
  showBook = false,
}: {
  count?: number;
  showBook?: boolean;
}) {
  return (
    <BookRecommendationGrid>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          key={idx}
          className="flex flex-col gap-5 rounded-2xl border bg-card p-6"
        >
          {showBook && (
            <div className="flex items-center gap-4">
              <Skeleton className="aspect-2/3 w-12 rounded-sm" />
              <Skeleton className="h-5 w-40" />
              <Skeleton className="ml-auto size-9 shrink-0 rounded-full" />
            </div>
          )}
          <div className="flex flex-col gap-2 pl-8">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            {/* Vary heights so the placeholder reads as masonry. */}
            {idx % 2 === 0 && <Skeleton className="h-4 w-4/5" />}
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="flex items-center justify-between border-t pt-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </BookRecommendationGrid>
  );
}
