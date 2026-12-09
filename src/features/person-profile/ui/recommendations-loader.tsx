import { BookRecommendationsLoader } from "@/components/widgets/book-recommendation";

export function RecommendationsLoader({ count = 4 }: { count?: number }) {
  return <BookRecommendationsLoader count={count} showBook />;
}
