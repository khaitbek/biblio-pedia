import type { ProfileSection } from "../model/section";
import { booksSection } from "./books";
import { recommendationsSection } from "./recommendations";
import { reviewsSection } from "./reviews";

/**
 * Every tab a person profile can show, in display order. Which ones a given
 * person sees is decided by their capabilities (see ROLE_CAPABILITIES).
 */
export const PROFILE_SECTIONS: readonly ProfileSection[] = [
  booksSection,
  recommendationsSection,
  reviewsSection,
];
