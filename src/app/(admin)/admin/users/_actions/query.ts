"use server";

import { requireStaff } from "@/lib/require-staff";
import { userRepository } from "@/composition";
import type { User } from "@/core/domain/entities/user";

export async function getAllUsers(query: {
  limit: number;
  offset: number;
  search?: string;
  role?: User["role"];
}) {
  const staff = await requireStaff();
  if (!staff.ok) throw new Error(staff.error);
  const result = await userRepository.findByRole({
    role: query.role ?? [],
    limit: query.limit,
    offset: query.offset,
    search: query.search,
  });
  if (result.isErr()) {
    return {
      success: false,
      error: result.error,
    };
  }
  return { success: true, data: result.value };
}
