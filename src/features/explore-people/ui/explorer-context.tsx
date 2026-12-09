"use client";

import { useQueryStates } from "nuqs";
import { createContext, type ReactNode, use, useTransition } from "react";
import { peopleSearchParams } from "../model/search-params";

function usePeopleQueryStates(startTransition: React.TransitionStartFunction) {
  return useQueryStates(peopleSearchParams, {
    // Re-render the server page with the new params, and track it as pending.
    shallow: false,
    startTransition,
  });
}

type ExplorerValue = {
  params: ReturnType<typeof usePeopleQueryStates>[0];
  setParams: ReturnType<typeof usePeopleQueryStates>[1];
  /** True while the server is rendering results for new params. */
  isPending: boolean;
};

const ExplorerContext = createContext<ExplorerValue | null>(null);

export function ExplorerProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  const [params, setParams] = usePeopleQueryStates(startTransition);

  return (
    <ExplorerContext value={{ params, setParams, isPending }}>
      {children}
    </ExplorerContext>
  );
}

export function useExplorer() {
  const value = use(ExplorerContext);
  if (!value) throw new Error("useExplorer must be used in ExplorerProvider");
  return value;
}

/**
 * Swaps the results for a skeleton the moment a filter changes, instead of
 * leaving stale results on screen until the server responds.
 */
export function ExplorerResults({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const { isPending } = useExplorer();
  return <div aria-busy={isPending}>{isPending ? fallback : children}</div>;
}
