"use client";

import type { ReactNode } from "react";
import { match } from "ts-pattern";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Form as AddNewAuthorForm } from "@/features/add-new-author/ui/form";
import { Form as AddNewBookForm } from "@/features/add-new-book/ui/form";
import { Form as AddNewCategoryForm } from "@/features/add-new-category/ui/form";
import { Form as AddNewUserForm } from "@/features/add-new-user/ui/form";
import { type QuickCreateEntry, useQuickCreateStore } from "../model/store";

export function QuickCreateSheet() {
  const entries = useQuickCreateStore((state) => state.entries);
  return entries.map((entry) => <Entry key={entry.id} entry={entry} />);
}

function Entry({ entry }: { entry: QuickCreateEntry }) {
  const done = (entity: unknown) => entry.settle(entity);
  const cancel = () => entry.settle(null);

  const view = match(entry.case)
    .returnType<{ title: string; description: string; form: ReactNode }>()
    .with("create-new-book", () => ({
      title: "Add a new book",
      description: "It will be selected once saved.",
      form: <AddNewBookForm authors={[]} categories={[]} onSuccess={done} />,
    }))
    .with("create-new-author", () => ({
      title: "Add a new author",
      description: "They will be selected once saved.",
      form: <AddNewAuthorForm onSuccess={done} onCancel={cancel} />,
    }))
    .with("create-new-influencer", () => ({
      title: "Add a new influencer",
      description: "They will be selected once saved.",
      form: (
        <AddNewUserForm
          defaultRoles={["INFLUENCER"]}
          onSuccess={done}
          onCancel={cancel}
        />
      ),
    }))
    .with("create-new-category", () => ({
      title: "Add a new category",
      description: "It will be selected once saved.",
      form: <AddNewCategoryForm onSuccess={done} onCancel={cancel} />,
    }))
    .exhaustive();

  return (
    <Sheet open onOpenChange={(open) => !open && cancel()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md md:max-w-xl">
        <SheetHeader>
          <SheetTitle>{view.title}</SheetTitle>
          <SheetDescription>{view.description}</SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">{view.form}</div>
      </SheetContent>
    </Sheet>
  );
}
