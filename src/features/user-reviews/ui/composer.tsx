"use client";

import { PencilLine, SquarePen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Review, ReviewTarget } from "@/core/domain/entities/review";
import { SignInDialog } from "@/features/sign-in";
import { refreshClientSession } from "@/lib/auth-client";
import { peekPendingReviewFor } from "../model/pending";
import { DeleteReviewButton } from "./delete-button";
import { ReviewCard } from "./review-card";
import { ReviewForm } from "./review-form";

/** Who's looking, as far as writing a review goes. */
export type Viewer = "signed-out" | "not-a-reader" | "reader";

/**
 * The viewer's side of the reviews section: a sign-in prompt, the form, or
 * their own review with edit and delete.
 */
export function ReviewComposer({
  target,
  name,
  viewer,
  mine,
}: {
  target: ReviewTarget;
  name: string;
  viewer: Viewer;
  mine?: Review;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const { kind, targetId } = target;

  // A visitor who left to sign in and came back still signed out: reopen
  // the form with what they wrote.
  useEffect(() => {
    if (viewer === "signed-out" && peekPendingReviewFor({ kind, targetId }))
      setFormOpen(true);
  }, [viewer, kind, targetId]);

  if (viewer === "not-a-reader") return null;

  if (viewer === "signed-out")
    return (
      <>
        {formOpen ? (
          <ReviewForm
            target={target}
            name={name}
            onCancel={() => setFormOpen(false)}
            onRequireSignIn={() => setSignInOpen(true)}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => setFormOpen(true)}
          >
            <SquarePen />
            Write a review
          </Button>
        )}
        <SignInDialog
          open={signInOpen}
          onOpenChange={setSignInOpen}
          title="Sign in to post your review"
          description="Log in or create a free account. We'll keep what you wrote and post it once you're in."
          onBeforeSignIn={() => {}}
          onSignedIn={() => {
            // PendingReviewApplier posts the review once the session updates.
            refreshClientSession();
            router.refresh();
          }}
        />
      </>
    );

  if (mine && !editing)
    return (
      <ReviewCard
        review={mine}
        className="border-primary/30 bg-primary/5"
        badge={<Badge variant="secondary">Your review</Badge>}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Edit review"
              onClick={() => setEditing(true)}
            >
              <PencilLine />
            </Button>
            <DeleteReviewButton reviewId={mine.id} target={target} own />
          </>
        }
      />
    );

  return (
    <ReviewForm
      target={target}
      name={name}
      initial={mine && { rating: mine.rating, body: mine.body }}
      onDone={() => setEditing(false)}
      onCancel={mine ? () => setEditing(false) : undefined}
    />
  );
}
