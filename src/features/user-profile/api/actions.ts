"use server";

import { revalidatePath } from "next/cache";
import {
  setProfileVisibilityUseCase,
  updateMyProfileUseCase,
} from "@/composition";
import {
  type UserProfileFields,
  userProfileInputSchema,
} from "@/core/domain/entities/user-profile";
import { imageError } from "../model/image";

type Failure = { success: false; error: string };

export async function saveProfile(
  fields: UserProfileFields,
  image?: File,
): Promise<{ success: true } | Failure> {
  const parsed = userProfileInputSchema.safeParse(fields);
  if (!parsed.success)
    return { success: false, error: parsed.error.issues[0].message };
  const invalidImage = image && imageError(image);
  if (invalidImage) return { success: false, error: invalidImage };

  const result = await updateMyProfileUseCase.execute(parsed.data, image);
  revalidatePath("/profile");
  if (result.isErr()) return { success: false, error: result.error };
  return { success: true };
}

export async function setProfileVisibility(
  isPublic: boolean,
): Promise<{ success: true; username: string } | Failure> {
  if (typeof isPublic !== "boolean")
    return { success: false, error: "Invalid visibility" };
  const result = await setProfileVisibilityUseCase.execute(isPublic);
  if (result.isErr()) return { success: false, error: result.error };
  revalidatePath("/profile");
  return { success: true, username: result.value.username };
}
