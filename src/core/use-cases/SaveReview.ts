import { err, ok, type Result } from "neverthrow";
import type { BookRepository } from "../application/ports/book";
import type { ReviewRepository } from "../application/ports/review";
import type { SessionPort } from "../application/ports/session";
import type { UserRepository } from "../application/ports/user";
import {
  canWriteReviews,
  type Review,
  type ReviewInput,
  type ReviewTarget,
  reviewInputSchema,
} from "../domain/entities/review";
import type { User } from "../domain/entities/user";

/** Writes the signed-in reader's review of a book or author, or updates it. */
export class SaveReviewUseCase {
  constructor(
    private readonly reviewRepository: ReviewRepository,
    private readonly sessionAdapter: SessionPort,
    private readonly bookRepository: BookRepository,
    private readonly userRepository: UserRepository<User>,
  ) {}

  async execute(
    target: ReviewTarget,
    input: ReviewInput,
  ): Promise<Result<Review, string>> {
    const session = await this.sessionAdapter.getSession();
    if (session.isErr()) return err("Sign in to write a review");
    if (!canWriteReviews(session.value.user))
      return err("Only readers can write reviews");

    const parsed = reviewInputSchema.safeParse(input);
    if (!parsed.success)
      return err(parsed.error.issues[0]?.message ?? "Invalid review");

    const valid = await this.validate(target);
    if (valid.isErr()) return err(valid.error);

    return this.reviewRepository.save({
      ...target,
      ...parsed.data,
      userId: session.value.userId,
    });
  }

  private async validate(target: ReviewTarget): Promise<Result<void, string>> {
    if (target.kind === "BOOK") {
      const book = await this.bookRepository.findById(target.targetId);
      return book ? ok(undefined) : err("This book doesn't exist");
    }
    const person = await this.userRepository.findById(target.targetId);
    if (person.isErr()) return err("This author doesn't exist");
    if (!(person.value.role as string[]).includes("AUTHOR"))
      return err(`${person.value.name} is not an author`);
    return ok(undefined);
  }
}
