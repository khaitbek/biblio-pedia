import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyLibraryUseCase } from "@/composition";
import { getSuggestions, OnboardingWizard } from "@/features/onboarding";
import { getCurrentUser } from "@/lib/current-user";
import { safeRedirectPath } from "@/lib/safe-redirect";

export const metadata: Metadata = {
  title: "Welcome",
  robots: { index: false },
};

/** Where new users land after registering: pick favourite books and people. */
export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { next } = await searchParams;
  const [ids, books, authors, influencers] = await Promise.all([
    getMyLibraryUseCase.ids(),
    getSuggestions("READING_LIST"),
    getSuggestions("FAVOURITE_AUTHORS"),
    getSuggestions("FAVOURITE_INFLUENCERS"),
  ]);

  return (
    <OnboardingWizard
      name={user.name}
      next={safeRedirectPath(next)}
      initialIds={ids.unwrapOr({
        READING_LIST: [],
        FAVOURITE_BOOKS: [],
        FAVOURITE_AUTHORS: [],
        FAVOURITE_INFLUENCERS: [],
      })}
      initialSuggestions={{
        READING_LIST: books,
        FAVOURITE_AUTHORS: authors,
        FAVOURITE_INFLUENCERS: influencers,
      }}
    />
  );
}
