"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { saveReview } from "../api/actions";
import { takePendingReview } from "../model/pending";

/**
 * Posts the review a visitor wrote before signing in, once they're signed in
 * and past onboarding. Mounted once at the root so it works wherever sign-in
 * lands them.
 */
export function PendingReviewApplier() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const userId = session?.user.id;
  const onboarding = pathname.startsWith("/onboarding");

  useEffect(() => {
    if (!userId || onboarding) return;
    const pending = takePendingReview();
    if (!pending) return;

    const { kind, targetId, rating, body, name } = pending;
    saveReview({ kind, targetId }, { rating, body }).then((result) => {
      if (result.success) {
        toast.success(`Your review of ${name} is posted`);
        router.refresh();
      } else toast.error(`Couldn't post your review: ${result.error}`);
    });
  }, [userId, onboarding, router]);

  return null;
}
