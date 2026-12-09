import { Skeleton } from "@/components/ui/skeleton";
import { AuthorsGrid } from "@/components/widgets/author/ui/grid";

/** Same grid and card shape as the results, so nothing jumps on load. */
export function PeopleLoader({ count = 10 }: { count?: number }) {
  return (
    <AuthorsGrid>
      {Array.from({ length: count }).map((_, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <div key={idx} className="flex flex-col gap-3">
          <Skeleton className="aspect-3/4 w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 rounded-4xl" />
            <Skeleton className="h-5 w-20 rounded-4xl" />
          </div>
        </div>
      ))}
    </AuthorsGrid>
  );
}
