import type { BookSummary } from "./book";
import type { Person } from "./person";
import type { UserRole } from "./user";

/** Capacities in which a person can be someone's favourite. */
export const FAVOURITE_KINDS = ["AUTHOR", "INFLUENCER"] as const;
export type FavouriteKind = (typeof FAVOURITE_KINDS)[number];

/** The lists a signed-in user collects things into. */
export const LIBRARY_LISTS = [
  "READING_LIST",
  "FAVOURITE_AUTHORS",
  "FAVOURITE_INFLUENCERS",
] as const;
export type LibraryList = (typeof LIBRARY_LISTS)[number];

/** Something that can be put on a list: a book, or a person in some capacity. */
export type LibraryItemRef = { list: LibraryList; targetId: string };

/** Favourite lists and the role a person needs to be put on them. */
export const FAVOURITE_LIST_KIND = {
  FAVOURITE_AUTHORS: "AUTHOR",
  FAVOURITE_INFLUENCERS: "INFLUENCER",
} as const satisfies Record<
  Exclude<LibraryList, "READING_LIST">,
  FavouriteKind & UserRole[number]
>;

export function favouriteKindOf(list: LibraryList): FavouriteKind | null {
  return list === "READING_LIST" ? null : FAVOURITE_LIST_KIND[list];
}

export const LIBRARY_LIST_LABELS: Record<LibraryList, string> = {
  READING_LIST: "Reading List",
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
  favouriteAuthors: Person[];
  favouriteInfluencers: Person[];
};

/** Ids on each list, for marking items as already added. */
export type LibraryIds = Record<LibraryList, string[]>;
