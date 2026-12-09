import type { Metadata } from "next";
import type { SearchParams } from "nuqs/server";
import { TypographyH1 } from "@/components/ui/typography";
import { ExploreBooks, loadBooksSearchParams } from "@/features/explore-books";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Books",
  description: `Explore the books recommended by influential people on ${SITE_NAME}. Search by title or author, filter by category and sort by popularity.`,
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await loadBooksSearchParams(searchParams);

  return (
    <section className="pt-8 pb-20 sm:pt-12">
      <div className="container mx-auto px-6 flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <TypographyH1>Books</TypographyH1>
          <p className="text-muted-foreground">
            Explore the books influential people recommend, and see who
            recommends them.
          </p>
        </header>
        <ExploreBooks params={params} />
      </div>
    </section>
  );
}
