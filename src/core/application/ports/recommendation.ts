import type { Result } from "neverthrow";
import type { Recommendation } from "../../domain/entities/recommendation";
import type { PaginatedResponse } from "../types/paginatinated-response";
import type { Book } from "@/core/domain/entities/book";
import type { AuthorUser, User } from "@/core/domain/entities/user";

export interface GetAllRecommendationsParams {
  limit: number;
  offset: number;
  bookId?: string;
  authorId?: string;
}

export interface FindByBookIdResult {
  book: Book;
  author: User & AuthorUser;
  recommendation: Recommendation;
}

/** A recommendation this person has given to someone's book. */
export interface FindGivenByPersonIdResult {
  book: Book;
  recommendation: Recommendation;
}

/** A recommendation someone has given to one of this person's books. */
export interface FindReceivedByPersonIdResult {
  book: Book;
  recommender: Pick<User, "id" | "name" | "image">;
  recommendation: Recommendation;
}

export interface RecommendationRepository {
  findByBookId(bookId: string): Promise<Result<FindByBookIdResult[], string>>;
  findGivenByPersonId(
    personId: string,
  ): Promise<Result<FindGivenByPersonIdResult[], string>>;
  findReceivedByPersonId(
    personId: string,
  ): Promise<Result<FindReceivedByPersonIdResult[], string>>;
  create(
    recommendation: Omit<Recommendation, "createdAt" | "updatedAt" | "id">,
  ): Promise<Result<Recommendation, string>>;
  getAll(
    params: GetAllRecommendationsParams,
  ): Promise<Result<PaginatedResponse<Recommendation>, string>>;
}
