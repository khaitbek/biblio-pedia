import { err, ok, type Result } from "neverthrow";
import type { UserRepository } from "../application/ports/user";
import {
  hasPublicProfile,
  type Person,
  toPerson,
} from "../domain/entities/person";
import type { User } from "../domain/entities/user";

export class GetPersonProfileUseCase {
  constructor(private readonly userRepository: UserRepository<User>) {}

  /** Fails when the user doesn't exist or has no role with a public profile. */
  async execute(personId: User["id"]): Promise<Result<Person, string>> {
    const result = await this.userRepository.findById(personId);
    if (result.isErr()) return err(result.error);

    const person = toPerson(result.value);
    if (!hasPublicProfile(person))
      return err(`User ${personId} has no public profile`);

    return ok(person);
  }
}
