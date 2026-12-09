import {
  createLoader,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";
import { BOOK_SORTS, type BookSort } from "@/core/domain/entities/book";

/** URL state of the book catalogue: ?q=…&categories=id1,id2&sort=newest&page=2 */
export const booksSearchParams = {
  q: parseAsString.withDefault(""),
  categories: parseAsArrayOf(parseAsString).withDefault([]),
  sort: parseAsStringLiteral(BOOK_SORTS).withDefault(BOOK_SORTS[0]),
  page: parseAsInteger.withDefault(1),
};

export const loadBooksSearchParams = createLoader(booksSearchParams);

export type BooksSearchParams = Awaited<
  ReturnType<typeof loadBooksSearchParams>
>;

export const BOOKS_PAGE_SIZE = 24;

export const BOOK_SORT_LABELS: Record<BookSort, string> = {
  popular: "Most recommended",
  newest: "Newest",
  oldest: "Oldest",
  title: "Title (A–Z)",
};
