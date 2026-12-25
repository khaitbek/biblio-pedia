import { err, ok, type Result } from "neverthrow";
import type { SessionPort } from "../application/ports/session";
import type { UserProfileRepository } from "../application/ports/user-profile";
import type { UserProfileInput } from "../domain/entities/user-profile";
import type { UploadUserImageUseCase } from "./UploadUserImage";

export class UpdateMyProfileUseCase {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly sessionAdapter: SessionPort,
    private readonly uploadUserImage: UploadUserImageUseCase,
  ) {}

  async execute(
    input: UserProfileInput,
    image?: File,
  ): Promise<Result<void, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);
    const { userId } = session.value;

    const saved = await this.userProfileRepository.save(userId, input);
    if (saved.isErr() || !image) return saved;

    const uploaded = await this.uploadUserImage.execute(userId, image);
    return uploaded.isErr() ? err(uploaded.error) : ok(undefined);
  }
}
