"use client";

import type { ReactNode } from "react";
import { usePersonSections } from "./sections-context";

/**
 * Wraps the routed section page. As soon as a tab is clicked it swaps the
 * old content for the target section's skeleton, until the new page arrives.
 */
export function SectionContent({ children }: { children: ReactNode }) {
  const { isNavigating, trail } = usePersonSections();
  return (
    <div className="pt-2">
      {isNavigating ? (trail.leaf?.fallback ?? null) : children}
    </div>
  );
}
