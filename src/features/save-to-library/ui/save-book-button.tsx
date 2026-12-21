import type { Book } from "@/core/domain/entities/book";
import { LibraryButton } from "./library-button";

export function SaveBookButton({ book }: { book: Pick<Book, "id" | "title"> }) {
  return (
    <LibraryButton
      list="READING_LIST"
      targetId={book.id}
      name={book.title}
      iconOnly
      className="absolute top-2 right-2 z-10 rounded-full shadow-md"
    />
  );
}
