"use client";

import { ArrowDownUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DebouncedInput } from "@/components/ui/debounced-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AsyncSearchMultiDropdown } from "@/components/widgets/async-search-dropdown/ui/multi-select";
import { BOOK_SORTS, type BookSort } from "@/core/domain/entities/book";
import type { Category } from "@/core/domain/entities/category";
import { BOOK_SORT_LABELS } from "../model/search-params";
import { useExplorer } from "./explorer-context";

export type CategoryOption = Pick<Category, "id" | "name">;

export function BooksFilters({ categories }: { categories: CategoryOption[] }) {
  const { params, setParams } = useExplorer();
  const hasFilters = params.q !== "" || params.categories.length > 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
      <div className="relative col-span-2 sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <DebouncedInput
          type="search"
          aria-label="Search books by title or author"
          value={params.q}
          debounceTime={400}
          onValueChange={(value) => {
            // DebouncedInput also fires on mount; skip no-op updates.
            if (value.trim() === params.q) return;
            setParams({ q: value.trim() || null, page: null });
          }}
          // Arriving with a query (e.g. from the home page search) means the
          // user was mid-typing: keep the cursor in the box, at the end.
          autoFocus={params.q !== ""}
          onFocus={(e) => {
            const end = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(end, end);
          }}
          placeholder="Search by title or author…"
          className="pl-9"
        />
      </div>

      {categories.length > 0 && (
        <AsyncSearchMultiDropdown<CategoryOption>
          id="books-categories"
          className="min-w-0 sm:w-auto sm:min-w-48"
          value={params.categories}
          onChange={(ids) =>
            setParams({ categories: ids.length > 0 ? ids : null, page: null })
          }
          fetchPage={async ({ search }) =>
            categories.filter((category) =>
              category.name.toLowerCase().includes(search.toLowerCase()),
            )
          }
          initialItems={categories}
          getOptionValue={(category) => category.id}
          getOptionLabel={(category) => category.name}
          placeholder="All categories"
          searchPlaceholder="Filter categories…"
          emptyText="No categories"
        />
      )}

      <Select
        value={params.sort}
        onValueChange={(sort) =>
          setParams({ sort: sort as BookSort, page: null })
        }
      >
        <SelectTrigger
          aria-label="Sort books"
          className="w-full min-w-0 sm:w-auto sm:min-w-48"
        >
          <ArrowDownUp className="text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {BOOK_SORTS.map((sort) => (
            <SelectItem key={sort} value={sort}>
              {BOOK_SORT_LABELS[sort]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          className="col-span-2 sm:col-auto"
          onClick={() => setParams({ q: null, categories: null, page: null })}
        >
          <X className="size-4" /> Reset
        </Button>
      )}
    </div>
  );
}
