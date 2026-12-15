import type { Result } from "neverthrow";
import type { ReviewRepository } from "../application/ports/review";
import type { Review, ReviewTarget } from "../domain/entities/review";

/** Everything readers wrote about a book or an author, newest first. */
export class GetReviewsUseCase {
  constructor(private readonly reviewRepository: ReviewRepository) {}

  execute(target: ReviewTarget): Promise<Result<Review[], string>> {
    return this.reviewRepository.findByTarget(target);
  }
}
