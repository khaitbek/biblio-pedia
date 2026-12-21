import type { Book } from "@/core/domain/entities/book";
import {
  BookAuthor,
  BookContent,
  BookCover,
  BookRoot,
  BookTitle,
} from "./book";
import Link from "next/link";
import { SaveBookButton } from "@/features/save-to-library";

interface Props {
  books: Book[];
}

export function BookList({ books }: Props) {
  return books.map((book) => (
    <BookRoot key={book.id} bookId={book.id} className="max-w-75">
      <BookCover recommendationCount={book.recommendations.length} src={book.coverImage} alt={book.title} />
      <SaveBookButton book={book} />
      <BookContent>
        <Link href={`/books/${book.id}`} className="block w-full min-w-0">
          <BookTitle title={book.title}>{book.title}</BookTitle>
        </Link>
        <BookAuthor author={book.author} />
      </BookContent>
    </BookRoot>
  ));
}
