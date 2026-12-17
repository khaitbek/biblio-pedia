"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { mutate } from "../api/mutation";
import { useDeleteUserStore } from "../model/store";
import type { Payload } from "../model/types";

export function Form({ user, redirectTo }: Payload) {
  const queryClient = useQueryClient();
  const store = useDeleteUserStore();
  const router = useRouter();

  const deletion = useMutation({
    mutationKey: ["delete-user", user.id],
    mutationFn: async () => {
      const response = await mutate(user.id);
      if (!response.success) {
        toast.error(response.error);
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(`User "${user.name}" deleted successfully!`);
      store.close();
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    },
  });

  return (
    <div className="flex flex-col items-center gap-3 pt-4 sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="ghost"
        className="w-full sm:w-auto"
        onClick={store.close}
        disabled={deletion.isPending}
      >
        Cancel
      </Button>
      <Button
        type="button"
        variant="destructive"
        className="w-full sm:w-auto"
        onClick={() => deletion.mutate()}
        disabled={deletion.isPending}
      >
        {deletion.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Yes, delete
      </Button>
    </div>
  );
}
