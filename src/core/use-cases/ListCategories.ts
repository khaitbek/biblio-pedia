import { ResultAsync } from "neverthrow";
import type { CategoryRepository } from "../application/ports/category";

export class ListCategoriesUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  execute() {
    return ResultAsync.fromPromise(
      this.categoryRepository.listOptions(),
      (error) =>
        `Failed to list categories: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
