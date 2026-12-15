"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkCheck, BookmarkPlus, Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { LibraryItemRef } from "@/core/domain/entities/library";
import { authClient, refreshClientSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { addToLibrary, isInLibrary, removeFromLibrary } from "../api/actions";
import { BUTTON_LABELS } from "../model/labels";
import { rememberPendingItem } from "../model/pending";
import { libraryKeys } from "../model/query";
import { SignInDialog } from "@/features/sign-in";

/**
 * "Add to Reading List" / "Mark as favourite" CTA. Signed-out visitors get
 * the sign-in modal; the item is saved as soon as they're signed in.
 */
export function LibraryButton({
  list,
  targetId,
  name,
  className,
}: LibraryItemRef & {
  /** What's being saved, for messages, e.g. the book's title. */
  name: string;
  className?: string;
}) {
  const item = { list, targetId };
  const labels = BUTTON_LABELS[list];
  const queryClient = useQueryClient();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const signedIn = Boolean(session?.user);
  const [dialogOpen, setDialogOpen] = useState(false);

  const status = useQuery({
    queryKey: libraryKeys.item(item),
    queryFn: () => isInLibrary(item),
    enabled: signedIn,
  });
  const added = signedIn && status.data === true;

  const toggle = useMutation({
    mutationFn: async (add: boolean) => {
      const result = add ? await addToLibrary(item) : await removeFromLibrary(item);
      if (!result.success) throw new Error(result.error);
      return add;
    },
    onMutate: (add) => queryClient.setQueryData(libraryKeys.item(item), add),
    onSuccess: (add) =>
      toast.success(
        add
          ? `Added ${name} to ${labels.toast}`
          : `Removed ${name} from ${labels.toast}`,
      ),
    onError: (error, add) => {
      queryClient.setQueryData(libraryKeys.item(item), !add);
      toast.error(error.message);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: libraryKeys.all }),
  });

  function handleClick() {
    if (!signedIn) return setDialogOpen(true);
    toggle.mutate(!added);
  }

  const Icon =
    list === "READING_LIST" ? (added ? BookmarkCheck : BookmarkPlus) : Heart;
  const loading = sessionPending || (signedIn && status.isPending);

  return (
    <>
      <Button
        type="button"
        variant={added ? "secondary" : "default"}
        aria-pressed={added}
        disabled={loading}
        onClick={handleClick}
        className={cn("w-fit", className)}
      >
        {loading ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Icon className={cn(added && list !== "READING_LIST" && "fill-current")} />
        )}
        {added ? labels.added : labels.add}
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
