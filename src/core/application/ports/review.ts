import type { Result } from "neverthrow";
import type {
  Review,
  ReviewInput,
  ReviewTarget,
} from "@/core/domain/entities/review";

export type SaveReviewCommand = ReviewTarget & ReviewInput & { userId: string };

export interface ReviewRepository {
  /** Newest first. */
  findByTarget(target: ReviewTarget): Promise<Result<Review[], string>>;
  /** Who wrote the review, or null when it doesn't exist. */
  findOwnerId(reviewId: string): Promise<Result<string | null, string>>;
  /** Creates the user's review of the target, or replaces the one they wrote. */
  save(command: SaveReviewCommand): Promise<Result<Review, string>>;
  delete(reviewId: string): Promise<Result<void, string>>;
}
