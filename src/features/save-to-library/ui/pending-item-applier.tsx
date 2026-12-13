"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { addToLibrary } from "../api/actions";
import { BUTTON_LABELS } from "../model/labels";
import { takePendingItem } from "../model/pending";
import { libraryKeys } from "../model/query";

/**
 * Saves what a visitor asked for before signing in, once they're signed in.
 * Mounted once at the root so it works wherever sign-in lands them.
 */
export function PendingItemApplier() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    const pending = takePendingItem();
    if (!pending) return;

    const item = { list: pending.list, targetId: pending.targetId };
    queryClient.setQueryData(libraryKeys.item(item), true);
    addToLibrary(item).then((result) => {
      if (result.success)
        toast.success(
          `Added ${pending.name} to ${BUTTON_LABELS[pending.list].toast}`,
        );
      else {
        queryClient.setQueryData(libraryKeys.item(item), false);
        toast.error(result.error);
      }
      queryClient.invalidateQueries({ queryKey: libraryKeys.all });
    });
  }, [userId, queryClient]);

  return null;
}
