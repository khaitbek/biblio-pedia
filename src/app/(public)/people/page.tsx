import type { Metadata } from "next";
import type { SearchParams } from "nuqs/server";
import { TypographyH1 } from "@/components/ui/typography";
import {
  ExplorePeople,
  loadPeopleSearchParams,
} from "@/features/explore-people";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "People",
  description: `Search and explore authors and influencers on ${SITE_NAME}, and see which books they write and recommend.`,
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await loadPeopleSearchParams(searchParams);

  return (
    <section className="pt-8 pb-20 sm:pt-12">
      <div className="container mx-auto px-6 flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <TypographyH1>People</TypographyH1>
          <p className="text-muted-foreground">
            Search and explore the authors and influencers behind the books.
          </p>
        </header>
        <ExplorePeople params={params} />
      </div>
    </section>
  );
}
