import { Suspense, use, useMemo } from "react";
import { loadIndex } from "../data/api";
import { useFilters, matchesFilter } from "../state/filters";
import { ContractTile } from "../components/ContractTile";
import { FilterChips } from "../components/FilterChips";

export function PortfolioPage() {
  return (
    <Suspense fallback={<PortfolioSkeleton />}>
      <PortfolioContent />
    </Suspense>
  );
}

function PortfolioSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading contracts…
      </p>
      <div className="mb-4 h-8 w-2/3 rounded-full bg-zinc-200" />
      <ul
        role="list"
        className="grid list-none grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3 p-0"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <li
            key={i}
            className="h-28 rounded-lg bg-zinc-200 motion-safe:animate-pulse"
          />
        ))}
      </ul>
    </div>
  );
}

function PortfolioContent() {
  const contracts = use(loadIndex());
  const selected = useFilters((s) => s.selected);

  const maxScore = useMemo(
    () => Math.max(...contracts.map((c) => c.riskScore)),
    [contracts],
  );
  const matchCount = contracts.filter((c) => matchesFilter(c, selected)).length;
  const clear = useFilters((s) => s.clear);
  return (
    <>
      <h1>Contract portfolio</h1>
      <p aria-live="polite">
        {selected.length === 0
          ? `${contracts.length} contracts, highest risk first`
          : `${matchCount} of ${contracts.length} contracts match`}
      </p>
      <FilterChips contracts={contracts} />
      {selected.length > 0 && matchCount === 0 && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-dashed border-zinc-300 p-4 text-sm"
        >
          No contracts contain the selected clause types.{" "}
          <button
            type="button"
            onClick={clear}
            className="text-blue-700 underline underline-offset-2"
          >
            Clear filters
          </button>
        </div>
      )}
      <ul
        role="list"
        className="grid list-none grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3 p-0"
      >
        {contracts.map((c) => (
          <ContractTile
            key={c.id}
            contract={c}
            maxScore={maxScore}
            dimmed={!matchesFilter(c, selected)}
          />
        ))}
      </ul>
    </>
  );
}
