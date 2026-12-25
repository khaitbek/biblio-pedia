import { and, count, desc, eq, inArray } from "drizzle-orm";
import { type Result, ResultAsync } from "neverthrow";
import type {
  LibraryCommand,
  LibraryRepository,
  ReadingStatusCommand,
} from "@/core/application/ports/library";
import type { BookSummary } from "@/core/domain/entities/book";
import {
  favouriteKindOf,
  type Library,
  type LibraryIds,
  type ReaderCounts,
  type ReadingStatus,
} from "@/core/domain/entities/library";
import { toPerson } from "@/core/domain/entities/person";
import type { User } from "@/core/domain/entities/user";
import { db } from ".";
import {
  favouriteBooks,
  favouritePeople,
  readingListItems,
  recommendations,
} from "./schema";

const toMessage = (method: string) => (error: unknown) =>
  error instanceof Error
    ? error.message
    : `Failed to invoke ${method}() in DrizzleLibraryRepository: ${error}`;

function readingListWhere({ userId, targetId }: LibraryCommand) {
  return and(
    eq(readingListItems.userId, userId),
    eq(readingListItems.bookId, targetId),
  );
}

function favouriteBookWhere({ userId, targetId }: LibraryCommand) {
  return and(
    eq(favouriteBooks.userId, userId),
    eq(favouriteBooks.bookId, targetId),
  );
}

const WITH_BOOK = {
  book: {
    with: { author: true, categories: { with: { category: true } } },
  },
} as const;

function favouriteWhere(
  { userId, targetId }: LibraryCommand,
  kind: "AUTHOR" | "INFLUENCER",
) {
  return and(
    eq(favouritePeople.userId, userId),
    eq(favouritePeople.personId, targetId),
    eq(favouritePeople.kind, kind),
  );
}

export class DrizzleLibraryRepository implements LibraryRepository {
  async add(command: LibraryCommand): Promise<Result<void, string>> {
    return ResultAsync.fromThrowable(async () => {
      const kind = favouriteKindOf(command.list);
      if (command.list === "FAVOURITE_BOOKS") {
        await db
          .insert(favouriteBooks)
          .values({ userId: command.userId, bookId: command.targetId })
          .onConflictDoNothing();
      } else if (kind === null) {
        await db
          .insert(readingListItems)
          .values({ userId: command.userId, bookId: command.targetId })
          .onConflictDoNothing();
      } else {
        await db
          .insert(favouritePeople)
          .values({
            userId: command.userId,
            personId: command.targetId,
            kind,
          })
          .onConflictDoNothing();
      }
    })().mapErr(toMessage("add"));
  }

  async remove(command: LibraryCommand): Promise<Result<void, string>> {
    return ResultAsync.fromThrowable(async () => {
      const kind = favouriteKindOf(command.list);
      if (command.list === "FAVOURITE_BOOKS")
        await db.delete(favouriteBooks).where(favouriteBookWhere(command));
      else if (kind === null)
        await db.delete(readingListItems).where(readingListWhere(command));
      else
        await db
          .delete(favouritePeople)
          .where(favouriteWhere(command, kind));
    })().mapErr(toMessage("remove"));
  }

  async setReadingStatus({
    userId,
    bookId,
    status,
  }: ReadingStatusCommand): Promise<Result<void, string>> {
    return ResultAsync.fromThrowable(async () => {
      const updated = await db
        .update(readingListItems)
        .set({ status })
        .where(
          and(
            eq(readingListItems.userId, userId),
            eq(readingListItems.bookId, bookId),
          ),
        )
        .returning({ bookId: readingListItems.bookId });
      if (updated.length === 0)
        throw new Error("This book is not in your Reading List");
    })().mapErr(toMessage("setReadingStatus"));
  }

  async countReaders(bookId: string): Promise<Result<ReaderCounts, string>> {
    return ResultAsync.fromThrowable(async () => {
      const rows = await db
        .select({ status: readingListItems.status, count: count() })
        .from(readingListItems)
        .where(eq(readingListItems.bookId, bookId))
        .groupBy(readingListItems.status);
      const countOf = (status: ReadingStatus) =>
        rows.find((row) => row.status === status)?.count ?? 0;
      return {
        TO_READ: countOf("TO_READ"),
        READING: countOf("READING"),
        FINISHED: countOf("FINISHED"),
      };
    })().mapErr(toMessage("countReaders"));
  }

  async findIds(userId: string): Promise<Result<LibraryIds, string>> {
    return ResultAsync.fromThrowable(async () => {
      const [books, favourites, people] = await Promise.all([
        db
          .select({ id: readingListItems.bookId })
          .from(readingListItems)
          .where(eq(readingListItems.userId, userId)),
        db
          .select({ id: favouriteBooks.bookId })
          .from(favouriteBooks)
          .where(eq(favouriteBooks.userId, userId)),
        db
          .select({ id: favouritePeople.personId, kind: favouritePeople.kind })
          .from(favouritePeople)
          .where(eq(favouritePeople.userId, userId)),
      ]);
      return {
        READING_LIST: books.map((row) => row.id),
        FAVOURITE_BOOKS: favourites.map((row) => row.id),
        FAVOURITE_AUTHORS: people
          .filter((row) => row.kind === "AUTHOR")
          .map((row) => row.id),
        FAVOURITE_INFLUENCERS: people
          .filter((row) => row.kind === "INFLUENCER")
          .map((row) => row.id),
      };
    })().mapErr(toMessage("findIds"));
  }

  async findAll(userId: string): Promise<Result<Library, string>> {
    return ResultAsync.fromThrowable(async () => {
      const [books, favourites, people] = await Promise.all([
        db.query.readingListItems.findMany({
          where: eq(readingListItems.userId, userId),
          orderBy: [desc(readingListItems.createdAt)],
          with: WITH_BOOK,
        }),
        db.query.favouriteBooks.findMany({
          where: eq(favouriteBooks.userId, userId),
          orderBy: [desc(favouriteBooks.createdAt)],
          with: WITH_BOOK,
        }),
        db.query.favouritePeople.findMany({
          where: eq(favouritePeople.userId, userId),
          orderBy: [desc(favouritePeople.createdAt)],
          with: { person: true },
        }),
      ]);

      const bookIds = [...books, ...favourites].map((row) => row.bookId);
      const counts =
        bookIds.length === 0
          ? []
          : await db
              .select({
                bookId: recommendations.bookId,
                count: count().as("count"),
              })
              .from(recommendations)
              .where(inArray(recommendations.bookId, bookIds))
              .groupBy(recommendations.bookId);
      const countByBook = new Map(counts.map((row) => [row.bookId, row.count]));

      const toSummary = (book: (typeof books)[number]["book"]) =>
        ({
          ...book,
          categories: book.categories.map((c) => c.category),
          recommendationCount: countByBook.get(book.id) ?? 0,
        }) as unknown as BookSummary;

      const toPeople = (kind: "AUTHOR" | "INFLUENCER") =>
        people
          .filter((row) => row.kind === kind)
          .map((row) => toPerson(row.person as unknown as User));

      return {
        readingList: books.map(({ book, status }) => ({
          status,
          book: toSummary(book),
        })),
        favouriteBooks: favourites.map(({ book }) => toSummary(book)),
        favouriteAuthors: toPeople("AUTHOR"),
        favouriteInfluencers: toPeople("INFLUENCER"),
      };
    })().mapErr(toMessage("findAll"));
  }
}
