import { avg, count, eq, max, type SQL } from "drizzle-orm";
import { type Result, ResultAsync } from "neverthrow";
import type {
  SetVisibilityCommand,
  UserProfileRepository,
} from "@/core/application/ports/user-profile";
import type {
  UserProfileInput,
  UserProfileView,
} from "@/core/domain/entities/user-profile";
import { db } from ".";
import { reviews, sessions, userProfiles, users } from "./schema";

const UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown) {
  const cause = error instanceof Error ? (error.cause ?? error) : error;
  return (cause as { code?: string } | null)?.code === UNIQUE_VIOLATION;
}

const toMessage = (fallback: string) => (error: unknown) => {
  if (isUniqueViolation(error)) return "This username is already taken";
  console.error(error);
  return fallback;
};

async function findView(where: SQL): Promise<UserProfileView | null> {
  const [row] = await db
    .select({
      user: {
        id: users.id,
        name: users.name,
        image: users.image,
        bio: users.bio,
        createdAt: users.createdAt,
      },
      profile: {
        username: userProfiles.username,
        isPublic: userProfiles.isPublic,
        gender: userProfiles.gender,
        location: userProfiles.location,
        website: userProfiles.website,
        interests: userProfiles.interests,
      },
    })
    .from(users)
    .leftJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(where);
  if (!row) return null;

  const [[stats], [activity]] = await Promise.all([
    db
      .select({ count: count(), average: avg(reviews.rating).mapWith(Number) })
      .from(reviews)
      .where(eq(reviews.userId, row.user.id)),
    db
      .select({ lastActiveAt: max(sessions.updatedAt) })
      .from(sessions)
      .where(eq(sessions.userId, row.user.id)),
  ]);

  return {
    ...row,
    reviews: stats,
    lastActiveAt: activity.lastActiveAt ?? row.user.createdAt,
  };
}

export class DrizzleUserProfileRepository implements UserProfileRepository {
  async findByUserId(
    userId: string,
  ): Promise<Result<UserProfileView | null, string>> {
    return ResultAsync.fromThrowable(() =>
      findView(eq(users.id, userId)),
    )().mapErr(toMessage("Failed to load the profile"));
  }

  async findByUsername(
    username: string,
  ): Promise<Result<UserProfileView | null, string>> {
    return ResultAsync.fromThrowable(() =>
      findView(eq(userProfiles.username, username)),
    )().mapErr(toMessage("Failed to load the profile"));
  }

  async save(
    userId: string,
    { name, bio, ...profile }: UserProfileInput,
  ): Promise<Result<void, string>> {
    return ResultAsync.fromThrowable(() =>
      db.transaction(async (tx) => {
        await tx.update(users).set({ name, bio }).where(eq(users.id, userId));
        await tx
          .insert(userProfiles)
          .values({ userId, ...profile })
          .onConflictDoUpdate({ target: userProfiles.userId, set: profile });
      }),
    )().mapErr(toMessage("Failed to save the profile"));
  }

  async setVisibility({
    userId,
    isPublic,
    usernameIfNew,
  }: SetVisibilityCommand): Promise<Result<{ username: string }, string>> {
    return ResultAsync.fromThrowable(async () => {
      const [saved] = await db
        .insert(userProfiles)
        .values({ userId, isPublic, username: usernameIfNew })
        .onConflictDoUpdate({
          target: userProfiles.userId,
          set: { isPublic },
        })
        .returning({ username: userProfiles.username });
      return saved;
    })().mapErr(toMessage("Failed to update who can see the profile"));
  }
}
