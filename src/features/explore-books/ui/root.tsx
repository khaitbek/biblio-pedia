import { Suspense } from "react";
import { BookLoader } from "@/components/widgets/books/ui/loader";
import { listCategoriesUseCase } from "@/composition";
import {
  BOOKS_PAGE_SIZE,
  type BooksSearchParams,
} from "../model/search-params";
import { ExplorerProvider, ExplorerResults } from "./explorer-context";
import { BooksFilters } from "./filters";
import { BooksResults } from "./results";

const loader = <BookLoader count={BOOKS_PAGE_SIZE} />;

/**
 * Filters stay mounted; only the results area swaps to a skeleton — on the
 * client while a filter change is pending, and via Suspense while streaming.
 */
export async function Root({ params }: { params: BooksSearchParams }) {
  // A failure here only hides the category filter; results still load.
  const categories = (await listCategoriesUseCase.execute()).unwrapOr([]);

  return (
    <ExplorerProvider>
      <div className="flex flex-col gap-8">
        <BooksFilters categories={categories} />
        <ExplorerResults fallback={loader}>
          <Suspense key={JSON.stringify(params)} fallback={loader}>
            <BooksResults params={params} />
          </Suspense>
        </ExplorerResults>
      </div>
    </ExplorerProvider>
  );
}
