import Link from "next/link";
import {
  AuthorContent,
  AuthorImage,
  AuthorRoot,
  AuthorTitle,
} from "@/components/widgets/author/ui/widget";
import { RoleBadge } from "@/components/widgets/user";
import { getPublicRoles, type Person } from "@/core/domain/entities/person";
import { personHref } from "@/lib/routes";

export function PersonCard({ person }: { person: Person }) {
  const tags = person.industry
    ?.split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  return (
    <AuthorRoot>
      <Link href={personHref(person.id)} aria-label={person.name}>
        <AuthorImage
          className="aspect-square object-cover"
          src={person.image ?? ""}
          alt={person.name}
        />
      </Link>
      <AuthorContent className="gap-2">
        <Link href={personHref(person.id)}>
          <AuthorTitle className="text-[#2b659b] font-medium text-[22px]">
            {person.name}
          </AuthorTitle>
        </Link>
        <div className="flex flex-wrap gap-2">
          {getPublicRoles(person.role).map((role) => (
            <RoleBadge key={role} role={role} />
          ))}
        </div>
      </AuthorContent>
    </AuthorRoot>
  );
}
