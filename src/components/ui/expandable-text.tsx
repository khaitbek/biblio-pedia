"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Clamps its text to `lines` and offers a "Read more" toggle, shown only when
 * the text actually overflows at the current width.
 */
export function ExpandableText({
  children,
  lines = 6,
  className,
  moreLabel = "Read more",
  lessLabel = "Show less",
}: {
  children: ReactNode;
  lines?: number;
  className?: string;
  moreLabel?: string;
  lessLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || expanded) return;
    const check = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <div
        ref={ref}
        // wrap-anywhere: long unbroken strings (e.g. URLs) wrap instead of overflowing.
        className={cn(
          "max-w-full wrap-anywhere",
          !expanded && "overflow-hidden",
          className,
        )}
        style={
          expanded
            ? undefined
            : {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: lines,
              }
        }
      >
        {children}
      </div>
      {(overflowing || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="text-sm font-medium underline-offset-4 hover:underline"
        >
          {expanded ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}
