import type { Result } from "neverthrow";
import type {
  UserProfileInput,
  UserProfileView,
} from "@/core/domain/entities/user-profile";

export type SetVisibilityCommand = {
  userId: string;
  isPublic: boolean;
  usernameIfNew: string;
};

export interface UserProfileRepository {
  findByUserId(userId: string): Promise<Result<UserProfileView | null, string>>;
  findByUsername(
    username: string,
  ): Promise<Result<UserProfileView | null, string>>;
  save(userId: string, input: UserProfileInput): Promise<Result<void, string>>;
  setVisibility(
    command: SetVisibilityCommand,
  ): Promise<Result<{ username: string }, string>>;
}
