import { z } from "zod";
import type { User } from "./user";

/** Things a reader can review. */
export const REVIEW_TARGET_KINDS = ["BOOK", "AUTHOR"] as const;
export type ReviewTargetKind = (typeof REVIEW_TARGET_KINDS)[number];

/** A book, or a person in their capacity as an author. */
export type ReviewTarget = { kind: ReviewTargetKind; targetId: string };

export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const REVIEW_BODY_MIN = 10;
export const REVIEW_BODY_MAX = 2000;

/** What a reader writes: a star rating and some words to back it up. */
export const reviewInputSchema = z.object({
  rating: z
    .number({ error: "Pick a rating" })
    .int()
    .min(MIN_RATING, "Pick a rating")
    .max(MAX_RATING),
  body: z
    .string()
    .trim()
    .min(REVIEW_BODY_MIN, `Write at least ${REVIEW_BODY_MIN} characters`)
    .max(REVIEW_BODY_MAX, `Keep it under ${REVIEW_BODY_MAX} characters`),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;

export type Review = ReviewInput & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  reviewer: Pick<User, "id" | "name" | "image">;
};

export type ReviewSummary = { count: number; average: number | null };

export function summarizeReviews(reviews: Pick<Review, "rating">[]) {
  if (reviews.length === 0) return { count: 0, average: null };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { count: reviews.length, average: total / reviews.length };
}

/**
 * Reviews come from readers only: anyone with an extra role (staff, authors,
 * influencers) has a stake in the catalogue and can't review it.
 */
export function canWriteReviews(user: Pick<User, "role">) {
  const roles = user.role as readonly string[];
  return roles.length > 0 && roles.every((role) => role === "USER");
}
