"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addToLibraryUseCase,
  getLibraryStatusUseCase,
  removeFromLibraryUseCase,
} from "@/composition";
import {
  LIBRARY_LISTS,
  type LibraryItemRef,
} from "@/core/domain/entities/library";

const itemSchema = z.object({
  list: z.enum(LIBRARY_LISTS),
  targetId: z.uuid(),
});

type ActionResult = { success: true } | { success: false; error: string };

function parse(item: LibraryItemRef) {
  const parsed = itemSchema.safeParse(item);
  return parsed.success ? parsed.data : null;
}

export async function addToLibrary(item: LibraryItemRef): Promise<ActionResult> {
  const valid = parse(item);
  if (!valid) return { success: false, error: "Invalid item" };
  const result = await addToLibraryUseCase.execute(valid);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath("/profile");
  return { success: true };
}

export async function removeFromLibrary(
  item: LibraryItemRef,
): Promise<ActionResult> {
  const valid = parse(item);
  if (!valid) return { success: false, error: "Invalid item" };
  const result = await removeFromLibraryUseCase.execute(valid);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath("/profile");
  return { success: true };
}

/** False when signed out, so callers can treat it as "not added yet". */
export async function isInLibrary(item: LibraryItemRef): Promise<boolean> {
  const valid = parse(item);
  if (!valid) return false;
  const result = await getLibraryStatusUseCase.execute(valid);
  return result.unwrapOr(false);
}
