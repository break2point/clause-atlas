import { memo } from "react";
import type { Paragraph, Flag } from "../types";
import { CATEGORY_BY_ID } from "../categories";
import { useDecisions } from "../state/decisions";

interface Props {
  paragraph: Paragraph;
  flagsById: Map<string, Flag>;
  selectedFlagId?: string | null;
}

export const ContractParagraph = memo(function ContractParagraph({
  paragraph,
  flagsById,
  selectedFlagId,
}: Props) {
  const decisions = useDecisions((s) => s.decisions);

  return (
    <p className="whitespace-pre-wrap">
      {paragraph.segments.map((seg, i) => {
        if (seg.flagIds.length === 0) return seg.text;

        const primary = flagsById.get(seg.flagIds[0]);
        const style = primary ? CATEGORY_BY_ID.get(primary.category)?.mark : "";
        const selected =
          selectedFlagId != null && seg.flagIds.includes(selectedFlagId);
        const allDismissed = seg.flagIds.every(
          (id) => decisions[id] === "dismissed",
        );

        return (
          <mark
            key={i}
            tabIndex={-1}
            data-flag-ids={seg.flagIds.join(" ")}
            className={[
              "cursor-pointer rounded-sm text-inherit underline underline-offset-4",
              seg.flagIds.length > 1 ? "decoration-[3px]" : "decoration-2",
              style,
              selected ? "ring-2 ring-blue-700" : "",
              allDismissed ? "bg-transparent opacity-50" : "",
              "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700",
            ].join(" ")}
          >
            {seg.text}
          </mark>
        );
      })}
    </p>
  );
});
