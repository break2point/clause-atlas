import { create } from "zustand";

export type Decision = "accepted" | "dismissed";

interface DecisionState {
  decisions: Record<string, Decision>;
  decide: (flagId: string, d: Decision) => void;
}

export const useDecisions = create<DecisionState>()((set) => ({
  decisions: {},
  // Clicking the same decision again clears it
  decide: (flagId, d) =>
    set((s) => {
      const next = { ...s.decisions };
      if (next[flagId] === d) delete next[flagId];
      else next[flagId] = d;
      return { decisions: next };
    }),
}));
