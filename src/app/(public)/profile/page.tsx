import { LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthorsGrid } from "@/components/widgets/author/ui/grid";
import { BooksGrid } from "@/components/widgets/books/ui/grid";
import { getMyLibraryUseCase, getMyProfileUseCase } from "@/composition";
import type { PeopleList } from "@/core/domain/entities/library";
import { LIBRARY_LIST_LABELS } from "@/core/domain/entities/library";
import type { Person } from "@/core/domain/entities/person";
import { isStaff } from "@/core/domain/entities/user";
import { suggestUsername } from "@/core/domain/entities/user-profile";
import { BookCard } from "@/features/explore-books";
import { PersonCard } from "@/features/explore-people";
import {
  LibraryButton,
  ReadingStatusSelect,
  RemoveFromLibraryButton,
} from "@/features/save-to-library";
import { SignOutButton } from "@/features/sign-out";
import {
  BooksShelf,
  EditProfileButton,
  ListSection,
  ProfileHeader,
  ShareProfileButton,
} from "@/features/user-profile";
import { getCurrentUser } from "@/lib/current-user";
import { onboardingHref } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Your profile",
  robots: { index: false },
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  const [library, myProfile] = await Promise.all([
    getMyLibraryUseCase.execute(),
    getMyProfileUseCase.execute(),
  ]);
  if (library.isErr() || myProfile.isErr())
    return (
      <p className="container mx-auto py-12 text-muted-foreground">
        Failed to load your profile.
      </p>
    );
  const {
    readingList,
    favouriteBooks,
    favouriteAuthors,
    favouriteInfluencers,
  } = library.value;
  const { user: owner, profile } = myProfile.value;

  return (
    <section className="py-12">
      <div className="container mx-auto flex flex-col gap-14">
        <ProfileHeader
          view={myProfile.value}
          actions={
            <>
              <ShareProfileButton
                username={profile?.username ?? null}
                isPublic={profile?.isPublic ?? false}
              />
              <EditProfileButton
                initial={{
                  name: owner.name,
                  username: profile?.username ?? suggestUsername(owner.name),
                  gender: profile?.gender ?? "",
                  location: profile?.location ?? "",
                  website: profile?.website ?? "",
                  interests: profile?.interests ?? "",
                  bio: owner.bio ?? "",
                }}
              />
              {isStaff(user) && (
                <Button asChild variant="outline">
                  <Link href="/admin">
                    <LayoutDashboard />
                    Admin dashboard
                  </Link>
                </Button>
              )}
              <SignOutButton />
            </>
          }
        />

        <ListSection
          title={LIBRARY_LIST_LABELS.FAVOURITE_BOOKS}
          count={favouriteBooks.length}
          empty={
            <EmptyList
              href="/books"
              cta="Browse books"
              hint="Tap the heart on a book's page or in your reading list to add it here."
            />
          }
        >
          <BooksShelf
            books={favouriteBooks}
            renderAction={(book) => (
              <RemoveFromLibraryButton
                list="FAVOURITE_BOOKS"
                targetId={book.id}
                name={book.title}
              />
            )}
          />
        </ListSection>

        <ListSection
          title={LIBRARY_LIST_LABELS.READING_LIST}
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
                    <>
                      <LibraryButton
                        list="FAVOURITE_BOOKS"
                        targetId={book.id}
                        name={book.title}
                        iconOnly
                        className="absolute top-2 left-2 z-10 rounded-full shadow-md"
                      />
                      <RemoveFromLibraryButton
                        list="READING_LIST"
                        targetId={book.id}
                        name={book.title}
                      />
                    </>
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

function PeopleSection({
  list,
  people,
}: {
  list: PeopleList;
  people: Person[];
}) {
  const role = list === "FAVOURITE_AUTHORS" ? "AUTHOR" : "INFLUENCER";
  return (
    <ListSection
      title={LIBRARY_LIST_LABELS[list]}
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

function EmptyList({
  href,
  cta,
  hint = "Nothing here yet.",
}: {
  href: string;
  cta: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-12 text-center">
      <p className="px-6 text-muted-foreground">{hint}</p>
      <Button asChild variant="outline">
        <Link href={href as never}>{cta}</Link>
      </Button>
    </div>
  );
}
