import Image from "next/image";
import Link from "next/link";
import type { Book } from "@/core/domain/entities/book";
import type { Recommendation } from "@/core/domain/entities/recommendation";
import type { User } from "@/core/domain/entities/user";
import { EntityLink } from "../../entity-link";
import { personHref } from "@/lib/routes";

interface Props {
  recommendation: Recommendation;
  book: Pick<Book, "coverImage" | "title" | "id">;
  /** The person who gave the recommendation. Required when `showRecommender` is set. */
  recommender?: Pick<User, "id" | "name" | "image">;
  /** Show the book cover + title (e.g. on a person's page). */
  showBook?: boolean;
  /** Show who gave the recommendation (e.g. on a book's page). */
  showRecommender?: boolean;
}

export function BookRecommendation({
  recommendation,
  book,
  recommender,
  showBook = true,
  showRecommender = false,
}: Props) {
  return (
    <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
      {showBook && (
        <div className="w-40 md:w-48 shrink-0">
          <Link href={`/books/${book.id}`}>
            <Image
              src={book.coverImage}
              alt={book.title}
              width={192}
              height={288}
              className="w-full h-auto object-cover rounded-xl shadow-md transition-transform hover:-translate-y-1"
            />
          </Link>
        </div>
      )}

      <div className="flex-1 flex flex-col space-y-4">
        {showBook && (
          <EntityLink
            as={`/books/${book.id}`}
            href={`/books/${book.id}`}
            imageUrl={null}
            title={book.title}
          />
        )}
        {showRecommender && recommender && (
          <div className="flex gap-2 items-center text-muted-foreground">
            {showBook && <span>Recommended by</span>}
            <EntityLink
              as={personHref(recommender.id)}
              href={personHref(recommender.id)}
              imageUrl={recommender.image}
              avatarFallback
              title={recommender.name}
            />
          </div>
        )}

        <blockquote className="text-lg leading-relaxed flex gap-3 italic">
          <span className="text-3xl mt-1 text-neutral-400">“</span>
          <span>{recommendation.quote}</span>
        </blockquote>

        <Link
          target="_blank"
          rel="noopener noreferrer"
          // @ts-expect-error recommendation.sourceUrl is an external URL
          href={recommendation.sourceUrl}
          className="text-sm transition-colors inline-block px-2 py-1 rounded-sm max-w-max bg-foreground text-background"
        >
          See the source
        </Link>
      </div>
    </div>
  );
}
