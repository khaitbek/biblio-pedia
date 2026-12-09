"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useExplorer } from "./explorer-context";

export function PeoplePagination({
  page,
  hasNextPage,
}: {
  page: number;
  hasNextPage: boolean;
}) {
  const { setParams } = useExplorer();
  if (page === 1 && !hasNextPage) return null;

  const goTo = (next: number) => {
    setParams({ page: next === 1 ? null : next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-4"
    >
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
      >
        <ChevronLeft className="size-4" /> Previous
      </Button>
      <span className="text-sm text-muted-foreground">Page {page}</span>
      <Button
        variant="outline"
        disabled={!hasNextPage}
        onClick={() => goTo(page + 1)}
      >
        Next <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}
