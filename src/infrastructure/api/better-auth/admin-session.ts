import { err, type Result } from "neverthrow";
import type { SessionPort } from "@/core/application/ports/session";
import type { Session } from "@/core/domain/entities/session";
import { isAdminUser } from "@/core/domain/entities/user";

export class AdminSessionAdapter implements SessionPort {
  constructor(private readonly sessionAdapter: SessionPort) {}

  async getSession(): Promise<Result<Session, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return session;
    if (!isAdminUser(session.value.user))
      return err("Only admins can manage users");
    return session;
  }
}
