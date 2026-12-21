import type { QueryClient } from "@tanstack/react-query";
import type {
  LibraryIds,
  LibraryItemRef,
} from "@/core/domain/entities/library";

export const libraryKeys = {
  ids: ["library", "ids"] as const,
};

export function setCachedInLibrary(
  queryClient: QueryClient,
  { list, targetId }: LibraryItemRef,
  added: boolean,
) {
  queryClient.setQueryData<LibraryIds | null>(libraryKeys.ids, (ids) => {
    if (!ids) return ids;
    const others = ids[list].filter((id) => id !== targetId);
    return { ...ids, [list]: added ? [...others, targetId] : others };
  });
}
