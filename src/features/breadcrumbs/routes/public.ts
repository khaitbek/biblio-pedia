import { getSectionLabels, PROFILE_SECTIONS } from "@/features/person-profile";
import { getBookById, getPersonById, getSharedProfile } from "@/lib/queries";
import type { BreadcrumbRoute } from "../model/route";

/** Breadcrumb labels for the public site, relative to "/". */
export const PUBLIC_BREADCRUMBS: readonly BreadcrumbRoute[] = [
  { pattern: ["books"], label: "Books" },
  {
    pattern: ["books", ":bookId"],
    label: async ({ params }) => (await getBookById(params.bookId))?.title,
  },
  { pattern: ["people"], label: "People" },
  {
    pattern: ["people", ":personId"],
    label: async ({ params }) => {
      const person = await getPersonById(params.personId);
      return person.isOk() ? person.value.name : null;
    },
  },
  {
    // Profile sections, e.g. /people/x/recommendations/given
    pattern: ["people", ":personId", "..."],
    label: async ({ params, rest }) => {
      const person = await getPersonById(params.personId);
      if (person.isErr()) return null;
      const labels = getSectionLabels(PROFILE_SECTIONS, person.value, rest);
      return labels.length === rest.length ? labels.at(-1) : null;
    },
  },
  { pattern: ["authors"], label: "Authors" },
  { pattern: ["influencers"], label: "Influencers" },
  {
    pattern: ["u", ":username"],
    label: async ({ params }) =>
      (await getSharedProfile(params.username))
        .map((shared) => shared?.view.user.name)
        .unwrapOr(null),
  },
  { pattern: ["profile"], label: "Profile" },
];
