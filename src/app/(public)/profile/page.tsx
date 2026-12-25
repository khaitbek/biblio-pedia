import { LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AuthorsGrid } from "@/components/widgets/author/ui/grid";
import { BooksGrid } from "@/components/widgets/books/ui/grid";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import { getMyLibraryUseCase } from "@/composition";
import type { LibraryList } from "@/core/domain/entities/library";
import { LIBRARY_LIST_LABELS } from "@/core/domain/entities/library";
import type { Person } from "@/core/domain/entities/person";
import { isStaff } from "@/core/domain/entities/user";
import { BookCard } from "@/features/explore-books";
import { PersonCard } from "@/features/explore-people";
import {
  ReadingStatusSelect,
  RemoveFromLibraryButton,
} from "@/features/save-to-library";
import { SignOutButton } from "@/features/sign-out";
import { getCurrentUser } from "@/lib/current-user";
import { onboardingHref } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Your profile",
  robots: { index: false },
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  const library = await getMyLibraryUseCase.execute();
  if (library.isErr())
    return (
      <p className="container mx-auto py-12 text-muted-foreground">
        Failed to load your lists.
      </p>
    );
  const { readingList, favouriteAuthors, favouriteInfluencers } =
    library.value;

  return (
    <section className="py-12">
      <div className="container mx-auto flex flex-col gap-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <PersonAvatar name={user.name} image={user.image} size={80} />
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
              <p className="text-sm text-muted-foreground">
                Member since{" "}
                {user.createdAt.toLocaleDateString("en", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {isStaff(user) && (
              <Button asChild variant="outline">
                <Link href="/admin">
                  <LayoutDashboard />
                  Admin dashboard
                </Link>
              </Button>
            )}
            <SignOutButton />
          </div>
        </div>

        <ListSection
          list="READING_LIST"
          count={readingList.length}
          empty={<EmptyList href="/books" cta="Browse books" />}
        >
          <BooksGrid>
            {readingList.map(({ book, status }) => (
              <div
                key={book.id}
                className="group flex min-w-0 flex-col justify-between gap-3"
              >
                <BookCard
                  book={book}
                  action={
                    <RemoveFromLibraryButton
                      list="READING_LIST"
                      targetId={book.id}
                      name={book.title}
                    />
                  }
                />
                <ReadingStatusSelect
                  bookId={book.id}
                  name={book.title}
                  status={status}
                />
              </div>
            ))}
          </BooksGrid>
        </ListSection>

        <PeopleSection list="FAVOURITE_AUTHORS" people={favouriteAuthors} />
        <PeopleSection
          list="FAVOURITE_INFLUENCERS"
          people={favouriteInfluencers}
        />

        <p className="text-sm text-muted-foreground">
          Want suggestions?{" "}
          <Link
            href={onboardingHref("/profile")}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Pick favourites from popular books and people
          </Link>
        </p>
      </div>
    </section>
  );
}

function ListSection({
  list,
  count,
  empty,
  children,
}: {
  list: LibraryList;
  count: number;
  empty: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="flex items-baseline gap-3 text-2xl font-semibold tracking-tight">
        {LIBRARY_LIST_LABELS[list]}
        <span className="text-base font-normal text-muted-foreground">
          {count}
        </span>
      </h2>
      {count === 0 ? empty : children}
    </div>
  );
}

function PeopleSection({
  list,
  people,
}: {
  list: Exclude<LibraryList, "READING_LIST">;
  people: Person[];
}) {
  const role = list === "FAVOURITE_AUTHORS" ? "AUTHOR" : "INFLUENCER";
  return (
    <ListSection
      list={list}
      count={people.length}
      empty={
        <EmptyList
          href={`/people?roles=${role}`}
          cta={`Browse ${role === "AUTHOR" ? "authors" : "influencers"}`}
        />
      }
    >
      <AuthorsGrid>
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            action={
              <RemoveFromLibraryButton
                list={list}
                targetId={person.id}
                name={person.name}
              />
            }
          />
        ))}
      </AuthorsGrid>
    </ListSection>
  );
}

function EmptyList({ href, cta }: { href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-12 text-center">
      <p className="text-muted-foreground">Nothing here yet.</p>
      <Button asChild variant="outline">
        <Link href={href as never}>{cta}</Link>
      </Button>
    </div>
  );
}
