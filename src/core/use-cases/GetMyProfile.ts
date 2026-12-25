import { err, ok, type Result } from "neverthrow";
import type { SessionPort } from "../application/ports/session";
import type { UserProfileRepository } from "../application/ports/user-profile";
import type { UserProfileView } from "../domain/entities/user-profile";

export class GetMyProfileUseCase {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(): Promise<Result<UserProfileView, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    const view = await this.userProfileRepository.findByUserId(
      session.value.userId,
    );
    return view.andThen((value) =>
      value ? ok(value) : err("This profile doesn't exist"),
    );
  }
}
