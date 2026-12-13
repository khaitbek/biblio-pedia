import type { LibraryItemRef } from "@/core/domain/entities/library";

export const libraryKeys = {
  all: ["library"] as const,
  item: ({ list, targetId }: LibraryItemRef) =>
    ["library", list, targetId] as const,
};
