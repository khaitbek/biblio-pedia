import type { ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteUserStore } from "../model/store";

type Props = {
  children: ReactNode;
};

export function Modal({ children }: Props) {
  const store = useDeleteUserStore();

  return (
    <AlertDialog
      open={store.isModalOpen}
      onOpenChange={(value) => {
        if (!value) store.close();
      }}
    >
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {store.payload?.user.name ?? "this user"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Their sessions, library and reviews are deleted too. This change
            can&apos;t be reverted!
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
      </AlertDialogContent>
    </AlertDialog>
  );
}
