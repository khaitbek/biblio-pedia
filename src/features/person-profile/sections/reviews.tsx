import type { Person } from "@/core/domain/entities/person";
import {
  REVIEWS_SECTION_ID,
  UserReviews,
  UserReviewsLoader,
} from "@/features/user-reviews";
import type { ContentSection } from "../model/section";

export const reviewsSection: ContentSection = {
  id: REVIEWS_SECTION_ID,
  label: "User reviews",
  requires: "WRITES_BOOKS",
  fallback: <UserReviewsLoader />,
  render: (person: Person) => (
    <UserReviews
      target={{ kind: "AUTHOR", targetId: person.id }}
      name={person.name}
      showHeading={false}
    />
  ),
};
