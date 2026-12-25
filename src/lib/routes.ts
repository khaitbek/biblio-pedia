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

export function userProfileHref(username: string) {
  return `/u/${username}` as Route;
}

/** Post-registration onboarding, continuing to `next` when done. */
export function onboardingHref(next = "/") {
  return (
    next === "/" ? "/onboarding" : `/onboarding?${new URLSearchParams({ next })}`
  ) as Route;
}
