"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DebouncedInput } from "@/components/ui/debounced-input";
import { AsyncSearchMultiDropdown } from "@/components/widgets/async-search-dropdown/ui/multi-select";
import type { UserRole } from "@/core/domain/entities/user";
import { useExplorer } from "./explorer-context";

export interface RoleOption {
  value: UserRole[number];
  label: string;
}

export function PeopleFilters({ roleOptions }: { roleOptions: RoleOption[] }) {
  const { params, setParams } = useExplorer();
  const hasFilters = params.q !== "" || params.roles.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <DebouncedInput
          type="search"
          aria-label="Search people by name"
          value={params.q}
          debounceTime={400}
          onValueChange={(value) => {
            // DebouncedInput also fires on mount; skip no-op updates.
            if (value.trim() === params.q) return;
            setParams({ q: value.trim() || null, page: null });
          }}
          placeholder="Search by name…"
          className="pl-9"
        />
      </div>

      <AsyncSearchMultiDropdown<RoleOption>
        id="people-roles"
        className="w-auto min-w-48"
        value={params.roles}
        onChange={(roles) =>
          setParams({
            roles: roles.length > 0 ? (roles as UserRole[number][]) : null,
            page: null,
          })
        }
        fetchPage={async ({ search }) =>
          roleOptions.filter((option) =>
            option.label.toLowerCase().includes(search.toLowerCase()),
          )
        }
        initialItems={roleOptions}
        getOptionValue={(option) => option.value}
        getOptionLabel={(option) => option.label}
        placeholder="All people"
        searchPlaceholder="Filter roles…"
      />

      {hasFilters && (
        <Button
          variant="ghost"
          onClick={() => setParams({ q: null, roles: null, page: null })}
        >
          <X className="size-4" /> Reset
        </Button>
      )}
    </div>
  );
}
