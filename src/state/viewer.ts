import { create } from "zustand";

interface ViewerState {
  range: { start: number; end: number }; // visible paragraph indexes
  scrollToParagraph: ((index: number) => void) | null;
  setRange: (start: number, end: number) => void;
  setScroller: (fn: ((index: number) => void) | null) => void;
}

export const useViewer = create<ViewerState>()((set, get) => ({
  range: { start: 0, end: 0 },
  scrollToParagraph: null,
  setRange: (start, end) => {
    const r = get().range;
    if (r.start !== start || r.end !== end) set({ range: { start, end } }); // only when it changes
  },
  setScroller: (fn) => set({ scrollToParagraph: fn }),
}));
