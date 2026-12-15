"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  REVIEW_BODY_MAX,
  type ReviewInput,
  type ReviewTarget,
  reviewInputSchema,
} from "@/core/domain/entities/review";
import { saveReview } from "../api/actions";
import { peekPendingReviewFor, rememberPendingReview } from "../model/pending";
import { RatingInput } from "./rating-input";

export function ReviewForm({
  target,
  name,
  initial,
  onDone,
  onCancel,
  onRequireSignIn,
}: {
  target: ReviewTarget;
  /** What's being reviewed, e.g. the book's title. */
  name: string;
  /** The review being edited, if any. */
  initial?: ReviewInput;
  onDone?: () => void;
  onCancel?: () => void;
  /**
   * Set for signed-out visitors: submitting keeps the review and calls this
   * to sign them in; it's posted once they are (see PendingReviewApplier).
   */
  onRequireSignIn?: () => void;
}) {
  const router = useRouter();
  const form = useForm<ReviewInput>({
    resolver: zodResolver(reviewInputSchema),
    defaultValues: initial ?? { rating: 0, body: "" },
  });
  const { isSubmitting } = form.formState;
  const editing = Boolean(initial);
  const length = form.watch("body").length;

  // Bring back what a visitor wrote before leaving to sign in.
  const { kind, targetId } = target;
  useEffect(() => {
    if (initial) return;
    const draft = peekPendingReviewFor({ kind, targetId });
    if (draft) form.reset({ rating: draft.rating, body: draft.body });
  }, [initial, kind, targetId, form]);

  async function onSubmit(data: ReviewInput) {
    if (onRequireSignIn) {
      rememberPendingReview({ ...target, ...data, name });
      onRequireSignIn();
      return;
    }
    const result = await saveReview(target, data);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(editing ? "Review updated" : "Thanks for your review!");
    onDone?.();
    router.refresh();
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-2xl border bg-card/40 p-5"
    >
      <Controller
        name="rating"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel>Your rating</FieldLabel>
            <RatingInput
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting}
              invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name="body"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="review-body">Your review</FieldLabel>
            <Textarea
              {...field}
              id="review-body"
              rows={4}
              maxLength={REVIEW_BODY_MAX}
              placeholder={`What did you think of ${name}?`}
              aria-invalid={fieldState.invalid}
              disabled={isSubmitting}
              className="min-h-28"
            />
            <div className="flex items-start justify-between gap-4">
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : (
                <span />
              )}
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {length}/{REVIEW_BODY_MAX}
              </span>
            </div>
          </Field>
        )}
      />
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {editing ? "Save changes" : "Post review"}
        </Button>
      </div>
    </form>
  );
}
