"use server";

import { addNewBookUseCase } from "@/composition";
import { CreateBookCommand } from "@/core/use-cases/AddNewBook";
import { revalidatePath } from "next/cache";

export const mutation = async (book: CreateBookCommand) => {
  const result = await addNewBookUseCase.execute(book);
  if (result.isErr())
    return {
      success: false as const,
      error: result.error,
    };

  revalidatePath("/books");
  revalidatePath("/");

  return {
    success: true as const,
    data: result.value,
  };
};
