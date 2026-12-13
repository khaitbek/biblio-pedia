import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { User } from "@/core/domain/entities/user";
import { PersonProfileShell } from "@/features/person-profile";
import { LibraryButton } from "@/features/save-to-library";
import { getPersonById as getPerson } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";

type Props = {
  params: Promise<{ personId: User["id"] }>;
  children: React.ReactNode;
};

export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { personId } = await params;
  const result = await getPerson(personId);
  if (result.isErr()) return {};

  const person = result.value;
  const description =
    person.bio ||
    `Explore ${person.name}'s books and book recommendations on ${SITE_NAME}.`;
  const images = person.image
    ? [{ url: person.image, alt: person.name }]
    : undefined;

  return {
    title: person.name,
    description,
    openGraph: { title: person.name, description, images },
    twitter: {
      card: "summary_large_image",
      title: person.name,
      description,
      images: person.image ? [person.image] : undefined,
    },
  };
}

export default async function Layout({ params, children }: Props) {
  const { personId } = await params;
  const result = await getPerson(personId);
  if (result.isErr()) notFound();
  const person = result.value;
  const roles = person.role as string[];

  return (
    <section className="py-12">
      <div className="container mx-auto">
        <PersonProfileShell
          person={person}
          actions={
            <>
              {roles.includes("AUTHOR") && (
                <LibraryButton
                  list="FAVOURITE_AUTHORS"
                  targetId={person.id}
                  name={person.name}
                />
              )}
              {roles.includes("INFLUENCER") && (
                <LibraryButton
                  list="FAVOURITE_INFLUENCERS"
                  targetId={person.id}
                  name={person.name}
                />
              )}
            </>
          }
        >
          {children}
        </PersonProfileShell>
      </div>
    </section>
  );
}
