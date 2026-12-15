import {
  REVIEW_TARGET_KINDS,
  type ReviewInput,
  type ReviewTarget,
} from "@/core/domain/entities/review";

/**
 * A review a signed-out visitor wrote, kept across the sign-in round trip
 * (Google, then onboarding for new users) so it can be posted once they're in.
 */
export type PendingReview = ReviewTarget &
  ReviewInput & { name: string; savedAt: number };

const KEY = "bibliopedia:pending-review";
/** Long enough to sign up and get through onboarding. */
const MAX_AGE_MS = 60 * 60 * 1000;

export function rememberPendingReview(review: Omit<PendingReview, "savedAt">) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...review, savedAt: Date.now() }),
    );
  } catch {
    // Storage can be unavailable (private mode); the review just won't be kept.
  }
}

export function peekPendingReview(): PendingReview | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const review = JSON.parse(raw) as PendingReview;
    const valid =
      REVIEW_TARGET_KINDS.includes(review.kind) &&
      typeof review.targetId === "string" &&
      typeof review.rating === "number" &&
      typeof review.body === "string" &&
      Date.now() - review.savedAt < MAX_AGE_MS;
    if (!valid) localStorage.removeItem(KEY);
    return valid ? review : null;
  } catch {
    return null;
  }
}

/** The pending review for this target, e.g. to refill the form. */
export function peekPendingReviewFor(target: ReviewTarget) {
  const review = peekPendingReview();
  return review?.kind === target.kind && review.targetId === target.targetId
    ? review
    : null;
}

/** Reads and forgets the pending review, so it's posted at most once. */
export function takePendingReview(): PendingReview | null {
  const review = peekPendingReview();
  try {
    localStorage.removeItem(KEY);
  } catch {}
  return review;
}
