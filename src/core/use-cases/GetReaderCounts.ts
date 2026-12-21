import type { Result } from "neverthrow";
import type { LibraryRepository } from "../application/ports/library";
import type { ReaderCounts } from "../domain/entities/library";

export class GetReaderCountsUseCase {
  constructor(private readonly libraryRepository: LibraryRepository) {}

  async execute(bookId: string): Promise<Result<ReaderCounts, string>> {
    return this.libraryRepository.countReaders(bookId);
  }
}
