import { ResultAsync } from "neverthrow";
import type { BookRepository } from "../application/ports/book";
import type { User } from "../domain/entities/user";

export class GetBooksByAuthorUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(authorId: User["id"]) {
    return await ResultAsync.fromPromise(
      this.bookRepository.findByAuthorId(authorId),
      (error) =>
        error instanceof Error
          ? error.message
          : `Failed to get books: ${error}`,
    );
  }
}
