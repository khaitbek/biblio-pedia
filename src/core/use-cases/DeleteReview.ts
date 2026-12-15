import { err, type Result } from "neverthrow";
import type { ReviewRepository } from "../application/ports/review";
import type { SessionPort } from "../application/ports/session";
import { isStaff } from "../domain/entities/user";

/** Readers delete their own reviews; admins and editors can delete any. */
export class DeleteReviewUseCase {
  constructor(
    private readonly reviewRepository: ReviewRepository,
    private readonly sessionAdapter: SessionPort,
  ) {}

  async execute(reviewId: string): Promise<Result<void, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err("Sign in to delete a review");

    const owner = await this.reviewRepository.findOwnerId(reviewId);
    if (owner.isErr()) return err(owner.error);
    if (owner.value === null) return err("This review doesn't exist");
    if (owner.value !== session.value.userId && !isStaff(session.value.user))
      return err("You can only delete your own reviews");

    return this.reviewRepository.delete(reviewId);
  }
}
