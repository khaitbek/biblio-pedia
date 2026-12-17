"use server";

import { revalidatePath } from "next/cache";
import { deleteUserUseCase } from "@/composition";
import type { User } from "@/core/domain/entities/user";

export async function mutate(id: User["id"]) {
  const result = await deleteUserUseCase.execute(id);
  if (result.isErr()) return { success: false as const, error: result.error };

  revalidatePath("/");
  revalidatePath("/authors");
  return { success: true as const };
}
