"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { UserProfileFields } from "@/core/domain/entities/user-profile";
import { EditProfileForm } from "./edit-form";

export function EditProfileButton({ initial }: { initial: UserProfileFields }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline">
          <Pencil />
          Edit profile
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md md:max-w-xl">
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Only your name and username are required.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <EditProfileForm initial={initial} onDone={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
