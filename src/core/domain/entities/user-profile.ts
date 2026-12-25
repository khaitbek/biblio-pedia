import { z } from "zod";
import type { ReviewSummary } from "./review";
import type { User } from "./user";

export const GENDERS = ["MALE", "FEMALE", "NON_BINARY"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "Male",
  FEMALE: "Female",
  NON_BINARY: "Non-binary",
};

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const PROFILE_BIO_MAX = 500;

const SUGGESTED_USERNAME_MAX = 23;
const FALLBACK_USERNAME = "reader";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((value) => value || null);

export const userProfileInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(USERNAME_MIN, `Use at least ${USERNAME_MIN} characters`)
    .max(USERNAME_MAX, `Keep it under ${USERNAME_MAX} characters`)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use letters, numbers and single dashes",
    ),
  gender: z
    .enum(GENDERS)
    .or(z.literal(""))
    .transform((value) => value || null),
  location: optionalText(80),
  website: z
    .string()
    .trim()
    .max(200)
    .transform((value) =>
      value && !/^[a-z][a-z0-9+.-]*:/i.test(value) ? `https://${value}` : value,
    )
    .pipe(
      z
        .url({ protocol: /^https?$/, error: "Enter a valid web address" })
        .or(z.literal("")),
    )
    .transform((value) => value || null),
  interests: optionalText(200),
  bio: optionalText(PROFILE_BIO_MAX),
});

export type UserProfileFields = z.input<typeof userProfileInputSchema>;
export type UserProfileInput = z.output<typeof userProfileInputSchema>;

export type UserProfile = Pick<
  UserProfileInput,
  "username" | "gender" | "location" | "website" | "interests"
> & { isPublic: boolean };

export type UserProfileView = {
  user: Pick<User, "id" | "name" | "image" | "createdAt"> & {
    bio: string | null;
  };
  profile: UserProfile | null;
  reviews: ReviewSummary;
  lastActiveAt: Date;
};

export function suggestUsername(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SUGGESTED_USERNAME_MAX)
    .replace(/^-+|-+$/g, "");
  return slug.length >= USERNAME_MIN ? slug : FALLBACK_USERNAME;
}
