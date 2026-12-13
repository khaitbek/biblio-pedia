"use client";

import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { LibraryItemRef } from "@/core/domain/entities/library";
import { removeFromLibrary } from "../api/actions";
import { BUTTON_LABELS } from "../model/labels";
import { libraryKeys } from "../model/query";

/** Small "remove" control overlaid on a card in the user's own lists. */
export function RemoveFromLibraryButton({
  list,
  targetId,
  name,
}: LibraryItemRef & { name: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await removeFromLibrary({ list, targetId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      queryClient.setQueryData(libraryKeys.item({ list, targetId }), false);
      toast.success(`Removed ${name} from ${BUTTON_LABELS[list].toast}`);
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="icon-sm"
      variant="secondary"
      disabled={pending}
      onClick={handleClick}
      aria-label={`Remove ${name} from ${BUTTON_LABELS[list].toast}`}
      className="absolute top-2 right-2 z-10 rounded-full shadow-md opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
    >
      <X />
    </Button>
  );
}
