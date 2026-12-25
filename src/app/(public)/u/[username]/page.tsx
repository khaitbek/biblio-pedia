import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AuthorsGrid } from "@/components/widgets/author/ui/grid";
import { BooksGrid } from "@/components/widgets/books/ui/grid";
import {
  LIBRARY_LIST_LABELS,
  READING_STATUS_LABELS,
} from "@/core/domain/entities/library";
import { BookCard } from "@/features/explore-books";
import { PersonCard } from "@/features/explore-people";
import {
  BooksShelf,
  ListSection,
  ProfileHeader,
} from "@/features/user-profile";
import { getSharedProfile } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const shared = (await getSharedProfile(username)).unwrapOr(null);
  const robots = { index: false };
  if (!shared) return { robots };

  const { name, image } = shared.view.user;
  const title = `${name}'s books`;
  const description = `See what ${name} is reading and their favourite books on ${SITE_NAME}.`;
  const images = image ? [{ url: image, alt: name }] : undefined;
  return {
    title,
    description,
    robots,
    openGraph: { title, description, images },
    twitter: { card: "summary", title, description, images },
  };
}

export default async function SharedProfilePage({ params }: Props) {
  const { username } = await params;
  const result = await getSharedProfile(username);
  if (result.isErr()) throw new Error(result.error);
  if (!result.value) notFound();

  const { view, library, isOwner } = result.value;
  const {
    readingList,
    favouriteBooks,
    favouriteAuthors,
    favouriteInfluencers,
  } = library;
  const isEmpty = Object.values(library).every((list) => list.length === 0);

  return (
    <section className="py-12">
      <div className="container mx-auto flex flex-col gap-14">
        {isOwner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 px-5 py-3 text-sm">
            <span>
              {view.profile?.isPublic
                ? "This is how others see your profile."
                : "Your profile is private. Only you can see this page."}
            </span>
            <Button asChild size="sm" variant="outline">
              <Link href="/profile">Back to your profile</Link>
            </Button>
          </div>
        )}

        <ProfileHeader view={view} />

        {isEmpty && (
          <p className="text-muted-foreground">
            {view.user.name} hasn't added any books yet.
          </p>
        )}

        <ListSection
          title={LIBRARY_LIST_LABELS.FAVOURITE_BOOKS}
          count={favouriteBooks.length}
        >
          <BooksShelf books={favouriteBooks} />
        </ListSection>

        <ListSection
          title={LIBRARY_LIST_LABELS.READING_LIST}
          count={readingList.length}
        >
          <BooksGrid>
            {readingList.map(({ book, status }) => (
              <div
                key={book.id}
                className="flex min-w-0 flex-col justify-between gap-3"
              >
                <BookCard book={book} />
                <Badge variant="outline">{READING_STATUS_LABELS[status]}</Badge>
              </div>
            ))}
          </BooksGrid>
        </ListSection>

        <ListSection
          title={LIBRARY_LIST_LABELS.FAVOURITE_AUTHORS}
          count={favouriteAuthors.length}
        >
          <AuthorsGrid>
            {favouriteAuthors.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </AuthorsGrid>
        </ListSection>

        <ListSection
          title={LIBRARY_LIST_LABELS.FAVOURITE_INFLUENCERS}
          count={favouriteInfluencers.length}
        >
          <AuthorsGrid>
            {favouriteInfluencers.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </AuthorsGrid>
        </ListSection>
      </div>
    </section>
  );
}
