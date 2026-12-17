"use server";

import { revalidatePath } from "next/cache";
import { editUserUseCase, uploadUserImageUseCase } from "@/composition";
import type { User } from "@/core/domain/entities/user";
import type { FormFields } from "../model/schema";

export async function mutate(id: User["id"], { image, ...fields }: FormFields) {
  const result = await editUserUseCase.execute({
    id,
    update: {
      ...fields,
      bio: fields.bio.trim() || null,
      industry: fields.industry.trim() || null,
    },
  });
  if (result.isErr()) return { success: false as const, error: result.error };

  if (image) {
    const upload = await uploadUserImageUseCase.execute(id, image);
    if (upload.isErr()) return { success: false as const, error: upload.error };
  }

  revalidatePath("/");
  revalidatePath("/authors");
  revalidatePath("/admin/users", "layout");
  return { success: true as const, user: result.value };
}
