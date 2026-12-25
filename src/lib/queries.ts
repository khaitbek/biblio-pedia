import { cache } from "react";
import {
  bookRepository,
  categoryRepository,
  getBookRecommendationsUseCase,
  getPersonProfileUseCase,
  getSharedProfileUseCase,
  userRepository,
} from "@/composition";

/*
 * Request-scoped lookups shared by pages, layouts, metadata and breadcrumbs,
 * so rendering the same entity in several places costs one query.
 */
export const getBookById = cache((id: string) => bookRepository.findById(id));
export const getPersonById = cache((id: string) =>
  getPersonProfileUseCase.execute(id),
);
export const getSharedProfile = cache((username: string) =>
  getSharedProfileUseCase.execute(username),
);
export const getUserById = cache((id: string) => userRepository.findById(id));
export const getCategoryById = cache((id: string) =>
  categoryRepository.findById(id),
);
export const getBookRecommendations = cache((bookId: string) =>
  getBookRecommendationsUseCase.execute(bookId),
);
