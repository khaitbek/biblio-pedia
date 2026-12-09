import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import type { Person } from "@/core/domain/entities/person";
import { personHref } from "@/lib/routes";
import { type ProfileSection, resolveSectionPath } from "../model/section";
import { PROFILE_SECTIONS } from "../sections";

interface Props {
  person: Person;
  /** URL segments after /people/[personId], e.g. ["recommendations", "given"]. */
  segments: readonly string[];
  sections?: readonly ProfileSection[];
}

/** The content of one profile section. Tabs live in the layout (ProfileShell). */
export function SectionPage({
  person,
  segments,
  sections = PROFILE_SECTIONS,
}: Props) {
  const resolved = resolveSectionPath(sections, person, segments);
  if (resolved.kind === "not-found") notFound();
  if (resolved.kind === "redirect")
    redirect(personHref(person.id, resolved.path));

  const { section } = resolved;
  return (
    <Suspense key={section.id} fallback={section.fallback}>
      {section.render(person)}
    </Suspense>
  );
}
