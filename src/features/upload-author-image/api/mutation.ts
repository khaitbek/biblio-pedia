"use server";

import { requireStaff } from "@/lib/require-staff";
import { uploadAuthorImageUseCase } from "@/composition";
import { User } from "@/core/domain/entities/user";

export async function mutate({
  file,
  authorId,
}: {
  authorId: User["id"];
  file: File;
}) {
  const staff = await requireStaff();
  if (!staff.ok) return { success: false, error: staff.error };
  const result = await uploadAuthorImageUseCase.execute(authorId, file);
  if (result.isErr()) {
    return { success: false, error: result.error };
  }
  return { success: true, category: result.value };
}
