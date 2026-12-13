import { err, ok, type Result } from "neverthrow";
import type { BookRepository } from "../application/ports/book";
import type { LibraryRepository } from "../application/ports/library";
import type { SessionPort } from "../application/ports/session";
import type { UserRepository } from "../application/ports/user";
import {
  favouriteKindOf,
  type LibraryItemRef,
} from "../domain/entities/library";
import type { User } from "../domain/entities/user";

/** Puts a book on the signed-in user's reading list, or a person on a favourites list. */
export class AddToLibraryUseCase {
  constructor(
    private readonly libraryRepository: LibraryRepository,
    private readonly sessionAdapter: SessionPort,
    private readonly bookRepository: BookRepository,
    private readonly userRepository: UserRepository<User>,
  ) {}

  async execute(item: LibraryItemRef): Promise<Result<void, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);

    const valid = await this.validate(item);
    if (valid.isErr()) return valid;

    return this.libraryRepository.add({ ...item, userId: session.value.userId });
  }

  /** The target must exist and, for favourites, actually have that role. */
  private async validate(item: LibraryItemRef): Promise<Result<void, string>> {
    const kind = favouriteKindOf(item.list);
    if (kind === null) {
      const book = await this.bookRepository.findById(item.targetId);
      return book ? ok(undefined) : err("This book doesn't exist");
    }
    const person = await this.userRepository.findById(item.targetId);
    if (person.isErr()) return err("This person doesn't exist");
    if (!(person.value.role as string[]).includes(kind))
      return err(`${person.value.name} is not an ${kind.toLowerCase()}`);
    return ok(undefined);
  }
}

