import { create } from "zustand";
import type { Category, ContractSummary } from "../types";

interface FilterState {
  selected: Category[];
  toggle: (c: Category) => void;
  clear: () => void;
}

export const useFilters = create<FilterState>()((set) => ({
  selected: [],
  toggle: (c) =>
    set((s) => ({
      selected: s.selected.includes(c)
        ? s.selected.filter((x) => x !== c)
        : [...s.selected, c],
    })),
  clear: () => set({ selected: [] }),
}));

/** No filter = everything matches. Otherwise: has ANY selected category. */
export function matchesFilter(
  c: ContractSummary,
  selected: Category[],
): boolean {
  return (
    selected.length === 0 ||
    selected.some((cat) => (c.flagCounts[cat] ?? 0) > 0)
  );
}
