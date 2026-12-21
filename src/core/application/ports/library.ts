import type { Result } from "neverthrow";
import type {
  Library,
  LibraryIds,
  LibraryItemRef,
  ReaderCounts,
  ReadingStatus,
} from "@/core/domain/entities/library";

export type LibraryCommand = LibraryItemRef & { userId: string };

export type ReadingStatusCommand = {
  userId: string;
  bookId: string;
  status: ReadingStatus;
};

export interface LibraryRepository {
  /** Idempotent: adding an item that is already on the list is a no-op. */
  add(command: LibraryCommand): Promise<Result<void, string>>;
  remove(command: LibraryCommand): Promise<Result<void, string>>;
  setReadingStatus(
    command: ReadingStatusCommand,
  ): Promise<Result<void, string>>;
  countReaders(bookId: string): Promise<Result<ReaderCounts, string>>;
  findIds(userId: string): Promise<Result<LibraryIds, string>>;
  findAll(userId: string): Promise<Result<Library, string>>;
}
