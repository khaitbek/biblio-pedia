"use client";

import { usePathname } from "next/navigation";
import { createContext, type ReactNode, use, useState } from "react";
import {
  resolveSectionTrail,
  type SectionNode,
  type SectionTrail,
} from "../model/section";

interface PersonSectionsValue {
  personId: string;
  /** Tabs for the URL being shown, or the one being navigated to. */
  trail: SectionTrail;
  /** True between a tab click and the new page's URL being committed. */
  isNavigating: boolean;
  navigate: (path: string[]) => void;
}

const PersonSectionsContext = createContext<PersonSectionsValue | null>(null);

export function PersonSectionsProvider({
  personId,
  tree,
  children,
}: {
  personId: string;
  tree: SectionNode[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  // The pending path only counts while we're still on the URL it was set from,
  // so it resets itself once the navigation lands (or the user goes elsewhere).
  const [pending, setPending] = useState<{ from: string; path: string[] }>();
  const isNavigating = pending?.from === pathname;

  const segments = isNavigating
    ? pending.path
    : pathname
        .slice(`/people/${personId}`.length)
        .split("/")
        .filter(Boolean)
        .map(decodeURIComponent);

  return (
    <PersonSectionsContext
      value={{
        personId,
        trail: resolveSectionTrail(tree, segments),
        isNavigating,
        navigate: (path) => setPending({ from: pathname, path }),
      }}
    >
      {children}
    </PersonSectionsContext>
  );
}

export function usePersonSections() {
  const value = use(PersonSectionsContext);
  if (!value)
    throw new Error("usePersonSections must be used in PersonSectionsProvider");
  return value;
}
