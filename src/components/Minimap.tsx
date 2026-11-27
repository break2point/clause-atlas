import { useMemo } from "react";
import type { Category, ContractFile } from "../types";
import { CATEGORY_BY_ID } from "../categories";
import { useViewer } from "../state/viewer";

const BINS = 100;

interface Bin {
  firstParagraph: number;
  count: number;
  dominant?: Category;
}

/**
 * Bin by TEXT LENGTH, not paragraph count, so the strip lines up with the
 * scrollbar: a 5,000-character paragraph takes more room than a heading.
 */
function buildBins(contract: ContractFile) {
  const lengths = contract.paragraphs.map((p) =>
    p.segments.reduce((n, s) => n + s.text.length, 0),
  );
  const total = lengths.reduce((a, b) => a + b, 0) || 1;

  // Where each paragraph starts, as a fraction of the document (0..1)
  const paraPos: number[] = [];
  let acc = 0;
  for (const len of lengths) {
    paraPos.push(acc / total);
    acc += len;
  }

  const binOf = (p: number) =>
    Math.min(BINS - 1, Math.floor(paraPos[p] * BINS));
  const bins: Bin[] = Array.from({ length: BINS }, () => ({
    firstParagraph: -1,
    count: 0,
  }));

  paraPos.forEach((_, i) => {
    const b = bins[binOf(i)];
    if (b.firstParagraph < 0) b.firstParagraph = i;
  });
  // A very long paragraph can cover several bins; those point at it too
  let prev = 0;
  for (const b of bins) {
    if (b.firstParagraph < 0) b.firstParagraph = prev;
    else prev = b.firstParagraph;
  }

  const tallies = bins.map(() => new Map<Category, number>());
  for (const f of contract.flags) {
    const i = binOf(f.paragraphIndex);
    bins[i].count++;
    tallies[i].set(f.category, (tallies[i].get(f.category) ?? 0) + 1);
  }
  bins.forEach((b, i) => {
    let best = 0;
    for (const [cat, n] of tallies[i])
      if (n > best) {
        best = n;
        b.dominant = cat;
      }
  });

  return { bins, paraPos, max: Math.max(1, ...bins.map((b) => b.count)) };
}

export function Minimap({ contract }: { contract: ContractFile }) {
  const { bins, paraPos, max } = useMemo(() => buildBins(contract), [contract]);
  const range = useViewer((s) => s.range);
  const scrollToParagraph = useViewer((s) => s.scrollToParagraph);

  const top = paraPos[range.start] ?? 0;
  const bottom = paraPos[range.end + 1] ?? 1;

  function handleClick(e: React.MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.min(
      BINS - 1,
      Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * BINS)),
    );
    scrollToParagraph?.(bins[i].firstParagraph);
  }

  return (
    <div className="flex gap-3">
      <svg
        aria-hidden="true"
        viewBox={`0 0 10 ${BINS}`}
        preserveAspectRatio="none"
        className="h-[60vh] w-6 cursor-pointer rounded bg-zinc-100"
        onClick={handleClick}
      >
        {/* Viewport band: where you are in the document */}
        <rect
          x="0"
          y={top * BINS}
          width="10"
          height={Math.max(1, (bottom - top) * BINS)}
          fill="rgb(24 24 27 / 0.15)"
        />
        {bins.map((b, i) =>
          b.count > 0 ? (
            <rect
              key={i}
              x="1.5"
              y={i}
              width="7"
              height="1"
              fill={
                b.dominant ? CATEGORY_BY_ID.get(b.dominant)?.color : "#71717a"
              }
              opacity={0.35 + 0.65 * (b.count / max)}
            >
              <title>{`${b.count} flag${b.count > 1 ? "s" : ""}`}</title>
            </rect>
          ) : null,
        )}
      </svg>
      <p className="text-xs text-zinc-600">
        {contract.flags.length} flags
        <br />
        Click the strip to jump
      </p>
    </div>
  );
}
