import type { Route } from "next";

/**
 * A person's profile, optionally deep-linked to a section path
 * (e.g. ["recommendations", "given"]). Without a path the profile
 * redirects to the person's first visible section.
 */
export function personHref(
  personId: string,
  sectionPath: readonly string[] = [],
) {
  return [`/people/${personId}`, ...sectionPath].join("/") as Route;
}
