import { create } from "zustand";
import type { Book } from "@/core/domain/entities/book";
import type { Category } from "@/core/domain/entities/category";
import type { User } from "@/core/domain/entities/user";

export type QuickCreateEntities = {
  "create-new-book": Book;
  "create-new-author": User;
  "create-new-influencer": User;
  "create-new-category": Category;
};

export type QuickCreateCase = keyof QuickCreateEntities;

export type QuickCreateEntry = {
  id: number;
  case: QuickCreateCase;
  settle: (entity: unknown) => void;
};

type State = {
  entries: QuickCreateEntry[];
};

let nextId = 0;

export const useQuickCreateStore = create<State>(() => ({ entries: [] }));

export function openQuickCreate<K extends QuickCreateCase>(
  kase: K,
): Promise<QuickCreateEntities[K] | null> {
  return new Promise((resolve) => {
    const id = nextId++;
    const settle = (entity: unknown) => {
      useQuickCreateStore.setState((state) => ({
        entries: state.entries.filter((entry) => entry.id !== id),
      }));
      resolve((entity ?? null) as QuickCreateEntities[K] | null);
    };
    useQuickCreateStore.setState((state) => ({
      entries: [...state.entries, { id, case: kase, settle }],
    }));
  });
}
