import type { Book } from "./book";

export const USER_ROLES = [
  "ADMIN",
  "EDITOR",
  "AUTHOR",
  "USER",
  "INFLUENCER",
] as const;
export type UserRole = (typeof USER_ROLES)[number][];

/** Who to credit for a third-party photo (e.g. CC BY / CC BY-SA licences). */
export type ImageCredit = {
  creator: string;
  license: string;
  licenseUrl?: string;
  /** Where the photo comes from, e.g. its Wikimedia Commons page. */
  sourceUrl: string;
};

export type User = {
  id: string;
  name: string;
  image: string | null;
  /** Set when `image` is a third-party photo that must be credited. */
  imageCredit?: ImageCredit | null;
  createdAt: Date;
  updatedAt: Date;
} & (AdminUser | EditorUser | AuthorUser | InfluencerUser | BaseUser);

export type BaseUser = {
  role: ["USER"];
};

export type AdminUser = {
  role: ["ADMIN", "EDITOR"];
};

export type EditorUser = {
  role: ["EDITOR"];
};

export type AuthorUser = {
  role: ["AUTHOR"];
  authoredBooks: Book[];
  industry: string;
  image: string;
  bio: string;
};

export type InfluencerUser = {
  role: ["INFLUENCER"];
  recommendedBooks: Book[];
  industry: string;
  image: string;
  bio: string;
};

/** Readable plural label for each role, e.g. for filters ("Authors"). */
export const ROLE_PLURAL_LABELS: Record<UserRole[number], string> = {
  ADMIN: "Admins",
  EDITOR: "Editors",
  AUTHOR: "Authors",
  USER: "Users",
  INFLUENCER: "Influencers",
};

/** Readable label for each role */
export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  EDITOR: "Editor",
  AUTHOR: "Author",
  USER: "User",
  INFLUENCER: "Influencer",
};

export function isAdminUser(
  user: User | AuthorUser | AdminUser | InfluencerUser | EditorUser | BaseUser,
): user is AdminUser {
  if ((user as AdminUser).role.includes("ADMIN")) return true;
  return false;
}

/** Admins and editors: the people who manage the catalogue. */
export function isStaff(user: Pick<User, "role">) {
  const roles = user.role as readonly UserRole[number][];
  return roles.includes("ADMIN") || roles.includes("EDITOR");
}
