import type { BookSummary } from "./book";
import type { Person } from "./person";
import type { UserRole } from "./user";

/** Capacities in which a person can be someone's favourite. */
export const FAVOURITE_KINDS = ["AUTHOR", "INFLUENCER"] as const;
export type FavouriteKind = (typeof FAVOURITE_KINDS)[number];

/** The lists a signed-in user collects things into. */
export const LIBRARY_LISTS = [
  "READING_LIST",
  "FAVOURITE_BOOKS",
  "FAVOURITE_AUTHORS",
  "FAVOURITE_INFLUENCERS",
] as const;
export type LibraryList = (typeof LIBRARY_LISTS)[number];
export type BookList = Extract<LibraryList, "READING_LIST" | "FAVOURITE_BOOKS">;
export type PeopleList = Exclude<LibraryList, BookList>;

/** Something that can be put on a list: a book, or a person in some capacity. */
export type LibraryItemRef = { list: LibraryList; targetId: string };

/** Favourite lists and the role a person needs to be put on them. */
export const FAVOURITE_LIST_KIND = {
  FAVOURITE_AUTHORS: "AUTHOR",
  FAVOURITE_INFLUENCERS: "INFLUENCER",
} as const satisfies Record<
  PeopleList,
  FavouriteKind & UserRole[number]
>;

export function isBookList(list: LibraryList): list is BookList {
  return list === "READING_LIST" || list === "FAVOURITE_BOOKS";
}

export function favouriteKindOf(list: LibraryList): FavouriteKind | null {
  return isBookList(list) ? null : FAVOURITE_LIST_KIND[list];
}

export const LIBRARY_LIST_LABELS: Record<LibraryList, string> = {
  READING_LIST: "Reading List",
  FAVOURITE_BOOKS: "Favourite books",
  FAVOURITE_AUTHORS: "Favourite authors",
  FAVOURITE_INFLUENCERS: "Favourite influencers",
};

export const READING_STATUSES = ["TO_READ", "READING", "FINISHED"] as const;
export type ReadingStatus = (typeof READING_STATUSES)[number];

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  TO_READ: "To read",
  READING: "Reading",
  FINISHED: "Finished",
};

export type ReadingListEntry = { book: BookSummary; status: ReadingStatus };

export type ReaderCounts = Record<ReadingStatus, number>;

/** Everything a user has collected, newest first in each list. */
export type Library = {
  readingList: ReadingListEntry[];
  favouriteBooks: BookSummary[];
  favouriteAuthors: Person[];
  favouriteInfluencers: Person[];
};

/** Ids on each list, for marking items as already added. */
export type LibraryIds = Record<LibraryList, string[]>;
