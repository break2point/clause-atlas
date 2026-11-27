export type Category =
  | "Uncapped Liability"
  | "Non-Compete"
  | "Exclusivity"
  | "Change Of Control"
  | "Anti-Assignment"
  | "Renewal Term"
  | "Notice Period To Terminate Renewal"
  | "Liquidated Damages";

export interface ContractSummary {
  id: string;
  title: string; // display title, e.g. "Distributor Agreement"
  company: string; // filer name from the CUAD filename, e.g. "LIMEENERGYCO"
  sourceTitle: string; // original CUAD title, kept for attribution/debugging
  pages: number; // ESTIMATE: characters / 3,000
  chars: number;
  riskScore: number;
  flagCount: number;
  flagCounts: Partial<Record<Category, number>>;
}

export interface Flag {
  id: string;
  category: Category;
  start: number; // char offset in the original contract text
  end: number; // exclusive
  paragraphIndex: number; // first paragraph the flag appears in (scroll target)
  endParagraphIndex: number; // last paragraph (same as above unless it spans a break)
}

export interface Segment {
  text: string;
  flagIds: string[]; // empty = plain text; >1 = overlapping flags
}

export interface Paragraph {
  index: number;
  segments: Segment[];
}

export interface ContractFile {
  summary: ContractSummary;
  paragraphs: Paragraph[];
  flags: Flag[];
}
