import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import type { ContractFile, Flag } from "../types";
import { ContractParagraph } from "./ContractParagraph";
import { useViewer } from "../state/viewer";

interface Props {
  contract: ContractFile;
  flagsById: Map<string, Flag>;
  selectedFlagId: string | null;
  onSelectFlag: (id: string) => void;
}

// Rough first guess at row height before it's measured:
// ~70 chars per line at max-w-prose, ~25px per line, +16px padding.
const estimateHeight = (chars: number) =>
  Math.max(1, Math.ceil(chars / 70)) * 25 + 16;

export function VirtualContractText({
  contract,
  flagsById,
  selectedFlagId,
  onSelectFlag,
}: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);

  // The list doesn't start at the top of the page; tell the virtualiser where it does.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el) setScrollMargin(el.getBoundingClientRect().top + window.scrollY);
  }, []);

  const charCounts = useMemo(
    () =>
      contract.paragraphs.map((p) =>
        p.segments.reduce((n, s) => n + s.text.length, 0),
      ),
    [contract],
  );

  const virtualizer = useWindowVirtualizer({
    count: contract.paragraphs.length,
    estimateSize: (i) => estimateHeight(charCounts[i]),
    overscan: 6,
    scrollMargin,
  });

  const items = virtualizer.getVirtualItems();
  const offset = (items[0]?.start ?? 0) - virtualizer.options.scrollMargin;

  const first = items[0]?.index ?? 0;
  const last = items[items.length - 1]?.index ?? 0;

  useEffect(() => {
    useViewer.getState().setRange(first, last);
  }, [first, last]);

  useEffect(() => {
    // 'auto' not 'smooth': smooth scrolling is unreliable with measured row heights
    useViewer
      .getState()
      .setScroller((i) => virtualizer.scrollToIndex(i, { align: "start" }));
    return () => useViewer.getState().setScroller(null);
  }, [virtualizer]);

  return (
    <div
      ref={listRef}
      className="font-serif text-[0.95rem] leading-relaxed text-zinc-900"
      style={{ height: virtualizer.getTotalSize(), position: "relative" }}
      onClick={(e) => {
        const mark = (e.target as HTMLElement).closest("mark[data-flag-ids]");
        if (!mark) return;
        const ids = mark.getAttribute("data-flag-ids")!.split(" ");
        // Overlapping flags: clicking again cycles through them
        const i = selectedFlagId ? ids.indexOf(selectedFlagId) : -1;
        onSelectFlag(ids[(i + 1) % ids.length]);
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          transform: `translateY(${offset}px)`,
        }}
      >
        {items.map((item) => (
          <div
            key={item.key}
            data-index={item.index}
            ref={virtualizer.measureElement}
            className="pb-4"
          >
            <ContractParagraph
              paragraph={contract.paragraphs[item.index]}
              flagsById={flagsById}
              selectedFlagId={selectedFlagId}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
