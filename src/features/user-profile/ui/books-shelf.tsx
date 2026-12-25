import { ImageIcon } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { BookSummary } from "@/core/domain/entities/book";

export function BooksShelf({
  books,
  renderAction,
}: {
  books: BookSummary[];
  renderAction?: (book: BookSummary) => ReactNode;
}) {
  return (
    <ul className="flex flex-wrap gap-4">
      {books.map((book) => (
        <li key={book.id} className="group relative w-24 sm:w-28">
          <Link
            href={`/books/${book.id}` as Route}
            title={book.title}
            aria-label={book.title}
            className="relative block aspect-2/3 overflow-hidden rounded-md bg-muted shadow-md ring-1 ring-foreground/10"
          >
            {book.coverImage ? (
              <Image
                src={book.coverImage}
                alt=""
                fill
                sizes="112px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <ImageIcon className="size-6 opacity-30" />
              </span>
            )}
          </Link>
          {renderAction?.(book)}
        </li>
      ))}
    </ul>
  );
}
