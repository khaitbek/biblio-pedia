"use server";

import { createCategoryUseCase } from "@/composition";
import { FormFields } from "../model/schema";

export async function mutate(data: FormFields) {
  const result = await createCategoryUseCase.execute(data);
  if (result.isErr()) {
    return { success: false as const, error: result.error };
  }
  return { success: true as const, category: result.value };
}
