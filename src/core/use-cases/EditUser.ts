import { err, type Result } from "neverthrow";
import type { SessionPort } from "../application/ports/session";
import type {
  UpdateByIdPayload,
  UserRepository,
} from "../application/ports/user";
import type { User, UserRole } from "../domain/entities/user";

export interface EditUserCommand {
  id: User["id"];
  update: {
    name: string;
    email: string | null;
    role: UserRole;
    bio: string | null;
    industry: string | null;
  };
}

export class EditUserUseCase {
  constructor(
    private readonly userRepository: UserRepository<User>,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute({
    id,
    update,
  }: EditUserCommand): Promise<Result<User, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err(session.error);

    if (id === session.value.userId && !update.role.includes("ADMIN"))
      return err("You can't remove your own admin role");

    return this.userRepository.updateById({
      id,
      update: update as unknown as UpdateByIdPayload["update"],
    });
  }
}
