import {
  BookRecommendation,
  BookRecommendationGrid,
} from "@/components/widgets/book-recommendation";
import { getBookRecommendations } from "@/lib/queries";

export async function InfluencerMentionsWidget({ bookId }: { bookId: string }) {
  const result = await getBookRecommendations(bookId);

  if (result.isErr())
    return (
      <p className="mt-16 text-muted-foreground">
        Failed to load recommendations.
      </p>
    );

  const mentions = result.value;
  if (!mentions.length) return null;

  return (
    <section
      id="recommendations"
      aria-labelledby="recommendations-heading"
      className="mt-16 flex w-full scroll-mt-24 flex-col gap-8"
    >
      <header className="flex items-baseline gap-3">
        <h2
          id="recommendations-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Who recommends it
        </h2>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium text-muted-foreground tabular-nums">
          {mentions.length}
        </span>
      </header>
      <BookRecommendationGrid>
        {mentions.map(({ recommendation, author, book }) => (
          <BookRecommendation
            key={recommendation.id}
            recommender={author}
            book={book}
            recommendation={recommendation}
            showBook={false}
            showRecommender
          />
        ))}
      </BookRecommendationGrid>
    </section>
  );
}
