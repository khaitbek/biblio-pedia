import {
  FAVOURITE_LIST_KIND,
  type FavouriteKind,
} from "@/core/domain/entities/library";
import type { User } from "@/core/domain/entities/user";
import { LibraryButton } from "./library-button";

const FAVOURITE_LISTS = ["FAVOURITE_AUTHORS", "FAVOURITE_INFLUENCERS"] as const;

export function FavouritePersonButtons({
  person,
  kinds,
}: {
  person: Pick<User, "id" | "name">;
  kinds: readonly FavouriteKind[];
}) {
  return (
    <div className="absolute top-2 right-2 z-10 flex flex-col gap-2">
      {FAVOURITE_LISTS.filter((list) =>
        kinds.includes(FAVOURITE_LIST_KIND[list]),
      ).map((list) => (
        <LibraryButton
          key={list}
          list={list}
          targetId={person.id}
          name={person.name}
          iconOnly
          className="rounded-full shadow-md"
        />
      ))}
    </div>
  );
}
