"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonInitials } from "@/components/widgets/person-avatar";
import type { LibraryIds, LibraryList } from "@/core/domain/entities/library";
import {
  addToLibrary,
  peekPendingItem,
  removeFromLibrary,
} from "@/features/save-to-library";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { getSuggestions } from "../api/actions";
import type { OnboardingList, Suggestion, SuggestionsByList } from "../model/types";

const STEPS: { list: OnboardingList; title: string; description: string }[] = [
  {
    list: "READING_LIST",
    title: "Which books are on your mind?",
    description:
      "Pick books you love or want to read. They go to your Reading List.",
  },
  {
    list: "FAVOURITE_AUTHORS",
    title: "Who are your favourite authors?",
    description: "We'll keep them in your favourite authors.",
  },
  {
    list: "FAVOURITE_INFLUENCERS",
    title: "Whose recommendations do you follow?",
    description: "Pick the influencers whose taste in books you trust.",
  },
];

export function OnboardingWizard({
  name,
  next,
  initialIds,
  initialSuggestions,
}: {
  name: string;
  /** Where to go when done. */
  next: string;
  initialIds: LibraryIds;
  initialSuggestions: SuggestionsByList;
}) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState(() => {
    const ids = Object.fromEntries(
      Object.entries(initialIds).map(([list, values]) => [list, new Set(values)]),
    ) as Record<LibraryList, Set<string>>;
    // Saved right after sign-up by PendingItemApplier; show it as picked.
    const pending = peekPendingItem();
    if (pending) ids[pending.list].add(pending.targetId);
    return ids;
  });

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;
  const count = selected[step.list].size;

  function setPicked(list: LibraryList, id: string, picked: boolean) {
    setSelected((prev) => {
      const ids = new Set(prev[list]);
      if (picked) ids.add(id);
      else ids.delete(id);
      return { ...prev, [list]: ids };
    });
  }

  async function toggle(item: Suggestion) {
    const list = step.list;
    const picked = !selected[list].has(item.id);
    setPicked(list, item.id, picked);
    const ref = { list, targetId: item.id };
    const result = picked
      ? await addToLibrary(ref)
      : await removeFromLibrary(ref);
    if (!result.success) {
      setPicked(list, item.id, !picked);
      toast.error(result.error);
    }
  }

  function goNext() {
    setStepIndex((idx) => Math.min(idx + 1, STEPS.length - 1));
  }

  function finish() {
    router.push(next as never);
    router.refresh();
  }

  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <ol className="flex gap-2" aria-label="Progress">
          {STEPS.map((s, idx) => (
            <li
              key={s.list}
              aria-current={idx === stepIndex ? "step" : undefined}
              className={cn(
                "h-1.5 flex-1 rounded-full bg-muted transition-colors",
                idx <= stepIndex && "bg-primary",
              )}
            />
          ))}
        </ol>
        <div className="flex flex-col gap-2">
          {stepIndex === 0 && (
            <p className="text-sm text-muted-foreground">
              Welcome, {name.split(" ")[0]}! Let's set up your library.
            </p>
          )}
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {step.title}
          </h1>
          <p className="text-muted-foreground">{step.description}</p>
        </div>
      </div>

      <StepPicker
        key={step.list}
        list={step.list}
        initial={initialSuggestions[step.list]}
        selected={selected[step.list]}
        onToggle={toggle}
      />

      <div className="sticky bottom-0 -mx-6 flex items-center justify-between gap-4 border-t bg-background/80 px-6 py-4 backdrop-blur-md">
        <Button
          variant="ghost"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((idx) => idx - 1)}
        >
          Back
        </Button>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {count} selected
          </span>
          {!isLast && (
            <Button variant="outline" onClick={goNext}>
              Skip
            </Button>
          )}
          <Button onClick={() => (isLast ? finish() : goNext())}>
            {isLast ? "Finish" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function StepPicker({
  list,
  initial,
  selected,
  onToggle,
}: {
  list: OnboardingList;
  initial: Suggestion[];
  selected: Set<string>;
  onToggle: (item: Suggestion) => void;
}) {
  const [search, setSearch] = useState("");
  const query = useDebounce(search.trim(), 300);

  const results = useQuery({
    queryKey: ["onboarding-suggestions", list, query],
    queryFn: () => getSuggestions(list, query),
    initialData: query === "" ? initial : undefined,
    placeholderData: (previous) => previous,
  });
  const items = results.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="relative">
        <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={
            list === "READING_LIST" ? "Search books or authors" : "Search people"
          }
          className="h-11 pl-9"
          aria-label="Search"
        />
        {results.isFetching && (
          <Loader2 className="-translate-y-1/2 absolute top-1/2 right-3 size-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {items.length === 0 && !results.isFetching ? (
        <p className="py-12 text-center text-muted-foreground">
          {query ? `Nothing matches “${query}”.` : "Nothing to suggest yet."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <li key={item.id}>
              <SuggestionTile
                item={item}
                picked={selected.has(item.id)}
                onClick={() => onToggle(item)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SuggestionTile({
  item,
  picked,
  onClick,
}: {
  item: Suggestion;
  picked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={onClick}
      className="group flex w-full flex-col gap-2 text-left outline-none"
    >
      <span
        className={cn(
          "relative block w-full overflow-hidden rounded-xl bg-muted ring-2 ring-transparent ring-offset-2 ring-offset-background transition group-focus-visible:ring-ring",
          item.shape === "cover" ? "aspect-2/3" : "aspect-square",
          picked && "ring-primary",
        )}
      >
        {item.image?.startsWith("https://") ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 768px) 180px, 45vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <PersonInitials name={item.name} />
        )}
        <span
          className={cn(
            "absolute top-2 right-2 flex size-7 items-center justify-center rounded-full border-2 border-white bg-black/30 text-white shadow transition",
            picked && "border-primary bg-primary text-primary-foreground",
          )}
        >
          {picked && <Check className="size-4" />}
        </span>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{item.name}</span>
        {item.subtitle && (
          <span className="truncate text-xs text-muted-foreground">
            {item.subtitle}
          </span>
        )}
      </span>
    </button>
  );
}
