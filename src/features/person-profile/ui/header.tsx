import {
  AuthorBio,
  AuthorImage,
  AuthorTitle,
} from "@/components/widgets/author/ui/widget";
import { RoleBadge } from "@/components/widgets/user";
import { getPublicRoles, type Person } from "@/core/domain/entities/person";
import type { ReactNode } from "react";
import { PhotoCredit } from "./photo-credit";

export function PersonHeader({
  person,
  actions,
}: {
  person: Person;
  actions?: ReactNode;
}) {
  return (
    <div className="flex gap-12 flex-col lg:flex-row">
      <div className="flex flex-col gap-4 shrink-0 max-w-75 w-full">
        <AuthorImage
          alt={person.name}
          className="aspect-square max-h-75 max-w-75 object-cover"
          src={person.image ?? ""}
        />
        {person.image && person.imageCredit && (
          <PhotoCredit credit={person.imageCredit} />
        )}
        <div className="flex flex-wrap gap-2">
          {getPublicRoles(person.role).map((role) => (
            <RoleBadge key={role} role={role} />
          ))}
        </div>
      </div>
      <div>
        <AuthorTitle className="text-3xl line-clamp-none">
          {person.name}
        </AuthorTitle>
        {actions && <div className="mt-4 flex flex-wrap gap-3">{actions}</div>}
        {person.bio && <AuthorBio className="mt-4">{person.bio}</AuthorBio>}
      </div>
    </div>
  );
}
