import { BookRecommendation } from "@/components/widgets/book-recommendation";
import {
  getRecommendationsGivenByPersonUseCase,
  getRecommendationsReceivedByPersonUseCase,
} from "@/composition";
import type { Person } from "@/core/domain/entities/person";
import type { ContentSection, GroupSection } from "../model/section";
import { SectionEmpty } from "../ui/empty";
import { RecommendationsLoader } from "../ui/recommendations-loader";

function RecommendationList({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-16">{children}</div>;
}

async function GivenRecommendations({ person }: { person: Person }) {
  const result = await getRecommendationsGivenByPersonUseCase.execute(
    person.id,
  );
  if (result.isErr())
    return <SectionEmpty>Failed to load recommendations.</SectionEmpty>;
  if (result.value.length === 0)
    return (
      <SectionEmpty>
        {person.name} hasn't recommended any books yet.
      </SectionEmpty>
    );

  return (
    <RecommendationList>
      {result.value.map(({ recommendation, book }) => (
        <BookRecommendation
          key={recommendation.id}
          book={book}
          recommendation={recommendation}
        />
      ))}
    </RecommendationList>
  );
}

async function ReceivedRecommendations({ person }: { person: Person }) {
  const result = await getRecommendationsReceivedByPersonUseCase.execute(
    person.id,
  );
  if (result.isErr())
    return <SectionEmpty>Failed to load recommendations.</SectionEmpty>;
  if (result.value.length === 0)
    return (
      <SectionEmpty>
        {person.name}'s books haven't been recommended yet.
      </SectionEmpty>
    );

  return (
    <RecommendationList>
      {result.value.map(({ recommendation, book, recommender }) => (
        <BookRecommendation
          key={recommendation.id}
          book={book}
          recommender={recommender}
          recommendation={recommendation}
          showRecommender
        />
      ))}
    </RecommendationList>
  );
}

export const givenRecommendationsSection: ContentSection = {
  id: "given",
  label: "Given",
  requires: "GIVES_RECOMMENDATIONS",
  fallback: <RecommendationsLoader />,
  render: (person) => <GivenRecommendations person={person} />,
};

export const receivedRecommendationsSection: ContentSection = {
  id: "received",
  label: "Received",
  requires: "WRITES_BOOKS",
  fallback: <RecommendationsLoader />,
  render: (person) => <ReceivedRecommendations person={person} />,
};

export const recommendationsSection: GroupSection = {
  id: "recommendations",
  label: "Recommendations",
  sections: [givenRecommendationsSection, receivedRecommendationsSection],
};
