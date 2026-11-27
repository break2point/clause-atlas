type Category =
  | "Uncapped Liability"
  | "Non-Compete"
  | /* …your shortlist */ string;

interface ContractSummary {
  // index.json — level 1
  id: string;
  title: string;
  pages: number;
  riskScore: number;
  flagCounts: Partial<Record<Category, number>>;
}

interface Flag {
  // level 3
  id: string;
  category: Category;
  start: number;
  end: number; // char offsets in full text
  paragraphIndex: number; // where to scroll
}

interface Paragraph {
  // level 2 rows
  index: number;
  segments: { text: string; flagId?: string }[];
}
