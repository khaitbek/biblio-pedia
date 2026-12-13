import type { Result } from "neverthrow";
import type {
  Library,
  LibraryIds,
  LibraryItemRef,
} from "@/core/domain/entities/library";

export type LibraryCommand = LibraryItemRef & { userId: string };

export interface LibraryRepository {
  /** Idempotent: adding an item that is already on the list is a no-op. */
  add(command: LibraryCommand): Promise<Result<void, string>>;
  remove(command: LibraryCommand): Promise<Result<void, string>>;
  has(command: LibraryCommand): Promise<Result<boolean, string>>;
  findIds(userId: string): Promise<Result<LibraryIds, string>>;
  findAll(userId: string): Promise<Result<Library, string>>;
}
