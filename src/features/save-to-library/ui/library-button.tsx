"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkCheck, BookmarkPlus, Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { LibraryItemRef } from "@/core/domain/entities/library";
import { useHydrated } from "@/hooks/use-hydrated";
import { authClient, refreshClientSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  addToLibrary,
  getMyLibraryIds,
  removeFromLibrary,
} from "../api/actions";
import { BUTTON_LABELS } from "../model/labels";
import { rememberPendingItem } from "../model/pending";
import { libraryKeys, setCachedInLibrary } from "../model/query";
import { SignInDialog } from "@/features/sign-in";

/**
 * "Add to Reading List" / "Mark as favourite" CTA. Signed-out visitors get
 * the sign-in modal; the item is saved as soon as they're signed in.
 */
export function LibraryButton({
  list,
  targetId,
  name,
  iconOnly = false,
  className,
}: LibraryItemRef & {
  /** What's being saved, for messages, e.g. the book's title. */
  name: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const item = { list, targetId };
  const labels = BUTTON_LABELS[list];
  const queryClient = useQueryClient();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const signedIn = Boolean(session?.user);
  const hydrated = useHydrated();
  const [dialogOpen, setDialogOpen] = useState(false);

  const status = useQuery({
    queryKey: libraryKeys.ids,
    queryFn: () => getMyLibraryIds(),
    enabled: signedIn,
  });
  const added =
    hydrated && signedIn && Boolean(status.data?.[list].includes(targetId));

  const toggle = useMutation({
    mutationFn: async (add: boolean) => {
      const result = add ? await addToLibrary(item) : await removeFromLibrary(item);
      if (!result.success) throw new Error(result.error);
      return add;
    },
    onMutate: (add) => setCachedInLibrary(queryClient, item, add),
    onSuccess: (add) =>
      toast.success(
        add
          ? `Added ${name} to ${labels.toast}`
          : `Removed ${name} from ${labels.toast}`,
      ),
    onError: (error, add) => {
      setCachedInLibrary(queryClient, item, !add);
      toast.error(error.message);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: libraryKeys.ids }),
  });

  function handleClick() {
    if (!signedIn) return setDialogOpen(true);
    toggle.mutate(!added);
  }

  const Icon =
    list === "READING_LIST" ? (added ? BookmarkCheck : BookmarkPlus) : Heart;
  const label = added ? labels.added : labels.add;
  const loading =
    !hydrated || sessionPending || (signedIn && status.isPending);

  return (
    <>
      <Button
        type="button"
        size={iconOnly ? "icon-lg" : "default"}
        variant={added !== iconOnly ? "secondary" : "default"}
        aria-pressed={added}
        aria-label={iconOnly ? `${label}: ${name}` : undefined}
        title={iconOnly ? label : undefined}
        disabled={loading}
        onClick={handleClick}
        className={cn(!iconOnly && "w-fit", className)}
      >
        {loading && !iconOnly ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Icon className={cn(added && list !== "READING_LIST" && "fill-current")} />
        )}
        {!iconOnly && label}
      </Button>
      <SignInDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Sign in to save this"
        description={`Log in or create a free account to add ${name} to ${labels.toast}.`}
        onBeforeSignIn={() => rememberPendingItem({ ...item, name })}
        onSignedIn={refreshClientSession}
      />
    </>
  );
}
