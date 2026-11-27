import { useMemo } from "react";
import type { ContractSummary } from "../types";
import { CATEGORIES } from "../categories";
import { useFilters } from "../state/filters";

export function FilterChips({ contracts }: { contracts: ContractSummary[] }) {
  const selected = useFilters((s) => s.selected);
  const toggle = useFilters((s) => s.toggle);
  const clear = useFilters((s) => s.clear);

  // How many contracts contain each category (computed once per dataset)
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of contracts)
      for (const cat of Object.keys(c.flagCounts))
        m.set(cat, (m.get(cat) ?? 0) + 1);
    return m;
  }, [contracts]);

  return (
    <div
      role="group"
      aria-label="Filter by clause type"
      className="mb-4 flex flex-wrap items-center gap-2"
    >
      {CATEGORIES.map(({ id, label }) => {
        const on = selected.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            disabled={!on && (counts.get(id) ?? 0) === 0}
            onClick={() => toggle(id)}
            className={[
              "rounded-full border px-3 py-1 text-sm transition-colors",
              "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
              on
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500",
            ].join(" ")}
          >
            {label}{" "}
            <span className={on ? "text-zinc-300" : "text-zinc-500"}>
              {counts.get(id) ?? 0}
            </span>
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={clear}
          className="ml-1 text-sm text-blue-700 underline underline-offset-2"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
