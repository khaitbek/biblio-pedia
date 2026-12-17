import { err, type Result } from "neverthrow";
import type { SessionPort } from "../application/ports/session";
import type { UserRepository } from "../application/ports/user";
import type { User } from "../domain/entities/user";

export class DeleteUserUseCase {
  constructor(
    private readonly userRepository: UserRepository<User>,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(id: User["id"]): Promise<Result<void, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);

    if (id === session.value.userId)
      return err("You can't delete your own account");

    const references = await this.userRepository.countCatalogueReferences(id);
    if (references.isErr()) return err(references.error);

    const { books, recommendations } = references.value;
    if (books > 0 || recommendations > 0)
      return err(
        `This user has ${pluralize(books, "book")} and ${pluralize(recommendations, "recommendation")}. Delete or reassign them first.`,
      );

    return this.userRepository.deleteById(id);
  }
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
