import { randomUUID } from "node:crypto";
import { err, type Result } from "neverthrow";
import type { SessionPort } from "../application/ports/session";
import type { UserProfileRepository } from "../application/ports/user-profile";
import { suggestUsername } from "../domain/entities/user-profile";

export class SetProfileVisibilityUseCase {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(
    isPublic: boolean,
  ): Promise<Result<{ username: string }, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    const { userId, user } = session.value;

    const suggested = suggestUsername(user.name);
    const holder = await this.userProfileRepository.findByUsername(suggested);
    if (holder.isErr()) return err(holder.error);
    const usernameIfNew = holder.value
      ? `${suggested}-${randomUUID().slice(0, 6)}`
      : suggested;

    return this.userProfileRepository.setVisibility({
      userId,
      isPublic,
      usernameIfNew,
    });
  }
}
