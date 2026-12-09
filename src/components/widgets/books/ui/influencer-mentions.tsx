import { BookRecommendation } from "../../book-recommendation";
import { getBookRecommendationsUseCase } from "@/composition";

export async function InfluencerMentionsWidget({ bookId }: { bookId: string }) {
  const result = await getBookRecommendationsUseCase.execute(bookId);

  if (result.isErr()) return "Failed to get recommendations";

  const mentions = result.value;

  if (!mentions.length) return null;

  return (
    <div className="flex flex-col gap-12 mt-16 pt-16 border-t border-neutral-200">
      {mentions.map(({ recommendation, author, book }) => (
        <BookRecommendation
          recommender={author}
          book={book}
          recommendation={recommendation}
          showBook={false}
          showRecommender
          key={recommendation.id}
        />
      ))}
    </div>
  );
}
