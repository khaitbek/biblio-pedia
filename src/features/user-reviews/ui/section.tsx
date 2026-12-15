import { getReviewsUseCase } from "@/composition";
import {
  canWriteReviews,
  type ReviewTarget,
  summarizeReviews,
} from "@/core/domain/entities/review";
import { isStaff } from "@/core/domain/entities/user";
import { getCurrentUser } from "@/lib/current-user";
import { cn } from "@/lib/utils";
import { ReviewComposer, type Viewer } from "./composer";
import { DeleteReviewButton } from "./delete-button";
import { ReviewCard } from "./review-card";
import { Stars } from "./stars";

/** "User reviews" for a book or an author: summary, the viewer's review, and everyone else's. */
export async function UserReviews({
  target,
  name,
  showHeading = true,
  className,
}: {
  target: ReviewTarget;
  /** What's being reviewed, e.g. the book's title. */
  name: string;
  /** Off where a tab already names the section. */
  showHeading?: boolean;
  className?: string;
}) {
  const [result, user] = await Promise.all([
    getReviewsUseCase.execute(target),
    getCurrentUser(),
  ]);

  if (result.isErr())
    return (
      <p className={cn("text-muted-foreground", className)}>
        Failed to load reviews.
      </p>
    );

  const reviews = result.value;
  const mine = user
    ? reviews.find((review) => review.reviewer.id === user.id)
    : undefined;
  const others = reviews.filter((review) => review !== mine);
  const { count, average } = summarizeReviews(reviews);
  const viewer: Viewer = !user
    ? "signed-out"
    : canWriteReviews(user)
      ? "reader"
      : "not-a-reader";
  const moderator = user !== null && isStaff(user);

  return (
    <section
      id="reviews"
      aria-labelledby={showHeading ? "reviews-heading" : undefined}
      aria-label={showHeading ? undefined : "User reviews"}
      className={cn("flex w-full scroll-mt-32 flex-col gap-6", className)}
    >
      <header className="flex flex-col gap-2">
        {showHeading && (
          <div className="flex items-baseline gap-3">
            <h2
              id="reviews-heading"
              className="text-2xl font-semibold tracking-tight"
            >
              User reviews
            </h2>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium text-muted-foreground tabular-nums">
              {count}
            </span>
          </div>
        )}
        {average !== null ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Stars rating={average} />
            <span className="font-medium text-foreground tabular-nums">
              {average.toFixed(1)}
            </span>
            <span>
              from {count} {count === 1 ? "review" : "reviews"}
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No reviews yet.
            {viewer !== "not-a-reader" && ` Be the first to review ${name}.`}
          </p>
        )}
      </header>

      <ReviewComposer target={target} name={name} viewer={viewer} mine={mine} />

      {others.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {others.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              actions={
                moderator && (
                  <DeleteReviewButton
                    reviewId={review.id}
                    target={target}
                    own={false}
                  />
                )
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
