"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addToLibraryUseCase,
  getMyLibraryUseCase,
  removeFromLibraryUseCase,
  setReadingStatusUseCase,
} from "@/composition";
import {
  isBookList,
  LIBRARY_LISTS,
  type LibraryIds,
  type LibraryItemRef,
  READING_STATUSES,
  type ReadingStatus,
} from "@/core/domain/entities/library";

const itemSchema = z.object({
  list: z.enum(LIBRARY_LISTS),
  targetId: z.uuid(),
});

const readingStatusSchema = z.object({
  bookId: z.uuid(),
  status: z.enum(READING_STATUSES),
});

type ActionResult = { success: true } | { success: false; error: string };

function parse(item: LibraryItemRef) {
  const parsed = itemSchema.safeParse(item);
  return parsed.success ? parsed.data : null;
}

function revalidateItem({ list, targetId }: LibraryItemRef) {
  revalidatePath("/profile");
  if (isBookList(list)) revalidatePath(`/books/${targetId}`);
}

export async function addToLibrary(item: LibraryItemRef): Promise<ActionResult> {
  const valid = parse(item);
  if (!valid) return { success: false, error: "Invalid item" };
  const result = await addToLibraryUseCase.execute(valid);
  if (result.isErr()) return { success: false, error: result.error };
  revalidateItem(valid);
  return { success: true };
}

export async function removeFromLibrary(
  item: LibraryItemRef,
): Promise<ActionResult> {
  const valid = parse(item);
  if (!valid) return { success: false, error: "Invalid item" };
  const result = await removeFromLibraryUseCase.execute(valid);
  if (result.isErr()) return { success: false, error: result.error };
  revalidateItem(valid);
  return { success: true };
}

export async function setReadingStatus(input: {
  bookId: string;
  status: ReadingStatus;
}): Promise<ActionResult> {
  const parsed = readingStatusSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid status" };
  const result = await setReadingStatusUseCase.execute(parsed.data);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath("/profile");
  revalidatePath(`/books/${parsed.data.bookId}`);
  return { success: true };
}

export async function getMyLibraryIds(): Promise<LibraryIds | null> {
  const result = await getMyLibraryUseCase.ids();
  return result.unwrapOr(null);
}
