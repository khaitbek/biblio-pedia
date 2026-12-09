import z from "zod";
import { Category } from "./category";
import type { User } from "./user";
import type { Recommendation } from "./recommendation";

export interface Book {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  description: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;

  // relations
  author: User;
  categories: Category[];
  recommendations: Recommendation[]
}

export const bookSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  coverImage: z.url(),
  description: z.string().min(20),
  authorId: z.uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/** Orderings the public book catalogue supports. The first is the default. */
export const BOOK_SORTS = ["popular", "newest", "oldest", "title"] as const;
export type BookSort = (typeof BOOK_SORTS)[number];

/** A book as listed in the catalogue: its recommendations reduced to a count. */
export type BookSummary = Omit<Book, "recommendations"> & {
  recommendationCount: number;
};
