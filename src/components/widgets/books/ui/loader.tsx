import { Skeleton } from "@/components/ui/skeleton";
import { BooksGrid } from "./grid";

/** Same grid and card shape as a list of books, so nothing jumps on load. */
export function BookLoader({ count = 12 }: { count?: number }) {
  return (
    <BooksGrid>
      {Array.from({ length: count }).map((_, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <div key={idx} className="flex flex-col gap-3">
          <div className="flex flex-col overflow-hidden rounded-xl shadow-lg">
            <Skeleton className="aspect-3/4 w-full rounded-none" />
            <div className="flex justify-center py-3">
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <Skeleton className="h-6 w-4/5" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      ))}
    </BooksGrid>
  );
}
