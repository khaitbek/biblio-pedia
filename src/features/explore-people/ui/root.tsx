import { Suspense } from "react";
import { PUBLIC_ROLES } from "@/core/domain/entities/person";
import { ROLE_PLURAL_LABELS } from "@/core/domain/entities/user";
import type { loadPeopleSearchParams } from "../model/search-params";
import { ExplorerProvider, ExplorerResults } from "./explorer-context";
import { PeopleFilters } from "./filters";
import { PeopleLoader } from "./loader";
import { PeopleResults } from "./results";

type Params = Awaited<ReturnType<typeof loadPeopleSearchParams>>;

/**
 * Filters stay mounted; only the results area swaps to a skeleton — on the
 * client while a filter change is pending, and via Suspense while streaming.
 */
export function Root({ params }: { params: Params }) {
  const roleOptions = PUBLIC_ROLES.map((role) => ({
    value: role,
    label: ROLE_PLURAL_LABELS[role],
  }));

  return (
    <ExplorerProvider>
      <div className="flex flex-col gap-8">
        <PeopleFilters roleOptions={roleOptions} />
        <ExplorerResults fallback={<PeopleLoader />}>
          <Suspense key={JSON.stringify(params)} fallback={<PeopleLoader />}>
            <PeopleResults params={params} />
          </Suspense>
        </ExplorerResults>
      </div>
    </ExplorerProvider>
  );
}
