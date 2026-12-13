"use server";

import { searchBooksUseCase, searchPeopleUseCase } from "@/composition";
import {
  favouriteKindOf,
  LIBRARY_LISTS,
  type LibraryList,
} from "@/core/domain/entities/library";
import type { Suggestion } from "../model/types";

const PAGE_SIZE = 12;

/** Popular picks for a list, or matches for `search` when given. */
export async function getSuggestions(
  list: LibraryList,
  search = "",
): Promise<Suggestion[]> {
  if (!LIBRARY_LISTS.includes(list)) return [];
  const query = search.trim().slice(0, 100);
  const kind = favouriteKindOf(list);

  if (kind === null) {
    const result = await searchBooksUseCase.execute({
      search: query,
      sort: "popular",
      page: 1,
      pageSize: PAGE_SIZE,
    });
    return result
      .map(({ books }) =>
        books.map(
          (book): Suggestion => ({
            id: book.id,
            name: book.title,
            image: book.coverImage || null,
            subtitle: book.author?.name ?? null,
            shape: "cover",
          }),
        ),
      )
      .unwrapOr([]);
  }

  const result = await searchPeopleUseCase.execute({
    search: query,
    roles: [kind],
    page: 1,
    pageSize: PAGE_SIZE,
  });
  return result
    .map(({ people }) =>
      people.map(
        (person): Suggestion => ({
          id: person.id,
          name: person.name,
          image: person.image,
          subtitle: person.industry?.split(",")[0]?.trim() || null,
          shape: "portrait",
        }),
      ),
    )
    .unwrapOr([]);
}
