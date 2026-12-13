import { err, type Result } from "neverthrow";
import type { SessionPort } from "@/core/application/ports/session";
import type { Session } from "@/core/domain/entities/session";
import { isStaff } from "@/core/domain/entities/user";

/**
 * A session that only counts when it belongs to an admin or editor. Admin use
 * cases depend on this instead of any session, now that anyone can sign up.
 */
export class StaffSessionAdapter implements SessionPort {
  constructor(private readonly sessionAdapter: SessionPort) {}

  async getSession(): Promise<Result<Session, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return session;
    if (!isStaff(session.value.user))
      return err("You don't have permission to do this");
    return session;
  }
}
