import { err, type Result } from "neverthrow";
import type { LibraryRepository } from "../application/ports/library";
import type { SessionPort } from "../application/ports/session";
import type { Library, LibraryIds } from "../domain/entities/library";

/** Everything the signed-in user has collected. */
export class GetMyLibraryUseCase {
  constructor(
    private readonly libraryRepository: LibraryRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(): Promise<Result<Library, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    return this.libraryRepository.findAll(session.value.userId);
  }

  /** Just the ids on each list, e.g. to mark suggestions as already added. */
  async ids(): Promise<Result<LibraryIds, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    return this.libraryRepository.findIds(session.value.userId);
  }
}
