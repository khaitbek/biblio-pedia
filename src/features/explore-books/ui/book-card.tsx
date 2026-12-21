import Link from "next/link";
import type { ReactNode } from "react";
import {
  BookAuthor,
  BookContent,
  BookCover,
  BookRoot,
  BookTitle,
} from "@/components/widgets/books/ui/book";
import type { BookSummary } from "@/core/domain/entities/book";
import { SaveBookButton } from "@/features/save-to-library";

export function BookCard({
  book,
  action = <SaveBookButton book={book} />,
}: {
  book: BookSummary;
  action?: ReactNode;
}) {
  const href = `/books/${book.id}` as const;

  return (
    <BookRoot bookId={book.id}>
      <Link href={href} aria-label={book.title}>
        <BookCover
          recommendationCount={book.recommendationCount}
          src={book.coverImage}
          alt={book.title}
          sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, (min-width: 480px) 50vw, 100vw"
        />
      </Link>
      {action}
      <BookContent>
        <Link href={href} className="w-full min-w-0">
          <BookTitle title={book.title}>{book.title}</BookTitle>
        </Link>
        <BookAuthor author={book.author} />
      </BookContent>
    </BookRoot>
  );
}
