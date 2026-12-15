import { Skeleton } from "@/components/ui/skeleton";

export function UserReviewsLoader({ count = 2 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-5 w-48" />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: count }, (_, idx) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholders
          <Skeleton key={idx} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
