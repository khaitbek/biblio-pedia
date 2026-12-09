import Image from "next/image";
import Link, { type LinkProps } from "next/link";
import { match, P } from "ts-pattern";
import { PersonInitials } from "@/components/widgets/person-avatar";
import { cn } from "@/lib/utils";

interface Props<RouteInferType> {
  imageUrl: string | null;
  href: LinkProps<RouteInferType>["href"];
  as: LinkProps<RouteInferType>["as"];
  classNames?: {
    root?: string;
    title?: string;
  };
  title: string;
  description?: string;
  /**
   * Show the title's initials when there's no image. Use it for people;
   * leave it off where no avatar is wanted (e.g. book links).
   */
  avatarFallback?: boolean;
}

export function Root<RouteType>({
  href,
  as,
  imageUrl,
  title,
  description,
  classNames,
  avatarFallback = false,
}: Props<RouteType>) {
  return (
    <Link
      href={href}
      as={as}
      className={cn("flex flex-row gap-3 items-center", classNames?.root)}
    >
      {match(imageUrl)
        .with(P.string.startsWith("https://"), (source) => (
          <Image
            alt={description || title}
            src={source}
            width={30}
            height={30}
            className="aspect-square shrink-0 rounded-full"
          />
        ))
        .otherwise(() =>
          avatarFallback ? (
            <PersonInitials
              name={title}
              className="size-7.5 shrink-0 rounded-full"
            />
          ) : null,
        )}
      <span
        className={cn(
          "underline text-blue-500 hover:underline text-ellipsis overflow-hidden",
          classNames?.title,
        )}
      >
        {title}
      </span>
    </Link>
  );
}
