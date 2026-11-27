import type { Category } from "./types";

export const CATEGORIES: {
  id: Category;
  label: string;
  blurb: string;
  mark: string;
}[] = [
  {
    id: "Uncapped Liability",
    label: "Uncapped liability",
    blurb: "…your words…",
    mark: "bg-red-100 decoration-red-600 decoration-solid",
  },
  {
    id: "Non-Compete",
    label: "Non-Compete",
    blurb: "…your words…",
    mark: "bg-orange-100 decoration-orange-600 decoration-solid",
  },
  {
    id: "Exclusivity",
    label: "Exclusivity",
    blurb: "…your words…",
    mark: "bg-amber-100 decoration-amber-600 decoration-dashed",
  },
  {
    id: "Change Of Control",
    label: "Change Of Control",
    blurb: "…your words…",
    mark: "bg-violet-100 decoration-violet-600 decoration-dashed",
  },
  {
    id: "Anti-Assignment",
    label: "Anti-Assignment",
    blurb: "…your words…",
    mark: "bg-amber-100 decoration-amber-600 decoration-dashed",
  },
  {
    id: "Renewal Term",
    label: "Renewal Term",
    blurb: "…your words…",
    mark: "bg-amber-100 decoration-amber-600 decoration-dashed",
  },
  {
    id: "Notice Period To Terminate Renewal",
    label: "Notice Period To Terminate Renewal",
    blurb: "…your words…",
    mark: "bg-amber-100 decoration-amber-600 decoration-dashed",
  },
  {
    id: "Liquidated Damages",
    label: "Liquidated Damages",
    blurb: "…your words…",
    mark: "bg-amber-100 decoration-amber-600 decoration-dashed",
  },
  // …the other seven, in the order you want the chips to appear
];

export const CATEGORY_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
