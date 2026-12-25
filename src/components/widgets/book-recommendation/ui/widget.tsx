import { ArrowUpRight, Quote } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ExpandableText } from "@/components/ui/expandable-text";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import type { Book } from "@/core/domain/entities/book";
import type { Recommendation } from "@/core/domain/entities/recommendation";
import type { User } from "@/core/domain/entities/user";
import { LibraryButton } from "@/features/save-to-library";
import { personHref } from "@/lib/routes";
import { sourceLabel } from "../lib/source";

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

/**
 * Masonry layout for recommendation cards: quotes vary from a few words to
 * a few paragraphs, so a row-aligned grid would leave large gaps.
 */
export function BookRecommendationGrid({ children }: { children: ReactNode }) {
  return (
    <div className="columns-1 gap-6 lg:columns-2 *:mb-6 *:break-inside-avoid">
      {children}
    </div>
  );
}

export function BookRecommendation({
  recommendation,
  book,
  recommender,
  showBook = true,
  showRecommender = false,
}: Props) {
  const bookHref = `/books/${book.id}` as Route;
  const source = sourceLabel(recommendation.sourceUrl);

  return (
    <figure className="flex flex-col gap-5 rounded-2xl border bg-card p-6 transition-colors hover:border-foreground/20">
      {showBook && (
        <div className="flex items-center gap-4">
          <Link
            href={bookHref}
            className="group flex min-w-0 items-center gap-4"
          >
            <div className="relative aspect-2/3 w-12 shrink-0 overflow-hidden rounded-sm bg-muted shadow-md ring-1 ring-foreground/10">
              {book.coverImage && (
                <Image
                  src={book.coverImage}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              )}
            </div>
            <span className="min-w-0 break-words font-semibold leading-snug underline-offset-4 group-hover:underline">
              {book.title}
            </span>
          </Link>
          <LibraryButton
            list="READING_LIST"
            targetId={book.id}
            name={book.title}
            iconOnly
            className="ml-auto shrink-0 rounded-full"
          />
        </div>
      )}

      <blockquote className="relative pl-8">
        <Quote
          aria-hidden
          className="absolute top-0.5 left-0 size-5 fill-current text-muted-foreground/40"
        />
        <ExpandableText
          lines={6}
          className="whitespace-pre-line leading-relaxed text-foreground/90"
        >
          {recommendation.quote}
        </ExpandableText>
      </blockquote>

      <figcaption className="flex items-center justify-between gap-4 border-t pt-4">
        {showRecommender && recommender ? (
          <Link
            href={personHref(recommender.id)}
            className="group flex min-w-0 shrink-0 basis-auto items-center gap-3 max-w-[55%]"
          >
            <PersonAvatar
              name={recommender.name}
              image={recommender.image}
              size={36}
            />
            <span className="truncate font-medium underline-offset-4 group-hover:underline">
              {recommender.name}
            </span>
          </Link>
        ) : null}
        <a
          href={recommendation.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Source: ${source} (opens in a new tab)`}
          // Shrinks before the recommender's name does.
          className="ml-auto inline-flex min-w-0 max-w-[45%] items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span className="truncate">{source}</span>
          <ArrowUpRight className="size-3.5 shrink-0" />
        </a>
      </figcaption>
    </figure>
  );
}
