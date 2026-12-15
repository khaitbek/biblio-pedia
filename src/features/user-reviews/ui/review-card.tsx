import type { ReactNode } from "react";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import type { Review } from "@/core/domain/entities/review";
import { cn } from "@/lib/utils";
import { formatReviewDate } from "../model/target";
import { Stars } from "./stars";

export function ReviewCard({
  review,
  badge,
  actions,
  className,
}: {
  review: Review;
  /** Shown next to the reviewer's name, e.g. "Your review". */
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const edited =
    review.updatedAt.getTime() - review.createdAt.getTime() > 60_000;

  return (
    <article
      className={cn("flex flex-col gap-3 rounded-2xl border p-5", className)}
    >
      <header className="flex items-start gap-3">
        <PersonAvatar
          name={review.reviewer.name}
          image={review.reviewer.image}
          size={40}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-medium">{review.reviewer.name}</span>
            {badge}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Stars rating={review.rating} />
            <time dateTime={review.createdAt.toISOString()}>
              {formatReviewDate(review.createdAt)}
            </time>
            {edited && <span>· edited</span>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 gap-1">{actions}</div>}
      </header>
      <p className="whitespace-pre-line break-words leading-relaxed text-foreground/80">
        {review.body}
      </p>
    </article>
  );
}
