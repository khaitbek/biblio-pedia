import { Skeleton } from "@/components/ui/skeleton";

export function RecommendationsLoader({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-12">
      {Array.from({ length: count }).map((_, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <div key={idx} className="flex flex-col md:flex-row gap-8 md:gap-12">
          <Skeleton className="w-40 md:w-48 h-60 rounded-xl" />
          <div className="flex-1 flex flex-col gap-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-6 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}
