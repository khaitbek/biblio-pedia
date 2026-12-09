import { err, ok, type Result } from "neverthrow";
import z from "zod";
import type { BookRepository } from "../application/ports/book";
import type { BookSort, BookSummary } from "../domain/entities/book";

export interface SearchBooksInput {
  search?: string;
  categoryIds?: readonly string[];
  sort: BookSort;
  /** 1-based. */
  page: number;
  pageSize: number;
}

export interface SearchBooksResult {
  books: BookSummary[];
  page: number;
  hasNextPage: boolean;
}

const isUuid = (value: string) => z.uuid().safeParse(value).success;

export class SearchBooksUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute({
    search,
    categoryIds = [],
    sort,
    page,
    pageSize,
  }: SearchBooksInput): Promise<Result<SearchBooksResult, string>> {
    const safePage = Math.max(1, page);

    const result = await this.bookRepository.search({
      search: search?.trim() || undefined,
      // Ids come from the URL; a malformed one would fail the uuid cast.
      categoryIds: categoryIds.filter(isUuid),
      sort,
      // One extra row tells us whether there's a next page without a count query.
      limit: pageSize + 1,
      offset: (safePage - 1) * pageSize,
    });
    if (result.isErr()) return err(result.error);

    return ok({
      books: result.value.slice(0, pageSize),
      page: safePage,
      hasNextPage: result.value.length > pageSize,
    });
  }
}
