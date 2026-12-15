"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteReviewUseCase, saveReviewUseCase } from "@/composition";
import {
  REVIEW_TARGET_KINDS,
  type ReviewInput,
  type ReviewTarget,
} from "@/core/domain/entities/review";
import { reviewsPath } from "../model/target";

const targetSchema = z.object({
  kind: z.enum(REVIEW_TARGET_KINDS),
  targetId: z.uuid(),
});

type ActionResult = { success: true } | { success: false; error: string };

export async function saveReview(
  target: ReviewTarget,
  input: ReviewInput,
): Promise<ActionResult> {
  const parsed = targetSchema.safeParse(target);
  if (!parsed.success) return { success: false, error: "Invalid review" };
  const result = await saveReviewUseCase.execute(parsed.data, input);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath(reviewsPath(parsed.data));
  return { success: true };
}

export async function deleteReview(
  reviewId: string,
  target: ReviewTarget,
): Promise<ActionResult> {
  const parsed = targetSchema.safeParse(target);
  if (!parsed.success || !z.uuid().safeParse(reviewId).success)
    return { success: false, error: "Invalid review" };
  const result = await deleteReviewUseCase.execute(reviewId);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath(reviewsPath(parsed.data));
  return { success: true };
}
