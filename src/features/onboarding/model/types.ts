import type { LibraryList } from "@/core/domain/entities/library";

/** A book or person shown as a pickable tile during onboarding. */
export type Suggestion = {
  id: string;
  name: string;
  image: string | null;
  /** The book's author, or the person's industry. */
  subtitle: string | null;
  shape: "cover" | "portrait";
};

export type OnboardingList = Exclude<LibraryList, "FAVOURITE_BOOKS">;

export type SuggestionsByList = Record<OnboardingList, Suggestion[]>;
