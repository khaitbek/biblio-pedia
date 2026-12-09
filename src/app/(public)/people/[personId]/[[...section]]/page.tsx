import { notFound } from "next/navigation";
import type { User } from "@/core/domain/entities/user";
import { PersonSectionPage } from "@/features/person-profile";
import { getPersonById as getPerson } from "@/lib/queries";

type Props = {
  params: Promise<{ personId: User["id"]; section?: string[] }>;
};

/**
 * /people/[personId]/<section>/<sub-section>/...
 * Paths are resolved against the profile section registry, so new sections
 * need no new routes. Incomplete paths redirect to the first visible tab.
 */
export default async function Page({ params }: Props) {
  const { personId, section = [] } = await params;
  const result = await getPerson(personId);
  if (result.isErr()) notFound();

  return <PersonSectionPage person={result.value} segments={section} />;
}
