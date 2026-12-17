"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useEditUserStore } from "../model/store";
import { Form } from "./form";

export function Root() {
  const store = useEditUserStore();

  return (
    <Sheet
      open={store.isModalOpen}
      onOpenChange={(open) => {
        if (!open) store.close();
      }}
    >
      <SheetContent className="w-full overflow-y-auto sm:max-w-md md:max-w-xl">
        <SheetHeader>
          <SheetTitle>Edit user</SheetTitle>
          <SheetDescription>
            Make changes to the user. Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          {store.isModalOpen && (
            <Form
              key={store.payload.user.id}
              user={store.payload.user}
              onSuccess={store.close}
              onCancel={store.close}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
