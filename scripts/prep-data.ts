/**
 * prepare-data.ts
 *
 * Turns CUAD_v1.json into small, browser-ready files for Clause Atlas:
 *   <out>/index.json             portfolio summaries (zoom level 1)
 *   <out>/contracts/<id>.json    one file per contract (zoom levels 2 + 3)
 *
 * All the expensive work (paragraph splitting, mapping flags to paragraphs,
 * splitting text into highlight segments) happens here, once, at build time,
 * so the browser never has to do it while the user scrolls.
 *
 * Usage:
 *   npx tsx scripts/prepare-data.ts [input] [outDir] [--count 40] [--long 4]
 * Defaults:
 *   input  = public/data/raw/CUAD_v1.json
 *   outDir = public/data
 *
 * Contract data: CUAD v1 by The Atticus Project, licensed CC BY 4.0.
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Types. Keep these in step with src/types.ts in the app (or move them there
// and `import type` them here).
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

/**
 * Risk weights. The score counts each category ONCE per contract (presence,
 * not frequency); otherwise contracts that repeat one boilerplate clause
 * (Anti-Assignment is the most common) would look riskier than they are.
 */
const RISK_WEIGHTS: Record<Category, number> = {
  "Uncapped Liability": 3,
  "Non-Compete": 3,
  Exclusivity: 2,
  "Change Of Control": 2,
  "Notice Period To Terminate Renewal": 2,
  "Liquidated Damages": 2,
  "Anti-Assignment": 1,
  "Renewal Term": 1,
};

const CHARS_PER_PAGE = 3000; // rough estimate, only used for the "pages" label

// ---------------------------------------------------------------------------
// Raw CUAD shape (SQuAD format), confirmed against CUAD_v1.json
// ---------------------------------------------------------------------------

interface RawAnswer {
  text: string;
  answer_start: number;
}
interface RawQa {
  id: string;
  question: string;
  answers: RawAnswer[];
  is_impossible: boolean;
}
interface RawContract {
  title: string;
  paragraphs: { context: string; qas: RawQa[] }[];
}
interface RawFile {
  version: string;
  data: RawContract[];
}

// ---------------------------------------------------------------------------
// CLI args
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]) {
  const positional: string[] = [];
  const opts: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) opts[a.slice(2)] = argv[++i];
    else positional.push(a);
  }
  return {
    input: positional[0] ?? "data-raw/CUAD_v1.json",
    outDir: positional[1] ?? "public/data",
    count: Number(opts.count ?? 40),
    long: Number(opts.long ?? 4),
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const isRiskCategory = (c: string): c is Category => c in RISK_WEIGHTS;

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/(^|[\s(\-"/])([a-z])/g, (_m, pre, ch) => pre + ch.toUpperCase())
    .replace(/(?!^)\b(And|Of|The|For|To|In|On|By|Between|Among)\b/g, (w) =>
      w.toLowerCase(),
    );
}

/**
 * Display title. CUAD's filenames are messy ("..._EX-10.1_Franchise Agreement3"),
 * so prefer the lawyer-labelled "Document Name" answer, e.g. "DISTRIBUTOR AGREEMENT".
 * Fall back to a cleaned-up filename if a contract has no Document Name label.
 */
function displayTitle(sourceTitle: string, documentName?: string): string {
  let t = documentName?.replace(/\s+/g, " ").trim();
  if (!t) {
    const lastPart =
      sourceTitle
        .split("_")
        .filter((p) => !/^part\d+$/i.test(p))
        .pop()
        ?.trim() || sourceTitle;
    t =
      lastPart
        .replace(/^.*?\bEX-[0-9][0-9A-Za-z.()]*-/i, "")
        .replace(/\s*\d+$/, "")
        .trim() || lastPart;
  }
  t = titleCase(t);
  return t.length > 80 ? `${t.slice(0, 77).trimEnd()}...` : t;
}

/**
 * Filer name from the CUAD filename:
 *   "LIMEENERGYCO_09_09_1999-EX-..."            -> "LIMEENERGYCO"
 *   "Zounds Hearing, Inc. - MANUFACTURING ..."  -> "Zounds Hearing, Inc."
 */
function companyName(sourceTitle: string): string {
  const dash = sourceTitle.indexOf(" - ");
  return (
    dash > 0 ? sourceTitle.slice(0, dash) : sourceTitle.split("_")[0]
  ).trim();
}

interface ParaRange {
  start: number;
  end: number;
} // absolute offsets, end exclusive

/**
 * Split on blank lines WITHOUT altering the text, so CUAD offsets stay valid.
 * Each range is trimmed to its first/last non-whitespace character;
 * whitespace-only chunks are dropped.
 */
function splitParagraphs(text: string): ParaRange[] {
  const ranges: ParaRange[] = [];
  const sep = /\n[ \t\r\f\v]*\n\s*/g;
  let cursor = 0;
  const push = (s: number, e: number) => {
    while (s < e && /\s/.test(text[s])) s++;
    while (e > s && /\s/.test(text[e - 1])) e--;
    if (e > s) ranges.push({ start: s, end: e });
  };
  for (let m = sep.exec(text); m; m = sep.exec(text)) {
    push(cursor, m.index);
    cursor = m.index + m[0].length;
  }
  push(cursor, text.length);
  return ranges;
}

/** Index of the first paragraph whose end is after `offset` (binary search). */
function firstParagraphEndingAfter(paras: ParaRange[], offset: number): number {
  let lo = 0;
  let hi = paras.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (paras[mid].end <= offset) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

interface RawFlag {
  category: Category;
  start: number;
  end: number;
}

/**
 * Cut one paragraph into segments at every flag boundary inside it.
 * Each segment lists all flags that cover it, so overlapping flags work.
 */
function segmentParagraph(
  text: string,
  para: ParaRange,
  flags: (RawFlag & { id: string })[],
): Segment[] {
  const inside = flags.filter((f) => f.start < para.end && f.end > para.start);
  if (inside.length === 0)
    return [{ text: text.slice(para.start, para.end), flagIds: [] }];

  const cuts = new Set<number>([para.start, para.end]);
  for (const f of inside) {
    cuts.add(Math.max(f.start, para.start));
    cuts.add(Math.min(f.end, para.end));
  }
  const points = [...cuts].sort((a, b) => a - b);

  const segments: Segment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const s = points[i];
    const e = points[i + 1];
    if (e <= s) continue;
    const flagIds = inside
      .filter((f) => f.start <= s && f.end >= e)
      .map((f) => f.id);
    const prev = segments[segments.length - 1];
    // Merge neighbours that ended up with identical flag sets.
    if (prev && prev.flagIds.join() === flagIds.join())
      prev.text += text.slice(s, e);
    else segments.push({ text: text.slice(s, e), flagIds });
  }
  return segments;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const { input, outDir, count, long } = parseArgs(process.argv.slice(2));
  console.log(`Reading ${input} ...`);
  const raw: RawFile = JSON.parse(readFileSync(input, "utf8"));

  // 1. Collect risk flags per contract (skip empty / "is_impossible" entries).
  const candidates = raw.data.map((c, datasetIndex) => {
    const { context, qas } = c.paragraphs[0];
    const seen = new Set<string>();
    const rawFlags: RawFlag[] = [];
    let documentName: string | undefined;
    for (const qa of qas) {
      const category = qa.id.split("__").pop() ?? "";
      if (category === "Document Name" && !documentName)
        documentName = qa.answers[0]?.text;
      if (!isRiskCategory(category) || qa.is_impossible) continue;
      for (const a of qa.answers) {
        const start = a.answer_start;
        const end = start + a.text.length;
        const key = `${category}:${start}:${end}`;
        if (seen.has(key)) continue; // de-duplicate identical spans
        seen.add(key);
        if (context.slice(start, end) !== a.text) {
          console.warn(
            `  offset mismatch skipped in "${c.title}" (${category})`,
          );
          continue;
        }
        rawFlags.push({ category, start, end });
      }
    }
    rawFlags.sort((a, b) => a.start - b.start || a.end - b.end);
    const categories = new Set(rawFlags.map((f) => f.category));
    const riskScore = [...categories].reduce(
      (sum, cat) => sum + RISK_WEIGHTS[cat],
      0,
    );
    return {
      datasetIndex,
      title: c.title,
      documentName,
      context,
      rawFlags,
      riskScore,
    };
  });

  // 2. Choose contracts: the N longest (for the performance test), then the
  //    highest risk scores (ties: more flags, then dataset order). Deterministic.
  const withFlags = candidates.filter((c) => c.rawFlags.length > 0);
  const longest = [...withFlags]
    .sort((a, b) => b.context.length - a.context.length)
    .slice(0, long);
  const longSet = new Set(longest.map((c) => c.datasetIndex));
  const rest = withFlags
    .filter((c) => !longSet.has(c.datasetIndex))
    .sort(
      (a, b) =>
        b.riskScore - a.riskScore ||
        b.rawFlags.length - a.rawFlags.length ||
        a.datasetIndex - b.datasetIndex,
    )
    .slice(0, Math.max(0, count - longest.length));
  const chosen = [...longest, ...rest];

  // 3. Build and write the files.
  const contractsDir = join(outDir, "contracts");
  rmSync(contractsDir, { recursive: true, force: true }); // no stale files from earlier runs
  mkdirSync(contractsDir, { recursive: true });

  const summaries: ContractSummary[] = [];
  let droppedFlags = 0;
  let crossParagraph = 0;
  let overlappingSegments = 0;

  for (const c of chosen) {
    const id = `c${String(c.datasetIndex).padStart(3, "0")}`;
    const paras = splitParagraphs(c.context);

    // Flag ids follow document order, so "next flag" is just id order.
    const flagsWithIds = c.rawFlags.map((f, i) => ({
      ...f,
      id: `${id}-f${String(i + 1).padStart(3, "0")}`,
    }));

    const flags: Flag[] = [];
    for (const f of flagsWithIds) {
      const first = firstParagraphEndingAfter(paras, f.start);
      if (first >= paras.length || paras[first].start >= f.end) {
        droppedFlags++; // span sits entirely in whitespace between paragraphs
        continue;
      }
      let last = first;
      while (last + 1 < paras.length && paras[last + 1].start < f.end) last++;
      if (last > first) crossParagraph++;
      flags.push({
        id: f.id,
        category: f.category,
        start: f.start,
        end: f.end,
        paragraphIndex: first,
        endParagraphIndex: last,
      });
    }
    const kept = new Set(flags.map((f) => f.id));
    const keptRaw = flagsWithIds.filter((f) => kept.has(f.id));

    const paragraphs: Paragraph[] = paras.map((p, index) => {
      const segments = segmentParagraph(c.context, p, keptRaw);
      overlappingSegments += segments.filter(
        (s) => s.flagIds.length > 1,
      ).length;
      return { index, segments };
    });

    const flagCounts: Partial<Record<Category, number>> = {};
    for (const f of flags)
      flagCounts[f.category] = (flagCounts[f.category] ?? 0) + 1;

    const summary: ContractSummary = {
      id,
      title: displayTitle(c.title, c.documentName),
      company: companyName(c.title),
      sourceTitle: c.title,
      pages: Math.max(1, Math.round(c.context.length / CHARS_PER_PAGE)),
      chars: c.context.length,
      riskScore: c.riskScore,
      flagCount: flags.length,
      flagCounts,
    };
    summaries.push(summary);

    const file: ContractFile = { summary, paragraphs, flags };
    writeFileSync(join(contractsDir, `${id}.json`), JSON.stringify(file));
  }

  summaries.sort(
    (a, b) => b.riskScore - a.riskScore || b.flagCount - a.flagCount,
  );
  writeFileSync(join(outDir, "index.json"), JSON.stringify(summaries, null, 2));

  // 4. Report.
  const totalFlags = summaries.reduce((s, c) => s + c.flagCount, 0);
  console.log(`Wrote ${summaries.length} contracts to ${outDir}`);
  console.log(
    `  flags: ${totalFlags} (cross-paragraph: ${crossParagraph}, dropped: ${droppedFlags})`,
  );
  console.log(`  segments with overlapping flags: ${overlappingSegments}`);
  console.log(`  longest (for perf testing):`);
  for (const c of longest) {
    console.log(
      `    c${String(c.datasetIndex).padStart(3, "0")}  ~${Math.round(c.context.length / CHARS_PER_PAGE)} pages  ${displayTitle(c.title, c.documentName)} (${companyName(c.title)})`,
    );
  }
}

main();
