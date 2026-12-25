import { Bookmark, BookCheck, BookOpen, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { ExpandableText } from "@/components/ui/expandable-text";
import { RichText } from "@/components/ui/rich-text";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import type { Book } from "@/core/domain/entities/book";
import type { ReaderCounts } from "@/core/domain/entities/library";
import type { User } from "@/core/domain/entities/user";
import { personHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

type Recommender = Pick<User, "id" | "name" | "image">;

/** Avatars shown in the header before summarising the rest as a count. */
const STACK_SIZE = 5;
const MOBILE_STACK_SIZE = 3;

export function Widget({
  book,
  recommenders,
  readers,
  actions,
}: {
  book: Book;
  /** CTAs under the title, e.g. "Add to Reading List". */
  actions?: ReactNode;
  /** Who recommends the book, most relevant first. Without it only the count shows. */
  recommenders?: Recommender[];
  readers?: ReaderCounts;
}) {
  const count = recommenders?.length ?? book.recommendations.length;

  return (
    <div className="relative isolate w-full overflow-hidden rounded-3xl border bg-card/40">
      {/* Ambient backdrop tinted by the cover. */}
      {book.coverImage && (
        <Image
          src={book.coverImage}
          alt=""
          aria-hidden
          fill
          sizes="50vw"
          className="-z-10 scale-125 object-cover opacity-20 blur-3xl saturate-150"
        />
      )}
      <div className="grid gap-10 p-6 sm:p-10 md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] lg:gap-16 lg:p-14">
        <div className="relative mx-auto aspect-2/3 w-48 shrink-0 overflow-hidden rounded-lg bg-muted shadow-2xl ring-1 ring-foreground/10 sm:w-56 md:w-full">
          {book.coverImage ? (
            <Image
              src={book.coverImage}
              alt={book.title}
              fill
              priority
              sizes="(min-width: 1024px) 280px, 220px"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageIcon className="size-10 opacity-30" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6 md:justify-center">
          {book.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {book.categories.map((category) => (
                <Badge key={category.id} variant="outline">
                  {category.name}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {book.title}
            </h1>
            <div className="flex items-center gap-2 text-lg text-muted-foreground">
              by
              <Link
                href={personHref(book.author.id)}
                className="group inline-flex items-center gap-2 font-medium text-foreground"
              >
                <PersonAvatar
                  name={book.author.name}
                  image={book.author.image}
                  size={28}
                />
                <span className="underline-offset-4 group-hover:underline">
                  {book.author.name}
                </span>
              </Link>
            </div>
          </div>

          <RecommendedBy count={count} recommenders={recommenders} />

          {readers && <Readers readers={readers} />}

          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}

          {book.description && (
            <ExpandableText
              lines={6}
              className="max-w-prose leading-relaxed text-foreground/80"
            >
              <RichText>{book.description}</RichText>
            </ExpandableText>
          )}
        </div>
      </div>
    </div>
  );
}

function Readers({ readers }: { readers: ReaderCounts }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
      <li className="flex items-center gap-2">
        <Bookmark className="size-4" />
        <span>
          <span className="font-medium text-foreground">{readers.TO_READ}</span>{" "}
          want to read
        </span>
      </li>
      <li className="flex items-center gap-2">
        <BookOpen className="size-4" />
        <span>
          <span className="font-medium text-foreground">{readers.READING}</span>{" "}
          reading
        </span>
      </li>
      <li className="flex items-center gap-2">
        <BookCheck className="size-4" />
        <span>
          <span className="font-medium text-foreground">
            {readers.FINISHED}
          </span>{" "}
          finished
        </span>
      </li>
    </ul>
  );
}

function RecommendedBy({
  count,
  recommenders = [],
}: {
  count: number;
  recommenders?: Recommender[];
}) {
  if (count === 0)
    return (
      <p className="text-sm text-muted-foreground">No recommendations yet.</p>
    );

  const named = recommenders.slice(0, 2);
  const others = count - named.length;

  return (
    <a
      href="#recommendations"
      className="group flex w-fit max-w-full items-center gap-3 whitespace-nowrap rounded-full border bg-background/60 py-1.5 pr-4 pl-1.5 text-sm backdrop-blur transition-colors hover:bg-background"
    >
      {recommenders.length > 0 && (
        <span className="flex -space-x-2">
          {recommenders.slice(0, STACK_SIZE).map((person, idx) => (
            <PersonAvatar
              key={person.id}
              name={person.name}
              image={person.image}
              size={28}
              // Phones: fewer avatars, so the pill fits the card.
              className={cn(
                "ring-2 ring-background",
                idx >= MOBILE_STACK_SIZE && "hidden sm:block",
              )}
            />
          ))}
        </span>
      )}
      {/* Phones: just the count, so the pill never wraps. */}
      <span className="text-muted-foreground sm:hidden">
        Recommended by{" "}
        <span className="font-medium text-foreground">
          {count} {count === 1 ? "person" : "people"}
        </span>
      </span>
      <span className="hidden text-muted-foreground sm:inline">
        {named.length > 0 ? (
          <>
            Recommended by{" "}
            {named.map((person, idx) => (
              <span key={person.id}>
                {idx > 0 && (others > 0 ? ", " : " and ")}
                <span className="font-medium text-foreground">
                  {person.name}
                </span>
              </span>
            ))}
            {others > 0 && (
              <>
                {" "}
                and{" "}
                <span className="font-medium text-foreground">
                  {others} {others === 1 ? "other" : "others"}
                </span>
              </>
            )}
          </>
        ) : (
          <>
            <span className="font-medium text-foreground">{count}</span>{" "}
            {count === 1 ? "recommendation" : "recommendations"}
          </>
        )}
      </span>
    </a>
  );
}
