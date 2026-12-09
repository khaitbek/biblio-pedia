import { BooksGrid } from "@/components/widgets/books/ui/grid";
import { BookList } from "@/components/widgets/books/ui/list";
import { BookLoader } from "@/components/widgets/books/ui/loader";
import { getBooksByAuthorUseCase } from "@/composition";
import type { Person } from "@/core/domain/entities/person";
import type { ContentSection } from "../model/section";
import { SectionEmpty } from "../ui/empty";

async function PersonBooks({ person }: { person: Person }) {
  const result = await getBooksByAuthorUseCase.execute(person.id);
  if (result.isErr()) return <SectionEmpty>Failed to load books.</SectionEmpty>;
  if (result.value.length === 0)
    return <SectionEmpty>No books yet.</SectionEmpty>;

  return (
    <BooksGrid>
      <BookList books={result.value} />
    </BooksGrid>
  );
}

export const booksSection: ContentSection = {
  id: "books",
  label: "Books",
  requires: "WRITES_BOOKS",
  fallback: <BookLoader count={6} />,
  render: (person) => <PersonBooks person={person} />,
};
