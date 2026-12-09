import type { ReactNode } from "react";
import type { Person, PersonCapability } from "@/core/domain/entities/person";

interface SectionBase {
  /** Used as the tab value and in the URL (?tab=<id>). */
  id: string;
  label: string;
  /** Rendered while the section's content streams in. */
  fallback?: ReactNode;
}

/** A tab that renders content for people with the required capability. */
export interface ContentSection extends SectionBase {
  requires: PersonCapability;
  render: (person: Person) => ReactNode;
}

/** A tab that holds nested tabs. Visible when at least one child is. */
export interface GroupSection extends SectionBase {
  sections: readonly ProfileSection[];
}

export type ProfileSection = ContentSection | GroupSection;

export function isGroupSection(
  section: ProfileSection,
): section is GroupSection {
  return "sections" in section;
}

export function isSectionVisible(
  section: ProfileSection,
  person: Person,
): boolean {
  if (isGroupSection(section))
    return section.sections.some((child) => isSectionVisible(child, person));
  return person.capabilities.has(section.requires);
}

export function getVisibleSections(
  sections: readonly ProfileSection[],
  person: Person,
) {
  return sections.filter((section) => isSectionVisible(section, person));
}

export type ResolvedSectionPath =
  | { kind: "found"; section: ContentSection }
  /** The path stops at a group (or is empty): go to its first visible leaf. */
  | { kind: "redirect"; path: string[] }
  | { kind: "not-found" };

/**
 * Maps URL segments (e.g. ["recommendations", "given"]) onto the section
 * tree, considering only the sections this person can see.
 */
export function resolveSectionPath(
  sections: readonly ProfileSection[],
  person: Person,
  segments: readonly string[],
): ResolvedSectionPath {
  const path: string[] = [];
  let candidates = getVisibleSections(sections, person);

  while (true) {
    const segment = segments[path.length];
    const section =
      segment === undefined
        ? candidates[0]
        : candidates.find((candidate) => candidate.id === segment);
    if (!section) return { kind: "not-found" };

    path.push(section.id);

    if (!isGroupSection(section)) {
      if (segments.length > path.length) return { kind: "not-found" };
      if (segment === undefined) return { kind: "redirect", path };
      return { kind: "found", section };
    }
    candidates = getVisibleSections(section.sections, person);
  }
}

/**
 * Serializable view of the sections a person can see, handed from the server
 * to the client-side tab bars (renderers stay on the server).
 */
export interface SectionNode {
  id: string;
  label: string;
  /** Full path from the profile root, e.g. ["recommendations", "given"]. */
  path: string[];
  fallback?: ReactNode;
  children?: SectionNode[];
}

export function buildSectionTree(
  sections: readonly ProfileSection[],
  person: Person,
  parentPath: readonly string[] = [],
): SectionNode[] {
  return getVisibleSections(sections, person).map((section) => {
    const path = [...parentPath, section.id];
    return {
      id: section.id,
      label: section.label,
      path,
      fallback: section.fallback,
      children: isGroupSection(section)
        ? buildSectionTree(section.sections, person, path)
        : undefined,
    };
  });
}

/** Where a tab links to: groups go straight to their first visible leaf. */
export function leafPath(node: SectionNode): string[] {
  return node.children?.length ? leafPath(node.children[0]) : node.path;
}

export interface SectionTrail {
  levels: { nodes: SectionNode[]; activeId: string }[];
  leaf: SectionNode | undefined;
}

/** Active tab per level for the given URL segments (unknown -> first tab). */
export function resolveSectionTrail(
  tree: SectionNode[],
  segments: readonly string[],
): SectionTrail {
  const levels: SectionTrail["levels"] = [];
  let leaf: SectionNode | undefined;
  let nodes: SectionNode[] | undefined = tree;

  for (let depth = 0; nodes?.length; depth++) {
    const node: SectionNode =
      nodes.find((candidate) => candidate.id === segments[depth]) ?? nodes[0];
    levels.push({ nodes, activeId: node.id });
    leaf = node;
    nodes = node.children;
  }
  return { levels, leaf };
}

/** Labels for a URL section path, e.g. ["recommendations", "given"] -> ["Recommendations", "Given"]. Stops at the first unknown segment. */
export function getSectionLabels(
  sections: readonly ProfileSection[],
  person: Person,
  segments: readonly string[],
): string[] {
  const labels: string[] = [];
  let candidates = getVisibleSections(sections, person);
  for (const segment of segments) {
    const section = candidates.find((candidate) => candidate.id === segment);
    if (!section) break;
    labels.push(section.label);
    if (!isGroupSection(section)) break;
    candidates = getVisibleSections(section.sections, person);
  }
  return labels;
}
