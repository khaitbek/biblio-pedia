import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Widget as BookDetailsWidget } from "@/components/widgets/books/ui/book-details";
import { InfluencerMentionsWidget } from "@/components/widgets/books/ui/influencer-mentions";
import { getReaderCountsUseCase } from "@/composition";
import type { Book } from "@/core/domain/entities/book";
import { LibraryButton } from "@/features/save-to-library";
import { UserReviews, UserReviewsLoader } from "@/features/user-reviews";
import { toPlainText } from "@/lib/plain-text";
import { getBookById as getBook, getBookRecommendations } from "@/lib/queries";

type Props = {
  params: Promise<{
    bookId: Book["id"];
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bookId } = await params;
  const book = await getBook(bookId);
  if (!book) return {};
  const description = toPlainText(book.description);

  return {
    title: book.title,
    description:
      description ||
      `Discover why ${book.title} by ${book.author?.name ?? "Unknown"} is recommended by top influencers.`,
    openGraph: {
      title: book.title,
      description:
        description ||
        `Discover why ${book.title} is recommended by top influencers.`,
      images: book.coverImage
        ? [
            {
              url: book.coverImage,
              alt: book.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: book.title,
      description:
        description ||
        `Discover why ${book.title} is recommended by top influencers.`,
      images: book.coverImage ? [book.coverImage] : undefined,
    },
  };
}

export default async function ({ params }: Props) {
  const { bookId } = await params;
  const [book, recommendations, readers] = await Promise.all([
    getBook(bookId),
    getBookRecommendations(bookId),
    getReaderCountsUseCase.execute(bookId),
  ]);
  if (!book) redirect("/");

  return (
    <section className="py-12">
      <div className="container mx-auto px-6">
        <BookDetailsWidget
          book={book}
          recommenders={recommendations
            .map((items) => items.map(({ author }) => author))
            .unwrapOr(undefined)}
          readers={readers.unwrapOr(undefined)}
          actions={
            <>
              <LibraryButton
                list="READING_LIST"
                targetId={book.id}
                name={book.title}
              />
              <LibraryButton
                list="FAVOURITE_BOOKS"
                targetId={book.id}
                name={book.title}
              />
            </>
          }
        />
        <InfluencerMentionsWidget bookId={bookId} />
        <Suspense
          fallback={
            <div className="mt-16">
              <UserReviewsLoader />
            </div>
          }
        >
          <UserReviews
            target={{ kind: "BOOK", targetId: book.id }}
            name={book.title}
            className="mt-16"
          />
        </Suspense>
      </div>
    </section>
  );
}
