import { err, type Result } from "neverthrow";
import type { LibraryRepository } from "../application/ports/library";
import type { SessionPort } from "../application/ports/session";
import type { LibraryItemRef } from "../domain/entities/library";

/** Whether the signed-in user already has the item on the list. */
export class GetLibraryStatusUseCase {
  constructor(
    private readonly libraryRepository: LibraryRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(item: LibraryItemRef): Promise<Result<boolean, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    return this.libraryRepository.has({
      ...item,
      userId: session.value.userId,
    });
  }
}
