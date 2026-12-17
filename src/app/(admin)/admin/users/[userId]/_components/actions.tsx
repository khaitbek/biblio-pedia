"use client";

import { Pen, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteUserStore } from "@/features/delete-user";
import { type ManagedUser, useEditUserStore } from "@/features/edit-user";

export function UserActions({ user }: { user: ManagedUser }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="destructive"
        onClick={() =>
          useDeleteUserStore
            .getState()
            .open({ user, redirectTo: "/admin/users" })
        }
      >
        <Trash />
        Delete
      </Button>
      <Button
        variant="success"
        onClick={() => useEditUserStore.getState().open({ user })}
      >
        <Pen />
        Edit
      </Button>
    </div>
  );
}
