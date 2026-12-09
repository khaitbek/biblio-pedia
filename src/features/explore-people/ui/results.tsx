import { AuthorsGrid } from "@/components/widgets/author/ui/grid";
import { searchPeopleUseCase } from "@/composition";
import {
  type loadPeopleSearchParams,
  PEOPLE_PAGE_SIZE,
} from "../model/search-params";
import { PeoplePagination } from "./pagination";
import { PersonCard } from "./person-card";

type Params = Awaited<ReturnType<typeof loadPeopleSearchParams>>;

export async function PeopleResults({ params }: { params: Params }) {
  const result = await searchPeopleUseCase.execute({
    search: params.q,
    roles: params.roles,
    page: params.page,
    pageSize: PEOPLE_PAGE_SIZE,
  });

  if (result.isErr())
    return <p className="text-muted-foreground">Failed to load people.</p>;

  const { people, page, hasNextPage } = result.value;

  if (people.length === 0)
    return (
      <p className="py-12 text-center text-muted-foreground">
        {params.q ? `No one matches “${params.q}”.` : "No people to show yet."}
      </p>
    );

  return (
    <div className="flex flex-col gap-12">
      <AuthorsGrid>
        {people.map((person) => (
          <PersonCard key={person.id} person={person} />
        ))}
      </AuthorsGrid>
      <PeoplePagination page={page} hasNextPage={hasNextPage} />
    </div>
  );
}
