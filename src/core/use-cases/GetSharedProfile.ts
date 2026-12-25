import { err, ok, type Result } from "neverthrow";
import type { LibraryRepository } from "../application/ports/library";
import type { SessionPort } from "../application/ports/session";
import type { UserProfileRepository } from "../application/ports/user-profile";
import type { Library } from "../domain/entities/library";
import type { UserProfileView } from "../domain/entities/user-profile";

export type SharedProfile = {
  view: UserProfileView;
  library: Library;
  isOwner: boolean;
};

export class GetSharedProfileUseCase {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly libraryRepository: LibraryRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(
    username: string,
  ): Promise<Result<SharedProfile | null, string>> {
    const found = await this.userProfileRepository.findByUsername(
      username.toLowerCase(),
    );
    if (found.isErr()) return err(found.error);
    const view = found.value;
    if (!view) return ok(null);

    const session = await this.sessionAdapter.getSession();
    const isOwner = session.isOk() && session.value.userId === view.user.id;
    if (!view.profile?.isPublic && !isOwner) return ok(null);

    const library = await this.libraryRepository.findAll(view.user.id);
    return library.map((value) => ({ view, library: value, isOwner }));
  }
}
