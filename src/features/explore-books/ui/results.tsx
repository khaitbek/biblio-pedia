import { BooksGrid } from "@/components/widgets/books/ui/grid";
import { searchBooksUseCase } from "@/composition";
import {
  BOOKS_PAGE_SIZE,
  type BooksSearchParams,
} from "../model/search-params";
import { BookCard } from "./book-card";
import { BooksPagination } from "./pagination";

export async function BooksResults({ params }: { params: BooksSearchParams }) {
  const result = await searchBooksUseCase.execute({
    search: params.q,
    categoryIds: params.categories,
    sort: params.sort,
    page: params.page,
    pageSize: BOOKS_PAGE_SIZE,
  });

  if (result.isErr())
    return <p className="text-muted-foreground">Failed to load books.</p>;

  const { books, page, hasNextPage } = result.value;

  if (books.length === 0)
    return (
      <div className="flex flex-col items-center gap-6 py-12">
        <p className="text-center text-muted-foreground">
          {page > 1
            ? "There are no more books on this page."
            : params.q
              ? `No books match “${params.q}”.`
              : params.categories.length > 0
                ? "No books in these categories yet."
                : "No books to show yet."}
        </p>
        <BooksPagination page={page} hasNextPage={false} />
      </div>
    );

  return (
    <div className="flex flex-col gap-12">
      <BooksGrid>
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </BooksGrid>
      <BooksPagination page={page} hasNextPage={hasNextPage} />
    </div>
  );
}
