import { err, type Result } from "neverthrow";
import type { LibraryRepository } from "../application/ports/library";
import type { SessionPort } from "../application/ports/session";
import type { ReadingStatus } from "../domain/entities/library";

export class SetReadingStatusUseCase {
  constructor(
    private readonly libraryRepository: LibraryRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(item: {
    bookId: string;
    status: ReadingStatus;
  }): Promise<Result<void, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    return this.libraryRepository.setReadingStatus({
      ...item,
      userId: session.value.userId,
    });
  }
}
