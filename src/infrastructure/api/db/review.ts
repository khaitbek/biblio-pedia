import { desc, eq } from "drizzle-orm";
import { type Result, ResultAsync } from "neverthrow";
import type {
  ReviewRepository,
  SaveReviewCommand,
} from "@/core/application/ports/review";
import type { Review, ReviewTarget } from "@/core/domain/entities/review";
import { db } from ".";
import { reviews, users } from "./schema";

const toMessage = (method: string) => (error: unknown) =>
  error instanceof Error
    ? error.message
    : `Failed to invoke ${method}() in DrizzleReviewRepository: ${error}`;

function targetColumn({ kind }: Pick<ReviewTarget, "kind">) {
  return kind === "BOOK" ? reviews.bookId : reviews.authorId;
}

const reviewer = { id: users.id, name: users.name, image: users.image };

export class DrizzleReviewRepository implements ReviewRepository {
  async findByTarget(target: ReviewTarget): Promise<Result<Review[], string>> {
    return ResultAsync.fromThrowable(() =>
      db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          body: reviews.body,
          createdAt: reviews.createdAt,
          updatedAt: reviews.updatedAt,
          reviewer,
        })
        .from(reviews)
        .innerJoin(users, eq(reviews.userId, users.id))
        .where(eq(targetColumn(target), target.targetId))
        .orderBy(desc(reviews.createdAt)),
    )().mapErr(toMessage("findByTarget"));
  }

  async findOwnerId(reviewId: string): Promise<Result<string | null, string>> {
    return ResultAsync.fromThrowable(async () => {
      const [row] = await db
        .select({ userId: reviews.userId })
        .from(reviews)
        .where(eq(reviews.id, reviewId));
      return row?.userId ?? null;
    })().mapErr(toMessage("findOwnerId"));
  }

  async save(command: SaveReviewCommand): Promise<Result<Review, string>> {
    return ResultAsync.fromThrowable(async () => {
      const { kind, targetId, userId, rating, body } = command;
      const [saved] = await db
        .insert(reviews)
        .values({
          userId,
          targetKind: kind,
          bookId: kind === "BOOK" ? targetId : null,
          authorId: kind === "AUTHOR" ? targetId : null,
          rating,
          body,
        })
        .onConflictDoUpdate({
          target: [reviews.userId, targetColumn(command)],
          set: { rating, body, updatedAt: new Date() },
        })
        .returning();
      const [author] = await db
        .select(reviewer)
        .from(users)
        .where(eq(users.id, userId));
      return {
        id: saved.id,
        rating: saved.rating,
        body: saved.body,
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
        reviewer: author,
      };
    })().mapErr(toMessage("save"));
  }

  async delete(reviewId: string): Promise<Result<void, string>> {
    return ResultAsync.fromThrowable(async () => {
      await db.delete(reviews).where(eq(reviews.id, reviewId));
    })().mapErr(toMessage("delete"));
  }
}
