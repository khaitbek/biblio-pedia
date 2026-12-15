import type { ReviewTarget } from "@/core/domain/entities/review";
import { personHref } from "@/lib/routes";

/** The page a target's reviews are shown on. */
export function reviewsPath({ kind, targetId }: ReviewTarget) {
  return kind === "BOOK"
    ? `/books/${targetId}`
    : personHref(targetId, [REVIEWS_SECTION_ID]);
}

/** Profile tab id (and URL segment) of an author's reviews. */
export const REVIEWS_SECTION_ID = "reviews";

export function formatReviewDate(date: Date) {
  // Fixed locale and zone, so server and client render the same text.
  return date.toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
