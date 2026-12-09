import { type ImageCredit, USER_ROLES, type User, type UserRole } from "./user";

/**
 * What a person can *do* on the platform. Profile sections depend on
 * capabilities, never on concrete roles, so a new role only has to declare
 * which capabilities it grants (see ROLE_CAPABILITIES).
 */
export const PERSON_CAPABILITIES = [
  "WRITES_BOOKS",
  "GIVES_RECOMMENDATIONS",
] as const;
export type PersonCapability = (typeof PERSON_CAPABILITIES)[number];

/**
 * Role -> capabilities. A role with no capabilities has no public profile.
 * To introduce e.g. editors who can recommend books:
 *   EDITOR: ["GIVES_RECOMMENDATIONS"]
 */
export const ROLE_CAPABILITIES: Record<
  UserRole[number],
  readonly PersonCapability[]
> = {
  ADMIN: [],
  EDITOR: [],
  USER: [],
  AUTHOR: ["WRITES_BOOKS", "GIVES_RECOMMENDATIONS"],
  INFLUENCER: ["GIVES_RECOMMENDATIONS"],
};

/** Public-facing view of a user, independent of their role(s). */
export type Person = Pick<User, "id" | "name" | "image" | "role"> & {
  bio: string | null;
  industry: string | null;
  imageCredit: ImageCredit | null;
  capabilities: ReadonlySet<PersonCapability>;
};

/** Roles that have a public profile, in USER_ROLES order. */
export const PUBLIC_ROLES: readonly UserRole[number][] = USER_ROLES.filter(
  (role) => ROLE_CAPABILITIES[role].length > 0,
);

export function getCapabilities(
  roles: readonly UserRole[number][],
): ReadonlySet<PersonCapability> {
  return new Set(roles.flatMap((role) => ROLE_CAPABILITIES[role] ?? []));
}

/** Roles that contribute at least one capability, i.e. worth showing publicly. */
export function getPublicRoles(
  roles: readonly UserRole[number][],
): UserRole[number][] {
  return roles.filter((role) => (ROLE_CAPABILITIES[role] ?? []).length > 0);
}

export function hasPublicProfile(person: Pick<Person, "capabilities">) {
  return person.capabilities.size > 0;
}

export function toPerson(
  user: Pick<User, "id" | "name" | "image" | "role"> & {
    bio?: string | null;
    industry?: string | null;
    imageCredit?: ImageCredit | null;
  },
): Person {
  return {
    id: user.id,
    name: user.name,
    image: user.image,
    role: user.role,
    bio: user.bio ?? null,
    industry: user.industry ?? null,
    imageCredit: user.imageCredit ?? null,
    capabilities: getCapabilities(user.role),
  };
}
