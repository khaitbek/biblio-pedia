"use client";

import { TabsNav, TabsNavLink } from "@/components/ui/tabs";
import { personHref } from "@/lib/routes";
import { leafPath } from "../model/section";
import { usePersonSections } from "./sections-context";

/** One tab bar per level: filled for the top level, line style below it. */
export function SectionNav() {
  const { personId, trail, navigate } = usePersonSections();

  return (
    <div className="flex flex-col gap-6">
      {trail.levels.map((level, depth) => (
        <TabsNav
          key={level.nodes[0]?.path.slice(0, -1).join("/") || "root"}
          variant={depth === 0 ? "default" : "line"}
          aria-label="Profile sections"
        >
          {level.nodes.map((node) => {
            const active = node.id === level.activeId;
            const path = leafPath(node);
            return (
              <TabsNavLink
                key={node.id}
                href={personHref(personId, path)}
                active={active}
                onClick={(event) => {
                  const modified =
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey;
                  const isCurrentLeaf =
                    active && trail.leaf?.path.join("/") === path.join("/");
                  if (!modified && !isCurrentLeaf) navigate(path);
                }}
              >
                {node.label}
              </TabsNavLink>
            );
          })}
        </TabsNav>
      ))}
    </div>
  );
}
