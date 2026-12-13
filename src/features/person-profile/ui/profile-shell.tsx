import type { ReactNode } from "react";
import type { Person } from "@/core/domain/entities/person";
import { buildSectionTree, type ProfileSection } from "../model/section";
import { PROFILE_SECTIONS } from "../sections";
import { PersonHeader } from "./header";
import { SectionContent } from "./section-content";
import { SectionNav } from "./section-nav";
import { PersonSectionsProvider } from "./sections-context";

/**
 * Persistent part of a profile (header + tabs), rendered by the route layout
 * so it stays mounted while switching sections. `children` is the section page.
 */
export function ProfileShell({
  person,
  sections = PROFILE_SECTIONS,
  actions,
  children,
}: {
  person: Person;
  sections?: readonly ProfileSection[];
  /** CTAs in the header, e.g. "Mark as favourite". */
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PersonSectionsProvider
      personId={person.id}
      tree={buildSectionTree(sections, person)}
    >
      <div className="flex flex-col gap-12">
        <PersonHeader person={person} actions={actions} />
        <div className="flex flex-col gap-6">
          <SectionNav />
          <SectionContent>{children}</SectionContent>
        </div>
      </div>
    </PersonSectionsProvider>
  );
}
